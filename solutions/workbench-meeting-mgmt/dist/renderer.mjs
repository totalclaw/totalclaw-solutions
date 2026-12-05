function xl(l, s) {
  for (var n = 0; n < s.length; n++) {
    const r = s[n];
    if (typeof r != "string" && !Array.isArray(r)) {
      for (const u in r)
        if (u !== "default" && !(u in l)) {
          const o = Object.getOwnPropertyDescriptor(r, u);
          o && Object.defineProperty(l, u, o.get ? o : {
            enumerable: !0,
            get: () => r[u]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(l, Symbol.toStringTag, { value: "Module" }));
}
const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const Bt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!Bt) throw new Error("宿主模块未就绪：npm:vue-router");
Bt.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const _e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!_e) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
_e.default;
const hl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!hl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const Yl = hl.default, Wt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Wt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Wt.default;
const Gt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/humanize.ts"];
if (!Gt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/humanize.ts");
Gt.default;
const ie = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!ie) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
ie.default;
function Se(l, s) {
  return l == null || l === "" ? s || "" : Gt.humanizeErrorMessage(l, s || t.t("操作失败，请稍后重试"));
}
const tl = "⟪totalclaw-ipc-meta⟫";
function ht(l) {
  const s = l, n = [typeof l == "string" ? l : s?.message, s?.sourceMessage, s?.stack].filter((u) => typeof u == "string" && !!u), r = [];
  for (const u of n) {
    const o = u.indexOf(tl);
    if (r.push(o >= 0 ? u.slice(0, o) : u), !(o < 0))
      try {
        const c = JSON.parse(u.slice(o + tl.length).split(/\r?\n/, 1)[0] || "")?.sourceMessage;
        typeof c == "string" && c && r.push(c);
      } catch {
      }
  }
  return r.join(`
`);
}
async function se(l, s) {
  const n = window.electronAPI?.workbenches?.meetingMgmt;
  if (!n?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return n.invoke(l, Wt.toPlain(s ?? {}));
}
function Ke(l) {
  const s = window.electronAPI?.workbenches?.meetingMgmt;
  return s?.onEvent ? s.onEvent(l) : () => {
  };
}
const He = {
  contacts: "https://work.weixin.qq.com/wework_admin/frame#contacts",
  apps: "https://work.weixin.qq.com/wework_admin/frame#apps",
  profile: "https://work.weixin.qq.com/wework_admin/frame#profile",
  webhookDoc: "https://developer.work.weixin.qq.com/document/path/91770"
};
function je(l) {
  if (!l) return;
  const s = window.electronAPI;
  typeof s?.openExternal == "function" ? s.openExternal(l) : typeof s?.shell?.openExternal == "function" ? s.shell.openExternal(l) : window.open(l, "_blank", "noopener");
}
const fe = e.ref(null), ll = e.ref(!1);
async function Ce() {
  const l = await se("boot");
  return fe.value = l, l;
}
const wt = e.ref(""), Re = e.ref({ tab: "home", seq: 0 });
function pt(l) {
  Re.value = { tab: l, seq: Re.value.seq + 1 };
}
const nl = e.ref("");
function Ie(l) {
  const s = l.kind === "task" ? "tasks" : l.kind === "meeting" || l.kind === "meeting_plan" ? "meetings" : "projects";
  Re.value = { tab: s, link: l, seq: Re.value.seq + 1 };
}
function Jl(l) {
  const s = Array.isArray(l) ? l[0] : l;
  if (typeof s != "string") return null;
  const n = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(s.trim());
  return n ? { kind: n[1], id: n[2] } : null;
}
const jt = {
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
}, bl = [
  { key: "upload", label: t.t("上传"), statuses: ["pending_upload"] },
  { key: "process", label: t.t("处理"), statuses: ["processing", "failed", "pending_assign"] },
  { key: "confirm", label: t.t("发言确认"), statuses: ["pending_confirm"] },
  { key: "review", label: t.t("终审"), statuses: ["pending_review"] },
  { key: "final", label: t.t("定稿"), statuses: ["finalized", "ended"] },
  { key: "plan", label: t.t("方案"), statuses: ["pending_owner", "plan_confirm"] },
  { key: "dispatched", label: t.t("已派发"), statuses: ["dispatched"] }
];
function Ql(l) {
  const s = bl.findIndex((n) => n.statuses.includes(l));
  return s < 0 ? 0 : s;
}
const Rt = {
  offline: t.t("线下"),
  tencent: t.t("腾讯会议"),
  zoom: t.t("Zoom")
}, ct = {
  to_accept: t.t("待接收"),
  not_started: t.t("未开始"),
  in_progress: t.t("进行中"),
  done: t.t("已完成"),
  cancelled: t.t("已取消")
};
function _l(l) {
  return l ? l.stage === "review" ? t.t("异议处理中 · 待复核") : l.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : l.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const qt = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, kt = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
};
t.t("待指认"), t.t("发言确认"), t.t("纪要终审"), t.t("定稿待选择"), t.t("指定负责人"), t.t("方案确认"), t.t("待接收"), t.t("更新进度"), t.t("我接收的任务"), t.t("异议复核"), t.t("异议回应"), t.t("待裁决"), t.t("报告审核"), t.t("处理失败"), t.t("发言人说不是本人"), t.t("离职人员待确认"), t.t("待上传"), t.t("总结报告未生成");
const Xl = {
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
  proxy_confirm: t.t("去代确认"),
  upload_files: t.t("去上传"),
  regen_report: t.t("去生成")
};
t.t("发言待确认"), t.t("发言确认催办"), t.t("纪要待终审"), t.t("正式纪要已生成"), t.t("方案待确认"), t.t("新任务待接收"), t.t("进度更新提醒"), t.t("到期提醒"), t.t("逾期提醒"), t.t("异议待复核"), t.t("调整后方案待确认"), t.t("待裁决"), t.t("裁决结果"), t.t("进度汇总报告"), t.t("总结报告待审核"), t.t("项目已归档"), t.t("任务已完成"), t.t("进度更新"), t.t("发言人说不是本人"), t.t("转写完成"), t.t("转写失败"), t.t("催办"), t.t("会议待上传"), t.t("总结报告未生成");
const al = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function be(l) {
  const s = String(l || "?");
  let n = 0;
  for (const r of s) n = n * 31 + r.charCodeAt(0) >>> 0;
  return { text: s.slice(0, 1), color: al[n % al.length] };
}
const xt = (l) => l && /^\d{4}-\d{2}-\d{2}$/.test(l) ? l.slice(5) : l || "-";
function Ht(l) {
  if (!l) return "-";
  const s = new Date(l), n = (r) => String(r).padStart(2, "0");
  return `${s.getFullYear()}-${n(s.getMonth() + 1)}-${n(s.getDate())}`;
}
function Oe(l) {
  const s = Math.max(0, Math.floor(l || 0)), n = Math.floor(s / 3600), r = Math.floor(s % 3600 / 60), u = s % 60, o = (c) => String(c).padStart(2, "0");
  return n ? `${n}:${o(r)}:${o(u)}` : `${o(r)}:${o(u)}`;
}
function Bl(l, s = Date.now()) {
  if (!l) return "";
  const n = s - l;
  if (n < 6e4) return t.t("刚刚");
  if (n < 36e5) return t.t("{n} 分钟前", { n: Math.floor(n / 6e4) });
  const r = new Date(l), u = (d) => String(d).padStart(2, "0"), o = new Date(s), c = new Date(s - 864e5), a = `${u(r.getHours())}:${u(r.getMinutes())}`;
  return r.toDateString() === o.toDateString() ? t.t("今天 {t}", { t: a }) : r.toDateString() === c.toDateString() ? t.t("昨天 {t}", { t: a }) : `${u(r.getMonth() + 1)}-${u(r.getDate())} ${a}`;
}
const ol = e.ref(!1), Ot = e.ref(""), wl = "totalclaw:meeting-mgmt-operator:v1";
function Zl() {
  try {
    return localStorage.getItem(wl) || "";
  } catch {
    return "";
  }
}
const at = e.ref(Zl());
function en(l) {
  at.value = l;
  try {
    localStorage.setItem(wl, l);
  } catch {
  }
}
let ot = null;
function et(l = !1) {
  if (!l && ot && Date.now() - ot.at < 3e4) return ot.data;
  const s = se("people.list").then((n) => ({ depts: n?.depts ?? [], people: n?.people ?? [] }));
  return ot = { at: Date.now(), data: s }, s.catch(() => {
    ot = null;
  }), s;
}
function bt() {
  ot = null;
}
function Sl(l, s = "", n) {
  const r = s.trim().toLowerCase(), u = l.people.filter((d) => !d.left && !0 && (!r || d.name.toLowerCase().includes(r) || (d.title || "").toLowerCase().includes(r))), o = [], c = /* @__PURE__ */ new Set();
  for (const d of l.depts) {
    const i = u.filter(($) => $.deptId === d.id);
    c.add(d.id), i.length && o.push({ id: d.id, name: d.name, people: i });
  }
  const a = u.filter((d) => !c.has(d.deptId));
  return a.length && o.push({ id: "", name: t.t("其他"), people: a }), o;
}
const Pe = (l) => String(l).padStart(2, "0");
function qe(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${s.getFullYear()}-${Pe(s.getMonth() + 1)}-${Pe(s.getDate())} ${Pe(s.getHours())}:${Pe(s.getMinutes())}`;
}
function _t(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${Pe(s.getMonth() + 1)}-${Pe(s.getDate())}`;
}
function St(l) {
  const s = new Date(l);
  return `${s.getFullYear()}-${Pe(s.getMonth() + 1)}-${Pe(s.getDate())}`;
}
function tn(l) {
  const s = new Date(l);
  return `${St(l)}T${Pe(s.getHours())}:${Pe(s.getMinutes())}`;
}
function ln(l) {
  const s = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(l || "");
  return s ? new Date(+s[1], +s[2] - 1, +s[3], +s[4], +s[5]).getTime() : NaN;
}
function nn(l) {
  const s = Number(l) || 0;
  return s >= 1024 ** 3 ? `${(s / 1024 ** 3).toFixed(2)} GB` : s >= 1024 ** 2 ? `${(s / 1024 ** 2).toFixed(1)} MB` : s >= 1024 ? `${Math.round(s / 1024)} KB` : `${s} B`;
}
function an(l) {
  const s = Math.round(Number(l) || 0);
  if (!s) return "";
  const n = Math.max(1, Math.round(s / 60));
  return n < 60 ? t.t("{n} 分钟", { n }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Pe(n % 60) });
}
function on(l) {
  const s = Math.max(0, Math.floor(l / 1e3));
  if (s < 60) return t.t("{n} 秒", { n: s });
  const n = Math.floor(s / 60);
  return n < 60 ? t.t("{m} 分 {s} 秒", { m: n, s: s % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Pe(n % 60) });
}
const sn = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function rn(l, s = Date.now()) {
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(l || "");
  if (!n) return { day: "", md: l || "-" };
  const r = `${n[2]}-${n[3]}`;
  if (l === St(s)) return { day: t.t("今天"), md: r };
  if (l === St(s + 864e5)) return { day: t.t("明天"), md: r };
  const u = new Date(+n[1], +n[2] - 1, +n[3]).getDay();
  return { day: sn()[u], md: r };
}
const mt = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function cn(l) {
  const s = l + 1;
  let n = !1;
  try {
    n = String(t.i18n.global.locale.value || "zh-CN") === "zh-CN";
  } catch {
    n = !0;
  }
  if (!n) return String(s);
  const r = mt[10];
  return s <= 10 ? mt[s] : s < 20 ? r + mt[s - 10] : s < 100 ? mt[Math.floor(s / 10)] + r + (s % 10 ? mt[s % 10] : "") : String(s);
}
const Dt = {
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
}, it = {
  extract: t.t("提取音轨"),
  transcribe: t.t("转写"),
  diarize: t.t("识别发言人"),
  parse: t.t("解析文字记录"),
  organize: t.t("AI 整理纪要"),
  done: t.t("处理完成")
}, sl = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function rl(l, s) {
  const n = Array.isArray(l) ? l : [], r = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
  for (const a of n) {
    if (a.projectId) {
      const d = r.get(a.projectId) ?? { id: a.projectId, label: a.projectName || a.projectId, count: 0 };
      d.count += 1, r.set(a.projectId, d);
    }
    if (a.meetingId && (!s || a.projectId === s)) {
      const d = u.get(a.meetingId) ?? { id: a.meetingId, label: "", title: a.meetingTitle || a.meetingId, projectName: a.projectName || "", count: 0 };
      d.count += 1, u.set(a.meetingId, d);
    }
  }
  const o = [...u.values()].map((a) => ({ ...a, label: s || !a.projectName ? a.title : `${a.title} · ${a.projectName}` })), c = /* @__PURE__ */ new Map();
  for (const a of o) {
    const d = (c.get(a.label) ?? 0) + 1;
    c.set(a.label, d), d > 1 && (a.label = `${a.label} (${d})`);
  }
  return {
    projects: [...r.values()],
    meetings: o.map(({ id: a, label: d, count: i }) => ({ id: a, label: d, count: i }))
  };
}
function il(l, s) {
  return (Array.isArray(l) ? l : []).filter((r) => (!s.projectId || r.projectId === s.projectId) && (!s.meetingId || r.meetingId === s.meetingId));
}
const cl = { urgent: 0, today: 1, week: 2 }, dn = ["urgent", "today", "week"], mn = { urgent: t.t("紧急"), today: t.t("今天"), week: t.t("本周") }, dl = { meeting: t.t("会议"), task: t.t("任务"), project: t.t("项目") };
function un(l) {
  const s = Array.isArray(l) ? l : [];
  return dn.map((n) => {
    const r = s.filter((u) => (u.urgency || "week") === n).sort((u, o) => (u.at || 0) - (o.at || 0));
    return { key: n, title: mn[n], urgent: n === "urgent", items: r };
  }).filter((n) => n.items.length);
}
const pn = {
  speech_confirm: t.t("等确认发言"),
  plan_confirm: t.t("等确认方案"),
  accept_task: t.t("等接收任务"),
  dept_reply: t.t("等回应驳回"),
  task_overdue: t.t("任务逾期"),
  task_progress: t.t("等更新进度")
}, ml = ["speech_confirm", "plan_confirm", "accept_task", "dept_reply", "task_overdue", "task_progress"];
function vn(l) {
  const s = /* @__PURE__ */ new Map();
  for (const r of Array.isArray(l) ? l : [])
    s.has(r.type) || s.set(r.type, []), s.get(r.type).push(r);
  const n = (r) => {
    const u = ml.indexOf(r);
    return u < 0 ? ml.length : u;
  };
  return [...s.entries()].map(([r, u]) => ({
    key: r,
    title: pn[r] || r,
    urgent: u.some((o) => o.urgency === "urgent"),
    items: [...u].sort((o, c) => cl[o.urgency] - cl[c.urgency] || (o.since || 0) - (c.since || 0))
  })).sort((r, u) => Number(u.urgent) - Number(r.urgent) || n(r.key) - n(u.key));
}
function kn(l) {
  if (!l) return "";
  const s = l.me?.person?.name;
  if (s && (l.projects || []).some((r) => r.ownerName === s)) return t.t("项目负责人");
  const n = new Set((l.todos || []).map((r) => r.type));
  return n.has("arbitrate") || n.has("review_report") || n.has("regen_report") ? t.t("项目负责人") : n.has("review_minutes") || n.has("assign_speaker") || n.has("decide_tasks") || n.has("assign_owner") || n.has("retry_process") || n.has("resolve_dispute") || n.has("proxy_confirm") || n.has("upload_files") ? t.t("主持人") : n.has("confirm_plan") || n.has("review_objection") ? t.t("任务负责人") : n.has("accept_task") || n.has("update_progress") || n.has("do_task") || n.has("dept_reply") ? t.t("部门负责人") : n.has("confirm_speech") ? t.t("发言人") : l.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function gn(l, s) {
  if (!l) return "";
  const n = l.meeting.status;
  return l.my.isPlanOwner && (n === "plan_confirm" || n === "dispatched") ? t.t("任务负责人") : l.my.isHost ? t.t("主持人") : l.my.isPlanOwner ? t.t("任务负责人") : l.my.isSpeaker ? t.t("发言人") : s && l.meeting.attendeeIds.includes(s) ? t.t("参会人") : t.t("项目成员");
}
function Ze(l, s) {
  return l.speakers.find((n) => n.label === s)?.personId;
}
function Lt(l, s) {
  return l.speakers.find((n) => n.label === s);
}
function fn(l, s) {
  return Lt(l, s)?.kind === "ignored";
}
function gt(l, s) {
  const n = Lt(l.meeting, s);
  if (n?.kind === "external") return n.externalName || s;
  if (n?.kind === "ignored") return t.t("无效 / 杂音");
  const r = n?.personId;
  return r && l.names[r] ? l.names[r].name : t.t("未识别 {label}", { label: s });
}
function yn(l, s) {
  const n = Lt(l.meeting, s);
  return n?.kind === "external" ? t.t("外部") : n?.personId && l.names[n.personId]?.left ? t.t("已离职") : "";
}
function ft(l, s, n) {
  if (Lt(l.meeting, s)?.kind) return !1;
  if (l.my.myLabels.includes(s)) return !0;
  const r = Ze(l.meeting, s);
  return !!n && r === n;
}
function En(l, s) {
  const n = l.meeting;
  return n.status !== "pending_confirm" || !n.segments.some((u) => ft(l, u.speakerLabel, s)) ? !1 : l.my.isHost ? (s ? n.confirmations.find((u) => u.personId === s) : void 0)?.status === "pending" : !0;
}
function $n(l, s, n = 2) {
  const r = l.meeting.segments.map((o, c) => ({ s: o, idx: c })).sort((o, c) => o.s.start - c.s.start || o.idx - c.idx).map((o) => o.s), u = /* @__PURE__ */ new Map();
  for (let o = 0; o < r.length; o++) {
    const c = r[o];
    if (!ft(l, c.speakerLabel, s)) continue;
    const a = [];
    for (let d = o - 1; d >= 0 && a.length < n; d--) {
      const i = r[d];
      if (ft(l, i.speakerLabel, s)) break;
      a.unshift(i);
    }
    a.length && u.set(c.id, a);
  }
  return u;
}
function Nn(l) {
  const s = l.meeting, n = new Map(s.segments.map((a) => [a.id, a])), r = /* @__PURE__ */ new Set(), u = [], o = (a) => {
    const d = [];
    for (const i of a) {
      const $ = n.get(i);
      if (!$) continue;
      const E = gt(l, $.speakerLabel);
      d.includes(E) || d.push(E);
    }
    return d;
  };
  for (const a of s.topics || []) {
    const d = (a.segmentIds || []).filter((i) => n.has(i) && !r.has(i));
    d.forEach((i) => r.add(i)), u.push({ id: a.id, title: a.title, segmentIds: d, speakers: o(d) });
  }
  const c = s.segments.filter((a) => !r.has(a.id)).sort((a, d) => a.start - d.start).map((a) => a.id);
  return c.length && u.push({ id: "__rest", title: u.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: c, speakers: o(c) }), u;
}
function Vn(l, s) {
  const n = l?.log?.length ? l.log[l.log.length - 1].at : void 0;
  return Math.max(s || 0, n || 0, l?.startedAt || 0) || void 0;
}
const hn = 10 * 6e4, bn = {
  key: 0,
  class: "mm-pcols__empty"
}, _n = {
  class: "mm-pcol c1",
  "data-test": "mm-pcol-projects"
}, Bn = { class: "mm-pcol__head" }, wn = { class: "mm-pcol__n" }, Sn = ["aria-label"], Dn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], Cn = { class: "mm-item__main" }, Tn = ["title"], In = ["title"], Mn = { class: "mm-item__foot" }, zn = ["title"], An = { class: "mm-bar" }, jn = {
  class: "mm-pcol c2",
  "data-test": "mm-pcol-meetings"
}, Ln = { class: "mm-pcol__head" }, Fn = { class: "mm-pcol__n" }, On = {
  key: 0,
  class: "mm-pcol__ctx",
  "data-test": "mm-pcol-project-ctx"
}, Un = ["title"], Pn = ["aria-label"], Rn = {
  key: 0,
  class: "mm-pcol__none",
  "data-test": "mm-pcol-meetings-empty"
}, qn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], Hn = { class: "mm-item__main" }, Kn = ["title"], Wn = ["title"], Gn = { class: "mm-item__foot" }, xn = ["title"], Yn = { class: "mm-bar" }, Jn = {
  class: "mm-pcol prog",
  "data-test": "mm-pcol-progress"
}, Qn = { class: "mm-pcol__head" }, Xn = ["title"], Zn = { class: "mm-prog__head" }, ea = ["aria-label"], ta = ["aria-current"], la = { class: "mm-steps__dot" }, na = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, aa = { class: "mm-steps__label" }, oa = { class: "mm-facts" }, sa = {
  key: 0,
  class: "mm-bar wide"
}, ra = {
  key: 1,
  class: "mm-prog__note",
  "data-test": "mm-prog-note"
}, ia = { class: "mm-facts" }, ca = {
  key: 0,
  class: "mm-bar wide"
}, da = {
  key: 3,
  class: "mm-ptasks",
  "data-test": "mm-prog-tasks"
}, ma = {
  key: 0,
  class: "mm-pcol__none inline"
}, ua = { key: 1 }, pa = ["data-test"], va = ["aria-expanded", "data-test", "onClick"], ka = {
  class: "mm-ptask__ico",
  "aria-hidden": "true"
}, ga = { class: "mm-item__main" }, fa = ["title"], ya = ["title"], Ea = { class: "mm-item__foot" }, $a = ["title"], Na = { class: "mm-bar" }, Va = ["data-test"], ha = ["aria-label", "data-test"], ba = ["aria-current"], _a = { class: "mm-steps__dot" }, Ba = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, wa = { class: "mm-steps__label" }, Sa = { class: "mm-facts" }, Da = {
  key: 0,
  class: "mm-bar wide"
}, Ca = { class: "mm-ptask__act" }, Ta = ["data-test", "onClick"], Ia = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectColumns",
  props: {
    tree: {}
  },
  setup(l) {
    const s = l, n = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, r = (C) => C.replace(/["\\]/g, "\\$&"), u = (C, P) => P ? Math.max(0, Math.min(100, Math.round(C / P * 100))) : 0, o = (C) => Math.max(0, Math.min(100, Math.round(Number(C) || 0))), c = (C, P, q) => P ? { pct: u(C, P), text: `${C}/${P}`, title: t.t("任务完成 {a}/{b}", { a: C, b: P }), bad: q > 0 } : void 0, a = e.computed(() => s.tree.map((C) => ({
      key: `p:${C.id}`,
      id: C.id,
      kind: "project",
      title: C.name,
      note: C.note,
      icon: "ri-folder-3-line",
      tone: C.overdue ? "bad" : C.status === "closing" ? "warn" : "brand",
      tags: [
        { text: kt[C.status] || C.status, tone: C.status === "active" ? "brand" : "warn" },
        ...C.isOwner ? [{ text: t.t("我负责"), tone: "" }] : []
      ],
      progress: c(C.done, C.total, C.overdue),
      late: C.overdue > 0
    })));
    function d(C) {
      return C.overdue ? "bad" : Dt[C.status] || "";
    }
    function i(C) {
      return [
        { text: jt[C.status] || C.status, tone: Dt[C.status] || "" },
        ...C.isHost ? [{ text: t.t("我主持"), tone: "" }] : []
      ];
    }
    const $ = e.ref(""), E = e.ref(""), g = /* @__PURE__ */ new Map(), w = e.computed(() => s.tree.find((C) => C.id === $.value)), I = e.computed(() => {
      const C = w.value;
      if (!C) return [];
      const P = C.meetings.map((q) => ({
        key: `m:${q.id}`,
        id: q.id,
        kind: "meeting",
        title: q.title,
        note: `${_t(q.time)} · ${q.note}`,
        icon: "ri-vidicon-line",
        tone: d(q),
        tags: i(q),
        progress: c(q.done, q.total, q.overdue),
        late: q.overdue > 0
      }));
      if (C.otherTasks.length) {
        const q = C.otherTasks.filter((me) => me.overdue).length;
        P.push({
          key: `o:${C.id}`,
          id: C.id,
          kind: "other",
          title: t.t("其他任务"),
          note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: C.otherTasks.length }),
          icon: "ri-stack-line",
          tone: q ? "bad" : "muted",
          tags: [],
          progress: c(C.otherTasks.filter((me) => me.status === "done").length, C.otherTasks.length, q),
          late: q > 0
        });
      }
      return P;
    }), k = e.computed(() => E.value.startsWith("m:") ? w.value?.meetings.find((C) => `m:${C.id}` === E.value) : void 0), m = e.computed(() => !!w.value && E.value === `o:${w.value.id}`), p = e.computed(() => k.value?.tasks ?? (m.value ? w.value.otherTasks : [])), S = e.computed(() => {
      const C = k.value;
      return C ? C.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : C.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务") : "";
    }), T = e.computed(() => k.value?.title ?? (m.value ? t.t("其他任务") : w.value?.name ?? ""));
    function M() {
      const C = I.value.map((q) => q.key);
      if (C.includes(E.value)) return;
      const P = g.get($.value);
      E.value = P && C.includes(P) ? P : C[0] ?? "";
    }
    e.watch(() => s.tree, (C) => {
      C.some((P) => P.id === $.value) || ($.value = C[0]?.id ?? ""), M();
    }, { immediate: !0 });
    const z = e.ref(null), D = e.ref(null), O = e.ref(null);
    function A(C) {
      C !== $.value && ($.value = C, E.value = "", M(), e.nextTick(() => {
        D.value?.scrollTo?.({ top: 0 }), O.value?.scrollTo?.({ top: 0 });
      }));
    }
    function _(C) {
      C !== E.value && (E.value = C, g.set($.value, C), e.nextTick(() => O.value?.scrollTo?.({ top: 0 })));
    }
    const y = e.ref(/* @__PURE__ */ new Set());
    function N(C) {
      const P = new Set(y.value);
      P.has(C) ? P.delete(C) : P.add(C), y.value = P;
    }
    function F(C) {
      return C.status === "done" ? "ok" : C.overdue ? "bad" : C.objectionStage || C.status === "to_accept" ? "warn" : C.status === "in_progress" ? "brand" : "muted";
    }
    function L(C) {
      return C.status === "done" ? "ri-checkbox-circle-fill" : C.overdue ? "ri-error-warning-fill" : C.objectionStage ? "ri-question-answer-line" : "ri-checkbox-blank-circle-line";
    }
    function Q(C) {
      const P = [];
      return C.objectionStage ? P.push({ text: t.t("异议中"), tone: "warn" }) : P.push({ text: ct[C.status] || C.status, tone: C.status === "done" ? "ok" : C.status === "to_accept" ? "warn" : C.status === "in_progress" ? "brand" : "" }), C.overdue && P.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, C.overdueDays) }), tone: "bad" }), C.mine ? P.push({ text: t.t("我的"), tone: "brand" }) : C.byMe && P.push({ text: t.t("我派发"), tone: "" }), P;
    }
    const J = [
      { label: t.t("录音处理"), statuses: ["pending_upload", "processing", "failed"] },
      { label: t.t("发言确认"), statuses: ["pending_assign", "pending_confirm"] },
      { label: t.t("纪要定稿"), statuses: ["pending_review", "finalized", "ended"] },
      { label: t.t("执行方案"), statuses: ["pending_owner", "plan_confirm"] },
      { label: t.t("任务派发"), statuses: ["dispatched"] }
    ], U = [
      { label: t.t("待接收"), status: "to_accept" },
      { label: t.t("未开始"), status: "not_started" },
      { label: t.t("进行中"), status: "in_progress" },
      { label: t.t("已完成"), status: "done" }
    ];
    function V(C) {
      const P = C.status, q = J.findIndex((me) => me.statuses.includes(P));
      return J.map((me, pe) => ({
        label: me.label,
        state: P === "dispatched" ? "done" : P === "ended" ? pe <= q ? "done" : "skip" : pe < q ? "done" : pe === q ? P === "failed" ? "bad" : "cur" : "todo"
      }));
    }
    function W(C) {
      const P = U.findIndex((q) => q.status === C.status);
      return U.map((q, me) => ({
        label: q.label,
        state: C.status === "done" || me < P ? "done" : me === P ? C.overdue || C.objectionStage ? "bad" : "cur" : "todo"
      }));
    }
    function ne(C) {
      return [
        { label: t.t("时间"), value: _t(C.time) },
        { label: t.t("主持人"), value: C.isHost ? t.t("{p0}（我）", { p0: C.hostName }) : C.hostName },
        ...C.total ? [
          { label: t.t("任务完成"), value: `${C.done}/${C.total}`, pct: u(C.done, C.total), tone: C.overdue ? "bad" : void 0 },
          { label: t.t("逾期任务"), value: C.overdue ? t.t("{n} 项", { n: C.overdue }) : t.t("没有"), tone: C.overdue ? "bad" : "ok" }
        ] : []
      ];
    }
    function oe(C) {
      return [
        { label: t.t("项目负责人"), value: C.isOwner ? t.t("{p0}（我）", { p0: C.ownerName }) : C.ownerName },
        { label: t.t("状态"), value: kt[C.status] || C.status },
        { label: t.t("任务完成"), value: C.total ? `${C.done}/${C.total}` : t.t("还没有派发任务"), pct: C.total ? u(C.done, C.total) : void 0, tone: C.overdue ? "bad" : void 0 },
        { label: t.t("逾期任务"), value: C.overdue ? t.t("{n} 项", { n: C.overdue }) : t.t("没有"), tone: C.overdue ? "bad" : "ok" }
      ];
    }
    function ae(C) {
      const P = C.due ? rn(C.due).md : "—";
      return [
        { label: t.t("接收人"), value: C.mine ? t.t("{p0}（我）", { p0: C.assigneeName }) : C.assigneeName },
        ...C.deptName ? [{ label: t.t("部门"), value: C.deptName }] : [],
        { label: t.t("任务负责人"), value: C.byMe ? t.t("{p0}（我）", { p0: C.ownerNames }) : C.ownerNames },
        { label: t.t("截止"), value: C.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: P, n: Math.max(1, C.overdueDays) }) : P, tone: C.overdue ? "bad" : void 0 },
        C.status === "done" ? { label: t.t("完成时间"), value: C.doneAt ? _t(C.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${o(C.percent)}%`, pct: o(C.percent), tone: C.overdue ? "bad" : void 0 },
        ...C.status !== "done" && C.status !== "to_accept" ? [{ label: t.t("最近更新"), value: Bl(C.lastProgressAt) }] : []
      ];
    }
    function te(C, P) {
      e.nextTick(() => {
        const q = C?.querySelector(`[data-key="${r(P)}"]`);
        q?.focus(), q?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function de(C, P) {
      const q = P === 0 ? a.value : I.value, me = P === 0 ? `p:${$.value}` : E.value, pe = q.findIndex((j) => j.key === me), le = (j) => {
        j && (P === 0 ? A(j.id) : _(j.key), te(P === 0 ? z.value : D.value, j.key));
      };
      let h = !0;
      if (C.key === "ArrowDown") le(q[Math.min(q.length - 1, pe + 1)]);
      else if (C.key === "ArrowUp") le(q[Math.max(0, pe - 1)]);
      else if (C.key === "Home") le(q[0]);
      else if (C.key === "End") le(q[q.length - 1]);
      else if (C.key === "ArrowRight")
        P === 0 && E.value ? te(D.value, E.value) : P === 1 && e.nextTick(() => O.value?.querySelector("button")?.focus());
      else if (C.key === "ArrowLeft")
        P === 1 && te(z.value, `p:${$.value}`);
      else if (C.key === "Enter") {
        const j = q[pe];
        j?.kind === "project" ? Ie({ kind: "project", id: j.id }) : j?.kind === "meeting" && Ie({ kind: "meeting", id: j.id });
      } else h = !1;
      h && C.preventDefault();
    }
    function x(C) {
      C.key !== "ArrowLeft" || !E.value || (C.preventDefault(), te(D.value, E.value));
    }
    return (C, P) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("section", _n, [
              e.createElementVNode("header", Bn, [
                P[5] || (P[5] = e.createElementVNode(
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
                  e.toDisplayString(C.$t("项目")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  wn,
                  e.toDisplayString(l.tree.length),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", {
                ref_key: "col1",
                ref: z,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": C.$t("项目"),
                onKeydown: P[0] || (P[0] = (q) => de(q, 0))
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value, (q) => (e.openBlock(), e.createElementBlock("div", {
                    key: q.key,
                    class: e.normalizeClass(["mm-item", { on: q.id === $.value, late: q.late }]),
                    role: "option",
                    "aria-selected": q.id === $.value,
                    tabindex: q.id === $.value ? 0 : -1,
                    "data-key": q.key,
                    "data-test": `mm-pcol-p-${q.id}`,
                    title: C.$t("双击打开项目"),
                    onClick: (me) => A(q.id),
                    onDblclick: (me) => e.unref(Ie)({ kind: "project", id: q.id })
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-item__ico", q.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(q.icon)
                          },
                          null,
                          2
                          /* CLASS */
                        )
                      ],
                      2
                      /* CLASS */
                    ),
                    e.createElementVNode("span", Cn, [
                      e.createElementVNode("strong", {
                        title: q.title
                      }, e.toDisplayString(q.title), 9, Tn),
                      e.createElementVNode("small", {
                        title: q.note
                      }, e.toDisplayString(q.note), 9, In),
                      e.createElementVNode("span", Mn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(q.tags, (me) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: me.text,
                              class: e.normalizeClass(["mm-tag", me.tone])
                            },
                            e.toDisplayString(me.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        q.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: q.progress.title
                        }, [
                          e.createElementVNode("span", An, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: q.progress.bad }),
                                style: e.normalizeStyle({ width: `${q.progress.pct}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(q.progress.text),
                            1
                            /* TEXT */
                          )
                        ], 8, zn)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    P[6] || (P[6] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-right-s-line mm-item__go",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 42, Dn))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 40, Sn)
            ]),
            e.createCommentVNode(" ② 会议（选中项目的） "),
            e.createElementVNode("section", jn, [
              e.createElementVNode("header", Ln, [
                P[8] || (P[8] = e.createElementVNode(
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
                  e.toDisplayString(C.$t("会议")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Fn,
                  e.toDisplayString(w.value?.meetings.length ?? 0),
                  1
                  /* TEXT */
                ),
                P[9] || (P[9] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                w.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "ss-link mm-pcol__link",
                  "data-test": "mm-pcol-open-project",
                  onClick: P[1] || (P[1] = (q) => e.unref(Ie)({ kind: "project", id: w.value.id }))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(C.$t("打开项目")),
                    1
                    /* TEXT */
                  ),
                  P[7] || (P[7] = e.createElementVNode(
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
              w.value ? (e.openBlock(), e.createElementBlock("p", On, [
                P[10] || (P[10] = e.createElementVNode(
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
                  title: w.value.name
                }, e.toDisplayString(w.value.name), 9, Un),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(C.$t("负责人 {p0}", { p0: w.value.isOwner ? C.$t("{p0}（我）", { p0: w.value.ownerName }) : w.value.ownerName })),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", {
                ref_key: "col2",
                ref: D,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": C.$t("会议"),
                onKeydown: P[2] || (P[2] = (q) => de(q, 1))
              }, [
                I.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  Rn,
                  e.toDisplayString(C.$t("这个项目还没有和你有关的会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(I.value, (q) => (e.openBlock(), e.createElementBlock("div", {
                    key: q.key,
                    class: e.normalizeClass(["mm-item", [q.kind, { on: q.key === E.value, late: q.late }]]),
                    role: "option",
                    "aria-selected": q.key === E.value,
                    tabindex: q.key === E.value ? 0 : -1,
                    "data-key": q.key,
                    "data-test": q.kind === "other" ? `mm-pcol-o-${$.value}` : `mm-pcol-m-${q.id}`,
                    title: q.kind === "meeting" ? C.$t("双击打开会议") : void 0,
                    onClick: (me) => _(q.key),
                    onDblclick: (me) => q.kind === "meeting" && e.unref(Ie)({ kind: "meeting", id: q.id })
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-item__ico", q.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(q.icon)
                          },
                          null,
                          2
                          /* CLASS */
                        )
                      ],
                      2
                      /* CLASS */
                    ),
                    e.createElementVNode("span", Hn, [
                      e.createElementVNode("strong", {
                        title: q.title
                      }, e.toDisplayString(q.title), 9, Kn),
                      e.createElementVNode("small", {
                        title: q.note
                      }, e.toDisplayString(q.note), 9, Wn),
                      e.createElementVNode("span", Gn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(q.tags, (me) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: me.text,
                              class: e.normalizeClass(["mm-tag", me.tone])
                            },
                            e.toDisplayString(me.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        q.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: q.progress.title
                        }, [
                          e.createElementVNode("span", Yn, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: q.progress.bad }),
                                style: e.normalizeStyle({ width: `${q.progress.pct}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(q.progress.text),
                            1
                            /* TEXT */
                          )
                        ], 8, xn)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    P[11] || (P[11] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-right-s-line mm-item__go",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 42, qn))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 40, Pn)
            ]),
            e.createCommentVNode(" ③ 进展（选中会议的；项目还没有会议时是项目概况） "),
            e.createElementVNode("section", Jn, [
              e.createElementVNode("header", Qn, [
                P[12] || (P[12] = e.createElementVNode(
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
                  e.toDisplayString(C.$t("进展")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", {
                  class: "mm-pcol__sub",
                  title: T.value
                }, e.toDisplayString(T.value), 9, Xn)
              ]),
              e.createElementVNode(
                "div",
                {
                  ref_key: "col3",
                  ref: O,
                  class: "mm-pcol__body prog",
                  onKeydown: x
                },
                [
                  k.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("div", Zn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(i(k.value), (q) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: q.text,
                              class: e.normalizeClass(["mm-tag", q.tone])
                            },
                            e.toDisplayString(q.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        P[14] || (P[14] = e.createElementVNode(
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
                          onClick: P[3] || (P[3] = (q) => e.unref(Ie)({ kind: "meeting", id: k.value.id }))
                        }, [
                          e.createTextVNode(
                            e.toDisplayString(C.$t("打开会议")),
                            1
                            /* TEXT */
                          ),
                          P[13] || (P[13] = e.createElementVNode(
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
                        "aria-label": C.$t("进度阶段"),
                        "data-test": "mm-prog-steps"
                      }, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(V(k.value), (q, me) => (e.openBlock(), e.createElementBlock("li", {
                            key: q.label,
                            class: e.normalizeClass(q.state),
                            "aria-current": q.state === "cur" ? "step" : void 0
                          }, [
                            e.createElementVNode("span", la, [
                              q.state === "done" ? (e.openBlock(), e.createElementBlock("i", na)) : (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 1 },
                                [
                                  e.createTextVNode(
                                    e.toDisplayString(me + 1),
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
                              aa,
                              e.toDisplayString(q.label),
                              1
                              /* TEXT */
                            )
                          ], 10, ta))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ], 8, ea),
                      e.createElementVNode(
                        "p",
                        {
                          class: e.normalizeClass(["mm-prog__note", d(k.value)]),
                          "data-test": "mm-prog-note"
                        },
                        [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(n[d(k.value)] || "ri-information-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(k.value.note),
                            1
                            /* TEXT */
                          )
                        ],
                        2
                        /* CLASS */
                      ),
                      e.createElementVNode("dl", oa, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(ne(k.value), (q) => (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            {
                              key: q.label
                            },
                            [
                              e.createElementVNode(
                                "dt",
                                null,
                                e.toDisplayString(q.label),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "dd",
                                {
                                  class: e.normalizeClass(q.tone)
                                },
                                [
                                  q.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", sa, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: q.tone === "bad" }),
                                        style: e.normalizeStyle({ width: `${q.pct}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ])) : e.createCommentVNode("v-if", !0),
                                  e.createTextVNode(
                                    e.toDisplayString(q.value),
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
                  )) : m.value && w.value ? (e.openBlock(), e.createElementBlock("p", ra, [
                    P[15] || (P[15] = e.createElementVNode(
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
                      e.toDisplayString(C.$t("这些任务由你接收或由你派发，但所属会议你不在参会人里，所以只列任务本身")),
                      1
                      /* TEXT */
                    )
                  ])) : w.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode(
                        "p",
                        {
                          class: e.normalizeClass(["mm-prog__note", w.value.overdue ? "bad" : ""]),
                          "data-test": "mm-prog-note"
                        },
                        [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(w.value.overdue ? n.bad : "ri-information-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(w.value.note),
                            1
                            /* TEXT */
                          )
                        ],
                        2
                        /* CLASS */
                      ),
                      e.createElementVNode("dl", ia, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(oe(w.value), (q) => (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            {
                              key: q.label
                            },
                            [
                              e.createElementVNode(
                                "dt",
                                null,
                                e.toDisplayString(q.label),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "dd",
                                {
                                  class: e.normalizeClass(q.tone)
                                },
                                [
                                  q.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", ca, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: q.tone === "bad" }),
                                        style: e.normalizeStyle({ width: `${q.pct}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ])) : e.createCommentVNode("v-if", !0),
                                  e.createTextVNode(
                                    e.toDisplayString(q.value),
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
                  k.value || m.value ? (e.openBlock(), e.createElementBlock("section", da, [
                    e.createElementVNode("h5", null, [
                      e.createTextVNode(
                        e.toDisplayString(k.value ? C.$t("派发的任务") : C.$t("任务")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(p.value.length),
                        1
                        /* TEXT */
                      )
                    ]),
                    p.value.length ? (e.openBlock(), e.createElementBlock("ul", ua, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(p.value, (q) => (e.openBlock(), e.createElementBlock("li", {
                          key: q.id,
                          class: e.normalizeClass(["mm-ptask", [F(q), { open: y.value.has(q.id) }]]),
                          "data-test": `mm-prog-t-${q.id}`
                        }, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-ptask__row",
                            "aria-expanded": y.value.has(q.id),
                            "data-test": `mm-prog-ttoggle-${q.id}`,
                            onClick: (me) => N(q.id)
                          }, [
                            e.createElementVNode("span", ka, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(L(q))
                                },
                                null,
                                2
                                /* CLASS */
                              )
                            ]),
                            e.createElementVNode("span", ga, [
                              e.createElementVNode("strong", {
                                title: q.title
                              }, e.toDisplayString(q.title), 9, fa),
                              e.createElementVNode("small", {
                                title: q.note
                              }, e.toDisplayString(q.note), 9, ya),
                              e.createElementVNode("span", Ea, [
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(Q(q), (me) => (e.openBlock(), e.createElementBlock(
                                    "span",
                                    {
                                      key: me.text,
                                      class: e.normalizeClass(["mm-tag", me.tone])
                                    },
                                    e.toDisplayString(me.text),
                                    3
                                    /* TEXT, CLASS */
                                  ))),
                                  128
                                  /* KEYED_FRAGMENT */
                                )),
                                q.status !== "done" ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 0,
                                  class: "mm-item__prog",
                                  title: C.$t("进度 {n}%", { n: o(q.percent) })
                                }, [
                                  e.createElementVNode("span", Na, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: q.overdue }),
                                        style: e.normalizeStyle({ width: `${o(q.percent)}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ]),
                                  e.createElementVNode(
                                    "small",
                                    null,
                                    e.toDisplayString(o(q.percent)) + "%",
                                    1
                                    /* TEXT */
                                  )
                                ], 8, $a)) : e.createCommentVNode("v-if", !0)
                              ])
                            ]),
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(["mm-ptask__caret", y.value.has(q.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"]),
                                "aria-hidden": "true"
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, va),
                          y.value.has(q.id) ? (e.openBlock(), e.createElementBlock("div", {
                            key: 0,
                            class: "mm-ptask__det",
                            "data-test": `mm-prog-tdet-${q.id}`
                          }, [
                            e.createElementVNode("ol", {
                              class: "mm-steps sm",
                              "aria-label": C.$t("进度阶段"),
                              "data-test": `mm-prog-tsteps-${q.id}`
                            }, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(W(q), (me, pe) => (e.openBlock(), e.createElementBlock("li", {
                                  key: me.label,
                                  class: e.normalizeClass(me.state),
                                  "aria-current": me.state === "cur" ? "step" : void 0
                                }, [
                                  e.createElementVNode("span", _a, [
                                    me.state === "done" ? (e.openBlock(), e.createElementBlock("i", Ba)) : (e.openBlock(), e.createElementBlock(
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
                                  e.createElementVNode(
                                    "span",
                                    wa,
                                    e.toDisplayString(me.label),
                                    1
                                    /* TEXT */
                                  )
                                ], 10, ba))),
                                128
                                /* KEYED_FRAGMENT */
                              ))
                            ], 8, ha),
                            e.createElementVNode("dl", Sa, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(ae(q), (me) => (e.openBlock(), e.createElementBlock(
                                  e.Fragment,
                                  {
                                    key: me.label
                                  },
                                  [
                                    e.createElementVNode(
                                      "dt",
                                      null,
                                      e.toDisplayString(me.label),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "dd",
                                      {
                                        class: e.normalizeClass(me.tone)
                                      },
                                      [
                                        me.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Da, [
                                          e.createElementVNode(
                                            "i",
                                            {
                                              class: e.normalizeClass({ bad: me.tone === "bad" }),
                                              style: e.normalizeStyle({ width: `${me.pct}%` })
                                            },
                                            null,
                                            6
                                            /* CLASS, STYLE */
                                          )
                                        ])) : e.createCommentVNode("v-if", !0),
                                        e.createTextVNode(
                                          e.toDisplayString(me.value),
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
                            e.createElementVNode("div", Ca, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "mm-btn sm soft",
                                "data-test": `mm-prog-topen-${q.id}`,
                                onClick: (me) => e.unref(Ie)({ kind: "task", id: q.id })
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(C.$t("打开任务")),
                                  1
                                  /* TEXT */
                                ),
                                P[16] || (P[16] = e.createElementVNode(
                                  "i",
                                  {
                                    class: "ri-arrow-right-up-line",
                                    "aria-hidden": "true"
                                  },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ], 8, Ta)
                            ])
                          ], 8, Va)) : e.createCommentVNode("v-if", !0)
                        ], 10, pa))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      ma,
                      e.toDisplayString(S.value),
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
        )) : (e.openBlock(), e.createElementBlock("p", bn, [
          P[4] || (P[4] = e.createElementVNode(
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
            e.toDisplayString(C.$t("还没有参与的项目")),
            1
            /* TEXT */
          )
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), ge = (l, s) => {
  const n = l.__vccOpts || l;
  for (const [r, u] of s)
    n[r] = u;
  return n;
}, Ma = /* @__PURE__ */ ge(Ia, [["__scopeId", "data-v-685f0188"]]), za = ["data-test"], Aa = { class: "mm-select" }, ja = ["value", "data-test"], La = { value: "" }, Fa = ["value"], Oa = { class: "mm-select" }, Ua = ["value", "disabled", "data-test"], Pa = { value: "" }, Ra = ["value"], qa = ["data-test"], Ha = /* @__PURE__ */ e.defineComponent({
  __name: "ScopeSelect",
  props: {
    items: {},
    modelValue: {},
    testId: {}
  },
  emits: ["update:modelValue"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = e.computed(() => rl(n.items, n.modelValue.projectId));
    function o(a) {
      const d = !!n.modelValue.meetingId && rl(n.items, a).meetings.some((i) => i.id === n.modelValue.meetingId);
      r("update:modelValue", { projectId: a, meetingId: d ? n.modelValue.meetingId : "" });
    }
    function c(a) {
      r("update:modelValue", { ...n.modelValue, meetingId: a });
    }
    return e.watch(u, (a) => {
      const { projectId: d, meetingId: i } = n.modelValue, $ = !!d && !a.projects.some((g) => g.id === d), E = !!i && !a.meetings.some((g) => g.id === i);
      ($ || E) && r("update:modelValue", { projectId: $ ? "" : d, meetingId: $ || E ? "" : i });
    }), (a, d) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-scope",
      "data-test": l.testId
    }, [
      e.createElementVNode("label", Aa, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(a.$t("项目：")),
          1
          /* TEXT */
        ),
        e.createElementVNode("select", {
          value: l.modelValue.projectId,
          "data-test": `${l.testId}-project`,
          onChange: d[0] || (d[0] = (i) => o(i.target.value))
        }, [
          e.createElementVNode(
            "option",
            La,
            e.toDisplayString(a.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(u.value.projects, (i) => (e.openBlock(), e.createElementBlock("option", {
              key: i.id,
              value: i.id
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: i.label, p1: i.count })), 9, Fa))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, ja),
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
      e.createElementVNode("label", Oa, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(a.$t("会议：")),
          1
          /* TEXT */
        ),
        e.createElementVNode("select", {
          value: l.modelValue.meetingId,
          disabled: !u.value.meetings.length,
          "data-test": `${l.testId}-meeting`,
          onChange: d[1] || (d[1] = (i) => c(i.target.value))
        }, [
          e.createElementVNode(
            "option",
            Pa,
            e.toDisplayString(a.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(u.value.meetings, (i) => (e.openBlock(), e.createElementBlock("option", {
              key: i.id,
              value: i.id
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: i.label, p1: i.count })), 9, Ra))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, Ua),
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
        onClick: d[2] || (d[2] = (i) => r("update:modelValue", { projectId: "", meetingId: "" }))
      }, e.toDisplayString(a.$t("清除")), 9, qa)) : e.createCommentVNode("v-if", !0)
    ], 8, za));
  }
}), ul = /* @__PURE__ */ ge(Ha, [["__scopeId", "data-v-0ef27d05"]]), Ka = {
  class: "mm-home",
  "data-test": "mm-home"
}, Wa = {
  key: 0,
  class: "ss-note danger"
}, Ga = {
  key: 1,
  class: "ss-note"
}, xa = {
  class: "mm-card",
  "data-test": "mm-home-todos"
}, Ya = { class: "mm-card__head" }, Ja = {
  class: "mm-card__n",
  "data-test": "mm-todo-count"
}, Qa = { class: "mm-card__sub" }, Xa = {
  key: 0,
  class: "mm-empty",
  "data-test": "mm-todo-empty"
}, Za = {
  key: 1,
  class: "mm-cats"
}, eo = ["data-test"], to = { class: "mm-cat__head" }, lo = { class: "mm-cat__n" }, no = ["data-test", "onClick"], ao = { class: "mm-todo__main" }, oo = { class: "mm-todo__top" }, so = ["data-test"], ro = ["title"], io = ["title"], co = { class: "mm-todo__side" }, mo = ["onClick"], uo = ["data-test", "onClick"], po = {
  class: "mm-card",
  "data-test": "mm-home-followups"
}, vo = { class: "mm-card__head" }, ko = {
  class: "mm-card__n",
  "data-test": "mm-follow-count"
}, go = { class: "mm-card__sub" }, fo = {
  key: 0,
  class: "ss-note danger",
  "data-test": "mm-follow-error"
}, yo = {
  key: 1,
  class: "ss-note",
  "data-test": "mm-follow-done"
}, Eo = {
  key: 2,
  class: "mm-empty",
  "data-test": "mm-follow-empty"
}, $o = {
  key: 3,
  class: "mm-cats"
}, No = ["data-test"], Vo = { class: "mm-cat__head" }, ho = { class: "mm-cat__n" }, bo = ["data-test", "onClick"], _o = { class: "mm-todo__main" }, Bo = ["title"], wo = ["title"], So = ["data-test"], Do = { class: "mm-todo__side" }, Co = ["disabled", "title", "data-test", "onClick"], To = ["data-test", "onClick"], Io = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, Mo = { class: "mm-card__head" }, zo = { class: "mm-card__n" }, Ao = { class: "mm-card__sub" }, jo = ["aria-label"], ut = 3, Lo = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const r = n, u = e.ref(null), o = e.ref(""), c = e.reactive({}), a = e.ref({ projectId: "", meetingId: "" }), d = e.ref({ projectId: "", meetingId: "" }), i = e.computed(() => u.value?.todos ?? []), $ = e.computed(() => u.value?.followups ?? []), E = e.computed(() => u.value?.projectTree ?? []), g = e.computed(() => il(i.value, a.value)), w = e.computed(() => il($.value, d.value)), I = e.computed(() => un(g.value)), k = e.computed(() => vn(w.value));
    function m(L, Q) {
      return c[L] ? Q : Q.slice(0, ut);
    }
    function p(L) {
      c[L] = !c[L];
    }
    async function S() {
      try {
        u.value = await se("home.get"), o.value = "";
      } catch (L) {
        o.value = ie.errorMessage(L);
      }
    }
    const T = e.ref(Date.now());
    let M = null;
    const z = e.reactive({}), D = e.ref(""), O = e.ref("");
    let A = null;
    const _ = (L) => L.targets.map((Q) => Q.name).join(t.t("、"));
    function y(L) {
      return !!L.nextNudgeAt && L.nextNudgeAt > T.value;
    }
    function N(L) {
      return y(L) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((L.nextNudgeAt - T.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: _(L) });
    }
    async function F(L) {
      if (!(y(L) || z[L.id])) {
        z[L.id] = !0, D.value = "";
        try {
          await se("followup.nudge", { id: L.id }), O.value = t.t("已催办 {p0}：{p1}", { p0: _(L), p1: L.title }), A && clearTimeout(A), A = setTimeout(() => {
            O.value = "";
          }, 5e3), T.value = Date.now(), await S();
        } catch (Q) {
          O.value = "", D.value = ie.errorMessage(Q);
        } finally {
          z[L.id] = !1;
        }
      }
    }
    return e.watch(() => kn(u.value), (L) => {
      L && r("role", L);
    }, { immediate: !0 }), e.onMounted(() => {
      S(), M = setInterval(() => {
        T.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      M && clearInterval(M), A && clearTimeout(A);
    }), s({ refresh: S }), (L, Q) => (e.openBlock(), e.createElementBlock("div", Ka, [
      o.value ? (e.openBlock(), e.createElementBlock("p", Wa, [
        Q[3] || (Q[3] = e.createElementVNode(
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
            onClick: S
          },
          e.toDisplayString(L.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !u.value && !o.value ? (e.openBlock(), e.createElementBlock("p", Ga, [
        Q[4] || (Q[4] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(L.$t("正在加载首页…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      u.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 1. 待处理：轮到我做的事，按类型拆开；可按具体项目 / 会议筛选 "),
          e.createElementVNode("section", xa, [
            e.createElementVNode("header", Ya, [
              Q[5] || (Q[5] = e.createElementVNode(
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
                e.toDisplayString(L.$t("待处理")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Ja,
                e.toDisplayString(g.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Qa,
                e.toDisplayString(L.$t("轮到我做的事")),
                1
                /* TEXT */
              ),
              Q[6] || (Q[6] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(ul, {
                modelValue: a.value,
                "onUpdate:modelValue": Q[0] || (Q[0] = (J) => a.value = J),
                items: i.value,
                "test-id": "mm-todo-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            I.value.length ? (e.openBlock(), e.createElementBlock("div", Za, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(I.value, (J) => (e.openBlock(), e.createElementBlock("section", {
                  key: J.key,
                  class: e.normalizeClass(["mm-cat", { urgent: J.urgent }]),
                  "data-test": `mm-todo-cat-${J.key}`
                }, [
                  e.createElementVNode("header", to, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(J.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      lo,
                      e.toDisplayString(J.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(m(`t:${J.key}`, J.items), (U) => (e.openBlock(), e.createElementBlock("article", {
                      key: U.id,
                      class: e.normalizeClass(["mm-todo", { urgent: U.urgency === "urgent" }]),
                      "data-test": `mm-todo-${U.id}`,
                      onClick: (V) => e.unref(Ie)(U.link)
                    }, [
                      e.createElementVNode("div", ao, [
                        e.createElementVNode("span", oo, [
                          e.createElementVNode("span", {
                            class: "mm-todo__type",
                            "data-test": `mm-todo-module-${U.id}`
                          }, e.toDisplayString(e.unref(dl)[U.group] || e.unref(dl).task), 9, so),
                          e.createElementVNode("strong", {
                            title: U.title
                          }, e.toDisplayString(U.title), 9, ro)
                        ]),
                        U.subtitle ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          title: U.subtitle
                        }, e.toDisplayString(U.subtitle), 9, io)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", co, [
                        U.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", U.urgency])
                          },
                          e.toDisplayString(U.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", U.urgency === "urgent" ? "primary" : "soft"]),
                          onClick: e.withModifiers((V) => e.unref(Ie)(U.link), ["stop"])
                        }, e.toDisplayString(e.unref(Xl)[U.type]), 11, mo)
                      ])
                    ], 10, no))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  J.items.length > ut ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${J.key}`,
                    onClick: (U) => p(`t:${J.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`t:${J.key}`] ? L.$t("收起") : L.$t("展开其余 {n} 项", { n: J.items.length - ut })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[`t:${J.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, uo)) : e.createCommentVNode("v-if", !0)
                ], 10, eo))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", Xa, [
              Q[7] || (Q[7] = e.createElementVNode(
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
                e.toDisplayString(i.value.length ? L.$t("这个项目 / 会议下没有待处理的事") : L.$t("暂无待办")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 2. 待跟进：我派发出去、等别人处理的事（主持人 → 发言人 / 任务负责人；任务负责人 → 部门负责人），可以催办 "),
          e.createElementVNode("section", po, [
            e.createElementVNode("header", vo, [
              Q[8] || (Q[8] = e.createElementVNode(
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
                e.toDisplayString(L.$t("待跟进")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                ko,
                e.toDisplayString(w.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                go,
                e.toDisplayString(L.$t("我派发出去、等别人处理的事")),
                1
                /* TEXT */
              ),
              Q[9] || (Q[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(ul, {
                modelValue: d.value,
                "onUpdate:modelValue": Q[1] || (Q[1] = (J) => d.value = J),
                items: $.value,
                "test-id": "mm-follow-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            D.value ? (e.openBlock(), e.createElementBlock("p", fo, [
              Q[10] || (Q[10] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(D.value),
                1
                /* TEXT */
              )
            ])) : O.value ? (e.openBlock(), e.createElementBlock("p", yo, [
              Q[11] || (Q[11] = e.createElementVNode(
                "i",
                { class: "ri-check-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(O.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            k.value.length ? (e.openBlock(), e.createElementBlock("div", $o, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(k.value, (J) => (e.openBlock(), e.createElementBlock("section", {
                  key: J.key,
                  class: e.normalizeClass(["mm-cat", { urgent: J.urgent }]),
                  "data-test": `mm-follow-cat-${J.key}`
                }, [
                  e.createElementVNode("header", Vo, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(J.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      ho,
                      e.toDisplayString(J.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(m(`f:${J.key}`, J.items), (U) => (e.openBlock(), e.createElementBlock("article", {
                      key: U.id,
                      class: e.normalizeClass(["mm-todo", { urgent: U.urgency === "urgent" }]),
                      "data-test": `mm-follow-${U.id}`,
                      onClick: (V) => e.unref(Ie)(U.link)
                    }, [
                      e.createElementVNode("div", _o, [
                        e.createElementVNode("strong", {
                          title: U.title
                        }, e.toDisplayString(U.title), 9, Bo),
                        e.createElementVNode("small", {
                          title: U.subtitle
                        }, e.toDisplayString(U.subtitle), 9, wo),
                        U.nudge ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          class: "mm-nudged",
                          "data-test": `mm-follow-nudged-${U.id}`
                        }, [
                          Q[13] || (Q[13] = e.createElementVNode(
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
                            e.toDisplayString(L.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: U.nudge.count, p0: e.unref(Bl)(U.nudge.at), p1: U.nudge.byName })),
                            1
                            /* TEXT */
                          )
                        ], 8, So)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Do, [
                        U.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", U.urgency])
                          },
                          e.toDisplayString(U.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", y(U) ? "" : U.urgency === "urgent" ? "primary" : "soft"]),
                          disabled: y(U) || !!z[U.id],
                          title: N(U),
                          "data-test": `mm-follow-nudge-${U.id}`,
                          onClick: e.withModifiers((V) => F(U), ["stop"])
                        }, e.toDisplayString(y(U) ? L.$t("已催办") : L.$t("催办")), 11, Co)
                      ])
                    ], 10, bo))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  J.items.length > ut ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-follow-cat-more-${J.key}`,
                    onClick: (U) => p(`f:${J.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`f:${J.key}`] ? L.$t("收起") : L.$t("展开其余 {n} 项", { n: J.items.length - ut })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[`f:${J.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, To)) : e.createCommentVNode("v-if", !0)
                ], 10, No))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", Eo, [
              Q[12] || (Q[12] = e.createElementVNode(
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
                e.toDisplayString($.value.length ? L.$t("这个项目 / 会议下没有要跟进的事") : L.$t("没有要跟进的事：你派发出去的都已处理，或还不到该催的时候")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 3. 我的项目：项目 / 会议 / 进展 三栏联动 "),
          e.createElementVNode("section", Io, [
            e.createElementVNode("header", Mo, [
              Q[19] || (Q[19] = e.createElementVNode(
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
                e.toDisplayString(L.$t("我的项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                zo,
                e.toDisplayString(E.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Ao,
                e.toDisplayString(L.$t("选项目看它的会议，选会议看进展：走到哪一步、在等谁、任务完成得怎样")),
                1
                /* TEXT */
              ),
              Q[20] || (Q[20] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ul", {
                class: "mm-legend",
                "aria-label": L.$t("颜色说明"),
                "data-test": "mm-tree-legend"
              }, [
                e.createElementVNode("li", null, [
                  Q[14] || (Q[14] = e.createElementVNode(
                    "i",
                    { class: "ok" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("已完成")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  Q[15] || (Q[15] = e.createElementVNode(
                    "i",
                    { class: "brand" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("进行中")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  Q[16] || (Q[16] = e.createElementVNode(
                    "i",
                    { class: "warn" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("等人处理")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  Q[17] || (Q[17] = e.createElementVNode(
                    "i",
                    { class: "bad" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("逾期 / 失败")),
                    1
                    /* TEXT */
                  )
                ])
              ], 8, jo),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                onClick: Q[2] || (Q[2] = (J) => e.unref(pt)("projects"))
              }, [
                e.createTextVNode(
                  e.toDisplayString(L.$t("全部项目")),
                  1
                  /* TEXT */
                ),
                Q[18] || (Q[18] = e.createElementVNode(
                  "i",
                  { class: "ri-arrow-right-s-line" },
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createVNode(Ma, { tree: E.value }, null, 8, ["tree"])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Fo = /* @__PURE__ */ ge(Lo, [["__scopeId", "data-v-df21f1ec"]]);
function Ct(l) {
  for (let s = l.parentElement; s; s = s.parentElement) {
    const n = getComputedStyle(s).overflowY;
    if (n === "auto" || n === "scroll") return s;
  }
  return null;
}
function Dl(l, s = {}) {
  const n = s.minHeight ?? 480, r = s.bottomGap ?? 20, u = e.ref(0), o = e.ref(0);
  function c() {
    const $ = l.value;
    if (!$) return;
    const E = Ct($), g = $.getBoundingClientRect(), w = E ? g.top - E.getBoundingClientRect().top + E.scrollTop : g.top + window.scrollY, I = E ? E.clientHeight : window.innerHeight, k = E && parseFloat(getComputedStyle(E).paddingBottom) || 0, m = window.devicePixelRatio || 1, p = g.top * m, S = (Math.ceil(p - 1e-3) - p) / m;
    o.value = S > 0.01 ? Math.round(S * 1e3) / 1e3 : 0, u.value = Math.max(n, Math.floor(I - w - o.value - k - r));
  }
  let a = null;
  function d() {
    a?.disconnect(), a = null;
    const $ = l.value;
    if (!$ || (c(), typeof ResizeObserver > "u")) return;
    const E = Ct($);
    a = new ResizeObserver(() => c()), E && a.observe(E), $.parentElement && a.observe($.parentElement);
  }
  e.onMounted(() => {
    d(), window.addEventListener("resize", c);
  }), e.watch(l, () => {
    e.nextTick(d);
  }), e.onBeforeUnmount(() => {
    a?.disconnect(), a = null, window.removeEventListener("resize", c);
  });
  const i = e.computed(() => u.value ? { "--mm-pane-h": `${u.value}px`, paddingTop: o.value ? `${o.value}px` : void 0 } : void 0);
  return { paneH: u, paneNudge: o, paneStyle: i, fit: c };
}
const Ae = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!Ae) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
Ae.default;
function We(l, s = {}) {
  return Ae.useDialog().confirm({
    message: l,
    ...s.title ? { title: s.title } : {},
    ...s.okText ? { confirmLabel: s.okText } : {},
    ...s.cancelText ? { cancelLabel: s.cancelText } : {},
    ...s.danger ? { danger: !0 } : {}
  });
}
function Yt(l, s, n) {
  if (!s || s === n || l.status !== "pending_confirm" && l.status !== "pending_review") return null;
  const r = l.confirmations.find((u) => u.personId === s);
  return r ? r.status === "confirmed" ? "confirmed" : null : l.status === "pending_review" ? "new" : null;
}
async function Jt(l, s, n, r) {
  const u = s === "new" ? t.t("其他发言人都已确认，{name} 不在确认名单里。这次把发言改到他名下，要请他确认吗？", { name: l }) : n === "text" ? t.t("{name} 已经确认过自己的发言。这次改了他的发言内容，要请他重新确认吗？", { name: l }) : t.t("{name} 已经确认过自己的发言。这次把发言改到他名下，要请他重新确认吗？", { name: l }), o = await Ae.useDialog().choice({
    title: t.t("要不要重新确认"),
    message: u,
    options: [
      {
        value: "again",
        label: s === "new" ? t.t("请 {name} 确认", { name: l }) : t.t("请 {name} 重新确认", { name: l }),
        description: r ? t.t("他会收到通知；会议退回「待确认」，他确认后再回到终审") : t.t("他回到「未确认」并收到通知"),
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
  return o === null ? null : o === "again";
}
async function Oo() {
  return Ae.useDialog().choice({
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
const Uo = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, Po = {
  key: 0,
  class: "mm-up__zone"
}, Ro = ["disabled"], qo = { class: "mm-up__formats" }, Ho = { class: "ss-muted" }, Ko = {
  key: 1,
  class: "ss-note"
}, Wo = {
  key: 0,
  class: "mm-up__proc",
  "data-test": "mm-process-queued"
}, Go = { class: "mm-up__line" }, xo = ["disabled"], Yo = { class: "ss-muted" }, Jo = {
  key: 1,
  class: "mm-up__proc"
}, Qo = { class: "mm-up__stages" }, Xo = { class: "mm-up__bar" }, Zo = { class: "mm-up__line" }, es = {
  key: 0,
  class: "ss-muted"
}, ts = {
  key: 1,
  class: "ss-muted"
}, ls = ["disabled"], ns = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, as = {
  key: 1,
  class: "ss-muted"
}, os = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, ss = { key: 0 }, rs = { key: 1 }, is = { class: "ss-actions" }, cs = ["disabled"], ds = ["disabled"], ms = {
  key: 2,
  class: "ss-muted"
}, us = {
  key: 3,
  class: "ss-note danger"
}, ps = /* @__PURE__ */ e.defineComponent({
  __name: "UploadPanel",
  props: {
    detail: {},
    live: {},
    now: {},
    waitFrom: {}
  },
  emits: ["changed", "log", "wait"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = _e.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.computed(() => n.detail.meeting), d = e.computed(() => n.detail.names[a.value.hostId]?.name || ""), i = e.computed(() => {
      const D = a.value.process;
      return n.live ? { stage: n.live.stage, progress: n.live.progress, text: n.live.text } : { stage: D?.stage || "extract", progress: D?.progress || 0, text: D?.log?.length ? D.log[D.log.length - 1].text : "" };
    }), $ = e.computed(() => Math.max(0, Math.min(100, Math.round(i.value.progress || 0)))), E = e.computed(() => {
      const D = a.value.files || [];
      if (D.length && D.every((A) => A.kind === "transcript")) return ["parse", "organize"];
      const O = D.some((A) => A.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return O.includes(i.value.stage) ? O : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), g = e.computed(() => Math.max(0, E.value.indexOf(i.value.stage))), w = e.computed(() => a.value.process?.startedAt || 0), I = e.computed(() => Math.max(Vn(a.value.process, n.live?.at) || 0, n.waitFrom || 0)), k = e.computed(() => !!I.value && n.now - I.value > hn), m = e.computed(() => Math.floor((n.now - I.value) / 6e4)), p = e.computed(() => !!a.value.process?.queued), S = e.computed(() => !!n.detail.my.isHost && !!n.detail.can?.cancel);
    async function T() {
      if (!o.value && await We(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        o.value = !0, c.value = "";
        try {
          await se("meeting.process.cancel", { id: a.value.id }), u.success(t.t("已取消处理")), r("changed");
        } catch (D) {
          c.value = ie.errorMessage(D);
        } finally {
          o.value = !1;
        }
      }
    }
    async function M() {
      if (!o.value) {
        o.value = !0, c.value = "";
        try {
          await se("meeting.pickFiles", { id: a.value.id }) && u.success(t.t("文件已上传，开始处理")), r("changed");
        } catch (D) {
          c.value = ie.errorMessage(D);
        } finally {
          o.value = !1;
        }
      }
    }
    async function z() {
      if (!o.value) {
        o.value = !0, c.value = "";
        try {
          await se("meeting.retry", { id: a.value.id }), r("changed");
        } catch (D) {
          c.value = ie.errorMessage(D);
        } finally {
          o.value = !1;
        }
      }
    }
    return (D, O) => (e.openBlock(), e.createElementBlock("section", Uo, [
      e.createCommentVNode(" 待上传 "),
      a.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", Po, [
            O[3] || (O[3] = e.createElementVNode(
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
              e.toDisplayString(D.$t("上传会议录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(D.$t("优先上传录音或录屏：系统按停顿切段转写，再和本场参会人的声纹比对，自动认出谁在说话。只有文字记录时，没有发言人标注的段落要你手动分配。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: o.value,
              "data-test": "mm-pick-files",
              onClick: M
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(o.value ? "ri-loader-4-line spin" : "ri-folder-open-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(o.value ? D.$t("正在拷入文件…") : D.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, Ro),
            e.createElementVNode("ul", qo, [
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(D.$t("录音")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(D.$t("mp3、m4a、wav、aac、amr、flac、ogg、opus、wma 等")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(D.$t("录屏")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(D.$t("mp4、mov、mkv、avi、flv、wmv、webm 等，自动提取音轨")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(D.$t("文字记录")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(D.$t("txt、md、docx、srt、vtt、json，跳过转写，按参会昵称匹配员工")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode(
              "small",
              Ho,
              e.toDisplayString(D.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", Ko, [
            O[4] || (O[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(D.$t("等待主持人 {name} 上传会议文件", { name: d.value })),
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
          p.value ? (e.openBlock(), e.createElementBlock("div", Wo, [
            e.createElementVNode("p", Go, [
              e.createElementVNode("b", null, [
                O[5] || (O[5] = e.createElementVNode(
                  "i",
                  { class: "ri-time-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(D.$t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, l.detail.queue?.ahead || 0) })),
                  1
                  /* TEXT */
                )
              ]),
              O[7] || (O[7] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              S.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: o.value,
                "data-test": "mm-process-cancel",
                onClick: T
              }, [
                O[6] || (O[6] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(D.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, xo)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              Yo,
              e.toDisplayString(D.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", Jo, [
            e.createElementVNode("ol", Qo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(E.value, (A, _) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: A,
                    class: e.normalizeClass({ done: _ < g.value, cur: _ === g.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(_ < g.value ? "ri-checkbox-circle-fill" : _ === g.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(it)[A]),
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
            e.createElementVNode("div", Xo, [
              e.createElementVNode(
                "i",
                {
                  style: e.normalizeStyle({ width: `${$.value}%` })
                },
                null,
                4
                /* STYLE */
              )
            ]),
            e.createElementVNode("p", Zo, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(it)[i.value.stage]) + " · " + e.toDisplayString($.value) + "%",
                1
                /* TEXT */
              ),
              i.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                es,
                e.toDisplayString(i.value.text),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              O[9] || (O[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              w.value ? (e.openBlock(), e.createElementBlock(
                "span",
                ts,
                e.toDisplayString(D.$t("已用时 {t}", { t: e.unref(on)(l.now - w.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              S.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: o.value,
                "data-test": "mm-process-cancel",
                onClick: T
              }, [
                O[8] || (O[8] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(D.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, ls)) : e.createCommentVNode("v-if", !0)
            ]),
            k.value ? (e.openBlock(), e.createElementBlock("p", ns, [
              O[10] || (O[10] = e.createElementVNode(
                "i",
                { class: "ri-hourglass-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(D.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: m.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: O[0] || (O[0] = (A) => r("wait"))
                },
                e.toDisplayString(D.$t("继续等待")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: O[1] || (O[1] = (A) => r("log"))
                },
                e.toDisplayString(D.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              as,
              e.toDisplayString(D.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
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
          e.createElementVNode("p", os, [
            O[11] || (O[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            a.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              ss,
              e.toDisplayString(D.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              rs,
              e.toDisplayString(D.$t("处理失败（{stage}）：{error}", { stage: e.unref(it)[a.value.process?.stage || "extract"], error: e.unref(Se)(a.value.process?.error, D.$t("未知原因")) })),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("div", is, [
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: o.value,
              "data-test": "mm-retry",
              onClick: z
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(o.value ? "ri-loader-4-line spin" : "ri-restart-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(D.$t("重试")),
                1
                /* TEXT */
              )
            ], 8, cs)) : e.createCommentVNode("v-if", !0),
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: o.value,
              onClick: M
            }, [
              O[12] || (O[12] = e.createElementVNode(
                "i",
                { class: "ri-folder-open-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(D.$t("换文件重新上传")),
                1
                /* TEXT */
              )
            ], 8, ds)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: O[2] || (O[2] = (A) => r("log"))
            }, [
              O[13] || (O[13] = e.createElementVNode(
                "i",
                { class: "ri-file-list-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(D.$t("查看处理日志")),
                1
                /* TEXT */
              )
            ]),
            l.detail.my.isHost ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "span",
              ms,
              e.toDisplayString(D.$t("等待主持人 {name} 重试", { name: d.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", us, [
        O[14] || (O[14] = e.createElementVNode(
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
}), vs = /* @__PURE__ */ ge(ps, [["__scopeId", "data-v-c3cdec41"]]), ks = ["data-test"], gs = ["aria-label", "data-test", "onClick"], fs = ["data-test"], ys = { class: "mm-pss__name" }, Es = { key: 0 }, $s = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], Ns = ["aria-label", "data-test"], Vs = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, hs = ["aria-multiselectable", "data-test"], bs = { class: "mm-pss-pop__group" }, _s = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], Bs = { class: "mm-pss-pop__name" }, ws = { key: 0 }, Ss = { key: 1 }, Ds = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, Cs = {
  key: 0,
  class: "mm-pss-pop__empty"
}, Ts = /* @__PURE__ */ e.defineComponent({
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
    const n = l, r = s, u = e.ref(null), o = e.ref(null), c = e.ref(null), a = e.ref(!1), d = e.ref(""), i = e.ref(0), $ = e.ref(null), E = e.ref(!1), g = e.ref({}), w = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, I = `${w}-list`, k = e.computed(() => n.placeholder || t.t("搜索姓名、拼音或部门")), m = e.computed(() => n.people ?? $.value ?? { depts: [], people: [] }), p = (h) => m.value.depts.find((j) => j.id === h)?.name || "";
    let S = null;
    const T = e.ref(!1);
    function M() {
      S || T.value || Promise.resolve().then(() => gS).then((h) => {
        S = h.pinyin, T.value = !0;
      }).catch(() => {
      });
    }
    const z = /* @__PURE__ */ new Map();
    function D(h) {
      if (T.value, !S || !/[㐀-鿿]/.test(h)) return "";
      const j = z.get(h);
      if (j !== void 0) return j;
      let X = "";
      try {
        const ce = S(h, { toneType: "none", type: "array" }).map((ve) => String(ve).toLowerCase());
        X = `${ce.join("")} ${ce.map((ve) => ve[0] || "").join("")}`;
      } catch {
        X = "";
      }
      return z.set(h, X), X;
    }
    function O(h, j, X, ce, ve = "") {
      const Be = p(X) || ve, we = be(j), De = n.hint?.(h) || "";
      return T.value, {
        value: h,
        label: j,
        sub: [Be, ce].filter(Boolean).join(" · "),
        hint: De,
        initial: we.text,
        color: we.color,
        deptId: X,
        search: `${j} ${Be} ${ce || ""} ${D(j)}`.toLowerCase()
      };
    }
    const A = e.computed(() => {
      const h = n.only ? new Set(n.only) : null, j = new Set(n.exclude ?? []);
      return m.value.people.filter((X) => !X.left && (!h || h.has(X.id)) && !j.has(X.id)).map((X) => O(X.id, X.name, X.deptId, X.title));
    }), _ = e.computed(() => (n.extras ?? []).map((h) => {
      const j = be(h.label);
      return { value: h.value, label: h.label, sub: h.sub || "", hint: "", initial: j.text, color: j.color, deptId: "", search: `${h.label} ${h.sub || ""} ${D(h.label)}`.toLowerCase() };
    })), y = e.computed(() => {
      const h = new Set(n.exclude ?? []);
      return (n.pinned ?? []).filter((j) => !h.has(j)).map((j) => {
        const X = m.value.people.find((ve) => ve.id === j);
        if (X) return O(X.id, X.name, X.deptId, X.title);
        const ce = n.names?.[j];
        return O(j, ce?.name || j, "", void 0, ce?.deptName || "");
      });
    });
    function N(h, j) {
      return j ? j.split(/\s+/).filter(Boolean).every((X) => h.search.includes(X)) : !0;
    }
    const F = e.computed(() => {
      const h = d.value.trim().toLowerCase(), j = [], X = _.value.filter((ye) => N(ye, h));
      X.length && j.push({ key: "__extras", label: n.extrasLabel || t.t("本场发言人"), options: X });
      const ce = y.value.filter((ye) => N(ye, h));
      ce.length && j.push({ key: "__pinned", label: n.pinnedLabel || t.t("本场参会人"), options: ce });
      const ve = new Set(n.pinned ?? []), Be = A.value.filter((ye) => !ve.has(ye.value) && N(ye, h)), we = /* @__PURE__ */ new Set();
      for (const ye of m.value.depts) {
        we.add(ye.id);
        const Ee = Be.filter((Te) => Te.deptId === ye.id);
        Ee.length && j.push({ key: ye.id, label: ye.name, options: Ee });
      }
      const De = Be.filter((ye) => !we.has(ye.deptId));
      return De.length && j.push({ key: "__other", label: t.t("其他"), options: De }), j;
    }), L = e.computed(() => F.value.flatMap((h) => h.options)), Q = e.computed(() => n.multiple ? n.values.filter(Boolean) : n.modelValue ? [n.modelValue] : []), J = (h) => Q.value.includes(h), U = e.computed(() => n.multiple ? null : W(n.modelValue)), V = e.computed(() => Q.value.map(W).filter((h) => !!h));
    function W(h) {
      return h ? _.value.find((j) => j.value === h) ?? y.value.find((j) => j.value === h) ?? A.value.find((j) => j.value === h) ?? (() => {
        const j = m.value.people.find((ce) => ce.id === h), X = n.names?.[h];
        return j || X ? O(h, j?.name || X.name, j?.deptId || "", j?.title, X?.deptName || "") : null;
      })() : null;
    }
    const ne = (h) => `${w}-${h.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function oe() {
      const h = u.value;
      if (!h) return;
      const j = h.getBoundingClientRect(), X = window.innerHeight || 800, ce = X - j.bottom - 12, ve = j.top - 12, Be = ce < 220 && ve > ce, we = Math.max(160, Math.min(340, Be ? ve : ce));
      g.value = {
        position: "fixed",
        left: `${Math.round(j.left)}px`,
        width: `${Math.round(Math.max(j.width, 260))}px`,
        maxHeight: `${Math.round(we)}px`,
        ...Be ? { bottom: `${Math.round(X - j.top + 4)}px` } : { top: `${Math.round(j.bottom + 4)}px` }
      };
    }
    function ae() {
      a.value && oe();
    }
    function te() {
      if (n.disabled || a.value) return;
      M(), !n.people && !$.value && !E.value && (E.value = !0, et().then((j) => {
        $.value = j;
      }).catch(() => {
      }).finally(() => {
        E.value = !1;
      })), d.value = "", a.value = !0;
      const h = L.value.findIndex((j) => J(j.value));
      i.value = h >= 0 ? h : 0, oe(), window.addEventListener("scroll", ae, !0), window.addEventListener("resize", ae), e.nextTick(pe);
    }
    function de() {
      a.value && (a.value = !1, d.value = "", window.removeEventListener("scroll", ae, !0), window.removeEventListener("resize", ae));
    }
    function x(h) {
      if (!n.disabled) {
        if (h.target !== o.value && h.preventDefault(), a.value && h.target !== o.value) {
          de();
          return;
        }
        o.value?.focus(), te();
      }
    }
    function C() {
      de();
    }
    function P(h) {
      if (!h) return;
      const j = Q.value;
      j.includes(h) ? r("update:values", j.filter((X) => X !== h)) : (!n.max || j.length < n.max) && r("update:values", [...j, h]), d.value = "";
    }
    function q() {
      if (n.multiple) {
        r("update:values", []);
        return;
      }
      me("");
    }
    function me(h) {
      if (n.multiple) {
        P(h);
        return;
      }
      h !== n.modelValue && (r("update:modelValue", h), r("change", h)), de(), o.value?.blur();
    }
    function pe() {
      const h = L.value[i.value];
      if (!h || !c.value) return;
      c.value.querySelector(`#${CSS.escape(ne(h))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function le(h) {
      if (h.isComposing || h.keyCode === 229) {
        h.key === "Escape" && a.value && h.stopPropagation();
        return;
      }
      if (n.multiple && h.key === "Backspace" && !d.value && Q.value.length) {
        P(Q.value[Q.value.length - 1]);
        return;
      }
      if (!a.value && (h.key === "ArrowDown" || h.key === "Enter")) {
        h.preventDefault(), te();
        return;
      }
      if (!a.value) return;
      const j = L.value.length;
      if (h.key === "ArrowDown")
        h.preventDefault(), j && (i.value = (i.value + 1) % j), e.nextTick(pe);
      else if (h.key === "ArrowUp")
        h.preventDefault(), j && (i.value = (i.value - 1 + j) % j), e.nextTick(pe);
      else if (h.key === "Enter") {
        h.preventDefault();
        const X = L.value[i.value];
        X && me(X.value);
      } else h.key === "Escape" ? (h.preventDefault(), h.stopPropagation(), de()) : h.key === "Tab" && de();
    }
    return e.watch(() => L.value.length, (h) => {
      i.value >= h && (i.value = Math.max(0, h - 1));
    }), e.watch(() => n.disabled, (h) => {
      h && de();
    }), e.onMounted(() => {
      !n.people && Q.value.length && (E.value = !0, et().then((h) => {
        $.value = h;
      }).catch(() => {
      }).finally(() => {
        E.value = !1;
      }));
    }), e.onBeforeUnmount(de), (h, j) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: u,
        class: e.normalizeClass(["mm-pss", { open: a.value, disabled: l.disabled, multi: l.multiple }]),
        onMousedown: x
      },
      [
        j[7] || (j[7] = e.createElementVNode(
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
          e.renderList(V.value, (X) => (e.openBlock(), e.createElementBlock("span", {
            key: X.value,
            class: "mm-pss__chip",
            "data-test": l.dataTest ? `${l.dataTest}-chip-${X.value}` : void 0
          }, [
            e.createElementVNode(
              "span",
              {
                class: "mm-pss__av",
                style: e.normalizeStyle({ background: X.color })
              },
              e.toDisplayString(X.initial),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(X.label) + " ",
              1
              /* TEXT */
            ),
            l.disabled ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mm-pss__chip-x",
              "aria-label": h.$t("移除 {name}", { name: X.label }),
              "data-test": l.dataTest ? `${l.dataTest}-chip-x-${X.value}` : void 0,
              onMousedown: j[0] || (j[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (ce) => P(X.value)
            }, [...j[5] || (j[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, gs))
          ], 8, ks))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !l.multiple && !a.value && U.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": l.dataTest ? `${l.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: U.value.color })
            },
            e.toDisplayString(U.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            ys,
            e.toDisplayString(U.value.label),
            1
            /* TEXT */
          ),
          U.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            Es,
            e.toDisplayString(U.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, fs)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: o,
          "onUpdate:modelValue": j[1] || (j[1] = (X) => d.value = X),
          class: e.normalizeClass(["mm-pss__input", { ghost: !l.multiple && !a.value && !!U.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": l.ariaLabel || k.value,
          "aria-expanded": a.value,
          "aria-autocomplete": "list",
          "aria-controls": I,
          "aria-activedescendant": a.value && L.value[i.value] ? ne(L.value[i.value]) : void 0,
          placeholder: l.multiple ? Q.value.length ? "" : k.value : !a.value && U.value ? "" : k.value,
          disabled: l.disabled,
          "data-test": l.dataTest,
          onFocus: te,
          onInput: j[2] || (j[2] = (X) => i.value = 0),
          onKeydown: le,
          onBlur: C
        }, null, 42, $s), [
          [e.vModelText, d.value]
        ]),
        l.clearable && Q.value.length && !l.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": h.$t("清除"),
          "data-test": l.dataTest ? `${l.dataTest}-clear` : void 0,
          onMousedown: j[3] || (j[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: q
        }, [...j[6] || (j[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, Ns)) : (e.openBlock(), e.createElementBlock("i", Vs)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          a.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: I,
            ref_key: "popEl",
            ref: c,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": l.multiple || void 0,
            style: e.normalizeStyle(g.value),
            "data-test": l.dataTest ? `${l.dataTest}-list` : void 0,
            onMousedown: j[4] || (j[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(F.value, (X) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: X.key
                },
                [
                  e.createElementVNode(
                    "div",
                    bs,
                    e.toDisplayString(X.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(X.options, (ce) => (e.openBlock(), e.createElementBlock("div", {
                      id: ne(ce),
                      key: ce.value,
                      role: "option",
                      "aria-selected": J(ce.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: L.value[i.value]?.value === ce.value, sel: J(ce.value) }]),
                      "data-test": l.dataTest ? `${l.dataTest}-opt-${ce.value}` : void 0,
                      onMouseenter: (ve) => i.value = L.value.indexOf(ce),
                      onClick: (ve) => me(ce.value)
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-pss__av",
                          style: e.normalizeStyle({ background: ce.color })
                        },
                        e.toDisplayString(ce.initial),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode(
                        "span",
                        Bs,
                        e.toDisplayString(ce.label),
                        1
                        /* TEXT */
                      ),
                      ce.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        ws,
                        e.toDisplayString(ce.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      ce.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        Ss,
                        e.toDisplayString(ce.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      J(ce.value) ? (e.openBlock(), e.createElementBlock("i", Ds)) : e.createCommentVNode("v-if", !0)
                    ], 42, _s))),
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
            L.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "div",
              Cs,
              e.toDisplayString(E.value ? h.$t("正在加载人员…") : d.value.trim() ? h.$t("没有找到「{q}」", { q: d.value.trim() }) : h.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, hs)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), yt = /* @__PURE__ */ ge(Ts, [["__scopeId", "data-v-ec9e9005"]]), Is = { class: "mm-sa__head" }, Ms = { key: 0 }, zs = { class: "ss-muted" }, As = ["aria-expanded"], js = {
  key: 0,
  class: "ss-note"
}, Ls = ["data-test"], Fs = { class: "mm-sa__who" }, Os = { class: "mm-sa__label" }, Us = ["data-test"], Ps = { class: "mm-sa__sample" }, Rs = ["data-test"], qs = ["src"], Hs = { class: "mm-sa__ops" }, Ks = ["disabled", "data-test", "onClick"], Ws = ["disabled", "title", "data-test", "onClick"], Gs = ["data-test"], xs = ["data-test"], Ys = {
  key: 2,
  class: "ss-chip ok"
}, Js = {
  key: 3,
  class: "ss-chip warn"
}, Qs = ["data-test", "onClick"], Xs = ["aria-label"], Zs = ["aria-checked", "data-test", "onClick"], er = ["disabled", "data-test", "onClick"], tr = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], lr = ["disabled", "data-test", "onClick"], nr = { class: "ss-muted mm-sa__hint" }, ar = ["disabled", "data-test", "onClick"], or = {
  key: 3,
  class: "ss-chip warn"
}, sr = {
  key: 0,
  class: "ss-note ok",
  "data-test": "mm-speaker-export-result"
}, rr = {
  key: 0,
  class: "ss-muted"
}, ir = {
  key: 1,
  class: "ss-note danger"
}, cr = { class: "ss-muted" }, dr = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignPanel",
  props: {
    detail: {},
    inDialog: { type: Boolean }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = e.ref(null), o = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], c = e.reactive({}), a = e.reactive({}), d = e.reactive({}), i = e.reactive({}), $ = e.reactive({}), E = e.reactive({}), g = e.ref(""), w = e.ref(""), I = e.ref(null), k = _e.useNotificationStore(), m = e.ref(""), p = e.ref("");
    let S = !1;
    const T = e.computed(() => n.detail.meeting), M = e.computed(() => T.value.status !== "pending_assign"), z = e.ref(!M.value || !!n.inDialog), D = e.computed(() => n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(T.value.status)), O = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        O.value = await et();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      S = !0, W();
    }), e.watch(() => T.value.id, () => {
      W();
      for (const x of [c, a, d, E, i, $]) Object.keys(x).forEach((C) => {
        delete x[C];
      });
      m.value = "", p.value = "";
    });
    function A(x) {
      return T.value.segments.filter((C) => C.speakerLabel === x).map((C) => C.id).join(",");
    }
    e.watch(() => T.value.speakers.map((x) => `${x.label}:${A(x.label)}`).join("|"), () => {
      for (const x of Object.keys(c)) a[x] !== A(x) && (delete c[x], delete a[x]);
    });
    const _ = e.computed(() => T.value.files.some((x) => (x.kind === "audio" || x.kind === "video") && !!x.path)), y = e.computed(() => n.detail.names[T.value.hostId]?.name || ""), N = (x) => n.detail.names[x]?.name || x;
    function F(x) {
      return !!x.personId || x.kind === "external" || x.kind === "ignored";
    }
    function L(x) {
      return i[x] || "person";
    }
    const Q = e.computed(() => {
      const x = T.value.speakers.map((C) => {
        const P = T.value.segments.filter((pe) => pe.speakerLabel === C.label).sort((pe, le) => pe.start - le.start), q = P.filter((pe) => pe.text.trim()).slice(0, 2).map((pe) => pe.text.length > 60 ? `${pe.text.slice(0, 60)}…` : pe.text), me = P.reduce((pe, le) => pe + Math.max(0, le.end - le.start), 0);
        return { ...C, count: P.length, seconds: me, samples: q };
      });
      return [...x.filter((C) => !F(C)), ...x.filter((C) => F(C))];
    }), J = e.computed(() => Q.value.filter((x) => !F(x)));
    function U(x, C) {
      return T.value.speakers.find((P) => P.personId === x && P.label !== C)?.label || "";
    }
    function V(x) {
      m.value = x.label, d[x.label] = x.personId || "", i[x.label] = x.kind === "external" ? "external" : x.kind === "ignored" ? "ignored" : "person", $[x.label] = x.externalName || "";
    }
    e.watch(() => T.value.speakers.map((x) => x.label).join("|"), () => {
      for (const x of T.value.speakers) $[x.label] === void 0 && !/^S\d+$/.test(x.label) && ($[x.label] = x.externalName || x.label);
    }, { immediate: !0 });
    function W(x) {
      u.value?.querySelectorAll("audio").forEach((C) => {
        C !== x && C.pause();
      });
    }
    async function ne(x) {
      if (E[x]) return;
      W();
      const C = T.value.id;
      if (c[x] && a[x] !== A(x) && (delete c[x], delete a[x]), c[x]) {
        const P = c[x];
        c[x] = "", setTimeout(() => {
          !S && T.value.id === C && (c[x] = P);
        }, 0);
        return;
      }
      E[x] = !0, p.value = "";
      try {
        const P = await se("meeting.speaker.clip", { id: C, label: x });
        if (S || T.value.id !== C) return;
        if (!P?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        W(), c[x] = P.dataUrl, a[x] = A(x);
      } catch (P) {
        !S && T.value.id === C && (p.value = ie.errorMessage(P));
      } finally {
        delete E[x];
      }
    }
    async function oe(x) {
      if (!_.value || w.value) return;
      const C = T.value.segments.filter((P) => P.speakerLabel === x).sort((P, q) => P.start - q.start).map((P) => P.id);
      if (C.length) {
        w.value = x, p.value = "";
        try {
          const P = await se("meeting.exportClips", { id: T.value.id, segmentIds: C, withText: !1 });
          if (!P) return;
          I.value = P, k.success(t.t("已导出：{name}", { name: P.name }));
        } catch (P) {
          p.value = ie.errorMessage(P);
        } finally {
          w.value = "";
        }
      }
    }
    function ae(x, C) {
      x.isComposing || x.keyCode === 229 || te(C, "external");
    }
    async function te(x, C) {
      const P = ($[x] || "").trim();
      if (!(C === "external" && !P) && g.value !== x) {
        g.value = x, p.value = "";
        try {
          await se("meeting.speaker.mark", { id: T.value.id, label: x, kind: C, ...C === "external" ? { name: P } : {} }), m.value = "", r("changed");
        } catch (q) {
          p.value = ie.errorMessage(q);
        } finally {
          g.value = "";
        }
      }
    }
    async function de(x) {
      const C = d[x];
      if (!C) return;
      let P;
      const q = Yt(T.value, C, fe.value?.me?.person?.id);
      if (q) {
        const me = n.detail.names[C]?.name || O.value.people.find((le) => le.id === C)?.name || C, pe = await Jt(me, q, "speaker", T.value.status === "pending_review");
        if (pe === null) return;
        P = pe;
      }
      g.value = x, p.value = "";
      try {
        await se("meeting.speaker.assign", { id: T.value.id, label: x, personId: C, ...P === void 0 ? {} : { reconfirm: P } }), m.value = "", r("changed");
      } catch (me) {
        p.value = ie.errorMessage(me);
      } finally {
        g.value = "";
      }
    }
    return (x, C) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: u,
        class: e.normalizeClass(["mm-sa", { quiet: M.value, flat: l.inDialog }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", Is, [
          l.inDialog ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "h4",
            Ms,
            e.toDisplayString(M.value ? x.$t("更正发言人") : x.$t("指认发言人")),
            1
            /* TEXT */
          )),
          e.createElementVNode(
            "span",
            zs,
            e.toDisplayString(M.value ? x.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : J.value.length ? x.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: J.value.length }) : x.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          C[3] || (C[3] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          M.value && !l.inDialog ? (e.openBlock(), e.createElementBlock("button", {
            key: 1,
            type: "button",
            class: "ss-link",
            "aria-expanded": z.value,
            "data-test": "mm-speaker-toggle",
            onClick: C[0] || (C[0] = (P) => z.value = !z.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(z.value ? x.$t("收起") : x.$t("展开")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(z.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
              },
              null,
              2
              /* CLASS */
            )
          ], 8, As)) : e.createCommentVNode("v-if", !0)
        ]),
        !l.detail.my.isHost && !M.value ? (e.openBlock(), e.createElementBlock("p", js, [
          C[4] || (C[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(x.$t("等待主持人 {name} 指认发言人", { name: y.value })),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0),
        z.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(Q.value, (P) => (e.openBlock(), e.createElementBlock("article", {
                key: P.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !F(P), ignored: P.kind === "ignored" }]),
                "data-test": `mm-speaker-${P.label}`
              }, [
                e.createElementVNode("div", Fs, [
                  e.createElementVNode(
                    "span",
                    Os,
                    e.toDisplayString(P.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(x.$t("{n} 段 · 约 {t}", { n: P.count, t: e.unref(Oe)(P.seconds) })),
                    1
                    /* TEXT */
                  ),
                  P.uncertain ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sa__unsure-chip",
                    "data-test": `mm-speaker-uncertain-${P.label}`
                  }, e.toDisplayString(x.$t("零散短句")), 9, Us)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Ps, [
                  P.uncertain && !F(P) ? (e.openBlock(), e.createElementBlock("p", {
                    key: 0,
                    class: "ss-note warn mm-sa__unsure",
                    "data-test": `mm-speaker-uncertain-hint-${P.label}`
                  }, [
                    C[5] || (C[5] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(x.$t("这些是声音太短、和本场谁都不像的零散短句，系统分不清是谁，可能来自不同的人。请逐段试听，在下面的纪要里逐段改发言人；都是杂音就整组标「无效」。")),
                      1
                      /* TEXT */
                    )
                  ], 8, Rs)) : e.createCommentVNode("v-if", !0),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(P.samples, (q, me) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: me },
                      e.toDisplayString(q),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c[P.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 1,
                    src: c[P.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: C[1] || (C[1] = (q) => W(q.target))
                  }, null, 40, qs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Hs, [
                  e.createCommentVNode(" 文字记录导入的会议没有录音，不给「试听」（B-105） "),
                  _.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!E[P.label],
                    "data-test": `mm-speaker-clip-${P.label}`,
                    onClick: (q) => ne(P.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(E[P.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(x.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ks)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !_.value || !!w.value || !P.count,
                    title: _.value ? x.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: P.count }) : x.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${P.label}`,
                    onClick: (q) => oe(P.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(w.value === P.label ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(x.$t("导出")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ws),
                  F(P) && m.value !== P.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      P.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${P.label}`
                      }, e.toDisplayString(x.$t("外部人员 · {name}", { name: P.externalName || P.label })), 9, Gs)) : P.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${P.label}`
                      }, e.toDisplayString(x.$t("无效 / 杂音")), 9, xs)) : (e.openBlock(), e.createElementBlock("span", Ys, [
                        e.createTextVNode(
                          e.toDisplayString(N(P.personId)),
                          1
                          /* TEXT */
                        ),
                        P.matchedBy === "voiceprint" && P.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(x.$t("声纹 {p}", { p: P.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : P.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(x.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])),
                      P.personId && l.detail.names[P.personId]?.left ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Js,
                        e.toDisplayString(x.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      l.detail.my.isHost && D.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${P.label}`,
                        onClick: (q) => V(P)
                      }, e.toDisplayString(x.$t("更正")), 9, Qs)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : l.detail.my.isHost && D.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode("div", {
                        class: "mm-sa__modes",
                        role: "radiogroup",
                        "aria-label": x.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(o, (q) => e.createElementVNode("button", {
                            key: q.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": L(P.label) === q.key,
                            class: e.normalizeClass({ on: L(P.label) === q.key }),
                            "data-test": `mm-speaker-mode-${q.key}-${P.label}`,
                            onClick: (me) => i[P.label] = q.key
                          }, e.toDisplayString(q.title), 11, Zs)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, Xs),
                      L(P.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(yt, {
                            "model-value": d[P.label] || "",
                            "onUpdate:modelValue": (q) => d[P.label] = q,
                            class: "mm-sa__select",
                            people: O.value,
                            pinned: T.value.attendeeIds,
                            "pinned-label": x.$t("本场参会人"),
                            names: l.detail.names,
                            hint: (q) => U(q, P.label) ? x.$t("（已指认给 {l}）", { l: U(q, P.label) }) : "",
                            "aria-label": x.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${P.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !d[P.label] || g.value === P.label,
                            "data-test": `mm-speaker-save-${P.label}`,
                            onClick: (q) => de(P.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g.value === P.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(x.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, er)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : L(P.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (q) => $[P.label] = q,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: x.$t("称呼，例如「客户 王总」"),
                            "aria-label": x.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${P.label}`,
                            onKeydown: e.withKeys((q) => ae(q, P.label), ["enter"])
                          }, null, 40, tr), [
                            [e.vModelText, $[P.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !($[P.label] || "").trim() || g.value === P.label,
                            "data-test": `mm-speaker-ext-save-${P.label}`,
                            onClick: (q) => te(P.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g.value === P.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(x.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, lr)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            nr,
                            e.toDisplayString(x.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: g.value === P.label,
                            "data-test": `mm-speaker-ign-save-${P.label}`,
                            onClick: (q) => te(P.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g.value === P.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(x.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, ar)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      m.value === P.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: C[2] || (C[2] = (q) => m.value = "")
                        },
                        e.toDisplayString(x.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    or,
                    e.toDisplayString(x.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Ls))),
              128
              /* KEYED_FRAGMENT */
            )),
            I.value ? (e.openBlock(), e.createElementBlock("p", sr, [
              C[6] || (C[6] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(x.$t("已导出 {name}（{n} 段，时长 {t}）", { name: I.value.name, n: I.value.segments, t: e.unref(Oe)(I.value.durationSec) })),
                1
                /* TEXT */
              ),
              I.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                rr,
                e.toDisplayString(I.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            p.value ? (e.openBlock(), e.createElementBlock("p", ir, [
              C[7] || (C[7] = e.createElementVNode(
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
              "small",
              cr,
              e.toDisplayString(M.value ? x.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : x.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}), mr = /* @__PURE__ */ ge(dr, [["__scopeId", "data-v-c6f5eb13"]]), ur = ["aria-label"], pr = { class: "mm-sad" }, vr = { class: "mm-sad__head" }, kr = { class: "mm-sad__title" }, gr = ["title"], fr = ["title", "aria-label"], yr = { class: "mm-sad__body" }, Er = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignDialog",
  props: {
    detail: {}
  },
  emits: ["close", "changed"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = e.computed(() => n.detail.meeting.status !== "pending_assign"), o = e.computed(() => u.value ? t.t("更正发言人") : t.t("指认发言人"));
    function c(a) {
      a.key === "Escape" && !a.defaultPrevented && r("close");
    }
    return e.onMounted(() => document.addEventListener("keydown", c)), e.onBeforeUnmount(() => document.removeEventListener("keydown", c)), (a, d) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-sad-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": o.value,
        "data-test": "mm-speaker-dialog",
        onClick: d[2] || (d[2] = e.withModifiers((i) => r("close"), ["self"]))
      }, [
        e.createElementVNode("section", pr, [
          e.createElementVNode("header", vr, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-sad__icon", { warn: !u.value }]),
                "aria-hidden": "true"
              },
              [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(u.value ? "ri-user-settings-line" : "ri-user-search-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("div", kr, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(o.value),
                1
                /* TEXT */
              ),
              e.createElementVNode("small", {
                title: l.detail.meeting.title
              }, e.toDisplayString(l.detail.meeting.title), 9, gr)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-sad__x",
              title: a.$t("关闭"),
              "aria-label": a.$t("关闭"),
              "data-test": "mm-speaker-dialog-close",
              onClick: d[0] || (d[0] = (i) => r("close"))
            }, [...d[3] || (d[3] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, fr)
          ]),
          e.createElementVNode("div", yr, [
            (e.openBlock(), e.createBlock(mr, {
              key: u.value ? "correct" : "assign",
              detail: l.detail,
              "in-dialog": "",
              onChanged: d[1] || (d[1] = (i) => r("changed"))
            }, null, 8, ["detail"]))
          ])
        ])
      ], 8, ur)
    ]));
  }
}), $r = /* @__PURE__ */ ge(Er, [["__scopeId", "data-v-a9932f8e"]]), Nr = ["disabled"], Vr = ["disabled"], hr = {
  key: 0,
  class: "ss-note warn mm-stale",
  "data-test": "mm-minutes-stale"
}, br = ["disabled"], _r = {
  key: 0,
  "data-test": "mm-summary"
}, Br = { class: "mm-summary" }, wr = {
  key: 1,
  class: "ss-muted"
}, Sr = {
  key: 2,
  class: "ss-muted"
}, Dr = {
  key: 3,
  class: "ss-muted"
}, Cr = {
  key: 4,
  class: "ss-muted"
}, Tr = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, Ir = ["onUpdate:modelValue", "aria-label", "data-test"], Mr = { class: "ss-actions" }, zr = ["disabled"], Ar = ["disabled"], jr = {
  key: 3,
  class: "ss-note"
}, Lr = {
  key: 4,
  class: "ss-note danger"
}, Fr = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {},
    wide: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = e.computed(() => n.detail.meeting), o = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(u.value.status)), c = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(u.value.status)), a = e.computed(() => n.detail.my.isHost && !o.value && n.detail.projectStatus === "active"), d = e.ref(!1), i = e.ref(""), $ = e.ref(""), E = e.ref(""), g = e.reactive({ summary: ["", "", ""] });
    function w() {
      g.summary = [0, 1, 2].map((m) => u.value.summaryLines[m] || ""), $.value = "", E.value = "", d.value = !0;
    }
    async function I() {
      i.value = "save", $.value = "";
      try {
        await se("meeting.minutes.save", {
          id: u.value.id,
          summaryLines: g.summary.map((m) => m.trim()).filter(Boolean)
        }), d.value = !1, r("changed");
      } catch (m) {
        $.value = ie.errorMessage(m);
      } finally {
        i.value = "";
      }
    }
    async function k() {
      i.value = "ai", $.value = "", E.value = "";
      try {
        const m = await se("meeting.minutes.reorganize", { id: u.value.id });
        E.value = m?.note || t.t("已重新整理"), r("changed");
      } catch (m) {
        $.value = ie.errorMessage(m);
      } finally {
        i.value = "";
      }
    }
    return (m, p) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-side", { wide: l.wide }]),
        "data-test": "mm-decisions"
      },
      [
        e.createElementVNode("h5", null, [
          e.createTextVNode(
            e.toDisplayString(o.value ? m.$t("纪要摘要（草稿）") : m.$t("纪要摘要")) + " ",
            1
            /* TEXT */
          ),
          p[2] || (p[2] = e.createElementVNode(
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
                disabled: !!i.value,
                "data-test": "mm-minutes-edit",
                onClick: w
              }, [
                p[1] || (p[1] = e.createElementVNode(
                  "i",
                  { class: "ri-pencil-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(m.$t("编辑")),
                  1
                  /* TEXT */
                )
              ], 8, Nr),
              c.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-link",
                disabled: !!i.value || !u.value.segments.length,
                "data-test": "mm-minutes-reorganize",
                onClick: k
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(i.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(m.$t("AI 重新整理")),
                  1
                  /* TEXT */
                )
              ], 8, Vr)) : e.createCommentVNode("v-if", !0)
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        c.value && u.value.minutesStale && !d.value ? (e.openBlock(), e.createElementBlock("p", hr, [
          p[3] || (p[3] = e.createElementVNode(
            "i",
            { class: "ri-refresh-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(m.$t("发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!i.value || !u.value.segments.length,
            "data-test": "mm-minutes-stale-reorganize",
            onClick: k
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(i.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(m.$t("AI 重新整理")),
              1
              /* TEXT */
            )
          ], 8, br)
        ])) : e.createCommentVNode("v-if", !0),
        d.value ? (e.openBlock(), e.createElementBlock("div", Tr, [
          e.createElementVNode(
            "h6",
            null,
            e.toDisplayString(m.$t("纪要摘要（最多 3 行）")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(g.summary, (S, T) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
              key: T,
              "onUpdate:modelValue": (M) => g.summary[T] = M,
              type: "text",
              maxlength: "200",
              "aria-label": m.$t("摘要第 {n} 行", { n: T + 1 }),
              "data-test": `mm-summary-input-${T}`
            }, null, 8, Ir)), [
              [e.vModelText, g.summary[T]]
            ])),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("div", Mr, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !!i.value,
              "data-test": "mm-minutes-save",
              onClick: I
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(i.value === "save" ? "ri-loader-4-line spin" : "ri-check-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(m.$t("保存")),
                1
                /* TEXT */
              )
            ], 8, zr),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!i.value,
              onClick: p[0] || (p[0] = (S) => d.value = !1)
            }, e.toDisplayString(m.$t("取消")), 9, Ar)
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" 只显示纪要摘要（2026-12-05 用户定：不再列「AI 识别的决议事项」；决议数据还在，生成任务时照常用） "),
            u.value.summaryLines.length && (!o.value || c.value) ? (e.openBlock(), e.createElementBlock("div", _r, [
              e.createElementVNode("ul", Br, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(u.value.summaryLines, (S, T) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: T },
                    e.toDisplayString(S),
                    1
                    /* TEXT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ])) : (e.openBlock(), e.createElementBlock(
              "p",
              wr,
              e.toDisplayString(o.value ? m.$t("处理完成后在这里生成纪要摘要") : m.$t("没有纪要摘要")),
              1
              /* TEXT */
            )),
            c.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Sr,
              e.toDisplayString(m.$t("AI 初稿，定稿前请核对：摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
              1
              /* TEXT */
            )) : o.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Dr,
              e.toDisplayString(m.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
              1
              /* TEXT */
            )) : a.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Cr,
              e.toDisplayString(m.$t("纪要已定稿：发现错字可以编辑修正。")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        E.value ? (e.openBlock(), e.createElementBlock("p", jr, [
          p[4] || (p[4] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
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
        $.value ? (e.openBlock(), e.createElementBlock("p", Lr, [
          p[5] || (p[5] = e.createElementVNode(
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
      ],
      2
      /* CLASS */
    ));
  }
}), Or = /* @__PURE__ */ ge(Fr, [["__scopeId", "data-v-2c974122"]]), Ur = ["data-test"], Pr = ["placeholder", "aria-label", "data-test"], Rr = ["disabled", "data-test"], qr = {
  key: 1,
  class: "ss-note danger"
}, Hr = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = e.computed(() => n.detail.meeting), o = e.computed(() => u.value.segments.find((p) => p.id === n.segmentId)?.speakerLabel || ""), c = e.ref(`label:${o.value}`), a = e.ref(""), d = e.ref(!1), i = e.ref(""), $ = e.ref({ depts: [], people: [] }), E = e.computed(() => {
      const p = u.value.speakers.map((S) => ({
        value: `label:${S.label}`,
        label: S.kind === "external" ? t.t("{name}（外部人员）", { name: S.externalName || S.label }) : S.kind === "ignored" ? t.t("无效 / 杂音") : S.personId ? t.t("{p0}（{p1}）", { p0: gt(n.detail, S.label), p1: S.label }) : S.label,
        sub: S.personId && n.detail.names[S.personId]?.deptName || ""
      }));
      return p.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), u.value.speakers.some((S) => S.kind === "ignored") || p.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), p;
    }), g = e.computed(() => u.value.speakers.filter((p) => !p.kind).map((p) => p.personId).filter(Boolean)), w = e.computed({
      get: () => c.value.startsWith("person:") ? c.value.slice(7) : c.value,
      set: (p) => {
        c.value = p ? /^(label|external|ignored):/.test(p) ? p : `person:${p}` : "";
      }
    }), I = e.computed(() => !c.value || c.value === `label:${o.value}` ? !1 : c.value === "external:" ? !!a.value.trim() : !0);
    function k(p) {
      p.isComposing || p.keyCode === 229 || m();
    }
    async function m() {
      if (!I.value || d.value) return;
      const p = c.value.indexOf(":"), [S, T] = [c.value.slice(0, p), c.value.slice(p + 1)], M = S === "label" ? { label: T } : S === "external" ? { external: a.value.trim() } : S === "ignored" ? { ignored: !0 } : { personId: T }, z = S === "person" ? T : S === "label" ? u.value.speakers.find((A) => A.label === T && !A.kind)?.personId : void 0;
      let D;
      const O = Yt(u.value, z, fe.value?.me?.person?.id);
      if (O && z) {
        const A = n.detail.names[z]?.name || $.value.people.find((y) => y.id === z)?.name || z, _ = await Jt(A, O, "speaker", u.value.status === "pending_review");
        if (_ === null) return;
        D = _;
      }
      d.value = !0, i.value = "";
      try {
        await se("meeting.segment.speaker", { id: u.value.id, segmentId: n.segmentId, ...M, ...D === void 0 ? {} : { reconfirm: D } }), r("done", !0);
      } catch (A) {
        i.value = ie.errorMessage(A);
      } finally {
        d.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        $.value = await et();
      } catch (p) {
        i.value = ie.errorMessage(p);
      }
    }), (p, S) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${l.segmentId}`
    }, [
      e.createVNode(yt, {
        modelValue: w.value,
        "onUpdate:modelValue": S[0] || (S[0] = (T) => w.value = T),
        class: "mm-ssp__select",
        people: $.value,
        extras: E.value,
        "extras-label": p.$t("本场发言人 / 非员工"),
        exclude: g.value,
        "aria-label": p.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${l.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      c.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": S[1] || (S[1] = (T) => a.value = T),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: p.$t("称呼，例如「客户 王总」"),
        "aria-label": p.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${l.segmentId}`,
        onKeydown: e.withKeys(k, ["enter"])
      }, null, 40, Pr)), [
        [e.vModelText, a.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: d.value || !I.value,
        "data-test": `mm-seg-speaker-save-${l.segmentId}`,
        onClick: m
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
      ], 8, Rr),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: S[2] || (S[2] = (T) => r("done", !1))
        },
        e.toDisplayString(p.$t("取消")),
        1
        /* TEXT */
      ),
      i.value ? (e.openBlock(), e.createElementBlock("p", qr, [
        S[3] || (S[3] = e.createElementVNode(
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
    ], 8, Ur));
  }
}), pl = /* @__PURE__ */ ge(Hr, [["__scopeId", "data-v-9ec7173d"]]);
function lt(l) {
  return !!l.objection && l.objection.stage !== "resolved";
}
function Tt(l) {
  if (lt(l)) {
    const s = l.objection.stage;
    if (s === "review") return t.t("待复核");
    if (s === "dept_reply") return t.t("待部门回应");
    if (s === "arbitration") return t.t("待裁决");
  }
  return ct[l.status] ?? l.status;
}
function Kr(l) {
  return lt(l) ? _l(l.objection) : ct[l.status] ?? l.status;
}
function Cl(l) {
  if (lt(l)) return "bad";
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
function Wr(l) {
  const s = (n) => /^\d{4}-\d{2}-\d{2}$/.test(String(n.due || "")) ? String(n.due) : "";
  return [...l].sort((n, r) => {
    const u = s(n), o = s(r);
    return !u || !o ? +!u - +!o || (r.createdAt || 0) - (n.createdAt || 0) : o.localeCompare(u) || (r.createdAt || 0) - (n.createdAt || 0) || String(n.title).localeCompare(String(r.title));
  });
}
const vl = (l) => String(l || "").toLowerCase().replace(/\s+/g, "");
function Tl(l, s) {
  const n = vl(l), r = vl(s);
  if (!r || n.includes(r)) return !0;
  const u = String(s).toLowerCase().split(/\s+/).filter(Boolean);
  if (u.length > 1 && u.every((c) => n.includes(c))) return !0;
  let o = 0;
  for (const c of n) if (c === r[o] && ++o === r.length) return !0;
  return !1;
}
function Il(l) {
  return l.ownerIds?.length ? l.ownerIds : l.ownerId ? [l.ownerId] : [];
}
function Gr(l, s = Date.now()) {
  const n = new Date(s), r = (u) => Al(new Date(n.getFullYear(), n.getMonth(), n.getDate() + u).getTime());
  return l >= 0 ? { dueFrom: r(-(l - 1)), dueTo: r(0) } : { dueFrom: r(0), dueTo: r(-l - 1) };
}
function Ml(l) {
  return lt(l) ? `objection_${l.objection.stage}` : l.status;
}
const kl = ["to_accept", "objection_review", "objection_dept_reply", "objection_arbitration", "not_started", "in_progress", "done", "cancelled"];
function It(l, s, n = []) {
  const r = (u) => !n.includes(u);
  return l.filter((u) => {
    if (r("project") && s.projectId && u.projectId !== s.projectId || r("meeting") && s.meetingId && u.meetingId !== s.meetingId || r("name") && s.name.trim() && !Tl(u.title, s.name) || r("assignee") && s.assigneeId && u.assigneeId !== s.assigneeId || r("owner") && s.ownerId && !Il(u).includes(s.ownerId) || r("status") && s.status && Ml(u) !== s.status) return !1;
    if (r("due") && (s.dueFrom || s.dueTo)) {
      if (!u.due) return !1;
      const o = String(u.due).slice(0, 10);
      if (s.dueFrom && o < s.dueFrom || s.dueTo && o > s.dueTo) return !1;
    }
    return !0;
  });
}
function Et(l, s) {
  const n = /* @__PURE__ */ new Map();
  for (const r of l)
    for (const u of s(r)) {
      if (!u.id) continue;
      const o = n.get(u.id) ?? { id: u.id, label: u.label || u.id, count: 0 };
      o.count += 1, n.set(u.id, o);
    }
  return [...n.values()];
}
function xr(l, s) {
  const n = It(l, { ...s, meetingId: "" }, ["name", "assignee", "owner", "due", "status"]), r = It(l, s, ["name", "assignee", "owner", "due", "status"]), u = (o) => {
    const c = kl.indexOf(o);
    return c < 0 ? kl.length : c;
  };
  return {
    statuses: Et(r, (o) => [{ id: Ml(o), label: Tt(o) }]).sort((o, c) => u(o.id) - u(c.id)),
    meetings: Et(n, (o) => [{ id: o.meetingId, label: o.meetingTitle }]),
    assignees: Et(r, (o) => [{ id: o.assigneeId, label: o.deptName ? `${o.assigneeName} · ${o.deptName}` : o.assigneeName }]),
    owners: Et(r, (o) => {
      if (o.owners?.length) return o.owners.map((a) => ({ id: a.id, label: a.name }));
      const c = Il(o);
      return c.map((a) => ({ id: a, label: c.length === 1 ? o.ownerName : a }));
    })
  };
}
function Ge(l) {
  const s = Number(l);
  return Number.isFinite(s) ? Math.max(0, Math.min(100, Math.round(s))) : 0;
}
function zl(l, s) {
  return s > 0 ? Ge(l / s * 100) : 0;
}
const Le = (l) => String(l).padStart(2, "0");
function xe(l, s = !1) {
  if (!l) return "—";
  const n = new Date(l), r = `${n.getFullYear()}-${Le(n.getMonth() + 1)}-${Le(n.getDate())} ${Le(n.getHours())}:${Le(n.getMinutes())}`;
  return s ? `${r}:${Le(n.getSeconds())}` : r;
}
function st(l) {
  if (!l) return "";
  const s = new Date(l);
  return `${Le(s.getMonth() + 1)}-${Le(s.getDate())} ${Le(s.getHours())}:${Le(s.getMinutes())}`;
}
function Xe(l) {
  if (!l) return "";
  const s = new Date(l);
  return `${Le(s.getMonth() + 1)}-${Le(s.getDate())}`;
}
function Al(l = Date.now()) {
  const s = new Date(l);
  return `${s.getFullYear()}-${Le(s.getMonth() + 1)}-${Le(s.getDate())}`;
}
function Kt(l, s, n = "") {
  if (!s) return n;
  const r = l?.[s];
  return r ? typeof r == "string" ? r : r.name || n || s : n || s;
}
const Yr = /* @__PURE__ */ new Set([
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
function Jr(l) {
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
function Qr(l) {
  return (l ?? []).filter((s) => Yr.has(s.action)).sort((s, n) => n.at - s.at);
}
function Xr(l) {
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
function Zr(l, s) {
  const n = {}, r = l.title.trim(), u = l.standard.trim(), o = l.due.trim();
  return r && r !== s.title && (n.title = r), u && u !== s.standard && (n.standard = u), o && o !== s.due && (n.due = o), Object.keys(n).length ? n : void 0;
}
function ei(l) {
  return { title: l.title, standard: l.standard, due: l.objection?.suggestedDue || l.due };
}
function ti(l, s) {
  return s?.review || s?.reply || s?.escalate || s?.arbitrate || lt(l) ? "objection" : "detail";
}
function li(l, s, n, r = {}) {
  return s ? r.arbitrate ? t.t("项目负责人") : r.review ? t.t("任务负责人") : r.accept || r.object || r.progress || r.complete || r.change || r.reply || r.escalate || l.assigneeId === s ? t.t("部门负责人") : (l.ownerIds?.length ? l.ownerIds : [l.ownerId]).includes(s) ? t.t("任务负责人") : n && n === s ? t.t("项目负责人") : t.t("项目成员") : "";
}
function ni(l, s) {
  return !l || !s ? "" : l.ownerId === s ? t.t("项目负责人") : l.memberIds.includes(s) ? t.t("项目成员") : "";
}
const jl = ["active", "closing", "archived"];
function ai(l) {
  const s = jl.indexOf(l);
  return s < 0 ? 0 : s;
}
function oi(l) {
  return l === "active" ? "brand" : l === "closing" ? "warn" : "muted";
}
function $t(l, s = [], n = {}) {
  if (l.kind === "objection") {
    const o = s.find((c) => c.id === l.id)?.objection?.stage === "arbitration" && n.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: o, link: { kind: "task", id: l.id } };
  }
  if (l.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: l.id } };
  const r = s.find((u) => u.id === l.id)?.overdue;
  return { chip: r ? t.t("逾期") : t.t("未完成"), tone: r ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: l.id } };
}
function si(l) {
  const s = l ?? [], n = new Set(s.filter((r) => r.kind === "objection").map((r) => r.id));
  return s.filter((r) => !(r.kind === "task" && n.has(r.id)));
}
function ri(l) {
  return l ? l.kind === "project" ? { projectId: l.id, tab: "gantt" } : l.kind === "project_summary" ? { projectId: l.id, tab: "summary" } : l.kind === "report" ? l.anchor ? { projectId: l.id, reportId: l.anchor, tab: "reports" } : { projectId: l.id, reportId: l.id, tab: "reports" } : null : null;
}
function Ll(l, s, n) {
  const r = Math.max(1, Math.ceil(l.length / n)), u = Math.min(Math.max(1, s), r);
  return { rows: l.slice((u - 1) * n, u * n), page: u, pages: r };
}
function Mt(l) {
  if (typeof l == "string") return l;
  if (l && typeof l == "object") {
    const s = l;
    for (const n of ["url", "link", "href"]) if (typeof s[n] == "string") return s[n];
  }
  return "";
}
function Qt(l, s, n) {
  const r = n.trim().toLowerCase();
  return r ? [l.name, l.title, s].some((u) => String(u || "").toLowerCase().includes(r)) : !0;
}
function Fl(l, s) {
  if (!s.length) return "none";
  const n = s.filter((r) => l.has(r)).length;
  return n === 0 ? "none" : n === s.length ? "all" : "some";
}
function ii(l, s) {
  const n = new Set(l);
  if (Fl(l, s) === "all") for (const r of s) n.delete(r);
  else for (const r of s) n.add(r);
  return n;
}
function gl(l, s, n = {}) {
  const r = l.filter((o) => !o.left);
  if (s.size) {
    const o = r.filter((c) => s.has(c.person.id));
    return { mode: "picked", rows: o, collected: o.filter((c) => c.status === "collected").length };
  }
  const u = r.filter((o) => o.status === "missing");
  return !u.length && n.fallbackAll ? { mode: "all", rows: r, collected: r.length } : { mode: "missing", rows: u, collected: 0 };
}
function ci(l, s) {
  const n = [];
  for (const r of l) {
    const u = s(r.speakerLabel), o = n.find((c) => c.name === u);
    o ? o.count += 1 : n.push({ name: u, count: 1 });
  }
  return n;
}
function di(l, s, n) {
  return n ? l.filter((r) => s(r.speakerLabel) === n) : l;
}
function mi(l) {
  return l.reduce((s, n) => s + Math.max(0, n.end - n.start), 0);
}
async function zt(l) {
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
function ui(l) {
  if (!l) return "";
  const s = window.electronAPI?.getPathForFile;
  try {
    return (s ? s(l) : l.path) || "";
  } catch {
    return "";
  }
}
function pi(l, s) {
  const n = _e.useNotificationStore(), r = t.t("这场会议是文字记录导入的，没有录音可以导出"), u = e.ref(!1), o = e.ref(/* @__PURE__ */ new Set()), c = e.ref(""), a = e.ref(!1), d = e.ref(""), i = e.ref(""), $ = e.ref(null), E = e.computed(() => [...l().meeting.segments].sort((O, A) => O.start - A.start)), g = (O) => gt(l(), O), w = e.computed(() => ci(E.value, g)), I = e.computed(() => E.value.filter((O) => o.value.has(O.id))), k = e.computed(() => mi(I.value));
  e.watch(() => l().meeting.segments.map((O) => O.id).join(","), () => {
    const O = new Set(l().meeting.segments.map((_) => _.id)), A = new Set([...o.value].filter((_) => O.has(_)));
    A.size !== o.value.size && (o.value = A);
  }), e.watch(() => l().meeting.id, () => {
    o.value = /* @__PURE__ */ new Set(), c.value = "", u.value = !1, $.value = null, i.value = "";
  });
  function m() {
    u.value = !u.value, u.value || (c.value = "");
  }
  function p(O) {
    const A = new Set(o.value);
    A.has(O) ? A.delete(O) : A.add(O), o.value = A;
  }
  function S(O) {
    const A = new Set(o.value);
    for (const _ of O) A.add(_);
    o.value = A;
  }
  function T() {
    o.value = /* @__PURE__ */ new Set();
  }
  async function M(O, A) {
    if (!(!s() || d.value || !O.length)) {
      d.value = A, i.value = "";
      try {
        const _ = await se("meeting.exportClips", { id: l().meeting.id, segmentIds: O, withText: a.value });
        if (!_) return;
        $.value = _, n.success(t.t("已导出：{name}", { name: _.name }));
      } catch (_) {
        i.value = ie.errorMessage(_), n.error(i.value);
      } finally {
        d.value = "";
      }
    }
  }
  return {
    noAudioText: r,
    picking: u,
    picked: o,
    speakerFilter: c,
    withText: a,
    busy: d,
    error: i,
    result: $,
    transcript: E,
    nameOf: g,
    speakers: w,
    selectedList: I,
    selectedSec: k,
    togglePicking: m,
    togglePick: p,
    selectAll: S,
    clearSelection: T,
    exportOne: (O) => M([O], O),
    exportSelected: () => M(I.value.map((O) => O.id), "many")
  };
}
const vi = ["data-view"], ki = { class: "mm-min__bar" }, gi = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, fi = ["aria-selected"], yi = ["aria-selected"], Ei = { class: "ss-muted" }, $i = ["title"], Ni = ["disabled"], Vi = ["disabled", "title"], hi = ["disabled"], bi = {
  key: 0,
  class: "mm-min__note",
  "data-test": "mm-clip-no-audio"
}, _i = {
  key: 1,
  class: "mm-min__clipbar",
  "data-test": "mm-clip-bar"
}, Bi = ["aria-label"], wi = { value: "" }, Si = ["value"], Di = ["disabled"], Ci = {
  class: "mm-min__count",
  "data-test": "mm-clip-count"
}, Ti = ["disabled"], Ii = {
  key: 0,
  class: "mm-min__why",
  "data-test": "mm-clip-note"
}, Mi = {
  key: 3,
  class: "ss-note danger",
  "data-test": "mm-clip-error"
}, zi = {
  key: 1,
  class: "mm-min__empty"
}, Ai = ["data-test"], ji = ["aria-expanded", "onClick"], Li = {
  key: 0,
  class: "mm-topic__body"
}, Fi = { class: "mm-seg__body" }, Oi = { class: "mm-seg__who" }, Ui = { class: "mm-seg__name" }, Pi = {
  key: 0,
  class: "mm-mini"
}, Ri = ["title", "data-test", "onClick"], qi = { key: 2 }, Hi = {
  key: 3,
  class: "mm-mini brand"
}, Ki = ["title"], Wi = ["title"], Gi = ["title", "data-test"], xi = ["data-test"], Yi = { class: "ss-actions" }, Ji = ["disabled", "data-test", "onClick"], Qi = {
  key: 2,
  class: "mm-seg__text"
}, Xi = {
  key: 3,
  class: "mm-seg__return"
}, Zi = ["placeholder", "data-test"], ec = ["disabled", "data-test", "onClick"], tc = {
  key: 0,
  class: "mm-seg__ops"
}, lc = ["data-test", "onClick"], nc = ["data-test", "onClick"], ac = ["data-test", "onClick"], oc = ["data-test", "onClick"], sc = ["data-test", "onClick"], rc = {
  class: "mm-min__empty",
  "data-test": "mm-speeches-empty"
}, ic = {
  key: 4,
  class: "mm-timeline"
}, cc = ["data-test"], dc = ["aria-expanded", "data-test", "onClick"], mc = ["data-test"], uc = ["data-test"], pc = { class: "mm-ctx__body" }, vc = { class: "mm-seg__who" }, kc = { class: "mm-seg__name" }, gc = ["title", "data-test", "onClick"], fc = { key: 1 }, yc = { class: "mm-ctx__text" }, Ec = ["checked", "aria-label", "data-test", "onChange"], $c = { class: "mm-seg__body" }, Nc = { class: "mm-seg__who" }, Vc = { class: "mm-seg__name" }, hc = {
  key: 0,
  class: "mm-mini"
}, bc = ["title", "data-test", "onClick"], _c = { key: 2 }, Bc = {
  key: 3,
  class: "mm-mini brand"
}, wc = ["title"], Sc = ["title"], Dc = ["title", "data-test"], Cc = ["disabled", "title", "data-test", "onClick"], Tc = ["data-test"], Ic = { class: "ss-actions" }, Mc = ["disabled", "data-test", "onClick"], zc = {
  key: 2,
  class: "mm-seg__text"
}, Ac = ["data-test"], jc = {
  key: 4,
  class: "mm-seg__return"
}, Lc = ["placeholder", "data-test"], Fc = ["disabled", "data-test", "onClick"], Oc = {
  key: 1,
  class: "mm-seg__ops"
}, Uc = ["data-test", "onClick"], Pc = ["data-test", "onClick"], Rc = ["data-test", "onClick"], qc = ["data-test", "onClick"], Hc = ["data-test", "onClick"], Kc = {
  key: 5,
  class: "ss-note danger"
}, Wc = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: { default: "" },
    anchorSeq: { default: 0 },
    view: { default: "topics" }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = _e.useNotificationStore(), o = Ae.useDialog(), c = e.ref("all"), a = e.ref(/* @__PURE__ */ new Set()), d = e.ref(/* @__PURE__ */ new Set()), i = e.ref(""), $ = e.ref(""), E = e.ref(""), g = e.ref(""), w = e.ref(""), I = e.ref(!1), k = e.ref(!1), m = e.ref(""), p = e.computed(() => n.detail.meeting), S = e.computed(() => fe.value?.me?.person?.id), T = e.computed(() => new Map(p.value.segments.map((v) => [v.id, v]))), M = e.computed(() => Nn(n.detail)), z = e.computed(() => [...p.value.segments].sort((v, f) => v.start - f.start)), D = e.computed(() => p.value.confirmations.find((v) => v.personId === S.value)), O = e.computed(() => p.value.segments.filter((v) => ft(n.detail, v.speakerLabel, S.value)).length), A = e.computed(() => $n(n.detail, S.value, 2)), _ = e.computed(() => {
      const v = M.value.map((f, b) => ({ ...f, origIndex: b }));
      return c.value !== "mine" ? v : v.map((f) => {
        const b = f.segmentIds.filter((K) => le(K));
        return { ...f, segmentIds: b, speakers: b.length ? [de(b[0])] : [] };
      }).filter((f) => f.segmentIds.length > 0);
    }), y = e.computed(() => c.value === "mine" ? z.value.filter((v) => le(v.id)) : z.value), N = e.computed(() => oe.picking && oe.speakerFilter && c.value === "all" ? di(y.value, (v) => gt(n.detail, v), oe.speakerFilter) : y.value), F = e.computed(() => p.value.segments.filter((v) => v.originalText !== void 0 && v.originalText !== v.text).length), L = e.ref(!1), Q = e.computed(() => p.value.status === "pending_review" && n.detail.my.isHost && n.detail.projectStatus === "active"), J = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(p.value.status)), U = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], V = e.computed(() => U.includes(p.value.status)), W = e.computed(() => V.value && n.detail.my.isHost && n.detail.projectStatus === "active"), ne = e.computed(() => p.value.files.some((v) => (v.kind === "audio" || v.kind === "video") && !!v.path)), oe = e.reactive(pi(() => n.detail, () => ne.value)), ae = e.computed(() => {
      if (c.value === "mine")
        return p.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: O.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: O.value });
      const v = (p.value.topics || []).length, f = n.view === "speeches" ? t.t("按时间顺序 · 共 {n} 段", { n: p.value.segments.length }) : v ? t.t("AI 整理 · {n} 个议题", { n: v }) : t.t("AI 整理");
      return Q.value ? `${f} · ${t.t("悬停段落可修改、退回或改发言人")}` : p.value.status === "pending_confirm" && n.detail.my.isHost ? `${f} · ${t.t("悬停段落可补全文字或改发言人")}` : p.value.status === "pending_confirm" && D.value ? `${f} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : J.value ? `${f} · ${t.t("发言人认错了：悬停段落可改发言人")}` : W.value ? `${f} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : V.value ? `${f} · ${t.t("纪要已定稿")}` : f;
    });
    function te(v) {
      return T.value.get(v)?.speakerLabel || "";
    }
    function de(v) {
      return gt(n.detail, te(v));
    }
    function x(v) {
      return yn(n.detail, te(v));
    }
    const C = e.computed(() => n.detail.projectStatus === "active");
    function P(v) {
      return C.value && p.value.status === "pending_confirm" && !!D.value && le(v);
    }
    function q(v) {
      const f = T.value.get(v)?.disputed;
      return !!f && f.by === S.value;
    }
    function me(v) {
      return J.value && !!T.value.get(v)?.disputed;
    }
    function pe(v) {
      return ce(v) || ve(v) || J.value || P(v) || me(v);
    }
    function le(v) {
      return ft(n.detail, te(v), S.value);
    }
    function h(v) {
      return A.value.get(v) || [];
    }
    function j(v) {
      return d.value.has(v);
    }
    function X(v) {
      const f = new Set(d.value);
      f.has(v) ? f.delete(v) : f.add(v), d.value = f;
    }
    function ce(v) {
      return Q.value || W.value ? !0 : n.detail.projectStatus !== "active" ? !1 : p.value.status === "pending_assign" ? n.detail.my.isHost : p.value.status !== "pending_confirm" ? !1 : n.detail.my.isHost || le(v);
    }
    function ve(v) {
      if (!Q.value) return !1;
      const f = Ze(p.value, te(v));
      return !!f && p.value.confirmations.some((b) => b.personId === f);
    }
    function Be(v) {
      return {
        class: ["mm-seg", {
          own: le(v),
          hoverable: pe(v),
          hl: n.anchor === v,
          picking: n.view === "speeches" && oe.picking,
          picked: n.view === "speeches" && oe.picked.has(v),
          editing: i.value === v || E.value === v || w.value === v,
          ignored: fn(p.value, te(v)),
          disputed: !!T.value.get(v)?.disputed
        }],
        "data-seg": v,
        "data-test": `mm-seg-${v}`
      };
    }
    function we(v) {
      return a.value.has(v);
    }
    function De(v) {
      const f = new Set(a.value);
      f.has(v) ? f.delete(v) : f.add(v), a.value = f;
    }
    const ye = e.ref(""), Ee = e.ref(""), Te = /* @__PURE__ */ new Map();
    let he = null, Me = 0, H = !1;
    function G() {
      Me++, he?.pause(), ye.value = "", Ee.value = "";
    }
    function ee(v) {
      return Ee.value === v ? "ri-loader-4-line spin" : ye.value === v ? "ri-pause-fill" : "ri-play-fill";
    }
    async function ke(v) {
      if (ye.value === v && he) {
        G();
        return;
      }
      G();
      const f = Me;
      Ee.value = v, m.value = "";
      try {
        const b = T.value.get(v), K = `${p.value.id}:${v}:${b ? `${b.start}:${b.end}` : ""}`;
        let re = Te.get(K);
        if (!re) {
          const ue = await se("meeting.segment.audio", { id: p.value.id, segmentId: v });
          if (H || f !== Me) return;
          if (re = ue?.dataUrl || "", !re) throw new Error(t.t("这段没有可播放的原声"));
          Te.size >= 30 && Te.delete(Te.keys().next().value), Te.set(K, re);
        }
        if (H || f !== Me) return;
        if (he || (he = new Audio(), he.onended = () => {
          ye.value = "";
        }), he.src = re, await he.play(), H || f !== Me) {
          he.pause();
          return;
        }
        ye.value = v;
      } catch (b) {
        !H && f === Me && (m.value = ie.errorMessage(b));
      } finally {
        !H && f === Me && (Ee.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      H = !0, G(), he = null;
    }), e.watch(
      [() => p.value.id, () => p.value.status, () => S.value || "", () => n.detail.my.isHost, () => D.value?.status || "", () => O.value > 0],
      ([v, , f], b) => {
        if (!b || b[0] !== v || b[2] !== f)
          d.value = /* @__PURE__ */ new Set(), i.value = "", E.value = "", w.value = "", b && b[0] !== v && G();
        else if (i.value && !ce(i.value) && (i.value = ""), E.value && !ve(E.value) && (E.value = ""), w.value && !J.value && (w.value = ""), i.value || E.value || w.value) return;
        c.value = n.view === "speeches" && En(n.detail, S.value) ? "mine" : "all";
      },
      { immediate: !0 }
    ), e.watch([() => _.value.map((v) => v.id).join("|"), c], () => {
      if (c.value === "mine") {
        a.value = new Set(_.value.map((b) => b.id));
        return;
      }
      const v = _.value[0]?.id, f = new Set([...a.value].filter((b) => _.value.some((K) => K.id === b)));
      !f.size && v && f.add(v), a.value = f;
    }, { immediate: !0 }), e.watch([() => n.anchor, () => n.anchorSeq], async () => {
      const v = n.anchor;
      if (!v || !T.value.has(v)) return;
      c.value === "mine" && !le(v) && (c.value = "all");
      const f = _.value.find((re) => re.segmentIds.includes(v));
      f && !a.value.has(f.id) && (a.value = /* @__PURE__ */ new Set([...a.value, f.id])), await e.nextTick();
      const b = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(v) : v.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${b}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function $e() {
      if (!k.value) {
        k.value = !0, m.value = "";
        try {
          const v = await se("meeting.exportAudio", { id: p.value.id });
          v && u.success(t.t("已导出：{name}", { name: v.name }));
        } catch (v) {
          m.value = ie.errorMessage(v), u.error(ie.errorMessage(v));
        } finally {
          k.value = !1;
        }
      }
    }
    function ze(v) {
      i.value = "", E.value = "", w.value = v;
    }
    function Ye(v) {
      w.value = "", v && r("changed");
    }
    function Ne(v) {
      w.value = "", E.value = "", i.value = v, $.value = T.value.get(v)?.text || "";
    }
    function Fe(v) {
      i.value = "", w.value = "", E.value = v, g.value = "";
    }
    async function R(v) {
      const f = $.value.trim();
      if (!f || I.value) return;
      let b;
      const K = Ze(p.value, te(v)), re = f !== (T.value.get(v)?.text || "") && n.detail.my.isHost ? Yt(p.value, K, S.value) : null;
      if (re && K) {
        const ue = await Jt(n.detail.names[K]?.name || K, re, "text", p.value.status === "pending_review");
        if (ue === null) return;
        b = ue;
      }
      I.value = !0, m.value = "";
      try {
        await se("meeting.segment.edit", { id: p.value.id, segmentId: v, text: f, ...b === void 0 ? {} : { reconfirm: b } }), i.value = "", r("changed");
      } catch (ue) {
        m.value = ie.errorMessage(ue);
      } finally {
        I.value = !1;
      }
    }
    async function Z(v) {
      if (I.value) return;
      const f = q(v);
      let b = "";
      if (!f) {
        const K = await o.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (K === null) return;
        b = K.trim();
      }
      I.value = !0, m.value = "";
      try {
        await se("meeting.segment.dispute", { id: p.value.id, segmentId: v, ...f ? { withdraw: !0 } : { note: b } }), u.success(f ? t.t("已撤回") : t.t("已退回主持人处理")), r("changed");
      } catch (K) {
        m.value = ie.errorMessage(K);
      } finally {
        I.value = !1;
      }
    }
    async function B(v) {
      if (I.value) return;
      const f = Ze(p.value, te(v)), b = f && n.detail.names[f]?.name || "";
      if (await We(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: b }))) {
        I.value = !0, m.value = "";
        try {
          await se("meeting.segment.dispute.keep", { id: p.value.id, segmentId: v }), r("changed");
        } catch (K) {
          m.value = ie.errorMessage(K);
        } finally {
          I.value = !1;
        }
      }
    }
    async function Y(v) {
      const f = Ze(p.value, te(v));
      if (!f || I.value) return;
      const b = n.detail.names[f]?.name || "";
      if (await We(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: b }))) {
        I.value = !0, m.value = "";
        try {
          await se("meeting.review.return", { id: p.value.id, personId: f, note: g.value.trim() }), E.value = "", r("changed");
        } catch (K) {
          m.value = ie.errorMessage(K);
        } finally {
          I.value = !1;
        }
      }
    }
    return (v, f) => (e.openBlock(), e.createElementBlock("section", {
      class: e.normalizeClass(["mm-min", `is-${l.view}`]),
      "data-test": "mm-minutes",
      "data-view": l.view
    }, [
      e.createElementVNode("div", ki, [
        l.view === "speeches" && O.value > 0 ? (e.openBlock(), e.createElementBlock("div", gi, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "mine" }),
            "aria-selected": c.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: f[0] || (f[0] = (b) => c.value = "mine")
          }, e.toDisplayString(v.$t("我的发言 {n}", { n: O.value })), 11, fi),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "all" }),
            "aria-selected": c.value === "all",
            "data-test": "mm-minutes-all",
            onClick: f[1] || (f[1] = (b) => c.value = "all")
          }, e.toDisplayString(v.$t("全部发言")), 11, yi)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          Ei,
          e.toDisplayString(ae.value),
          1
          /* TEXT */
        ),
        f[18] || (f[18] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createCommentVNode(" 发言确认：对照转写原文 + 按发言导出录音（原「转写原文」页签的功能） "),
        l.view === "speeches" && p.value.segments.length ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            F.value ? (e.openBlock(), e.createElementBlock("label", {
              key: 0,
              class: "mm-min__check",
              title: v.$t("改过的段下面显示转写时的原文")
            }, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": f[2] || (f[2] = (b) => L.value = b),
                  type: "checkbox",
                  "data-test": "mm-show-original"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, L.value]
              ]),
              e.createTextVNode(
                e.toDisplayString(v.$t("对照转写原文（{n} 段改过）", { n: F.value })),
                1
                /* TEXT */
              )
            ], 8, $i)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "label",
              {
                class: e.normalizeClass(["mm-min__check", { off: !ne.value }])
              },
              [
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": f[3] || (f[3] = (b) => oe.withText = b),
                  type: "checkbox",
                  disabled: !ne.value,
                  "data-test": "mm-clip-with-text"
                }, null, 8, Ni), [
                  [e.vModelCheckbox, oe.withText]
                ]),
                e.createTextVNode(
                  e.toDisplayString(v.$t("同时导出文字")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: e.normalizeClass(["ss-btn sm", { on: oe.picking }]),
              disabled: !ne.value,
              title: ne.value ? "" : oe.noAudioText,
              "data-test": "mm-clip-select-toggle",
              onClick: f[4] || (f[4] = (b) => oe.togglePicking())
            }, [
              f[17] || (f[17] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-multiple-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(oe.picking ? v.$t("退出选择") : v.$t("选择发言导出")),
                1
                /* TEXT */
              )
            ], 10, Vi),
            ne.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn sm",
              disabled: k.value,
              "data-test": "mm-minutes-export-audio",
              onClick: $e
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(k.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
            ], 8, hi)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      l.view === "speeches" && p.value.segments.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          ne.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", bi, [
            f[19] || (f[19] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(oe.noAudioText),
              1
              /* TEXT */
            )
          ])),
          oe.picking ? (e.openBlock(), e.createElementBlock("div", _i, [
            c.value === "all" ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
              key: 0,
              "onUpdate:modelValue": f[5] || (f[5] = (b) => oe.speakerFilter = b),
              class: "mm-min__sel",
              "aria-label": v.$t("按发言人筛选"),
              "data-test": "mm-clip-speaker"
            }, [
              e.createElementVNode(
                "option",
                wi,
                e.toDisplayString(v.$t("全部发言人（{n} 段）", { n: oe.transcript.length })),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(oe.speakers, (b) => (e.openBlock(), e.createElementBlock("option", {
                  key: b.name,
                  value: b.name
                }, e.toDisplayString(v.$t("{name}（{n} 段）", { name: b.name, n: b.count })), 9, Si))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, Bi)), [
              [e.vModelSelect, oe.speakerFilter]
            ]) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              disabled: !N.value.length,
              "data-test": "mm-clip-all",
              onClick: f[6] || (f[6] = (b) => oe.selectAll(N.value.map((K) => K.id)))
            }, e.toDisplayString(oe.speakerFilter && c.value === "all" ? v.$t("全选 {name} 的 {n} 段", { name: oe.speakerFilter, n: N.value.length }) : v.$t("全选 {n} 段", { n: N.value.length })), 9, Di),
            e.createElementVNode(
              "span",
              Ci,
              e.toDisplayString(v.$t("已选 {n} 段 · 共 {t}", { n: oe.selectedList.length, t: e.unref(Oe)(oe.selectedSec) })),
              1
              /* TEXT */
            ),
            oe.selectedList.length ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 1,
                type: "button",
                class: "ss-link",
                "data-test": "mm-clip-clear",
                onClick: f[7] || (f[7] = (b) => oe.clearSelection())
              },
              e.toDisplayString(v.$t("清空选择")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0),
            f[20] || (f[20] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !oe.selectedList.length || !!oe.busy || !ne.value,
              "data-test": "mm-clip-export",
              onClick: f[8] || (f[8] = (b) => oe.exportSelected())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(oe.busy === "many" ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(v.$t("导出所选 {n} 段", { n: oe.selectedList.length })),
                1
                /* TEXT */
              )
            ], 8, Ti)
          ])) : e.createCommentVNode("v-if", !0),
          oe.result ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 2,
              class: e.normalizeClass(["ss-note", oe.result.note ? "warn" : "ok"]),
              "data-test": "mm-clip-result"
            },
            [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(oe.result.note ? "ri-alert-line" : "ri-checkbox-circle-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(v.$t("已导出 {name}（{n} 段，时长 {t}）", { name: oe.result.name, n: oe.result.segments, t: e.unref(Oe)(oe.result.durationSec) })),
                  1
                  /* TEXT */
                ),
                oe.result.textName ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(v.$t("，文字：{name}", { name: oe.result.textName })),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              oe.result.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Ii,
                e.toDisplayString(oe.result.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          oe.error ? (e.openBlock(), e.createElementBlock("p", Mi, [
            f[21] || (f[21] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(Se)(oe.error)),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      p.value.segments.length ? l.view === "topics" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 纪要内容：按议题（全部发言） "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(_.value, (b) => (e.openBlock(), e.createElementBlock("div", {
              key: b.id,
              class: e.normalizeClass(["mm-topic", { open: we(b.id) }]),
              "data-test": `mm-topic-${b.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": we(b.id),
                onClick: (K) => De(b.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(we(b.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(b.id === "__rest" ? b.title : v.$t("议题{n} · {title}", { n: e.unref(cn)(b.origIndex), title: b.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(v.$t("{n} 段", { n: b.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !we(b.id) && b.speakers.length ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(b.speakers.join(e.unref(t.listSeparator)())),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ], 8, ji),
              we(b.id) ? (e.openBlock(), e.createElementBlock("div", Li, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(b.segmentIds, (K) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: K },
                    [
                      T.value.get(K) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 0,
                          ref_for: !0
                        }, Be(K)),
                        [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(be)(de(K)).color })
                            },
                            e.toDisplayString(e.unref(be)(de(K)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", Fi, [
                            e.createElementVNode("div", Oi, [
                              e.createElementVNode(
                                "span",
                                Ui,
                                e.toDisplayString(de(K)),
                                1
                                /* TEXT */
                              ),
                              x(K) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Pi,
                                e.toDisplayString(x(K)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              ne.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: ye.value === K }]),
                                title: ye.value === K ? v.$t("暂停") : v.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${K}`,
                                onClick: (re) => ke(K)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(ee(K))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(Oe)(T.value.get(K).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Ri)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                qi,
                                e.toDisplayString(e.unref(Oe)(T.value.get(K).start)),
                                1
                                /* TEXT */
                              )),
                              le(K) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Hi,
                                e.toDisplayString(v.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              T.value.get(K).originalText !== void 0 && T.value.get(K).originalText !== T.value.get(K).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: v.$t("原文：{t}", { t: T.value.get(K).originalText || "" })
                              }, e.toDisplayString(v.$t("已修改")), 9, Ki)) : e.createCommentVNode("v-if", !0),
                              T.value.get(K).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: v.$t("识别时是 {l}", { l: T.value.get(K).originalSpeakerLabel })
                              }, e.toDisplayString(v.$t("已改发言人")), 9, Wi)) : e.createCommentVNode("v-if", !0),
                              T.value.get(K).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: T.value.get(K).disputed.note || "",
                                "data-test": `mm-seg-disputed-${K}`
                              }, e.toDisplayString(v.$t("发言人说不是本人")), 9, Gi)) : e.createCommentVNode("v-if", !0)
                            ]),
                            w.value === K && J.value ? (e.openBlock(), e.createBlock(pl, {
                              key: 0,
                              detail: l.detail,
                              "segment-id": K,
                              onDone: Ye
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            i.value === K && ce(K) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": f[9] || (f[9] = (re) => $.value = re),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${K}`
                                }, null, 8, xi), [
                                  [e.vModelText, $.value]
                                ]),
                                e.createElementVNode("div", Yi, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: I.value || !$.value.trim(),
                                    "data-test": `mm-seg-save-${K}`,
                                    onClick: (re) => R(K)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(I.value ? "ri-loader-4-line spin" : "ri-check-line")
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    ),
                                    e.createTextVNode(
                                      e.toDisplayString(v.$t("保存")),
                                      1
                                      /* TEXT */
                                    )
                                  ], 8, Ji),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: f[10] || (f[10] = (re) => i.value = "")
                                    },
                                    e.toDisplayString(v.$t("取消")),
                                    1
                                    /* TEXT */
                                  )
                                ])
                              ],
                              64
                              /* STABLE_FRAGMENT */
                            )) : (e.openBlock(), e.createElementBlock(
                              "p",
                              Qi,
                              e.toDisplayString(T.value.get(K).text),
                              1
                              /* TEXT */
                            )),
                            E.value === K && ve(K) ? (e.openBlock(), e.createElementBlock("div", Xi, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": f[11] || (f[11] = (re) => g.value = re),
                                type: "text",
                                placeholder: v.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${K}`
                              }, null, 8, Zi), [
                                [e.vModelText, g.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: I.value,
                                "data-test": `mm-seg-return-ok-${K}`,
                                onClick: (re) => Y(K)
                              }, e.toDisplayString(v.$t("确认退回")), 9, ec),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: f[12] || (f[12] = (re) => E.value = "")
                                },
                                e.toDisplayString(v.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          i.value !== K && E.value !== K && w.value !== K && pe(K) ? (e.openBlock(), e.createElementBlock("div", tc, [
                            me(K) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${K}`,
                              onClick: (re) => B(K)
                            }, [
                              f[22] || (f[22] = e.createElementVNode(
                                "i",
                                { class: "ri-user-follow-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(v.$t("确认就是本人")),
                                1
                                /* TEXT */
                              )
                            ], 8, lc)) : e.createCommentVNode("v-if", !0),
                            J.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${K}`,
                              onClick: (re) => ze(K)
                            }, [
                              f[23] || (f[23] = e.createElementVNode(
                                "i",
                                { class: "ri-user-shared-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(v.$t("改发言人")),
                                1
                                /* TEXT */
                              )
                            ], 8, nc)) : e.createCommentVNode("v-if", !0),
                            ce(K) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${K}`,
                              onClick: (re) => Ne(K)
                            }, [
                              f[24] || (f[24] = e.createElementVNode(
                                "i",
                                { class: "ri-pencil-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(v.$t("修改")),
                                1
                                /* TEXT */
                              )
                            ], 8, ac)) : e.createCommentVNode("v-if", !0),
                            P(K) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${K}`,
                              onClick: (re) => Z(K)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(q(K) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(q(K) ? v.$t("撤回「不是我」") : v.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, oc)) : e.createCommentVNode("v-if", !0),
                            ve(K) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${K}`,
                              onClick: (re) => Fe(K)
                            }, e.toDisplayString(v.$t("退回给发言人")), 9, sc)) : e.createCommentVNode("v-if", !0)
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
            ], 10, Ai))),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : N.value.length ? (e.openBlock(), e.createElementBlock("div", ic, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(N.value, (b) => (e.openBlock(), e.createElementBlock(
            e.Fragment,
            {
              key: b.id
            },
            [
              c.value === "mine" && h(b.id).length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-ctx",
                "data-test": `mm-ctx-${b.id}`
              }, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-ctx__btn",
                  "aria-expanded": j(b.id),
                  "data-test": `mm-ctx-toggle-${b.id}`,
                  onClick: (K) => X(b.id)
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(j(b.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(j(b.id) ? v.$t("收起前情（{n} 条上文）", { n: h(b.id).length }) : v.$t("展开前情（{n} 条上文）", { n: h(b.id).length })),
                    1
                    /* TEXT */
                  )
                ], 8, dc),
                j(b.id) ? (e.openBlock(), e.createElementBlock("div", {
                  key: 0,
                  class: "mm-ctx__list",
                  "data-test": `mm-ctx-list-${b.id}`
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(h(b.id), (K) => (e.openBlock(), e.createElementBlock("div", {
                      key: K.id,
                      class: "mm-ctx__item",
                      "data-test": `mm-ctx-seg-${K.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av xs",
                          style: e.normalizeStyle({ background: e.unref(be)(de(K.id)).color })
                        },
                        e.toDisplayString(e.unref(be)(de(K.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", pc, [
                        e.createElementVNode("div", vc, [
                          e.createElementVNode(
                            "span",
                            kc,
                            e.toDisplayString(de(K.id)),
                            1
                            /* TEXT */
                          ),
                          ne.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: ye.value === K.id }]),
                            title: ye.value === K.id ? v.$t("暂停") : v.$t("播放这段原声"),
                            "data-test": `mm-ctx-play-${K.id}`,
                            onClick: (re) => ke(K.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(ee(K.id))
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createElementVNode(
                              "time",
                              null,
                              e.toDisplayString(e.unref(Oe)(K.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, gc)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            fc,
                            e.toDisplayString(e.unref(Oe)(K.start)),
                            1
                            /* TEXT */
                          ))
                        ]),
                        e.createElementVNode(
                          "p",
                          yc,
                          e.toDisplayString(K.text),
                          1
                          /* TEXT */
                        )
                      ])
                    ], 8, uc))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, mc)) : e.createCommentVNode("v-if", !0)
              ], 8, cc)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "div",
                e.mergeProps({ ref_for: !0 }, Be(b.id)),
                [
                  oe.picking ? (e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    type: "checkbox",
                    class: "mm-seg__pick",
                    checked: oe.picked.has(b.id),
                    "aria-label": v.$t("选择这段发言"),
                    "data-test": `mm-clip-pick-${b.id}`,
                    onChange: (K) => oe.togglePick(b.id)
                  }, null, 40, Ec)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    {
                      class: "mm-av",
                      style: e.normalizeStyle({ background: e.unref(be)(de(b.id)).color })
                    },
                    e.toDisplayString(e.unref(be)(de(b.id)).text),
                    5
                    /* TEXT, STYLE */
                  ),
                  e.createElementVNode("div", $c, [
                    e.createElementVNode("div", Nc, [
                      e.createElementVNode(
                        "span",
                        Vc,
                        e.toDisplayString(de(b.id)),
                        1
                        /* TEXT */
                      ),
                      x(b.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        hc,
                        e.toDisplayString(x(b.id)),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      ne.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["mm-play", { on: ye.value === b.id }]),
                        title: ye.value === b.id ? v.$t("暂停") : v.$t("播放这段原声"),
                        "data-test": `mm-seg-play-${b.id}`,
                        onClick: (K) => ke(b.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(ee(b.id))
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Oe)(b.start)),
                          1
                          /* TEXT */
                        )
                      ], 10, bc)) : (e.openBlock(), e.createElementBlock(
                        "time",
                        _c,
                        e.toDisplayString(e.unref(Oe)(b.start)),
                        1
                        /* TEXT */
                      )),
                      le(b.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Bc,
                        e.toDisplayString(v.$t("本人")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      b.originalText !== void 0 && b.originalText !== b.text ? (e.openBlock(), e.createElementBlock("span", {
                        key: 4,
                        class: "mm-mini",
                        title: v.$t("原文：{t}", { t: b.originalText || "" })
                      }, e.toDisplayString(v.$t("已修改")), 9, wc)) : e.createCommentVNode("v-if", !0),
                      b.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                        key: 5,
                        class: "mm-mini",
                        title: v.$t("识别时是 {l}", { l: b.originalSpeakerLabel })
                      }, e.toDisplayString(v.$t("已改发言人")), 9, Sc)) : e.createCommentVNode("v-if", !0),
                      b.disputed ? (e.openBlock(), e.createElementBlock("span", {
                        key: 6,
                        class: "mm-mini warn",
                        title: b.disputed.note || "",
                        "data-test": `mm-seg-disputed-${b.id}`
                      }, e.toDisplayString(v.$t("发言人说不是本人")), 9, Dc)) : e.createCommentVNode("v-if", !0),
                      ne.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 7,
                        type: "button",
                        class: "mm-clipone",
                        disabled: !!oe.busy,
                        title: v.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(Oe)(b.start), b: e.unref(Oe)(b.end) }),
                        "data-test": `mm-clip-one-${b.id}`,
                        onClick: (K) => oe.exportOne(b.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(oe.busy === b.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(v.$t("导出这段")),
                          1
                          /* TEXT */
                        )
                      ], 8, Cc)) : e.createCommentVNode("v-if", !0)
                    ]),
                    w.value === b.id && J.value ? (e.openBlock(), e.createBlock(pl, {
                      key: 0,
                      detail: l.detail,
                      "segment-id": b.id,
                      onDone: Ye
                    }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                    i.value === b.id && ce(b.id) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.withDirectives(e.createElementVNode("textarea", {
                          "onUpdate:modelValue": f[13] || (f[13] = (K) => $.value = K),
                          class: "mm-seg__edit",
                          rows: "3",
                          "data-test": `mm-seg-edit-${b.id}`
                        }, null, 8, Tc), [
                          [e.vModelText, $.value]
                        ]),
                        e.createElementVNode("div", Ic, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: I.value || !$.value.trim(),
                            "data-test": `mm-seg-save-${b.id}`,
                            onClick: (K) => R(b.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(I.value ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(v.$t("保存")),
                              1
                              /* TEXT */
                            )
                          ], 8, Mc),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: f[14] || (f[14] = (K) => i.value = "")
                            },
                            e.toDisplayString(v.$t("取消")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "p",
                      zc,
                      e.toDisplayString(b.text),
                      1
                      /* TEXT */
                    )),
                    L.value && b.originalText !== void 0 && b.originalText !== b.text ? (e.openBlock(), e.createElementBlock("p", {
                      key: 3,
                      class: "mm-seg__orig",
                      "data-test": `mm-seg-orig-${b.id}`
                    }, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(v.$t("转写原文")),
                        1
                        /* TEXT */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(b.originalText || v.$t("（空）")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ac)) : e.createCommentVNode("v-if", !0),
                    E.value === b.id && ve(b.id) ? (e.openBlock(), e.createElementBlock("div", jc, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": f[15] || (f[15] = (K) => g.value = K),
                        type: "text",
                        placeholder: v.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                        "data-test": `mm-seg-return-note-${b.id}`
                      }, null, 8, Lc), [
                        [e.vModelText, g.value]
                      ]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm danger",
                        disabled: I.value,
                        "data-test": `mm-seg-return-ok-${b.id}`,
                        onClick: (K) => Y(b.id)
                      }, e.toDisplayString(v.$t("确认退回")), 9, Fc),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: f[16] || (f[16] = (K) => E.value = "")
                        },
                        e.toDisplayString(v.$t("取消")),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0)
                  ]),
                  i.value !== b.id && E.value !== b.id && w.value !== b.id && pe(b.id) ? (e.openBlock(), e.createElementBlock("div", Oc, [
                    me(b.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-keep-${b.id}`,
                      onClick: (K) => B(b.id)
                    }, [
                      f[25] || (f[25] = e.createElementVNode(
                        "i",
                        { class: "ri-user-follow-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(v.$t("确认就是本人")),
                        1
                        /* TEXT */
                      )
                    ], 8, Uc)) : e.createCommentVNode("v-if", !0),
                    J.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-move-${b.id}`,
                      onClick: (K) => ze(b.id)
                    }, [
                      f[26] || (f[26] = e.createElementVNode(
                        "i",
                        { class: "ri-user-shared-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(v.$t("改发言人")),
                        1
                        /* TEXT */
                      )
                    ], 8, Pc)) : e.createCommentVNode("v-if", !0),
                    ce(b.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-modify-${b.id}`,
                      onClick: (K) => Ne(b.id)
                    }, [
                      f[27] || (f[27] = e.createElementVNode(
                        "i",
                        { class: "ri-pencil-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(v.$t("修改")),
                        1
                        /* TEXT */
                      )
                    ], 8, Rc)) : e.createCommentVNode("v-if", !0),
                    P(b.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 3,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-dispute-${b.id}`,
                      onClick: (K) => Z(b.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(q(b.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(q(b.id) ? v.$t("撤回「不是我」") : v.$t("这段不是我")),
                        1
                        /* TEXT */
                      )
                    ], 8, qc)) : e.createCommentVNode("v-if", !0),
                    ve(b.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 4,
                      type: "button",
                      class: "mm-op danger",
                      "data-test": `mm-seg-return-${b.id}`,
                      onClick: (K) => Fe(b.id)
                    }, e.toDisplayString(v.$t("退回给发言人")), 9, Hc)) : e.createCommentVNode("v-if", !0)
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
            rc,
            e.toDisplayString(v.$t("{name} 没有发言", { name: oe.speakerFilter })),
            1
            /* TEXT */
          )
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        zi,
        e.toDisplayString(v.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      m.value ? (e.openBlock(), e.createElementBlock("p", Kc, [
        f[28] || (f[28] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0)
    ], 10, vi));
  }
}), fl = /* @__PURE__ */ ge(Wc, [["__scopeId", "data-v-53833adf"]]), Ft = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!Ft) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
Ft.default;
const Xt = /* @__PURE__ */ new Map(), yl = /* @__PURE__ */ new Map();
function vt(l, s) {
  return JSON.stringify([l, s]);
}
function Gc(l) {
  return Xt.get(l);
}
function xc(l, s) {
  Xt.set(l, s);
}
function Ut(l) {
  Xt.delete(l);
}
function Yc(l) {
  let s = yl.get(l);
  return s || (s = [], yl.set(l, s)), s;
}
const Jc = ["data-layout"], Qc = {
  key: 0,
  class: "mm-pchat__log"
}, Xc = { class: "mm-pchat__loghead" }, Zc = {
  key: 0,
  class: "mm-pchat__msg assistant intro",
  "data-test": "mm-plan-chat-intro"
}, ed = ["data-test"], td = { key: 0 }, ld = {
  key: 1,
  class: "mm-pchat__changes"
}, nd = {
  key: 2,
  class: "mm-pchat__skipped"
}, ad = {
  key: 3,
  class: "mm-pchat__ask",
  "data-test": "mm-plan-chat-ask"
}, od = {
  key: 4,
  class: "mm-pchat__ops"
}, sd = {
  key: 0,
  class: "mm-pchat__undone",
  "data-test": "mm-plan-chat-undone"
}, rd = ["onClick"], id = {
  key: 1,
  class: "mm-pchat__msg assistant typing",
  "data-test": "mm-plan-chat-busy"
}, cd = { class: "mm-pchat__hint" }, dd = { class: "mm-pchat__chips" }, md = ["onClick"], ud = ["placeholder", "aria-label", "disabled"], pd = ["disabled"], vd = {
  key: 2,
  class: "mm-pchat__chips"
}, kd = ["disabled", "onClick"], gd = /* @__PURE__ */ e.defineComponent({
  __name: "PlanChat",
  props: {
    meetingId: {},
    items: {},
    summary: {},
    canUndo: { type: Boolean },
    layout: { default: "dock" }
  },
  emits: ["apply", "undo"],
  setup(l, { emit: s }) {
    const n = l, r = e.computed(() => n.layout === "panel"), u = s, o = e.ref(Yc(n.meetingId)), c = e.ref(""), a = e.ref(!1), d = e.ref(!1), i = e.ref(null);
    let $ = !0;
    e.onMounted(() => k()), e.onBeforeUnmount(() => {
      $ = !1;
    });
    const E = e.computed(() => {
      const z = o.value.map((D, O) => ({ m: D, k: O }));
      return r.value || d.value ? z : z.slice(-2);
    }), g = e.ref(null);
    e.watch(r, () => {
      const z = !!g.value && document.activeElement === g.value;
      e.nextTick(() => {
        z && g.value?.focus();
      }), k();
    });
    const w = e.computed(() => {
      for (let z = o.value.length - 1; z >= 0; z--) if (o.value[z].applied && !o.value[z].undone) return z;
      return -1;
    }), I = e.computed(() => {
      const z = [t.t("所有任务的完成时间推迟一周")];
      return n.items.length && z.push(t.t("把第 1 项改到下周五完成")), n.items.length >= 2 && z.push(t.t("第 2 项的交付标准写具体一些")), z;
    });
    function k() {
      e.nextTick(() => {
        const z = i.value;
        z && (z.scrollTop = z.scrollHeight);
      });
    }
    function m() {
      d.value = !d.value, k();
    }
    function p(z) {
      z.key !== "Enter" || z.shiftKey || z.isComposing || z.keyCode === 229 || (z.preventDefault(), T(c.value));
    }
    function S(z) {
      return z.slice(-6).map((D) => ({
        role: D.role,
        text: [D.text, ...D.changes || [], ...D.skipped || [], D.ask || "", D.undone ? t.t("（这次修改后来被撤销了）") : ""].filter(Boolean).join(`
`)
      }));
    }
    async function T(z) {
      const D = String(z || "").trim();
      if (!D || a.value) return;
      const O = o.value, A = S(O), _ = vt(n.items, n.summary);
      O.push({ role: "user", text: D }), c.value = "", a.value = !0, k();
      let y;
      try {
        const N = await se("meeting.plan.revise", { id: n.meetingId, instruction: D, items: n.items, summary: n.summary, history: A });
        N.ok && N.changes.length && !$ ? y = { role: "assistant", text: t.t("回复到达时你已经离开了这一页，这次的结果没有套用，请再说一遍。") } : N.ok && N.changes.length && vt(n.items, n.summary) !== _ ? y = { role: "assistant", text: t.t("等回复的时候任务清单又改过了，这次的结果没有套用，请再说一遍。") } : N.ok && N.changes.length ? (u("apply", { items: N.items, summary: N.summary, changedIds: N.changedIds || [] }), y = { role: "assistant", text: t.t("已改好，填进了任务清单（还没保存）："), changes: N.changes, skipped: N.skipped, ...N.ask ? { ask: N.ask } : {}, applied: !0 }) : N.ok && N.skipped.length ? y = { role: "assistant", text: t.t("没有改动，这些没照办："), skipped: N.skipped, ...N.ask ? { ask: N.ask } : {} } : N.ok && N.ask ? y = { role: "assistant", text: "", ask: N.ask } : y = { role: "assistant", text: N.reply || t.t("这句话没改到任何内容") };
      } catch (N) {
        y = { role: "assistant", text: ie.errorMessage(N) };
      }
      O.push(y), a.value = !1, k();
    }
    function M(z) {
      u("undo"), z.undone = !0;
    }
    return (z, D) => (e.openBlock(), e.createElementBlock("section", {
      class: e.normalizeClass(["mm-pchat", [`mm-pchat--${l.layout}`, { expanded: d.value }]]),
      "data-layout": l.layout,
      "data-test": "mm-plan-chat"
    }, [
      r.value || o.value.length || a.value ? (e.openBlock(), e.createElementBlock("div", Qc, [
        e.createElementVNode("div", Xc, [
          D[2] || (D[2] = e.createElementVNode(
            "i",
            {
              class: "ri-chat-smile-3-line",
              "aria-hidden": "true"
            },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(z.$t("和 AI 对话改任务")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(z.$t("改动先填进任务清单，不会自动保存")),
            1
            /* TEXT */
          ),
          D[3] || (D[3] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          !r.value && o.value.length > 2 ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-plan-chat-toggle",
              onClick: m
            },
            e.toDisplayString(d.value ? z.$t("收起") : z.$t("看全部 {n} 条", { n: o.value.length })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode(
          "div",
          {
            ref_key: "listEl",
            ref: i,
            class: "mm-pchat__list",
            "data-test": "mm-plan-chat-list",
            "aria-live": "polite"
          },
          [
            e.createCommentVNode(" 面板排版：开头固定一条用法说明（参考「任务目标」对话框） "),
            r.value ? (e.openBlock(), e.createElementBlock("div", Zc, [
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(z.$t("可以直接说：「把第 2 项推迟一周」「第 1 项交给张晶晶」「加一项：质控部本周内出处罚公告」「删掉第 3 项」，拆分、合并、调顺序也行。改好后旁边的任务清单会跟着变并高亮，确认无误再保存或确认下发。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(E.value, (O) => (e.openBlock(), e.createElementBlock("div", {
                key: O.k,
                class: e.normalizeClass(["mm-pchat__msg", [O.m.role, { undone: O.m.undone }]]),
                "data-test": `mm-plan-chat-msg-${O.k}`
              }, [
                O.m.text ? (e.openBlock(), e.createElementBlock(
                  "p",
                  td,
                  e.toDisplayString(O.m.text),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                O.m.changes?.length ? (e.openBlock(), e.createElementBlock("ul", ld, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(O.m.changes, (A, _) => (e.openBlock(), e.createElementBlock(
                      "li",
                      { key: _ },
                      e.toDisplayString(A),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : e.createCommentVNode("v-if", !0),
                O.m.skipped?.length ? (e.openBlock(), e.createElementBlock("ul", nd, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(O.m.skipped, (A, _) => (e.openBlock(), e.createElementBlock(
                      "li",
                      { key: _ },
                      e.toDisplayString(A),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : e.createCommentVNode("v-if", !0),
                O.m.ask ? (e.openBlock(), e.createElementBlock(
                  "p",
                  ad,
                  e.toDisplayString(O.m.ask),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                O.m.applied ? (e.openBlock(), e.createElementBlock("div", od, [
                  O.m.undone ? (e.openBlock(), e.createElementBlock("span", sd, [
                    D[4] || (D[4] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-go-back-line",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(z.$t("已撤销")),
                      1
                      /* TEXT */
                    )
                  ])) : O.k === w.value && l.canUndo ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-plan-chat-undo",
                    onClick: (A) => M(O.m)
                  }, [
                    D[5] || (D[5] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-go-back-line",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(z.$t("撤销这次修改")),
                      1
                      /* TEXT */
                    )
                  ], 8, rd)) : e.createCommentVNode("v-if", !0)
                ])) : e.createCommentVNode("v-if", !0)
              ], 10, ed))),
              128
              /* KEYED_FRAGMENT */
            )),
            a.value ? (e.openBlock(), e.createElementBlock("div", id, [
              D[6] || (D[6] = e.createElementVNode(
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
                e.toDisplayString(z.$t("正在改…")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ],
          512
          /* NEED_PATCH */
        )
      ])) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("p", cd, [
            D[7] || (D[7] = e.createElementVNode(
              "i",
              {
                class: "ri-chat-smile-3-line",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(z.$t("和 AI 对话改任务：改时间、换人、加一项、删一项、拆分、合并、调顺序，直接说就行。改好后填进任务清单，不会自动保存。")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", dd, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.value, (O) => (e.openBlock(), e.createElementBlock("button", {
                key: O,
                type: "button",
                class: "mm-pchat__chip",
                onClick: (A) => T(O)
              }, e.toDisplayString(O), 9, md))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )),
      e.createElementVNode(
        "form",
        {
          class: "mm-pchat__input",
          onSubmit: D[1] || (D[1] = e.withModifiers((O) => T(c.value), ["prevent"]))
        },
        [
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": D[0] || (D[0] = (O) => c.value = O),
            rows: "1",
            placeholder: z.$t("说一句话改任务，例如：把第 2 项推迟一周，交给张晶晶"),
            "aria-label": z.$t("和 AI 对话改任务"),
            disabled: a.value,
            ref_key: "inputEl",
            ref: g,
            "data-test": "mm-plan-chat-input",
            onKeydown: p
          }, null, 40, ud), [
            [e.vModelText, c.value]
          ]),
          e.createElementVNode("button", {
            type: "submit",
            class: "ss-btn sm primary",
            disabled: a.value || !c.value.trim(),
            "data-test": "mm-plan-chat-send"
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-send-plane-2-line"),
                "aria-hidden": "true"
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(z.$t("发送")),
              1
              /* TEXT */
            )
          ], 8, pd)
        ],
        32
        /* NEED_HYDRATION */
      ),
      e.createCommentVNode(" 面板排版：快捷说法一直放在输入框下面 "),
      r.value ? (e.openBlock(), e.createElementBlock("div", vd, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(I.value, (O) => (e.openBlock(), e.createElementBlock("button", {
            key: O,
            type: "button",
            class: "mm-pchat__chip",
            disabled: a.value,
            onClick: (A) => T(O)
          }, e.toDisplayString(O), 9, kd))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0)
    ], 10, Jc));
  }
}), fd = /* @__PURE__ */ ge(gd, [["__scopeId", "data-v-4f2ddcc5"]]), yd = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, Ed = {
  key: 0,
  class: "mm-plan__empty"
}, $d = { class: "mm-plan__head" }, Nd = { class: "ss-muted" }, Vd = {
  key: 0,
  class: "ss-chip ok"
}, hd = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, bd = ["disabled"], _d = {
  key: 1,
  class: "ss-note"
}, Bd = {
  key: 2,
  class: "ss-note"
}, wd = { class: "mm-plan__sumhead" }, Sd = ["innerHTML"], Dd = {
  key: 2,
  class: "ss-muted"
}, Cd = { class: "mm-plan__sumhead" }, Td = { class: "ss-muted" }, Id = ["aria-label"], Md = ["aria-selected"], zd = { class: "n" }, Ad = ["aria-selected", "data-test", "onClick"], jd = { class: "n" }, Ld = ["title"], Fd = {
  key: 1,
  class: "mm-plan__none"
}, Od = ["data-test"], Ud = { class: "mm-plan__dhead" }, Pd = {
  class: "mm-plan__dico",
  "aria-hidden": "true"
}, Rd = { class: "ss-muted" }, qd = {
  key: 0,
  class: "mm-plan__dlead"
}, Hd = ["data-test", "onClick"], Kd = { class: "ss-table-wrap" }, Wd = {
  key: 0,
  class: "c-ops"
}, Gd = { key: 0 }, xd = ["data-test"], Yd = { class: "num" }, Jd = { class: "wrap c-title" }, Qd = ["onUpdate:modelValue", "placeholder"], Xd = {
  key: 1,
  class: "mm-plan__title"
}, Zd = {
  key: 2,
  class: "mm-plan__from"
}, em = { class: "mm-plan__to" }, tm = {
  key: 0,
  class: "mm-plan__warn"
}, lm = { key: 0 }, nm = ["title"], am = { key: 2 }, om = { class: "c-due" }, sm = ["onUpdate:modelValue", "aria-label", "data-test"], rm = {
  key: 2,
  class: "mm-plan__warn"
}, im = { class: "wrap c-std" }, cm = ["onUpdate:modelValue", "placeholder"], dm = { key: 1 }, mm = {
  key: 0,
  class: "mm-plan__ops"
}, um = ["onUpdate:modelValue", "aria-label", "title"], pm = { value: "" }, vm = ["value"], km = ["title", "onClick"], gm = {
  key: 0,
  class: "ss-note warn mm-plan__stale",
  "data-test": "mm-plan-stale"
}, fm = {
  key: 1,
  class: "mm-plan__problems"
}, ym = {
  key: 2,
  class: "ss-note danger mm-plan__err"
}, Em = { class: "ss-actions" }, $m = {
  key: 0,
  class: "mm-plan__unsaved",
  "data-test": "mm-plan-unsaved"
}, Nm = ["disabled"], Vm = ["disabled"], hm = ["disabled"], bm = {
  key: 2,
  class: "ss-note danger"
}, _m = 880, Bm = 1e3, Pt = 180, wm = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {},
    stickyTop: { default: 0 }
  },
  emits: ["changed", "split"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = _e.useNotificationStore(), o = e.ref({ depts: [], people: [] }), c = e.ref([]), a = e.ref(""), d = e.ref(!1), i = e.ref(!1), $ = e.ref(!1), E = e.ref([]), g = e.ref(""), w = e.ref(""), I = St(Date.now()), k = e.computed(() => n.detail.meeting), m = e.computed(() => k.value.plan), p = e.computed(() => k.value.status === "plan_confirm" && n.detail.my.isPlanOwner), S = e.computed(() => n.detail.my.isHost && (k.value.status === "pending_owner" || k.value.status === "plan_confirm"));
    function T(f) {
      return n.detail.names[f]?.name || o.value.people.find((b) => b.id === f)?.name || f;
    }
    function M(f) {
      return o.value.depts.find((b) => b.id === f)?.name || f || "-";
    }
    function z(f) {
      const b = n.detail.deptLeaders;
      if (b && f in b) {
        const ue = b[f];
        return ue ? { name: ue.name, remembered: !!ue.remembered } : null;
      }
      const K = o.value.depts.find((ue) => ue.id === f)?.leaderIds?.[0], re = K ? o.value.people.find((ue) => ue.id === K) : void 0;
      return re && !re.left ? { name: re.name, remembered: !1 } : null;
    }
    function D(f) {
      return z(f)?.name || "";
    }
    function O(f) {
      return f ? o.value.people.filter((b) => b.deptId === f && !b.left).map((b) => b.id) : [];
    }
    function A(f) {
      return f.assigneeId ? T(f.assigneeId) : D(f.deptId);
    }
    function _(f, b) {
      b ? f.assigneeId = b : delete f.assigneeId, d.value = !0;
    }
    function y(f) {
      return f ? k.value.decisions.findIndex((b) => b.id === f) + 1 : 0;
    }
    const N = e.ref([]), F = e.ref(!1), L = e.computed(() => vt(m.value?.items || [], m.value?.summary || ""));
    let Q = "", J = 0;
    function U() {
      c.value = (m.value?.items || []).map((f) => ({ ...f })), a.value = m.value?.summary || "", d.value = !1, i.value = !1, $.value = !1, N.value = [], F.value = !1, Q = L.value, Ut(k.value.id);
    }
    function V() {
      const f = Gc(k.value.id);
      U(), !(!f || !p.value) && (c.value = f.items.map((b) => ({ ...b })), a.value = f.summary, N.value = f.revs, Q = f.base, d.value = !0, F.value = f.base !== L.value);
    }
    V(), e.watch(L, (f) => {
      if (!d.value) {
        U();
        return;
      }
      if (Date.now() < J) {
        J = 0, Q = f;
        return;
      }
      f !== Q && (F.value = !0);
    }), e.watch(p, (f) => {
      f || U();
    }), e.watch([c, a, d], () => {
      d.value && p.value && xc(k.value.id, { base: Q, items: c.value.map((f) => ({ ...f })), summary: a.value, revs: N.value });
    }, { deep: !0 });
    const W = e.computed(() => {
      const f = m.value;
      return f ? f.ownerIds?.length ? f.ownerIds : f.ownerId ? [f.ownerId] : [] : [];
    }), ne = e.computed(() => W.value.map((f) => T(f)).filter(Boolean).join(t.t("、"))), oe = e.computed(() => E.value.length === W.value.length && E.value.every((f) => W.value.includes(f)));
    e.watch(() => W.value.join(","), () => {
      E.value = [...W.value];
    }, { immediate: !0 });
    const ae = e.computed(() => {
      const f = [];
      return c.value.length || f.push(t.t("至少保留一项任务")), c.value.forEach((b, K) => {
        const re = K + 1;
        b.deptId || f.push(t.t("第 {n} 项没有选责任部门", { n: re })), b.title.trim() || f.push(t.t("第 {n} 项没有填执行事项", { n: re })), /^\d{4}-\d{2}-\d{2}$/.test(b.due || "") || f.push(t.t("第 {n} 项没有设完成时间", { n: re })), b.deptId && !b.assigneeId && o.value.depts.length && !D(b.deptId) && f.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: re }));
      }), f;
    }), te = e.ref(/* @__PURE__ */ new Set()), de = e.ref(!1);
    let x;
    const C = e.getCurrentInstance();
    function P(f, b) {
      te.value = new Set(f), de.value = b, Ne.value && c.value.some((K) => te.value.has(K.id) && (K.deptId || "-") !== Ne.value) && (Ne.value = ""), x && clearTimeout(x), x = setTimeout(() => {
        te.value = /* @__PURE__ */ new Set(), de.value = !1;
      }, 4e3), e.nextTick(() => {
        const re = C?.proxy?.$el?.querySelector?.(f.length ? "tr.flash" : ".mm-plan__summary.flash");
        re && q(re);
      });
    }
    function q(f) {
      if (!G) {
        f.scrollIntoView?.({ block: "nearest" });
        return;
      }
      const b = f.getBoundingClientRect(), K = G.getBoundingClientRect(), re = K.top + n.stickyTop + 12, ue = Math.min(K.bottom, window.innerHeight) - (j.value?.getBoundingClientRect().height ?? 0) - 12;
      b.top < re ? G.scrollBy?.({ top: b.top - re, behavior: "smooth" }) : b.bottom > ue && G.scrollBy?.({ top: b.bottom - ue, behavior: "smooth" });
    }
    function me(f) {
      const b = new Map(c.value.map((Ve) => [Ve.id, JSON.stringify(Ve)])), K = { items: c.value.map((Ve) => ({ ...Ve })), summary: a.value, dirty: d.value, afterKey: "" }, re = f.summary !== a.value;
      c.value = f.items.map((Ve) => ({ ...Ve })), a.value = f.summary, K.afterKey = vt(c.value, a.value), N.value.push(K), d.value = !0, $.value = !1, w.value = "";
      const ue = new Set(f.changedIds || []);
      for (const Ve of c.value) b.get(Ve.id) !== JSON.stringify(Ve) && ue.add(Ve.id);
      P([...ue], re);
    }
    const pe = e.computed(() => {
      const f = N.value[N.value.length - 1];
      return !!f && vt(c.value, a.value) === f.afterKey;
    });
    function le() {
      if (!pe.value) return;
      const f = N.value.pop(), b = new Map(c.value.map((re) => [re.id, JSON.stringify(re)])), K = f.summary !== a.value;
      c.value = f.items.map((re) => ({ ...re })), a.value = f.summary, d.value = f.dirty, $.value = !1, w.value = "", d.value || Ut(k.value.id), P(c.value.filter((re) => b.get(re.id) !== JSON.stringify(re)).map((re) => re.id), K);
    }
    e.onBeforeUnmount(() => {
      x && clearTimeout(x);
    });
    const h = e.ref(null), j = e.ref(null), X = e.ref(null), ce = e.ref(null), ve = e.ref(0), Be = e.ref(0), we = e.ref(0), De = e.ref(0), ye = e.ref(0), Ee = e.computed(() => p.value && ve.value >= _m), Te = e.computed(() => p.value && Be.value > 0 && Be.value < Bm);
    let he = -1;
    const Me = e.computed(() => Ee.value ? { "--mm-plan-side-top": `${we.value}px`, "--mm-plan-side-h": `${De.value}px`, "--mm-plan-work-min": `${ye.value}px` } : void 0);
    e.watch(Ee, (f) => {
      r("split", f), f && (he = -1);
    }, { immediate: !0 });
    let H = null, G = null, ee = null;
    function ke() {
      const f = h.value;
      if (!f || !Ee.value) return;
      const b = G ? G.getBoundingClientRect().top : 0, K = Math.min(G ? G.getBoundingClientRect().bottom : window.innerHeight, window.innerHeight) - 14, re = Math.round(n.stickyTop) + 10, ue = Math.max(f.getBoundingClientRect().top, b + re);
      we.value = re, De.value = Math.max(Pt, Math.floor(Math.min(K, Math.max(f.getBoundingClientRect().bottom, ue + Pt)) - ue)), ye.value = Math.max(Pt, Math.floor(K - (b + re)));
    }
    function $e() {
      const f = h.value;
      if (!f || !G || !Ee.value || he >= 0 && Math.abs(G.scrollTop - he) > 1) return;
      const b = f.getBoundingClientRect().top - (G.getBoundingClientRect().top + we.value);
      Math.abs(b) > 1 && (G.scrollTop += b), he = G.scrollTop, ke();
    }
    function ze() {
      const f = C?.proxy?.$el;
      ve.value = f?.clientWidth || 0, Be.value = ce.value?.clientWidth || 0, ke();
    }
    e.onMounted(() => {
      const f = C?.proxy?.$el;
      f && (G = Ct(f), !(typeof ResizeObserver > "u") && (H = new ResizeObserver(() => ze()), H.observe(f), G && H.observe(G), ee = G ? Ct(G) : null, G?.addEventListener("scroll", ke, { passive: !0 }), ee?.addEventListener("scroll", ke, { passive: !0 }), window.addEventListener("resize", ze), ze(), e.nextTick($e)));
    }), e.watch([Ee, m, p, () => n.stickyTop], () => {
      e.nextTick(() => {
        ce.value && H && H.observe(ce.value), ze(), e.nextTick($e);
      });
    }, { flush: "post" }), e.onBeforeUnmount(() => {
      H?.disconnect(), H = null, G?.removeEventListener("scroll", ke), ee?.removeEventListener("scroll", ke), window.removeEventListener("resize", ze);
    });
    function Ye(f = "") {
      c.value.push({ id: `new-${Date.now().toString(36)}-${c.value.length}`, deptId: f, title: "", standard: "", due: "" }), d.value = !0;
    }
    const Ne = e.ref(""), Fe = e.computed(() => {
      const f = /* @__PURE__ */ new Map();
      c.value.forEach((K, re) => {
        const ue = K.deptId || "";
        let Ve = f.get(ue);
        if (!Ve) {
          const Je = ue ? z(ue) : null;
          Ve = {
            key: ue,
            name: ue ? M(ue) : t.t("未选部门"),
            lead: Je ? Je.remembered ? t.t("默认下发：{name}（上次选的）", { name: Je.name }) : t.t("默认下发：{name}", { name: Je.name }) : t.t("没有默认下发人，请逐项选人"),
            warn: !1,
            rows: []
          }, f.set(ue, Ve);
        }
        Ve.rows.push({ x: K, i: re }), (!K.deptId || !K.title.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(K.due || "") || !K.assigneeId && o.value.depts.length && !D(K.deptId)) && (Ve.warn = !0);
      });
      const b = [...f.values()];
      return [...b.filter((K) => K.key), ...b.filter((K) => !K.key)];
    }), R = e.computed(() => Ne.value ? Fe.value.filter((f) => (f.key || "-") === Ne.value) : Fe.value);
    e.watch(Fe, (f) => {
      Ne.value && !f.some((b) => (b.key || "-") === Ne.value) && (Ne.value = "");
    });
    function Z(f) {
      c.value.splice(f, 1), d.value = !0;
    }
    async function B() {
      if (!(!E.value.length || g.value)) {
        g.value = "owner", w.value = "";
        try {
          const f = [...E.value];
          await se("meeting.plan.owner", { id: k.value.id, ownerIds: f }), u.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: f.map((b) => T(b)).join(t.t("、")) })), r("changed");
        } catch (f) {
          w.value = ie.errorMessage(f);
        } finally {
          g.value = "";
        }
      }
    }
    async function Y(f = !1) {
      if ($.value = !0, ae.value.length)
        return w.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      g.value = "save", w.value = "";
      try {
        return await se("meeting.plan.save", { id: k.value.id, items: c.value.map((b) => ({ ...b, title: b.title.trim(), standard: b.standard.trim() })), summary: a.value }), d.value = !1, i.value = !1, N.value = [], F.value = !1, J = Date.now() + 5e3, Ut(k.value.id), f || u.success(t.t("方案已保存")), r("changed"), !0;
      } catch (b) {
        return w.value = ie.errorMessage(b), !1;
      } finally {
        g.value = "";
      }
    }
    async function v() {
      if ($.value = !0, ae.value.length) {
        w.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (await We(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: c.value.length })) && !(d.value && !await Y(!0))) {
        g.value = "confirm", w.value = "";
        try {
          await se("meeting.plan.confirm", { id: k.value.id }), u.success(t.t("方案已确认，任务已下发")), r("changed");
        } catch (f) {
          w.value = ie.errorMessage(f);
        } finally {
          g.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        o.value = await et();
      } catch (f) {
        w.value = ie.errorMessage(f);
      }
    }), (f, b) => (e.openBlock(), e.createElementBlock("section", yd, [
      m.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", $d, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(f.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Nd,
              e.toDisplayString(f.$t("生成于 {t}", { t: e.unref(qe)(m.value.generatedAt) })),
              1
              /* TEXT */
            ),
            b[11] || (b[11] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["ss-chip", W.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(W.value.length ? f.$t("任务负责人：{name}", { name: ne.value }) : f.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            m.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              Vd,
              e.toDisplayString(f.$t("{t} 已确认", { t: e.unref(qe)(m.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          S.value ? (e.openBlock(), e.createElementBlock("div", hd, [
            b[12] || (b[12] = e.createElementVNode(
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
              e.toDisplayString(k.value.status === "pending_owner" ? f.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : f.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(yt, {
              values: E.value,
              "onUpdate:values": b[0] || (b[0] = (K) => E.value = K),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: o.value,
              "aria-label": f.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !E.value.length || oe.value || !!g.value,
              "data-test": "mm-plan-owner-save",
              onClick: B
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(g.value === "owner" ? "ri-loader-4-line spin" : "ri-check-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(f.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, bd)
          ])) : k.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", _d, [
            b[13] || (b[13] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(f.$t("等待主持人 {name} 指定任务负责人", { name: T(k.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : k.value.status === "plan_confirm" && !l.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", Bd, [
            b[14] || (b[14] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(f.$t("等待任务负责人 {name} 确认方案", { name: ne.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(`
        左右排（2026-12-05，参考「任务目标 | 任务参数」的结构）：能改方案的人（任务负责人、方案待确认）看到左边对话、右边任务清单，
        两边同时在眼前，AI 一改右边立刻跟着变。宽度不够（方案区域 < 880px）时退回上下排：对话停在底部。
        对话组件只有一个实例，左右排时用 Teleport 挪进左栏（换排版不丢正在输入的话和进行中的请求）。
      `),
          e.createElementVNode(
            "div",
            {
              ref_key: "workEl",
              ref: h,
              class: e.normalizeClass(["mm-plan__work", { split: Ee.value }]),
              style: e.normalizeStyle(Me.value)
            },
            [
              p.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
                "aside",
                {
                  key: 0,
                  ref_key: "sideEl",
                  ref: X,
                  class: "mm-plan__side",
                  "data-test": "mm-plan-side"
                },
                null,
                512
                /* NEED_PATCH */
              )), [
                [e.vShow, Ee.value]
              ]) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "div",
                {
                  ref_key: "mainEl",
                  ref: ce,
                  class: e.normalizeClass(["mm-plan__main", { compact: Te.value }])
                },
                [
                  e.createCommentVNode(" 方案概述 "),
                  e.createElementVNode(
                    "div",
                    {
                      class: e.normalizeClass(["mm-plan__summary", { flash: de.value }]),
                      "data-test": "mm-plan-summary"
                    },
                    [
                      e.createElementVNode("div", wd, [
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(f.$t("方案概述")),
                          1
                          /* TEXT */
                        ),
                        p.value && !i.value ? (e.openBlock(), e.createElementBlock(
                          "button",
                          {
                            key: 0,
                            type: "button",
                            class: "ss-link",
                            onClick: b[1] || (b[1] = (K) => i.value = !0)
                          },
                          e.toDisplayString(f.$t("编辑")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      i.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
                        "textarea",
                        {
                          key: 0,
                          "onUpdate:modelValue": b[2] || (b[2] = (K) => a.value = K),
                          rows: "6",
                          class: "mm-plan__textarea",
                          onInput: b[3] || (b[3] = (K) => d.value = !0)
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
                            innerHTML: e.unref(Ft.renderMarkdown)(a.value)
                          }, null, 8, Sd)
                        ],
                        2112
                        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        "p",
                        Dd,
                        e.toDisplayString(f.$t("（没有概述）")),
                        1
                        /* TEXT */
                      ))
                    ],
                    2
                    /* CLASS */
                  ),
                  e.createCommentVNode(" 任务清单 "),
                  e.createElementVNode("div", Cd, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(f.$t("任务清单 · {n} 项", { n: c.value.length })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      Td,
                      e.toDisplayString(f.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，部门没有负责人时默认是上次给这个部门选的人，可以改成任何人")),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createCommentVNode(`
        按部门切换（2026-12-05 用户要的样式）：上面一排部门标签（「全部」+ 方案里出现的每个部门，带件数；有没填完的标橙点），
        下面每个部门一张卡片（部门名 + 默认下发给谁）。「全部」时各部门卡片依次排开，点某个部门只看它。
        行号、行里的输入框、下发给、换部门的下拉都还在原来的 data-test 上（按方案里的总序号），保存 / 确认的逻辑不变。
      `),
                  c.value.length ? (e.openBlock(), e.createElementBlock("div", {
                    key: 0,
                    class: "mm-plan__dtabs",
                    role: "tablist",
                    "aria-label": f.$t("按部门查看"),
                    "data-test": "mm-plan-depts"
                  }, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "tab",
                      class: e.normalizeClass(["mm-plan__dtab", { on: !Ne.value }]),
                      "aria-selected": !Ne.value,
                      "data-test": "mm-plan-dtab-all",
                      onClick: b[4] || (b[4] = (K) => Ne.value = "")
                    }, [
                      e.createTextVNode(
                        e.toDisplayString(f.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        zd,
                        e.toDisplayString(c.value.length),
                        1
                        /* TEXT */
                      )
                    ], 10, Md),
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(Fe.value, (K) => (e.openBlock(), e.createElementBlock("button", {
                        key: K.key || "-",
                        type: "button",
                        role: "tab",
                        class: e.normalizeClass(["mm-plan__dtab", { on: Ne.value === (K.key || "-") }]),
                        "aria-selected": Ne.value === (K.key || "-"),
                        "data-test": `mm-plan-dtab-${K.key || "none"}`,
                        onClick: (re) => Ne.value = K.key || "-"
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(K.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          jd,
                          e.toDisplayString(K.rows.length),
                          1
                          /* TEXT */
                        ),
                        p.value && K.warn ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "dot",
                          title: f.$t("这个部门还有没填完的任务")
                        }, null, 8, Ld)) : e.createCommentVNode("v-if", !0)
                      ], 10, Ad))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ], 8, Id)) : e.createCommentVNode("v-if", !0),
                  c.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Fd,
                    e.toDisplayString(f.$t("AI 没有从决议里拆出任务")),
                    1
                    /* TEXT */
                  )),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(R.value, (K) => (e.openBlock(), e.createElementBlock("section", {
                      key: K.key || "-",
                      class: "mm-plan__dcard",
                      "data-test": `mm-plan-dept-${K.key || "none"}`
                    }, [
                      e.createElementVNode("header", Ud, [
                        e.createElementVNode(
                          "span",
                          Pd,
                          e.toDisplayString(K.name.slice(0, 1)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(K.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          Rd,
                          e.toDisplayString(f.$t("{n} 项", { n: K.rows.length })),
                          1
                          /* TEXT */
                        ),
                        b[16] || (b[16] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        K.key ? (e.openBlock(), e.createElementBlock(
                          "span",
                          qd,
                          e.toDisplayString(K.lead),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        p.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-plan-add-${K.key || "none"}`,
                          onClick: (re) => Ye(K.key)
                        }, [
                          b[15] || (b[15] = e.createElementVNode(
                            "i",
                            { class: "ri-add-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(f.$t("加一项")),
                            1
                            /* TEXT */
                          )
                        ], 8, Hd)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Kd, [
                        e.createElementVNode(
                          "table",
                          {
                            class: e.normalizeClass(["ss-table mm-plan__table", { edit: p.value }])
                          },
                          [
                            e.createElementVNode("colgroup", null, [
                              b[17] || (b[17] = e.createElementVNode(
                                "col",
                                { class: "c-no" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              b[18] || (b[18] = e.createElementVNode(
                                "col",
                                null,
                                null,
                                -1
                                /* CACHED */
                              )),
                              b[19] || (b[19] = e.createElementVNode(
                                "col",
                                { class: "c-to" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              b[20] || (b[20] = e.createElementVNode(
                                "col",
                                { class: "c-due" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              b[21] || (b[21] = e.createElementVNode(
                                "col",
                                null,
                                null,
                                -1
                                /* CACHED */
                              )),
                              p.value ? (e.openBlock(), e.createElementBlock("col", Wd)) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode("thead", null, [
                              e.createElementVNode("tr", null, [
                                b[22] || (b[22] = e.createElementVNode(
                                  "th",
                                  null,
                                  "#",
                                  -1
                                  /* CACHED */
                                )),
                                e.createElementVNode(
                                  "th",
                                  null,
                                  e.toDisplayString(f.$t("执行事项")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "th",
                                  null,
                                  e.toDisplayString(f.$t("下发给")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "th",
                                  null,
                                  e.toDisplayString(f.$t("完成时间")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "th",
                                  null,
                                  e.toDisplayString(f.$t("交付标准")),
                                  1
                                  /* TEXT */
                                ),
                                p.value ? (e.openBlock(), e.createElementBlock("th", Gd)) : e.createCommentVNode("v-if", !0)
                              ])
                            ]),
                            e.createElementVNode("tbody", null, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(K.rows, (re) => (e.openBlock(), e.createElementBlock("tr", {
                                  key: re.x.id,
                                  class: e.normalizeClass({ flash: te.value.has(re.x.id) }),
                                  "data-test": `mm-plan-item-${re.i}`
                                }, [
                                  e.createElementVNode(
                                    "td",
                                    Yd,
                                    e.toDisplayString(re.i + 1),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode("td", Jd, [
                                    p.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                                      key: 0,
                                      "onUpdate:modelValue": (ue) => re.x.title = ue,
                                      type: "text",
                                      class: "wide",
                                      placeholder: f.$t("执行事项"),
                                      onInput: b[5] || (b[5] = (ue) => d.value = !0)
                                    }, null, 40, Qd)), [
                                      [e.vModelText, re.x.title]
                                    ]) : (e.openBlock(), e.createElementBlock(
                                      "span",
                                      Xd,
                                      e.toDisplayString(re.x.title),
                                      1
                                      /* TEXT */
                                    )),
                                    y(re.x.decisionId) ? (e.openBlock(), e.createElementBlock(
                                      "small",
                                      Zd,
                                      e.toDisplayString(f.$t("来自决议 {n}", { n: y(re.x.decisionId) })),
                                      1
                                      /* TEXT */
                                    )) : e.createCommentVNode("v-if", !0)
                                  ]),
                                  e.createElementVNode("td", em, [
                                    p.value ? (e.openBlock(), e.createElementBlock(
                                      e.Fragment,
                                      { key: 0 },
                                      [
                                        e.createCommentVNode(" 不选 = 部门默认下发人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                                        e.createVNode(yt, {
                                          "model-value": re.x.assigneeId || "",
                                          people: o.value,
                                          pinned: O(re.x.deptId),
                                          "pinned-label": f.$t("本部门"),
                                          placeholder: z(re.x.deptId) ? z(re.x.deptId).remembered ? f.$t("默认：{name}（上次选的）", { name: z(re.x.deptId).name }) : f.$t("默认：{name}", { name: z(re.x.deptId).name }) : f.$t("选择下发给谁"),
                                          "aria-label": f.$t("下发给"),
                                          clearable: "",
                                          "data-test": `mm-plan-to-${re.i}`,
                                          "onUpdate:modelValue": (ue) => _(re.x, ue)
                                        }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                                        re.x.deptId && !re.x.assigneeId && !D(re.x.deptId) && o.value.depts.length ? (e.openBlock(), e.createElementBlock(
                                          "small",
                                          tm,
                                          e.toDisplayString(f.$t("部门没有负责人，请选人")),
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
                                        A(re.x) ? (e.openBlock(), e.createElementBlock(
                                          "span",
                                          lm,
                                          e.toDisplayString(A(re.x)),
                                          1
                                          /* TEXT */
                                        )) : re.x.deptId ? (e.openBlock(), e.createElementBlock("span", {
                                          key: 1,
                                          class: "mm-plan__warn",
                                          title: f.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                                        }, e.toDisplayString(f.$t("部门没有负责人")), 9, nm)) : (e.openBlock(), e.createElementBlock("span", am, "-"))
                                      ],
                                      64
                                      /* STABLE_FRAGMENT */
                                    ))
                                  ]),
                                  e.createElementVNode("td", om, [
                                    p.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                                      key: 0,
                                      "onUpdate:modelValue": (ue) => re.x.due = ue,
                                      type: "date",
                                      "aria-label": f.$t("完成时间"),
                                      "data-test": `mm-plan-due-${re.i}`,
                                      onChange: b[6] || (b[6] = (ue) => d.value = !0)
                                    }, null, 40, sm)), [
                                      [e.vModelText, re.x.due]
                                    ]) : (e.openBlock(), e.createElementBlock(
                                      "span",
                                      {
                                        key: 1,
                                        class: e.normalizeClass(["mm-plan__due", { late: re.x.due && re.x.due < e.unref(I) }])
                                      },
                                      e.toDisplayString(re.x.due || "-"),
                                      3
                                      /* TEXT, CLASS */
                                    )),
                                    p.value && re.x.due && re.x.due < e.unref(I) ? (e.openBlock(), e.createElementBlock(
                                      "small",
                                      rm,
                                      e.toDisplayString(f.$t("早于今天")),
                                      1
                                      /* TEXT */
                                    )) : e.createCommentVNode("v-if", !0)
                                  ]),
                                  e.createElementVNode("td", im, [
                                    p.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                                      key: 0,
                                      "onUpdate:modelValue": (ue) => re.x.standard = ue,
                                      type: "text",
                                      class: "wide",
                                      placeholder: f.$t("交付标准"),
                                      onInput: b[7] || (b[7] = (ue) => d.value = !0)
                                    }, null, 40, cm)), [
                                      [e.vModelText, re.x.standard]
                                    ]) : (e.openBlock(), e.createElementBlock(
                                      "span",
                                      dm,
                                      e.toDisplayString(re.x.standard || "-"),
                                      1
                                      /* TEXT */
                                    ))
                                  ]),
                                  p.value ? (e.openBlock(), e.createElementBlock("td", mm, [
                                    e.createCommentVNode(" 换部门：这一项会挪到对应部门的卡片里 "),
                                    e.withDirectives(e.createElementVNode("select", {
                                      "onUpdate:modelValue": (ue) => re.x.deptId = ue,
                                      "aria-label": f.$t("责任部门"),
                                      title: f.$t("换部门"),
                                      onChange: b[8] || (b[8] = (ue) => d.value = !0)
                                    }, [
                                      e.createElementVNode(
                                        "option",
                                        pm,
                                        e.toDisplayString(f.$t("选择部门")),
                                        1
                                        /* TEXT */
                                      ),
                                      (e.openBlock(!0), e.createElementBlock(
                                        e.Fragment,
                                        null,
                                        e.renderList(o.value.depts, (ue) => (e.openBlock(), e.createElementBlock("option", {
                                          key: ue.id,
                                          value: ue.id
                                        }, e.toDisplayString(ue.name), 9, vm))),
                                        128
                                        /* KEYED_FRAGMENT */
                                      ))
                                    ], 40, um), [
                                      [e.vModelSelect, re.x.deptId]
                                    ]),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link mm-plan__del",
                                      title: f.$t("删除这项任务"),
                                      onClick: (ue) => Z(re.i)
                                    }, [...b[23] || (b[23] = [
                                      e.createElementVNode(
                                        "i",
                                        { class: "ri-delete-bin-line" },
                                        null,
                                        -1
                                        /* CACHED */
                                      )
                                    ])], 8, km)
                                  ])) : e.createCommentVNode("v-if", !0)
                                ], 10, xd))),
                                128
                                /* KEYED_FRAGMENT */
                              ))
                            ])
                          ],
                          2
                          /* CLASS */
                        )
                      ])
                    ], 8, Od))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  e.createCommentVNode(" 底部停靠栏：保存 / 确认按钮停在可视区域底部；上下排时对话也在这里 "),
                  p.value ? (e.openBlock(), e.createElementBlock(
                    "div",
                    {
                      key: 2,
                      ref_key: "dockEl",
                      ref: j,
                      class: "mm-plan__dock",
                      "data-test": "mm-plan-dock"
                    },
                    [
                      F.value ? (e.openBlock(), e.createElementBlock("p", gm, [
                        b[24] || (b[24] = e.createElementVNode(
                          "i",
                          { class: "ri-refresh-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(f.$t("方案刚被别的任务负责人改过并保存了。你这里还有没保存的修改，继续保存会盖掉对方的版本。")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            "data-test": "mm-plan-stale-reset",
                            onClick: U
                          },
                          e.toDisplayString(f.$t("放弃我的修改，看最新的")),
                          1
                          /* TEXT */
                        )
                      ])) : e.createCommentVNode("v-if", !0),
                      (e.openBlock(), e.createBlock(e.Teleport, {
                        to: X.value,
                        disabled: !Ee.value || !X.value
                      }, [
                        (e.openBlock(), e.createBlock(fd, {
                          key: k.value.id,
                          layout: Ee.value ? "panel" : "dock",
                          "meeting-id": k.value.id,
                          items: c.value,
                          summary: a.value,
                          "can-undo": pe.value,
                          onApply: me,
                          onUndo: le
                        }, null, 8, ["layout", "meeting-id", "items", "summary", "can-undo"]))
                      ], 8, ["to", "disabled"])),
                      ae.value.length && $.value ? (e.openBlock(), e.createElementBlock("ul", fm, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(ae.value, (K) => (e.openBlock(), e.createElementBlock(
                            "li",
                            { key: K },
                            e.toDisplayString(K),
                            1
                            /* TEXT */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])) : e.createCommentVNode("v-if", !0),
                      w.value ? (e.openBlock(), e.createElementBlock("p", ym, [
                        b[25] || (b[25] = e.createElementVNode(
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
                      ])) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("div", Em, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-btn sm",
                          "data-test": "mm-plan-add",
                          onClick: b[9] || (b[9] = (K) => Ye(Ne.value && Ne.value !== "-" ? Ne.value : ""))
                        }, [
                          b[26] || (b[26] = e.createElementVNode(
                            "i",
                            { class: "ri-add-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(f.$t("添加任务")),
                            1
                            /* TEXT */
                          )
                        ]),
                        b[28] || (b[28] = e.createElementVNode(
                          "span",
                          { class: "grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        d.value ? (e.openBlock(), e.createElementBlock("span", $m, [
                          b[27] || (b[27] = e.createElementVNode(
                            "i",
                            {
                              class: "ri-edit-circle-line",
                              "aria-hidden": "true"
                            },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(f.$t("有没保存的修改")),
                            1
                            /* TEXT */
                          )
                        ])) : e.createCommentVNode("v-if", !0),
                        d.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-link",
                          disabled: !!g.value,
                          "data-test": "mm-plan-discard",
                          onClick: U
                        }, e.toDisplayString(f.$t("放弃修改")), 9, Nm)) : e.createCommentVNode("v-if", !0),
                        d.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 2,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!g.value,
                          "data-test": "mm-plan-save",
                          onClick: b[10] || (b[10] = (K) => Y())
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(g.value === "save" ? "ri-loader-4-line spin" : "ri-save-3-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(f.$t("保存修改")),
                            1
                            /* TEXT */
                          )
                        ], 8, Vm)) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-btn primary",
                          disabled: !!g.value,
                          "data-test": "mm-plan-confirm",
                          onClick: v
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(g.value === "confirm" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(f.$t("确认方案并下发")),
                            1
                            /* TEXT */
                          )
                        ], 8, hm)
                      ])
                    ],
                    512
                    /* NEED_PATCH */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              )
            ],
            6
            /* CLASS, STYLE */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Ed,
        e.toDisplayString(f.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      w.value && !(m.value && p.value) ? (e.openBlock(), e.createElementBlock("p", bm, [
        b[29] || (b[29] = e.createElementVNode(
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
    ]));
  }
}), Sm = /* @__PURE__ */ ge(wm, [["__scopeId", "data-v-74a6c863"]]), Dm = {
  key: 0,
  class: "ss-note danger"
}, Cm = {
  key: 1,
  class: "ss-note"
}, Tm = { class: "mm-dt__titlerow" }, Im = { class: "mm-steps" }, Mm = ["data-test"], zm = {
  key: 0,
  class: "mm-dt__procline"
}, Am = { class: "mm-dt__procbar" }, jm = { class: "mm-dt__inforow" }, Lm = { class: "mm-dt__info" }, Fm = { key: 0 }, Om = {
  class: "mm-dt__people",
  "data-test": "mm-meeting-attendees"
}, Um = { class: "mm-dt__plabel" }, Pm = { key: 0 }, Rm = ["aria-label"], qm = ["title"], Hm = ["title"], Km = {
  key: 0,
  class: "ss-note warn"
}, Wm = { class: "mm-banner__icon" }, Gm = { class: "mm-banner__text" }, xm = { key: 0 }, Ym = {
  key: 0,
  class: "mm-banner__ops"
}, Jm = ["disabled", "data-test", "onClick"], Qm = {
  key: 0,
  class: "ri-loader-4-line spin"
}, Xm = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, Zm = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, eu = {
  key: 5,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, tu = {
  key: 6,
  class: "ss-note",
  role: "status",
  "aria-live": "polite",
  "data-test": "mm-busy-note"
}, lu = {
  key: 7,
  class: "ss-note danger"
}, nu = ["aria-selected", "data-test", "onClick"], au = {
  key: 0,
  class: "mm-dt__extra"
}, ou = { class: "mm-dt__grid" }, su = { class: "mm-dt__main" }, ru = { class: "mm-dt__sub" }, iu = {
  key: 0,
  class: "ss-muted"
}, cu = {
  key: 0,
  class: "mm-dt__empty"
}, du = {
  key: 1,
  class: "ss-table-wrap"
}, mu = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, uu = { class: "num" }, pu = ["data-test"], vu = { class: "mm-person" }, ku = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, gu = { class: "num" }, fu = ["title"], yu = {
  key: 1,
  class: "ss-chip ok"
}, Eu = ["title"], $u = {
  key: 3,
  class: "ss-chip warn"
}, Nu = {
  key: 4,
  class: "mm-dt__note"
}, Vu = {
  key: 5,
  class: "mm-dt__note"
}, hu = {
  key: 6,
  class: "mm-dt__proxy"
}, bu = ["disabled", "data-test", "onClick"], _u = ["disabled", "data-test", "onClick"], Bu = {
  key: 2,
  class: "ss-muted"
}, wu = { class: "mm-dt__sub mm-dt__sub--gap" }, Su = {
  key: 3,
  class: "mm-dt__empty"
}, Du = { class: "mm-dt__sub" }, Cu = ["disabled"], Tu = ["disabled"], Iu = ["disabled", "title"], Mu = {
  key: 0,
  class: "mm-dt__empty"
}, zu = {
  key: 1,
  class: "ss-table-wrap"
}, Au = { class: "ss-table" }, ju = { class: "num" }, Lu = { class: "num" }, Fu = ["disabled", "data-test", "onClick"], Ou = {
  key: 1,
  class: "ss-muted"
}, Uu = { class: "mm-dt__sub" }, Pu = {
  key: 0,
  class: "ss-muted"
}, Ru = ["disabled"], qu = {
  key: 2,
  class: "ss-note danger"
}, Hu = {
  key: 3,
  class: "mm-dt__empty"
}, Ku = {
  key: 4,
  class: "mm-log"
}, Wu = {
  key: 0,
  class: "mm-dt__empty"
}, Gu = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, xu = ["onClick"], Yu = { class: "mm-tasks__main" }, Ju = { class: "mm-tasks__bar" }, Qu = { class: "mm-tasks__pct" }, Xu = {
  key: 0,
  class: "ss-chip bad"
}, El = 12, Zu = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role", "wide"],
  setup(l, { expose: s, emit: n }) {
    const r = l, u = n, o = _e.useNotificationStore(), c = Ae.useDialog(), a = e.ref(null), d = e.ref(""), i = e.ref(""), $ = {
      generate: t.t("AI 正在按纪要拆解执行方案，通常要半分钟左右"),
      approve: t.t("正在定稿并通知参会人"),
      pick: t.t("正在上传文件"),
      reprocess: t.t("正在准备重新转写"),
      retry: t.t("正在重新开始处理"),
      exportAudio: t.t("正在导出录音")
    }, E = e.ref(0);
    let g = null;
    e.watch(i, (B) => {
      if (g && clearInterval(g), g = null, E.value = 0, !B) return;
      const Y = Date.now();
      g = setInterval(() => {
        E.value = Math.floor((Date.now() - Y) / 1e3);
      }, 1e3);
    });
    const w = e.computed(() => {
      const B = i.value ? $[i.value] : "";
      return B && E.value >= 2 ? t.t("{text}…已等 {n} 秒", { text: B, n: E.value }) : "";
    }), I = e.ref("minutes"), k = e.ref(""), m = e.ref(0), p = e.ref(null), S = e.ref(Date.now()), T = e.ref(0), M = e.computed(() => a.value?.meeting), z = e.computed(() => fe.value?.me?.person?.id), D = e.computed(() => fe.value?.settings?.confirmTimeoutHours ?? 24), O = e.computed(() => Ql(M.value.status)), A = e.computed(() => Dt[M.value.status] || "muted"), _ = e.computed(() => {
      const B = M.value.status;
      return B === "pending_confirm" && a.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: a.value.confirm.done, b: a.value.confirm.total }) : jt[B];
    }), y = e.computed(() => p.value?.stage || M.value.process?.stage || "extract"), N = e.computed(() => Math.max(0, Math.min(100, Math.round(p.value?.progress ?? M.value.process?.progress ?? 0)))), F = e.computed(() => M.value.confirmations.find((B) => B.personId === z.value)), L = e.computed(() => M.value.files.some((B) => (B.kind === "audio" || B.kind === "video") && !!B.path)), Q = e.computed(() => !!a.value?.my.isHost && a.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(M.value.status) && L.value), J = (B) => B && a.value?.names[B]?.name || "", U = e.computed(() => {
      const B = [...new Set(M.value.files.map((Y) => Y.kind))].map((Y) => sl[Y]).join(" / ");
      return B ? `${Rt[M.value.source]} ${B}` : Rt[M.value.source];
    }), V = e.computed(() => {
      const B = M.value.attendeeIds;
      return [...B.filter((Y) => Y === M.value.hostId), ...B.filter((Y) => Y !== M.value.hostId)];
    }), W = e.computed(() => V.value.length > El ? V.value.slice(0, El - 1) : V.value), ne = e.computed(() => V.value.slice(W.value.length)), oe = e.computed(() => {
      const B = a.value?.confirm;
      return B?.total ? B.done >= B.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: B.done, b: B.total }) : "";
    });
    function ae(B) {
      return !!a.value?.my.isHost && a.value.projectStatus === "active" && M.value.status === "pending_confirm" && B.status === "pending" && !!a.value.names[B.personId]?.left;
    }
    const te = e.computed(() => {
      const B = a.value;
      if (!B?.my.isHost || B.projectStatus !== "active" || B.meeting.status !== "pending_confirm") return "";
      const Y = B.meeting.confirmations.filter((v) => v.status === "pending" && B.names[v.personId]?.left).map((v) => J(v.personId));
      return Y.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: Y.join(t.t("、")) }) : "";
    }), de = e.computed(() => {
      const B = a.value, Y = B?.disputes || 0;
      return !Y || !B ? "" : B.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: Y }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: Y });
    }), x = e.computed(() => {
      const B = a.value?.meeting.process;
      return !B?.restoredAt || a.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: Se(B.error, t.t("未知原因")) });
    });
    function C(B) {
      return M.value.segments.filter((Y) => Ze(M.value, Y.speakerLabel) === B).length;
    }
    function P(B) {
      return B.objection ? "warn" : B.status === "done" ? "ok" : B.status === "cancelled" ? "muted" : B.status === "to_accept" ? "brand" : "muted";
    }
    const q = e.computed(() => {
      if (!a.value) return [];
      const B = a.value.confirm, Y = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: B?.total ? `${B.done}/${B.total}` : "" },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (M.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(M.value.status)) && Y.push({ key: "plan", title: t.t("执行方案") }), (M.value.status === "dispatched" || a.value?.tasks.length) && Y.push({ key: "tasks", title: t.t("关联任务"), extra: a.value?.tasks.length ? String(a.value.tasks.length) : "" }), Y;
    });
    e.watch(q, (B) => {
      B.length && !B.some((Y) => Y.key === I.value) && (I.value = "minutes");
    });
    const me = e.ref(!1), pe = e.computed(() => !!a.value && a.value.my.isHost && a.value.projectStatus === "active" && (a.value.meeting.status === "pending_confirm" || a.value.meeting.status === "pending_review"));
    e.watch(() => a.value?.meeting.status, (B, Y) => {
      !me.value || !Y || B === Y || (Y === "pending_assign" || !(B === "pending_confirm" || B === "pending_review")) && (me.value = !1);
    }), e.watch(() => r.meetingId, () => {
      me.value = !1;
    });
    const le = e.computed(() => {
      const B = h.value;
      return !B || !pe.value ? B : { ...B, actions: [...B.actions, { key: "openSpeakers", label: t.t("更正发言人"), kind: "plain" }] };
    }), h = e.computed(() => {
      const B = a.value;
      if (!B) return null;
      const Y = B.meeting, v = B.my, f = J(Y.hostId), b = B.projectStatus !== "active", K = (ue, Ve, Je = "primary") => b ? [] : [{ key: ue, label: Ve, kind: Je }], re = (ue, Ve) => ({ tone: "muted", icon: "ri-time-line", title: ue, desc: Ve, actions: [] });
      switch (Y.status) {
        case "pending_upload":
          return v.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: K("pick", t.t("选择文件")) } : re(t.t("等待主持人 {name} 上传会议文件", { name: f }));
        case "processing": {
          const ue = B.queue?.ahead || 0, Ve = v.isHost && B.can?.cancel ? K("cancel", t.t("取消处理"), "plain") : [];
          return Y.process?.queued || ue > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, ue) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: Ve } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: it[y.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: Ve };
        }
        case "failed":
          return v.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: Se(Y.process?.error), actions: K("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: f }), desc: Se(Y.process?.error), actions: [] };
        case "pending_assign": {
          const ue = Y.speakers.filter((Ve) => !Ve.personId && !Ve.kind).length;
          return v.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ue }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: K("openSpeakers", t.t("指认发言人")) } : re(t.t("等待主持人 {name} 指认发言人", { name: f }));
        }
        case "pending_confirm": {
          const ue = B.confirm;
          if (F.value?.status === "pending") {
            const Ve = Y.segments.filter((el) => v.myLabels.includes(el.speakerLabel) || Ze(Y, el.speakerLabel) === z.value).length, Je = F.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: F.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: Je ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: Ve }), desc: Je || t.t("在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」"), actions: K("confirm", t.t("确认我的发言")) };
          }
          return F.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ue.done, b: ue.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ue.done, b: ue.total }), desc: v.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: I.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return v.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: B.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: K("approve", t.t("审核通过")) } : re(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: f }));
        case "finalized":
          return v.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: Y.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: Y.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: b ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : re(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: f }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: Y.finalizedAt ? t.t("纪要于 {t} 定稿", { t: qe(Y.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return v.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: I.value === "plan" ? [] : K("goPlan", t.t("去指定")) } : re(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: f }));
        case "plan_confirm":
          return v.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: I.value === "plan" ? [] : K("goPlan", t.t("去确认方案")) } : re(t.t("等待任务负责人 {name} 确认方案", { name: (Y.plan?.ownerIds?.length ? Y.plan.ownerIds : Y.plan?.ownerId ? [Y.plan.ownerId] : []).map((ue) => J(ue)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: B.tasks.length || Y.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: I.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function j() {
      const B = r.meetingId;
      try {
        const Y = await se("meeting.get", { id: B });
        if (B !== r.meetingId) return;
        a.value = Y, d.value = "", Y?.meeting?.status !== "processing" && (p.value = null);
      } catch (Y) {
        d.value = ie.errorMessage(Y);
      }
    }
    function X() {
      j(), u("changed");
    }
    let ce = null;
    function ve() {
      ce && clearTimeout(ce), ce = setTimeout(() => {
        ce = null, j();
      }, 300);
    }
    async function Be(B) {
      if (!(!a.value || i.value)) {
        i.value = "exportAudio", d.value = "";
        try {
          const Y = await se("meeting.exportAudio", { id: a.value.meeting.id, ...B ? { fileId: B } : {} });
          Y && o.success(t.t("已导出：{name}", { name: Y.name }));
        } catch (Y) {
          d.value = ie.errorMessage(Y), o.error(ie.errorMessage(Y));
        } finally {
          i.value = "";
        }
      }
    }
    async function we(B) {
      i.value = "approve", d.value = "", I.value = "minutes";
      try {
        const Y = await se("meeting.minutes.reorganize", { id: B });
        o.success(Y?.note || t.t("纪要已重新整理，请核对后再审核通过")), await j(), u("changed");
      } catch (Y) {
        d.value = ie.errorMessage(Y), o.error(ie.errorMessage(Y));
      } finally {
        i.value = "";
      }
    }
    async function De(B) {
      if (B === "goPlan") {
        I.value = "plan";
        return;
      }
      if (B === "goTasks") {
        I.value = "tasks";
        return;
      }
      if (B === "openSpeakers") {
        me.value = !0;
        return;
      }
      if (B === "goConfirm") {
        he("confirm");
        return;
      }
      if (!a.value || i.value) return;
      const Y = a.value.meeting.id, v = a.value.my.confirmRev;
      if (B === "approve") {
        if (a.value.meeting.minutesStale) {
          const f = await Oo();
          if (f === null) return;
          if (f === "reorganize") {
            await we(Y);
            return;
          }
        } else if (!await We(t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) return;
      }
      if (!(B === "none" && !await We(t.t("确定无需生成任务？会议将直接结束。"))) && !(B === "reprocess" && !await We(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(B === "cancel" && !await We(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        i.value = B, d.value = "";
        try {
          B === "pick" ? await se("meeting.pickFiles", { id: Y }) && o.success(t.t("文件已上传，开始处理")) : B === "retry" ? await se("meeting.retry", { id: Y }) : B === "reprocess" ? (await se("meeting.reprocess", { id: Y }), o.success(t.t("已开始重新转写"))) : B === "cancel" ? (await se("meeting.process.cancel", { id: Y }), o.success(t.t("已取消处理"))) : B === "confirm" ? (await se("meeting.confirm", { id: Y, ...typeof v == "number" ? { rev: v } : {} }), o.success(t.t("已确认你的发言"))) : B === "approve" ? (await se("meeting.review.approve", { id: Y }), o.success(t.t("纪要已定稿，已通知参会人"))) : B === "generate" ? (await se("meeting.decide", { id: Y, decision: "generate" }), o.success(t.t("执行方案已生成，下一步指定任务负责人")), I.value = "plan") : B === "none" && await se("meeting.decide", { id: Y, decision: "none" }), await j(), u("changed");
        } catch (f) {
          if (d.value = ie.errorMessage(f), o.error(ie.errorMessage(f)), B === "confirm") {
            const b = ie.errorMessage(f);
            j().then(() => {
              d.value = b;
            });
          }
        } finally {
          i.value = "";
        }
      }
    }
    async function ye(B, Y) {
      if (!a.value || i.value) return;
      const v = J(B), f = await c.prompt({
        title: Y === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: Y === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: v }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: v }),
        confirmLabel: Y === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (f !== null) {
        i.value = "proxy", d.value = "";
        try {
          await se("meeting.confirm.proxy", { id: a.value.meeting.id, personId: B, mode: Y, note: f.trim() }), o.success(Y === "skip" ? t.t("已跳过 {name}", { name: v }) : t.t("已代 {name} 确认", { name: v })), await j(), u("changed");
        } catch (b) {
          d.value = ie.errorMessage(b);
        } finally {
          i.value = "";
        }
      }
    }
    let Ee = !1, Te = !1;
    e.watch(() => r.focus?.seq, () => {
      const B = r.focus;
      if (!B) return;
      const Y = ["minutes", "confirm", "files", "plan", "tasks"], v = (b) => b === "transcript" ? "confirm" : b && Y.includes(b) ? b : null, f = v(B.tab) ?? v(B.anchor);
      f && (I.value = f, Ee = !0), B.anchor && !v(B.anchor) && (I.value = "confirm", Ee = !0, k.value = B.anchor, m.value = B.seq);
    }, { immediate: !0 }), e.watch(a, (B) => {
      !B || Te || (Te = !0, !Ee && (I.value = B.meeting.status === "pending_confirm" && F.value?.status === "pending" ? "confirm" : "minutes"));
    }), e.watch(() => r.meetingId, () => {
      Te = !1, Ee = !1;
    });
    function he(B) {
      I.value = B, Ee = !0;
    }
    const Me = e.computed(() => I.value === "plan" && !!a.value && a.value.meeting.status === "plan_confirm" && !!a.value.my.isPlanOwner);
    e.watch(Me, (B) => u("wide", B), { immediate: !0 });
    const H = e.ref(!1), G = e.computed(() => Me.value && H.value), ee = e.ref(null), ke = e.ref(null), $e = e.ref(0), ze = e.ref(0), Ye = e.computed(() => $e.value ? { "--mm-dt-head-h": `${$e.value}px` } : void 0);
    let Ne = null;
    function Fe() {
      $e.value = Math.floor(ee.value?.getBoundingClientRect().height ?? 0), ze.value = Math.ceil(ke.value?.getBoundingClientRect().height ?? 0);
    }
    e.watch([ee, ke], ([B, Y]) => {
      Ne?.disconnect(), Ne = null, Fe(), !(typeof ResizeObserver > "u") && (Ne = new ResizeObserver(Fe), B && Ne.observe(B), Y && Ne.observe(Y));
    }, { flush: "post" }), e.onBeforeUnmount(() => {
      Ne?.disconnect(), Ne = null;
    }), e.watch(() => gn(a.value, z.value), (B) => {
      B && u("role", B);
    }, { immediate: !0 });
    let R = null;
    e.watch(() => a.value?.meeting.status === "processing", (B) => {
      B && !R && (R = setInterval(() => {
        S.value = Date.now();
      }, 1e3)), !B && R && (clearInterval(R), R = null);
    }, { immediate: !0 });
    let Z = null;
    return e.onMounted(() => {
      j(), Z = Ke((B) => {
        if (B?.type === "changed") {
          (B.scope === "all" || B.scope === "meeting" && (!B.id || B.id === r.meetingId)) && ve();
          return;
        }
        B?.type !== "process" || B.meetingId !== r.meetingId || (p.value = { stage: B.stage, progress: B.progress, text: B.text, at: Date.now() }, S.value = Date.now(), (B.stage === "done" || a.value && a.value.meeting.status !== "processing") && j());
      });
    }), e.onBeforeUnmount(() => {
      Z?.(), ce && clearTimeout(ce), R && clearInterval(R), g && clearInterval(g);
    }), s({ refresh: j }), (B, Y) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-dt", { "mm-dt--tabs-stuck": G.value }]),
        style: e.normalizeStyle(Ye.value),
        "data-test": "mm-meeting-detail"
      },
      [
        d.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Dm, [
          Y[9] || (Y[9] = e.createElementVNode(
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
              onClick: j
            },
            e.toDisplayString(B.$t("重试")),
            1
            /* TEXT */
          )
        ])) : a.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Cm, [
          Y[10] || (Y[10] = e.createElementVNode(
            "i",
            { class: "ri-loader-4-line spin" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(B.$t("正在加载会议…")),
            1
            /* TEXT */
          )
        ])),
        a.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 2 },
          [
            e.createCommentVNode(" 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） "),
            e.createElementVNode(
              "div",
              {
                ref_key: "headEl",
                ref: ee,
                class: "mm-dt__sticky",
                "data-test": "mm-meeting-steps"
              },
              [
                e.createElementVNode("div", Tm, [
                  e.createElementVNode(
                    "h3",
                    null,
                    e.toDisplayString(M.value.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["ss-chip", A.value]),
                      "data-test": "mm-meeting-status"
                    },
                    e.toDisplayString(_.value),
                    3
                    /* TEXT, CLASS */
                  ),
                  Y[12] || (Y[12] = e.createElementVNode(
                    "span",
                    { class: "mm-grow" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createElementVNode("ol", Im, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(e.unref(bl), (v, f) => (e.openBlock(), e.createElementBlock("li", {
                        key: v.key,
                        class: e.normalizeClass({ done: f < O.value || M.value.status === "dispatched" && f === O.value, cur: f === O.value && M.value.status !== "dispatched", bad: f === O.value && M.value.status === "failed" }),
                        "data-test": `mm-step-${v.key}`
                      }, [
                        Y[11] || (Y[11] = e.createElementVNode(
                          "i",
                          { class: "mm-steps__dot" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(v.label),
                          1
                          /* TEXT */
                        )
                      ], 10, Mm))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])
                ]),
                M.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", zm, [
                  e.createElementVNode("span", Am, [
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
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(B.$t("处理中 · {stage} {p}%", { stage: e.unref(it)[y.value], p: N.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0)
              ],
              512
              /* NEED_PATCH */
            ),
            e.createElementVNode("div", jm, [
              e.createElementVNode("p", Lm, [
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
                  e.toDisplayString(e.unref(qe)(M.value.time)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(B.$t("主持人 {name}", { name: J(M.value.hostId) })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(U.value),
                  1
                  /* TEXT */
                ),
                M.value.durationSec ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Fm,
                  e.toDisplayString(e.unref(an)(M.value.durationSec)),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createCommentVNode(" 参会人（2026-12-02 从右栏挪到基本信息这一行）：主持人排第一、带圈；多了收成「+N」 "),
              e.createElementVNode("div", Om, [
                e.createElementVNode("span", Um, [
                  e.createTextVNode(
                    e.toDisplayString(B.$t("参会人 {n}", { n: M.value.attendeeIds.length })),
                    1
                    /* TEXT */
                  ),
                  oe.value ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Pm,
                    " · " + e.toDisplayString(oe.value),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("span", {
                  class: "mm-avatars",
                  role: "list",
                  "aria-label": B.$t("参会人")
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(W.value, (v) => (e.openBlock(), e.createElementBlock("span", {
                      key: v,
                      role: "listitem",
                      class: e.normalizeClass(["mm-av sm", { host: v === M.value.hostId }]),
                      style: e.normalizeStyle({ background: e.unref(be)(J(v)).color }),
                      title: v === M.value.hostId ? B.$t("{name}（主持人）", { name: J(v) }) : J(v)
                    }, e.toDisplayString(e.unref(be)(J(v)).text), 15, qm))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  ne.value.length ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    role: "listitem",
                    class: "mm-av sm more",
                    title: ne.value.map((v) => J(v)).join(e.unref(t.t)("、")),
                    "data-test": "mm-meeting-attendees-more"
                  }, "+" + e.toDisplayString(ne.value.length), 9, Hm)) : e.createCommentVNode("v-if", !0)
                ], 8, Rm)
              ])
            ]),
            a.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", Km, [
              Y[13] || (Y[13] = e.createElementVNode(
                "i",
                { class: "ri-lock-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(a.value.projectStatus === "archived" ? B.$t("项目已归档，会议只读") : B.$t("项目结项中，会议只读")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createCommentVNode(" 当前环节的操作横幅 "),
            le.value ? (e.openBlock(), e.createElementBlock(
              "div",
              {
                key: 1,
                class: e.normalizeClass(["mm-banner", le.value.tone]),
                "data-test": "mm-meeting-banner"
              },
              [
                e.createElementVNode("span", Wm, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(le.value.icon)
                    },
                    null,
                    2
                    /* CLASS */
                  )
                ]),
                e.createElementVNode("div", Gm, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(le.value.title),
                    1
                    /* TEXT */
                  ),
                  le.value.desc ? (e.openBlock(), e.createElementBlock(
                    "small",
                    xm,
                    e.toDisplayString(le.value.desc),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                le.value.actions.length ? (e.openBlock(), e.createElementBlock("div", Ym, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(le.value.actions, (v) => (e.openBlock(), e.createElementBlock("button", {
                      key: v.key,
                      type: "button",
                      class: e.normalizeClass(["mm-btn", v.kind]),
                      disabled: !!i.value,
                      "data-test": `mm-action-${v.key}`,
                      onClick: (f) => De(v.key)
                    }, [
                      i.value === v.key ? (e.openBlock(), e.createElementBlock("i", Qm)) : e.createCommentVNode("v-if", !0),
                      e.createTextVNode(
                        e.toDisplayString(v.label),
                        1
                        /* TEXT */
                      )
                    ], 10, Jm))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : e.createCommentVNode("v-if", !0)
              ],
              2
              /* CLASS */
            )) : e.createCommentVNode("v-if", !0),
            e.createCommentVNode(" 指认 / 更正发言人：从提示条右侧按钮打开的弹窗（不再内嵌在纪要内容里） "),
            me.value ? (e.openBlock(), e.createBlock($r, {
              key: 2,
              detail: a.value,
              onChanged: X,
              onClose: Y[0] || (Y[0] = (v) => me.value = !1)
            }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
            x.value ? (e.openBlock(), e.createElementBlock("p", Xm, [
              Y[14] || (Y[14] = e.createElementVNode(
                "i",
                { class: "ri-history-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(x.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            de.value ? (e.openBlock(), e.createElementBlock("p", Zm, [
              Y[15] || (Y[15] = e.createElementVNode(
                "i",
                { class: "ri-user-unfollow-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(de.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            te.value ? (e.openBlock(), e.createElementBlock("p", eu, [
              Y[16] || (Y[16] = e.createElementVNode(
                "i",
                { class: "ri-user-shared-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(te.value),
                1
                /* TEXT */
              ),
              I.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: Y[1] || (Y[1] = (v) => he("confirm"))
                },
                e.toDisplayString(B.$t("去处理")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            w.value ? (e.openBlock(), e.createElementBlock("p", tu, [
              Y[17] || (Y[17] = e.createElementVNode(
                "i",
                { class: "ri-loader-4-line spin" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(w.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            d.value ? (e.openBlock(), e.createElementBlock("p", lu, [
              Y[18] || (Y[18] = e.createElementVNode(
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
            e.createElementVNode(
              "nav",
              {
                ref_key: "tabsEl",
                ref: ke,
                class: "mm-dt__tabs",
                role: "tablist"
              },
              [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(q.value, (v) => (e.openBlock(), e.createElementBlock("button", {
                    key: v.key,
                    type: "button",
                    role: "tab",
                    class: e.normalizeClass({ on: I.value === v.key }),
                    "aria-selected": I.value === v.key,
                    "data-test": `mm-dtab-${v.key}`,
                    onClick: (f) => he(v.key)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(v.title),
                      1
                      /* TEXT */
                    ),
                    v.extra ? (e.openBlock(), e.createElementBlock(
                      "span",
                      au,
                      e.toDisplayString(v.extra),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ], 10, nu))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ],
              512
              /* NEED_PATCH */
            ),
            e.createElementVNode("div", ou, [
              e.createElementVNode("div", su, [
                e.createCommentVNode(" 纪要内容 "),
                I.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    M.value.status === "pending_upload" || M.value.status === "processing" || M.value.status === "failed" ? (e.openBlock(), e.createBlock(vs, {
                      key: 0,
                      detail: a.value,
                      live: p.value,
                      now: S.value,
                      "wait-from": T.value,
                      onChanged: X,
                      onLog: Y[2] || (Y[2] = (v) => I.value = "files"),
                      onWait: Y[3] || (Y[3] = (v) => T.value = Date.now())
                    }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                    e.createCommentVNode(" 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） "),
                    M.value.segments.length || !["pending_upload", "processing", "failed"].includes(M.value.status) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createVNode(Or, {
                          detail: a.value,
                          wide: "",
                          onChanged: X
                        }, null, 8, ["detail"]),
                        e.createVNode(fl, {
                          view: "topics",
                          detail: a.value,
                          onChanged: X
                        }, null, 8, ["detail"])
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0)
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : I.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    e.createCommentVNode(" 发言确认 "),
                    e.createCommentVNode(" 发言确认 = 确认进度 + 发言（我的 / 全部、对照转写原文、按发言导出录音）——2026-12-02 合并了原「转写原文」页签 "),
                    e.createElementVNode("div", ru, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(B.$t("确认进度")),
                        1
                        /* TEXT */
                      ),
                      oe.value ? (e.openBlock(), e.createElementBlock(
                        "span",
                        iu,
                        e.toDisplayString(oe.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ]),
                    M.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", du, [
                      e.createElementVNode("table", mu, [
                        e.createElementVNode("thead", null, [
                          e.createElementVNode("tr", null, [
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(B.$t("发言人")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(B.$t("部门")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              uu,
                              e.toDisplayString(B.$t("发言段数")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(B.$t("状态")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(B.$t("确认时间")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(B.$t("催办")),
                              1
                              /* TEXT */
                            )
                          ])
                        ]),
                        e.createElementVNode("tbody", null, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(M.value.confirmations, (v) => (e.openBlock(), e.createElementBlock("tr", {
                              key: v.personId,
                              "data-test": `mm-confirm-${v.personId}`
                            }, [
                              e.createElementVNode("td", null, [
                                e.createElementVNode("span", vu, [
                                  e.createElementVNode(
                                    "span",
                                    {
                                      class: "mm-av sm",
                                      style: e.normalizeStyle({ background: e.unref(be)(J(v.personId)).color })
                                    },
                                    e.toDisplayString(e.unref(be)(J(v.personId)).text),
                                    5
                                    /* TEXT, STYLE */
                                  ),
                                  e.createTextVNode(
                                    e.toDisplayString(J(v.personId)),
                                    1
                                    /* TEXT */
                                  )
                                ]),
                                a.value.names[v.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                  "span",
                                  ku,
                                  e.toDisplayString(B.$t("已离职")),
                                  1
                                  /* TEXT */
                                )) : e.createCommentVNode("v-if", !0)
                              ]),
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(a.value.names[v.personId]?.deptName || "-"),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                gu,
                                e.toDisplayString(C(v.personId)),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("td", null, [
                                v.status === "confirmed" && v.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 0,
                                  class: "ss-chip ok",
                                  title: B.$t("{name} 于 {t} 操作", { name: J(v.proxy.by), t: e.unref(qe)(v.proxy.at) })
                                }, e.toDisplayString(v.proxy.mode === "skip" ? B.$t("已跳过（离职）") : B.$t("主持人代确认")), 9, fu)) : v.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                  "span",
                                  yu,
                                  e.toDisplayString(B.$t("已确认")),
                                  1
                                  /* TEXT */
                                )) : v.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 2,
                                  class: "ss-chip bad",
                                  title: v.returnNote || ""
                                }, e.toDisplayString(B.$t("被退回")), 9, Eu)) : (e.openBlock(), e.createElementBlock(
                                  "span",
                                  $u,
                                  e.toDisplayString(B.$t("未确认")),
                                  1
                                  /* TEXT */
                                )),
                                v.returnedAt && v.returnNote && v.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                  "small",
                                  Nu,
                                  e.toDisplayString(v.returnNote),
                                  1
                                  /* TEXT */
                                )) : e.createCommentVNode("v-if", !0),
                                v.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                  "small",
                                  Vu,
                                  e.toDisplayString(v.proxy.note),
                                  1
                                  /* TEXT */
                                )) : e.createCommentVNode("v-if", !0),
                                ae(v) ? (e.openBlock(), e.createElementBlock("span", hu, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-link",
                                    disabled: !!i.value,
                                    "data-test": `mm-proxy-confirm-${v.personId}`,
                                    onClick: (f) => ye(v.personId, "confirm")
                                  }, e.toDisplayString(B.$t("代为确认")), 9, bu),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-link",
                                    disabled: !!i.value,
                                    "data-test": `mm-proxy-skip-${v.personId}`,
                                    onClick: (f) => ye(v.personId, "skip")
                                  }, e.toDisplayString(B.$t("跳过")), 9, _u)
                                ])) : e.createCommentVNode("v-if", !0)
                              ]),
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(v.confirmedAt ? e.unref(qe)(v.confirmedAt) : "-"),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(v.remindedAt ? B.$t("已催办 {t}", { t: e.unref(qe)(v.remindedAt) }) : "-"),
                                1
                                /* TEXT */
                              )
                            ], 8, pu))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ])
                      ])
                    ])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      cu,
                      e.toDisplayString(B.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                      1
                      /* TEXT */
                    )),
                    M.value.confirmations.length ? (e.openBlock(), e.createElementBlock(
                      "small",
                      Bu,
                      e.toDisplayString(B.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: D.value })),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode("div", wu, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(B.$t("发言")),
                        1
                        /* TEXT */
                      )
                    ]),
                    M.value.segments.length ? (e.openBlock(), e.createBlock(fl, {
                      key: 4,
                      view: "speeches",
                      detail: a.value,
                      anchor: k.value,
                      "anchor-seq": m.value,
                      onChanged: X
                    }, null, 8, ["detail", "anchor", "anchor-seq"])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      Su,
                      e.toDisplayString(B.$t("还没有转写内容")),
                      1
                      /* TEXT */
                    ))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : I.value === "files" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 文件与处理记录 "),
                    e.createElementVNode("div", Du, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(B.$t("上传的文件")),
                        1
                        /* TEXT */
                      ),
                      Y[19] || (Y[19] = e.createElementVNode(
                        "span",
                        { class: "mm-grow" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      a.value.my.isHost && a.value.projectStatus === "active" && (M.value.status === "pending_upload" || M.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                        key: 0,
                        type: "button",
                        class: "ss-btn sm",
                        disabled: !!i.value,
                        onClick: Y[4] || (Y[4] = (v) => De("pick"))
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
                          e.toDisplayString(B.$t("上传文件")),
                          1
                          /* TEXT */
                        )
                      ], 8, Cu)) : e.createCommentVNode("v-if", !0),
                      L.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "ss-btn sm",
                        disabled: !!i.value,
                        "data-test": "mm-files-export-audio",
                        onClick: Y[5] || (Y[5] = (v) => Be())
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
                          e.toDisplayString(B.$t("导出录音")),
                          1
                          /* TEXT */
                        )
                      ], 8, Tu)) : e.createCommentVNode("v-if", !0),
                      Q.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 2,
                        type: "button",
                        class: "ss-btn sm",
                        disabled: !!i.value,
                        "data-test": "mm-reprocess",
                        title: B.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                        onClick: Y[6] || (Y[6] = (v) => De("reprocess"))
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
                          e.toDisplayString(B.$t("用当前模型重新转写")),
                          1
                          /* TEXT */
                        )
                      ], 8, Iu)) : e.createCommentVNode("v-if", !0)
                    ]),
                    M.value.files.length ? (e.openBlock(), e.createElementBlock("div", zu, [
                      e.createElementVNode("table", Au, [
                        e.createElementVNode("thead", null, [
                          e.createElementVNode("tr", null, [
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(B.$t("文件")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(B.$t("类型")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              ju,
                              e.toDisplayString(B.$t("大小")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(B.$t("上传时间")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(B.$t("操作")),
                              1
                              /* TEXT */
                            )
                          ])
                        ]),
                        e.createElementVNode("tbody", null, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(M.value.files, (v) => (e.openBlock(), e.createElementBlock("tr", {
                              key: v.id
                            }, [
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(v.name),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(e.unref(sl)[v.kind] || v.kind),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                Lu,
                                e.toDisplayString(e.unref(nn)(v.size)),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(e.unref(qe)(v.uploadedAt)),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("td", null, [
                                v.path ? (e.openBlock(), e.createElementBlock("button", {
                                  key: 0,
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!i.value,
                                  "data-test": `mm-file-export-${v.id}`,
                                  onClick: (f) => Be(v.id)
                                }, e.toDisplayString(B.$t("导出")), 9, Fu)) : (e.openBlock(), e.createElementBlock("span", Ou, "-"))
                              ])
                            ]))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ])
                      ])
                    ])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      Mu,
                      e.toDisplayString(B.$t("还没有上传文件")),
                      1
                      /* TEXT */
                    )),
                    e.createElementVNode("div", Uu, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(B.$t("处理记录")),
                        1
                        /* TEXT */
                      ),
                      M.value.process ? (e.openBlock(), e.createElementBlock("span", Pu, [
                        e.createTextVNode(
                          e.toDisplayString(B.$t("{stage} · {p}%", { stage: e.unref(it)[M.value.process.stage], p: Math.round(M.value.process.progress || 0) })),
                          1
                          /* TEXT */
                        ),
                        M.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(B.$t("完成于 {t}", { t: e.unref(qe)(M.value.process.finishedAt) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])) : e.createCommentVNode("v-if", !0),
                      Y[20] || (Y[20] = e.createElementVNode(
                        "span",
                        { class: "mm-grow" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      a.value.my.isHost && a.value.projectStatus === "active" && M.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "ss-btn sm primary",
                        disabled: !!i.value,
                        "data-test": "mm-files-retry",
                        onClick: Y[7] || (Y[7] = (v) => De("retry"))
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
                          e.toDisplayString(B.$t("重试")),
                          1
                          /* TEXT */
                        )
                      ], 8, Ru)) : e.createCommentVNode("v-if", !0)
                    ]),
                    M.value.process?.error ? (e.openBlock(), e.createElementBlock("p", qu, [
                      Y[21] || (Y[21] = e.createElementVNode(
                        "i",
                        { class: "ri-error-warning-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(e.unref(Se)(M.value.process.error, B.$t("处理失败"))),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0),
                    M.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", Ku, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(M.value.process.log, (v, f) => (e.openBlock(), e.createElementBlock("li", { key: f }, [
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(qe)(v.at)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(v.text),
                            1
                            /* TEXT */
                          )
                        ]))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      Hu,
                      e.toDisplayString(B.$t("还没有处理记录")),
                      1
                      /* TEXT */
                    ))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : I.value === "plan" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 3 },
                  [
                    e.createCommentVNode(" 执行方案 "),
                    e.createVNode(Sm, {
                      detail: a.value,
                      "sticky-top": $e.value + (G.value ? ze.value : 0),
                      onSplit: Y[8] || (Y[8] = (v) => H.value = v),
                      onChanged: X
                    }, null, 8, ["detail", "sticky-top"])
                  ],
                  2112
                  /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                )) : I.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 4 },
                  [
                    e.createCommentVNode(" 关联任务 "),
                    a.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", Gu, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(a.value.tasks, (v) => (e.openBlock(), e.createElementBlock("li", {
                          key: v.id,
                          onClick: (f) => e.unref(Ie)({ kind: "task", id: v.id })
                        }, [
                          e.createElementVNode("div", Yu, [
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
                              e.toDisplayString(v.deptName) + " · " + e.toDisplayString(v.assigneeName) + " · " + e.toDisplayString(B.$t("截止 {d}", { d: v.due })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("span", Ju, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: v.overdue }),
                                style: e.normalizeStyle({ width: `${Math.max(0, Math.min(100, v.percent || 0))}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            Qu,
                            e.toDisplayString(Math.round(v.percent || 0)) + "%",
                            1
                            /* TEXT */
                          ),
                          v.overdue ? (e.openBlock(), e.createElementBlock(
                            "span",
                            Xu,
                            e.toDisplayString(B.$t("逾期 {n} 天", { n: v.overdueDays })),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", P(v)])
                            },
                            e.toDisplayString(e.unref(_l)(v.objection) || e.unref(ct)[v.status]),
                            3
                            /* TEXT, CLASS */
                          ),
                          Y[22] || (Y[22] = e.createElementVNode(
                            "i",
                            {
                              class: "ri-arrow-right-s-line",
                              "aria-hidden": "true"
                            },
                            null,
                            -1
                            /* CACHED */
                          ))
                        ], 8, xu))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      Wu,
                      e.toDisplayString(B.$t("这场会议还没有派发任务")),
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
      ],
      6
      /* CLASS, STYLE */
    ));
  }
}), ep = /* @__PURE__ */ ge(Zu, [["__scopeId", "data-v-38c03441"]]), tp = ["aria-label"], lp = { class: "mm-cd" }, np = { class: "mm-cd__head" }, ap = ["title"], op = { class: "mm-cd__body" }, sp = {
  key: 0,
  class: "ss-note danger"
}, rp = {
  key: 1,
  class: "ss-note warn"
}, ip = { class: "ss-field" }, cp = { value: "" }, dp = ["value"], mp = { class: "ss-field" }, up = ["placeholder"], pp = { class: "mm-cd__row" }, vp = { class: "ss-field" }, kp = { class: "ss-field" }, gp = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, fp = ["aria-checked", "data-test", "onClick"], yp = { class: "ss-field" }, Ep = { class: "ss-muted" }, $p = { class: "ss-field" }, Np = { class: "ss-muted" }, Vp = {
  key: 0,
  class: "mm-cd__chips"
}, hp = ["title", "onClick"], bp = { class: "mm-cd__picker" }, _p = { class: "mm-cd__search" }, Bp = ["placeholder"], wp = { class: "mm-cd__groups" }, Sp = { class: "mm-cd__ghead" }, Dp = ["onClick"], Cp = ["data-test"], Tp = ["checked", "disabled", "onChange"], Ip = {
  key: 0,
  class: "mm-cd__none"
}, Mp = { class: "ss-muted" }, zp = {
  key: 2,
  class: "ss-note danger"
}, Ap = { class: "mm-cd__foot" }, jp = { class: "ss-muted" }, Lp = ["disabled"], Fp = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = ["offline", "tencent", "zoom"], o = _e.useNotificationStore(), c = e.ref([]), a = e.ref({ depts: [], people: [] }), d = e.ref(!1), i = e.ref(""), $ = e.ref(""), E = e.ref(!1), g = e.ref(""), w = e.ref(/* @__PURE__ */ new Set());
    function I() {
      const y = /* @__PURE__ */ new Date();
      return y.setMinutes(0, 0, 0), y.setHours(y.getHours() + 1), y.getTime();
    }
    const k = e.reactive({
      projectId: n.projectId || "",
      title: "",
      time: tn(I()),
      source: "offline",
      hostId: fe.value?.me?.person?.id || ""
    }), m = e.computed(() => Sl(a.value, g.value)), p = e.computed(() => {
      const y = new Set(w.value);
      return k.hostId && y.add(k.hostId), a.value.people.filter((N) => y.has(N.id));
    }), S = e.computed(() => p.value.length);
    function T(y) {
      if (y === k.hostId) return;
      const N = new Set(w.value);
      N.has(y) ? N.delete(y) : N.add(y), w.value = N;
    }
    function M(y) {
      const N = new Set(w.value), F = y.every((L) => N.has(L.id));
      for (const L of y)
        L.id !== k.hostId && (F ? N.delete(L.id) : N.add(L.id));
      w.value = N;
    }
    function z() {
      E.value || r("close");
    }
    const D = e.ref(!1);
    function O(y) {
      const N = D.value && y.target === y.currentTarget;
      D.value = !1, N && z();
    }
    function A(y) {
      y.key === "Escape" && !y.isComposing && y.keyCode !== 229 && z();
    }
    async function _() {
      if (E.value) return;
      $.value = "";
      const y = ln(k.time);
      if (!k.projectId) {
        $.value = t.t("请选择所属项目");
        return;
      }
      if (!k.title.trim()) {
        $.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(y)) {
        $.value = t.t("请填写会议时间");
        return;
      }
      if (!k.hostId) {
        $.value = t.t("请选择主持人");
        return;
      }
      const N = [.../* @__PURE__ */ new Set([k.hostId, ...w.value])];
      if (N.length < 2) {
        $.value = t.t("请至少再选一位参会人");
        return;
      }
      E.value = !0;
      try {
        const F = await se("meeting.create", {
          projectId: k.projectId,
          title: k.title.trim(),
          time: y,
          source: k.source,
          hostId: k.hostId,
          attendeeIds: N
        });
        o.success(t.t("会议已创建，下一步上传会议文件")), r("created", F.id);
      } catch (F) {
        $.value = ie.errorMessage(F);
      } finally {
        E.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", A);
      try {
        const [y, N] = await Promise.all([
          se("project.list", { status: "active" }),
          et()
        ]);
        c.value = (Array.isArray(y) ? y : []).filter((F) => !F.status || F.status === "active"), a.value = N, !k.projectId && c.value.length === 1 && (k.projectId = c.value[0].id);
      } catch (y) {
        i.value = ie.errorMessage(y);
      } finally {
        d.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", A)), (y, N) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": y.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onMousedown: N[5] || (N[5] = (F) => D.value = F.target === F.currentTarget),
        onMouseup: O
      }, [
        e.createElementVNode("section", lp, [
          e.createElementVNode("header", np, [
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(y.$t("创建会议")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-cd__x",
              title: y.$t("关闭"),
              onClick: z
            }, [...N[6] || (N[6] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, ap)
          ]),
          e.createElementVNode("div", op, [
            i.value ? (e.openBlock(), e.createElementBlock("p", sp, [
              N[7] || (N[7] = e.createElementVNode(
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
            ])) : d.value && !c.value.length ? (e.openBlock(), e.createElementBlock("p", rp, [
              N[8] || (N[8] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(y.$t("没有进行中的项目：先在「项目」里新建项目（结项中、已归档的项目不能新建会议）。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", ip, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(y.$t("所属项目")) + " ",
                  1
                  /* TEXT */
                ),
                N[9] || (N[9] = e.createElementVNode(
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
                  "onUpdate:modelValue": N[0] || (N[0] = (F) => k.projectId = F),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    cp,
                    e.toDisplayString(y.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (F) => (e.openBlock(), e.createElementBlock("option", {
                      key: F.id,
                      value: F.id
                    }, e.toDisplayString(F.name), 9, dp))),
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
            e.createElementVNode("label", mp, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(y.$t("会议主题")) + " ",
                  1
                  /* TEXT */
                ),
                N[10] || (N[10] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                ))
              ]),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": N[1] || (N[1] = (F) => k.title = F),
                type: "text",
                maxlength: "80",
                placeholder: y.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, up), [
                [e.vModelText, k.title]
              ])
            ]),
            e.createElementVNode("div", pp, [
              e.createElementVNode("label", vp, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(y.$t("会议时间")) + " ",
                    1
                    /* TEXT */
                  ),
                  N[11] || (N[11] = e.createElementVNode(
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
                    "onUpdate:modelValue": N[2] || (N[2] = (F) => k.time = F),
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
              e.createElementVNode("div", kp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(y.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", gp, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u, (F) => e.createElementVNode("button", {
                      key: F,
                      type: "button",
                      role: "radio",
                      "aria-checked": k.source === F,
                      class: e.normalizeClass({ on: k.source === F }),
                      "data-test": `mm-create-source-${F}`,
                      onClick: (L) => k.source = F
                    }, e.toDisplayString(e.unref(Rt)[F]), 11, fp)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", yp, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(y.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  Ep,
                  e.toDisplayString(y.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(yt, {
                modelValue: k.hostId,
                "onUpdate:modelValue": N[3] || (N[3] = (F) => k.hostId = F),
                people: a.value,
                "aria-label": y.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", $p, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(y.$t("参会人")) + " ",
                  1
                  /* TEXT */
                ),
                N[12] || (N[12] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "small",
                  Np,
                  e.toDisplayString(y.$t("已选 {n} 人（主持人自动参会）", { n: S.value })),
                  1
                  /* TEXT */
                )
              ]),
              p.value.length ? (e.openBlock(), e.createElementBlock("div", Vp, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(p.value, (F) => (e.openBlock(), e.createElementBlock("span", {
                    key: F.id,
                    class: "mm-cd__chip"
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(F.name) + " ",
                      1
                      /* TEXT */
                    ),
                    F.id !== k.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: y.$t("移除"),
                      onClick: (L) => T(F.id)
                    }, [...N[13] || (N[13] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, hp)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", bp, [
                e.createElementVNode("label", _p, [
                  N[14] || (N[14] = e.createElementVNode(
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
                    "onUpdate:modelValue": N[4] || (N[4] = (F) => g.value = F),
                    type: "search",
                    placeholder: y.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Bp), [
                    [e.vModelText, g.value]
                  ])
                ]),
                e.createElementVNode("div", wp, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(m.value, (F) => (e.openBlock(), e.createElementBlock("div", {
                      key: F.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", Sp, [
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(F.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(F.people.length),
                          1
                          /* TEXT */
                        ),
                        N[15] || (N[15] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          onClick: (L) => M(F.people)
                        }, e.toDisplayString(F.people.every((L) => w.value.has(L.id)) ? y.$t("取消全选") : y.$t("全选")), 9, Dp)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(F.people, (L) => (e.openBlock(), e.createElementBlock("label", {
                          key: L.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${L.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: w.value.has(L.id) || L.id === k.hostId,
                            disabled: L.id === k.hostId,
                            onChange: (Q) => T(L.id)
                          }, null, 40, Tp),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(be)(L.name).color })
                            },
                            e.toDisplayString(e.unref(be)(L.name).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(L.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(L.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, Cp))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  d.value && !m.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Ip,
                    e.toDisplayString(g.value.trim() ? y.$t("没有找到这个人") : y.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Mp, [
                N[16] || (N[16] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(y.$t("找不到人员请联系管理员同步通讯录")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            $.value ? (e.openBlock(), e.createElementBlock("p", zp, [
              N[17] || (N[17] = e.createElementVNode(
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
          ]),
          e.createElementVNode("footer", Ap, [
            e.createElementVNode(
              "span",
              jp,
              e.toDisplayString(y.$t("创建后在会议详情里上传录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            N[18] || (N[18] = e.createElementVNode(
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
              e.toDisplayString(y.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: E.value,
              "data-test": "mm-create-submit",
              onClick: _
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(E.value ? "ri-loader-4-line spin" : "ri-add-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(y.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, Lp)
          ])
        ])
      ], 40, tp)
    ]));
  }
}), Op = /* @__PURE__ */ ge(Fp, [["__scopeId", "data-v-7ba6d1f1"]]), Up = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, Pp = { class: "mm-meetings__head" }, Rp = { class: "mm-search" }, qp = ["placeholder"], Hp = {
  key: 0,
  class: "ss-note danger"
}, Kp = ["title", "aria-label"], Wp = {
  class: "mm-mlist",
  "data-test": "mm-meeting-list-pane"
}, Gp = { class: "mm-chips" }, xp = ["data-test", "onClick"], Yp = {
  key: 1,
  class: "mm-mlist__state"
}, Jp = {
  key: 2,
  class: "mm-mlist__empty"
}, Qp = {
  key: 0,
  class: "mm-mlist__group"
}, Xp = ["data-test", "onClick", "onKeydown"], Zp = { class: "mm-mcard__title" }, ev = { class: "mm-mcard__name" }, tv = ["title"], lv = ["disabled", "title", "aria-label", "data-test", "onClick"], nv = { class: "mm-mcard__meta" }, av = {
  key: 2,
  class: "mm-placeholder"
}, ov = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const r = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], u = n, o = _e.useNotificationStore(), c = e.ref("all"), a = e.ref(""), d = e.ref(!1), i = e.ref(""), $ = e.ref(""), E = e.ref(!1), g = e.ref(Ot.value), w = e.ref(null), I = e.ref(null), k = e.reactive({ all: [], todo: [], processing: [], final: [] }), m = e.ref(null), { paneStyle: p } = Dl(m), S = e.computed(() => ({ all: k.all.length, todo: k.todo.length, processing: k.processing.length, final: k.final.length })), T = e.computed(() => k[c.value]), M = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: T.value.filter((V) => V.needsMe) },
      { key: "other", title: t.t("其他"), items: T.value.filter((V) => !V.needsMe) }
    ]);
    let z = 0, D = "";
    async function O() {
      const V = ++z;
      d.value = !0;
      try {
        const W = a.value.trim(), ne = await Promise.all(r.map((ae) => se("meeting.list", { filter: ae.key, ...W ? { q: W } : {} })));
        if (V !== z) return;
        r.forEach((ae, te) => {
          k[ae.key] = Array.isArray(ne[te]) ? ne[te] : [];
        }), $.value = "";
        const oe = !k.all.some((ae) => ae.id === g.value) && !W && g.value !== D;
        if (!g.value || oe) {
          const ae = k.all.find((te) => te.needsMe) || k.all[0];
          ae ? _(ae.id) : g.value = "";
        }
      } catch (W) {
        V === z && ($.value = ie.errorMessage(W));
      } finally {
        V === z && (d.value = !1);
      }
    }
    async function A() {
      await Promise.all([O(), I.value?.refresh?.()]);
    }
    function _(V) {
      V !== g.value && (w.value = null), g.value = V, Ot.value = V;
    }
    e.watch(g, (V) => {
      V || u("role", "");
    });
    const y = e.ref(!1), N = e.ref(!1), F = e.computed(() => y.value && !N.value);
    e.watch(g, () => {
      y.value = !1, N.value = !1;
    }, { flush: "sync" });
    function L(V) {
      E.value = !1, c.value = "all", a.value = "", _(V), O();
    }
    async function Q(V) {
      if (i.value) return;
      const W = V.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: V.title, n: V.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: V.title });
      if (await We(W, { danger: !0, okText: t.t("删除") })) {
        i.value = V.id;
        try {
          await se("meeting.delete", { id: V.id }), g.value === V.id && (g.value = "", Ot.value = ""), D === V.id && (D = ""), o.success(t.t("已删除会议")), await Promise.all([O(), Ce().catch(() => {
          })]);
        } catch (ne) {
          const oe = ie.errorMessage(ne);
          $.value = oe, o.error(oe);
        } finally {
          i.value = "";
        }
      }
    }
    function J() {
      const V = Re.value;
      V.tab !== "meetings" || !V.link || V.link.kind !== "meeting" && V.link.kind !== "meeting_plan" || (k.all.some((W) => W.id === V.link.id) || (c.value = "all", a.value = ""), D = V.link.id, _(V.link.id), w.value = { tab: V.link.kind === "meeting_plan" ? "plan" : void 0, anchor: V.link.anchor, seq: V.seq });
    }
    e.watch(() => Re.value.seq, J);
    let U = null;
    return e.watch(a, () => {
      U && clearTimeout(U), U = setTimeout(() => {
        U = null, O();
      }, 250);
    }), e.onMounted(() => {
      J(), ol.value && (ol.value = !1, E.value = !0), O();
    }), e.onBeforeUnmount(() => {
      U && clearTimeout(U);
    }), s({ refresh: A }), (V, W) => (e.openBlock(), e.createElementBlock("div", Up, [
      e.createElementVNode("header", Pp, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(V.$t("会议")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(V.$t("上传会议文件后自动转写、识别发言人、整理纪要")),
          1
          /* TEXT */
        ),
        W[10] || (W[10] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Rp, [
          W[8] || (W[8] = e.createElementVNode(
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
            "onUpdate:modelValue": W[0] || (W[0] = (ne) => a.value = ne),
            type: "search",
            placeholder: V.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, qp), [
            [e.vModelText, a.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: W[1] || (W[1] = (ne) => E.value = !0)
        }, [
          W[9] || (W[9] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(V.$t("创建会议")),
            1
            /* TEXT */
          )
        ])
      ]),
      $.value ? (e.openBlock(), e.createElementBlock("p", Hp, [
        W[11] || (W[11] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString($.value),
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
          e.toDisplayString(V.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode(
        "div",
        {
          ref_key: "gridEl",
          ref: m,
          class: e.normalizeClass(["mm-meetings__grid", { "mm-meetings__grid--wide": F.value }]),
          style: e.normalizeStyle(e.unref(p))
        },
        [
          e.createCommentVNode(" 正在改执行方案时会议列表收成一条窄栏（给「左对话、右清单」腾宽度），点一下展开 "),
          F.value ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "mm-mrail",
            title: V.$t("展开会议列表"),
            "aria-label": V.$t("展开会议列表"),
            "data-test": "mm-meeting-list-expand",
            onClick: W[2] || (W[2] = (ne) => N.value = !0)
          }, [
            W[12] || (W[12] = e.createElementVNode(
              "i",
              {
                class: "ri-side-bar-line",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(V.$t("会议列表")),
              1
              /* TEXT */
            )
          ], 8, Kp)) : e.createCommentVNode("v-if", !0),
          e.withDirectives(e.createElementVNode(
            "aside",
            Wp,
            [
              y.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "mm-mlist__fold",
                "data-test": "mm-meeting-list-fold",
                onClick: W[3] || (W[3] = (ne) => N.value = !1)
              }, [
                W[13] || (W[13] = e.createElementVNode(
                  "i",
                  {
                    class: "ri-side-bar-line",
                    "aria-hidden": "true"
                  },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(V.$t("收起会议列表")),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Gp, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(r, (ne) => e.createElementVNode("button", {
                    key: ne.key,
                    type: "button",
                    class: e.normalizeClass(["mm-chip", { on: c.value === ne.key }]),
                    "data-test": `mm-meeting-filter-${ne.key}`,
                    onClick: (oe) => c.value = ne.key
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(ne.title) + " ",
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(S.value[ne.key]),
                      1
                      /* TEXT */
                    )
                  ], 10, xp)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ]),
              d.value && !k.all.length ? (e.openBlock(), e.createElementBlock("p", Yp, [
                W[14] || (W[14] = e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(V.$t("正在加载会议…")),
                  1
                  /* TEXT */
                )
              ])) : T.value.length ? (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                e.renderList(M.value, (ne) => (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  {
                    key: ne.key
                  },
                  [
                    ne.items.length ? (e.openBlock(), e.createElementBlock("div", Qp, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(ne.title),
                        1
                        /* TEXT */
                      ),
                      W[15] || (W[15] = e.createElementVNode(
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
                      e.renderList(ne.items, (oe) => (e.openBlock(), e.createElementBlock("div", {
                        key: oe.id,
                        role: "button",
                        tabindex: "0",
                        class: e.normalizeClass(["mm-mcard", { on: oe.id === g.value }]),
                        "data-test": `mm-meeting-${oe.id}`,
                        onClick: (ae) => _(oe.id),
                        onKeydown: [
                          e.withKeys(e.withModifiers((ae) => _(oe.id), ["self"]), ["enter"]),
                          e.withKeys(e.withModifiers((ae) => _(oe.id), ["self", "prevent"]), ["space"])
                        ]
                      }, [
                        e.createElementVNode("span", Zp, [
                          e.createElementVNode(
                            "span",
                            ev,
                            e.toDisplayString(oe.title),
                            1
                            /* TEXT */
                          ),
                          oe.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                            key: 0,
                            class: "mm-mcard__dot",
                            title: V.$t("需要我处理")
                          }, null, 8, tv)) : e.createCommentVNode("v-if", !0),
                          oe.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "mm-mcard__del",
                            disabled: i.value === oe.id,
                            title: V.$t("删除会议"),
                            "aria-label": V.$t("删除会议"),
                            "data-test": `mm-meeting-delete-${oe.id}`,
                            onClick: e.withModifiers((ae) => Q(oe), ["stop"])
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(i.value === oe.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                                "aria-hidden": "true"
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, lv)) : e.createCommentVNode("v-if", !0)
                        ]),
                        e.createElementVNode("span", nv, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(oe.projectName) + " · " + e.toDisplayString(e.unref(_t)(oe.time)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["mm-tag", e.unref(Dt)[oe.status]])
                            },
                            e.toDisplayString(oe.confirmText || e.unref(jt)[oe.status]),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ], 42, Xp))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                ))),
                128
                /* KEYED_FRAGMENT */
              )) : (e.openBlock(), e.createElementBlock("div", Jp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(a.value.trim() ? V.$t("没有找到匹配的会议") : c.value === "all" ? V.$t("还没有参加过会议") : V.$t("这个筛选下没有会议")),
                  1
                  /* TEXT */
                ),
                c.value === "all" && !a.value.trim() ? (e.openBlock(), e.createElementBlock(
                  "button",
                  {
                    key: 0,
                    type: "button",
                    class: "ss-link",
                    onClick: W[4] || (W[4] = (ne) => E.value = !0)
                  },
                  e.toDisplayString(V.$t("新建会议")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]))
            ],
            512
            /* NEED_PATCH */
          ), [
            [e.vShow, !F.value]
          ]),
          g.value ? (e.openBlock(), e.createBlock(ep, {
            key: g.value,
            ref_key: "detailRef",
            ref: I,
            class: "mm-meetings__detail",
            "meeting-id": g.value,
            focus: w.value,
            onWide: W[5] || (W[5] = (ne) => y.value = ne),
            onChanged: O,
            onRole: W[6] || (W[6] = (ne) => u("role", ne))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", av, [
            W[16] || (W[16] = e.createElementVNode(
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
              e.toDisplayString(k.all.length ? V.$t("选择左侧的会议查看详情") : V.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
              1
              /* TEXT */
            )
          ]))
        ],
        6
        /* CLASS, STYLE */
      ),
      E.value ? (e.openBlock(), e.createBlock(Op, {
        key: 1,
        onClose: W[7] || (W[7] = (ne) => E.value = !1),
        onCreated: L
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), sv = /* @__PURE__ */ ge(ov, [["__scopeId", "data-v-a41ffe33"]]), rv = ["title"], iv = { class: "mm-pc__name" }, cv = { class: "mm-pc__dept" }, dv = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(l) {
    const s = l, n = e.computed(() => be(s.name));
    return (r, u) => (e.openBlock(), e.createElementBlock("span", {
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
        iv,
        e.toDisplayString(l.name || "—"),
        1
        /* TEXT */
      ),
      l.dept ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          u[0] || (u[0] = e.createElementVNode(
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
            cv,
            e.toDisplayString(l.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, rv));
  }
}), dt = /* @__PURE__ */ ge(dv, [["__scopeId", "data-v-4f4c03f2"]]), mv = {
  class: "mm-tt__head",
  "data-test": "mm-tt-head"
}, uv = { key: 0 }, pv = {
  key: 0,
  class: "mm-tt__empty"
}, vv = { class: "mm-tt__title" }, kv = { key: 0 }, gv = { class: "mm-tt__prog" }, fv = {
  key: 0,
  class: "mm-tt__ops"
}, yv = ["data-test", "onClick"], Ev = /* @__PURE__ */ e.defineComponent({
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
    const n = l, r = s, u = e.computed(() => Wr(n.tasks));
    return (o, c) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        class: e.normalizeClass(["mm-tt", { ops: l.actions }])
      },
      [
        e.createCommentVNode(" 表头：各列可由调用方放筛选（任务页：任务名称 / 部门负责人 / 截止 / 状态） "),
        e.createElementVNode("div", mv, [
          e.createElementVNode("span", null, [
            e.renderSlot(o.$slots, "head-title", {}, () => [
              e.createTextVNode(
                e.toDisplayString(o.$t("任务")),
                1
                /* TEXT */
              )
            ], !0)
          ]),
          e.createElementVNode("span", null, [
            e.renderSlot(o.$slots, "head-assignee", {}, () => [
              e.createTextVNode(
                e.toDisplayString(o.$t("部门负责人")),
                1
                /* TEXT */
              )
            ], !0)
          ]),
          e.createElementVNode("span", null, [
            e.renderSlot(o.$slots, "head-due", {}, () => [
              e.createTextVNode(
                e.toDisplayString(o.$t("截止")),
                1
                /* TEXT */
              )
            ], !0)
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(o.$t("进度")),
            1
            /* TEXT */
          ),
          e.createElementVNode("span", null, [
            e.renderSlot(o.$slots, "head-status", {}, () => [
              e.createTextVNode(
                e.toDisplayString(o.$t("状态")),
                1
                /* TEXT */
              )
            ], !0)
          ]),
          l.actions ? (e.openBlock(), e.createElementBlock(
            "span",
            uv,
            e.toDisplayString(o.$t("操作")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        u.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "p",
          pv,
          e.toDisplayString(l.emptyText || o.$t("没有任务")),
          1
          /* TEXT */
        )),
        e.createCommentVNode(" 有操作列时整行不能再是 <button>（按钮里不能套按钮）：点行照样打开，键盘走「查看详情」 "),
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(u.value, (a) => (e.openBlock(), e.createBlock(e.resolveDynamicComponent(l.actions ? "div" : "button"), {
            key: a.id,
            type: l.actions ? void 0 : "button",
            class: e.normalizeClass(["mm-tt__row", { on: a.id === l.selectedId, ended: a.status === "done" || a.status === "cancelled" }]),
            "data-test": `mm-task-row-${a.id}`,
            onClick: (d) => r("select", a)
          }, {
            default: e.withCtx(() => [
              e.createElementVNode("span", vv, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(a.title),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(l.showProject ? `${a.projectName} · ${a.meetingTitle}` : a.meetingTitle),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("span", null, [
                e.createVNode(dt, {
                  name: a.assigneeName,
                  dept: a.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tt__due", { bad: a.overdue }])
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(e.unref(xt)(a.due)) + " ",
                    1
                    /* TEXT */
                  ),
                  a.overdue && a.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    "small",
                    kv,
                    e.toDisplayString(o.$t("逾期 {n} 天", { n: a.overdueDays })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              ),
              e.createElementVNode("span", gv, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: a.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Ge)(a.percent)}%` })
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
                  e.toDisplayString(e.unref(Ge)(a.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("span", null, [
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["mm-tag", e.unref(Cl)(a)])
                  },
                  e.toDisplayString(e.unref(Tt)(a)),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              l.actions ? (e.openBlock(), e.createElementBlock("span", fv, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  "data-test": `mm-task-view-${a.id}`,
                  onClick: e.withModifiers((d) => r("view", a), ["stop"])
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
                    e.toDisplayString(o.$t("查看详情")),
                    1
                    /* TEXT */
                  )
                ], 8, yv)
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
}), $v = /* @__PURE__ */ ge(Ev, [["__scopeId", "data-v-6cb6c005"]]), Nv = ["disabled", "aria-expanded", "aria-label", "title", "data-test"], Vv = { class: "mm-fm__k" }, hv = { class: "mm-fm__v" }, bv = { class: "mm-fm__k" }, _v = ["data-test"], Bv = ["aria-label", "dir", "data-test"], wv = {
  key: 0,
  class: "mm-fm-pop__search"
}, Sv = ["placeholder", "aria-label", "data-test"], Dv = ["aria-label"], Cv = { key: 0 }, Tv = ["aria-selected", "data-test"], Iv = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Mv = ["aria-selected", "title", "data-test", "onClick"], zv = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Av = {
  key: 1,
  class: "mm-fm-pop__none"
}, jv = 8, Nt = 6, nt = 8, Lv = /* @__PURE__ */ e.defineComponent({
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
    const r = l, u = n, o = e.ref(!1), c = e.ref(""), a = e.ref(null), d = e.ref(null), i = e.ref(null), $ = e.ref("ltr"), E = e.computed(() => r.options ? r.options.find((N) => N.id === r.modelValue) : void 0), g = e.computed(() => r.active !== void 0 ? r.active : !!r.modelValue), w = e.computed(() => r.options ? r.modelValue ? E.value?.label ?? r.modelValue : r.allText || t.t("全部") : r.value || r.allText || t.t("全部")), I = e.computed(() => g.value ? t.t("{label}：{value}", { label: r.label, value: w.value }) : r.label), k = e.computed(() => {
      const N = r.options ?? [], F = c.value.trim();
      return F ? N.filter((L) => Tl(L.label, F)) : N;
    }), m = e.computed(() => i.value ? { top: `${i.value.top}px`, left: `${i.value.left}px`, maxHeight: `${i.value.maxH}px` } : { visibility: "hidden", top: "0px", left: "0px" });
    function p() {
      const N = a.value, F = d.value;
      if (!N || !F) return;
      const L = N.getBoundingClientRect(), Q = window.innerWidth, J = window.innerHeight, U = F.offsetWidth, V = F.scrollHeight;
      let ne = $.value === "rtl" ? L.right - U : L.left;
      ne = Math.min(Math.max(nt, ne), Math.max(nt, Q - U - nt));
      const oe = J - L.bottom - Nt - nt, ae = L.top - Nt - nt, te = V > oe && ae > oe, de = Math.max(120, te ? ae : oe), x = te ? Math.max(nt, L.top - Nt - Math.min(V, de)) : L.bottom + Nt;
      i.value = { top: Math.round(x), left: Math.round(ne), maxH: Math.floor(de) };
    }
    function S() {
      const N = d.value;
      if (!N) return;
      N.querySelector('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: !0 });
    }
    async function T() {
      o.value || r.disabled || ($.value = a.value?.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(a.value ?? document.body).direction === "rtl" ? "rtl" : "ltr", c.value = "", i.value = null, o.value = !0, u("open"), await e.nextTick(), p(), await e.nextTick(), S(), document.addEventListener("mousedown", D, !0), document.addEventListener("keydown", O, !0), window.addEventListener("resize", p), window.addEventListener("scroll", A, !0));
    }
    function M(N = !0) {
      o.value && (o.value = !1, i.value = null, document.removeEventListener("mousedown", D, !0), document.removeEventListener("keydown", O, !0), window.removeEventListener("resize", p), window.removeEventListener("scroll", A, !0), u("close"), N && a.value?.focus({ preventScroll: !0 }));
    }
    function z() {
      o.value ? M() : T();
    }
    function D(N) {
      const F = N.target;
      F && (d.value?.contains(F) || a.value?.contains(F)) || M(!1);
    }
    function O(N) {
      N.key !== "Escape" || !o.value || (N.preventDefault(), N.stopPropagation(), M());
    }
    function A(N) {
      const F = N.target;
      F && d.value?.contains(F) || p();
    }
    function _(N) {
      u("update:modelValue", N), M();
    }
    function y(N) {
      if (N.key === "Escape") {
        N.preventDefault(), N.stopPropagation(), M();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(N.key)) return;
      const F = [...d.value?.querySelectorAll('[role="option"]') ?? []];
      if (!F.length || N.target?.tagName === "INPUT" && (N.key === "Home" || N.key === "End")) return;
      N.preventDefault();
      const Q = F.indexOf(document.activeElement), J = N.key === "Home" ? 0 : N.key === "End" ? F.length - 1 : N.key === "ArrowDown" ? Q < 0 ? 0 : Math.min(F.length - 1, Q + 1) : Q <= 0 ? 0 : Q - 1;
      F[J]?.focus();
    }
    return e.watch([k, () => r.value], () => {
      o.value && e.nextTick(p);
    }), e.watch(() => r.disabled, (N) => {
      N && M(!1);
    }), e.onBeforeUnmount(() => M(!1)), s({ close: M, show: T }), (N, F) => (e.openBlock(), e.createElementBlock(
      "span",
      {
        class: e.normalizeClass(["mm-fm", [l.variant, { on: g.value, open: o.value }]])
      },
      [
        e.createElementVNode("button", {
          ref_key: "btnEl",
          ref: a,
          type: "button",
          class: "mm-fm__trigger",
          disabled: l.disabled,
          "aria-haspopup": "dialog",
          "aria-expanded": o.value,
          "aria-label": I.value,
          title: l.hint ? g.value ? `${l.hint}
${I.value}` : l.hint : I.value,
          "data-test": l.dataTest,
          onClick: z
        }, [
          l.variant === "chip" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode(
                "span",
                Vv,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                hv,
                e.toDisplayString(w.value),
                1
                /* TEXT */
              ),
              F[2] || (F[2] = e.createElementVNode(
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
                bv,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              g.value ? (e.openBlock(), e.createElementBlock("span", {
                key: 0,
                class: "mm-fm__badge",
                "data-test": `${l.dataTest}-value`
              }, e.toDisplayString(w.value), 9, _v)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(g.value ? "ri-filter-3-fill" : "ri-filter-3-line"),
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
        ], 8, Nv),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            ref_key: "popEl",
            ref: d,
            class: "mm-fm-pop",
            role: "dialog",
            "aria-label": l.label,
            style: e.normalizeStyle(m.value),
            dir: $.value,
            "data-test": `${l.dataTest}-pop`,
            onKeydown: y
          }, [
            l.options ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                l.options.length > jv ? (e.openBlock(), e.createElementBlock("label", wv, [
                  F[3] || (F[3] = e.createElementVNode(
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
                    "onUpdate:modelValue": F[0] || (F[0] = (L) => c.value = L),
                    type: "search",
                    placeholder: N.$t("搜索"),
                    "aria-label": N.$t("搜索"),
                    "data-test": `${l.dataTest}-search`
                  }, null, 8, Sv), [
                    [e.vModelText, c.value]
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  class: "mm-fm-pop__list",
                  role: "listbox",
                  "aria-label": l.label
                }, [
                  c.value.trim() ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("li", Cv, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "option",
                      class: e.normalizeClass(["mm-fm-pop__opt", { on: !l.modelValue }]),
                      "aria-selected": !l.modelValue,
                      "data-test": `${l.dataTest}-opt-all`,
                      onClick: F[1] || (F[1] = (L) => _(""))
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.allText || N.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      l.modelValue ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", Iv))
                    ], 10, Tv)
                  ])),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(k.value, (L) => (e.openBlock(), e.createElementBlock("li", {
                      key: L.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        class: e.normalizeClass(["mm-fm-pop__opt", { on: l.modelValue === L.id }]),
                        "aria-selected": l.modelValue === L.id,
                        title: L.label,
                        "data-test": `${l.dataTest}-opt-${L.id}`,
                        onClick: (Q) => _(L.id)
                      }, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(L.label),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(L.count),
                          1
                          /* TEXT */
                        ),
                        l.modelValue === L.id ? (e.openBlock(), e.createElementBlock("i", zv)) : e.createCommentVNode("v-if", !0)
                      ], 10, Mv)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, Dv),
                c.value.trim() && !k.value.length ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Av,
                  e.toDisplayString(N.$t("没有匹配的选项")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.renderSlot(N.$slots, "default", {
              key: 1,
              close: M
            }, void 0, !0)
          ], 44, Bv)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), Qe = /* @__PURE__ */ ge(Lv, [["__scopeId", "data-v-76f85d7e"]]), Fv = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, Ov = {
  key: 0,
  class: "ss-note danger"
}, Uv = { class: "mm-ob__title" }, Pv = { class: "ss-chip" }, Rv = { class: "mm-ob__sides" }, qv = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, Hv = {
  key: 0,
  class: "strong"
}, Kv = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, Wv = {
  key: 0,
  class: "strong"
}, Gv = {
  key: 1,
  class: "muted"
}, xv = { key: 2 }, Yv = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, Jv = { class: "sub" }, Qv = { class: "mm-ob__btns" }, Xv = ["disabled"], Zv = ["disabled"], ek = ["disabled"], tk = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, lk = { class: "sub" }, nk = { class: "mm-ob__btns" }, ak = ["disabled"], ok = ["disabled"], sk = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, rk = { class: "sub" }, ik = { class: "mm-ob__btns" }, ck = ["disabled"], dk = ["disabled"], mk = ["disabled"], uk = {
  key: 3,
  class: "ss-note info"
}, pk = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, vk = { class: "ss-muted" }, kk = { class: "ss-field" }, gk = { class: "ss-field" }, fk = { class: "ss-field" }, yk = { class: "ss-field" }, Ek = ["placeholder"], $k = { class: "ss-actions" }, Nk = ["disabled"], Vk = {
  key: 2,
  class: "ss-empty"
}, hk = {
  key: 3,
  class: "mm-ob__hist"
}, bk = { class: "ss-chip" }, _k = { class: "mm-ob__log" }, Bk = {
  key: 0,
  class: "ss-muted"
}, wk = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, Sk = /* @__PURE__ */ e.defineComponent({
  __name: "ObjectionPanel",
  props: {
    task: {},
    can: {},
    names: {}
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, o = Ae.useDialog(), c = _e.useNotificationStore(), a = e.ref(!1), d = e.ref(""), i = e.ref(""), $ = e.ref(""), E = e.reactive({ title: "", standard: "", due: "" }), g = e.computed(() => lt(n.task) ? n.task.objection : null), w = e.computed(() => Kt(n.names, g.value?.raisedBy, n.task.assigneeName)), I = e.computed(() => {
      const A = g.value?.review;
      return A ? A.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), k = e.computed(() => !!(n.can.review || n.can.reply || n.can.escalate || n.can.arbitrate)), m = e.computed(() => {
      const A = g.value?.stage;
      return A === "review" ? t.t("等待任务负责人 {name} 复核", { name: n.task.ownerName }) : A === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: w.value }) : A === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), p = e.computed(() => [...n.task.objectionHistory ?? []].sort((A, _) => (_.resolvedAt || _.raisedAt) - (A.resolvedAt || A.raisedAt))), S = e.computed(() => Qr(n.task.events));
    e.watch([() => n.task.id, () => g.value?.stage], () => {
      i.value = "", d.value = "";
    });
    function T(A) {
      Object.assign(E, ei(n.task)), $.value = "", i.value = A;
    }
    async function M(A, _, y) {
      a.value = !0, d.value = "";
      try {
        return await se(A, _), c.success(y), i.value = "", r("changed"), !0;
      } catch (N) {
        return d.value = ie.errorMessage(N), !1;
      } finally {
        a.value = !1;
      }
    }
    async function z() {
      const A = n.task.id, _ = $.value.trim(), y = Zr(E, n.task);
      switch (i.value) {
        case "review_adopt":
          await M("task.objection.review", { id: A, decision: "adopt", note: _, changes: y }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await M("task.objection.review", { id: A, decision: "reject", note: _ }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await M("task.objection.arbitrate", { id: A, decision: "keep", note: _ }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await M("task.objection.arbitrate", { id: A, decision: "adjust", note: _, changes: y }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function D(A) {
      await o.confirm(A === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await M("task.objection.reply", { id: n.task.id, decision: A }, A === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function O(A) {
      const _ = await o.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (_ === null) return;
      const y = _.trim() || t.t("删除该任务");
      A === "review" ? await M("task.objection.review", { id: n.task.id, decision: "adopt", note: y, changes: { cancel: !0 } }, t.t("任务已删除")) : await M("task.objection.arbitrate", { id: n.task.id, decision: "adjust", note: y, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (A, _) => (e.openBlock(), e.createElementBlock("div", Fv, [
      d.value ? (e.openBlock(), e.createElementBlock("p", Ov, [
        _[13] || (_[13] = e.createElementVNode(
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
      g.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", Uv, [
            e.createTextVNode(
              e.toDisplayString(A.$t("当前分歧：{t}", { t: e.unref(qt)[g.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Pv,
              e.toDisplayString(g.value.kind === "change" ? A.$t("执行中申请变更") : A.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Rv, [
            e.createElementVNode("article", qv, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(be)(w.value).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(be)(w.value).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(w.value),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(A.$t("部门负责人")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(g.value.reason),
                1
                /* TEXT */
              ),
              g.value.suggestion || g.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", Hv, [
                e.createTextVNode(
                  e.toDisplayString(g.value.suggestion),
                  1
                  /* TEXT */
                ),
                g.value.suggestedDue ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(g.value.suggestion ? A.$t("，") : "") + e.toDisplayString(A.$t("建议截止调整为 {d}", { d: e.unref(xt)(g.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(st)(g.value.raisedAt)),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("article", Kv, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(be)(l.task.ownerName).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(be)(l.task.ownerName).text),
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
                  e.toDisplayString(I.value),
                  1
                  /* TEXT */
                )
              ]),
              g.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                Wv,
                e.toDisplayString(g.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                Gv,
                e.toDisplayString(A.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              g.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                xv,
                e.toDisplayString(e.unref(st)(g.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          l.can.review ? (e.openBlock(), e.createElementBlock("section", Yv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(A.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Jv,
              e.toDisplayString(A.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Qv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-reject",
                onClick: _[0] || (_[0] = (y) => T("review_reject"))
              }, e.toDisplayString(A.$t("驳回并说明")), 9, Xv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adopt",
                onClick: _[1] || (_[1] = (y) => T("review_adopt"))
              }, e.toDisplayString(A.$t("采纳并调整")), 9, Zv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-review",
              onClick: _[2] || (_[2] = (y) => O("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(A.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              _[14] || (_[14] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, ek)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          l.can.reply || l.can.escalate ? (e.openBlock(), e.createElementBlock("section", tk, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(A.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              lk,
              e.toDisplayString(A.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", nk, [
              l.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-accept-reject",
                onClick: _[3] || (_[3] = (y) => D("accept"))
              }, e.toDisplayString(A.$t("接受驳回")), 9, ak)) : e.createCommentVNode("v-if", !0),
              l.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-escalate",
                onClick: _[4] || (_[4] = (y) => D("escalate"))
              }, e.toDisplayString(A.$t("提交裁决")), 9, ok)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          l.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", sk, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(A.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              rk,
              e.toDisplayString(A.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", ik, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-keep",
                onClick: _[5] || (_[5] = (y) => T("arb_keep"))
              }, e.toDisplayString(A.$t("维持原方案")), 9, ck),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adjust",
                onClick: _[6] || (_[6] = (y) => T("arb_adjust"))
              }, e.toDisplayString(A.$t("按异议调整")), 9, dk)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: _[7] || (_[7] = (y) => O("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(A.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              _[15] || (_[15] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, mk)
          ])) : e.createCommentVNode("v-if", !0),
          k.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", uk, [
            _[16] || (_[16] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(m.value),
              1
              /* TEXT */
            )
          ])),
          e.createCommentVNode(" 复核 / 裁决的说明与调整内容 "),
          i.value ? (e.openBlock(), e.createElementBlock("section", pk, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(u[i.value]),
              1
              /* TEXT */
            ),
            i.value === "review_adopt" || i.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  vk,
                  e.toDisplayString(A.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", kk, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(A.$t("任务标题")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": _[8] || (_[8] = (y) => E.title = y),
                      type: "text",
                      "data-test": "mm-ob-title"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, E.title]
                  ])
                ]),
                e.createElementVNode("label", gk, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(A.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": _[9] || (_[9] = (y) => E.standard = y),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, E.standard]
                  ])
                ]),
                e.createElementVNode("label", fk, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(A.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": _[10] || (_[10] = (y) => E.due = y),
                      type: "date",
                      "data-test": "mm-ob-due"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, E.due]
                  ])
                ])
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", yk, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(i.value === "review_reject" ? A.$t("驳回理由") : A.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": _[11] || (_[11] = (y) => $.value = y),
                rows: "3",
                placeholder: i.value === "review_reject" ? A.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, Ek), [
                [e.vModelText, $.value]
              ])
            ]),
            e.createElementVNode("div", $k, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: a.value || i.value === "review_reject" && !$.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: z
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
                  e.toDisplayString(A.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, Nk),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: _[12] || (_[12] = (y) => i.value = "")
                },
                e.toDisplayString(A.$t("取消")),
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
        Vk,
        e.toDisplayString(A.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      p.value.length ? (e.openBlock(), e.createElementBlock("section", hk, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(A.$t("以往的异议")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(p.value, (y) => (e.openBlock(), e.createElementBlock("li", {
              key: y.id
            }, [
              e.createElementVNode(
                "span",
                bk,
                e.toDisplayString(y.kind === "change" ? A.$t("变更申请") : A.$t("异议")) + " · " + e.toDisplayString(e.unref(qt)[y.target]),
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
                e.toDisplayString(e.unref(Xr)(y.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(st)(y.resolvedAt || y.raisedAt)),
                1
                /* TEXT */
              )
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", _k, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(A.$t("变更记录")),
          1
          /* TEXT */
        ),
        S.value.length ? (e.openBlock(), e.createElementBlock("ol", wk, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(S.value, (y, N) => (e.openBlock(), e.createElementBlock("li", { key: N }, [
              _[17] || (_[17] = e.createElementVNode(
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
                    e.toDisplayString(e.unref(Kt)(l.names, y.by, y.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Jr)(y)),
                    1
                    /* TEXT */
                  ),
                  y.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(A.$t("：")) + e.toDisplayString(y.note),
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
                  e.toDisplayString(e.unref(st)(y.at)),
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
          Bk,
          e.toDisplayString(A.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Dk = /* @__PURE__ */ ge(Sk, [["__scopeId", "data-v-9d1f9a86"]]), Ck = ["aria-label"], Tk = ["aria-label"], Ik = {
  key: 0,
  class: "mm-td__loading"
}, Mk = {
  key: 1,
  class: "ss-note danger"
}, zk = { class: "mm-td__head" }, Ak = { class: "mm-td__meta" }, jk = {
  class: "mm-td__tabs",
  role: "tablist"
}, Lk = ["aria-selected", "data-test", "onClick"], Fk = ["aria-label"], Ok = { class: "mm-td__body" }, Uk = {
  key: 0,
  class: "mm-td__dl"
}, Pk = { class: "pre" }, Rk = { class: "pre" }, qk = { class: "mm-td__prog" }, Hk = { class: "mm-td__log" }, Kk = {
  key: 0,
  class: "ss-empty"
}, Wk = {
  key: 1,
  class: "mm-tl"
}, Gk = {
  key: 0,
  class: "mm-tl__note"
}, xk = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, Yk = { class: "mm-td__range" }, Jk = { class: "mm-td__status" }, Qk = { class: "mm-tag brand" }, Xk = { class: "ss-field" }, Zk = ["placeholder"], eg = { class: "ss-actions" }, tg = ["disabled"], lg = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, ng = { class: "ss-muted" }, ag = { class: "ss-field" }, og = ["placeholder"], sg = { class: "ss-actions" }, rg = ["disabled"], ig = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, cg = { class: "ss-muted" }, dg = ["aria-label"], mg = ["value"], ug = { class: "ss-field" }, pg = ["placeholder"], vg = { class: "ss-field" }, kg = ["placeholder"], gg = {
  key: 0,
  class: "ss-field"
}, fg = ["min"], yg = { class: "ss-actions" }, Eg = ["disabled"], $g = {
  key: 0,
  class: "mm-td__foot"
}, Ng = ["disabled"], Vg = ["disabled"], hg = ["disabled"], bg = ["disabled"], _g = ["disabled"], Bg = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailPanel",
  props: {
    taskId: {},
    refreshSeq: { default: 0 },
    inDialog: { type: Boolean, default: !1 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], o = _e.useNotificationStore(), c = e.ref(null), a = e.ref(!1), d = e.ref(!1), i = e.ref(""), $ = e.ref("detail"), E = e.ref(""), g = e.reactive({ percent: 0, note: "" }), w = e.ref(""), I = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), k = e.computed(() => c.value?.task ?? null), m = e.computed(() => c.value?.can ?? {}), p = e.computed(() => !!k.value && lt(k.value)), S = e.computed(() => !!(m.value.accept || m.value.object || m.value.progress || m.value.complete || m.value.change)), T = e.computed(() => [...k.value?.progressLog ?? []].sort((U, V) => V.at - U.at)), M = e.computed(() => m.value.object ? t.t("提出异议") : t.t("申请变更")), z = (U) => U === "done" ? "ok" : U === "in_progress" ? "brand" : U === "to_accept" ? "warn" : "";
    let D = 0, O = !1;
    e.onBeforeUnmount(() => {
      O = !0;
    });
    async function A(U) {
      const V = n.taskId;
      if (!V) return;
      const W = ++D;
      a.value = !0, i.value = "";
      try {
        const ne = await se("task.get", { id: V });
        if (O || W !== D || V !== n.taskId) return;
        c.value = ne, r("role", li(ne.task, fe.value?.me.person?.id, ne.project?.ownerId, ne.can)), U && ($.value = ti(ne.task, ne.can), E.value = "");
      } catch (ne) {
        if (O || W !== D) return;
        i.value = ie.errorMessage(ne), U && (c.value = null);
      } finally {
        !O && W === D && (a.value = !1);
      }
    }
    e.watch(() => n.taskId, () => {
      c.value = null, E.value = "", i.value = "", A(!0);
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      A(!1);
    });
    function _(U) {
      const V = k.value;
      V && (U === "progress" && Object.assign(g, { percent: Ge(V.percent), note: "" }), U === "complete" && (w.value = ""), U === "raise" && Object.assign(I, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), E.value = U);
    }
    async function y(U, V, W) {
      if (d.value) return;
      const ne = n.taskId;
      d.value = !0, i.value = "";
      try {
        if (await se(U, V), O) return;
        o.success(W), E.value = "", n.taskId === ne ? await N() : r("changed");
      } catch (oe) {
        !O && n.taskId === ne && (i.value = ie.errorMessage(oe));
      } finally {
        O || (d.value = !1);
      }
    }
    async function N() {
      await A(!1), r("changed");
    }
    function F() {
      return y("task.accept", { id: n.taskId }, t.t("已接收任务"));
    }
    function L() {
      const U = Math.max(0, Math.min(100, Math.round(Number(g.percent) || 0)));
      return y("task.progress", { id: n.taskId, percent: U, note: g.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function Q() {
      return y("task.complete", { id: n.taskId, note: w.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function J() {
      const U = {
        id: n.taskId,
        target: I.target,
        reason: I.reason.trim(),
        suggestion: I.suggestion.trim()
      };
      return I.target === "time" && I.suggestedDue && (U.suggestedDue = I.suggestedDue), y("task.objection.raise", U, t.t("已提交，等待任务负责人复核")).then(() => {
        i.value || ($.value = "objection");
      });
    }
    return (U, V) => (e.openBlock(), e.createElementBlock("aside", {
      class: e.normalizeClass(["mm-td", { flat: l.inDialog }]),
      "aria-label": U.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": U.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: V[0] || (V[0] = (W) => r("close"))
      }, [...V[18] || (V[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, Tk),
      a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", Ik, [
        V[19] || (V[19] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(U.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("p", Mk, [
        V[20] || (V[20] = e.createElementVNode(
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
      c.value && k.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", zk, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(Cl)(k.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(Kr)(k.value)),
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
            e.createElementVNode("p", Ak, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.value.deptName) + " · " + e.toDisplayString(k.value.assigneeName),
                1
                /* TEXT */
              ),
              V[21] || (V[21] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(U.$t("任务负责人 {name}", { name: k.value.ownerName })),
                1
                /* TEXT */
              ),
              V[22] || (V[22] = e.createElementVNode(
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
                    e.toDisplayString(U.$t("截止 {d}", { d: e.unref(xt)(k.value.due) })),
                    1
                    /* TEXT */
                  ),
                  p.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(U.$t("（处理期间照常计时）")),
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
                        " · " + e.toDisplayString(U.$t("逾期 {n} 天", { n: k.value.overdueDays })),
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
          e.createElementVNode("nav", jk, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(u, (W) => e.createElementVNode("button", {
                key: W.key,
                type: "button",
                role: "tab",
                "aria-selected": $.value === W.key,
                class: e.normalizeClass({ on: $.value === W.key }),
                "data-test": `mm-td-tab-${W.key}`,
                onClick: (ne) => $.value = W.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(W.title),
                  1
                  /* TEXT */
                ),
                W.key === "objection" && p.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": U.$t("有处理中的异议")
                }, null, 8, Fk)) : e.createCommentVNode("v-if", !0)
              ], 10, Lk)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Ok, [
            e.createCommentVNode(" 详情 "),
            $.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", Uk, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(U.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: V[1] || (V[1] = (W) => e.unref(Ie)({ kind: "meeting", id: k.value.meetingId }))
                  },
                  e.toDisplayString(k.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(U.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: V[2] || (V[2] = (W) => e.unref(Ie)({ kind: "project", id: k.value.projectId }))
                  },
                  e.toDisplayString(k.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(U.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(dt, {
                  name: k.value.assigneeName,
                  dept: k.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(U.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(dt, {
                  name: k.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(U.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Pk,
                e.toDisplayString(k.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(U.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Rk,
                e.toDisplayString(k.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(U.$t("完成时间")),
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
                        e.toDisplayString(U.$t("（逾期 {n} 天）", { n: k.value.overdueDays })),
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
                e.toDisplayString(U.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", qk, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: k.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Ge)(k.value.percent)}%` })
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
                  e.toDisplayString(e.unref(Ge)(k.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(U.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(xe)(k.value.createdAt)),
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
                    e.toDisplayString(U.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(xe)(k.value.acceptedAt)),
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
                    e.toDisplayString(U.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(xe)(k.value.doneAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : $.value === "progress" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createCommentVNode(" 进度记录 "),
                e.createElementVNode("div", Hk, [
                  T.value.length ? (e.openBlock(), e.createElementBlock("ol", Wk, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(T.value, (W, ne) => (e.openBlock(), e.createElementBlock("li", { key: ne }, [
                        V[23] || (V[23] = e.createElementVNode(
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
                              e.toDisplayString(e.unref(Kt)(c.value.names, W.by, W.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(U.$t("更新进度到 {n}%", { n: e.unref(Ge)(W.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", z(W.status)])
                              },
                              e.toDisplayString(e.unref(ct)[W.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          W.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            Gk,
                            e.toDisplayString(W.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(st)(W.at)),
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
                    Kk,
                    e.toDisplayString(U.$t("还没有进度记录")),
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
                e.createVNode(Dk, {
                  task: k.value,
                  can: c.value.can,
                  names: c.value.names,
                  onChanged: N
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            E.value === "progress" ? (e.openBlock(), e.createElementBlock("section", xk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(U.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Yk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(U.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": V[3] || (V[3] = (W) => g.percent = W),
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
                    g.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": V[4] || (V[4] = (W) => g.percent = W),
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
                    g.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                V[24] || (V[24] = e.createElementVNode(
                  "em",
                  null,
                  "%",
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("p", Jk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(U.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Qk,
                  e.toDisplayString(e.unref(ct).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(k.value.status === "not_started" ? U.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : U.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", Xk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(U.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": V[5] || (V[5] = (W) => g.note = W),
                  rows: "3",
                  placeholder: U.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, Zk), [
                  [e.vModelText, g.note]
                ])
              ]),
              e.createElementVNode("div", eg, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value,
                  "data-test": "mm-progress-submit",
                  onClick: L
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
                    e.toDisplayString(U.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, tg),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: V[6] || (V[6] = (W) => E.value = "")
                  },
                  e.toDisplayString(U.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            E.value === "complete" ? (e.openBlock(), e.createElementBlock("section", lg, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(U.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                ng,
                e.toDisplayString(U.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: k.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", ag, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(U.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": V[7] || (V[7] = (W) => w.value = W),
                  rows: "3",
                  placeholder: U.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, og), [
                  [e.vModelText, w.value]
                ])
              ]),
              e.createElementVNode("div", sg, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value,
                  "data-test": "mm-complete-submit",
                  onClick: Q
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
                    e.toDisplayString(U.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, rg),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: V[8] || (V[8] = (W) => E.value = "")
                  },
                  e.toDisplayString(U.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            E.value === "raise" ? (e.openBlock(), e.createElementBlock("section", ig, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(M.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                cg,
                e.toDisplayString(U.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: k.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": U.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(qt), (W, ne) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: ne,
                      class: e.normalizeClass({ on: I.target === ne })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": V[9] || (V[9] = (oe) => I.target = oe),
                        type: "radio",
                        value: ne
                      }, null, 8, mg), [
                        [e.vModelRadio, I.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString(W),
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
              ], 8, dg),
              e.createElementVNode("label", ug, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(U.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": V[10] || (V[10] = (W) => I.reason = W),
                  rows: "3",
                  placeholder: U.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, pg), [
                  [e.vModelText, I.reason]
                ])
              ]),
              e.createElementVNode("label", vg, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(U.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": V[11] || (V[11] = (W) => I.suggestion = W),
                  rows: "2",
                  placeholder: U.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, kg), [
                  [e.vModelText, I.suggestion]
                ])
              ]),
              I.target === "time" ? (e.openBlock(), e.createElementBlock("label", gg, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(U.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": V[12] || (V[12] = (W) => I.suggestedDue = W),
                  type: "date",
                  min: e.unref(Al)(),
                  "data-test": "mm-raise-due"
                }, null, 8, fg), [
                  [e.vModelText, I.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", yg, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value || !I.reason.trim() || !I.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: J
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
                    e.toDisplayString(U.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, Eg),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: V[13] || (V[13] = (W) => E.value = "")
                  },
                  e.toDisplayString(U.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          S.value && !E.value ? (e.openBlock(), e.createElementBlock("footer", $g, [
            m.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-accept",
              onClick: F
            }, [
              V[25] || (V[25] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(U.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, Ng)) : e.createCommentVNode("v-if", !0),
            m.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-object",
              onClick: V[14] || (V[14] = (W) => _("raise"))
            }, [
              V[26] || (V[26] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(U.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, Vg)) : e.createCommentVNode("v-if", !0),
            m.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-progress",
              onClick: V[15] || (V[15] = (W) => _("progress"))
            }, [
              V[27] || (V[27] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(U.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, hg)) : e.createCommentVNode("v-if", !0),
            m.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-complete",
              onClick: V[16] || (V[16] = (W) => _("complete"))
            }, [
              V[28] || (V[28] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(U.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, bg)) : e.createCommentVNode("v-if", !0),
            m.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: d.value,
              "data-test": "mm-task-change",
              onClick: V[17] || (V[17] = (W) => _("raise"))
            }, [
              V[29] || (V[29] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(U.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, _g)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Ck));
  }
}), wg = /* @__PURE__ */ ge(Bg, [["__scopeId", "data-v-65cdd2a9"]]), Sg = ["aria-label"], Dg = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailDialog",
  props: {
    taskId: {},
    refreshSeq: { default: 0 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: s }) {
    const n = s, r = e.ref(null), u = e.ref(!1);
    let o = null;
    function c() {
      u.value && n("close"), u.value = !1;
    }
    function a(d) {
      d.key === "Escape" && !d.defaultPrevented && n("close");
    }
    return e.onMounted(() => {
      o = document.activeElement instanceof HTMLElement ? document.activeElement : null, document.addEventListener("keydown", a), e.nextTick(() => r.value?.focus({ preventScroll: !0 }));
    }), e.onBeforeUnmount(() => {
      document.removeEventListener("keydown", a), o?.isConnected && o.focus({ preventScroll: !0 });
    }), (d, i) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode(
        "div",
        {
          class: "mm-tdd-overlay",
          "data-test": "mm-task-dialog",
          onMousedown: i[3] || (i[3] = e.withModifiers(($) => u.value = !0, ["self"])),
          onMouseup: e.withModifiers(c, ["self"])
        },
        [
          e.createElementVNode("section", {
            ref_key: "box",
            ref: r,
            class: "mm-tdd",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": d.$t("任务详情"),
            tabindex: "-1"
          }, [
            e.createVNode(wg, {
              "task-id": l.taskId,
              "refresh-seq": l.refreshSeq,
              "in-dialog": "",
              onClose: i[0] || (i[0] = ($) => n("close")),
              onChanged: i[1] || (i[1] = ($) => n("changed")),
              onRole: i[2] || (i[2] = ($) => n("role", $))
            }, null, 8, ["task-id", "refresh-seq"])
          ], 8, Sg)
        ],
        32
        /* NEED_HYDRATION */
      )
    ]));
  }
}), Cg = /* @__PURE__ */ ge(Dg, [["__scopeId", "data-v-669c4a70"]]), Tg = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, Ig = { class: "mm-pagehead" }, Mg = {
  key: 0,
  class: "ss-note danger"
}, zg = { class: "mm-tasks__card" }, Ag = { class: "mm-tasks__main" }, jg = {
  class: "mm-tasks__bar",
  "data-test": "mm-tasks-filters"
}, Lg = ["aria-label"], Fg = ["aria-selected", "title", "data-test", "onClick"], Og = ["disabled", "aria-label", "title"], Ug = {
  key: 0,
  class: "mm-tasks__hint",
  "data-test": "mm-tasks-due-hidden"
}, Pg = { class: "mm-fm-pop__field" }, Rg = ["placeholder", "aria-label"], qg = { class: "mm-fm-pop__foot" }, Hg = ["aria-label"], Kg = ["aria-selected", "data-test", "onClick"], Wg = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Gg = { class: "mm-fm-pop__cap" }, xg = ["aria-label"], Yg = ["max", "aria-label"], Jg = ["min", "aria-label"], Qg = /* @__PURE__ */ e.defineComponent({
  __name: "TasksTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const r = [
      { key: "received", title: t.t("我接收的"), hint: t.t("下发给我的部门、由我接收和执行的任务") },
      { key: "assigned", title: t.t("我分派的"), hint: t.t("我作为任务负责人确认下发的任务") },
      { key: "all", title: t.t("全部任务"), hint: t.t("我参与的项目里的全部任务") }
    ], u = {
      received: t.t("没有下发给你的任务"),
      all: t.t("你参与的项目里还没有任务"),
      assigned: t.t("你还没有下发过任务")
    }, o = [
      { key: "any", label: t.t("不限"), days: 0 },
      { key: "last7", label: t.t("近 7 天"), days: 7 },
      { key: "last30", label: t.t("近 30 天"), days: 30 },
      { key: "next7", label: t.t("未来 7 天"), days: -7 },
      { key: "next30", label: t.t("未来 30 天"), days: -30 }
    ];
    function c(ae) {
      const te = o.find((de) => de.key === ae);
      return te ? te.key === "any" ? { dueFrom: "", dueTo: "" } : Gr(te.days) : null;
    }
    function a() {
      return { projectId: "", meetingId: "", name: "", assigneeId: "", ownerId: "", status: "", ...c("any") };
    }
    const d = e.ref("all"), i = e.reactive(a()), $ = e.ref([]), E = e.ref(""), g = e.ref(0), w = e.ref(!1), I = e.ref(!1), k = e.ref(""), m = n, p = e.computed(() => ({ projects: S.value, ...xr($.value, i) })), S = e.computed(() => {
      const ae = /* @__PURE__ */ new Map();
      for (const te of $.value) {
        const de = ae.get(te.projectId) ?? { id: te.projectId, label: te.projectName || te.projectId, count: 0 };
        de.count += 1, ae.set(te.projectId, de);
      }
      return [...ae.values()];
    }), T = e.computed(() => It($.value, i)), M = e.computed(() => !i.dueFrom && !i.dueTo ? 0 : It($.value, i, ["due"]).length - T.value.length), z = e.computed({
      get() {
        const ae = o.find((te) => {
          const de = c(te.key);
          return de.dueFrom === i.dueFrom && de.dueTo === i.dueTo;
        });
        return ae ? ae.key : "custom";
      },
      set(ae) {
        const te = c(ae);
        te && Object.assign(i, te);
      }
    }), D = e.computed(() => {
      const ae = o.find((x) => x.key === z.value);
      if (ae) return ae.label;
      const te = `${(/* @__PURE__ */ new Date()).getFullYear()}-`, de = (x) => x.startsWith(te) ? x.slice(te.length) : x;
      return `${i.dueFrom ? de(i.dueFrom) : "…"} ~ ${i.dueTo ? de(i.dueTo) : "…"}`;
    }), O = e.computed(() => JSON.stringify(i) !== JSON.stringify(a())), A = e.computed(() => w.value && !I.value ? t.t("加载中…") : $.value.length ? t.t("没有符合筛选条件的任务") : u[d.value]);
    function _() {
      Object.assign(i, a());
    }
    e.watch(p, (ae) => {
      i.projectId && !ae.projects.some((te) => te.id === i.projectId) && (i.projectId = ""), i.meetingId && !ae.meetings.some((te) => te.id === i.meetingId) && (i.meetingId = ""), i.assigneeId && !ae.assignees.some((te) => te.id === i.assigneeId) && (i.assigneeId = ""), i.ownerId && !ae.owners.some((te) => te.id === i.ownerId) && (i.ownerId = ""), i.status && !ae.statuses.some((te) => te.id === i.status) && (i.status = "");
    });
    let y = 0;
    async function N() {
      const ae = ++y;
      w.value = !0;
      try {
        const te = await se("task.list", { view: d.value });
        if (ae !== y) return;
        $.value = Array.isArray(te) ? te : [], I.value = !0, k.value = "";
      } catch (te) {
        ae === y && (k.value = ie.errorMessage(te));
      } finally {
        ae === y && (w.value = !1);
      }
    }
    async function F() {
      g.value += 1, await N();
    }
    e.watch(d, () => {
      N();
    });
    function L(ae) {
      wt.value = ae, m("role", ae);
    }
    e.watch(E, (ae) => {
      ae || L("");
    });
    function Q() {
      const ae = Re.value;
      ae.tab !== "tasks" || ae.link?.kind !== "task" || (E.value = ae.link.id);
    }
    e.watch(() => Re.value.seq, Q);
    let J = null, U = null, V = 0;
    function W() {
      J && clearTimeout(J), J = setTimeout(() => {
        J = null, V = Date.now(), F();
      }, 250);
    }
    function ne() {
      J || Date.now() - V < 800 || W();
    }
    s({ refresh: ne });
    let oe = !1;
    return e.onMounted(async () => {
      Q(), V = Date.now(), await F(), !oe && (U = Ke((ae) => {
        ae.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(ae.scope) || W();
      }));
    }), e.onBeforeUnmount(() => {
      oe = !0, U?.(), U = null, J && clearTimeout(J), wt.value = "";
    }), (ae, te) => (e.openBlock(), e.createElementBlock("div", Tg, [
      e.createElementVNode("header", Ig, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(ae.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(ae.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        )
      ]),
      k.value ? (e.openBlock(), e.createElementBlock("p", Mg, [
        te[13] || (te[13] = e.createElementVNode(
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
      e.createElementVNode("section", zg, [
        e.createElementVNode("div", Ag, [
          e.createCommentVNode(`
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        `),
          e.createElementVNode("div", jg, [
            e.createElementVNode("div", {
              class: "mm-seg",
              role: "tablist",
              "aria-label": ae.$t("任务视图")
            }, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(r, (de) => e.createElementVNode("button", {
                  key: de.key,
                  type: "button",
                  role: "tab",
                  "aria-selected": d.value === de.key,
                  class: e.normalizeClass({ on: d.value === de.key }),
                  title: de.hint,
                  "data-test": `mm-tasks-view-${de.key}`,
                  onClick: (x) => d.value = de.key
                }, e.toDisplayString(de.title), 11, Fg)),
                64
                /* STABLE_FRAGMENT */
              ))
            ], 8, Lg),
            e.createVNode(Qe, {
              modelValue: i.projectId,
              "onUpdate:modelValue": te[0] || (te[0] = (de) => i.projectId = de),
              label: ae.$t("项目"),
              options: p.value.projects,
              "data-test": "mm-tasks-project"
            }, null, 8, ["modelValue", "label", "options"]),
            e.createVNode(Qe, {
              modelValue: i.meetingId,
              "onUpdate:modelValue": te[1] || (te[1] = (de) => i.meetingId = de),
              label: ae.$t("会议"),
              options: p.value.meetings,
              disabled: !p.value.meetings.length,
              "data-test": "mm-tasks-meeting"
            }, null, 8, ["modelValue", "label", "options", "disabled"]),
            e.createVNode(Qe, {
              modelValue: i.ownerId,
              "onUpdate:modelValue": te[2] || (te[2] = (de) => i.ownerId = de),
              label: ae.$t("派发人"),
              options: p.value.owners,
              disabled: !p.value.owners.length,
              hint: ae.$t("任务负责人（确认方案、把任务派发出去的人）"),
              "data-test": "mm-tasks-owner"
            }, null, 8, ["modelValue", "label", "options", "disabled", "hint"]),
            O.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link mm-tasks__reset",
              "data-test": "mm-tasks-reset",
              onClick: _
            }, [
              te[14] || (te[14] = e.createElementVNode(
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
                e.toDisplayString(ae.$t("重置")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            te[15] || (te[15] = e.createElementVNode(
              "span",
              { class: "grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-icon-btn",
              disabled: w.value,
              "aria-label": ae.$t("刷新"),
              title: ae.$t("刷新"),
              onClick: F
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(w.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, Og)
          ]),
          M.value ? (e.openBlock(), e.createElementBlock("p", Ug, [
            te[16] || (te[16] = e.createElementVNode(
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
              e.toDisplayString(ae.$t("另有 {n} 项任务的截止日期不在所选范围", { n: M.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                "data-test": "mm-tasks-due-clear",
                onClick: te[3] || (te[3] = (de) => z.value = "any")
              },
              e.toDisplayString(ae.$t("不限日期")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createVNode($v, {
            tasks: T.value,
            "selected-id": E.value,
            actions: "",
            "empty-text": A.value,
            onSelect: te[10] || (te[10] = (de) => E.value = de.id),
            onView: te[11] || (te[11] = (de) => E.value = de.id)
          }, {
            "head-title": e.withCtx(() => [
              e.createVNode(Qe, {
                variant: "head",
                label: ae.$t("任务"),
                active: !!i.name.trim(),
                value: i.name.trim(),
                "data-test": "mm-tasks-name-filter"
              }, {
                default: e.withCtx(() => [
                  e.createElementVNode("label", Pg, [
                    te[17] || (te[17] = e.createElementVNode(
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
                      "onUpdate:modelValue": te[4] || (te[4] = (de) => i.name = de),
                      type: "search",
                      placeholder: ae.$t("任务名称（支持模糊匹配）"),
                      "aria-label": ae.$t("任务名称"),
                      "data-test": "mm-tasks-name"
                    }, null, 8, Rg), [
                      [e.vModelText, i.name]
                    ])
                  ]),
                  e.createElementVNode("p", qg, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(ae.$t("连续片段、空格分开的几个词、按顺序出现的字都能找到")),
                      1
                      /* TEXT */
                    ),
                    i.name ? (e.openBlock(), e.createElementBlock(
                      "button",
                      {
                        key: 0,
                        type: "button",
                        class: "ss-link",
                        "data-test": "mm-tasks-name-clear",
                        onClick: te[5] || (te[5] = (de) => i.name = "")
                      },
                      e.toDisplayString(ae.$t("清除")),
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
              e.createVNode(Qe, {
                modelValue: i.assigneeId,
                "onUpdate:modelValue": te[6] || (te[6] = (de) => i.assigneeId = de),
                variant: "head",
                label: ae.$t("部门负责人"),
                options: p.value.assignees,
                hint: ae.$t("部门负责人（接收并执行任务的人）"),
                "data-test": "mm-tasks-assignee"
              }, null, 8, ["modelValue", "label", "options", "hint"])
            ]),
            "head-due": e.withCtx(() => [
              e.createVNode(Qe, {
                variant: "head",
                label: ae.$t("截止"),
                active: !!(i.dueFrom || i.dueTo),
                value: D.value,
                "data-test": "mm-tasks-due"
              }, {
                default: e.withCtx(({ close: de }) => [
                  e.createElementVNode("ul", {
                    class: "mm-fm-pop__list",
                    role: "listbox",
                    "aria-label": ae.$t("截止日期范围")
                  }, [
                    (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o, (x) => e.createElementVNode("li", {
                        key: x.key
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          role: "option",
                          class: e.normalizeClass(["mm-fm-pop__opt", { on: z.value === x.key }]),
                          "aria-selected": z.value === x.key,
                          "data-test": `mm-tasks-due-preset-${x.key}`,
                          onClick: (C) => {
                            z.value = x.key, de();
                          }
                        }, [
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(x.label),
                            1
                            /* TEXT */
                          ),
                          z.value === x.key ? (e.openBlock(), e.createElementBlock("i", Wg)) : e.createCommentVNode("v-if", !0)
                        ], 10, Kg)
                      ])),
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ], 8, Hg),
                  te[18] || (te[18] = e.createElementVNode(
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
                    Gg,
                    e.toDisplayString(z.value === "custom" ? ae.$t("自定义（已选）") : ae.$t("自定义")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("div", {
                    class: "mm-fm-pop__range",
                    role: "group",
                    "aria-label": ae.$t("截止日期范围")
                  }, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": te[7] || (te[7] = (x) => i.dueFrom = x),
                      type: "date",
                      max: i.dueTo || void 0,
                      "aria-label": ae.$t("开始日期"),
                      "data-test": "mm-tasks-due-from"
                    }, null, 8, Yg), [
                      [e.vModelText, i.dueFrom]
                    ]),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(ae.$t("至")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": te[8] || (te[8] = (x) => i.dueTo = x),
                      type: "date",
                      min: i.dueFrom || void 0,
                      "aria-label": ae.$t("结束日期"),
                      "data-test": "mm-tasks-due-to"
                    }, null, 8, Jg), [
                      [e.vModelText, i.dueTo]
                    ])
                  ], 8, xg)
                ]),
                _: 1
                /* STABLE */
              }, 8, ["label", "active", "value"])
            ]),
            "head-status": e.withCtx(() => [
              e.createVNode(Qe, {
                modelValue: i.status,
                "onUpdate:modelValue": te[9] || (te[9] = (de) => i.status = de),
                variant: "head",
                label: ae.$t("状态"),
                options: p.value.statuses,
                "data-test": "mm-tasks-status"
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            _: 1
            /* STABLE */
          }, 8, ["tasks", "selected-id", "empty-text"])
        ])
      ]),
      E.value ? (e.openBlock(), e.createBlock(Cg, {
        key: E.value,
        "task-id": E.value,
        "refresh-seq": g.value,
        onClose: te[12] || (te[12] = (de) => E.value = ""),
        onChanged: F,
        onRole: L
      }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Xg = /* @__PURE__ */ ge(Qg, [["__scopeId", "data-v-f95668b4"]]), Zg = { day: 30, week: 12, month: 4 }, ef = 864e5;
function rt(l) {
  const s = new Date(l);
  return new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime();
}
function tf(l) {
  const s = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(l || ""));
  if (!s) return null;
  const n = new Date(Number(s[1]), Number(s[2]) - 1, Number(s[3])).getTime();
  return Number.isFinite(n) ? n : null;
}
function Ue(l, s) {
  const n = new Date(l);
  return new Date(n.getFullYear(), n.getMonth(), n.getDate() + s).getTime();
}
function Ol(l, s) {
  return Math.round((s - l) / ef);
}
function lf(l) {
  return l.status === "done" ? "ok" : l.objection && l.objection.stage !== "resolved" ? "warn" : l.overdue ? "bad" : l.status === "to_accept" ? "muted" : "brand";
}
function nf(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth(), 1).getTime();
  const r = (n.getDay() + 6) % 7;
  return Ue(rt(l), -r);
}
function af(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime();
  const r = (7 - (n.getDay() + 6) % 7) % 7;
  return Ue(rt(l), r);
}
function Ul(l, s, n, r) {
  const u = rt(n), o = s.filter((k) => k.status !== "cancelled"), c = (k) => {
    const m = rt(k.createdAt || n), p = tf(k.due);
    let S = p !== null ? Ue(p, 1) : Math.max(Ue(u, 1), Ue(m, 1));
    S <= m && (S = Ue(m, 1));
    const T = k.status === "done" && k.doneAt ? rt(k.doneAt) : void 0, M = k.overdue && p !== null && k.status !== "done" && u >= S ? Ue(u, 1) : void 0;
    return { id: k.id, title: k.title, start: m, end: S, noDue: p === null, doneDay: T, lateUntil: M, percent: Math.max(0, Math.min(100, Math.round(k.percent || 0))), tone: lf(k), task: k };
  }, a = (k, m) => k.start - m.start || k.end - m.end || k.title.localeCompare(m.title), d = (k, m) => {
    const p = m.map(c).sort(a), S = [
      ...p.flatMap((T) => [T.start, T.end, ...T.lateUntil ? [T.lateUntil] : []]),
      ...k ? [k.day, Ue(k.day, 1)] : []
    ];
    return {
      meeting: k,
      tasks: p,
      span: p.length ? { start: Math.min(...S), end: Math.max(...S) } : null,
      done: m.filter((T) => T.status === "done").length,
      overdue: m.filter((T) => T.overdue && T.status !== "done").length
    };
  }, i = new Set(l.map((k) => k.id)), $ = [...l].sort((k, m) => k.time - m.time || k.title.localeCompare(m.title)).map((k) => d({ ...k, day: rt(k.time) }, o.filter((m) => m.meetingId === k.id))), E = o.filter((k) => !i.has(k.meetingId));
  E.length && $.push(d(null, E));
  const g = [u, Ue(u, 1), ...$.flatMap((k) => [...k.span ? [k.span.start, k.span.end] : [], ...k.meeting ? [k.meeting.day] : []])], w = nf(Ue(Math.min(...g), -2), r), I = af(Ue(Math.max(...g), 3), r);
  return { from: w, to: I, days: Ol(w, I), today: u, groups: $ };
}
function of(l, s, n) {
  const r = Ul(l, s, n, "day");
  return r.days <= 50 ? "day" : r.days <= 220 ? "week" : "month";
}
function sf(l, s) {
  const n = [];
  let r = l;
  for (; r < s; ) {
    const u = new Date(r), o = Math.min(new Date(u.getFullYear(), u.getMonth() + 1, 1).getTime(), s);
    n.push({ start: r, end: o, label: `${u.getFullYear()}-${String(u.getMonth() + 1).padStart(2, "0")}` }), r = o;
  }
  return n;
}
function rf(l, s, n) {
  if (n === "month") return [];
  const r = [];
  for (let u = l; u < s; u = Ue(u, n === "day" ? 1 : 7)) {
    const o = new Date(u);
    r.push(n === "day" ? { at: u, label: String(o.getDate()), weekend: o.getDay() === 0 || o.getDay() === 6 } : { at: u, label: `${o.getMonth() + 1}/${o.getDate()}` });
  }
  return r;
}
const cf = {
  class: "mm-gantt",
  "data-test": "mm-gantt"
}, df = { class: "mm-gantt__bar" }, mf = {
  class: "ss-muted",
  "data-test": "mm-gantt-summary"
}, uf = ["aria-label"], pf = ["aria-label"], vf = ["aria-selected", "data-test", "onClick"], kf = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-gantt-empty"
}, gf = { class: "mm-gantt__row head" }, ff = { class: "mm-gantt__label head" }, yf = { class: "mm-gantt__track head" }, Ef = { class: "mm-gantt__months" }, $f = {
  key: 0,
  class: "mm-gantt__ticks"
}, Nf = { class: "mm-gantt__body" }, Vf = ["title"], hf = ["data-test"], bf = { class: "mm-gantt__label" }, _f = ["aria-expanded", "aria-label", "disabled", "onClick"], Bf = ["title", "onClick"], wf = {
  key: 1,
  class: "mm-gantt__name static"
}, Sf = { class: "mm-gantt__track" }, Df = ["title", "aria-label"], Cf = ["data-test"], Tf = { class: "mm-gantt__label" }, If = ["title", "onClick"], Mf = { class: "mm-gantt__track" }, zf = ["title", "aria-label", "data-test", "onClick"], Af = ["title", "data-test"], jf = ["title"], Vt = 260, Lf = /* @__PURE__ */ e.defineComponent({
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
    ], r = () => s.now ?? Date.now(), u = e.ref(of(s.meetings, s.tasks, r())), o = e.computed(() => Ul(s.meetings, s.tasks, r(), u.value)), c = e.computed(() => Zg[u.value]), a = e.computed(() => o.value.days * c.value), d = e.computed(() => sf(o.value.from, o.value.to)), i = e.computed(() => rf(o.value.from, o.value.to, u.value)), $ = (_) => Ol(o.value.from, _) * c.value, E = e.computed(() => s.tasks.filter((_) => _.status !== "cancelled")), g = e.computed(() => E.value.length), w = e.computed(() => E.value.filter((_) => _.status === "done").length), I = e.computed(() => E.value.filter((_) => _.overdue && _.status !== "done").length), k = e.reactive(/* @__PURE__ */ new Set()), m = (_) => _.meeting?.id || "__other", p = (_) => _.tasks.length > 0 && !k.has(m(_));
    function S(_) {
      const y = m(_);
      k.has(y) ? k.delete(y) : k.add(y);
    }
    function T(_) {
      return _ === "failed" ? "bad" : _ === "dispatched" || _ === "ended" ? "ok" : "brand";
    }
    function M(_) {
      return _.task.status === "done" ? Tt(_.task) : `${_.percent}% · ${Tt(_.task)}`;
    }
    function z(_) {
      const y = [
        _.title,
        t.t("负责人 {name}", { name: [_.task.assigneeName, _.task.deptName].filter(Boolean).join(" · ") }),
        t.t("下发 {d}", { d: Xe(_.task.createdAt) }) + " · " + (_.noDue ? t.t("没有截止日") : t.t("截止 {d}", { d: _.task.due })),
        `${M(_)}${_.task.overdue && _.task.status !== "done" ? ` · ${t.t("逾期 {n} 天", { n: _.task.overdueDays })}` : ""}`
      ];
      return _.doneDay !== void 0 && y.push(t.t("完成于 {d}", { d: Xe(_.task.doneAt) })), y.join(`
`);
    }
    const D = e.ref(null);
    function O(_ = !1) {
      const y = D.value;
      if (!y) return;
      const N = typeof getComputedStyle == "function" && getComputedStyle(y).direction === "rtl", F = Math.max(0, $(o.value.today) - (y.clientWidth - Vt) / 3) * (N ? -1 : 1);
      _ && typeof y.scrollTo == "function" ? y.scrollTo({ left: F, behavior: "smooth" }) : y.scrollLeft = F;
    }
    function A(_) {
      u.value = _, e.nextTick(() => O());
    }
    return e.onMounted(() => {
      e.nextTick(() => O());
    }), e.watch(D, (_) => {
      _ && e.nextTick(() => O());
    }), (_, y) => (e.openBlock(), e.createElementBlock("div", cf, [
      e.createElementVNode("div", df, [
        e.createElementVNode(
          "span",
          mf,
          e.toDisplayString(_.$t("{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）", { m: l.meetings.length, t: g.value, d: w.value, o: I.value })),
          1
          /* TEXT */
        ),
        y[9] || (y[9] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("ul", {
          class: "mm-gantt__legend",
          "aria-label": _.$t("图例")
        }, [
          e.createElementVNode("li", null, [
            y[1] || (y[1] = e.createElementVNode(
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
              e.toDisplayString(_.$t("会议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            y[2] || (y[2] = e.createElementVNode(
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
              e.toDisplayString(_.$t("进行中")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            y[3] || (y[3] = e.createElementVNode(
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
              e.toDisplayString(_.$t("待接收")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            y[4] || (y[4] = e.createElementVNode(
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
              e.toDisplayString(_.$t("已完成")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            y[5] || (y[5] = e.createElementVNode(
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
              e.toDisplayString(_.$t("异议处理中")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            y[6] || (y[6] = e.createElementVNode(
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
              e.toDisplayString(_.$t("逾期")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            y[7] || (y[7] = e.createElementVNode(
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
              e.toDisplayString(_.$t("今天")),
              1
              /* TEXT */
            )
          ])
        ], 8, uf),
        e.createElementVNode("div", {
          class: "mm-gantt__scale",
          role: "tablist",
          "aria-label": _.$t("时间刻度")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n, (N) => e.createElementVNode("button", {
              key: N.key,
              type: "button",
              role: "tab",
              "aria-selected": u.value === N.key,
              class: e.normalizeClass({ on: u.value === N.key }),
              "data-test": `mm-gantt-scale-${N.key}`,
              onClick: (F) => A(N.key)
            }, e.toDisplayString(N.label), 11, vf)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, pf),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-gantt-today",
          onClick: y[0] || (y[0] = (N) => O(!0))
        }, [
          y[8] || (y[8] = e.createElementVNode(
            "i",
            { class: "ri-focus-3-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(_.$t("回到今天")),
            1
            /* TEXT */
          )
        ])
      ]),
      o.value.groups.length ? (e.openBlock(), e.createElementBlock(
        "div",
        {
          key: 1,
          ref_key: "frame",
          ref: D,
          class: e.normalizeClass(["mm-gantt__frame", `scale-${u.value}`]),
          style: e.normalizeStyle({ "--lw": `${Vt}px`, "--cw": `${a.value}px`, "--px": `${c.value}px` })
        },
        [
          e.createElementVNode(
            "div",
            {
              class: "mm-gantt__inner",
              style: e.normalizeStyle({ width: `${Vt + a.value}px` })
            },
            [
              e.createCommentVNode(" 表头：月份 + 刻度（滚动时贴顶） "),
              e.createElementVNode("div", gf, [
                e.createElementVNode(
                  "div",
                  ff,
                  e.toDisplayString(_.$t("会议 / 任务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", yf, [
                  e.createElementVNode("div", Ef, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(d.value, (N) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: N.start,
                          style: e.normalizeStyle({ insetInlineStart: `${$(N.start)}px`, width: `${$(N.end) - $(N.start)}px` })
                        },
                        e.toDisplayString(N.label),
                        5
                        /* TEXT, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ]),
                  i.value.length ? (e.openBlock(), e.createElementBlock("div", $f, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(i.value, (N) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: N.at,
                          class: e.normalizeClass({ we: N.weekend, today: N.at === o.value.today }),
                          style: e.normalizeStyle({ insetInlineStart: `${$(N.at)}px`, width: `${u.value === "day" ? c.value : c.value * 7}px` })
                        },
                        e.toDisplayString(N.label),
                        7
                        /* TEXT, CLASS, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("div", Nf, [
                e.createElementVNode("div", {
                  class: "mm-gantt__today",
                  style: e.normalizeStyle({ insetInlineStart: `${Vt + $(o.value.today) + c.value / 2}px` }),
                  title: _.$t("今天"),
                  "aria-hidden": "true"
                }, null, 12, Vf),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(o.value.groups, (N) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: N.meeting?.id || "__other"
                    },
                    [
                      e.createCommentVNode(" 会议行：菱形 = 开会那天；浅色条 = 这场会派出去的任务从头到尾的时间段 "),
                      e.createElementVNode("div", {
                        class: "mm-gantt__row meeting",
                        "data-test": `mm-gantt-m-${N.meeting?.id || "other"}`
                      }, [
                        e.createElementVNode("div", bf, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-gantt__fold",
                            "aria-expanded": p(N),
                            "aria-label": p(N) ? _.$t("收起") : _.$t("展开"),
                            disabled: !N.tasks.length,
                            onClick: (F) => S(N)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(p(N) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, _f),
                          N.meeting ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "mm-gantt__name",
                            title: _.$t("打开会议：{t}", { t: N.meeting.title }),
                            onClick: (F) => e.unref(Ie)({ kind: "meeting", id: N.meeting.id })
                          }, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(N.meeting.title),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("small", null, [
                              e.createTextVNode(
                                e.toDisplayString(e.unref(Xe)(N.meeting.time)) + " · " + e.toDisplayString(e.unref(jt)[N.meeting.status] || N.meeting.status),
                                1
                                /* TEXT */
                              ),
                              N.tasks.length ? (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 0 },
                                [
                                  e.createTextVNode(
                                    " · " + e.toDisplayString(_.$t("{d}/{n} 项完成", { d: N.done, n: N.tasks.length })),
                                    1
                                    /* TEXT */
                                  )
                                ],
                                64
                                /* STABLE_FRAGMENT */
                              )) : e.createCommentVNode("v-if", !0)
                            ])
                          ], 8, Bf)) : (e.openBlock(), e.createElementBlock("span", wf, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(_.$t("其他任务")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(_.$t("不属于上面任何一场会议")) + " · " + e.toDisplayString(_.$t("{d}/{n} 项完成", { d: N.done, n: N.tasks.length })),
                              1
                              /* TEXT */
                            )
                          ]))
                        ]),
                        e.createElementVNode("div", Sf, [
                          N.span ? (e.openBlock(), e.createElementBlock(
                            "i",
                            {
                              key: 0,
                              class: "mm-gantt__span",
                              style: e.normalizeStyle({ insetInlineStart: `${$(N.span.start)}px`, width: `${$(N.span.end) - $(N.span.start)}px` }),
                              "aria-hidden": "true"
                            },
                            null,
                            4
                            /* STYLE */
                          )) : e.createCommentVNode("v-if", !0),
                          N.meeting ? (e.openBlock(), e.createElementBlock("i", {
                            key: 1,
                            class: e.normalizeClass(["mm-gantt__dia", T(N.meeting.status)]),
                            style: e.normalizeStyle({ insetInlineStart: `${$(N.meeting.day) + c.value / 2}px` }),
                            title: `${N.meeting.title} · ${e.unref(st)(N.meeting.time)}`,
                            role: "img",
                            "aria-label": _.$t("{t}，{d} 开会", { t: N.meeting.title, d: e.unref(Xe)(N.meeting.time) })
                          }, null, 14, Df)) : e.createCommentVNode("v-if", !0)
                        ])
                      ], 8, hf),
                      e.createCommentVNode(" 任务行 "),
                      p(N) ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        e.renderList(N.tasks, (F) => (e.openBlock(), e.createElementBlock("div", {
                          key: F.id,
                          class: "mm-gantt__row task",
                          "data-test": `mm-gantt-t-${F.id}`
                        }, [
                          e.createElementVNode("div", Tf, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-gantt__name task",
                              title: _.$t("打开任务：{t}", { t: F.title }),
                              onClick: (L) => e.unref(Ie)({ kind: "task", id: F.id })
                            }, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(F.title),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("small", null, [
                                e.createTextVNode(
                                  e.toDisplayString(F.task.assigneeName),
                                  1
                                  /* TEXT */
                                ),
                                F.task.deptName ? (e.openBlock(), e.createElementBlock(
                                  e.Fragment,
                                  { key: 0 },
                                  [
                                    e.createTextVNode(
                                      " · " + e.toDisplayString(F.task.deptName),
                                      1
                                      /* TEXT */
                                    )
                                  ],
                                  64
                                  /* STABLE_FRAGMENT */
                                )) : e.createCommentVNode("v-if", !0)
                              ])
                            ], 8, If)
                          ]),
                          e.createElementVNode("div", Mf, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: e.normalizeClass(["mm-gantt__task", [F.tone, { nodue: F.noDue }]]),
                              style: e.normalizeStyle({ insetInlineStart: `${$(F.start)}px`, width: `${Math.max(c.value, $(F.end) - $(F.start))}px` }),
                              title: z(F),
                              "aria-label": z(F),
                              "data-test": `mm-gantt-bar-${F.id}`,
                              onClick: (L) => e.unref(Ie)({ kind: "task", id: F.id })
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: "fill",
                                  style: e.normalizeStyle({ width: `${F.percent}%` }),
                                  "aria-hidden": "true"
                                },
                                null,
                                4
                                /* STYLE */
                              )
                            ], 14, zf),
                            F.lateUntil ? (e.openBlock(), e.createElementBlock("i", {
                              key: 0,
                              class: "mm-gantt__late",
                              style: e.normalizeStyle({ insetInlineStart: `${$(F.end)}px`, width: `${$(F.lateUntil) - $(F.end)}px` }),
                              title: _.$t("逾期 {n} 天", { n: F.task.overdueDays }),
                              "data-test": `mm-gantt-late-${F.id}`
                            }, null, 12, Af)) : e.createCommentVNode("v-if", !0),
                            F.doneDay !== void 0 ? (e.openBlock(), e.createElementBlock("i", {
                              key: 1,
                              class: "mm-gantt__done",
                              style: e.normalizeStyle({ insetInlineStart: `${$(F.doneDay) + c.value / 2}px` }),
                              title: _.$t("完成于 {d}", { d: e.unref(Xe)(F.task.doneAt) }),
                              "aria-hidden": "true"
                            }, null, 12, jf)) : e.createCommentVNode("v-if", !0),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-gantt__pct", F.tone]),
                                style: e.normalizeStyle({ insetInlineStart: `${Math.max($(F.end), F.lateUntil ? $(F.lateUntil) : 0) + 6}px` })
                              },
                              e.toDisplayString(M(F)),
                              7
                              /* TEXT, CLASS, STYLE */
                            )
                          ])
                        ], 8, Cf))),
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
        kf,
        e.toDisplayString(_.$t("这个项目还没有会议和任务")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Ff = /* @__PURE__ */ ge(Lf, [["__scopeId", "data-v-1efd3c33"]]), Of = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, Uf = { class: "mm-rv__head" }, Pf = { class: "mm-rv__meta" }, Rf = { key: 0 }, qf = { key: 1 }, Hf = {
  key: 2,
  class: "ok"
}, Kf = ["aria-label"], Wf = { key: 0 }, Gf = { class: "mm-rv__hint" }, xf = ["innerHTML"], Yf = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(l) {
    const s = l, n = e.computed(() => s.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), r = e.computed(() => Ft.renderMarkdown(s.report.markdown || ""));
    return (u, o) => (e.openBlock(), e.createElementBlock("article", Of, [
      e.createElementVNode("header", Uf, [
        e.createElementVNode("div", Pf, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(l.report.kind === "summary" ? u.$t("项目总结报告") : u.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          l.report.periodFrom && l.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            Rf,
            e.toDisplayString(u.$t("统计区间 {a} ~ {b}", { a: e.unref(Ht)(l.report.periodFrom), b: e.unref(Ht)(l.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("生成于 {t}", { t: e.unref(xe)(l.report.generatedAt) })),
            1
            /* TEXT */
          ),
          l.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            qf,
            e.toDisplayString(u.$t("修改于 {t}", { t: e.unref(xe)(l.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          l.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Hf,
            e.toDisplayString(u.$t("{who} 于 {t} 审核通过", { who: l.approverName || "—", t: e.unref(xe)(l.report.approvedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("ul", {
          class: "mm-rv__stats",
          "aria-label": u.$t("统计（由系统计算）")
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
              e.toDisplayString(u.$t("已完成")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(e.unref(Ge)(n.value.completionRate)) + "%",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(u.$t("完成率")),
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
              e.toDisplayString(u.$t("按期")),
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
                e.toDisplayString(u.$t("延期")),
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
                e.toDisplayString(u.$t("逾期")),
                1
                /* TEXT */
              )
            ],
            2
            /* CLASS */
          ),
          n.value.cancelled ? (e.openBlock(), e.createElementBlock("li", Wf, [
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
              e.toDisplayString(u.$t("已取消")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ], 8, Kf),
        e.createElementVNode("p", Gf, [
          o[0] || (o[0] = e.createElementVNode(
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
            e.toDisplayString(u.$t("报告里的数字由系统按任务数据计算，模型只写叙述")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createCommentVNode(" eslint-disable-next-line vue/no-v-html -- renderMarkdown 出口已净化 "),
      e.createElementVNode("div", {
        class: "mm-rv__md",
        innerHTML: r.value
      }, null, 8, xf)
    ]));
  }
}), Pl = /* @__PURE__ */ ge(Yf, [["__scopeId", "data-v-776da457"]]), Jf = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, Qf = { class: "mm-prp__bar" }, Xf = { class: "ss-muted" }, Zf = ["disabled"], ey = {
  key: 0,
  class: "ss-note warn"
}, ty = {
  key: 1,
  class: "ss-note danger"
}, ly = {
  key: 2,
  class: "ss-empty"
}, ny = { class: "mm-prp__stack" }, ay = ["disabled", "aria-label"], oy = ["aria-label"], sy = ["tabindex", "aria-selected", "data-id", "data-test", "onClick"], ry = ["disabled", "aria-label"], iy = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = _e.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.ref(0), d = e.ref(""), i = e.ref(null);
    let $ = null;
    const E = e.computed(() => {
      const A = [...n.project.weeklyReports ?? []];
      return i.value && !A.some((_) => _.id === i.value.id) && A.push(i.value), A.sort((_, y) => y.generatedAt - _.generatedAt);
    }), g = e.computed(() => E.value.find((A) => A.id === d.value) ?? E.value[0] ?? null), w = e.computed(() => fe.value?.settings.reportCycleDays ?? 7);
    e.watch([() => n.project.id, () => n.focusReportId], () => {
      d.value = n.focusReportId && E.value.some((A) => A.id === n.focusReportId) ? n.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => n.project.id, () => {
      i.value = null, c.value = "";
    });
    const I = e.ref(null), k = e.reactive({ left: !1, right: !1 });
    function m() {
      const A = I.value;
      if (!A) {
        k.left = !1, k.right = !1;
        return;
      }
      const _ = A.scrollWidth - A.clientWidth, y = Math.abs(A.scrollLeft), N = getComputedStyle(A).direction === "rtl", F = y <= 1, L = y >= _ - 1;
      k.left = _ > 1 && (N ? !L : !F), k.right = _ > 1 && (N ? !F : !L);
    }
    function p(A) {
      const _ = I.value;
      _ && _.scrollBy({ left: A * Math.max(160, _.clientWidth * 0.8), behavior: "smooth" });
    }
    function S(A) {
      const _ = I.value;
      !_ || _.scrollWidth <= _.clientWidth || Math.abs(A.deltaY) <= Math.abs(A.deltaX) || (_.scrollLeft += A.deltaY, A.preventDefault());
    }
    function T(A) {
      e.nextTick(() => {
        I.value?.querySelector(`[data-id="${CSS.escape(A)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    }
    function M(A) {
      d.value = A, T(A);
    }
    function z(A) {
      const _ = E.value;
      if (!_.length) return;
      const y = I.value ? getComputedStyle(I.value).direction === "rtl" : !1, N = Math.max(0, _.findIndex((L) => L.id === g.value?.id));
      let F = N;
      if (A.key === "ArrowRight") F = y ? N - 1 : N + 1;
      else if (A.key === "ArrowLeft") F = y ? N + 1 : N - 1;
      else if (A.key === "Home") F = 0;
      else if (A.key === "End") F = _.length - 1;
      else return;
      A.preventDefault(), F = Math.max(0, Math.min(_.length - 1, F)), M(_[F].id), e.nextTick(() => I.value?.querySelector(`[data-id="${CSS.escape(_[F].id)}"]`)?.focus());
    }
    const D = typeof ResizeObserver < "u" ? new ResizeObserver(() => m()) : null;
    e.watch(I, (A, _) => {
      _ && D?.unobserve(_), A && D?.observe(A), m();
    }), e.onMounted(m), e.watch(() => E.value.length, () => {
      e.nextTick(m);
    }), e.watch(() => g.value?.id, (A) => {
      A && T(A);
    });
    async function O() {
      o.value = !0, c.value = "", a.value = 0;
      const A = Date.now();
      $ = setInterval(() => {
        a.value = Math.floor((Date.now() - A) / 1e3);
      }, 1e3);
      try {
        const _ = await se("project.report.generate", { id: n.project.id });
        _?.id && (i.value = _, d.value = _.id), u.success(t.t("进度报告已生成")), r("changed");
      } catch (_) {
        c.value = ie.errorMessage(_);
      } finally {
        o.value = !1, $ && clearInterval($), $ = null;
      }
    }
    return e.onBeforeUnmount(() => {
      $ && clearInterval($), D?.disconnect();
    }), (A, _) => (e.openBlock(), e.createElementBlock("div", Jf, [
      e.createElementVNode("div", Qf, [
        e.createElementVNode(
          "p",
          Xf,
          e.toDisplayString(l.canGenerate ? A.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: w.value }) : A.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: w.value })),
          1
          /* TEXT */
        ),
        _[2] || (_[2] = e.createElementVNode(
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
          disabled: o.value,
          "data-test": "mm-report-generate",
          onClick: O
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(o.value ? "ri-loader-4-line spin" : "ri-file-chart-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(o.value ? A.$t("生成中… {s} 秒", { s: a.value }) : A.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, Zf)) : e.createCommentVNode("v-if", !0)
      ]),
      o.value && a.value > 60 ? (e.openBlock(), e.createElementBlock("p", ey, [
        _[3] || (_[3] = e.createElementVNode(
          "i",
          { class: "ri-time-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(A.$t("比平时慢，模型还在写叙述；数字已由系统算好，模型不可用时会用模板兜底。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", ty, [
        _[4] || (_[4] = e.createElementVNode(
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
      E.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          e.createCommentVNode(" 上下结构（2026-12-02）：上面一行日期卡片，超出一行左右滚动选择；下面是选中的报告 "),
          e.createElementVNode("div", ny, [
            e.createElementVNode(
              "div",
              {
                class: e.normalizeClass(["mm-prp__strip", { overflow: k.left || k.right }])
              },
              [
                k.left || k.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !k.left,
                  "aria-label": A.$t("向左滚动"),
                  "data-test": "mm-report-prev",
                  onClick: _[0] || (_[0] = (y) => p(-1))
                }, [..._[5] || (_[5] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-left-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, ay)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  ref_key: "listEl",
                  ref: I,
                  class: "mm-prp__list",
                  role: "listbox",
                  "aria-orientation": "horizontal",
                  "aria-label": A.$t("进度报告列表"),
                  onScrollPassive: m,
                  onWheel: S,
                  onKeydown: z
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(E.value, (y) => (e.openBlock(), e.createElementBlock("li", {
                      key: y.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        tabindex: y.id === g.value?.id ? 0 : -1,
                        "aria-selected": y.id === g.value?.id,
                        class: e.normalizeClass({ on: y.id === g.value?.id }),
                        "data-id": y.id,
                        "data-test": `mm-report-${y.id}`,
                        onClick: (N) => M(y.id)
                      }, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(y.periodFrom && y.periodTo ? `${e.unref(Xe)(y.periodFrom)} ~ ${e.unref(Xe)(y.periodTo)}` : e.unref(xe)(y.generatedAt)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(A.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Ge)(y.stats?.completionRate), n: y.stats?.overdue ?? 0 })),
                          1
                          /* TEXT */
                        )
                      ], 10, sy)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, oy),
                k.left || k.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !k.right,
                  "aria-label": A.$t("向右滚动"),
                  "data-test": "mm-report-next",
                  onClick: _[1] || (_[1] = (y) => p(1))
                }, [..._[6] || (_[6] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, ry)) : e.createCommentVNode("v-if", !0)
              ],
              2
              /* CLASS */
            ),
            g.value ? (e.openBlock(), e.createBlock(Pl, {
              key: 0,
              report: g.value
            }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
          ])
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        ly,
        e.toDisplayString(A.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), cy = /* @__PURE__ */ ge(iy, [["__scopeId", "data-v-7124a69a"]]), dy = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, my = {
  key: 0,
  class: "ss-note danger"
}, uy = {
  key: 1,
  class: "ss-empty"
}, py = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, vy = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, ky = ["disabled"], gy = {
  key: 0,
  class: "ss-note info"
}, fy = {
  key: 1,
  class: "mm-psm__bar"
}, yy = { class: "ss-muted" }, Ey = ["disabled"], $y = ["disabled"], Ny = ["disabled"], Vy = { class: "ss-muted" }, hy = ["disabled"], by = ["disabled"], _y = {
  key: 2,
  class: "ss-note info"
}, By = {
  key: 3,
  class: "ss-note ok"
}, wy = ["aria-label"], Sy = /* @__PURE__ */ e.defineComponent({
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
    const n = l, r = s, u = Ae.useDialog(), o = _e.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.ref(""), i = e.ref(!1), $ = e.ref(""), E = e.ref(Date.now());
    let g = null;
    const w = e.computed(() => n.project.summary ?? null), I = e.computed(() => n.members?.find((z) => z.id === w.value?.approvedBy)?.name || ""), k = e.computed(() => {
      const z = n.project.closeCheck?.at, D = z ? Math.max(0, Math.floor((E.value - z) / 1e3)) : 0;
      return z ? D > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(D / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: D }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => n.project.id, () => {
      i.value = !1, d.value = "";
    }), e.onMounted(() => {
      g = setInterval(() => {
        E.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      g && clearInterval(g);
    });
    async function m(z, D, O, A) {
      c.value = !0, a.value = z, d.value = "";
      try {
        return await se(D, O), o.success(A), r("changed"), !0;
      } catch (_) {
        return d.value = ie.errorMessage(_), !1;
      } finally {
        c.value = !1, a.value = "";
      }
    }
    function p() {
      $.value = w.value?.markdown ?? "", i.value = !0;
    }
    async function S() {
      await m("save", "project.summary.save", { id: n.project.id, markdown: $.value }, t.t("总结报告已保存")) && (i.value = !1);
    }
    async function T(z) {
      z && !await u.confirm({
        title: t.t("重新生成总结报告"),
        message: w.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!w.value?.editedAt
      }) || await m("regen", "project.summary.regenerate", { id: n.project.id }, t.t("总结报告已重新生成"));
    }
    async function M() {
      await u.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await m("approve", "project.summary.approve", { id: n.project.id }, t.t("项目已归档"));
    }
    return (z, D) => (e.openBlock(), e.createElementBlock("div", dy, [
      d.value ? (e.openBlock(), e.createElementBlock("p", my, [
        D[4] || (D[4] = e.createElementVNode(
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
        uy,
        e.toDisplayString(z.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : w.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          l.generating ? (e.openBlock(), e.createElementBlock("p", gy, [
            D[8] || (D[8] = e.createElementVNode(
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
          l.project.status === "closing" && l.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", fy, [
            i.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  Vy,
                  e.toDisplayString(z.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
                  1
                  /* TEXT */
                ),
                D[11] || (D[11] = e.createElementVNode(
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
                  onClick: D[2] || (D[2] = (O) => i.value = !1)
                }, e.toDisplayString(z.$t("取消")), 9, hy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || !$.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: S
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
                    e.toDisplayString(z.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, by)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  yy,
                  e.toDisplayString(z.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
                  1
                  /* TEXT */
                ),
                D[10] || (D[10] = e.createElementVNode(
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
                  onClick: p
                }, [
                  D[9] || (D[9] = e.createElementVNode(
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
                ], 8, Ey),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-regen",
                  onClick: D[1] || (D[1] = (O) => T(!0))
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
                    e.toDisplayString(z.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, $y),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-approve",
                  onClick: M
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
                    e.toDisplayString(z.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, Ny)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : l.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", _y, [
            D[12] || (D[12] = e.createElementVNode(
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
          ])) : l.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", By, [
            D[13] || (D[13] = e.createElementVNode(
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
          i.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": D[3] || (D[3] = (O) => $.value = O),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": z.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, wy)), [
            [e.vModelText, $.value]
          ]) : (e.openBlock(), e.createBlock(Pl, {
            key: 5,
            report: w.value,
            "approver-name": I.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          l.generating || c.value && a.value === "regen" ? (e.openBlock(), e.createElementBlock("div", py, [
            D[5] || (D[5] = e.createElementVNode(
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
                e.toDisplayString(k.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", vy, [
            D[7] || (D[7] = e.createElementVNode(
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
                e.toDisplayString(l.isOwner ? z.$t("上次生成可能没成功，点「重新生成」再试一次") : z.$t("等项目负责人重新生成")),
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
              onClick: D[0] || (D[0] = (O) => T(!1))
            }, [
              D[6] || (D[6] = e.createElementVNode(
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
            ], 8, ky)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), Dy = /* @__PURE__ */ ge(Sy, [["__scopeId", "data-v-a7ff6e93"]]), Rl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!Rl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const At = Rl.default, Cy = { class: "mm-pp" }, Ty = {
  key: 0,
  class: "mm-pp__chosen"
}, Iy = ["aria-label", "onClick"], My = { key: 1 }, zy = { class: "mm-pp__search" }, Ay = ["placeholder"], jy = ["aria-multiselectable"], Ly = { class: "mm-pp__dept" }, Fy = ["aria-selected", "disabled", "data-test", "onClick"], Oy = { key: 0 }, Uy = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Py = {
  key: 0,
  class: "mm-pp__empty"
}, Ry = /* @__PURE__ */ e.defineComponent({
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
    const n = l, r = s, u = e.ref(""), o = e.computed(() => {
      const g = n.modelValue;
      return Array.isArray(g) ? g : g ? [g] : [];
    }), c = (g) => o.value.includes(g), a = (g) => n.depts.find((w) => w.id === g)?.name || "", d = e.computed(() => n.people.filter((g) => !g.left)), i = e.computed(() => o.value.map((g) => n.people.find((w) => w.id === g)).filter((g) => !!g)), $ = e.computed(() => {
      const g = [], w = /* @__PURE__ */ new Map();
      for (const I of d.value) {
        if (!Qt(I, a(I.deptId), u.value)) continue;
        const k = w.get(I.deptId) ?? [];
        k.push(I), w.set(I.deptId, k);
      }
      for (const I of n.depts) {
        const k = w.get(I.id);
        k?.length && g.push({ id: I.id, name: I.name, people: k }), w.delete(I.id);
      }
      for (const [I, k] of w) g.push({ id: I, name: a(I) || "—", people: k });
      return g;
    });
    function E(g) {
      if (!n.multiple) {
        r("update:modelValue", g);
        return;
      }
      if (c(g)) {
        if (n.locked?.includes(g)) return;
        r("update:modelValue", o.value.filter((w) => w !== g));
      } else
        r("update:modelValue", [...o.value, g]);
    }
    return (g, w) => (e.openBlock(), e.createElementBlock("div", Cy, [
      l.multiple && i.value.length ? (e.openBlock(), e.createElementBlock("div", Ty, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(i.value, (I) => (e.openBlock(), e.createElementBlock("span", {
            key: I.id,
            class: "mm-pp__chip"
          }, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ background: e.unref(be)(I.name).color }),
                "aria-hidden": "true"
              },
              e.toDisplayString(e.unref(be)(I.name).text),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(I.name) + " ",
              1
              /* TEXT */
            ),
            l.locked?.includes(I.id) ? (e.openBlock(), e.createElementBlock(
              "em",
              My,
              e.toDisplayString(l.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": g.$t("移除 {name}", { name: I.name }),
              onClick: (k) => E(I.id)
            }, [...w[1] || (w[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Iy))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", zy, [
        w[2] || (w[2] = e.createElementVNode(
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
          "onUpdate:modelValue": w[0] || (w[0] = (I) => u.value = I),
          type: "search",
          placeholder: g.$t("搜索姓名、部门")
        }, null, 8, Ay), [
          [e.vModelText, u.value]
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
          e.renderList($.value, (I) => (e.openBlock(), e.createElementBlock("li", {
            key: I.id
          }, [
            e.createElementVNode(
              "p",
              Ly,
              e.toDisplayString(I.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.people, (k) => (e.openBlock(), e.createElementBlock("button", {
                key: k.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: c(k.id) }]),
                "aria-selected": c(k.id),
                disabled: l.locked?.includes(k.id) && c(k.id),
                "data-test": `mm-pp-${k.id}`,
                onClick: (m) => E(k.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(be)(k.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(be)(k.name).text),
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
                  Oy,
                  e.toDisplayString(k.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                c(k.id) ? (e.openBlock(), e.createElementBlock("b", Uy)) : e.createCommentVNode("v-if", !0)
              ], 10, Fy))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        $.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          Py,
          e.toDisplayString(g.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, jy)
    ]));
  }
}), tt = /* @__PURE__ */ ge(Ry, [["__scopeId", "data-v-60f28bb6"]]), qy = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, Hy = { class: "ss-muted" }, Ky = {
  key: 0,
  class: "ss-muted"
}, Wy = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, Gy = ["disabled"], xy = /* @__PURE__ */ e.defineComponent({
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
    const n = l, r = s, u = e.ref([]), o = e.ref([]), c = e.ref([]), a = e.ref(!1), d = e.ref(""), i = e.computed(() => c.value.length !== n.memberIds.length || c.value.some((g) => !n.memberIds.includes(g))), $ = e.computed(() => n.memberIds.filter((g) => !c.value.includes(g)).map((g) => u.value.find((w) => w.id === g)?.name || n.members?.find((w) => w.id === g)?.name || g));
    e.watch(() => n.open, async (g) => {
      if (g) {
        c.value = [...n.memberIds], d.value = "";
        try {
          const w = await se("people.list"), I = (n.members ?? []).filter((k) => !(w?.people ?? []).some((m) => m.id === k.id)).map((k) => ({ ...k, left: !1 }));
          u.value = [...w?.people ?? [], ...I], o.value = w?.depts ?? [];
        } catch (w) {
          d.value = ie.errorMessage(w);
        }
      }
    }, { immediate: !0 });
    async function E() {
      a.value = !0, d.value = "";
      try {
        const g = [.../* @__PURE__ */ new Set([n.ownerId, ...c.value])], w = await se("project.members", { id: n.projectId, memberIds: g });
        r("saved", w);
      } catch (g) {
        d.value = ie.errorMessage(g);
      } finally {
        a.value = !1;
      }
    }
    return (g, w) => (e.openBlock(), e.createBlock(At, {
      open: l.open,
      title: g.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: w[2] || (w[2] = (I) => r("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: w[1] || (w[1] = (I) => r("close"))
          },
          e.toDisplayString(g.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !i.value,
          "data-test": "mm-pm-save",
          onClick: E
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
            e.toDisplayString(g.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, Gy)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", qy, [
          e.createElementVNode(
            "p",
            Hy,
            e.toDisplayString(g.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(tt, {
            modelValue: c.value,
            "onUpdate:modelValue": w[0] || (w[0] = (I) => c.value = I),
            people: u.value,
            depts: o.value,
            locked: [l.ownerId],
            "locked-hint": g.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          $.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            Ky,
            e.toDisplayString(g.$t("将移除：{names}", { names: $.value.join(g.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          d.value ? (e.openBlock(), e.createElementBlock("p", Wy, [
            w[3] || (w[3] = e.createElementVNode(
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
}), Yy = /* @__PURE__ */ ge(xy, [["__scopeId", "data-v-a1802897"]]), Jy = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, Qy = {
  key: 0,
  class: "mm-pd__loading"
}, Xy = {
  key: 1,
  class: "ss-note danger"
}, Zy = { class: "mm-pd__head" }, e1 = { class: "mm-pd__titlerow" }, t1 = ["title"], l1 = ["aria-label"], n1 = ["aria-current"], a1 = ["aria-label", "aria-expanded"], o1 = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, s1 = ["disabled"], r1 = ["disabled"], i1 = { class: "mm-pd__metarow" }, c1 = { class: "mm-pd__meta" }, d1 = ["aria-label"], m1 = ["title", "aria-label"], u1 = ["title"], p1 = {
  key: 0,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, v1 = ["aria-label"], k1 = { class: "ss-muted" }, g1 = { class: "mm-block-list" }, f1 = { class: "t" }, y1 = ["onClick"], E1 = {
  class: "mm-pd__tabs",
  role: "tablist"
}, $1 = ["aria-selected", "data-test", "onClick"], N1 = { key: 0 }, $l = 10, V1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = Ae.useDialog(), o = _e.useNotificationStore(), c = e.ref(null), a = e.ref(!1), d = e.ref(!1), i = e.ref(""), $ = e.ref("gantt"), E = e.ref(""), g = e.ref(null), w = e.ref(!1), I = e.ref(!1), k = e.ref(null), m = e.computed(() => c.value?.project ?? null), p = e.computed(() => m.value ? ai(m.value.status) : 0), S = e.computed(() => !!m.value && m.value.ownerId === fe.value?.me.person?.id), T = e.computed(() => [
      { key: "gantt", title: t.t("甘特图"), count: void 0 },
      { key: "reports", title: t.t("进度报告"), count: m.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]), M = t.listSeparator(), z = e.computed(() => {
      const J = c.value?.members ?? [], U = m.value?.ownerId;
      return [...J.filter((V) => V.id === U), ...J.filter((V) => V.id !== U)];
    }), D = e.computed(() => z.value.length > $l ? z.value.slice(0, $l - 1) : z.value), O = e.computed(() => z.value.slice(D.value.length));
    let A = 0, _ = !1;
    async function y() {
      const J = n.projectId;
      if (!J) return;
      const U = ++A;
      a.value = !0;
      try {
        const V = await se("project.get", { id: J });
        if (_ || U !== A || J !== n.projectId) return;
        c.value = V, r("role", ni(V.project, fe.value?.me.person?.id)), i.value = "";
      } catch (V) {
        !_ && U === A && (i.value = ie.errorMessage(V));
      } finally {
        !_ && U === A && (a.value = !1);
      }
    }
    e.watch(() => n.projectId, () => {
      c.value = null, g.value = null, w.value = !1, I.value = !1, E.value = "", $.value = "gantt", y();
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      y();
    }), e.watch(() => n.focus?.seq, () => {
      n.focus && ($.value = n.focus.tab, E.value = n.focus.reportId || "");
    }, { immediate: !0 });
    async function N() {
      if (!m.value || d.value) return;
      const J = m.value.id;
      if (!(!await u.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || _ || n.projectId !== J)) {
        d.value = !0, i.value = "";
        try {
          const V = await se("project.close", { id: J });
          if (_) return;
          if (n.projectId !== J) {
            r("changed");
            return;
          }
          V?.ok ? (g.value = null, o.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), $.value = "summary") : g.value = si(V?.items), await y(), r("changed");
        } catch (V) {
          !_ && n.projectId === J && (i.value = ie.errorMessage(V));
        } finally {
          _ || (d.value = !1);
        }
      }
    }
    async function F() {
      await y(), r("changed");
    }
    async function L() {
      I.value = !1, o.success(t.t("成员已更新")), await y(), r("changed");
    }
    function Q(J) {
      w.value && k.value && !k.value.contains(J.target) && (w.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", Q)), e.onBeforeUnmount(() => {
      _ = !0, document.removeEventListener("click", Q);
    }), (J, U) => (e.openBlock(), e.createElementBlock("section", Jy, [
      a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", Qy, [
        U[5] || (U[5] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(J.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("p", Xy, [
        U[6] || (U[6] = e.createElementVNode(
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
      c.value && m.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", Zy, [
            e.createElementVNode("div", e1, [
              e.createElementVNode("h3", {
                title: m.value.desc || void 0
              }, e.toDisplayString(m.value.name), 9, t1),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(oi)(m.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(kt)[m.value.status]),
                3
                /* TEXT, CLASS */
              ),
              U[11] || (U[11] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", {
                class: "mm-steps",
                "aria-label": J.$t("项目状态")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(jl), (V, W) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: V },
                    [
                      W > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: W <= p.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: W < p.value, on: W === p.value }]),
                        "aria-current": W === p.value ? "step" : void 0
                      }, [
                        U[7] || (U[7] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(kt)[V]),
                          1
                          /* TEXT */
                        )
                      ], 10, n1)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, l1),
              e.createElementVNode(
                "div",
                {
                  ref_key: "moreEl",
                  ref: k,
                  class: "mm-more"
                },
                [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "mm-more__btn",
                    "aria-label": J.$t("更多"),
                    "aria-expanded": w.value,
                    "data-test": "mm-project-more",
                    onClick: U[0] || (U[0] = e.withModifiers((V) => w.value = !w.value, ["stop"]))
                  }, [...U[8] || (U[8] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, a1),
                  w.value ? (e.openBlock(), e.createElementBlock("div", o1, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !c.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: U[1] || (U[1] = (V) => {
                        w.value = !1, I.value = !0;
                      })
                    }, [
                      U[9] || (U[9] = e.createElementVNode(
                        "i",
                        { class: "ri-team-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(J.$t("编辑成员")),
                        1
                        /* TEXT */
                      )
                    ], 8, s1),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: U[2] || (U[2] = (V) => {
                        w.value = !1, y();
                      })
                    }, [
                      U[10] || (U[10] = e.createElementVNode(
                        "i",
                        { class: "ri-refresh-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(J.$t("刷新")),
                        1
                        /* TEXT */
                      )
                    ])
                  ])) : e.createCommentVNode("v-if", !0)
                ],
                512
                /* NEED_PATCH */
              ),
              c.value.can.close && m.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn primary",
                disabled: d.value,
                "data-test": "mm-project-close",
                onClick: N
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
                  e.toDisplayString(J.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, r1)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 负责人 / 成员数 / 创建时间 + 成员头像（2026-12-02 从概览挪上来） "),
            e.createElementVNode("div", i1, [
              e.createElementVNode(
                "p",
                c1,
                e.toDisplayString(J.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: c.value.ownerName, n: c.value.members.length, date: e.unref(Ht)(m.value.createdAt) })),
                1
                /* TEXT */
              ),
              c.value.members.length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-avs",
                role: "list",
                "aria-label": J.$t("成员"),
                "data-test": "mm-project-members"
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(D.value, (V) => (e.openBlock(), e.createElementBlock("i", {
                    key: V.id,
                    role: "listitem",
                    class: e.normalizeClass({ owner: V.id === m.value.ownerId }),
                    style: e.normalizeStyle({ background: e.unref(be)(V.name).color }),
                    title: V.id === m.value.ownerId ? J.$t("{name}（负责人）", { name: V.name }) : V.name,
                    "aria-label": V.name
                  }, e.toDisplayString(e.unref(be)(V.name).text), 15, m1))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                O.value.length ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  role: "listitem",
                  class: "more",
                  title: O.value.map((V) => V.name).join(e.unref(M)),
                  "data-test": "mm-project-members-more"
                }, "+" + e.toDisplayString(O.value.length), 9, u1)) : e.createCommentVNode("v-if", !0)
              ], 8, d1)) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          g.value ? (e.openBlock(), e.createElementBlock("section", p1, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(J.$t("结项检查未通过，还有 {n} 项未完成", { n: g.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": J.$t("关闭"),
                onClick: U[3] || (U[3] = (V) => g.value = null)
              }, [...U[12] || (U[12] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, v1)
            ]),
            e.createElementVNode(
              "p",
              k1,
              e.toDisplayString(J.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", g1, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(g.value, (V) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${V.kind}-${V.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref($t)(V, c.value.tasks, { canArbitrate: !!c.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref($t)(V, c.value.tasks, { canArbitrate: !!c.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", f1, [
                    e.createTextVNode(
                      e.toDisplayString(V.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      " · " + e.toDisplayString(V.reason),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: (W) => e.unref(Ie)(e.unref($t)(V, c.value.tasks, { canArbitrate: !!c.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref($t)(V, c.value.tasks, { canArbitrate: !!c.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    U[13] || (U[13] = e.createElementVNode(
                      "i",
                      { class: "ri-arrow-right-s-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, y1)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("nav", E1, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(T.value, (V) => (e.openBlock(), e.createElementBlock("button", {
                key: V.key,
                type: "button",
                role: "tab",
                "aria-selected": $.value === V.key,
                class: e.normalizeClass({ on: $.value === V.key }),
                "data-test": `mm-pd-tab-${V.key}`,
                onClick: (W) => $.value = V.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(V.title),
                  1
                  /* TEXT */
                ),
                V.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  N1,
                  e.toDisplayString(V.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, $1))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          $.value === "gantt" ? (e.openBlock(), e.createBlock(Ff, {
            key: 1,
            meetings: c.value.meetings,
            tasks: c.value.tasks
          }, null, 8, ["meetings", "tasks"])) : $.value === "reports" ? (e.openBlock(), e.createBlock(cy, {
            key: 2,
            project: m.value,
            "focus-report-id": E.value,
            "can-generate": c.value.can.generateReport ?? m.value.status !== "archived",
            onChanged: F
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(Dy, {
            key: 3,
            project: m.value,
            can: c.value.can,
            members: c.value.members,
            generating: !!c.value.summaryGenerating,
            "is-owner": S.value,
            onChanged: F
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value && m.value ? (e.openBlock(), e.createBlock(Yy, {
        key: 3,
        open: I.value,
        "project-id": m.value.id,
        "owner-id": m.value.ownerId,
        "member-ids": m.value.memberIds,
        members: c.value.members,
        onClose: U[4] || (U[4] = (V) => I.value = !1),
        onSaved: L
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), h1 = /* @__PURE__ */ ge(V1, [["__scopeId", "data-v-eaf6aae5"]]), b1 = { class: "ss-field" }, _1 = ["placeholder"], B1 = { class: "ss-field" }, w1 = ["placeholder"], S1 = { class: "mm-pcd__cols" }, D1 = { class: "mm-pcd__f" }, C1 = { class: "mm-pcd__f" }, T1 = { class: "ss-muted" }, I1 = {
  key: 0,
  class: "ss-note danger"
}, M1 = ["disabled"], z1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = e.ref([]), o = e.ref([]), c = e.ref(!1), a = e.ref(""), d = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), i = e.computed(() => [.../* @__PURE__ */ new Set([...d.ownerId ? [d.ownerId] : [], ...d.memberIds])]);
    e.watch(() => n.open, async (p) => {
      if (!p) return;
      const S = fe.value?.me.person?.id || "";
      Object.assign(d, { name: "", desc: "", ownerId: S, memberIds: S ? [S] : [] }), a.value = "";
      try {
        const T = await se("people.list");
        u.value = T?.people ?? [], o.value = T?.depts ?? [];
      } catch (T) {
        a.value = ie.errorMessage(T);
      }
    }, { immediate: !0 });
    const $ = e.ref(null);
    let E = !1;
    function g(p) {
      E = !!$.value && p.target instanceof Node && $.value.contains(p.target);
    }
    function w(p) {
      E = p.isComposing || p.keyCode === 229;
    }
    function I() {
      E || r("close");
    }
    function k(p) {
      document.removeEventListener("mousedown", g, !0), document.removeEventListener("keydown", w, !0), E = !1, p && (document.addEventListener("mousedown", g, !0), document.addEventListener("keydown", w, !0));
    }
    e.watch(() => n.open, (p) => k(p), { immediate: !0 }), e.onBeforeUnmount(() => k(!1)), e.watch(() => d.ownerId, (p) => {
      p && !d.memberIds.includes(p) && (d.memberIds = [p, ...d.memberIds]);
    });
    async function m() {
      c.value = !0, a.value = "";
      try {
        const p = await se("project.create", { name: d.name.trim(), desc: d.desc.trim(), ownerId: d.ownerId, memberIds: i.value });
        r("created", p);
      } catch (p) {
        a.value = ie.errorMessage(p);
      } finally {
        c.value = !1;
      }
    }
    return (p, S) => (e.openBlock(), e.createBlock(At, {
      open: l.open,
      title: p.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: I
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: S[4] || (S[4] = (T) => r("close"))
          },
          e.toDisplayString(p.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !d.name.trim() || !d.ownerId,
          "data-test": "mm-pc-submit",
          onClick: m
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
            e.toDisplayString(p.$t("创建项目")),
            1
            /* TEXT */
          )
        ], 8, M1)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode(
          "div",
          {
            ref_key: "formEl",
            ref: $,
            class: "mm-pcd",
            "data-test": "mm-project-create"
          },
          [
            e.createElementVNode("label", b1, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(p.$t("项目名称")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": S[0] || (S[0] = (T) => d.name = T),
                type: "text",
                maxlength: "60",
                placeholder: p.$t("如：A2 量产导入项目"),
                "data-test": "mm-pc-name"
              }, null, 8, _1), [
                [e.vModelText, d.name]
              ])
            ]),
            e.createElementVNode("label", B1, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(p.$t("项目说明")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": S[1] || (S[1] = (T) => d.desc = T),
                rows: "3",
                placeholder: p.$t("项目目标、范围、关键节点"),
                "data-test": "mm-pc-desc"
              }, null, 8, w1), [
                [e.vModelText, d.desc]
              ])
            ]),
            e.createElementVNode("div", S1, [
              e.createElementVNode("div", D1, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(p.$t("项目负责人")),
                  1
                  /* TEXT */
                ),
                e.createVNode(tt, {
                  modelValue: d.ownerId,
                  "onUpdate:modelValue": S[2] || (S[2] = (T) => d.ownerId = T),
                  people: u.value,
                  depts: o.value,
                  multiple: !1,
                  "max-height": 240
                }, null, 8, ["modelValue", "people", "depts"])
              ]),
              e.createElementVNode("div", C1, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(p.$t("项目成员（{n} 人）", { n: i.value.length })),
                  1
                  /* TEXT */
                ),
                e.createVNode(tt, {
                  modelValue: d.memberIds,
                  "onUpdate:modelValue": S[3] || (S[3] = (T) => d.memberIds = T),
                  people: u.value,
                  depts: o.value,
                  locked: d.ownerId ? [d.ownerId] : [],
                  "locked-hint": p.$t("负责人"),
                  "max-height": 240
                }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
              ])
            ]),
            e.createElementVNode(
              "p",
              T1,
              e.toDisplayString(p.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
              1
              /* TEXT */
            ),
            a.value ? (e.openBlock(), e.createElementBlock("p", I1, [
              S[5] || (S[5] = e.createElementVNode(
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
          ],
          512
          /* NEED_PATCH */
        )
      ]),
      _: 1
      /* STABLE */
    }, 8, ["open", "title"]));
  }
}), A1 = /* @__PURE__ */ ge(z1, [["__scopeId", "data-v-d84a7325"]]), j1 = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, L1 = { class: "mm-pagehead" }, F1 = { class: "mm-search" }, O1 = ["placeholder", "aria-label"], U1 = { class: "mm-pagehead__right" }, P1 = ["aria-label"], R1 = ["aria-selected", "data-test", "onClick"], q1 = {
  key: 0,
  class: "ss-note danger"
}, H1 = { class: "mm-projects__grid" }, K1 = { class: "mm-plist" }, W1 = {
  key: 0,
  class: "mm-plist__empty"
}, G1 = {
  key: 1,
  class: "mm-plist__empty"
}, x1 = ["data-test", "onClick"], Y1 = { class: "mm-pcard__top" }, J1 = {
  key: 0,
  class: "mm-pcard__over"
}, Q1 = { class: "mm-pcard__bot" }, X1 = { class: "mm-bar" }, Z1 = { class: "owner" }, eE = { class: "mm-plist__foot" }, tE = { class: "mm-projects__detail" }, lE = {
  key: 1,
  class: "mm-projects__none"
}, nE = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const r = ["active", "closing", "archived"], u = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, o = _e.useNotificationStore(), c = e.ref([]), a = e.ref("active"), d = e.ref(""), i = e.ref(""), $ = e.ref(0), E = e.ref(null), g = e.ref(!1), w = e.ref(!1), I = e.ref(""), k = n;
    function m(V) {
      wt.value = V, k("role", V);
    }
    e.watch(i, (V) => {
      V || m("");
    });
    const p = e.computed(() => Object.fromEntries(r.map((V) => [V, c.value.filter((W) => W.status === V).length]))), S = e.computed(() => {
      const V = d.value.trim().toLowerCase();
      return c.value.filter((W) => W.status === a.value && (!V || `${W.name} ${W.ownerName}`.toLowerCase().includes(V)));
    }), T = (V) => typeof V.rate == "number" && Number.isFinite(V.rate) ? Ge(V.rate) : zl(V.done, V.total);
    async function M() {
      w.value = !0;
      try {
        const V = await se("project.list", {});
        c.value = Array.isArray(V) ? V : [], I.value = "", D();
      } catch (V) {
        I.value = ie.errorMessage(V);
      } finally {
        w.value = !1;
      }
    }
    let z = !0;
    function D() {
      const V = c.value.find((W) => W.id === i.value);
      if (V) {
        V.status !== a.value && (a.value = V.status);
        return;
      }
      if (!(i.value && E.value)) {
        if (z && !p.value[a.value]) {
          const W = r.find((ne) => p.value[ne] > 0);
          W && (a.value = W);
        }
        z = !1, i.value = S.value[0]?.id ?? "";
      }
    }
    e.watch(a, () => {
      S.value.some((V) => V.id === i.value) || (i.value = S.value[0]?.id ?? "");
    });
    function O(V) {
      i.value = V, E.value = null;
    }
    async function A(V) {
      if (c.value.some((W) => W.id === V)) return V;
      for (const W of c.value)
        try {
          const ne = await se("project.get", { id: W.id });
          if (ne?.project?.weeklyReports?.some((oe) => oe.id === V) || ne?.project?.summary?.id === V) return W.id;
        } catch {
        }
      return "";
    }
    async function _() {
      const V = Re.value;
      if (V.tab !== "projects") return;
      const W = ri(V.link);
      if (!W) return;
      let ne = W.projectId || "", oe = W.reportId;
      if (V.link?.kind === "report" && !V.link.anchor && (ne = await A(V.link.id), ne === V.link.id && (oe = void 0)), !ne) {
        o.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const ae = c.value.find((te) => te.id === ne);
      ae && (a.value = ae.status), d.value = "", i.value = ne, E.value = { tab: W.tab, reportId: oe, seq: V.seq };
    }
    e.watch(() => Re.value.seq, () => {
      _();
    });
    async function y(V) {
      g.value = !1, o.success(t.t("项目已创建")), a.value = "active", d.value = "", await M(), V?.id && O(V.id);
    }
    let N = null, F = null, L = 0;
    function Q() {
      N && clearTimeout(N), N = setTimeout(() => {
        N = null, L = Date.now(), M(), $.value += 1;
      }, 250);
    }
    function J() {
      N || Date.now() - L < 800 || Q();
    }
    s({ refresh: J });
    let U = !1;
    return e.onMounted(async () => {
      L = Date.now(), await M(), !U && (await _(), !U && (F = Ke((V) => {
        V.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(V.scope) || Q();
      })));
    }), e.onBeforeUnmount(() => {
      U = !0, F?.(), F = null, N && clearTimeout(N), wt.value = "";
    }), (V, W) => (e.openBlock(), e.createElementBlock("div", j1, [
      e.createCommentVNode(" 顶栏（2026-12-02）：去掉「项目」标题；搜索对齐左侧项目列表，状态筛选对齐右侧详情 "),
      e.createElementVNode("header", L1, [
        e.createElementVNode("label", F1, [
          W[4] || (W[4] = e.createElementVNode(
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
            "onUpdate:modelValue": W[0] || (W[0] = (ne) => d.value = ne),
            type: "search",
            placeholder: V.$t("搜索项目"),
            "aria-label": V.$t("搜索项目"),
            "data-test": "mm-projects-search"
          }, null, 8, O1), [
            [e.vModelText, d.value]
          ])
        ]),
        e.createElementVNode("div", U1, [
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": V.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(r, (ne) => e.createElementVNode("button", {
                key: ne,
                type: "button",
                role: "tab",
                "aria-selected": a.value === ne,
                class: e.normalizeClass({ on: a.value === ne }),
                "data-test": `mm-projects-filter-${ne}`,
                onClick: (oe) => a.value = ne
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(kt)[ne]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(p.value[ne]),
                  1
                  /* TEXT */
                )
              ], 10, R1)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, P1),
          W[6] || (W[6] = e.createElementVNode(
            "span",
            { class: "grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(fe)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            "data-test": "mm-project-new",
            onClick: W[1] || (W[1] = (ne) => g.value = !0)
          }, [
            W[5] || (W[5] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(V.$t("新建项目")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      I.value ? (e.openBlock(), e.createElementBlock("p", q1, [
        W[7] || (W[7] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(I.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", H1, [
        e.createElementVNode("aside", K1, [
          w.value && !c.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            W1,
            e.toDisplayString(V.$t("加载中…")),
            1
            /* TEXT */
          )) : S.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            G1,
            e.toDisplayString(d.value ? V.$t("没有匹配的项目") : u[a.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(S.value, (ne) => (e.openBlock(), e.createElementBlock("button", {
              key: ne.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: ne.id === i.value }]),
              "data-test": `mm-project-card-${ne.id}`,
              onClick: (oe) => O(ne.id)
            }, [
              e.createElementVNode("span", Y1, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(ne.name),
                  1
                  /* TEXT */
                ),
                ne.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  J1,
                  e.toDisplayString(V.$t("逾期 {n}", { n: ne.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", Q1, [
                e.createElementVNode("i", X1, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${T(ne)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(T(ne)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Z1,
                  e.toDisplayString(ne.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, x1))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            eE,
            e.toDisplayString(V.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", tE, [
          i.value ? (e.openBlock(), e.createBlock(h1, {
            key: 0,
            "project-id": i.value,
            "refresh-seq": $.value,
            focus: E.value,
            onChanged: M,
            onRole: m
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", lE, [
            W[9] || (W[9] = e.createElementVNode(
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
              e.toDisplayString(c.value.length ? V.$t("选择左侧的一个项目查看详情") : V.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !c.value.length && e.unref(fe)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: W[2] || (W[2] = (ne) => g.value = !0)
            }, [
              W[8] || (W[8] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(V.$t("新建项目")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]))
        ])
      ]),
      e.createVNode(A1, {
        open: g.value,
        onClose: W[3] || (W[3] = (ne) => g.value = !1),
        onCreated: y
      }, null, 8, ["open"])
    ]));
  }
}), aE = /* @__PURE__ */ ge(nE, [["__scopeId", "data-v-952ccf24"]]), oE = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, sE = { class: "mm-rec__tip" }, rE = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, iE = { class: "mm-rec__bar" }, cE = ["disabled"], dE = {
  key: 0,
  class: "mm-rec__dot"
}, mE = { class: "mm-rec__meter" }, uE = {
  key: 0,
  class: "ss-note warn"
}, pE = ["src"], vE = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, Nl = 10, kE = 15, gE = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(l, { emit: s }) {
    const n = s, r = e.ref("idle"), u = e.ref(0), o = e.ref(0), c = e.ref(""), a = e.ref(""), d = e.ref(!1);
    let i = !1, $ = null, E = null, g = [], w = null, I = 0, k = null, m = 0;
    function p() {
      w && (clearInterval(w), w = null), I && (cancelAnimationFrame(I), I = 0);
      try {
        $?.getTracks().forEach((D) => D.stop());
      } catch {
      }
      $ = null;
      try {
        k?.close();
      } catch {
      }
      k = null, o.value = 0;
    }
    function S() {
      for (const D of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(D)) return D;
        } catch {
        }
      return "";
    }
    async function T() {
      if (d.value || r.value === "recording") return;
      d.value = !0, c.value = "", a.value && (URL.revokeObjectURL(a.value), a.value = ""), n("reset");
      let D;
      try {
        D = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (A) {
        if (d.value = !1, i) return;
        c.value = A?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: A?.message || "-" }), p();
        return;
      }
      if (d.value = !1, i) {
        try {
          D.getTracks().forEach((A) => A.stop());
        } catch {
        }
        return;
      }
      $ = D;
      const O = S();
      try {
        E = O ? new MediaRecorder($, { mimeType: O }) : new MediaRecorder($);
      } catch (A) {
        c.value = t.t("这台电脑不支持录音：{p0}", { p0: A?.message || "-" }), p();
        return;
      }
      g = [], E.ondataavailable = (A) => {
        A.data && A.data.size && g.push(A.data);
      }, E.onstop = () => void z(E?.mimeType || O);
      try {
        k = new AudioContext();
        const A = k.createAnalyser();
        A.fftSize = 1024, k.createMediaStreamSource($).connect(A);
        const _ = new Uint8Array(A.fftSize), y = () => {
          A.getByteTimeDomainData(_);
          let N = 0;
          for (const F of _) N = Math.max(N, Math.abs(F - 128));
          o.value = Math.min(100, Math.round(N / 128 * 140)), I = requestAnimationFrame(y);
        };
        y();
      } catch {
      }
      m = Date.now(), u.value = 0, r.value = "recording", E.start(250), w = setInterval(() => {
        u.value = Math.floor((Date.now() - m) / 1e3), u.value >= kE && M();
      }, 200);
    }
    function M() {
      E && E.state !== "inactive" && E.stop(), w && (clearInterval(w), w = null);
    }
    async function z(D) {
      const O = Math.round((Date.now() - m) / 100) / 10;
      p(), r.value = "done", u.value = Math.round(O);
      const A = new Blob(g, { type: D || "audio/webm" });
      if (!A.size) {
        c.value = t.t("没有录到声音，请重录");
        return;
      }
      a.value = URL.createObjectURL(A);
      const _ = new Uint8Array(await A.arrayBuffer());
      let y = "";
      for (let F = 0; F < _.length; F += 32768) y += String.fromCharCode(..._.subarray(F, F + 32768));
      const N = /ogg/.test(D) ? "ogg" : /mp4/.test(D) ? "m4a" : "webm";
      n("recorded", { data: btoa(y), ext: N, seconds: O });
    }
    return e.onBeforeUnmount(() => {
      i = !0;
      try {
        E && E.state !== "inactive" && E.stop();
      } catch {
      }
      p(), a.value && URL.revokeObjectURL(a.value);
    }), (D, O) => (e.openBlock(), e.createElementBlock("div", oE, [
      e.createElementVNode(
        "p",
        sE,
        e.toDisplayString(D.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        rE,
        e.toDisplayString(l.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", iE, [
        r.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", r.value === "idle" ? "primary" : ""]),
          disabled: l.disabled || d.value,
          "data-test": "mm-rec-start",
          onClick: T
        }, [
          O[0] || (O[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(r.value === "idle" ? D.$t("开始录音") : D.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, cE)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: M
        }, [
          O[1] || (O[1] = e.createElementVNode(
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
            class: e.normalizeClass(["mm-rec__time", { live: r.value === "recording", short: u.value > 0 && u.value < Nl && r.value !== "recording" }])
          },
          [
            r.value === "recording" ? (e.openBlock(), e.createElementBlock("i", dE)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(D.$t("{s} 秒", { s: u.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", mE, [
          e.createElementVNode(
            "b",
            {
              style: e.normalizeStyle({ width: `${o.value}%` })
            },
            null,
            4
            /* STYLE */
          )
        ])
      ]),
      r.value === "done" && u.value < Nl ? (e.openBlock(), e.createElementBlock("p", uE, [
        O[2] || (O[2] = e.createElementVNode(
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
      }, null, 8, pE)) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", vE, [
        O[3] || (O[3] = e.createElementVNode(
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
}), ql = /* @__PURE__ */ ge(gE, [["__scopeId", "data-v-ef0b9931"]]), fE = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, yE = { class: "mm-sp__head" }, EE = { class: "ss-actions" }, $E = ["disabled"], NE = ["disabled", "title"], VE = {
  key: 0,
  class: "ss-note warn"
}, hE = { class: "ss-muted mm-sv__tip" }, bE = {
  key: 2,
  class: "ss-note danger"
}, _E = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, BE = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, wE = { class: "mm-sv__num" }, SE = { class: "mm-sv__bar" }, DE = { class: "mm-bar" }, CE = { class: "mm-sv__tools" }, TE = {
  class: "mm-subtabs",
  role: "tablist"
}, IE = ["aria-selected", "data-test", "onClick"], ME = { class: "mm-search" }, zE = ["placeholder", "aria-label"], AE = { class: "ss-table-wrap" }, jE = { class: "ss-table mm-sv__table" }, LE = { class: "mm-sv__ck" }, FE = ["checked", "disabled", "aria-label", "title"], OE = { class: "num" }, UE = { key: 0 }, PE = {
  colspan: "7",
  class: "mm-sv__empty"
}, RE = ["data-test"], qE = { class: "mm-sv__ck" }, HE = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], KE = ["data-test"], WE = { class: "mm-sv__st" }, GE = ["title"], xE = ["title", "data-test"], YE = ["title", "data-test"], JE = { class: "mono" }, QE = ["data-test"], XE = { class: "mono" }, ZE = { class: "num" }, e$ = ["disabled", "data-test", "onClick"], t$ = ["disabled", "onClick"], l$ = ["disabled", "data-test", "onClick"], n$ = ["disabled", "data-test", "title", "onClick"], a$ = ["disabled", "data-test", "onClick"], o$ = ["disabled", "data-test", "onClick"], s$ = ["disabled", "data-test", "onClick"], r$ = ["disabled", "data-test", "onClick"], i$ = ["disabled", "data-test", "onClick"], c$ = ["onClick"], d$ = { class: "mm-sv__foot" }, m$ = ["aria-label"], u$ = ["disabled", "aria-label"], p$ = ["aria-current", "onClick"], v$ = ["disabled", "aria-label"], k$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, g$ = { class: "mm-sv__f" }, f$ = { class: "mm-sv__f" }, y$ = {
  key: 0,
  class: "ss-muted"
}, E$ = { class: "mm-sv__consent" }, $$ = {
  key: 0,
  class: "ss-note danger"
}, N$ = ["disabled"], V$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, h$ = { class: "mm-sv__f" }, b$ = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, _$ = { class: "mm-sv__consent" }, B$ = ["disabled"], w$ = { key: 0 }, S$ = { key: 1 }, D$ = {
  key: 1,
  class: "ss-note danger"
}, C$ = ["disabled"], T$ = 8, I$ = /* @__PURE__ */ e.defineComponent({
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
    ], n = l, r = Ae.useDialog(), u = _e.useNotificationStore(), o = e.ref([]), c = e.ref(!1), a = e.ref(!1), d = e.ref(""), i = e.ref({}), $ = e.ref(null), E = e.ref("all"), g = e.ref(""), w = e.ref(1), I = e.ref(!1), k = e.reactive({ personId: "", path: "", consent: !1 }), m = e.ref(""), p = e.ref(null), S = e.ref(!1), T = e.reactive({ personId: "", consent: !1, recorded: null }), M = e.ref(""), z = e.computed(() => !!fe.value?.pushChannel || !!fe.value?.wecomConnected), D = e.computed(() => fe.value?.me.person?.id || ""), O = e.computed(() => !!fe.value?.me.isAdmin);
    function A(H) {
      const G = H.collectedBy && H.collectedBy !== H.person.id ? t.t("{name} 代为采集", { name: H.collectedByName || H.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: H.consentBy && H.consentBy !== H.person.id ? H.consentByName || H.consentBy : t.t("本人"), by: G });
    }
    function _(H) {
      const G = H.quality;
      return G ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: G.speechSec, snr: G.snrDb, lv: G.levelDb }) : "";
    }
    function y(H) {
      return (H.samples || []).map((G) => t.t("{title}（{s} 秒）", { title: G.meetingTitle || G.meetingId, s: G.seconds })).join(`
`);
    }
    const N = e.computed(() => fe.value?.pushChannel === "webhook"), F = e.computed(() => o.value.filter((H) => H.status === "collected").length), L = e.computed(() => zl(F.value, o.value.length)), Q = (H) => H === "all" ? o.value.length : o.value.filter((G) => G.status === H).length, J = e.computed(() => o.value.filter((H) => E.value === "all" || H.status === E.value).filter((H) => Qt(H.person, H.deptName, g.value)).sort((H, G) => H.status === G.status ? (G.enrolledAt || 0) - (H.enrolledAt || 0) : H.status === "missing" ? -1 : 1)), U = e.computed(() => Ll(J.value, w.value, T$)), V = e.ref(/* @__PURE__ */ new Set()), W = e.ref(null), ne = e.computed(() => V.value.size > 0), oe = e.computed(() => J.value.filter((H) => !H.left).map((H) => H.person.id)), ae = e.computed(() => Fl(V.value, oe.value));
    e.watch([ae, W], ([H, G]) => {
      G && (G.indeterminate = H === "some");
    }, { immediate: !0 });
    const te = e.computed(() => gl(o.value, V.value)), de = e.computed(() => o.value.filter((H) => !H.left && H.status === "missing").length), x = e.computed(() => ne.value ? t.t("复制所选 {n} 人的链接", { n: te.value.rows.length }) : de.value ? t.t("复制采集链接（未采集 {n} 人）", { n: de.value }) : t.t("复制采集链接")), C = e.computed(() => ne.value ? N.value ? t.t("发到企微群（所选 {n} 人）", { n: te.value.rows.length }) : t.t("推送给所选 {n} 人", { n: te.value.rows.length }) : N.value ? t.t("发送到企微群（未采集 {n} 人）", { n: de.value }) : t.t("推送到企微（未采集 {n} 人）", { n: de.value }));
    function P(H) {
      if (H.left) return;
      const G = new Set(V.value);
      G.has(H.person.id) ? G.delete(H.person.id) : G.add(H.person.id), V.value = G;
    }
    function q() {
      V.value = ii(V.value, oe.value);
    }
    function me() {
      V.value = /* @__PURE__ */ new Set();
    }
    async function pe() {
      c.value = !0;
      try {
        const H = await se("voiceprint.list");
        if (o.value = Array.isArray(H) ? H : [], V.value.size) {
          const G = new Set(o.value.filter((ke) => !ke.left).map((ke) => ke.person.id)), ee = new Set([...V.value].filter((ke) => G.has(ke)));
          ee.size !== V.value.size && (V.value = ee);
        }
        d.value = "";
      } catch (H) {
        d.value = ie.errorMessage(H);
      } finally {
        c.value = !1;
      }
    }
    e.watch(() => n.refreshSeq, () => {
      pe();
    }, { immediate: !0 }), e.watch(() => T.personId, () => {
      T.consent = !1;
    });
    const le = (H) => o.value.find((G) => G.person.id === H)?.person.name || n.people.find((G) => G.id === H)?.name || H, h = e.computed(() => {
      const H = o.value.find((ke) => ke.person.id === T.personId), G = H?.person || n.people.find((ke) => ke.id === T.personId), ee = H?.deptName || n.depts.find((ke) => ke.id === G?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: ee,
        name: G?.name || ""
      });
    });
    async function j() {
      const H = await se("voiceprint.link"), G = {};
      if (H && typeof H == "object" && Array.isArray(H.links))
        for (const $e of H.links) $e?.personId && $e.url && (G[$e.personId] = $e.url);
      const ee = fe.value?.me.person?.id, ke = Mt(H);
      if (ee && ke && !G[ee] && (G[ee] = ke), !Object.keys(G).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return i.value = G, G;
    }
    async function X() {
      a.value = !0, d.value = "";
      try {
        const H = await j(), G = gl(o.value, V.value, { fallbackAll: !0 }), ee = G.rows.filter(($e) => H[$e.person.id]);
        if (!ee.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const ke = ee.map(($e) => `${$e.person.name}${$e.deptName ? ` · ${$e.deptName}` : ""}${t.t("：")}${H[$e.person.id]}`).join(`
`);
        await zt(ke) ? u.success(G.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: ee.length }) : G.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: ee.length }) : t.t("已复制 {n} 人的采集链接", { n: ee.length })) : d.value = t.t("复制失败，请重试");
      } catch (H) {
        d.value = ie.errorMessage(H);
      } finally {
        a.value = !1;
      }
    }
    async function ce(H) {
      a.value = !0, d.value = "";
      try {
        const ee = (i.value[H.person.id] ? i.value : await j())[H.person.id];
        if (!ee) throw new Error(t.t("没拿到 {name} 的采集链接", { name: H.person.name }));
        await zt(ee) && u.success(t.t("已复制 {name} 的采集链接", { name: H.person.name }));
      } catch (G) {
        d.value = ie.errorMessage(G);
      } finally {
        a.value = !1;
      }
    }
    async function ve() {
      const H = te.value, G = H.mode === "picked", ee = G && H.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: H.collected }) : "";
      if (await r.confirm({
        title: N.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: G ? (N.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: H.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: H.rows.length })) + ee : N.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        a.value = !0, d.value = "", $.value = null;
        try {
          const $e = await se(
            "voiceprint.send",
            G ? { personIds: H.rows.map((ze) => ze.person.id) } : void 0
          );
          $.value = { sent: Number($e?.sent) || 0, failed: Array.isArray($e?.failed) ? $e.failed : [] }, $e?.skipped ? u.success(t.t("所有人都已采集过声纹，不用再发")) : $.value.failed.length || u.success($e?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch ($e) {
          d.value = ie.errorMessage($e);
        } finally {
          a.value = !1;
        }
      }
    }
    async function Be(H) {
      if (await r.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: H.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        a.value = !0, d.value = "";
        try {
          await se("voiceprint.delete", { personId: H.person.id }), u.success(t.t("已删除并撤回授权")), await pe();
        } catch (ee) {
          d.value = ie.errorMessage(ee);
        } finally {
          a.value = !1;
        }
      }
    }
    async function we(H) {
      if (await r.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: H.person.name, n: H.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        a.value = !0, d.value = "";
        try {
          await se("voiceprint.samples.clear", { personId: H.person.id }), u.success(t.t("已删除补充样本")), await pe();
        } catch (ee) {
          d.value = ie.errorMessage(ee);
        } finally {
          a.value = !1;
        }
      }
    }
    async function De(H) {
      const G = !H.autoLearn;
      if (!(!G && !await r.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: H.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        a.value = !0, d.value = "";
        try {
          await se("voiceprint.autoLearn.set", { enabled: G, ...H.person.id !== D.value ? { personId: H.person.id } : {} }), u.success(G ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await pe();
        } catch (ee) {
          d.value = ie.errorMessage(ee);
        } finally {
          a.value = !1;
        }
      }
    }
    function ye(H) {
      Object.assign(k, { personId: H, path: "", consent: !1 }), m.value = "", p.value && (p.value.value = ""), I.value = !0;
    }
    function Ee(H) {
      const G = H.target.files?.[0];
      k.path = ui(G), m.value = G && !k.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function Te() {
      a.value = !0, m.value = "";
      try {
        await se("voiceprint.enroll", { personId: k.personId, path: k.path, consent: !0 }), I.value = !1, u.success(t.t("声纹已采集")), await pe();
      } catch (H) {
        m.value = ie.errorMessage(H);
      } finally {
        a.value = !1;
      }
    }
    function he(H) {
      Object.assign(T, { personId: H, consent: !1, recorded: null }), M.value = "", S.value = !0;
    }
    async function Me() {
      if (!(!T.recorded || !T.personId)) {
        a.value = !0, M.value = "";
        try {
          const H = await se("voiceprint.enrollData", {
            personId: T.personId,
            consent: !0,
            data: T.recorded.data,
            ext: T.recorded.ext
          });
          S.value = !1, u.success(H?.seconds ? t.t("声纹已采集（{s} 秒）", { s: H.seconds }) : t.t("声纹已采集")), await pe();
        } catch (H) {
          M.value = ie.errorMessage(H);
        } finally {
          a.value = !1;
        }
      }
    }
    return (H, G) => (e.openBlock(), e.createElementBlock("div", fE, [
      e.createElementVNode("header", yE, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(H.$t("声纹库")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(H.$t("员工在企微里打开采集链接，授权同意后录 10～15 秒，用于会议发言人识别（只在本场参会人中比对）")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", EE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value || ne.value && !te.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: X
          }, [
            G[16] || (G[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(x.value),
              1
              /* TEXT */
            )
          ], 8, $E),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !z.value || ne.value && !te.value.rows.length,
            title: z.value ? "" : H.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: ve
          }, [
            G[17] || (G[17] = e.createElementVNode(
              "i",
              { class: "ri-send-plane-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(C.value),
              1
              /* TEXT */
            )
          ], 8, NE)
        ])
      ]),
      z.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", VE, [
        G[18] || (G[18] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(H.$t("未连接企微：先在「消息推送」里配置企微自建应用或群机器人才能推送；也可以复制采集链接自己发。采集链接要先在「手机端」开启手机页服务。")),
          1
          /* TEXT */
        )
      ])),
      e.createElementVNode(
        "p",
        hE,
        e.toDisplayString(H.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
        1
        /* TEXT */
      ),
      $.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", $.value.failed.length ? "warn" : "ok"]),
          "data-test": "mm-vp-send-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass($.value.failed.length ? "ri-alert-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            " " + e.toDisplayString(H.$t("已推送 {a} 人", { a: $.value.sent })),
            1
            /* TEXT */
          ),
          $.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(H.$t("，{b} 人失败：{names}", { b: $.value.failed.length, names: $.value.failed.slice(0, 6).map((ee) => H.$t("{p0}（{p1}）", { p0: le(ee.personId), p1: e.unref(Se)(ee.error, H.$t("发送失败")) })).join(H.$t("；")) })),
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
      d.value ? (e.openBlock(), e.createElementBlock("p", bE, [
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
      ne.value ? (e.openBlock(), e.createElementBlock("div", _E, [
        G[20] || (G[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(H.$t("已选 {n} 人", { n: te.value.rows.length })),
            1
            /* TEXT */
          ),
          te.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(H.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: te.value.collected })),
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
            onClick: me
          },
          e.toDisplayString(H.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", BE, [
        e.createElementVNode("div", wE, [
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(F.value),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            "/ " + e.toDisplayString(H.$t("{n} 人", { n: o.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(H.$t("已采集")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", SE, [
          e.createElementVNode("i", DE, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${L.value}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(H.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: L.value, n: o.value.length - F.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", CE, [
        e.createElementVNode("nav", TE, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(s, (ee) => e.createElementVNode("button", {
              key: ee.key,
              type: "button",
              role: "tab",
              "aria-selected": E.value === ee.key,
              class: e.normalizeClass({ on: E.value === ee.key }),
              "data-test": `mm-vp-filter-${ee.key}`,
              onClick: (ke) => {
                E.value = ee.key, w.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(ee.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(Q(ee.key)),
                1
                /* TEXT */
              )
            ], 10, IE)),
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
        e.createElementVNode("label", ME, [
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
            "onUpdate:modelValue": G[0] || (G[0] = (ee) => g.value = ee),
            type: "search",
            placeholder: H.$t("搜索员工"),
            "aria-label": H.$t("搜索员工"),
            onInput: G[1] || (G[1] = (ee) => w.value = 1)
          }, null, 40, zE), [
            [e.vModelText, g.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: G[2] || (G[2] = (ee) => he(""))
        }, [
          G[23] || (G[23] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(H.$t("现场录音")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-import",
          onClick: G[3] || (G[3] = (ee) => ye(""))
        }, [
          G[24] || (G[24] = e.createElementVNode(
            "i",
            { class: "ri-upload-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(H.$t("导入录音代为采集")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", AE, [
        e.createElementVNode("table", jE, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", LE, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: W,
                  type: "checkbox",
                  checked: ae.value === "all",
                  disabled: !oe.value.length,
                  "aria-label": H.$t("全选当前筛选结果"),
                  title: H.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: oe.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: q
                }, null, 40, FE)
              ]),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(H.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(H.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(H.$t("状态")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(H.$t("授权时间（个保法单独同意）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(H.$t("采集时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                OE,
                e.toDisplayString(H.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            U.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", UE, [
              e.createElementVNode(
                "td",
                PE,
                e.toDisplayString(c.value ? H.$t("加载中…") : H.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(U.value.rows, (ee) => (e.openBlock(), e.createElementBlock("tr", {
                key: ee.person.id,
                class: e.normalizeClass({ picked: V.value.has(ee.person.id) }),
                "data-test": `mm-vp-row-${ee.person.id}`
              }, [
                e.createElementVNode("td", qE, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: V.value.has(ee.person.id),
                    disabled: !!ee.left,
                    "aria-label": H.$t("选择 {name}", { name: ee.person.name }),
                    title: ee.left ? H.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${ee.person.id}`,
                    onChange: (ke) => P(ee)
                  }, null, 40, HE)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(dt, {
                    name: ee.person.name
                  }, null, 8, ["name"]),
                  ee.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${ee.person.id}`
                  }, e.toDisplayString(H.$t("已离职")), 9, KE)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(ee.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", WE, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", ee.status === "collected" ? "ok" : "warn"]),
                      title: _(ee)
                    }, e.toDisplayString(ee.status === "collected" ? H.$t("已采集") : H.$t("未采集")), 11, GE),
                    ee.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: H.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${ee.person.id}`
                    }, e.toDisplayString(H.$t("建议重录")), 9, xE)) : e.createCommentVNode("v-if", !0),
                    ee.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: H.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${ee.person.id}`
                    }, [
                      G[26] || (G[26] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(ee.extraCount ? H.$t("会议补充 {n} 条", { n: ee.extraCount }) : H.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, YE)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", JE, [
                  e.createTextVNode(
                    e.toDisplayString(ee.consentAt ? e.unref(xe)(ee.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  ee.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${ee.person.id}`
                  }, e.toDisplayString(A(ee)), 9, QE)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  XE,
                  e.toDisplayString(ee.enrolledAt ? e.unref(xe)(ee.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", ZE, [
                  ee.status === "collected" && ee.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: a.value,
                    "data-test": `mm-vp-del-${ee.person.id}`,
                    onClick: (ke) => Be(ee)
                  }, e.toDisplayString(H.$t("删除（已离职）")), 9, e$)) : ee.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      ee.person.id === D.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (ke) => De(ee)
                          }, e.toDisplayString(ee.autoLearn ? H.$t("关闭会议补充") : H.$t("开启会议补充")), 9, t$),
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
                      )) : O.value && ee.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-learn-off-${ee.person.id}`,
                            onClick: (ke) => De(ee)
                          }, e.toDisplayString(H.$t("关闭会议补充")), 9, l$),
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
                      ee.extraCount && (ee.person.id === D.value || O.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-samples-clear-${ee.person.id}`,
                            title: y(ee),
                            onClick: (ke) => we(ee)
                          }, e.toDisplayString(H.$t("删除补充样本")), 9, n$),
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
                      ee.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 3 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-copy-${ee.person.id}`,
                            onClick: (ke) => ce(ee)
                          }, e.toDisplayString(H.$t("复制重录链接")), 9, a$),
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
                        "data-test": `mm-vp-rec-${ee.person.id}`,
                        onClick: (ke) => he(ee.person.id)
                      }, e.toDisplayString(H.$t("现场重录")), 9, o$),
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
                        "data-test": `mm-vp-del-${ee.person.id}`,
                        onClick: (ke) => Be(ee)
                      }, e.toDisplayString(H.$t("删除（撤回授权）")), 9, s$)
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
                        "data-test": `mm-vp-rec-${ee.person.id}`,
                        onClick: (ke) => he(ee.person.id)
                      }, e.toDisplayString(H.$t("现场录音")), 9, r$),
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
                        "data-test": `mm-vp-copy-${ee.person.id}`,
                        onClick: (ke) => ce(ee)
                      }, e.toDisplayString(H.$t("复制链接")), 9, i$),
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
                        onClick: (ke) => ye(ee.person.id)
                      }, e.toDisplayString(H.$t("代为采集")), 9, c$)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, RE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", d$, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(H.$t("共 {n} 人", { n: J.value.length })),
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
        U.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": H.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: U.value.page <= 1,
            "aria-label": H.$t("上一页"),
            onClick: G[4] || (G[4] = (ee) => w.value = U.value.page - 1)
          }, [...G[34] || (G[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, u$),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(U.value.pages, (ee) => (e.openBlock(), e.createElementBlock("button", {
              key: ee,
              type: "button",
              class: e.normalizeClass({ on: ee === U.value.page }),
              "aria-current": ee === U.value.page ? "page" : void 0,
              onClick: (ke) => w.value = ee
            }, e.toDisplayString(ee), 11, p$))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: U.value.page >= U.value.pages,
            "aria-label": H.$t("下一页"),
            onClick: G[5] || (G[5] = (ee) => w.value = U.value.page + 1)
          }, [...G[35] || (G[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, v$)
        ], 8, m$)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(At, {
        open: I.value,
        title: H.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: H.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: G[9] || (G[9] = (ee) => I.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: G[8] || (G[8] = (ee) => I.value = !1)
            },
            e.toDisplayString(H.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !k.personId || !k.path || !k.consent,
            "data-test": "mm-vp-import-submit",
            onClick: Te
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
              e.toDisplayString(H.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, N$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", k$, [
            e.createElementVNode("div", g$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(H.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(tt, {
                modelValue: k.personId,
                "onUpdate:modelValue": G[6] || (G[6] = (ee) => k.personId = ee),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", f$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(H.$t("录音文件")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "input",
                {
                  ref_key: "fileEl",
                  ref: p,
                  type: "file",
                  accept: ".mp3,.m4a,.wav,.aac,.amr,.flac,.ogg,.opus,.wma,.webm,.caf,.aiff,audio/*",
                  "data-test": "mm-vp-file",
                  onChange: Ee
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              k.path ? (e.openBlock(), e.createElementBlock(
                "small",
                y$,
                e.toDisplayString(k.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", E$, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": G[7] || (G[7] = (ee) => k.consent = ee),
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
                e.toDisplayString(H.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            m.value ? (e.openBlock(), e.createElementBlock("p", $$, [
              G[37] || (G[37] = e.createElementVNode(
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
            ])) : e.createCommentVNode("v-if", !0)
          ])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["open", "title", "description"]),
      e.createVNode(At, {
        open: S.value,
        title: H.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: H.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: G[15] || (G[15] = (ee) => S.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: G[14] || (G[14] = (ee) => S.value = !1)
            },
            e.toDisplayString(H.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !T.personId || !T.recorded || !T.consent,
            "data-test": "mm-vp-rec-submit",
            onClick: Me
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
              e.toDisplayString(H.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, C$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", V$, [
            e.createElementVNode("div", h$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(H.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(tt, {
                modelValue: T.personId,
                "onUpdate:modelValue": G[10] || (G[10] = (ee) => T.personId = ee),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              T.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                b$,
                e.toDisplayString(H.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            S.value ? (e.openBlock(), e.createBlock(ql, {
              key: 0,
              script: h.value,
              disabled: a.value,
              onRecorded: G[11] || (G[11] = (ee) => T.recorded = ee),
              onReset: G[12] || (G[12] = (ee) => T.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", _$, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": G[13] || (G[13] = (ee) => T.consent = ee),
                type: "checkbox",
                disabled: !T.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, B$), [
                [e.vModelCheckbox, T.consent]
              ]),
              T.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                S$,
                e.toDisplayString(T.personId === D.value ? H.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : H.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                w$,
                e.toDisplayString(H.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            M.value ? (e.openBlock(), e.createElementBlock("p", D$, [
              G[38] || (G[38] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(M.value),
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
}), M$ = /* @__PURE__ */ ge(I$, [["__scopeId", "data-v-69ad4877"]]), z$ = {
  class: "mm-so",
  "data-test": "mm-org"
}, A$ = { class: "mm-sp__head" }, j$ = { class: "ss-actions" }, L$ = ["disabled"], F$ = ["disabled"], O$ = {
  key: 0,
  class: "ss-note warn"
}, U$ = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, P$ = {
  key: 2,
  class: "ss-note danger"
}, R$ = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, q$ = { class: "mm-so__lasthead" }, H$ = {
  key: 0,
  class: "ss-chip bad"
}, K$ = {
  key: 0,
  class: "ss-note danger"
}, W$ = { class: "mm-so__diff" }, G$ = ["disabled", "aria-expanded", "onClick"], x$ = {
  key: 1,
  class: "mm-so__names"
}, Y$ = {
  key: 4,
  class: "ss-muted"
}, J$ = { class: "mm-so__cols" }, Q$ = ["aria-label"], X$ = { class: "mm-so__cap" }, Z$ = ["data-test", "onClick"], eN = {
  key: 0,
  class: "ss-muted"
}, tN = { class: "ss-table-wrap" }, lN = { class: "ss-table" }, nN = { key: 0 }, aN = {
  colspan: "7",
  class: "mm-so__empty"
}, oN = ["data-test"], sN = ["placeholder"], rN = ["placeholder"], iN = { class: "mm-so__ops" }, cN = ["disabled", "onClick"], dN = ["title"], mN = { class: "mono" }, uN = { class: "mm-so__ops" }, pN = ["data-test", "onClick"], vN = /* @__PURE__ */ e.defineComponent({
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
    ], r = l, u = s, o = _e.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.ref(null), i = e.ref(""), $ = e.ref(""), E = e.computed(() => !!fe.value?.wecomConnected), g = (y) => fe.value?.org.source !== "demo" || !!y.wecomIdManual, w = (y) => y.mobile || y.wecomUserId && g(y) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), I = e.ref(""), k = e.reactive({ mobile: "", wecomUserId: "" });
    function m(y) {
      I.value = y.id, k.mobile = y.mobile || "", k.wecomUserId = y.wecomUserId && g(y) ? y.wecomUserId : "";
    }
    async function p(y) {
      c.value = !0, a.value = "";
      try {
        const N = { personId: y.id, mobile: k.mobile.trim() };
        (k.wecomUserId.trim() || g(y)) && (N.wecomUserId = k.wecomUserId.trim()), await se("org.person.contact", N), I.value = "", o.success(t.t("已保存")), u("changed");
      } catch (N) {
        a.value = ie.errorMessage(N);
      } finally {
        c.value = !1;
      }
    }
    async function S() {
      c.value = !0, a.value = "";
      try {
        const y = await se("org.importFile");
        if (!y) return;
        d.value = y, o.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: y.added.length, b: y.changed.length, c: y.left.length })), u("changed");
      } catch (y) {
        a.value = ie.errorMessage(y);
      } finally {
        c.value = !1;
      }
    }
    const T = e.computed(() => d.value ?? fe.value?.org.lastSync ?? null), M = e.computed(() => r.people.filter((y) => y.deptId === $.value && !y.left)), z = (y) => r.people.find((N) => N.id === y)?.name || y, D = (y) => r.people.filter((N) => N.deptId === y && !N.left).length, O = (y) => y.leaderIds.map(z).join(t.t("、")), A = (y) => {
      const N = r.depts.find((F) => F.id === $.value);
      return N ? N.leaderIds.indexOf(y) + 1 : 0;
    };
    e.watch(() => r.depts, (y) => {
      y.some((N) => N.id === $.value) || ($.value = y[0]?.id ?? "");
    }, { immediate: !0 });
    async function _() {
      c.value = !0, a.value = "";
      try {
        const y = await se("org.sync");
        d.value = y, y?.error ? a.value = Se(y.error, t.t("同步出错")) : o.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: y?.added?.length ?? 0, b: y?.changed?.length ?? 0, c: y?.left?.length ?? 0 })), u("changed");
      } catch (y) {
        a.value = ie.errorMessage(y);
      } finally {
        c.value = !1;
      }
    }
    return (y, N) => (e.openBlock(), e.createElementBlock("div", z$, [
      e.createElementVNode("header", A$, [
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
              onClick: N[0] || (N[0] = (F) => e.unref(je)(e.unref(He).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(y.$t("去企微后台导出")) + " ",
                1
                /* TEXT */
              ),
              N[4] || (N[4] = e.createElementVNode(
                "i",
                { class: "ri-external-link-line" },
                null,
                -1
                /* CACHED */
              ))
            ])
          ])
        ]),
        e.createElementVNode("div", j$, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-org-import",
            onClick: S
          }, [
            N[5] || (N[5] = e.createElementVNode(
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
          ], 8, L$),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: c.value,
            "data-test": "mm-org-sync",
            onClick: _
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
              e.toDisplayString(y.$t("立即同步")),
              1
              /* TEXT */
            )
          ], 8, F$)
        ])
      ]),
      E.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", O$, [
        N[6] || (N[6] = e.createElementVNode(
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
      T.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", U$, [
        N[7] || (N[7] = e.createElementVNode(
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
            e.renderList(T.value.warnings, (F, L) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: L },
              e.toDisplayString(F),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", P$, [
        N[8] || (N[8] = e.createElementVNode(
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
      T.value ? (e.openBlock(), e.createElementBlock("section", R$, [
        e.createElementVNode("div", q$, [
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
            e.toDisplayString(e.unref(xe)(T.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(y.$t("操作人 {name}", { name: z(T.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", T.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(T.value.source === "wecom" ? y.$t("企微通讯录") : T.value.source === "import" ? y.$t("导入的通讯录") : y.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          T.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            H$,
            e.toDisplayString(y.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        T.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          K$,
          e.toDisplayString(e.unref(Se)(T.value.error, y.$t("同步出错"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", W$, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n, (F) => e.createElementVNode(
              "li",
              {
                key: F.key,
                class: e.normalizeClass(F.key)
              },
              [
                e.createElementVNode("button", {
                  type: "button",
                  disabled: !T.value[F.key].length,
                  "aria-expanded": i.value === F.key,
                  onClick: (L) => i.value = i.value === F.key ? "" : F.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(T.value[F.key].length),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(F.title),
                    1
                    /* TEXT */
                  )
                ], 8, G$)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        i.value && T.value[i.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          x$,
          e.toDisplayString(T.value[i.value].map(z).join(y.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        Y$,
        e.toDisplayString(y.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", J$, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": y.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            X$,
            e.toDisplayString(y.$t("部门（{n}）", { n: l.depts.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l.depts, (F) => (e.openBlock(), e.createElementBlock("button", {
              key: F.id,
              type: "button",
              class: e.normalizeClass({ on: $.value === F.id }),
              "data-test": `mm-org-dept-${F.id}`,
              onClick: (L) => $.value = F.id
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(F.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(y.$t("{n} 人", { n: D(F.id) })) + " · " + e.toDisplayString(y.$t("负责人 {names}", { names: O(F) || "—" })),
                1
                /* TEXT */
              )
            ], 10, Z$))),
            128
            /* KEYED_FRAGMENT */
          )),
          l.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            eN,
            e.toDisplayString(y.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, Q$),
        e.createElementVNode("div", tN, [
          e.createElementVNode("table", lN, [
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
                N[9] || (N[9] = e.createElementVNode(
                  "th",
                  null,
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createElementVNode("tbody", null, [
              M.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", nN, [
                e.createElementVNode(
                  "td",
                  aN,
                  e.toDisplayString(y.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(M.value, (F) => (e.openBlock(), e.createElementBlock("tr", {
                  key: F.id,
                  "data-test": `mm-org-row-${F.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(dt, {
                      name: F.name
                    }, null, 8, ["name"])
                  ]),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(F.title || "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(F.leaderId ? z(F.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    A(F.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", A(F.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(A(F.id) === 1 ? y.$t("第一负责人") : y.$t("负责人 {n}", { n: A(F.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  I.value === F.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": N[1] || (N[1] = (L) => k.wecomUserId = L),
                          class: "mm-so__in mono",
                          placeholder: y.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, sN), [
                          [e.vModelText, k.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": N[2] || (N[2] = (L) => k.mobile = L),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: y.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, rN), [
                          [e.vModelText, k.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", iN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: c.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (L) => p(F)
                        }, e.toDisplayString(y.$t("保存")), 9, cN),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: N[3] || (N[3] = (L) => I.value = "")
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
                        title: w(F)
                      }, e.toDisplayString(F.wecomUserId && g(F) ? F.wecomUserId : "—"), 9, dN),
                      e.createElementVNode(
                        "td",
                        mN,
                        e.toDisplayString(F.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", uN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${F.id}`,
                          onClick: (L) => m(F)
                        }, e.toDisplayString(y.$t("编辑")), 9, pN)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, oN))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), kN = /* @__PURE__ */ ge(vN, [["__scopeId", "data-v-2128e70b"]]), gN = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, fN = { class: "mm-sp__head" }, yN = {
  key: 0,
  class: "ss-note danger"
}, EN = { class: "mm-sr__cols" }, $N = { class: "mm-sr__card" }, NN = { class: "ss-muted" }, VN = { class: "mm-sr__card" }, hN = { class: "ss-muted" }, bN = {
  key: 1,
  class: "ss-note warn"
}, _N = { class: "ss-actions" }, BN = ["disabled"], wN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = Ae.useDialog(), o = _e.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.reactive({ adminIds: [], projectCreatorIds: [] }), i = (m, p) => m.length === p.length && m.every((S) => p.includes(S)), $ = e.computed(() => !i(d.adminIds, n.settings.adminIds) || !i(d.projectCreatorIds, n.settings.projectCreatorIds)), E = e.computed(() => fe.value?.me.person?.id || ""), g = e.computed(() => !!E.value && n.settings.adminIds.includes(E.value) && !d.adminIds.includes(E.value));
    let w = { adminIds: [...n.settings.adminIds], projectCreatorIds: [...n.settings.projectCreatorIds] };
    function I() {
      w = { adminIds: [...n.settings.adminIds], projectCreatorIds: [...n.settings.projectCreatorIds] }, d.adminIds = [...w.adminIds], d.projectCreatorIds = [...w.projectCreatorIds];
    }
    I(), e.watch(() => n.settings, (m) => {
      const p = { adminIds: [...m.adminIds], projectCreatorIds: [...m.projectCreatorIds] };
      for (const S of ["adminIds", "projectCreatorIds"]) i(d[S], w[S]) && (d[S] = [...p[S]]);
      w = p;
    });
    async function k() {
      if (!(g.value && !await u.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        c.value = !0, a.value = "";
        try {
          const m = await se("settings.save", { patch: { adminIds: d.adminIds, projectCreatorIds: d.projectCreatorIds } });
          w = { adminIds: [...d.adminIds], projectCreatorIds: [...d.projectCreatorIds] }, o.success(t.t("角色权限已保存")), r("saved", m);
        } catch (m) {
          a.value = ie.errorMessage(m);
        } finally {
          c.value = !1;
        }
      }
    }
    return (m, p) => (e.openBlock(), e.createElementBlock("div", gN, [
      e.createElementVNode("header", fN, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(m.$t("角色权限")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(m.$t("菜单对所有人相同，按钮按角色显示。系统级角色只有两类：管理员（系统设置、切换当前身份）和可新建项目的人；项目负责人、主持人、发言人、任务负责人、部门负责人都按项目 / 会议自动产生。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", yN, [
        p[2] || (p[2] = e.createElementVNode(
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
      e.createElementVNode("div", EN, [
        e.createElementVNode("section", $N, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(m.$t("管理员（{n}）", { n: d.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            NN,
            e.toDisplayString(m.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(tt, {
            modelValue: d.adminIds,
            "onUpdate:modelValue": p[0] || (p[0] = (S) => d.adminIds = S),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", VN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(m.$t("可新建项目的人（{n}）", { n: d.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            hN,
            e.toDisplayString(m.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(tt, {
            modelValue: d.projectCreatorIds,
            "onUpdate:modelValue": p[1] || (p[1] = (S) => d.projectCreatorIds = S),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      g.value ? (e.openBlock(), e.createElementBlock("p", bN, [
        p[3] || (p[3] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(m.$t("你把自己从管理员里去掉了：保存后将无法再进入系统设置。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", _N, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !$.value || !d.adminIds.length,
          "data-test": "mm-roles-save",
          onClick: k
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
            e.toDisplayString(m.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, BN),
        $.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: I
          },
          e.toDisplayString(m.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), SN = /* @__PURE__ */ ge(wN, [["__scopeId", "data-v-5a57acc8"]]), DN = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, CN = ["aria-label"], TN = ["aria-checked"], IN = ["aria-checked"], MN = {
  key: 0,
  class: "ss-muted"
}, zN = { class: "mm-asr__tag" }, AN = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, jN = { class: "mm-asr__facts" }, LN = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, FN = { class: "mm-asr__act" }, ON = ["disabled"], UN = { key: 0 }, PN = ["disabled"], RN = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, qN = { class: "ss-table-wrap" }, HN = { class: "ss-table mm-asr__table" }, KN = { class: "num" }, WN = { class: "num" }, GN = { class: "num" }, xN = { class: "num" }, YN = { class: "num" }, JN = ["data-test"], QN = { class: "num" }, XN = { class: "num" }, ZN = { class: "num" }, eV = { class: "num" }, tV = { class: "num" }, lV = { class: "mm-asr__cell-act" }, nV = { class: "ss-chip ok" }, aV = ["disabled", "data-test", "onClick"], oV = ["disabled", "data-test", "onClick"], sV = {
  key: 2,
  class: "ss-muted"
}, rV = { class: "ss-muted mm-asr__src" }, iV = { class: "ss-field mm-asr__pref" }, cV = { value: "auto" }, dV = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, mV = { class: "ss-field" }, uV = { value: "dashscope" }, pV = { value: "siliconflow" }, vV = { value: "custom" }, kV = { class: "ss-field" }, gV = { class: "ss-field" }, fV = { id: "mm-asr-models" }, yV = ["value"], EV = { class: "ss-field" }, $V = {
  key: 0,
  class: "mm-asr__set"
}, NV = { class: "mm-asr__secret" }, VV = ["type", "placeholder"], hV = ["title"], bV = { class: "ss-note info" }, _V = { class: "mm-asr__act" }, BV = ["disabled"], wV = ["disabled"], SV = ["disabled"], DV = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, CV = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, TV = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, IV = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(l, { expose: s, emit: n }) {
    const r = n, u = _e.useNotificationStore(), o = e.ref(null), c = e.ref(!1), a = e.ref(!1), d = e.ref(""), i = e.ref(""), $ = e.ref(""), E = e.ref(""), g = e.ref(null), w = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), I = e.ref("local"), k = e.ref("auto"), m = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), p = e.ref(!1), S = e.ref(""), T = e.ref(!1), M = e.computed(() => o.value?.asr.presets ?? []), z = e.computed(() => M.value.find((h) => h.id === m.provider)), D = e.computed(() => z.value?.models ?? []), O = e.computed(() => z.value?.keyUrl || ""), A = e.computed(() => !!o.value?.models.asrReady), _ = e.computed(() => o.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), y = e.computed(() => {
      const h = o.value?.recommend, j = o.value?.hardware;
      if (!h?.downgradeReason || !j) return "";
      const X = h.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: j.memGb }) : h.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: j.cores }) : t.t("磁盘只剩 {n} GB", { n: j.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: X });
    }), N = e.computed(() => {
      const h = o.value;
      if (!h) return [];
      const j = h.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: j ? t.t("约 {n} 分钟", { n: j.firered }) : "—", size: "1.2 GB", ready: !!h.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: j ? t.t("约 {n} 分钟", { n: j.sensevoice }) : "—", size: "228 MB", ready: !!h.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: h.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function F(h) {
      const j = h.asr.cloud, X = j?.provider ?? "dashscope", ce = h.asr.presets.find((ve) => ve.id === X);
      return { mode: h.asr.mode, localModel: h.asr.localModel, cloud: { provider: X, baseUrl: j?.baseUrl ?? ce?.baseUrl ?? "", model: j?.model ?? ce?.models[0] ?? "", apiKey: "" } };
    }
    function L(h) {
      const j = F(h);
      I.value = j.mode, k.value = j.localModel, Object.assign(m, j.cloud);
    }
    function Q(h) {
      const j = F(h);
      return I.value !== j.mode || k.value !== j.localModel || m.provider !== j.cloud.provider || m.baseUrl !== j.cloud.baseUrl || m.model !== j.cloud.model || m.apiKey !== "";
    }
    function J(h) {
      if (!h) return;
      const j = h.activeId && w.has(h.activeId) ? h.activeId : (h.queue || []).find((ce) => w.has(ce)) || "", X = !!$.value;
      $.value = j, j ? (E.value = h.line || t.t("正在下载…"), g.value = typeof h.percent == "number" ? h.percent : null, i.value = "") : (g.value = null, h.error ? (i.value = Se(h.error, t.t("下载失败")), E.value = "") : X && (E.value = h.line || t.t("下载完成")));
    }
    async function U() {
      c.value = !0;
      try {
        const h = o.value, j = await se("setup.status"), X = !!h && Q(h);
        o.value = j, j && (X || L(j), J(j.modelDownload)), j?.modelDownload?.error || (i.value = "");
      } catch (h) {
        i.value = ie.errorMessage(h);
      } finally {
        c.value = !1;
      }
    }
    async function V(h, j) {
      a.value = !0, d.value = h, i.value = "";
      try {
        await j();
      } catch (X) {
        i.value = ie.errorMessage(X);
      } finally {
        a.value = !1, d.value = "";
      }
    }
    function W(h) {
      if (S.value = "", h === "cloud") {
        I.value = "cloud";
        return;
      }
      I.value = "local", o.value?.asr.mode !== "local" && ne();
    }
    function ne() {
      return V("mode", async () => {
        const h = await se("asr.mode.save", { mode: I.value === "cloud" ? "cloud" : "local", localModel: k.value });
        o.value && h && (o.value.asr = h), r("changed");
      });
    }
    function oe() {
      const h = z.value;
      m.baseUrl = h?.baseUrl ?? "", m.model = h?.models[0] ?? "", S.value = "";
    }
    function ae() {
      return { provider: m.provider, baseUrl: m.baseUrl.trim(), model: m.model.trim(), apiKey: m.apiKey.trim() };
    }
    function te() {
      return S.value = "", V("test", async () => {
        const h = await se("asr.cloud.test", ae());
        T.value = !!h?.ok, S.value = h?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: h.ms ?? 0 }) : Se(h?.error, t.t("连接失败"));
      });
    }
    function de() {
      return V("save", async () => {
        await se("asr.cloud.save", ae());
        const h = await se("asr.mode.save", { mode: "cloud", localModel: k.value });
        o.value && h && (o.value.asr = h), m.apiKey = "", p.value = !1, u.success(t.t("已改为在线接口转写")), r("changed");
      });
    }
    async function x() {
      if (await We(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。"), { danger: !0 }))
        return V("clear", async () => {
          const h = await se("asr.cloud.save", { clear: !0 });
          o.value && h && (o.value.asr = h, L(o.value)), r("changed");
        });
    }
    async function C() {
      if (p.value) {
        p.value = !1;
        return;
      }
      if (!m.apiKey && o.value?.asr.cloud?.hasKey)
        try {
          m.apiKey = (await se("asr.cloud.reveal"))?.apiKey || "";
        } catch (h) {
          i.value = ie.errorMessage(h);
          return;
        }
      p.value = !0;
    }
    function P() {
      je(O.value);
    }
    const q = () => window.electronAPI?.pyExt;
    async function me(h, j = !1) {
      const X = j ? [...h] : h.filter((ve) => !(ve === "asr-meeting-firered2" && o.value?.models.fireRed) && !(ve === "asr-meeting-sensevoice" && o.value?.models.senseVoice));
      if (!X.length) {
        E.value = t.t("下载完成"), r("changed");
        return;
      }
      i.value = "", $.value = X[0], g.value = 0, E.value = t.t("开始下载…");
      try {
        const ve = await se("model.download.start", { ids: X, ...j ? { force: !0 } : {} });
        J(ve);
        return;
      } catch (ve) {
        if (!/未知操作|unexpected action/i.test(ht(ve))) {
          $.value = "", g.value = null, i.value = ie.errorMessage(ve);
          return;
        }
      }
      const ce = q();
      if (!ce?.install) {
        $.value = "", g.value = null, i.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const ve of X) {
          $.value = ve, E.value = t.t("开始下载…"), j && ce.remove && await ce.remove(ve);
          const Be = await ce.install(ve);
          if (!Be?.ok) {
            i.value = Se(Be?.error, t.t("下载失败"));
            break;
          }
          await U();
        }
        i.value || (E.value = t.t("下载完成")), r("changed");
      } catch (ve) {
        i.value = ie.errorMessage(ve);
      } finally {
        $.value = "", g.value = null;
      }
    }
    let pe = null, le = null;
    return e.onMounted(() => {
      U(), le = Ke((j) => {
        if (j.type !== "model_download") return;
        const X = $.value;
        J(j.status), X && !$.value && U().then(() => r("changed"));
      });
      const h = q();
      h?.onInstallProgress && (pe = h.onInstallProgress((j) => {
        j?.id && j.id === $.value && j.line && (E.value = String(j.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        pe?.();
      } catch {
      }
      try {
        le?.();
      } catch {
      }
    }), s({ reload: U }), (h, j) => (e.openBlock(), e.createElementBlock("section", DN, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": h.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": I.value !== "cloud",
          class: e.normalizeClass({ on: I.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: j[0] || (j[0] = (X) => W("local"))
        }, [
          j[10] || (j[10] = e.createElementVNode(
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
              e.toDisplayString(h.$t("本机模型")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(h.$t("推荐 · 录音不出这台电脑")),
              1
              /* TEXT */
            )
          ])
        ], 10, TN),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": I.value === "cloud",
          class: e.normalizeClass({ on: I.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: j[1] || (j[1] = (X) => W("cloud"))
        }, [
          j[11] || (j[11] = e.createElementVNode(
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
              e.toDisplayString(h.$t("在线接口")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(h.$t("填自己的语音识别 API")),
              1
              /* TEXT */
            )
          ])
        ], 10, IN)
      ], 8, CN),
      c.value && !o.value ? (e.openBlock(), e.createElementBlock("p", MN, [
        j[12] || (j[12] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          " " + e.toDisplayString(h.$t("正在检测这台电脑…")),
          1
          /* TEXT */
        )
      ])) : o.value && I.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode(
            "article",
            {
              class: e.normalizeClass(["mm-asr__best", { ready: A.value }]),
              "data-test": "mm-asr-best"
            },
            [
              e.createElementVNode("header", null, [
                e.createElementVNode("span", zN, [
                  j[13] || (j[13] = e.createElementVNode(
                    "i",
                    { class: "ri-medal-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(h.$t("为这台电脑推荐")),
                    1
                    /* TEXT */
                  )
                ]),
                A.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  AN,
                  e.toDisplayString(h.$t("已就绪")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(_.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(_.value.desc),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", jN, [
                e.createElementVNode("li", null, [
                  j[14] || (j[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(h.$t("约 {n} MB", { n: o.value.recommend.sizeMb })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  j[15] || (j[15] = e.createElementVNode(
                    "i",
                    { class: "ri-timer-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(h.$t("1 小时录音约 {n} 分钟", { n: o.value.recommend.estMinPerHour })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  j[16] || (j[16] = e.createElementVNode(
                    "i",
                    { class: "ri-shield-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(h.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              o.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", LN, [
                j[17] || (j[17] = e.createElementVNode(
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
              e.createElementVNode("div", FN, [
                A.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!$.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: j[3] || (j[3] = (X) => me(o.value.recommend.installIds, !0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass($.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(h.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, PN)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!$.value,
                      "data-test": "mm-asr-best-install",
                      onClick: j[2] || (j[2] = (X) => me(o.value.recommend.installIds))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass($.value ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(h.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, ON),
                    o.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      UN,
                      e.toDisplayString(h.$t("会依次下载 SenseVoice（嘈杂片段的兜底）和 FireRedASR2")),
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
          e.createElementVNode("details", RN, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(h.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", qN, [
              e.createElementVNode("table", HN, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(h.$t("模型")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      KN,
                      e.toDisplayString(h.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      WN,
                      e.toDisplayString(h.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      GN,
                      e.toDisplayString(h.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      xN,
                      e.toDisplayString(h.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      YN,
                      e.toDisplayString(h.$t("体积")),
                      1
                      /* TEXT */
                    ),
                    j[18] || (j[18] = e.createElementVNode(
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
                    e.renderList(N.value, (X) => (e.openBlock(), e.createElementBlock("tr", {
                      key: X.key,
                      "data-test": `mm-asr-row-${X.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(X.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(X.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        QN,
                        e.toDisplayString(X.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        XN,
                        e.toDisplayString(X.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        ZN,
                        e.toDisplayString(X.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        eV,
                        e.toDisplayString(X.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        tV,
                        e.toDisplayString(X.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", lV, [
                        X.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              nV,
                              e.toDisplayString(h.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            X.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!$.value,
                              "data-test": `mm-asr-reinstall-${X.key}`,
                              onClick: (ce) => me([X.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass($.value === X.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(h.$t("重新下载")),
                                1
                                /* TEXT */
                              )
                            ], 8, aV)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : X.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!$.value,
                          "data-test": `mm-asr-install-${X.key}`,
                          onClick: (ce) => me([X.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass($.value === X.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(h.$t("下载")),
                            1
                            /* TEXT */
                          )
                        ], 8, oV)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          sV,
                          e.toDisplayString(h.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, JN))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              rV,
              e.toDisplayString(h.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", iV, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(h.$t("转写时用")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": j[4] || (j[4] = (X) => k.value = X),
                  "data-test": "mm-asr-pref",
                  onChange: j[5] || (j[5] = (X) => ne())
                },
                [
                  e.createElementVNode(
                    "option",
                    cV,
                    e.toDisplayString(h.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
                    1
                    /* TEXT */
                  ),
                  j[19] || (j[19] = e.createElementVNode(
                    "option",
                    { value: "firered" },
                    "FireRedASR2",
                    -1
                    /* CACHED */
                  )),
                  j[20] || (j[20] = e.createElementVNode(
                    "option",
                    { value: "sensevoice" },
                    "SenseVoice",
                    -1
                    /* CACHED */
                  )),
                  j[21] || (j[21] = e.createElementVNode(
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
      )) : o.value && I.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", dV, [
        e.createElementVNode("label", mV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(h.$t("服务商")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": j[6] || (j[6] = (X) => m.provider = X),
              "data-test": "mm-asr-cloud-provider",
              onChange: oe
            },
            [
              e.createElementVNode(
                "option",
                uV,
                e.toDisplayString(h.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                pV,
                e.toDisplayString(h.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
                1
                /* TEXT */
              ),
              j[22] || (j[22] = e.createElementVNode(
                "option",
                { value: "openai" },
                "OpenAI",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "option",
                vV,
                e.toDisplayString(h.$t("其他（OpenAI 兼容接口）")),
                1
                /* TEXT */
              )
            ],
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [e.vModelSelect, m.provider]
          ])
        ]),
        e.createElementVNode("label", kV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(h.$t("接口地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": j[7] || (j[7] = (X) => m.baseUrl = X),
              type: "url",
              spellcheck: "false",
              placeholder: "https://…/v1",
              "data-test": "mm-asr-cloud-url"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, m.baseUrl]
          ])
        ]),
        e.createElementVNode("label", gV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(h.$t("模型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": j[8] || (j[8] = (X) => m.model = X),
              type: "text",
              spellcheck: "false",
              list: "mm-asr-models",
              "data-test": "mm-asr-cloud-model"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, m.model]
          ]),
          e.createElementVNode("datalist", fV, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(D.value, (X) => (e.openBlock(), e.createElementBlock("option", {
                key: X,
                value: X
              }, null, 8, yV))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", EV, [
          e.createElementVNode("span", null, [
            j[23] || (j[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            o.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              $V,
              e.toDisplayString(h.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", NV, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": j[9] || (j[9] = (X) => m.apiKey = X),
              type: p.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: o.value.asr.cloud?.hasKey ? h.$t("已保存，点右边的眼睛查看") : h.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, VV), [
              [e.vModelDynamic, m.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: p.value ? h.$t("隐藏") : h.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: C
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
            ], 8, hV)
          ]),
          O.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(P, ["prevent"])
            },
            e.toDisplayString(h.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", bV, [
          j[24] || (j[24] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(h.$t("选在线接口后，会议录音会按片段（每段不超过 20 秒）上传到这个服务转写，按服务商的价格计费；认人（声纹）仍在本机。API Key 只加密保存在这台电脑。")),
            1
            /* TEXT */
          )
        ]),
        S.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", T.value ? "ok" : "danger"]),
            "data-test": "mm-asr-cloud-test-msg"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(T.value ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(S.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", _V, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value,
            "data-test": "mm-asr-cloud-test",
            onClick: te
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
              e.toDisplayString(h.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, BV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !m.model.trim() || !(m.apiKey.trim() || o.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: de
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
              e.toDisplayString(h.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, wV),
          o.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: a.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: x
          }, e.toDisplayString(h.$t("清除在线接口")), 9, SV)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      $.value && g.value !== null ? (e.openBlock(), e.createElementBlock("div", DV, [
        e.createElementVNode(
          "i",
          {
            style: e.normalizeStyle({ width: `${g.value}%` })
          },
          null,
          4
          /* STYLE */
        )
      ])) : e.createCommentVNode("v-if", !0),
      E.value ? (e.openBlock(), e.createElementBlock(
        "p",
        CV,
        e.toDisplayString(E.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("p", TV, [
        j[25] || (j[25] = e.createElementVNode(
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
}), Hl = /* @__PURE__ */ ge(IV, [["__scopeId", "data-v-5526f7d1"]]), MV = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, zV = { class: "mm-sp__head" }, AV = {
  key: 0,
  class: "ss-note danger"
}, jV = { class: "mm-sa__block" }, LV = { class: "ss-muted" }, FV = { class: "ss-field" }, OV = ["placeholder"], UV = { class: "ss-muted" }, PV = {
  key: 0,
  class: "mm-sa__hw",
  "data-test": "mm-ai-hotword"
}, RV = {
  class: "ss-chip ok",
  "data-test": "mm-ai-hotword-ready"
}, qV = { class: "ss-muted" }, HV = { class: "ss-chip warn" }, KV = { class: "ss-muted" }, WV = ["disabled"], GV = {
  key: 2,
  class: "mm-sa__hwbar"
}, xV = {
  key: 3,
  class: "ss-muted mono",
  "data-test": "mm-ai-hotword-log"
}, YV = {
  key: 4,
  class: "ss-note danger"
}, JV = { class: "mm-sa__block" }, QV = { class: "mm-sa__range" }, XV = { class: "ss-muted" }, ZV = { class: "mm-sa__block" }, eh = { class: "ss-field" }, th = ["placeholder"], lh = { class: "ss-field" }, nh = ["placeholder"], ah = { class: "ss-field" }, oh = ["placeholder"], sh = { class: "ss-actions" }, rh = ["disabled"], ih = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = _e.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.reactive({ voiceprintThreshold: 0.55, glossary: "", planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function d(S) {
      const T = S.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(T.voiceprintThreshold) ? T.voiceprintThreshold : 0.55,
        glossary: T.glossary ?? "",
        planPrompt: T.planPrompt ?? "",
        summaryPrompt: T.summaryPrompt ?? "",
        organizePrompt: T.organizePrompt ?? ""
      };
    }
    const i = e.reactive({ loaded: !1, ready: !1, id: "asr-meeting-seaco-hotword", sizeMb: 337, installing: !1, pct: null, line: "", error: "" });
    function $(S) {
      if (!S) return !1;
      const T = S.activeId === i.id || (S.queue || []).includes(i.id), M = i.installing;
      return i.installing = T, T ? (i.line = S.line || t.t("正在下载…"), i.pct = typeof S.percent == "number" ? S.percent : null, i.error = "") : M && (i.pct = null, S.error ? (i.error = Se(S.error, t.t("下载失败")), i.line = "") : i.line = S.line || t.t("下载完成")), M && !T;
    }
    async function E() {
      try {
        const S = await se("setup.status");
        i.ready = !!S?.models?.hotword, S?.recommend?.hotwordInstallId && (i.id = S.recommend.hotwordInstallId), S?.recommend?.hotwordSizeMb && (i.sizeMb = S.recommend.hotwordSizeMb), $(S?.modelDownload), i.loaded = !0;
      } catch {
        i.loaded = !1;
      }
    }
    async function g() {
      i.error = "", i.installing = !0, i.pct = 0, i.line = t.t("开始下载…");
      try {
        $(await se("model.download.start", { ids: [i.id] }));
      } catch (S) {
        i.installing = !1, i.error = ie.errorMessage(S);
      }
    }
    let w = null;
    e.onMounted(() => {
      E(), w = Ke((S) => {
        S.type === "model_download" && $(S.status) && E();
      });
    }), e.onBeforeUnmount(() => {
      try {
        w?.();
      } catch {
      }
    });
    const I = e.computed(() => JSON.stringify(d(n.settings)) !== JSON.stringify({ ...a, voiceprintThreshold: Number(a.voiceprintThreshold) }));
    let k = d(n.settings);
    function m() {
      k = d(n.settings), Object.assign(a, k);
    }
    m(), e.watch(() => n.settings, (S) => {
      const T = d(S);
      for (const M of ["glossary", "planPrompt", "summaryPrompt", "organizePrompt"]) a[M] === k[M] && (a[M] = T[M]);
      Number(a.voiceprintThreshold) === k.voiceprintThreshold && (a.voiceprintThreshold = T.voiceprintThreshold), k = T;
    });
    async function p() {
      o.value = !0, c.value = "";
      try {
        const S = Math.max(0, Math.min(1, Number(a.voiceprintThreshold) || 0.55)), T = {
          voiceprintThreshold: Math.round(S * 100) / 100,
          glossary: a.glossary.trim(),
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: a.planPrompt.trim(),
          summaryPrompt: a.summaryPrompt.trim(),
          organizePrompt: a.organizePrompt.trim()
        }, M = await se("settings.save", { patch: { ai: T } });
        u.success(t.t("AI 能力配置已保存")), k = { ...a, voiceprintThreshold: Number(a.voiceprintThreshold) }, r("saved", M);
      } catch (S) {
        c.value = ie.errorMessage(S);
      } finally {
        o.value = !1;
      }
    }
    return (S, T) => (e.openBlock(), e.createElementBlock("div", MV, [
      e.createElementVNode("header", zV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(S.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(S.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", AV, [
        T[5] || (T[5] = e.createElementVNode(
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
      e.createElementVNode("section", jV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(S.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(Hl),
        e.createElementVNode(
          "p",
          LV,
          e.toDisplayString(S.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", FV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(S.$t("转写术语表（热词）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": T[0] || (T[0] = (M) => a.glossary = M),
            rows: "4",
            "data-test": "mm-ai-glossary",
            placeholder: S.$t("一行一个，例如：漏扫率、错分率、签收率、D仓、中班")
          }, null, 8, OV), [
            [e.vModelText, a.glossary]
          ])
        ]),
        e.createElementVNode(
          "p",
          UV,
          e.toDisplayString(S.$t("公司自己的指标名、仓号、班次、产品名、客户名等。语音识别常把这类词听成读音相近的别的词（「漏扫率」听成「漏水率」）：下好热词增强模型后，转写时就按这张表识别；连上大模型时，校对还会再按它改一遍。")),
          1
          /* TEXT */
        ),
        i.loaded ? (e.openBlock(), e.createElementBlock("div", PV, [
          i.ready ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("span", RV, [
                T[6] || (T[6] = e.createElementVNode(
                  "i",
                  { class: "ri-check-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(S.$t("热词增强模型已就绪")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "small",
                qV,
                e.toDisplayString(S.$t("转写时按术语表识别行业词，不用等大模型校对；术语表为空时不起作用。")),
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
                HV,
                e.toDisplayString(S.$t("热词增强模型未下载")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                KV,
                e.toDisplayString(S.$t("下载后（约 {n} MB），本机转写时就按术语表识别行业词，比只靠大模型校对准；录音不出这台电脑。", { n: i.sizeMb })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn sm",
                disabled: i.installing,
                "data-test": "mm-ai-hotword-install",
                onClick: g
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(i.installing ? "ri-loader-4-line spin" : "ri-download-2-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(i.installing ? S.$t("正在下载…") : S.$t("下载")),
                  1
                  /* TEXT */
                )
              ], 8, WV)
            ],
            64
            /* STABLE_FRAGMENT */
          )),
          i.installing && i.pct !== null ? (e.openBlock(), e.createElementBlock("div", GV, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ width: `${i.pct}%` })
              },
              null,
              4
              /* STYLE */
            )
          ])) : e.createCommentVNode("v-if", !0),
          i.line ? (e.openBlock(), e.createElementBlock(
            "small",
            xV,
            e.toDisplayString(i.line),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          i.error ? (e.openBlock(), e.createElementBlock("p", YV, [
            T[7] || (T[7] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(Se)(i.error, S.$t("下载失败"))),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode("section", JV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(S.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", QV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(S.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": T[1] || (T[1] = (M) => a.voiceprintThreshold = M),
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
          XV,
          e.toDisplayString(S.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", ZV, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(S.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(S.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", eh, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(S.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": T[2] || (T[2] = (M) => a.organizePrompt = M),
            rows: "4",
            placeholder: S.$t("留空使用内置")
          }, null, 8, th), [
            [e.vModelText, a.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", lh, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(S.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": T[3] || (T[3] = (M) => a.planPrompt = M),
            rows: "4",
            placeholder: S.$t("留空使用内置")
          }, null, 8, nh), [
            [e.vModelText, a.planPrompt]
          ])
        ]),
        e.createElementVNode("label", ah, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(S.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": T[4] || (T[4] = (M) => a.summaryPrompt = M),
            rows: "4",
            placeholder: S.$t("留空使用内置")
          }, null, 8, oh), [
            [e.vModelText, a.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", sh, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: o.value || !I.value,
          "data-test": "mm-ai-save",
          onClick: p
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(o.value ? "ri-loader-4-line spin" : "ri-save-line")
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
        ], 8, rh),
        I.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: m
          },
          e.toDisplayString(S.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), ch = /* @__PURE__ */ ge(ih, [["__scopeId", "data-v-056c36d4"]]), dh = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, mh = { class: "mm-pf__head" }, uh = ["disabled", "title"], ph = { class: "ss-muted" }, vh = {
  key: 1,
  class: "ss-note danger"
}, kh = {
  key: 2,
  class: "mm-pf__empty"
}, gh = {
  key: 3,
  class: "ss-table-wrap"
}, fh = { class: "ss-table" }, yh = { class: "num" }, Eh = ["data-test"], $h = { class: "nowrap" }, Nh = { class: "nowrap" }, Vh = { class: "mm-pf__err" }, hh = { class: "num" }, bh = ["disabled", "data-test", "onClick"], _h = {
  key: 4,
  class: "ss-muted"
}, Bh = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(l) {
    const s = e.ref([]), n = e.ref(0), r = e.ref(!1), u = e.ref(""), o = e.ref(""), c = e.ref(null), a = e.computed(() => !!fe.value?.pushChannel || !!fe.value?.wecomConnected);
    async function d() {
      try {
        const E = await se("notice.push.failed");
        s.value = E?.items ?? [], n.value = E?.total ?? 0, o.value = "";
      } catch (E) {
        o.value = ie.errorMessage(E);
      } finally {
        r.value = !0;
      }
    }
    async function i(E) {
      u.value = E || "all", o.value = "", c.value = null;
      try {
        c.value = await se("notice.push.retry", E ? { ids: [E] } : { all: !0 }), await Promise.all([d(), Ce().catch(() => null)]);
      } catch (g) {
        o.value = ie.errorMessage(g);
      } finally {
        u.value = "";
      }
    }
    let $ = null;
    return e.onMounted(() => {
      d(), $ = Ke((E) => {
        E.type === "changed" && E.scope === "notice" && !u.value && d();
      });
    }), e.onBeforeUnmount(() => $?.()), (E, g) => (e.openBlock(), e.createElementBlock("section", dh, [
      e.createElementVNode("div", mh, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(E.$t("推送失败记录")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(E.$t("{n} 条", { n: n.value })),
            1
            /* TEXT */
          )
        ]),
        g[1] || (g[1] = e.createElementVNode(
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
          disabled: !!u.value || !a.value,
          title: a.value ? "" : E.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: g[0] || (g[0] = (w) => i())
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(u.value === "all" ? "ri-loader-4-line spin" : "ri-send-plane-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(E.$t("全部重发")),
            1
            /* TEXT */
          )
        ], 8, uh)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        ph,
        e.toDisplayString(E.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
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
            e.toDisplayString(E.$t("重发成功 {a} 条，仍失败 {b} 条", { a: c.value.sent, b: c.value.failed })),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      o.value ? (e.openBlock(), e.createElementBlock("p", vh, [
        g[2] || (g[2] = e.createElementVNode(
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
      !s.value.length && r.value ? (e.openBlock(), e.createElementBlock(
        "p",
        kh,
        e.toDisplayString(E.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : s.value.length ? (e.openBlock(), e.createElementBlock("div", gh, [
        e.createElementVNode("table", fh, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(E.$t("时间")),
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
                e.toDisplayString(E.$t("通知")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(E.$t("失败原因")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                yh,
                e.toDisplayString(E.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(s.value, (w) => (e.openBlock(), e.createElementBlock("tr", {
                key: w.id,
                "data-test": `mm-push-row-${w.id}`
              }, [
                e.createElementVNode(
                  "td",
                  $h,
                  e.toDisplayString(e.unref(qe)(w.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  Nh,
                  e.toDisplayString(w.toName),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(w.title),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  Vh,
                  e.toDisplayString(e.unref(Se)(w.error, E.$t("发送失败"))),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", hh, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!u.value || !a.value,
                    "data-test": `mm-push-retry-${w.id}`,
                    onClick: (I) => i(w.id)
                  }, e.toDisplayString(u.value === w.id ? E.$t("发送中…") : E.$t("重发")), 9, bh)
                ])
              ], 8, Eh))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      n.value > s.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        _h,
        e.toDisplayString(E.$t("只列出最近 {n} 条", { n: s.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), wh = /* @__PURE__ */ ge(Bh, [["__scopeId", "data-v-39a58994"]]), Sh = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, Dh = { class: "mm-sp__head" }, Ch = {
  key: 0,
  class: "ss-note danger"
}, Th = { class: "mm-sw__form" }, Ih = { class: "ss-grid" }, Mh = { class: "ss-field" }, zh = { class: "ss-field" }, Ah = { class: "ss-field" }, jh = {
  key: 0,
  class: "mm-sw__set"
}, Lh = { class: "mm-sw__secret" }, Fh = ["type", "placeholder"], Oh = ["title", "disabled"], Uh = { class: "ss-field" }, Ph = ["placeholder"], Rh = { class: "ss-muted" }, qh = { class: "ss-actions" }, Hh = ["disabled"], Kh = ["disabled"], Wh = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, Gh = { class: "mm-sw__h" }, xh = { class: "mm-sw__steps" }, Yh = { class: "ss-field" }, Jh = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, Qh = ["placeholder"], Xh = { class: "ss-muted" }, Zh = { class: "ss-actions" }, eb = ["disabled"], tb = ["disabled"], lb = ["disabled"], nb = { class: "mm-sw__events" }, ab = { class: "ss-table-wrap" }, ob = { class: "ss-table" }, sb = { class: "num" }, rb = { class: "wrap" }, ib = { class: "wrap" }, cb = { class: "ss-muted" }, db = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, r = s, u = t.t("标题 + 摘要 + 按钮"), o = [
      { event: t.t("发言待确认 / 未确认催办"), to: t.t("发言人"), card: u },
      { event: t.t("纪要待终审"), to: t.t("主持人"), card: u },
      { event: t.t("正式纪要已生成"), to: t.t("参会人"), card: t.t("会议主题 + 3 行摘要") },
      { event: t.t("执行方案待确认"), to: t.t("任务负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("新任务待接收"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("进度更新 / 到期 / 逾期提醒"), to: t.t("部门负责人（逾期同时通知任务负责人）"), card: u },
      { event: t.t("任务进度有更新 / 任务已完成"), to: t.t("任务负责人（可多位，每位都发）"), card: t.t("任务名 + 进度 / 说明") },
      { event: t.t("异议待复核"), to: t.t("任务负责人"), card: u },
      { event: t.t("调整后方案待确认"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("待裁决"), to: t.t("项目负责人"), card: u },
      { event: t.t("裁决结果"), to: t.t("任务负责人、部门负责人"), card: u },
      { event: t.t("进度汇总报告"), to: t.t("任务负责人、项目负责人"), card: t.t("完成率 + 逾期数") },
      { event: t.t("总结报告待审核"), to: t.t("项目负责人"), card: u },
      { event: t.t("项目已归档"), to: t.t("项目成员"), card: t.t("项目已归档") }
    ], c = Ae.useDialog(), a = _e.useNotificationStore(), d = e.ref(!1), i = e.ref(""), $ = e.ref(""), E = e.ref(null), g = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), w = e.computed(() => !!fe.value?.wecomConnected), I = e.computed(() => fe.value?.pushChannel ?? (w.value ? "app" : null)), k = e.ref(""), m = e.ref(!1);
    async function p() {
      if (!m.value && !g.secret && n.settings.wecom.hasSecret)
        try {
          const L = await se("wecom.secret.reveal");
          g.secret = L?.secret || "";
        } catch (L) {
          $.value = ie.errorMessage(L);
          return;
        }
      m.value = !m.value;
    }
    const S = e.ref(null), T = e.computed(() => !g.corpId.trim() && !g.agentId.trim()), M = e.computed(() => T.value ? !!(n.settings.wecom.corpId || n.settings.wecom.agentId || n.settings.wecom.hasSecret) : !!g.corpId.trim() && !!g.agentId.trim() && (n.settings.wecom.hasSecret || !!g.secret)), z = (L) => ({ corpId: L?.corpId ?? "", agentId: L?.agentId ?? "", cardBaseUrl: L?.cardBaseUrl ?? "" });
    let D = z(n.settings.wecom);
    Object.assign(g, D), e.watch(() => n.settings.wecom, (L) => {
      const Q = z(L);
      for (const J of ["corpId", "agentId", "cardBaseUrl"]) g[J] === D[J] && (g[J] = Q[J]);
      D = Q;
    });
    async function O() {
      if (!(T.value && !await c.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        d.value = !0, i.value = "save", $.value = "", E.value = null;
        try {
          const L = { corpId: g.corpId.trim(), agentId: g.agentId.trim(), cardBaseUrl: g.cardBaseUrl.trim() };
          g.secret && (L.secret = g.secret), await se("wecom.save", L), D = { corpId: g.corpId, agentId: g.agentId, cardBaseUrl: g.cardBaseUrl }, T.value && (g.secret = "", m.value = !1), a.success(T.value ? t.t("已断开企微") : t.t("企微配置已保存")), r("saved"), await Ce().catch(() => null);
        } catch (L) {
          $.value = ie.errorMessage(L);
        } finally {
          d.value = !1, i.value = "";
        }
      }
    }
    async function A(L, Q) {
      d.value = !0, i.value = L, $.value = "", S.value = null;
      try {
        await Q();
      } catch (J) {
        S.value = { ok: !1, error: ie.errorMessage(J) };
      } finally {
        d.value = !1, i.value = "";
      }
    }
    function _() {
      return A("hook", async () => {
        await se("wecom.webhook.save", { url: k.value.trim() }), k.value = "", a.success(t.t("群机器人已保存")), r("saved"), await Ce().catch(() => null);
      });
    }
    function y() {
      return A("hookTest", async () => {
        const L = await se("wecom.webhook.test");
        S.value = { ok: !!L?.ok, error: L?.error };
      });
    }
    async function N() {
      await c.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await A("hook", async () => {
        await se("wecom.webhook.save", { url: "" }), a.success(t.t("已移除群机器人")), r("saved"), await Ce().catch(() => null);
      });
    }
    async function F() {
      d.value = !0, i.value = "test", $.value = "", E.value = null;
      try {
        const L = await se("wecom.test");
        E.value = { ok: !!L?.ok, error: L?.error }, await Ce().catch(() => null);
      } catch (L) {
        E.value = { ok: !1, error: ie.errorMessage(L) };
      } finally {
        d.value = !1, i.value = "";
      }
    }
    return (L, Q) => (e.openBlock(), e.createElementBlock("div", Sh, [
      e.createElementVNode("header", Dh, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(L.$t("消息推送")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(L.$t("配置企业微信自建应用后，通讯录真实同步、14 类通知以卡片推到企微；没配置时用演示组织，通知只进系统内消息中心。卡片只放标题、摘要和按钮，长文在系统内看。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(L.$t("配不了自建应用（要 CorpID、Secret 和企业可信 IP）时，可以只配一个「企微群机器人」：通知发到一个企微群里并点名提醒相关的人，见下方。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["ss-chip", I.value ? "ok" : "warn"]),
            "data-test": "mm-wecom-state"
          },
          e.toDisplayString(I.value === "app" ? L.$t("企微已连接") : I.value === "webhook" ? L.$t("群机器人已连接") : L.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      $.value ? (e.openBlock(), e.createElementBlock("p", Ch, [
        Q[8] || (Q[8] = e.createElementVNode(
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
      E.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", E.value.ok ? "ok" : "danger"]),
          "data-test": "mm-wecom-test-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(E.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(E.value.ok ? L.$t("连接正常") : e.unref(Se)(E.value.error, L.$t("连接失败"))),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", Th, [
        e.createElementVNode("div", Ih, [
          e.createElementVNode("label", Mh, [
            Q[9] || (Q[9] = e.createElementVNode(
              "span",
              null,
              "CorpID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": Q[0] || (Q[0] = (J) => g.corpId = J),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-corp"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, g.corpId]
            ])
          ]),
          e.createElementVNode("label", zh, [
            Q[10] || (Q[10] = e.createElementVNode(
              "span",
              null,
              "AgentID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": Q[1] || (Q[1] = (J) => g.agentId = J),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-agent"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, g.agentId]
            ])
          ]),
          e.createElementVNode("label", Ah, [
            e.createElementVNode("span", null, [
              Q[11] || (Q[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              l.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                jh,
                e.toDisplayString(L.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", Lh, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": Q[2] || (Q[2] = (J) => g.secret = J),
                type: m.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: l.settings.wecom.hasSecret ? L.$t("已保存，点右边的眼睛查看") : L.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, Fh), [
                [e.vModelDynamic, g.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: m.value ? L.$t("隐藏") : L.$t("查看"),
                disabled: d.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: p
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(m.value ? "ri-eye-off-line" : "ri-eye-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, Oh)
            ])
          ])
        ]),
        e.createElementVNode("label", Uh, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(L.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": Q[3] || (Q[3] = (J) => g.cardBaseUrl = J),
            type: "url",
            placeholder: L.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, Ph), [
            [e.vModelText, g.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          Rh,
          e.toDisplayString(L.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", qh, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !M.value,
            "data-test": "mm-wecom-save",
            onClick: O
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && i.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, Hh),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !l.settings.wecom.hasSecret && !w.value,
            "data-test": "mm-wecom-test",
            onClick: F
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && i.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(L.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, Kh),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: Q[4] || (Q[4] = (J) => e.unref(je)(e.unref(He).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(L.$t("打开企微·我的企业")) + " ",
              1
              /* TEXT */
            ),
            Q[12] || (Q[12] = e.createElementVNode(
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
            onClick: Q[5] || (Q[5] = (J) => e.unref(je)(e.unref(He).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(L.$t("打开企微·应用管理")) + " ",
              1
              /* TEXT */
            ),
            Q[13] || (Q[13] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ])
      ]),
      e.createElementVNode("section", Wh, [
        e.createElementVNode("h4", Gh, [
          e.createTextVNode(
            e.toDisplayString(L.$t("企微群机器人")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(L.$t("没有自建应用时用：通知发到一个企微群里，并点名提醒要处理的人")),
            1
            /* TEXT */
          ),
          Q[15] || (Q[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: Q[6] || (Q[6] = (J) => e.unref(je)(e.unref(He).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(L.$t("查看企微官方说明")) + " ",
              1
              /* TEXT */
            ),
            Q[14] || (Q[14] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ]),
        e.createElementVNode("ol", xh, [
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(L.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(L.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(L.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", Yh, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(L.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              Jh,
              e.toDisplayString(L.$t("已配置")) + " " + e.toDisplayString(l.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": Q[7] || (Q[7] = (J) => k.value = J),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: l.settings.wecom.hasWebhook ? L.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, Qh), [
            [e.vModelText, k.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          Xh,
          e.toDisplayString(L.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
          1
          /* TEXT */
        ),
        S.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", S.value.ok ? "ok" : "danger"]),
            "data-test": "mm-webhook-result"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(S.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(S.value.ok ? L.$t("已发到群里，请到企微群里看一眼") : e.unref(Se)(S.value.error, L.$t("发送失败"))),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", Zh, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !k.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: _
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && i.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, eb),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !l.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: y
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && i.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(L.$t("测试发送")),
              1
              /* TEXT */
            )
          ], 8, tb),
          l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: d.value,
            "data-test": "mm-webhook-remove",
            onClick: N
          }, [
            Q[16] || (Q[16] = e.createElementVNode(
              "i",
              { class: "ri-delete-bin-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(L.$t("移除")),
              1
              /* TEXT */
            )
          ], 8, lb)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(wh),
      e.createElementVNode("section", nb, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(L.$t("14 类通知")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(L.$t("只发提醒，不改任何状态")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", ab, [
          e.createElementVNode("table", ob, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                Q[17] || (Q[17] = e.createElementVNode(
                  "th",
                  null,
                  "#",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(L.$t("事件")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(L.$t("接收人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(L.$t("卡片内容")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("tbody", null, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(o, (J, U) => e.createElementVNode("tr", { key: U }, [
                  e.createElementVNode(
                    "td",
                    sb,
                    e.toDisplayString(U + 1),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(J.event),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    rb,
                    e.toDisplayString(J.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    ib,
                    e.toDisplayString(J.card),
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
          cb,
          e.toDisplayString(L.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), mb = /* @__PURE__ */ ge(db, [["__scopeId", "data-v-1132ed38"]]), ub = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, pb = {
  class: "mm-spa",
  "data-test": "mm-params"
}, vb = { class: "mm-sp__head" }, kb = {
  key: 0,
  class: "ss-note danger"
}, gb = { class: "mm-spa__list" }, fb = { class: "mm-spa__num" }, yb = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], Eb = {
  key: 1,
  class: "ss-note warn"
}, $b = { class: "ss-actions" }, Nb = ["disabled"], Vb = /* @__PURE__ */ e.defineComponent({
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
    ], r = l, u = s, o = _e.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), i = e.computed(() => n.some((m) => Number(d[m.key]) !== r.settings[m.key])), $ = e.computed(() => {
      for (const m of n) {
        const p = Number(d[m.key]);
        if (!Number.isInteger(p) || p < m.min || p > m.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: m.title, a: m.min, b: m.max });
      }
      return "";
    }), E = (m) => ({ confirmTimeoutHours: m.confirmTimeoutHours, dueRemindDays: m.dueRemindDays, trackCycleDays: m.trackCycleDays, reportCycleDays: m.reportCycleDays });
    let g = E(r.settings);
    function w() {
      g = E(r.settings), Object.assign(d, g);
    }
    function I() {
      for (const m of n) d[m.key] = ub[m.key];
    }
    w(), e.watch(() => r.settings, (m) => {
      const p = E(m);
      for (const S of n) d[S.key] === g[S.key] && (d[S.key] = p[S.key]);
      g = p;
    });
    async function k() {
      c.value = !0, a.value = "";
      try {
        const m = Object.fromEntries(n.map((S) => [S.key, Number(d[S.key])])), p = await se("settings.save", { patch: m });
        g = { ...d }, o.success(t.t("参数已保存")), u("saved", p);
      } catch (m) {
        a.value = ie.errorMessage(m);
      } finally {
        c.value = !1;
      }
    }
    return (m, p) => (e.openBlock(), e.createElementBlock("div", pb, [
      e.createElementVNode("header", vb, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(m.$t("参数设置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(m.$t("催办与提醒周期。提醒只推消息，不改任何状态；逾期是任务上的标记，不是状态。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", kb, [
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
      e.createElementVNode("ul", gb, [
        (e.openBlock(), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(n, (S) => e.createElementVNode("li", {
            key: S.key
          }, [
            e.createElementVNode("div", null, [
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
                e.toDisplayString(S.hint),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("label", fb, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (T) => d[S.key] = T,
                type: "number",
                min: S.min,
                max: S.max,
                step: "1",
                "aria-label": S.title,
                "data-test": `mm-param-${S.key}`
              }, null, 8, yb), [
                [
                  e.vModelText,
                  d[S.key],
                  void 0,
                  { number: !0 }
                ]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(S.unit),
                1
                /* TEXT */
              )
            ])
          ])),
          64
          /* STABLE_FRAGMENT */
        ))
      ]),
      $.value ? (e.openBlock(), e.createElementBlock("p", Eb, [
        p[1] || (p[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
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
      e.createElementVNode("div", $b, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !i.value || !!$.value,
          "data-test": "mm-params-save",
          onClick: k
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
            e.toDisplayString(m.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, Nb),
        i.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: w
          },
          e.toDisplayString(m.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: I
          },
          e.toDisplayString(m.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), hb = /* @__PURE__ */ ge(Vb, [["__scopeId", "data-v-75918ce0"]]), Kl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Kl) throw new Error("宿主模块未就绪：npm:qrcode");
const Wl = Kl.default, bb = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, _b = { class: "mm-sp__head" }, Bb = {
  key: 0,
  class: "ss-note danger"
}, wb = { class: "mm-sm__svc" }, Sb = { class: "mm-sm__addr" }, Db = {
  key: 0,
  class: "mono"
}, Cb = {
  key: 1,
  class: "muted"
}, Tb = { class: "ss-muted" }, Ib = { class: "mm-sm__tools" }, Mb = { class: "mm-sm__qr" }, zb = { class: "mm-search" }, Ab = ["placeholder", "aria-label"], jb = { class: "ss-table-wrap" }, Lb = { class: "ss-table" }, Fb = { class: "num" }, Ob = { key: 0 }, Ub = {
  colspan: "4",
  class: "mm-sm__empty"
}, Pb = { class: "mm-sm__link" }, Rb = { class: "mono" }, qb = ["src", "alt"], Hb = {
  key: 1,
  class: "ss-muted"
}, Kb = { class: "num" }, Wb = ["disabled", "title", "data-test", "onClick"], Gb = ["disabled", "data-test", "onClick"], xb = { class: "mm-sm__foot" }, Yb = ["aria-label"], Jb = ["disabled", "aria-label"], Qb = ["onClick"], Xb = ["disabled", "aria-label"], Zb = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(l) {
    const s = l, n = Ae.useDialog(), r = _e.useNotificationStore(), u = e.ref({ running: !!fe.value?.mobile.running, url: fe.value?.mobile.url }), o = e.ref(""), c = e.ref(""), a = e.ref(""), d = e.ref(1), i = e.ref(!1), $ = e.reactive({}), E = e.reactive({}), g = (M) => s.depts.find((z) => z.id === M)?.name || "", w = e.computed(() => s.people.filter((M) => !M.left && Qt(M, g(M.deptId), a.value))), I = e.computed(() => Ll(w.value, d.value, 10));
    e.watch(a, () => {
      d.value = 1;
    });
    async function k() {
      try {
        const M = await se("mobile.status");
        M && (u.value = { running: !!M.running, url: M.url });
      } catch (M) {
        c.value = ie.errorMessage(M);
      }
    }
    async function m(M) {
      !$[M] || E[M] || (E[M] = await Wl.toDataURL($[M], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function p(M) {
      o.value = M.id, c.value = "";
      try {
        if (!$[M.id]) {
          const z = Mt(await se("mobile.link", { personId: M.id }));
          if (!z) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          $[M.id] = z;
        }
        i.value && await m(M.id), await zt($[M.id]) && r.success(t.t("已复制 {name} 的专属链接", { name: M.name }));
      } catch (z) {
        c.value = ie.errorMessage(z);
      } finally {
        o.value = "";
      }
    }
    async function S(M) {
      if (await n.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: M.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        o.value = M.id, c.value = "";
        try {
          const D = Mt(await se("mobile.link", { personId: M.id, reset: !0 }));
          if (!D) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          $[M.id] = D, delete E[M.id], i.value && await m(M.id), r.success(t.t("已重置 {name} 的专属链接", { name: M.name }));
        } catch (D) {
          c.value = ie.errorMessage(D);
        } finally {
          o.value = "";
        }
      }
    }
    e.watch(i, (M) => {
      M && Object.keys($).forEach((z) => {
        m(z);
      });
    });
    let T = null;
    return e.onMounted(() => {
      k(), T = Ke((M) => {
        M.type === "mobile" && (u.value = { running: M.running, url: M.url }, M.running || (Object.keys($).forEach((z) => delete $[z]), Object.keys(E).forEach((z) => delete E[z])));
      });
    }), e.onBeforeUnmount(() => T?.()), (M, z) => (e.openBlock(), e.createElementBlock("div", bb, [
      e.createElementVNode("header", _b, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(M.$t("手机端")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(M.$t("在本机开一个手机页服务，同一局域网里的手机用浏览器打开。每个人一个带令牌的专属链接（等同企微免登），功能与电脑端一致，另有声纹采集页；企微卡片的按钮也跳到这里。")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["ss-chip", u.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(u.value.running ? M.$t("运行中") : M.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", Bb, [
        z[5] || (z[5] = e.createElementVNode(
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
      e.createElementVNode("section", wb, [
        e.createElementVNode("div", Sb, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(M.$t("局域网地址")),
            1
            /* TEXT */
          ),
          u.value.running && u.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            Db,
            e.toDisplayString(u.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            Cb,
            e.toDisplayString(M.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: z[0] || (z[0] = (D) => e.unref(pt)("home"))
        }, [
          z[6] || (z[6] = e.createElementVNode(
            "i",
            { class: "ri-home-4-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(M.$t("到首页开关服务、扫码")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode(
        "p",
        Tb,
        e.toDisplayString(M.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Ib, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(M.$t("每人专属链接")),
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
        e.createElementVNode("label", Mb, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": z[1] || (z[1] = (D) => i.value = D),
              type: "checkbox",
              "data-test": "mm-mobile-qr"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelCheckbox, i.value]
          ]),
          e.createTextVNode(
            e.toDisplayString(M.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", zb, [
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
            "onUpdate:modelValue": z[2] || (z[2] = (D) => a.value = D),
            type: "search",
            placeholder: M.$t("搜索员工"),
            "aria-label": M.$t("搜索员工")
          }, null, 8, Ab), [
            [e.vModelText, a.value]
          ])
        ])
      ]),
      e.createElementVNode("div", jb, [
        e.createElementVNode("table", Lb, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(M.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(M.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(M.$t("专属链接")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                Fb,
                e.toDisplayString(M.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            I.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Ob, [
              e.createElementVNode(
                "td",
                Ub,
                e.toDisplayString(M.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.value.rows, (D) => (e.openBlock(), e.createElementBlock("tr", {
                key: D.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(dt, {
                    name: D.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(g(D.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", Pb, [
                  $[D.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        Rb,
                        e.toDisplayString($[D.id]),
                        1
                        /* TEXT */
                      ),
                      i.value && E[D.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: E[D.id],
                        alt: M.$t("{name} 的专属链接二维码", { name: D.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, qb)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", Hb, "—"))
                ]),
                e.createElementVNode("td", Kb, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !u.value.running || o.value === D.id,
                    title: u.value.running ? "" : M.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${D.id}`,
                    onClick: (O) => p(D)
                  }, e.toDisplayString($[D.id] ? M.$t("复制链接") : M.$t("生成并复制")), 9, Wb),
                  $[D.id] ? (e.openBlock(), e.createElementBlock(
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
                        disabled: o.value === D.id,
                        "data-test": `mm-mobile-reset-${D.id}`,
                        onClick: (O) => S(D)
                      }, e.toDisplayString(M.$t("重置")), 9, Gb)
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
      e.createElementVNode("footer", xb, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(M.$t("共 {n} 人", { n: w.value.length })),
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
        I.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": M.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: I.value.page <= 1,
            "aria-label": M.$t("上一页"),
            onClick: z[3] || (z[3] = (D) => d.value = I.value.page - 1)
          }, [...z[10] || (z[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Jb),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(I.value.pages, (D) => (e.openBlock(), e.createElementBlock("button", {
              key: D,
              type: "button",
              class: e.normalizeClass({ on: D === I.value.page }),
              onClick: (O) => d.value = D
            }, e.toDisplayString(D), 11, Qb))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: I.value.page >= I.value.pages,
            "aria-label": M.$t("下一页"),
            onClick: z[4] || (z[4] = (D) => d.value = I.value.page + 1)
          }, [...z[11] || (z[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Xb)
        ], 8, Yb)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), e_ = /* @__PURE__ */ ge(Zb, [["__scopeId", "data-v-cee4d1a1"]]), t_ = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, l_ = { class: "mm-sp__head" }, n_ = {
  key: 0,
  class: "ss-note danger"
}, a_ = { class: "ss-note warn" }, o_ = { class: "mm-sd__cards" }, s_ = { class: "mm-sd__card" }, r_ = ["disabled"], i_ = { class: "mm-sd__card" }, c_ = ["disabled"], d_ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = s, r = Ae.useDialog(), u = _e.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.ref("");
    async function d(E, g) {
      o.value = !0, c.value = E, a.value = "";
      try {
        if (E === "clear")
          await se("demo.clear");
        else {
          const w = await se("demo.load");
          if (w && w.ok === !1 && w.needConfirm) {
            const I = w.needConfirm;
            if (!await r.confirm({
              title: t.t("现有的正式数据会被替换"),
              message: t.t("工作台里已有正式数据：组织 {people} 人、项目 {projects} 个、会议 {meetings} 场（含上传的文件）、任务 {tasks} 项、声纹 {voiceprints} 份。载入演示数据会把它们全部换成演示数据，不在演示组织里的管理员、声纹和手机链接也会清掉，不能撤销。确定载入吗？", { people: I.people, projects: I.projects, meetings: I.meetings, tasks: I.tasks, voiceprints: I.voiceprints }),
              confirmLabel: t.t("全部替换并载入"),
              danger: !0
            })) return;
            await se("demo.load", { replace: !0 });
          }
        }
        await Ce().catch(() => null), u.success(g), n("changed");
      } catch (w) {
        a.value = ie.errorMessage(w);
      } finally {
        o.value = !1, c.value = "";
      }
    }
    async function i() {
      await r.confirm({
        title: t.t("载入演示数据"),
        message: t.t("载入演示组织和示例项目？现有的组织、项目、会议（含上传的文件）、任务和通知会被演示数据替换。"),
        confirmLabel: t.t("载入")
      }) && await d("load", t.t("演示数据已载入"));
    }
    async function $() {
      await r.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await d("clear", t.t("数据已清空"));
    }
    return (E, g) => (e.openBlock(), e.createElementBlock("div", t_, [
      e.createElementVNode("header", l_, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(E.$t("演示数据")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(E.$t("一键载入演示组织（20 人、6 个部门）和 3 个项目，以及若干会议、任务、异议，与原型同名，用来演示完整闭环或培训；也可以一键清空。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", n_, [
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
      e.createElementVNode("p", a_, [
        g[1] || (g[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(E.$t("演示数据和正式数据在同一个工作台里。正式使用前请先清空演示数据；清空不能撤销。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", o_, [
        e.createElementVNode("section", s_, [
          g[2] || (g[2] = e.createElementVNode(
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
              e.toDisplayString(E.$t("载入演示数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(E.$t("载入后右上角「当前身份」可以切到任意演示人员，看每个角色的按钮")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value,
            "data-test": "mm-demo-load",
            onClick: i
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(o.value && c.value === "load" ? "ri-loader-4-line spin" : "ri-download-2-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(E.$t("载入")),
              1
              /* TEXT */
            )
          ], 8, r_)
        ]),
        e.createElementVNode("section", i_, [
          g[3] || (g[3] = e.createElementVNode(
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
              e.toDisplayString(E.$t("清空数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(E.$t("删除全部项目、会议（含上传的文件）、任务和通知；组织、声纹与系统设置保留")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn danger",
            disabled: o.value,
            "data-test": "mm-demo-clear",
            onClick: $
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(o.value && c.value === "clear" ? "ri-loader-4-line spin" : "ri-delete-bin-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(E.$t("清空")),
              1
              /* TEXT */
            )
          ], 8, c_)
        ])
      ])
    ]));
  }
}), m_ = /* @__PURE__ */ ge(d_, [["__scopeId", "data-v-79c9dbd1"]]), u_ = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, p_ = { class: "mm-pagehead" }, v_ = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, k_ = ["aria-label"], g_ = ["aria-current", "data-test", "onClick"], f_ = {
  key: 0,
  class: "ss-note danger"
}, y_ = {
  key: 1,
  class: "ss-muted"
}, E_ = /* @__PURE__ */ e.defineComponent({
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
    ], r = e.ref("voiceprint"), u = e.ref(null), o = e.ref(null), { paneStyle: c } = Dl(u);
    e.watch(r, () => {
      o.value && (o.value.scrollTop = 0);
    }), e.watch(nl, (z) => {
      z && n.some((D) => D.key === z) && (r.value = z), z && (nl.value = "");
    }, { immediate: !0 });
    const a = e.ref(null), d = e.ref([]), i = e.ref([]), $ = e.ref(0), E = e.ref(""), g = e.computed(() => !!fe.value?.me.isAdmin);
    async function w() {
      try {
        a.value = await se("settings.get"), E.value = "";
      } catch (z) {
        E.value = ie.errorMessage(z);
      }
    }
    async function I() {
      try {
        const z = await se("people.list");
        d.value = z?.people ?? [], i.value = z?.depts ?? [];
      } catch (z) {
        E.value = ie.errorMessage(z);
      }
    }
    let k = 0;
    async function m() {
      k = Date.now(), $.value += 1, await Promise.all([w(), I(), Ce().catch(() => null)]);
    }
    async function p(z) {
      z && typeof z == "object" && "adminIds" in z ? a.value = z : await w(), await Ce().catch(() => null);
    }
    let S = null, T = null;
    e.onMounted(() => {
      g.value && m(), T = Ke((z) => {
        z.type !== "changed" || !["all", "org", "settings"].includes(z.scope) || (S && clearTimeout(S), S = setTimeout(() => {
          S = null, g.value && m();
        }, 300));
      });
    }), e.watch(g, (z) => {
      z && !a.value && m();
    });
    function M() {
      S || !g.value || Date.now() - k < 800 || (S = setTimeout(() => {
        S = null, m();
      }, 300));
    }
    return s({ refresh: M }), e.onBeforeUnmount(() => {
      T?.(), S && clearTimeout(S);
    }), (z, D) => (e.openBlock(), e.createElementBlock("div", u_, [
      e.createElementVNode("header", p_, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(z.$t("系统设置")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(z.$t("仅管理员可见")),
          1
          /* TEXT */
        )
      ]),
      g.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 左侧标题和菜单一直留在原处：两栏各自滚动、外层不滚（usePaneFit；窄窗口单列时照旧整体滚） "),
          e.createElementVNode(
            "div",
            {
              ref_key: "gridEl",
              ref: u,
              class: "mm-settings__grid",
              style: e.normalizeStyle(e.unref(c)),
              "data-test": "mm-settings-grid"
            },
            [
              e.createElementVNode("nav", {
                class: "mm-smenu",
                "aria-label": z.$t("设置项")
              }, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(n, (O) => e.createElementVNode("button", {
                    key: O.key,
                    type: "button",
                    class: e.normalizeClass({ on: r.value === O.key }),
                    "aria-current": r.value === O.key ? "page" : void 0,
                    "data-test": `mm-settings-menu-${O.key}`,
                    onClick: (A) => r.value = O.key
                  }, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(O.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(O.sub),
                      1
                      /* TEXT */
                    )
                  ], 10, g_)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, k_),
              e.createElementVNode(
                "section",
                {
                  ref_key: "panelEl",
                  ref: o,
                  class: "mm-settings__panel",
                  "data-test": "mm-settings-panel"
                },
                [
                  E.value ? (e.openBlock(), e.createElementBlock("p", f_, [
                    D[0] || (D[0] = e.createElementVNode(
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
                  !a.value && !E.value ? (e.openBlock(), e.createElementBlock(
                    "p",
                    y_,
                    e.toDisplayString(z.$t("加载中…")),
                    1
                    /* TEXT */
                  )) : a.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      r.value === "voiceprint" ? (e.openBlock(), e.createBlock(M$, {
                        key: 0,
                        people: d.value,
                        depts: i.value,
                        "refresh-seq": $.value
                      }, null, 8, ["people", "depts", "refresh-seq"])) : r.value === "org" ? (e.openBlock(), e.createBlock(kN, {
                        key: 1,
                        people: d.value,
                        depts: i.value,
                        onChanged: m
                      }, null, 8, ["people", "depts"])) : r.value === "roles" ? (e.openBlock(), e.createBlock(SN, {
                        key: 2,
                        settings: a.value,
                        people: d.value,
                        depts: i.value,
                        onSaved: p
                      }, null, 8, ["settings", "people", "depts"])) : r.value === "ai" ? (e.openBlock(), e.createBlock(ch, {
                        key: 3,
                        settings: a.value,
                        onSaved: p
                      }, null, 8, ["settings"])) : r.value === "wecom" ? (e.openBlock(), e.createBlock(mb, {
                        key: 4,
                        settings: a.value,
                        onSaved: p
                      }, null, 8, ["settings"])) : r.value === "params" ? (e.openBlock(), e.createBlock(hb, {
                        key: 5,
                        settings: a.value,
                        onSaved: p
                      }, null, 8, ["settings"])) : r.value === "mobile" ? (e.openBlock(), e.createBlock(e_, {
                        key: 6,
                        people: d.value,
                        depts: i.value
                      }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(m_, {
                        key: 7,
                        onChanged: m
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
        v_,
        e.toDisplayString(z.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), $_ = /* @__PURE__ */ ge(E_, [["__scopeId", "data-v-bdf827d5"]]), N_ = { class: "mm-mob__bar" }, V_ = { class: "mm-mob__visual" }, h_ = ["title"], b_ = ["src", "alt"], __ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, B_ = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, w_ = { class: "mm-mob__info" }, S_ = { class: "mm-mob__top" }, D_ = { class: "mm-mob__title" }, C_ = { class: "mm-mob__pill" }, T_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, I_ = {
  key: 1,
  class: "muted"
}, M_ = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, z_ = {
  key: 0,
  class: "mm-mob__desc"
}, A_ = { class: "mm-mob__note" }, j_ = { class: "mm-mob__ops" }, L_ = ["disabled"], F_ = ["disabled"], O_ = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, U_ = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, P_ = { class: "mm-card__head" }, R_ = ["disabled"], q_ = ["disabled"], H_ = {
  key: 0,
  class: "ss-note danger"
}, K_ = { class: "mm-mob__addr" }, W_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, G_ = {
  key: 1,
  class: "muted"
}, x_ = {
  key: 1,
  class: "mm-mob__qr"
}, Y_ = ["src", "alt"], J_ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Q_ = { class: "mm-mob__qr-text" }, X_ = { class: "mm-mob__qr-acts" }, Z_ = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, eB = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, tB = { class: "mm-mob__note" }, lB = { class: "mm-mob-modal__box" }, nB = { class: "mm-mob-modal__head" }, aB = ["src", "alt"], oB = {
  key: 0,
  class: "mono"
}, sB = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(l) {
    const s = _e.useNotificationStore(), n = e.ref({ ...fe.value?.mobile ?? {}, running: !!fe.value?.mobile.running }), r = e.ref(!1), u = e.ref(""), o = e.ref(""), c = e.ref(""), a = e.ref(!1), d = e.computed(() => fe.value?.me?.person ?? null), i = e.computed(() => !!fe.value?.me?.isAdmin);
    async function $() {
      if (o.value = "", c.value = "", a.value = !1, !(!n.value.running || !d.value))
        try {
          const m = Mt(await se("mobile.link", {}));
          if (!m) return;
          o.value = m, c.value = await Wl.toDataURL(m, { margin: 1, width: 264 }).catch(() => "");
        } catch (m) {
          u.value = ie.errorMessage(m);
        }
    }
    async function E() {
      try {
        const m = await se("mobile.status");
        m && (n.value = { ...m, running: !!m.running });
      } catch (m) {
        u.value = ie.errorMessage(m);
      }
    }
    async function g(m) {
      r.value = !0, u.value = "";
      try {
        const p = await se(m ? "mobile.start" : "mobile.stop");
        p && typeof p == "object" && "running" in p ? n.value = { ...p, running: !!p.running } : await E(), s.success(m ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (p) {
        u.value = ie.errorMessage(p);
      } finally {
        r.value = !1;
      }
    }
    async function w() {
      o.value && await zt(o.value) && s.success(t.t("已复制专属链接"));
    }
    function I(m) {
      m.key === "Escape" && a.value && (a.value = !1);
    }
    e.watch([() => n.value.running, () => n.value.url, () => d.value?.id], () => {
      $();
    });
    let k = null;
    return e.onMounted(() => {
      E().then($), k = Ke((m) => {
        m.type === "mobile" && (n.value = { ...n.value, running: m.running, url: m.url }, fe.value && (fe.value.mobile = { ...fe.value.mobile, running: m.running, url: m.url }), E());
      }), document.addEventListener("keydown", I);
    }), e.onBeforeUnmount(() => {
      k?.(), document.removeEventListener("keydown", I);
    }), (m, p) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", N_, [
              e.createElementVNode("div", V_, [
                n.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    c.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: m.$t("用手机扫码打开"),
                      onClick: p[0] || (p[0] = (S) => a.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: c.value,
                        alt: m.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, b_),
                      p[9] || (p[9] = e.createElementVNode(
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
                    ], 8, h_)) : (e.openBlock(), e.createElementBlock("span", __, [...p[10] || (p[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", B_, [...p[11] || (p[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", w_, [
                e.createElementVNode("div", S_, [
                  e.createElementVNode("span", D_, [
                    p[12] || (p[12] = e.createElementVNode(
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
                      e.toDisplayString(m.$t("手机端")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                        "data-test": "mm-mobile-state"
                      },
                      e.toDisplayString(n.value.running ? m.$t("运行中") : m.$t("未开启")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("span", C_, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(m.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      T_,
                      e.toDisplayString(n.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      I_,
                      e.toDisplayString(i.value ? m.$t("服务未开启") : m.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  n.value.publicBase && !(n.value.running && n.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", M_, [
                    p[13] || (p[13] = e.createElementVNode(
                      "i",
                      { class: "ri-global-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(m.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                n.value.running ? (e.openBlock(), e.createElementBlock("p", z_, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(m.$t("用手机扫码打开")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(d.value ? m.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : m.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  A_,
                  e.toDisplayString(m.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", j_, [
                n.value.running && o.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-copy",
                      onClick: w
                    }, [
                      p[14] || (p[14] = e.createElementVNode(
                        "i",
                        { class: "ri-file-copy-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(m.$t("复制链接")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-open",
                      onClick: p[1] || (p[1] = (S) => e.unref(je)(o.value))
                    }, [
                      p[15] || (p[15] = e.createElementVNode(
                        "i",
                        { class: "ri-external-link-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(m.$t("在浏览器打开")),
                        1
                        /* TEXT */
                      )
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0),
                i.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    n.value.running ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: r.value,
                      "data-test": "mm-mobile-stop",
                      onClick: p[3] || (p[3] = (S) => g(!1))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(r.value ? "ri-loader-4-line spin" : "ri-stop-circle-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(m.$t("停止服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, F_)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: r.value,
                      "data-test": "mm-mobile-start",
                      onClick: p[2] || (p[2] = (S) => g(!0))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(r.value ? "ri-loader-4-line spin" : "ri-play-circle-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(m.$t("开启手机页服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, L_))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", O_, [
              p[16] || (p[16] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", U_, [
              p[17] || (p[17] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(m.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                i.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(m.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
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
            e.createElementVNode("header", P_, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(m.$t("手机端")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                  "data-test": "mm-mobile-state"
                },
                e.toDisplayString(n.value.running ? m.$t("运行中") : m.$t("未开启")),
                3
                /* TEXT, CLASS */
              ),
              p[18] || (p[18] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              i.value ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  n.value.running ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: r.value,
                    "data-test": "mm-mobile-stop",
                    onClick: p[5] || (p[5] = (S) => g(!1))
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(r.value ? "ri-loader-4-line spin" : "ri-stop-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(m.$t("停止服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, q_)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: r.value,
                    "data-test": "mm-mobile-start",
                    onClick: p[4] || (p[4] = (S) => g(!0))
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(r.value ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(m.$t("开启手机页服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, R_))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", H_, [
              p[19] || (p[19] = e.createElementVNode(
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
            e.createElementVNode("div", K_, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(m.$t("局域网地址")),
                1
                /* TEXT */
              ),
              n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                W_,
                e.toDisplayString(n.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                G_,
                e.toDisplayString(i.value ? m.$t("服务未开启") : m.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            n.value.running ? (e.openBlock(), e.createElementBlock("div", x_, [
              c.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: c.value,
                alt: m.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, Y_)) : (e.openBlock(), e.createElementBlock("span", J_, [...p[20] || (p[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", Q_, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(m.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(d.value ? m.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : m.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", X_, [
                  o.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: w
                    },
                    e.toDisplayString(m.$t("复制链接")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  o.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: p[6] || (p[6] = (S) => e.unref(je)(o.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(m.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    p[21] || (p[21] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", Z_, [
              p[22] || (p[22] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(m.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                i.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(m.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : n.value.publicBase ? (e.openBlock(), e.createElementBlock("p", eB, [
              p[23] || (p[23] = e.createElementVNode(
                "i",
                { class: "ri-global-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(m.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              tB,
              e.toDisplayString(m.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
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
            onClick: p[8] || (p[8] = e.withModifiers((S) => a.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", lB, [
              e.createElementVNode("div", nB, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(m.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-mob-modal__close",
                  onClick: p[7] || (p[7] = (S) => a.value = !1)
                }, [...p[24] || (p[24] = [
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
                alt: m.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, aB),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(d.value ? m.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : ""),
                1
                /* TEXT */
              ),
              n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                oB,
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
}), Gl = /* @__PURE__ */ ge(sB, [["__scopeId", "data-v-86f917cb"]]), rB = ["aria-label"], iB = { class: "mm-sw2" }, cB = { class: "mm-sw2__head" }, dB = { class: "mm-sw2__title" }, mB = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, uB = { class: "mm-bar" }, pB = { class: "mm-sw2__body" }, vB = ["aria-label"], kB = ["data-test", "onClick"], gB = { class: "mm-sw2__num" }, fB = {
  key: 0,
  class: "ri-check-line"
}, yB = { class: "mm-sw2__stxt" }, EB = { class: "mm-sw2__panel" }, $B = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, NB = { class: "ss-muted" }, VB = ["placeholder"], hB = { class: "mm-sw2__people" }, bB = ["disabled", "data-test", "onClick"], _B = {
  key: 0,
  class: "ss-muted"
}, BB = {
  key: 0,
  class: "ss-note danger"
}, wB = {
  key: 0,
  class: "ss-note danger"
}, SB = {
  key: 1,
  class: "ss-note"
}, DB = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, CB = { class: "ss-muted" }, TB = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, IB = { class: "mm-sw2__items" }, MB = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, zB = ["disabled"], AB = ["disabled"], jB = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, LB = ["disabled"], FB = ["disabled"], OB = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, UB = {
  key: 1,
  class: "ss-note danger"
}, PB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, RB = { class: "ss-muted" }, qB = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, HB = { class: "mm-sw2__opts" }, KB = ["disabled"], WB = { class: "mm-sw2__row" }, GB = ["disabled"], xB = { class: "mm-sw2__links" }, YB = { class: "mm-sw2__form" }, JB = { class: "mm-sw2__secret" }, QB = ["type", "placeholder"], XB = ["title", "disabled"], ZB = ["disabled"], ew = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, tw = { class: "mm-sw2__ol" }, lw = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, nw = { class: "mono" }, aw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, ow = { class: "ss-muted" }, sw = { class: "mm-sw2__box" }, rw = { class: "mm-sw2__boxhead" }, iw = { class: "mm-sw2__ol" }, cw = { class: "mm-sw2__row" }, dw = ["placeholder"], mw = ["disabled"], uw = ["disabled"], pw = { class: "mm-sw2__box" }, vw = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, kw = { class: "mm-sw2__row" }, gw = { class: "mm-sw2__who" }, fw = ["placeholder"], yw = ["disabled"], Ew = { class: "ss-muted" }, $w = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, Nw = { class: "ss-muted" }, Vw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, hw = { class: "ss-muted" }, bw = {
  key: 0,
  class: "ss-note warn"
}, _w = { class: "mm-sw2__consent" }, Bw = { class: "mm-sw2__row" }, ww = ["disabled"], Sw = ["disabled"], Dw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, Cw = { class: "ss-muted" }, Tw = ["disabled"], Iw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, Mw = { class: "mm-sw2__sum" }, zw = ["onClick"], Aw = { class: "ss-muted" }, jw = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, Lw = { class: "mm-sw2__foot" }, Fw = ["disabled"], Ow = ["disabled"], Uw = /* @__PURE__ */ e.defineComponent({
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
    ], r = [...n.map((R) => R.key), "finish"], u = s, o = e.ref(null), c = e.ref("models"), a = e.computed(() => r.indexOf(c.value)), d = e.reactive(/* @__PURE__ */ new Set()), i = e.ref(""), $ = e.ref(""), E = e.ref(!1), g = e.ref(""), w = e.ref(""), I = e.ref(""), k = e.ref(null), m = e.reactive({ corpId: "", agentId: "", secret: "" }), p = e.ref(""), S = e.ref(null), T = e.ref(""), M = e.ref(!1), z = e.ref(null), D = e.ref(null), O = e.ref(null), A = e.ref(!1), _ = e.ref(!1), y = e.ref(!1), N = e.ref([]), F = e.ref([]), L = e.ref(""), Q = e.computed(() => {
      const R = L.value.trim(), Z = R ? N.value.filter((v) => v.name.includes(R)) : N.value, B = [];
      for (const v of F.value) {
        const f = Z.filter((b) => b.deptId === v.id);
        f.length && B.push({ id: v.id, name: v.name, people: f });
      }
      const Y = Z.filter((v) => !F.value.some((f) => f.id === v.deptId));
      return Y.length && B.push({ id: "_", name: t.t("其他"), people: Y }), B;
    });
    function J(R) {
      const Z = /(\d{1,3}(?:\.\d{1,3}){3})/.exec(R)?.[1] ?? "";
      if (!Z) return "";
      const B = t.t("本机出口 IP（{p0}）不在企业可信 IP 中：请在企业微信管理后台「应用管理 → 本应用 → 企业可信 IP」里加上它，约 1 分钟后生效", { p0: Z });
      return R.includes(B) || /60020|可信 IP/.test(R) ? Z : "";
    }
    const U = e.ref({ shown: "", source: "" }), V = e.computed(() => $.value ? (U.value.shown === $.value ? J(U.value.source) : "") || J($.value) : "");
    async function W() {
      try {
        await navigator.clipboard.writeText(V.value);
      } catch {
      }
    }
    const ne = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    let oe = null;
    async function ae() {
      try {
        o.value = await se("setup.status"), i.value = "", y.value = !1;
        const R = o.value.me;
        (!oe || oe.id !== R.id || T.value.trim() === oe.mobile) && (T.value = R.mobile || ""), oe = { id: R.id, mobile: R.mobile || "" }, !m.corpId && o.value.wecom?.corpId && (m.corpId = o.value.wecom.corpId), !m.agentId && o.value.wecom?.agentId && (m.agentId = o.value.wecom.agentId), Te(o.value.modelDownload);
      } catch (R) {
        const Z = ht(R);
        ne.test(Z) || Z.includes(t.t("当前身份无效，请先选择身份")) ? await te() : i.value = ie.errorMessage(R);
      }
    }
    async function te() {
      try {
        const R = await se("people.list");
        F.value = R?.depts ?? [], N.value = R?.people ?? [];
      } catch {
      }
      L.value = "", y.value = !0;
    }
    function de(R) {
      return ce("identity", async () => {
        await se("identity.set", { personId: R }), bt(), await Ce().catch(() => null), y.value = !1, await ae();
      });
    }
    async function x() {
      if (!_.value && !m.secret && o.value?.wecom?.hasSecret)
        try {
          const R = await se("wecom.secret.reveal");
          m.secret = R?.secret || "";
        } catch (R) {
          $.value = ie.errorMessage(R);
          return;
        }
      _.value = !_.value;
    }
    function C(R) {
      const Z = o.value;
      if (!Z) return !1;
      switch (R) {
        case "models":
          return (Z.models.asrReady || Z.asr?.mode === "cloud" && !!Z.asr.cloud?.hasKey) && Z.models.speaker && Z.models.python && Z.models.ffmpeg;
        case "org":
          return Z.org.people > 0 && (Z.org.source !== "demo" || A.value);
        case "push":
          return !!Z.push.channel;
        case "mobile":
          return Z.mobile.running;
        case "voice":
          return Z.me.voiceprint;
        case "ai":
          return !!O.value?.ok;
      }
    }
    function P(R) {
      return R === "finish" ? "todo" : C(R) ? "done" : d.has(R) ? "skipped" : "todo";
    }
    const q = e.computed(() => n.filter((R) => C(R.key)).length);
    function me(R) {
      const Z = o.value;
      if (!Z) return "";
      switch (R) {
        case "models": {
          const B = Z.asr?.mode === "cloud" ? t.t("在线接口") : Z.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return C(R) ? t.t("{m} 和声纹模型已就绪", { m: B }) : t.t("推荐 {m}", { m: B });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: pe.value, n: Z.org.people });
        case "push":
          return Z.push.channel === "app" ? t.t("企微自建应用") : Z.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return Z.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return Z.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return O.value ? O.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const pe = e.computed(() => {
      const R = o.value?.org.source;
      return R === "wecom" ? t.t("企微通讯录") : R === "import" ? t.t("导入的通讯录") : R === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), le = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[o.value?.recommend.tier || "ok"]), h = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[o.value?.recommend.tier || "ok"]), j = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: o.value?.me.deptName || "",
      name: o.value?.me.name || ""
    }));
    let X = 0;
    async function ce(R, Z) {
      X++, E.value = !0, g.value = R, $.value = "";
      try {
        await Z();
      } catch (B) {
        const Y = ie.errorMessage(B);
        U.value = { shown: Y, source: ht(B) }, $.value = Y;
      } finally {
        X = Math.max(0, X - 1), E.value = X > 0, X || (g.value = "");
      }
    }
    function ve(R) {
      R && (c.value = R, $.value = "");
    }
    function Be() {
      c.value !== "finish" && d.add(c.value), ve(r[a.value + 1]);
    }
    e.watch(c, (R) => {
      R === "mobile" && o.value && !o.value.mobile.running && ce("mobile", async () => {
        await se("mobile.start"), await ae(), await Ce().catch(() => null);
      });
    });
    const we = () => window.electronAPI?.pyExt;
    let De = null, ye = null;
    const Ee = e.computed(() => o.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function Te(R) {
      if (!R) return;
      const Z = [o.value?.recommend.speakerInstallId || "speaker-campplus", Ee.value], B = Z.find((v) => R.activeId === v) || Z.find((v) => (R.queue || []).includes(v)) || "", Y = !!w.value;
      w.value = B, B ? (I.value = R.activeId === B ? R.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), $.value = "") : Y && (R.error ? ($.value = Se(R.error, t.t("下载失败")), I.value = "") : I.value = R.line || t.t("下载完成"));
    }
    async function he(R, Z = !1) {
      w.value = R, I.value = t.t("开始下载…"), $.value = "";
      try {
        const Y = await se("model.download.start", { ids: [R], ...Z ? { force: !0 } : {} });
        Te(Y);
        return;
      } catch (Y) {
        if (!/未知操作|unexpected action/i.test(ht(Y))) {
          w.value = "", $.value = ie.errorMessage(Y);
          return;
        }
      }
      const B = we();
      if (!B?.install) {
        w.value = "", $.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        Z && B.remove && await B.remove(R);
        const Y = await B.install(R);
        Y?.ok ? I.value = t.t("下载完成") : $.value = Se(Y?.error, t.t("下载失败")), await ae();
      } catch (Y) {
        $.value = ie.errorMessage(Y);
      } finally {
        w.value = "";
      }
    }
    function Me() {
      return ce("demo", async () => {
        const R = o.value?.org.source !== "demo" ? await se("org.sync", { source: "demo" }) : null;
        if (R?.error) throw new Error(R.error);
        A.value = !0, await Ce().catch(() => null), R?.needIdentity ? await te() : await ae();
      });
    }
    function H() {
      return ce("import", async () => {
        const R = await se("org.importFile");
        R && (k.value = R, await Ce().catch(() => null), R.needIdentity ? await te() : await ae());
      });
    }
    function G() {
      return ce("app", async () => {
        const R = { corpId: m.corpId.trim(), agentId: m.agentId.trim() };
        m.secret && (R.secret = m.secret), await se("wecom.save", R);
        const Z = await se("org.sync");
        if (Z?.error) throw new Error(Z.error);
        await Ce().catch(() => null), Z?.needIdentity ? await te() : await ae();
      });
    }
    function ee() {
      return ce("hook", async () => {
        S.value = null, await se("wecom.webhook.save", { url: p.value.trim() }), p.value = "", await ae(), await Ce().catch(() => null);
      });
    }
    function ke() {
      return ce("hookTest", async () => {
        const R = await se("wecom.webhook.test");
        S.value = { ok: !!R?.ok, error: R?.error };
      });
    }
    function $e() {
      return ce("mobileNo", async () => {
        o.value && (await se("org.person.contact", { personId: o.value.me.id, mobile: T.value.trim() }), oe = { id: o.value.me.id, mobile: T.value.trim() }, await ae());
      });
    }
    function ze() {
      return ce("voice", async () => {
        if (!(!z.value || !o.value)) {
          D.value = null;
          try {
            const R = await se("voiceprint.enrollData", { personId: o.value.me.id, consent: !0, data: z.value.data, ext: z.value.ext });
            D.value = { ok: !0, seconds: R?.seconds };
          } catch (R) {
            D.value = { ok: !1, error: ie.errorMessage(R) };
          }
          await ae();
        }
      });
    }
    function Ye() {
      return ce("voice", async () => {
        if (o.value) {
          D.value = null;
          try {
            const R = await se("voiceprint.import", { personId: o.value.me.id, consent: !0 });
            R && (D.value = { ok: !0, seconds: R.seconds });
          } catch (R) {
            D.value = { ok: !1, error: ie.errorMessage(R) };
          }
          await ae();
        }
      });
    }
    function Ne() {
      return ce("llm", async () => {
        O.value = await se("setup.llmTest");
      });
    }
    function Fe() {
      return ce("finish", async () => {
        await se("setup.finish"), await Ce().catch(() => null), u("done");
      });
    }
    return e.onMounted(() => {
      ae(), ye = Ke((Z) => {
        if (Z.type !== "model_download") return;
        const B = w.value;
        Te(Z.status), B && !w.value && ae();
      });
      const R = we();
      R?.onInstallProgress && (De = R.onInstallProgress((Z) => {
        Z?.id && Z.id === w.value && Z.line && (I.value = String(Z.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        De?.();
      } catch {
      }
      try {
        ye?.();
      } catch {
      }
    }), (R, Z) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": R.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", iB, [
        e.createElementVNode("header", cB, [
          e.createElementVNode("div", dB, [
            e.createElementVNode(
              "h2",
              null,
              e.toDisplayString(R.$t("配置引导")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(R.$t("把泰途会议智能管理要用到的配置一步步配好。每一步都可以先跳过，之后点右上角「配置引导」继续。")),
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
              onClick: Z[0] || (Z[0] = (B) => u("close"))
            },
            e.toDisplayString(R.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", mB, [
          e.createElementVNode("i", uB, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(q.value / n.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(R.$t("已完成 {a} / {b}", { a: q.value, b: n.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", pB, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": R.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(n, (B, Y) => e.createElementVNode("button", {
                key: B.key,
                type: "button",
                class: e.normalizeClass({ on: c.value === B.key, ok: P(B.key) === "done", skip: P(B.key) === "skipped" }),
                "data-test": `mm-setup-step-${B.key}`,
                onClick: (v) => ve(B.key)
              }, [
                e.createElementVNode("span", gB, [
                  P(B.key) === "done" ? (e.openBlock(), e.createElementBlock("i", fB)) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(Y + 1),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ]),
                e.createElementVNode("span", yB, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(B.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(me(B.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, kB)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, vB),
          e.createElementVNode("section", EB, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            y.value ? (e.openBlock(), e.createElementBlock("div", $B, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(R.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                NB,
                e.toDisplayString(R.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: N.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": Z[1] || (Z[1] = (B) => L.value = B),
                class: "mm-sw2__search",
                type: "search",
                placeholder: R.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, VB), [
                [e.vModelText, L.value]
              ]),
              e.createElementVNode("div", hB, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Q.value, (B) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: B.id
                    },
                    [
                      e.createElementVNode(
                        "h5",
                        null,
                        e.toDisplayString(B.name),
                        1
                        /* TEXT */
                      ),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(B.people, (Y) => (e.openBlock(), e.createElementBlock("button", {
                          key: Y.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: E.value,
                          "data-test": `mm-setup-me-${Y.id}`,
                          onClick: (v) => de(Y.id)
                        }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(Y.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(Y.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, bB))),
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
                  "p",
                  _B,
                  e.toDisplayString(R.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              $.value ? (e.openBlock(), e.createElementBlock("p", BB, [
                Z[23] || (Z[23] = e.createElementVNode(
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
            ])) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                i.value ? (e.openBlock(), e.createElementBlock("p", wB, [
                  Z[24] || (Z[24] = e.createElementVNode(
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
                !o.value && !i.value ? (e.openBlock(), e.createElementBlock("p", SB, [
                  Z[25] || (Z[25] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(R.$t("正在检测…")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                o.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 1 电脑配置与语音模型 "),
                    c.value === "models" ? (e.openBlock(), e.createElementBlock("div", DB, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(R.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        CB,
                        e.toDisplayString(R.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", TB, [
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(R.$t("处理器")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(o.value.hardware.cpu || o.value.hardware.arch),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "em",
                            null,
                            e.toDisplayString(R.$t("{n} 核", { n: o.value.hardware.cores })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(R.$t("内存")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(R.$t("{n} GB", { n: o.value.hardware.memGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(R.$t("模型所在磁盘剩余")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(o.value.hardware.freeDiskGb === null ? "—" : R.$t("{n} GB", { n: o.value.hardware.freeDiskGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(R.$t("评级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("b", null, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", h.value])
                              },
                              e.toDisplayString(le.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(Hl, {
                        "data-test": "mm-setup-asr",
                        onChanged: ae
                      }),
                      e.createElementVNode("ul", IB, [
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(R.$t("声纹模型 CAM++")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(R.$t("用来按声音认出是谁在发言")),
                              1
                              /* TEXT */
                            )
                          ]),
                          o.value.models.speaker ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createElementVNode(
                                "span",
                                MB,
                                e.toDisplayString(R.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!w.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: Z[2] || (Z[2] = (B) => he(o.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(w.value === o.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, zB)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!w.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: Z[3] || (Z[3] = (B) => he(o.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(w.value === o.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, AB))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(R.$t("重叠说话检测模型")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(R.$t("可选，1.5 MB：两人同时说话时分开认人；不装也能正常处理")),
                              1
                              /* TEXT */
                            )
                          ]),
                          o.value.models.overlap ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createElementVNode(
                                "span",
                                jB,
                                e.toDisplayString(R.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!w.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: Z[4] || (Z[4] = (B) => he(Ee.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(w.value === Ee.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, LB)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!w.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: Z[5] || (Z[5] = (B) => he(Ee.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(w.value === Ee.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, FB))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(R.$t("本机语音运行组件")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(R.$t("随应用自带的 Python 和 ffmpeg")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", o.value.models.python && o.value.models.ffmpeg ? "ok" : "bad"])
                            },
                            e.toDisplayString(o.value.models.python && o.value.models.ffmpeg ? R.$t("正常") : R.$t("缺失")),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ]),
                      I.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        OB,
                        e.toDisplayString(I.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      o.value.models.python && o.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", UB, [
                        Z[26] || (Z[26] = e.createElementVNode(
                          "i",
                          { class: "ri-error-warning-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(R.$t("本机语音运行组件不完整，录音没法处理。请重新安装应用，或到应用的 设置 → 语音 里修复。")),
                          1
                          /* TEXT */
                        )
                      ]))
                    ])) : c.value === "org" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createCommentVNode(" 2 组织架构 "),
                        e.createElementVNode("div", PB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(R.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            RB,
                            e.toDisplayString(R.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", qB, [
                            Z[27] || (Z[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(R.$t("现在：{src} · {n} 人 · {d} 个部门", { src: pe.value, n: o.value.org.people, d: o.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", HB, [
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(R.$t("先用演示组织")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(R.$t("20 人、6 个部门，和原型同名，适合演示和培训。右上角「当前身份」能切到任意人推进流程。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: E.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: Me
                              }, e.toDisplayString(o.value.org.source === "demo" ? R.$t("就用演示组织") : R.$t("换回演示组织")), 9, KB)
                            ]),
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(R.$t("导入通讯录表格（推荐）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(R.$t("企业微信管理后台 → 通讯录 → 批量导入/导出 → 导出成员，把导出的表格直接导进来。自己整理的表格也行：至少要有「姓名」「部门」，「手机」「账号」「是否部门负责人」「直属上级」有就更好。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", WB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: E.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: H
                                }, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(g.value === "import" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createTextVNode(
                                    e.toDisplayString(R.$t("选择表格导入")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, GB),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: Z[6] || (Z[6] = (B) => e.unref(je)(e.unref(He).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(R.$t("去企微后台导出")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  Z[28] || (Z[28] = e.createElementVNode(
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
                                e.toDisplayString(R.$t("企业微信自建应用")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(R.$t("有自建应用（CorpID、AgentID、Secret，且本机出口 IP 在企业可信 IP 里）时，直接从企微同步通讯录，通知按人发卡片。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", xB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: Z[7] || (Z[7] = (B) => e.unref(je)(e.unref(He).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(R.$t("打开企微·我的企业（查 CorpID）")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  Z[29] || (Z[29] = e.createElementVNode(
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
                                  onClick: Z[8] || (Z[8] = (B) => e.unref(je)(e.unref(He).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(R.$t("打开企微·应用管理")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  Z[30] || (Z[30] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ])
                              ]),
                              e.createElementVNode("div", YB, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": Z[9] || (Z[9] = (B) => m.corpId = B),
                                    type: "text",
                                    placeholder: "CorpID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-corp"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, m.corpId]
                                ]),
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": Z[10] || (Z[10] = (B) => m.agentId = B),
                                    type: "text",
                                    placeholder: "AgentID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-agent"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, m.agentId]
                                ]),
                                e.createElementVNode("span", JB, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": Z[11] || (Z[11] = (B) => m.secret = B),
                                    type: _.value ? "text" : "password",
                                    placeholder: o.value.wecom?.hasSecret ? R.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, QB), [
                                    [e.vModelDynamic, m.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: _.value ? R.$t("隐藏") : R.$t("查看"),
                                    disabled: E.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: x
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(_.value ? "ri-eye-off-line" : "ri-eye-line")
                                      },
                                      null,
                                      2
                                      /* CLASS */
                                    )
                                  ], 8, XB)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: E.value || !m.corpId.trim() || !m.agentId.trim() || !m.secret && !o.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: G
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(g.value === "app" ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(R.$t("保存并同步通讯录")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, ZB),
                              e.createElementVNode("details", ew, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(R.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", tw, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(R.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: Z[12] || (Z[12] = (B) => e.unref(je)(e.unref(He).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(R.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      Z[31] || (Z[31] = e.createElementVNode(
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
                                    e.toDisplayString(R.$t("应用详情 → 开发者接口 → 网页授权及 JS-SDK → 设置可信域名：填公司备案的域名，下载 WW_verify 开头的验证文件，放到网站根目录后点验证")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "li",
                                    null,
                                    e.toDisplayString(R.$t("同一页「企业可信 IP」：填这台电脑所在网络的公网出口 IP。不知道就先点上面的「保存并同步通讯录」，失败时这里会显示要填的 IP")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(R.$t("「我的企业」页面底部复制企业 ID（CorpID），应用详情里复制 AgentId 和 Secret，填到上面，再点「保存并同步通讯录」")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: Z[13] || (Z[13] = (B) => e.unref(je)(e.unref(He).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(R.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      Z[32] || (Z[32] = e.createElementVNode(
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
                          V.value ? (e.openBlock(), e.createElementBlock("p", lw, [
                            Z[34] || (Z[34] = e.createElementVNode(
                              "i",
                              { class: "ri-global-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createElementVNode("span", null, [
                              e.createTextVNode(
                                e.toDisplayString(R.$t("企业微信要求把这个 IP 加进应用的「企业可信 IP」：")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "b",
                                nw,
                                e.toDisplayString(V.value),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-btn sm",
                                onClick: W
                              },
                              e.toDisplayString(R.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: Z[14] || (Z[14] = (B) => e.unref(je)(e.unref(He).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(R.$t("去应用管理填写")) + " ",
                                1
                                /* TEXT */
                              ),
                              Z[33] || (Z[33] = e.createElementVNode(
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
                                  e.toDisplayString(R.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: k.value.people, d: k.value.depts, a: k.value.added.length, c: k.value.changed.length, l: k.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(k.value.warnings || [], (B, Y) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: Y },
                                    e.toDisplayString(B),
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
                        e.createElementVNode("div", aw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(R.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            ow,
                            e.toDisplayString(R.$t("发言待确认、新任务、到期提醒这些通知发到哪里。不配也能用，通知只进系统内的消息中心。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            {
                              class: e.normalizeClass(["ss-note", o.value.push.channel ? "ok" : "warn"]),
                              "data-test": "mm-setup-push-now"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(o.value.push.channel ? "ri-checkbox-circle-line" : "ri-information-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(o.value.push.channel === "app" ? R.$t("已连接企业微信自建应用：通知按人发卡片") : o.value.push.channel === "webhook" ? R.$t("已连接企微群机器人：通知发到群里") : R.$t("还没配置：通知只进消息中心")),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode("article", sw, [
                            e.createElementVNode("div", rw, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(R.$t("企微群机器人（推荐，最省事）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-link",
                                "data-test": "mm-setup-link-webhook-doc",
                                onClick: Z[15] || (Z[15] = (B) => e.unref(je)(e.unref(He).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(R.$t("查看企微官方说明")) + " ",
                                  1
                                  /* TEXT */
                                ),
                                Z[35] || (Z[35] = e.createElementVNode(
                                  "i",
                                  { class: "ri-external-link-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ])
                            ]),
                            e.createElementVNode("ol", iw, [
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(R.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(R.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(R.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode("div", cw, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": Z[16] || (Z[16] = (B) => p.value = B),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: o.value.push.hasWebhook ? R.$t("已配置 {m}，要换地址再粘贴", { m: o.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, dw), [
                                [e.vModelText, p.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: E.value || !p.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: ee
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(g.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(R.$t("保存")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, mw),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: E.value || !o.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: ke
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(g.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(R.$t("测试发送")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, uw)
                            ]),
                            S.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", S.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(S.value.ok ? R.$t("已发到群里，请到企微群里看一眼") : e.unref(Se)(S.value.error, R.$t("发送失败"))),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", pw, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(R.$t("让群消息真正提醒到人")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(R.$t("群机器人按手机号或企微账号提醒本人（对方企微里会有提醒）。导入的通讯录里带了就不用管；演示时可以把你自己的手机号填上，群里就会提醒到你。")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "p",
                              vw,
                              e.toDisplayString(R.$t("现在能提醒到本人的：{a} / {b} 人", { a: o.value.org.mentionable, b: o.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", kw, [
                              e.createElementVNode(
                                "span",
                                gw,
                                e.toDisplayString(o.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": Z[17] || (Z[17] = (B) => T.value = B),
                                type: "tel",
                                placeholder: R.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, fw), [
                                [e.vModelText, T.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: E.value || T.value.trim() === (o.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: $e
                              }, e.toDisplayString(R.$t("保存")), 9, yw)
                            ]),
                            e.createElementVNode(
                              "p",
                              Ew,
                              e.toDisplayString(R.$t("其他人的手机号、企微账号在「系统设置 → 通讯录」里逐个填。")),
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
                        e.createElementVNode("div", $w, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(R.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Nw,
                            e.toDisplayString(R.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(Gl)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : c.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", Vw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(R.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            hw,
                            e.toDisplayString(R.$t("采集过声纹的人，上传会议录音后会被自动认出来。先录你自己的；其他同事可以扫码在手机上自己录，或管理员在「系统设置 → 声纹库」代为导入。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            {
                              class: e.normalizeClass(["ss-note", o.value.me.voiceprint ? "ok" : "info"]),
                              "data-test": "mm-setup-voice-now"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(o.value.me.voiceprint ? "ri-checkbox-circle-line" : "ri-mic-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(o.value.me.voiceprint ? R.$t("{name} 的声纹已采集（重新录会覆盖）", { name: o.value.me.name }) : R.$t("{name} 还没有采集声纹", { name: o.value.me.name })) + " · " + e.toDisplayString(R.$t("全公司已采集 {a} / {b} 人", { a: o.value.voiceprints.collected, b: o.value.voiceprints.total })),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          o.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", bw, [
                            Z[36] || (Z[36] = e.createElementVNode(
                              "i",
                              { class: "ri-alert-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(R.$t("还没有下载声纹模型：请先在第 1 步下载。")),
                              1
                              /* TEXT */
                            )
                          ])),
                          e.createElementVNode("label", _w, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": Z[18] || (Z[18] = (B) => M.value = B),
                                type: "checkbox",
                                "data-test": "mm-setup-consent"
                              },
                              null,
                              512
                              /* NEED_PATCH */
                            ), [
                              [e.vModelCheckbox, M.value]
                            ]),
                            e.createElementVNode(
                              "span",
                              null,
                              e.toDisplayString(R.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(ql, {
                            script: j.value,
                            disabled: E.value || !o.value.models.speaker,
                            onRecorded: Z[19] || (Z[19] = (B) => z.value = B),
                            onReset: Z[20] || (Z[20] = (B) => z.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", Bw, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: E.value || !M.value || !z.value || !o.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: ze
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(g.value === "voice" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(R.$t("提交声纹")),
                                1
                                /* TEXT */
                              )
                            ], 8, ww),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: E.value || !M.value || !o.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: Ye
                            }, e.toDisplayString(R.$t("改用已有的录音文件")), 9, Sw)
                          ]),
                          D.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", D.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(D.value.ok ? R.$t("声纹已采集（{s} 秒）", { s: D.value.seconds }) : e.unref(Se)(D.value.error, R.$t("声纹采集失败"))),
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
                        e.createElementVNode("div", Dw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(R.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Cw,
                            e.toDisplayString(R.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: E.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: Ne
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g.value === "llm" ? "ri-loader-4-line spin" : "ri-flashlight-line")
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
                          ], 8, Tw),
                          O.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 0,
                              class: e.normalizeClass(["ss-note", O.value.ok ? "ok" : "warn"]),
                              "data-test": "mm-setup-llm-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(O.value.ok ? "ri-checkbox-circle-line" : "ri-alert-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(O.value.ok ? R.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: O.value.reply, s: ((O.value.ms || 0) / 1e3).toFixed(1) }) : R.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                        e.createElementVNode("div", Iw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(R.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", Mw, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(n, (B) => e.createElementVNode(
                                "li",
                                {
                                  key: B.key,
                                  class: e.normalizeClass(P(B.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(P(B.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createElementVNode(
                                    "strong",
                                    null,
                                    e.toDisplayString(B.title),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "span",
                                    null,
                                    e.toDisplayString(me(B.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  P(B.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (Y) => ve(B.key)
                                  }, e.toDisplayString(R.$t("去配置")), 9, zw)) : e.createCommentVNode("v-if", !0)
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
                            Aw,
                            e.toDisplayString(R.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    $.value ? (e.openBlock(), e.createElementBlock("p", jw, [
                      Z[37] || (Z[37] = e.createElementVNode(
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
        e.createElementVNode("footer", Lw, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: Z[21] || (Z[21] = (B) => ve(r[a.value - 1]))
          }, e.toDisplayString(R.$t("上一步")), 9, Fw),
          Z[38] || (Z[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          c.value !== "finish" && P(c.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: Be
            },
            e.toDisplayString(R.$t("先跳过")),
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
              onClick: Z[22] || (Z[22] = (B) => ve(r[a.value + 1]))
            },
            e.toDisplayString(R.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: E.value,
            "data-test": "mm-setup-done",
            onClick: Fe
          }, e.toDisplayString(R.$t("完成")), 9, Ow))
        ])
      ])
    ], 8, rB));
  }
}), Pw = /* @__PURE__ */ ge(Uw, [["__scopeId", "data-v-c9584488"]]), Rw = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, qw = { class: "mm-head" }, Hw = { class: "mm-head__top" }, Kw = { class: "mm-head__sub" }, Ww = ["title"], Gw = ["aria-expanded", "title"], xw = ["aria-label"], Yw = ["disabled", "title"], Jw = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, Qw = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, Xw = { class: "mm-id__tip" }, Zw = ["placeholder"], eS = {
  key: 1,
  class: "mm-id__state"
}, tS = {
  key: 2,
  class: "mm-id__state danger"
}, lS = {
  key: 3,
  class: "mm-id__list"
}, nS = ["disabled", "data-test", "onClick"], aS = { class: "mm-id__name" }, oS = {
  key: 0,
  class: "mm-id__tag"
}, sS = {
  key: 0,
  class: "mm-id__state"
}, rS = {
  class: "mm-tabs",
  role: "tablist"
}, iS = ["aria-selected", "data-test", "onClick"], cS = {
  key: 0,
  class: "mm-badge"
}, dS = {
  key: 0,
  class: "ss-note danger"
}, mS = {
  key: 1,
  class: "ss-note"
}, uS = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, pS = ["disabled"], vS = {
  key: 1,
  class: "ss-note warn"
}, Vl = "totalclaw:meeting-mgmt-tab:v1", kS = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(l) {
    const s = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], n = _e.useNotificationStore(), r = fe, u = e.computed(() => r.value?.me ?? null), o = e.computed(() => Re.value.tab), c = e.ref(""), a = e.ref(!1), d = e.ref(0), i = e.ref(null), $ = e.reactive({}), E = e.ref(!1), g = e.computed(() => !!u.value?.isAdmin || (r.value?.settings.adminIds.length ?? 0) === 0), w = e.computed(() => !!r.value && (r.value.canSwitchIdentity ?? (g.value || !!at.value))), I = e.computed(() => s.filter((le) => le.key !== "settings" || !!u.value?.isAdmin)), k = e.computed(() => `${u.value?.person?.id || "none"}:${d.value}`);
    function m(le) {
      const h = r.value?.badges;
      return h ? le === "home" ? h.home : le === "meetings" ? h.meetings : le === "tasks" ? h.tasks : 0 : 0;
    }
    function p(le, h) {
      $[le] = typeof h == "string" ? h : "";
    }
    const S = e.computed(() => {
      if (o.value === "settings") return t.t("管理员");
      const le = $[o.value];
      return le || (u.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), T = e.ref(null), M = e.ref(!1), z = e.ref(""), D = e.ref(!1), O = e.ref(""), A = e.ref(!1), _ = e.ref({ depts: [], people: [] }), y = e.computed(() => Sl(_.value, z.value)), N = e.computed(() => _.value.people.find((le) => le.id === at.value)?.name || ""), F = (le) => (r.value?.settings.adminIds || []).includes(le);
    async function L() {
      if (w.value) {
        M.value = !0, z.value = "", D.value = !0, O.value = "";
        try {
          _.value = await et();
        } catch (le) {
          O.value = ie.errorMessage(le);
        } finally {
          D.value = !1;
        }
      }
    }
    function Q() {
      if (M.value) {
        M.value = !1;
        return;
      }
      L();
    }
    async function J(le) {
      if (!A.value) {
        if (le === u.value?.person?.id) {
          M.value = !1;
          return;
        }
        A.value = !0;
        try {
          await se("identity.set", { personId: le }), await Ce(), M.value = !1;
          const h = u.value?.person?.name || "";
          n.success(t.t("当前身份已切换为 {name}", { name: h }));
        } catch (h) {
          O.value = ie.errorMessage(h), n.error(ie.errorMessage(h));
        } finally {
          A.value = !1;
        }
      }
    }
    const U = e.ref(null), V = e.ref(!1);
    function W(le) {
      le.key === "Escape" && V.value && (V.value = !1);
    }
    function ne(le) {
      if (V.value && le.target instanceof Element && !U.value?.contains(le.target) && !le.target.closest(".mm-mob-modal") && (V.value = !1), !M.value) return;
      const h = T.value;
      h && le.target instanceof Node && h.contains(le.target) || (M.value = !1);
    }
    async function oe() {
      c.value = "";
      try {
        await Ce();
      } catch (le) {
        c.value = ie.errorMessage(le);
      }
    }
    async function ae() {
      if (!a.value) {
        a.value = !0;
        try {
          await se("demo.load"), bt(), await Ce(), d.value += 1, n.success(t.t("演示数据已载入"));
        } catch (le) {
          n.error(ie.errorMessage(le));
        } finally {
          a.value = !1;
        }
      }
    }
    let te = null;
    function de() {
      te || (te = setTimeout(() => {
        te = null, Ce().catch(() => {
        });
        try {
          i.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const x = e.computed(() => !!r.value && !u.value?.person && r.value.org.peopleCount > 0 && !!r.value.canSwitchIdentity);
    e.watch(() => r.value?.setupPending, (le) => {
      le && !ll.value && (ll.value = !0, E.value = !0);
    }, { immediate: !0 }), e.watch(x, (le) => {
      le && (E.value = !0);
    }, { immediate: !0 });
    function C() {
      E.value = !1, bt(), d.value += 1, n.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => u.value, (le) => {
      le?.isAdmin && le.person?.id && en(le.person.id);
    }, { immediate: !0 }), e.watch(() => u.value?.person?.id, () => {
      for (const le of Object.keys($)) delete $[le];
    }), e.watch([o, () => u.value?.isAdmin, r], () => {
      r.value && o.value === "settings" && !u.value?.isAdmin && pt("home");
    }), e.watch(o, (le) => {
      try {
        localStorage.setItem(Vl, le);
      } catch {
      }
    });
    const P = Bt.useRoute(), q = Bt.useRouter();
    function me() {
      const le = P?.query || {}, h = Jl(le.mmOpen);
      if (!h) return;
      Ie(h);
      const j = {};
      for (const [X, ce] of Object.entries(le)) X !== "mmOpen" && X !== "mmN" && (j[X] = ce);
      try {
        Promise.resolve(q?.replace?.({ path: P.path, query: j })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [P?.query?.mmOpen, P?.query?.mmN], me, { immediate: !0 });
    let pe = null;
    return e.onMounted(() => {
      if (Re.value.seq === 0)
        try {
          const le = localStorage.getItem(Vl);
          le && s.some((h) => h.key === le) && le !== "home" && pt(le);
        } catch {
        }
      oe(), pe = Ke((le) => {
        le && (le.type === "changed" ? ((le.scope === "org" || le.scope === "all") && bt(), de()) : le.type === "mobile" && r.value && (r.value = { ...r.value, mobile: { running: le.running, url: le.url } }));
      }), document.addEventListener("mousedown", ne), document.addEventListener("keydown", W);
    }), e.onBeforeUnmount(() => {
      pe?.(), te && clearTimeout(te), document.removeEventListener("mousedown", ne), document.removeEventListener("keydown", W);
    }), (le, h) => (e.openBlock(), e.createElementBlock("div", Rw, [
      e.createElementVNode("section", qw, [
        e.createElementVNode("div", Hw, [
          e.createVNode(Yl),
          h[13] || (h[13] = e.createElementVNode(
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
            Kw,
            e.toDisplayString(le.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
            1
            /* TEXT */
          ),
          h[14] || (h[14] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(r) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(r).wecomConnected || e.unref(r).pushChannel === "webhook" }]),
            title: e.unref(r).wecomConnected ? le.$t("通讯录与消息卡片走企业微信") : e.unref(r).pushChannel === "webhook" ? le.$t("通知发到企微群（群机器人）") : le.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(r).wecomConnected ? le.$t("企微已连接") : e.unref(r).pushChannel === "webhook" ? le.$t("群机器人已连接") : le.$t("未连接企微")), 11, Ww)) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 手机端：原来在首页底部的横条，收进这个按钮（点开是同一张卡：服务开关、地址、本人专属二维码） "),
          e.unref(r) ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              ref_key: "mobRoot",
              ref: U,
              class: "mm-mobbtn"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", { on: V.value }]),
                "aria-expanded": V.value,
                title: e.unref(r).mobile?.running ? le.$t("手机页服务运行中，点开扫码") : le.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: h[0] || (h[0] = (j) => V.value = !V.value)
              }, [
                h[9] || (h[9] = e.createElementVNode(
                  "i",
                  { class: "ri-smartphone-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(le.$t("手机端")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-mobbtn__dot", { on: e.unref(r).mobile?.running }]),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 10, Gw),
              V.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": le.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(Gl)
              ], 8, xw)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(r) && (u.value?.isAdmin || x.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: h[1] || (h[1] = (j) => E.value = !0)
          }, [
            h[10] || (h[10] = e.createElementVNode(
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
              ref: T,
              class: "mm-id"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["mm-id__pill", { switchable: w.value }]),
                disabled: !e.unref(r),
                title: w.value ? le.$t("切换当前身份") : le.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: Q
              }, [
                u.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(S.value) + " · " + e.toDisplayString(u.value.person.name),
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
                w.value ? (e.openBlock(), e.createElementBlock("i", Jw)) : e.createCommentVNode("v-if", !0)
              ], 10, Yw),
              M.value ? (e.openBlock(), e.createElementBlock("div", Qw, [
                e.createElementVNode(
                  "p",
                  Xw,
                  e.toDisplayString(le.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(at) && e.unref(at) !== u.value?.person?.id && N.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: h[2] || (h[2] = (j) => J(e.unref(at)))
                }, [
                  h[11] || (h[11] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(le.$t("回到 {name}（管理员）", { name: N.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": h[3] || (h[3] = (j) => z.value = j),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: le.$t("搜索姓名")
                }, null, 8, Zw), [
                  [e.vModelText, z.value]
                ]),
                D.value ? (e.openBlock(), e.createElementBlock("p", eS, [
                  h[12] || (h[12] = e.createElementVNode(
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
                ])) : O.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  tS,
                  e.toDisplayString(O.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", lS, [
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
                          e.renderList(j.people, (X) => (e.openBlock(), e.createElementBlock("button", {
                            key: X.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: X.id === u.value?.person?.id }]),
                            disabled: A.value,
                            "data-test": `mm-identity-${X.id}`,
                            onClick: (ce) => J(X.id)
                          }, [
                            e.createElementVNode(
                              "span",
                              {
                                class: "mm-av",
                                style: e.normalizeStyle({ background: e.unref(be)(X.name).color })
                              },
                              e.toDisplayString(e.unref(be)(X.name).text),
                              5
                              /* TEXT, STYLE */
                            ),
                            e.createElementVNode(
                              "span",
                              aS,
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
                            F(X.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              oS,
                              e.toDisplayString(le.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, nS))),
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
                    sS,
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
        e.createElementVNode("nav", rS, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(I.value, (j) => (e.openBlock(), e.createElementBlock("button", {
              key: j.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: o.value === j.key }]),
              "aria-selected": o.value === j.key,
              "data-test": `mm-tab-${j.key}`,
              onClick: (X) => e.unref(pt)(j.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(j.title),
                1
                /* TEXT */
              ),
              m(j.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                cS,
                e.toDisplayString(m(j.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, iS))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      c.value && !e.unref(r) ? (e.openBlock(), e.createElementBlock("p", dS, [
        h[15] || (h[15] = e.createElementVNode(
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
          e.toDisplayString(le.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(r) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(r).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", uS, [
            h[17] || (h[17] = e.createElementVNode(
              "i",
              { class: "ri-team-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(g.value ? le.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : le.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            g.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: a.value,
              "data-test": "mm-demo-load",
              onClick: ae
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
                e.toDisplayString(le.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, pS)) : e.createCommentVNode("v-if", !0)
          ])) : u.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", vS, [
            h[18] || (h[18] = e.createElementVNode(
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
            w.value ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                onClick: L
              },
              e.toDisplayString(le.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: k.value,
            class: "mm-body"
          }, [
            u.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                o.value === "home" ? (e.openBlock(), e.createBlock(
                  Fo,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: i,
                    onRole: h[4] || (h[4] = (j) => p("home", j))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "meetings" ? (e.openBlock(), e.createBlock(
                  sv,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: i,
                    onRole: h[5] || (h[5] = (j) => p("meetings", j))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "tasks" ? (e.openBlock(), e.createBlock(
                  Xg,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: i,
                    onRole: h[6] || (h[6] = (j) => p("tasks", j))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "projects" ? (e.openBlock(), e.createBlock(
                  aE,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: i,
                    onRole: h[7] || (h[7] = (j) => p("projects", j))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            o.value === "settings" ? (e.openBlock(), e.createBlock(
              $_,
              {
                key: 1,
                ref_key: "tabRef",
                ref: i
              },
              null,
              512
              /* NEED_PATCH */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock("p", mS, [
        h[16] || (h[16] = e.createElementVNode(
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
      E.value ? (e.openBlock(), e.createBlock(Pw, {
        key: 3,
        onClose: h[8] || (h[8] = (j) => E.value = !1),
        onDone: C
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), fS = /* @__PURE__ */ ge(kS, [["__scopeId", "data-v-af0caf2f"]]), Zt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Zt) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Zt.default;
const gS = /* @__PURE__ */ xl({
  __proto__: null
}, [Zt]);
export {
  fS as default
};
