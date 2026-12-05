function Al(l, r) {
  for (var n = 0; n < r.length; n++) {
    const i = r[n];
    if (typeof i != "string" && !Array.isArray(i)) {
      for (const u in i)
        if (u !== "default" && !(u in l)) {
          const o = Object.getOwnPropertyDescriptor(i, u);
          o && Object.defineProperty(l, u, o.get ? o : {
            enumerable: !0,
            get: () => i[u]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(l, Symbol.toStringTag, { value: "Module" }));
}
const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const Nt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!Nt) throw new Error("宿主模块未就绪：npm:vue-router");
Nt.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const $e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!$e) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
$e.default;
const il = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!il) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const zl = il.default, Ft = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Ft) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Ft.default;
const oe = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!oe) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
oe.default;
async function le(l, r) {
  const n = window.electronAPI?.workbenches?.meetingMgmt;
  if (!n?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return n.invoke(l, Ft.toPlain(r ?? {}));
}
function Re(l) {
  const r = window.electronAPI?.workbenches?.meetingMgmt;
  return r?.onEvent ? r.onEvent(l) : () => {
  };
}
const Ue = {
  contacts: "https://work.weixin.qq.com/wework_admin/frame#contacts",
  apps: "https://work.weixin.qq.com/wework_admin/frame#apps",
  profile: "https://work.weixin.qq.com/wework_admin/frame#profile",
  webhookDoc: "https://developer.work.weixin.qq.com/document/path/91770"
};
function Ie(l) {
  if (!l) return;
  const r = window.electronAPI;
  typeof r?.openExternal == "function" ? r.openExternal(l) : typeof r?.shell?.openExternal == "function" ? r.shell.openExternal(l) : window.open(l, "_blank", "noopener");
}
const ve = e.ref(null), Rt = e.ref(!1);
async function _e() {
  const l = await le("boot");
  return ve.value = l, l;
}
const Vt = e.ref(""), Fe = e.ref({ tab: "home", seq: 0 });
function it(l) {
  Fe.value = { tab: l, seq: Fe.value.seq + 1 };
}
const qt = e.ref("");
function Be(l) {
  const r = l.kind === "task" ? "tasks" : l.kind === "meeting" || l.kind === "meeting_plan" ? "meetings" : "projects";
  Fe.value = { tab: r, link: l, seq: Fe.value.seq + 1 };
}
function jl(l) {
  const r = Array.isArray(l) ? l[0] : l;
  if (typeof r != "string") return null;
  const n = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(r.trim());
  return n ? { kind: n[1], id: n[2] } : null;
}
const Ct = {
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
}, cl = [
  { key: "upload", label: t.t("上传"), statuses: ["pending_upload"] },
  { key: "process", label: t.t("处理"), statuses: ["processing", "failed", "pending_assign"] },
  { key: "confirm", label: t.t("发言确认"), statuses: ["pending_confirm"] },
  { key: "review", label: t.t("终审"), statuses: ["pending_review"] },
  { key: "final", label: t.t("定稿"), statuses: ["finalized", "ended"] },
  { key: "plan", label: t.t("方案"), statuses: ["pending_owner", "plan_confirm"] },
  { key: "dispatched", label: t.t("已派发"), statuses: ["dispatched"] }
];
function Ll(l) {
  const r = cl.findIndex((n) => n.statuses.includes(l));
  return r < 0 ? 0 : r;
}
const At = {
  offline: t.t("线下"),
  tencent: t.t("腾讯会议"),
  zoom: t.t("Zoom")
}, at = {
  to_accept: t.t("待接收"),
  not_started: t.t("未开始"),
  in_progress: t.t("进行中"),
  done: t.t("已完成"),
  cancelled: t.t("已取消")
};
function dl(l) {
  return l ? l.stage === "review" ? t.t("异议处理中 · 待复核") : l.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : l.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const zt = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, ct = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
}, Fl = {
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
}, Pl = {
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
const Ht = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function fe(l) {
  const r = String(l || "?");
  let n = 0;
  for (const i of r) n = n * 31 + i.charCodeAt(0) >>> 0;
  return { text: r.slice(0, 1), color: Ht[n % Ht.length] };
}
const Pt = (l) => l && /^\d{4}-\d{2}-\d{2}$/.test(l) ? l.slice(5) : l || "-";
function jt(l) {
  if (!l) return "-";
  const r = new Date(l), n = (i) => String(i).padStart(2, "0");
  return `${r.getFullYear()}-${n(r.getMonth() + 1)}-${n(r.getDate())}`;
}
function ze(l) {
  const r = Math.max(0, Math.floor(l || 0)), n = Math.floor(r / 3600), i = Math.floor(r % 3600 / 60), u = r % 60, o = (c) => String(c).padStart(2, "0");
  return n ? `${n}:${o(i)}:${o(u)}` : `${o(i)}:${o(u)}`;
}
function ml(l, r = Date.now()) {
  if (!l) return "";
  const n = r - l;
  if (n < 6e4) return t.t("刚刚");
  if (n < 36e5) return t.t("{n} 分钟前", { n: Math.floor(n / 6e4) });
  const i = new Date(l), u = (d) => String(d).padStart(2, "0"), o = new Date(r), c = new Date(r - 864e5), a = `${u(i.getHours())}:${u(i.getMinutes())}`;
  return i.toDateString() === o.toDateString() ? t.t("今天 {t}", { t: a }) : i.toDateString() === c.toDateString() ? t.t("昨天 {t}", { t: a }) : `${u(i.getMonth() + 1)}-${u(i.getDate())} ${a}`;
}
const Kt = e.ref(!1), Mt = e.ref(""), ul = "totalclaw:meeting-mgmt-operator:v1";
function Ul() {
  try {
    return localStorage.getItem(ul) || "";
  } catch {
    return "";
  }
}
const Ze = e.ref(Ul());
function Ol(l) {
  Ze.value = l;
  try {
    localStorage.setItem(ul, l);
  } catch {
  }
}
let xe = null;
function Ye(l = !1) {
  if (!l && xe && Date.now() - xe.at < 3e4) return xe.data;
  const r = le("people.list").then((n) => ({ depts: n?.depts ?? [], people: n?.people ?? [] }));
  return xe = { at: Date.now(), data: r }, r.catch(() => {
    xe = null;
  }), r;
}
function ft() {
  xe = null;
}
function pl(l, r = "", n) {
  const i = r.trim().toLowerCase(), u = l.people.filter((d) => !d.left && !0 && (!i || d.name.toLowerCase().includes(i) || (d.title || "").toLowerCase().includes(i))), o = [], c = /* @__PURE__ */ new Set();
  for (const d of l.depts) {
    const s = u.filter((N) => N.deptId === d.id);
    c.add(d.id), s.length && o.push({ id: d.id, name: d.name, people: s });
  }
  const a = u.filter((d) => !c.has(d.deptId));
  return a.length && o.push({ id: "", name: t.t("其他"), people: a }), o;
}
const Le = (l) => String(l).padStart(2, "0");
function Pe(l) {
  if (!l) return "-";
  const r = new Date(l);
  return `${r.getFullYear()}-${Le(r.getMonth() + 1)}-${Le(r.getDate())} ${Le(r.getHours())}:${Le(r.getMinutes())}`;
}
function $t(l) {
  if (!l) return "-";
  const r = new Date(l);
  return `${Le(r.getMonth() + 1)}-${Le(r.getDate())}`;
}
function Et(l) {
  const r = new Date(l);
  return `${r.getFullYear()}-${Le(r.getMonth() + 1)}-${Le(r.getDate())}`;
}
function Rl(l) {
  const r = new Date(l);
  return `${Et(l)}T${Le(r.getHours())}:${Le(r.getMinutes())}`;
}
function ql(l) {
  const r = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(l || "");
  return r ? new Date(+r[1], +r[2] - 1, +r[3], +r[4], +r[5]).getTime() : NaN;
}
function Hl(l) {
  const r = Number(l) || 0;
  return r >= 1024 ** 3 ? `${(r / 1024 ** 3).toFixed(2)} GB` : r >= 1024 ** 2 ? `${(r / 1024 ** 2).toFixed(1)} MB` : r >= 1024 ? `${Math.round(r / 1024)} KB` : `${r} B`;
}
function Kl(l) {
  const r = Math.round(Number(l) || 0);
  if (!r) return "";
  const n = Math.max(1, Math.round(r / 60));
  return n < 60 ? t.t("{n} 分钟", { n }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Le(n % 60) });
}
function Wl(l) {
  const r = Math.max(0, Math.floor(l / 1e3));
  if (r < 60) return t.t("{n} 秒", { n: r });
  const n = Math.floor(r / 60);
  return n < 60 ? t.t("{m} 分 {s} 秒", { m: n, s: r % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Le(n % 60) });
}
const Gl = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function Yl(l, r = Date.now()) {
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(l || "");
  if (!n) return { day: "", md: l || "-" };
  const i = `${n[2]}-${n[3]}`;
  if (l === Et(r)) return { day: t.t("今天"), md: i };
  if (l === Et(r + 864e5)) return { day: t.t("明天"), md: i };
  const u = new Date(+n[1], +n[2] - 1, +n[3]).getDay();
  return { day: Gl()[u], md: i };
}
const st = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function Jl(l) {
  const r = l + 1;
  let n = !1;
  try {
    n = String(t.i18n.global.locale.value || "zh-CN") === "zh-CN";
  } catch {
    n = !0;
  }
  if (!n) return String(r);
  const i = st[10];
  return r <= 10 ? st[r] : r < 20 ? i + st[r - 10] : r < 100 ? st[Math.floor(r / 10)] + i + (r % 10 ? st[r % 10] : "") : String(r);
}
const bt = {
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
}, lt = {
  extract: t.t("提取音轨"),
  transcribe: t.t("转写"),
  diarize: t.t("识别发言人"),
  parse: t.t("解析文字记录"),
  organize: t.t("AI 整理纪要"),
  done: t.t("处理完成")
}, Wt = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function Gt(l, r) {
  const n = Array.isArray(l) ? l : [], i = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
  for (const a of n) {
    if (a.projectId) {
      const d = i.get(a.projectId) ?? { id: a.projectId, label: a.projectName || a.projectId, count: 0 };
      d.count += 1, i.set(a.projectId, d);
    }
    if (a.meetingId && (!r || a.projectId === r)) {
      const d = u.get(a.meetingId) ?? { id: a.meetingId, label: "", title: a.meetingTitle || a.meetingId, projectName: a.projectName || "", count: 0 };
      d.count += 1, u.set(a.meetingId, d);
    }
  }
  const o = [...u.values()].map((a) => ({ ...a, label: r || !a.projectName ? a.title : `${a.title} · ${a.projectName}` })), c = /* @__PURE__ */ new Map();
  for (const a of o) {
    const d = (c.get(a.label) ?? 0) + 1;
    c.set(a.label, d), d > 1 && (a.label = `${a.label} (${d})`);
  }
  return {
    projects: [...i.values()],
    meetings: o.map(({ id: a, label: d, count: s }) => ({ id: a, label: d, count: s }))
  };
}
function Yt(l, r) {
  return (Array.isArray(l) ? l : []).filter((i) => (!r.projectId || i.projectId === r.projectId) && (!r.meetingId || i.meetingId === r.meetingId));
}
const Jt = [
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
], ht = { urgent: 0, today: 1, week: 2 };
function Ql(l) {
  const r = Array.isArray(l) ? l : [], n = /* @__PURE__ */ new Map();
  for (const o of r) {
    const c = o.type === "update_progress" && o.urgency === "urgent" ? "overdue_task" : o.type;
    n.has(c) || n.set(c, []), n.get(c).push(o);
  }
  const i = (o) => {
    const c = Jt.indexOf(o);
    return c < 0 ? Jt.length : c;
  }, u = [...n.entries()].map(([o, c]) => ({
    key: o,
    title: o === "overdue_task" ? t.t("任务逾期") : Fl[o] || o,
    urgent: c.some((a) => a.urgency === "urgent"),
    items: [...c].sort((a, d) => ht[a.urgency] - ht[d.urgency] || (a.at || 0) - (d.at || 0))
  }));
  return u.sort((o, c) => Number(c.urgent) - Number(o.urgent) || i(o.key) - i(c.key)), u;
}
const Xl = {
  speech_confirm: t.t("等确认发言"),
  plan_confirm: t.t("等确认方案"),
  accept_task: t.t("等接收任务"),
  dept_reply: t.t("等回应驳回"),
  task_overdue: t.t("任务逾期"),
  task_progress: t.t("等更新进度")
}, Qt = ["speech_confirm", "plan_confirm", "accept_task", "dept_reply", "task_overdue", "task_progress"];
function Zl(l) {
  const r = /* @__PURE__ */ new Map();
  for (const i of Array.isArray(l) ? l : [])
    r.has(i.type) || r.set(i.type, []), r.get(i.type).push(i);
  const n = (i) => {
    const u = Qt.indexOf(i);
    return u < 0 ? Qt.length : u;
  };
  return [...r.entries()].map(([i, u]) => ({
    key: i,
    title: Xl[i] || i,
    urgent: u.some((o) => o.urgency === "urgent"),
    items: [...u].sort((o, c) => ht[o.urgency] - ht[c.urgency] || (o.since || 0) - (c.since || 0))
  })).sort((i, u) => Number(u.urgent) - Number(i.urgent) || n(i.key) - n(u.key));
}
function xl(l) {
  if (!l) return "";
  const r = l.me?.person?.name;
  if (r && (l.projects || []).some((i) => i.ownerName === r)) return t.t("项目负责人");
  const n = new Set((l.todos || []).map((i) => i.type));
  return n.has("arbitrate") || n.has("review_report") ? t.t("项目负责人") : n.has("review_minutes") || n.has("assign_speaker") || n.has("decide_tasks") || n.has("assign_owner") || n.has("retry_process") || n.has("resolve_dispute") || n.has("proxy_confirm") ? t.t("主持人") : n.has("confirm_plan") || n.has("review_objection") ? t.t("任务负责人") : n.has("accept_task") || n.has("update_progress") || n.has("do_task") || n.has("dept_reply") ? t.t("部门负责人") : n.has("confirm_speech") ? t.t("发言人") : l.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function en(l, r) {
  if (!l) return "";
  const n = l.meeting.status;
  return l.my.isPlanOwner && (n === "plan_confirm" || n === "dispatched") ? t.t("任务负责人") : l.my.isHost ? t.t("主持人") : l.my.isPlanOwner ? t.t("任务负责人") : l.my.isSpeaker ? t.t("发言人") : r && l.meeting.attendeeIds.includes(r) ? t.t("参会人") : t.t("项目成员");
}
function nt(l, r) {
  return l.speakers.find((n) => n.label === r)?.personId;
}
function Tt(l, r) {
  return l.speakers.find((n) => n.label === r);
}
function tn(l, r) {
  return Tt(l, r)?.kind === "ignored";
}
function dt(l, r) {
  const n = Tt(l.meeting, r);
  if (n?.kind === "external") return n.externalName || r;
  if (n?.kind === "ignored") return t.t("无效 / 杂音");
  const i = n?.personId;
  return i && l.names[i] ? l.names[i].name : t.t("未识别 {label}", { label: r });
}
function ln(l, r) {
  const n = Tt(l.meeting, r);
  return n?.kind === "external" ? t.t("外部") : n?.personId && l.names[n.personId]?.left ? t.t("已离职") : "";
}
function mt(l, r, n) {
  if (Tt(l.meeting, r)?.kind) return !1;
  if (l.my.myLabels.includes(r)) return !0;
  const i = nt(l.meeting, r);
  return !!n && i === n;
}
function nn(l, r) {
  const n = l.meeting;
  return n.status !== "pending_confirm" || !n.segments.some((u) => mt(l, u.speakerLabel, r)) ? !1 : l.my.isHost ? (r ? n.confirmations.find((u) => u.personId === r) : void 0)?.status === "pending" : !0;
}
function an(l, r, n = 2) {
  const i = l.meeting.segments.map((o, c) => ({ s: o, idx: c })).sort((o, c) => o.s.start - c.s.start || o.idx - c.idx).map((o) => o.s), u = /* @__PURE__ */ new Map();
  for (let o = 0; o < i.length; o++) {
    const c = i[o];
    if (!mt(l, c.speakerLabel, r)) continue;
    const a = [];
    for (let d = o - 1; d >= 0 && a.length < n; d--) {
      const s = i[d];
      if (mt(l, s.speakerLabel, r)) break;
      a.unshift(s);
    }
    a.length && u.set(c.id, a);
  }
  return u;
}
function on(l) {
  const r = l.meeting, n = new Map(r.segments.map((a) => [a.id, a])), i = /* @__PURE__ */ new Set(), u = [], o = (a) => {
    const d = [];
    for (const s of a) {
      const N = n.get(s);
      if (!N) continue;
      const y = dt(l, N.speakerLabel);
      d.includes(y) || d.push(y);
    }
    return d;
  };
  for (const a of r.topics || []) {
    const d = (a.segmentIds || []).filter((s) => n.has(s) && !i.has(s));
    d.forEach((s) => i.add(s)), u.push({ id: a.id, title: a.title, segmentIds: d, speakers: o(d) });
  }
  const c = r.segments.filter((a) => !i.has(a.id)).sort((a, d) => a.start - d.start).map((a) => a.id);
  return c.length && u.push({ id: "__rest", title: u.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: c, speakers: o(c) }), u;
}
function sn(l, r) {
  const n = l?.log?.length ? l.log[l.log.length - 1].at : void 0;
  return Math.max(r || 0, n || 0, l?.startedAt || 0) || void 0;
}
const rn = 10 * 6e4, cn = {
  class: "mm-pcols",
  "data-test": "mm-pcols"
}, dn = {
  key: 0,
  class: "mm-pcols__empty"
}, mn = {
  class: "mm-pcol",
  "data-test": "mm-pcol-projects"
}, un = { class: "mm-pcol__head" }, pn = { class: "mm-pcol__n" }, vn = ["aria-label"], kn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], gn = { class: "mm-item__main" }, yn = ["title"], fn = ["title"], $n = { class: "mm-item__foot" }, Nn = ["title"], Vn = { class: "mm-bar" }, En = {
  class: "mm-pcol",
  "data-test": "mm-pcol-meetings"
}, bn = { class: "mm-pcol__head" }, hn = { class: "mm-pcol__n" }, _n = {
  key: 0,
  class: "mm-pcol__ctx",
  "data-test": "mm-pcol-project-ctx"
}, Bn = ["title"], Sn = ["aria-label"], wn = {
  key: 0,
  class: "mm-pcol__none",
  "data-test": "mm-pcol-meetings-empty"
}, Dn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], Cn = { class: "mm-item__main" }, Tn = ["title"], In = ["title"], Mn = { class: "mm-item__foot" }, An = ["title"], zn = { class: "mm-bar" }, jn = {
  class: "mm-pcol prog",
  "data-test": "mm-pcol-progress"
}, Ln = { class: "mm-pcol__head" }, Fn = ["title"], Pn = { class: "mm-prog__head" }, Un = ["aria-label"], On = ["aria-current"], Rn = { class: "mm-steps__dot" }, qn = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Hn = { class: "mm-steps__label" }, Kn = { class: "mm-facts" }, Wn = {
  key: 0,
  class: "mm-bar wide"
}, Gn = {
  key: 1,
  class: "mm-prog__note",
  "data-test": "mm-prog-note"
}, Yn = { class: "mm-facts" }, Jn = {
  key: 0,
  class: "mm-bar wide"
}, Qn = {
  key: 3,
  class: "mm-ptasks",
  "data-test": "mm-prog-tasks"
}, Xn = {
  key: 0,
  class: "mm-pcol__none inline"
}, Zn = { key: 1 }, xn = ["data-test"], ea = ["aria-expanded", "data-test", "onClick"], ta = {
  class: "mm-ptask__ico",
  "aria-hidden": "true"
}, la = { class: "mm-item__main" }, na = ["title"], aa = ["title"], oa = { class: "mm-item__foot" }, sa = ["title"], ra = { class: "mm-bar" }, ia = ["data-test"], ca = ["aria-label", "data-test"], da = ["aria-current"], ma = { class: "mm-steps__dot" }, ua = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, pa = { class: "mm-steps__label" }, va = { class: "mm-facts" }, ka = {
  key: 0,
  class: "mm-bar wide"
}, ga = { class: "mm-ptask__act" }, ya = ["data-test", "onClick"], fa = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectColumns",
  props: {
    tree: {}
  },
  setup(l) {
    const r = l, n = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, i = (k) => k.replace(/["\\]/g, "\\$&"), u = (k, x) => x ? Math.max(0, Math.min(100, Math.round(k / x * 100))) : 0, o = (k) => Math.max(0, Math.min(100, Math.round(Number(k) || 0))), c = (k, x, K) => x ? { pct: u(k, x), text: `${k}/${x}`, title: t.t("任务完成 {a}/{b}", { a: k, b: x }), bad: K > 0 } : void 0, a = e.computed(() => r.tree.map((k) => ({
      key: `p:${k.id}`,
      id: k.id,
      kind: "project",
      title: k.name,
      note: k.note,
      icon: "ri-folder-3-line",
      tone: k.overdue ? "bad" : k.status === "closing" ? "warn" : "brand",
      tags: [
        { text: ct[k.status] || k.status, tone: k.status === "active" ? "brand" : "warn" },
        ...k.isOwner ? [{ text: t.t("我负责"), tone: "" }] : []
      ],
      progress: c(k.done, k.total, k.overdue),
      late: k.overdue > 0
    })));
    function d(k) {
      return k.overdue ? "bad" : bt[k.status] || "";
    }
    function s(k) {
      return [
        { text: Ct[k.status] || k.status, tone: bt[k.status] || "" },
        ...k.isHost ? [{ text: t.t("我主持"), tone: "" }] : []
      ];
    }
    const N = e.ref(""), y = e.ref(""), g = /* @__PURE__ */ new Map(), b = e.computed(() => r.tree.find((k) => k.id === N.value)), S = e.computed(() => {
      const k = b.value;
      if (!k) return [];
      const x = k.meetings.map((K) => ({
        key: `m:${K.id}`,
        id: K.id,
        kind: "meeting",
        title: K.title,
        note: `${$t(K.time)} · ${K.note}`,
        icon: "ri-vidicon-line",
        tone: d(K),
        tags: s(K),
        progress: c(K.done, K.total, K.overdue),
        late: K.overdue > 0
      }));
      if (k.otherTasks.length) {
        const K = k.otherTasks.filter((ce) => ce.overdue).length;
        x.push({
          key: `o:${k.id}`,
          id: k.id,
          kind: "other",
          title: t.t("其他任务"),
          note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: k.otherTasks.length }),
          icon: "ri-stack-line",
          tone: K ? "bad" : "muted",
          tags: [],
          progress: c(k.otherTasks.filter((ce) => ce.status === "done").length, k.otherTasks.length, K),
          late: K > 0
        });
      }
      return x;
    }), p = e.computed(() => y.value.startsWith("m:") ? b.value?.meetings.find((k) => `m:${k.id}` === y.value) : void 0), v = e.computed(() => !!b.value && y.value === `o:${b.value.id}`), f = e.computed(() => p.value?.tasks ?? (v.value ? b.value.otherTasks : [])), L = e.computed(() => {
      const k = p.value;
      return k ? k.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : k.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务") : "";
    }), j = e.computed(() => p.value?.title ?? (v.value ? t.t("其他任务") : b.value?.name ?? ""));
    function w() {
      const k = S.value.map((K) => K.key);
      if (k.includes(y.value)) return;
      const x = g.get(N.value);
      y.value = x && k.includes(x) ? x : k[0] ?? "";
    }
    e.watch(() => r.tree, (k) => {
      k.some((x) => x.id === N.value) || (N.value = k[0]?.id ?? ""), w();
    }, { immediate: !0 });
    const T = e.ref(null), z = e.ref(null), q = e.ref(null);
    function h(k) {
      k !== N.value && (N.value = k, y.value = "", w(), e.nextTick(() => {
        z.value?.scrollTo?.({ top: 0 }), q.value?.scrollTo?.({ top: 0 });
      }));
    }
    function $(k) {
      k !== y.value && (y.value = k, g.set(N.value, k), e.nextTick(() => q.value?.scrollTo?.({ top: 0 })));
    }
    const V = e.ref(/* @__PURE__ */ new Set());
    function E(k) {
      const x = new Set(V.value);
      x.has(k) ? x.delete(k) : x.add(k), V.value = x;
    }
    function A(k) {
      return k.status === "done" ? "ok" : k.overdue ? "bad" : k.objectionStage || k.status === "to_accept" ? "warn" : k.status === "in_progress" ? "brand" : "muted";
    }
    function H(k) {
      return k.status === "done" ? "ri-checkbox-circle-fill" : k.overdue ? "ri-error-warning-fill" : k.objectionStage ? "ri-question-answer-line" : "ri-checkbox-blank-circle-line";
    }
    function Y(k) {
      const x = [];
      return k.objectionStage ? x.push({ text: t.t("异议中"), tone: "warn" }) : x.push({ text: at[k.status] || k.status, tone: k.status === "done" ? "ok" : k.status === "to_accept" ? "warn" : k.status === "in_progress" ? "brand" : "" }), k.overdue && x.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, k.overdueDays) }), tone: "bad" }), k.mine ? x.push({ text: t.t("我的"), tone: "brand" }) : k.byMe && x.push({ text: t.t("我派发"), tone: "" }), x;
    }
    const W = [
      { label: t.t("录音处理"), statuses: ["pending_upload", "processing", "failed"] },
      { label: t.t("发言确认"), statuses: ["pending_assign", "pending_confirm"] },
      { label: t.t("纪要定稿"), statuses: ["pending_review", "finalized", "ended"] },
      { label: t.t("执行方案"), statuses: ["pending_owner", "plan_confirm"] },
      { label: t.t("任务派发"), statuses: ["dispatched"] }
    ], M = [
      { label: t.t("待接收"), status: "to_accept" },
      { label: t.t("未开始"), status: "not_started" },
      { label: t.t("进行中"), status: "in_progress" },
      { label: t.t("已完成"), status: "done" }
    ];
    function _(k) {
      const x = k.status, K = W.findIndex((ce) => ce.statuses.includes(x));
      return W.map((ce, Q) => ({
        label: ce.label,
        state: x === "dispatched" ? "done" : x === "ended" ? Q <= K ? "done" : "skip" : Q < K ? "done" : Q === K ? x === "failed" ? "bad" : "cur" : "todo"
      }));
    }
    function J(k) {
      const x = M.findIndex((K) => K.status === k.status);
      return M.map((K, ce) => ({
        label: K.label,
        state: k.status === "done" || ce < x ? "done" : ce === x ? k.overdue || k.objectionStage ? "bad" : "cur" : "todo"
      }));
    }
    function ne(k) {
      return [
        { label: t.t("时间"), value: $t(k.time) },
        { label: t.t("主持人"), value: k.isHost ? t.t("{p0}（我）", { p0: k.hostName }) : k.hostName },
        ...k.total ? [
          { label: t.t("任务完成"), value: `${k.done}/${k.total}`, pct: u(k.done, k.total), tone: k.overdue ? "bad" : void 0 },
          { label: t.t("逾期任务"), value: k.overdue ? t.t("{n} 项", { n: k.overdue }) : t.t("没有"), tone: k.overdue ? "bad" : "ok" }
        ] : []
      ];
    }
    function re(k) {
      return [
        { label: t.t("项目负责人"), value: k.isOwner ? t.t("{p0}（我）", { p0: k.ownerName }) : k.ownerName },
        { label: t.t("状态"), value: ct[k.status] || k.status },
        { label: t.t("任务完成"), value: k.total ? `${k.done}/${k.total}` : t.t("还没有派发任务"), pct: k.total ? u(k.done, k.total) : void 0, tone: k.overdue ? "bad" : void 0 },
        { label: t.t("逾期任务"), value: k.overdue ? t.t("{n} 项", { n: k.overdue }) : t.t("没有"), tone: k.overdue ? "bad" : "ok" }
      ];
    }
    function R(k) {
      const x = k.due ? Yl(k.due).md : "—";
      return [
        { label: t.t("接收人"), value: k.mine ? t.t("{p0}（我）", { p0: k.assigneeName }) : k.assigneeName },
        ...k.deptName ? [{ label: t.t("部门"), value: k.deptName }] : [],
        { label: t.t("任务负责人"), value: k.byMe ? t.t("{p0}（我）", { p0: k.ownerNames }) : k.ownerNames },
        { label: t.t("截止"), value: k.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: x, n: Math.max(1, k.overdueDays) }) : x, tone: k.overdue ? "bad" : void 0 },
        k.status === "done" ? { label: t.t("完成时间"), value: k.doneAt ? $t(k.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${o(k.percent)}%`, pct: o(k.percent), tone: k.overdue ? "bad" : void 0 },
        ...k.status !== "done" && k.status !== "to_accept" ? [{ label: t.t("最近更新"), value: ml(k.lastProgressAt) }] : []
      ];
    }
    function P(k, x) {
      e.nextTick(() => {
        const K = k?.querySelector(`[data-key="${i(x)}"]`);
        K?.focus(), K?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function C(k, x) {
      const K = x === 0 ? a.value : S.value, ce = x === 0 ? `p:${N.value}` : y.value, Q = K.findIndex((G) => G.key === ce), F = (G) => {
        G && (x === 0 ? h(G.id) : $(G.key), P(x === 0 ? T.value : z.value, G.key));
      };
      let I = !0;
      if (k.key === "ArrowDown") F(K[Math.min(K.length - 1, Q + 1)]);
      else if (k.key === "ArrowUp") F(K[Math.max(0, Q - 1)]);
      else if (k.key === "Home") F(K[0]);
      else if (k.key === "End") F(K[K.length - 1]);
      else if (k.key === "ArrowRight")
        x === 0 && y.value ? P(z.value, y.value) : x === 1 && e.nextTick(() => q.value?.querySelector("button")?.focus());
      else if (k.key === "ArrowLeft")
        x === 1 && P(T.value, `p:${N.value}`);
      else if (k.key === "Enter") {
        const G = K[Q];
        G?.kind === "project" ? Be({ kind: "project", id: G.id }) : G?.kind === "meeting" && Be({ kind: "meeting", id: G.id });
      } else I = !1;
      I && k.preventDefault();
    }
    function ae(k) {
      k.key !== "ArrowLeft" || !y.value || (k.preventDefault(), P(z.value, y.value));
    }
    return (k, x) => (e.openBlock(), e.createElementBlock("div", cn, [
      l.tree.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" ① 项目 "),
          e.createElementVNode("section", mn, [
            e.createElementVNode("header", un, [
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
                pn,
                e.toDisplayString(l.tree.length),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("div", {
              ref_key: "col1",
              ref: T,
              class: "mm-pcol__body",
              role: "listbox",
              "aria-label": k.$t("项目"),
              onKeydown: x[0] || (x[0] = (K) => C(K, 0))
            }, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(a.value, (K) => (e.openBlock(), e.createElementBlock("div", {
                  key: K.key,
                  class: e.normalizeClass(["mm-item", { on: K.id === N.value, late: K.late }]),
                  role: "option",
                  "aria-selected": K.id === N.value,
                  tabindex: K.id === N.value ? 0 : -1,
                  "data-key": K.key,
                  "data-test": `mm-pcol-p-${K.id}`,
                  title: k.$t("双击打开项目"),
                  onClick: (ce) => h(K.id),
                  onDblclick: (ce) => e.unref(Be)({ kind: "project", id: K.id })
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-item__ico", K.tone]),
                      "aria-hidden": "true"
                    },
                    [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(K.icon)
                        },
                        null,
                        2
                        /* CLASS */
                      )
                    ],
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode("span", gn, [
                    e.createElementVNode("strong", {
                      title: K.title
                    }, e.toDisplayString(K.title), 9, yn),
                    e.createElementVNode("small", {
                      title: K.note
                    }, e.toDisplayString(K.note), 9, fn),
                    e.createElementVNode("span", $n, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(K.tags, (ce) => (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: ce.text,
                            class: e.normalizeClass(["mm-tag", ce.tone])
                          },
                          e.toDisplayString(ce.text),
                          3
                          /* TEXT, CLASS */
                        ))),
                        128
                        /* KEYED_FRAGMENT */
                      )),
                      K.progress ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "mm-item__prog",
                        title: K.progress.title
                      }, [
                        e.createElementVNode("span", Vn, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: K.progress.bad }),
                              style: e.normalizeStyle({ width: `${K.progress.pct}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(K.progress.text),
                          1
                          /* TEXT */
                        )
                      ], 8, Nn)) : e.createCommentVNode("v-if", !0)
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
                ], 42, kn))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 40, vn)
          ]),
          e.createCommentVNode(" ② 会议（选中项目的） "),
          e.createElementVNode("section", En, [
            e.createElementVNode("header", bn, [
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
                hn,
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
                onClick: x[1] || (x[1] = (K) => e.unref(Be)({ kind: "project", id: b.value.id }))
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
            b.value ? (e.openBlock(), e.createElementBlock("p", _n, [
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
              }, e.toDisplayString(b.value.name), 9, Bn),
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
              ref: z,
              class: "mm-pcol__body",
              role: "listbox",
              "aria-label": k.$t("会议"),
              onKeydown: x[2] || (x[2] = (K) => C(K, 1))
            }, [
              S.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "p",
                wn,
                e.toDisplayString(k.$t("这个项目还没有和你有关的会议")),
                1
                /* TEXT */
              )),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(S.value, (K) => (e.openBlock(), e.createElementBlock("div", {
                  key: K.key,
                  class: e.normalizeClass(["mm-item", [K.kind, { on: K.key === y.value, late: K.late }]]),
                  role: "option",
                  "aria-selected": K.key === y.value,
                  tabindex: K.key === y.value ? 0 : -1,
                  "data-key": K.key,
                  "data-test": K.kind === "other" ? `mm-pcol-o-${N.value}` : `mm-pcol-m-${K.id}`,
                  title: K.kind === "meeting" ? k.$t("双击打开会议") : void 0,
                  onClick: (ce) => $(K.key),
                  onDblclick: (ce) => K.kind === "meeting" && e.unref(Be)({ kind: "meeting", id: K.id })
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-item__ico", K.tone]),
                      "aria-hidden": "true"
                    },
                    [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(K.icon)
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
                      title: K.title
                    }, e.toDisplayString(K.title), 9, Tn),
                    e.createElementVNode("small", {
                      title: K.note
                    }, e.toDisplayString(K.note), 9, In),
                    e.createElementVNode("span", Mn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(K.tags, (ce) => (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: ce.text,
                            class: e.normalizeClass(["mm-tag", ce.tone])
                          },
                          e.toDisplayString(ce.text),
                          3
                          /* TEXT, CLASS */
                        ))),
                        128
                        /* KEYED_FRAGMENT */
                      )),
                      K.progress ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "mm-item__prog",
                        title: K.progress.title
                      }, [
                        e.createElementVNode("span", zn, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: K.progress.bad }),
                              style: e.normalizeStyle({ width: `${K.progress.pct}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(K.progress.text),
                          1
                          /* TEXT */
                        )
                      ], 8, An)) : e.createCommentVNode("v-if", !0)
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
                ], 42, Dn))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 40, Sn)
          ]),
          e.createCommentVNode(" ③ 进展（选中会议的；项目还没有会议时是项目概况） "),
          e.createElementVNode("section", jn, [
            e.createElementVNode("header", Ln, [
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
                title: j.value
              }, e.toDisplayString(j.value), 9, Fn)
            ]),
            e.createElementVNode(
              "div",
              {
                ref_key: "col3",
                ref: q,
                class: "mm-pcol__body prog",
                onKeydown: ae
              },
              [
                p.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("div", Pn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(s(p.value), (K) => (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: K.text,
                            class: e.normalizeClass(["mm-tag", K.tone])
                          },
                          e.toDisplayString(K.text),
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
                        onClick: x[3] || (x[3] = (K) => e.unref(Be)({ kind: "meeting", id: p.value.id }))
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
                        e.renderList(_(p.value), (K, ce) => (e.openBlock(), e.createElementBlock("li", {
                          key: K.label,
                          class: e.normalizeClass(K.state),
                          "aria-current": K.state === "cur" ? "step" : void 0
                        }, [
                          e.createElementVNode("span", Rn, [
                            K.state === "done" ? (e.openBlock(), e.createElementBlock("i", qn)) : (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.createTextVNode(
                                  e.toDisplayString(ce + 1),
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
                            Hn,
                            e.toDisplayString(K.label),
                            1
                            /* TEXT */
                          )
                        ], 10, On))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ], 8, Un),
                    e.createElementVNode(
                      "p",
                      {
                        class: e.normalizeClass(["mm-prog__note", d(p.value)]),
                        "data-test": "mm-prog-note"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(n[d(p.value)] || "ri-information-line"),
                            "aria-hidden": "true"
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(p.value.note),
                          1
                          /* TEXT */
                        )
                      ],
                      2
                      /* CLASS */
                    ),
                    e.createElementVNode("dl", Kn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(ne(p.value), (K) => (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          {
                            key: K.label
                          },
                          [
                            e.createElementVNode(
                              "dt",
                              null,
                              e.toDisplayString(K.label),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "dd",
                              {
                                class: e.normalizeClass(K.tone)
                              },
                              [
                                K.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Wn, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass({ bad: K.tone === "bad" }),
                                      style: e.normalizeStyle({ width: `${K.pct}%` })
                                    },
                                    null,
                                    6
                                    /* CLASS, STYLE */
                                  )
                                ])) : e.createCommentVNode("v-if", !0),
                                e.createTextVNode(
                                  e.toDisplayString(K.value),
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
                )) : v.value && b.value ? (e.openBlock(), e.createElementBlock("p", Gn, [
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
                    e.createElementVNode("dl", Yn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(re(b.value), (K) => (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          {
                            key: K.label
                          },
                          [
                            e.createElementVNode(
                              "dt",
                              null,
                              e.toDisplayString(K.label),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "dd",
                              {
                                class: e.normalizeClass(K.tone)
                              },
                              [
                                K.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Jn, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass({ bad: K.tone === "bad" }),
                                      style: e.normalizeStyle({ width: `${K.pct}%` })
                                    },
                                    null,
                                    6
                                    /* CLASS, STYLE */
                                  )
                                ])) : e.createCommentVNode("v-if", !0),
                                e.createTextVNode(
                                  e.toDisplayString(K.value),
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
                p.value || v.value ? (e.openBlock(), e.createElementBlock("section", Qn, [
                  e.createElementVNode("h5", null, [
                    e.createTextVNode(
                      e.toDisplayString(p.value ? k.$t("派发的任务") : k.$t("任务")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(f.value.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  f.value.length ? (e.openBlock(), e.createElementBlock("ul", Zn, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(f.value, (K) => (e.openBlock(), e.createElementBlock("li", {
                        key: K.id,
                        class: e.normalizeClass(["mm-ptask", [A(K), { open: V.value.has(K.id) }]]),
                        "data-test": `mm-prog-t-${K.id}`
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "mm-ptask__row",
                          "aria-expanded": V.value.has(K.id),
                          "data-test": `mm-prog-ttoggle-${K.id}`,
                          onClick: (ce) => E(K.id)
                        }, [
                          e.createElementVNode("span", ta, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(H(K))
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ]),
                          e.createElementVNode("span", la, [
                            e.createElementVNode("strong", {
                              title: K.title
                            }, e.toDisplayString(K.title), 9, na),
                            e.createElementVNode("small", {
                              title: K.note
                            }, e.toDisplayString(K.note), 9, aa),
                            e.createElementVNode("span", oa, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(Y(K), (ce) => (e.openBlock(), e.createElementBlock(
                                  "span",
                                  {
                                    key: ce.text,
                                    class: e.normalizeClass(["mm-tag", ce.tone])
                                  },
                                  e.toDisplayString(ce.text),
                                  3
                                  /* TEXT, CLASS */
                                ))),
                                128
                                /* KEYED_FRAGMENT */
                              )),
                              K.status !== "done" ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "mm-item__prog",
                                title: k.$t("进度 {n}%", { n: o(K.percent) })
                              }, [
                                e.createElementVNode("span", ra, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass({ bad: K.overdue }),
                                      style: e.normalizeStyle({ width: `${o(K.percent)}%` })
                                    },
                                    null,
                                    6
                                    /* CLASS, STYLE */
                                  )
                                ]),
                                e.createElementVNode(
                                  "small",
                                  null,
                                  e.toDisplayString(o(K.percent)) + "%",
                                  1
                                  /* TEXT */
                                )
                              ], 8, sa)) : e.createCommentVNode("v-if", !0)
                            ])
                          ]),
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(["mm-ptask__caret", V.value.has(K.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"]),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, ea),
                        V.value.has(K.id) ? (e.openBlock(), e.createElementBlock("div", {
                          key: 0,
                          class: "mm-ptask__det",
                          "data-test": `mm-prog-tdet-${K.id}`
                        }, [
                          e.createElementVNode("ol", {
                            class: "mm-steps sm",
                            "aria-label": k.$t("进度阶段"),
                            "data-test": `mm-prog-tsteps-${K.id}`
                          }, [
                            (e.openBlock(!0), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(J(K), (ce, Q) => (e.openBlock(), e.createElementBlock("li", {
                                key: ce.label,
                                class: e.normalizeClass(ce.state),
                                "aria-current": ce.state === "cur" ? "step" : void 0
                              }, [
                                e.createElementVNode("span", ma, [
                                  ce.state === "done" ? (e.openBlock(), e.createElementBlock("i", ua)) : (e.openBlock(), e.createElementBlock(
                                    e.Fragment,
                                    { key: 1 },
                                    [
                                      e.createTextVNode(
                                        e.toDisplayString(Q + 1),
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
                                  pa,
                                  e.toDisplayString(ce.label),
                                  1
                                  /* TEXT */
                                )
                              ], 10, da))),
                              128
                              /* KEYED_FRAGMENT */
                            ))
                          ], 8, ca),
                          e.createElementVNode("dl", va, [
                            (e.openBlock(!0), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(R(K), (ce) => (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                {
                                  key: ce.label
                                },
                                [
                                  e.createElementVNode(
                                    "dt",
                                    null,
                                    e.toDisplayString(ce.label),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "dd",
                                    {
                                      class: e.normalizeClass(ce.tone)
                                    },
                                    [
                                      ce.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", ka, [
                                        e.createElementVNode(
                                          "i",
                                          {
                                            class: e.normalizeClass({ bad: ce.tone === "bad" }),
                                            style: e.normalizeStyle({ width: `${ce.pct}%` })
                                          },
                                          null,
                                          6
                                          /* CLASS, STYLE */
                                        )
                                      ])) : e.createCommentVNode("v-if", !0),
                                      e.createTextVNode(
                                        e.toDisplayString(ce.value),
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
                          e.createElementVNode("div", ga, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-btn sm soft",
                              "data-test": `mm-prog-topen-${K.id}`,
                              onClick: (ce) => e.unref(Be)({ kind: "task", id: K.id })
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
                            ], 8, ya)
                          ])
                        ], 8, ia)) : e.createCommentVNode("v-if", !0)
                      ], 10, xn))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Xn,
                    e.toDisplayString(L.value),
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
      )) : (e.openBlock(), e.createElementBlock("p", dn, [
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
    ]));
  }
}), ue = (l, r) => {
  const n = l.__vccOpts || l;
  for (const [i, u] of r)
    n[i] = u;
  return n;
}, $a = /* @__PURE__ */ ue(fa, [["__scopeId", "data-v-7aa68608"]]), Na = ["data-test"], Va = { class: "mm-select" }, Ea = ["value", "data-test"], ba = { value: "" }, ha = ["value"], _a = { class: "mm-select" }, Ba = ["value", "disabled", "data-test"], Sa = { value: "" }, wa = ["value"], Da = ["data-test"], Ca = /* @__PURE__ */ e.defineComponent({
  __name: "ScopeSelect",
  props: {
    items: {},
    modelValue: {},
    testId: {}
  },
  emits: ["update:modelValue"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.computed(() => Gt(n.items, n.modelValue.projectId));
    function o(a) {
      const d = !!n.modelValue.meetingId && Gt(n.items, a).meetings.some((s) => s.id === n.modelValue.meetingId);
      i("update:modelValue", { projectId: a, meetingId: d ? n.modelValue.meetingId : "" });
    }
    function c(a) {
      i("update:modelValue", { ...n.modelValue, meetingId: a });
    }
    return e.watch(u, (a) => {
      const { projectId: d, meetingId: s } = n.modelValue, N = !!d && !a.projects.some((g) => g.id === d), y = !!s && !a.meetings.some((g) => g.id === s);
      (N || y) && i("update:modelValue", { projectId: N ? "" : d, meetingId: N || y ? "" : s });
    }), (a, d) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-scope",
      "data-test": l.testId
    }, [
      e.createElementVNode("label", Va, [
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
          onChange: d[0] || (d[0] = (s) => o(s.target.value))
        }, [
          e.createElementVNode(
            "option",
            ba,
            e.toDisplayString(a.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(u.value.projects, (s) => (e.openBlock(), e.createElementBlock("option", {
              key: s.id,
              value: s.id
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: s.label, p1: s.count })), 9, ha))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, Ea),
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
      e.createElementVNode("label", _a, [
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
          onChange: d[1] || (d[1] = (s) => c(s.target.value))
        }, [
          e.createElementVNode(
            "option",
            Sa,
            e.toDisplayString(a.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(u.value.meetings, (s) => (e.openBlock(), e.createElementBlock("option", {
              key: s.id,
              value: s.id
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: s.label, p1: s.count })), 9, wa))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, Ba),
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
        onClick: d[2] || (d[2] = (s) => i("update:modelValue", { projectId: "", meetingId: "" }))
      }, e.toDisplayString(a.$t("清除")), 9, Da)) : e.createCommentVNode("v-if", !0)
    ], 8, Na));
  }
}), Xt = /* @__PURE__ */ ue(Ca, [["__scopeId", "data-v-0ef27d05"]]), Ta = {
  class: "mm-home",
  "data-test": "mm-home"
}, Ia = {
  key: 0,
  class: "ss-note danger"
}, Ma = {
  key: 1,
  class: "ss-note"
}, Aa = {
  class: "mm-card",
  "data-test": "mm-home-todos"
}, za = { class: "mm-card__head" }, ja = {
  class: "mm-card__n",
  "data-test": "mm-todo-count"
}, La = { class: "mm-card__sub" }, Fa = {
  key: 0,
  class: "mm-empty",
  "data-test": "mm-todo-empty"
}, Pa = {
  key: 1,
  class: "mm-cats"
}, Ua = ["data-test"], Oa = { class: "mm-cat__head" }, Ra = { class: "mm-cat__n" }, qa = ["data-test", "onClick"], Ha = { class: "mm-todo__main" }, Ka = ["title"], Wa = ["title"], Ga = { class: "mm-todo__side" }, Ya = ["onClick"], Ja = ["data-test", "onClick"], Qa = {
  class: "mm-card",
  "data-test": "mm-home-followups"
}, Xa = { class: "mm-card__head" }, Za = {
  class: "mm-card__n",
  "data-test": "mm-follow-count"
}, xa = { class: "mm-card__sub" }, eo = {
  key: 0,
  class: "ss-note danger",
  "data-test": "mm-follow-error"
}, to = {
  key: 1,
  class: "ss-note",
  "data-test": "mm-follow-done"
}, lo = {
  key: 2,
  class: "mm-empty",
  "data-test": "mm-follow-empty"
}, no = {
  key: 3,
  class: "mm-cats"
}, ao = ["data-test"], oo = { class: "mm-cat__head" }, so = { class: "mm-cat__n" }, ro = ["data-test", "onClick"], io = { class: "mm-todo__main" }, co = ["title"], mo = ["title"], uo = ["data-test"], po = { class: "mm-todo__side" }, vo = ["disabled", "title", "data-test", "onClick"], ko = ["data-test", "onClick"], go = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, yo = { class: "mm-card__head" }, fo = { class: "mm-card__n" }, $o = { class: "mm-card__sub" }, No = ["aria-label"], rt = 3, Vo = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(l, { expose: r, emit: n }) {
    const i = n, u = e.ref(null), o = e.ref(""), c = e.reactive({}), a = e.ref({ projectId: "", meetingId: "" }), d = e.ref({ projectId: "", meetingId: "" }), s = e.computed(() => u.value?.todos ?? []), N = e.computed(() => u.value?.followups ?? []), y = e.computed(() => u.value?.projectTree ?? []), g = e.computed(() => Yt(s.value, a.value)), b = e.computed(() => Yt(N.value, d.value)), S = e.computed(() => Ql(g.value)), p = e.computed(() => Zl(b.value));
    function v(H, Y) {
      return c[H] ? Y : Y.slice(0, rt);
    }
    function f(H) {
      c[H] = !c[H];
    }
    async function L() {
      try {
        u.value = await le("home.get"), o.value = "";
      } catch (H) {
        o.value = oe.errorMessage(H);
      }
    }
    const j = e.ref(Date.now());
    let w = null;
    const T = e.reactive({}), z = e.ref(""), q = e.ref("");
    let h = null;
    const $ = (H) => H.targets.map((Y) => Y.name).join(t.t("、"));
    function V(H) {
      return !!H.nextNudgeAt && H.nextNudgeAt > j.value;
    }
    function E(H) {
      return V(H) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((H.nextNudgeAt - j.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: $(H) });
    }
    async function A(H) {
      if (!(V(H) || T[H.id])) {
        T[H.id] = !0, z.value = "";
        try {
          await le("followup.nudge", { id: H.id }), q.value = t.t("已催办 {p0}：{p1}", { p0: $(H), p1: H.title }), h && clearTimeout(h), h = setTimeout(() => {
            q.value = "";
          }, 5e3), j.value = Date.now(), await L();
        } catch (Y) {
          q.value = "", z.value = oe.errorMessage(Y);
        } finally {
          T[H.id] = !1;
        }
      }
    }
    return e.watch(() => xl(u.value), (H) => {
      H && i("role", H);
    }, { immediate: !0 }), e.onMounted(() => {
      L(), w = setInterval(() => {
        j.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      w && clearInterval(w), h && clearTimeout(h);
    }), r({ refresh: L }), (H, Y) => (e.openBlock(), e.createElementBlock("div", Ta, [
      o.value ? (e.openBlock(), e.createElementBlock("p", Ia, [
        Y[3] || (Y[3] = e.createElementVNode(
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
      !u.value && !o.value ? (e.openBlock(), e.createElementBlock("p", Ma, [
        Y[4] || (Y[4] = e.createElementVNode(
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
      u.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 1. 待处理：轮到我做的事，按类型拆开；可按具体项目 / 会议筛选 "),
          e.createElementVNode("section", Aa, [
            e.createElementVNode("header", za, [
              Y[5] || (Y[5] = e.createElementVNode(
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
                ja,
                e.toDisplayString(g.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                La,
                e.toDisplayString(H.$t("轮到我做的事")),
                1
                /* TEXT */
              ),
              Y[6] || (Y[6] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(Xt, {
                modelValue: a.value,
                "onUpdate:modelValue": Y[0] || (Y[0] = (W) => a.value = W),
                items: s.value,
                "test-id": "mm-todo-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            S.value.length ? (e.openBlock(), e.createElementBlock("div", Pa, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(S.value, (W) => (e.openBlock(), e.createElementBlock("section", {
                  key: W.key,
                  class: e.normalizeClass(["mm-cat", { urgent: W.urgent }]),
                  "data-test": `mm-todo-cat-${W.key}`
                }, [
                  e.createElementVNode("header", Oa, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(W.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      Ra,
                      e.toDisplayString(W.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v(`t:${W.key}`, W.items), (M) => (e.openBlock(), e.createElementBlock("article", {
                      key: M.id,
                      class: e.normalizeClass(["mm-todo", { urgent: M.urgency === "urgent" }]),
                      "data-test": `mm-todo-${M.id}`,
                      onClick: (_) => e.unref(Be)(M.link)
                    }, [
                      e.createElementVNode("div", Ha, [
                        e.createElementVNode("strong", {
                          title: M.title
                        }, e.toDisplayString(M.title), 9, Ka),
                        M.subtitle ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          title: M.subtitle
                        }, e.toDisplayString(M.subtitle), 9, Wa)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Ga, [
                        M.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", M.urgency])
                          },
                          e.toDisplayString(M.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", M.urgency === "urgent" ? "primary" : "soft"]),
                          onClick: e.withModifiers((_) => e.unref(Be)(M.link), ["stop"])
                        }, e.toDisplayString(e.unref(Pl)[M.type]), 11, Ya)
                      ])
                    ], 10, qa))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  W.items.length > rt ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${W.key}`,
                    onClick: (M) => f(`t:${W.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`t:${W.key}`] ? H.$t("收起") : H.$t("展开其余 {n} 项", { n: W.items.length - rt })),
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
                  ], 8, Ja)) : e.createCommentVNode("v-if", !0)
                ], 10, Ua))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", Fa, [
              Y[7] || (Y[7] = e.createElementVNode(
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
                e.toDisplayString(s.value.length ? H.$t("这个项目 / 会议下没有待处理的事") : H.$t("暂无待办")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 2. 待跟进：我派发出去、等别人处理的事（主持人 → 发言人 / 任务负责人；任务负责人 → 部门负责人），可以催办 "),
          e.createElementVNode("section", Qa, [
            e.createElementVNode("header", Xa, [
              Y[8] || (Y[8] = e.createElementVNode(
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
                Za,
                e.toDisplayString(b.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                xa,
                e.toDisplayString(H.$t("我派发出去、等别人处理的事")),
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
              e.createVNode(Xt, {
                modelValue: d.value,
                "onUpdate:modelValue": Y[1] || (Y[1] = (W) => d.value = W),
                items: N.value,
                "test-id": "mm-follow-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            z.value ? (e.openBlock(), e.createElementBlock("p", eo, [
              Y[10] || (Y[10] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(z.value),
                1
                /* TEXT */
              )
            ])) : q.value ? (e.openBlock(), e.createElementBlock("p", to, [
              Y[11] || (Y[11] = e.createElementVNode(
                "i",
                { class: "ri-check-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(q.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            p.value.length ? (e.openBlock(), e.createElementBlock("div", no, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(p.value, (W) => (e.openBlock(), e.createElementBlock("section", {
                  key: W.key,
                  class: e.normalizeClass(["mm-cat", { urgent: W.urgent }]),
                  "data-test": `mm-follow-cat-${W.key}`
                }, [
                  e.createElementVNode("header", oo, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(W.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      so,
                      e.toDisplayString(W.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v(`f:${W.key}`, W.items), (M) => (e.openBlock(), e.createElementBlock("article", {
                      key: M.id,
                      class: e.normalizeClass(["mm-todo", { urgent: M.urgency === "urgent" }]),
                      "data-test": `mm-follow-${M.id}`,
                      onClick: (_) => e.unref(Be)(M.link)
                    }, [
                      e.createElementVNode("div", io, [
                        e.createElementVNode("strong", {
                          title: M.title
                        }, e.toDisplayString(M.title), 9, co),
                        e.createElementVNode("small", {
                          title: M.subtitle
                        }, e.toDisplayString(M.subtitle), 9, mo),
                        M.nudge ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          class: "mm-nudged",
                          "data-test": `mm-follow-nudged-${M.id}`
                        }, [
                          Y[13] || (Y[13] = e.createElementVNode(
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
                            e.toDisplayString(H.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: M.nudge.count, p0: e.unref(ml)(M.nudge.at), p1: M.nudge.byName })),
                            1
                            /* TEXT */
                          )
                        ], 8, uo)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", po, [
                        M.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", M.urgency])
                          },
                          e.toDisplayString(M.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", V(M) ? "" : M.urgency === "urgent" ? "primary" : "soft"]),
                          disabled: V(M) || !!T[M.id],
                          title: E(M),
                          "data-test": `mm-follow-nudge-${M.id}`,
                          onClick: e.withModifiers((_) => A(M), ["stop"])
                        }, e.toDisplayString(V(M) ? H.$t("已催办") : H.$t("催办")), 11, vo)
                      ])
                    ], 10, ro))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  W.items.length > rt ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-follow-cat-more-${W.key}`,
                    onClick: (M) => f(`f:${W.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`f:${W.key}`] ? H.$t("收起") : H.$t("展开其余 {n} 项", { n: W.items.length - rt })),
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
                  ], 8, ko)) : e.createCommentVNode("v-if", !0)
                ], 10, ao))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", lo, [
              Y[12] || (Y[12] = e.createElementVNode(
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
          e.createCommentVNode(" 3. 我的项目：项目 / 会议 / 进展 三栏联动 "),
          e.createElementVNode("section", go, [
            e.createElementVNode("header", yo, [
              Y[19] || (Y[19] = e.createElementVNode(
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
                fo,
                e.toDisplayString(y.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                $o,
                e.toDisplayString(H.$t("选项目看它的会议，选会议看进展：走到哪一步、在等谁、任务完成得怎样")),
                1
                /* TEXT */
              ),
              Y[20] || (Y[20] = e.createElementVNode(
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
                  Y[14] || (Y[14] = e.createElementVNode(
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
                  Y[15] || (Y[15] = e.createElementVNode(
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
                  Y[16] || (Y[16] = e.createElementVNode(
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
                  Y[17] || (Y[17] = e.createElementVNode(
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
              ], 8, No),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                onClick: Y[2] || (Y[2] = (W) => e.unref(it)("projects"))
              }, [
                e.createTextVNode(
                  e.toDisplayString(H.$t("全部项目")),
                  1
                  /* TEXT */
                ),
                Y[18] || (Y[18] = e.createElementVNode(
                  "i",
                  { class: "ri-arrow-right-s-line" },
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createVNode($a, { tree: y.value }, null, 8, ["tree"])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Eo = /* @__PURE__ */ ue(Vo, [["__scopeId", "data-v-3408c213"]]);
function Zt(l) {
  for (let r = l.parentElement; r; r = r.parentElement) {
    const n = getComputedStyle(r).overflowY;
    if (n === "auto" || n === "scroll") return r;
  }
  return null;
}
function vl(l, r = {}) {
  const n = r.minHeight ?? 480, i = r.bottomGap ?? 20, u = e.ref(0), o = e.ref(0);
  function c() {
    const N = l.value;
    if (!N) return;
    const y = Zt(N), g = N.getBoundingClientRect(), b = y ? g.top - y.getBoundingClientRect().top + y.scrollTop : g.top + window.scrollY, S = y ? y.clientHeight : window.innerHeight, p = y && parseFloat(getComputedStyle(y).paddingBottom) || 0, v = window.devicePixelRatio || 1, f = g.top * v, L = (Math.ceil(f - 1e-3) - f) / v;
    o.value = L > 0.01 ? Math.round(L * 1e3) / 1e3 : 0, u.value = Math.max(n, Math.floor(S - b - o.value - p - i));
  }
  let a = null;
  function d() {
    a?.disconnect(), a = null;
    const N = l.value;
    if (!N || (c(), typeof ResizeObserver > "u")) return;
    const y = Zt(N);
    a = new ResizeObserver(() => c()), y && a.observe(y), N.parentElement && a.observe(N.parentElement);
  }
  e.onMounted(() => {
    d(), window.addEventListener("resize", c);
  }), e.watch(l, () => {
    e.nextTick(d);
  }), e.onBeforeUnmount(() => {
    a?.disconnect(), a = null, window.removeEventListener("resize", c);
  });
  const s = e.computed(() => u.value ? { "--mm-pane-h": `${u.value}px`, paddingTop: o.value ? `${o.value}px` : void 0 } : void 0);
  return { paneH: u, paneNudge: o, paneStyle: s, fit: c };
}
const Ae = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!Ae) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
Ae.default;
function Oe(l, r = {}) {
  return Ae.useDialog().confirm({
    message: l,
    ...r.title ? { title: r.title } : {},
    ...r.okText ? { confirmLabel: r.okText } : {},
    ...r.cancelText ? { cancelLabel: r.cancelText } : {},
    ...r.danger ? { danger: !0 } : {}
  });
}
const bo = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, ho = {
  key: 0,
  class: "mm-up__zone"
}, _o = ["disabled"], Bo = { class: "mm-up__formats" }, So = { class: "ss-muted" }, wo = {
  key: 1,
  class: "ss-note"
}, Do = {
  key: 0,
  class: "mm-up__proc",
  "data-test": "mm-process-queued"
}, Co = { class: "mm-up__line" }, To = ["disabled"], Io = { class: "ss-muted" }, Mo = {
  key: 1,
  class: "mm-up__proc"
}, Ao = { class: "mm-up__stages" }, zo = { class: "mm-up__bar" }, jo = { class: "mm-up__line" }, Lo = {
  key: 0,
  class: "ss-muted"
}, Fo = {
  key: 1,
  class: "ss-muted"
}, Po = ["disabled"], Uo = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, Oo = {
  key: 1,
  class: "ss-muted"
}, Ro = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, qo = { key: 0 }, Ho = { key: 1 }, Ko = { class: "ss-actions" }, Wo = ["disabled"], Go = ["disabled"], Yo = {
  key: 2,
  class: "ss-muted"
}, Jo = {
  key: 3,
  class: "ss-note danger"
}, Qo = /* @__PURE__ */ e.defineComponent({
  __name: "UploadPanel",
  props: {
    detail: {},
    live: {},
    now: {},
    waitFrom: {}
  },
  emits: ["changed", "log", "wait"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = $e.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.computed(() => n.detail.meeting), d = e.computed(() => n.detail.names[a.value.hostId]?.name || ""), s = e.computed(() => {
      const z = a.value.process;
      return n.live ? { stage: n.live.stage, progress: n.live.progress, text: n.live.text } : { stage: z?.stage || "extract", progress: z?.progress || 0, text: z?.log?.length ? z.log[z.log.length - 1].text : "" };
    }), N = e.computed(() => Math.max(0, Math.min(100, Math.round(s.value.progress || 0)))), y = e.computed(() => {
      const z = a.value.files || [];
      if (z.length && z.every((h) => h.kind === "transcript")) return ["parse", "organize"];
      const q = z.some((h) => h.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return q.includes(s.value.stage) ? q : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), g = e.computed(() => Math.max(0, y.value.indexOf(s.value.stage))), b = e.computed(() => a.value.process?.startedAt || 0), S = e.computed(() => Math.max(sn(a.value.process, n.live?.at) || 0, n.waitFrom || 0)), p = e.computed(() => !!S.value && n.now - S.value > rn), v = e.computed(() => Math.floor((n.now - S.value) / 6e4)), f = e.computed(() => !!a.value.process?.queued), L = e.computed(() => !!n.detail.my.isHost && !!n.detail.can?.cancel);
    async function j() {
      if (!o.value && await Oe(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        o.value = !0, c.value = "";
        try {
          await le("meeting.process.cancel", { id: a.value.id }), u.success(t.t("已取消处理")), i("changed");
        } catch (z) {
          c.value = oe.errorMessage(z);
        } finally {
          o.value = !1;
        }
      }
    }
    async function w() {
      if (!o.value) {
        o.value = !0, c.value = "";
        try {
          await le("meeting.pickFiles", { id: a.value.id }) && u.success(t.t("文件已上传，开始处理")), i("changed");
        } catch (z) {
          c.value = oe.errorMessage(z);
        } finally {
          o.value = !1;
        }
      }
    }
    async function T() {
      if (!o.value) {
        o.value = !0, c.value = "";
        try {
          await le("meeting.retry", { id: a.value.id }), i("changed");
        } catch (z) {
          c.value = oe.errorMessage(z);
        } finally {
          o.value = !1;
        }
      }
    }
    return (z, q) => (e.openBlock(), e.createElementBlock("section", bo, [
      e.createCommentVNode(" 待上传 "),
      a.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", ho, [
            q[3] || (q[3] = e.createElementVNode(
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
              e.toDisplayString(z.$t("上传会议录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(z.$t("优先上传录音或录屏：系统按停顿切段转写，再和本场参会人的声纹比对，自动认出谁在说话。只有文字记录时，没有发言人标注的段落要你手动分配。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: o.value,
              "data-test": "mm-pick-files",
              onClick: w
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
                e.toDisplayString(o.value ? z.$t("正在拷入文件…") : z.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, _o),
            e.createElementVNode("ul", Bo, [
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(z.$t("录音")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(z.$t("mp3、m4a、wav、aac、amr、flac、ogg、opus、wma 等")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(z.$t("录屏")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(z.$t("mp4、mov、mkv、avi、flv、wmv、webm 等，自动提取音轨")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(z.$t("文字记录")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(z.$t("txt、md、docx、srt、vtt、json，跳过转写，按参会昵称匹配员工")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode(
              "small",
              So,
              e.toDisplayString(z.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", wo, [
            q[4] || (q[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(z.$t("等待主持人 {name} 上传会议文件", { name: d.value })),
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
          f.value ? (e.openBlock(), e.createElementBlock("div", Do, [
            e.createElementVNode("p", Co, [
              e.createElementVNode("b", null, [
                q[5] || (q[5] = e.createElementVNode(
                  "i",
                  { class: "ri-time-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(z.$t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, l.detail.queue?.ahead || 0) })),
                  1
                  /* TEXT */
                )
              ]),
              q[7] || (q[7] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              L.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: o.value,
                "data-test": "mm-process-cancel",
                onClick: j
              }, [
                q[6] || (q[6] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(z.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, To)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              Io,
              e.toDisplayString(z.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", Mo, [
            e.createElementVNode("ol", Ao, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(y.value, (h, $) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: h,
                    class: e.normalizeClass({ done: $ < g.value, cur: $ === g.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass($ < g.value ? "ri-checkbox-circle-fill" : $ === g.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(lt)[h]),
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
            e.createElementVNode("div", zo, [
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
            e.createElementVNode("p", jo, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(lt)[s.value.stage]) + " · " + e.toDisplayString(N.value) + "%",
                1
                /* TEXT */
              ),
              s.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                Lo,
                e.toDisplayString(s.value.text),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              q[9] || (q[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              b.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Fo,
                e.toDisplayString(z.$t("已用时 {t}", { t: e.unref(Wl)(l.now - b.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              L.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: o.value,
                "data-test": "mm-process-cancel",
                onClick: j
              }, [
                q[8] || (q[8] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(z.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, Po)) : e.createCommentVNode("v-if", !0)
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", Uo, [
              q[10] || (q[10] = e.createElementVNode(
                "i",
                { class: "ri-hourglass-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(z.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: v.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: q[0] || (q[0] = (h) => i("wait"))
                },
                e.toDisplayString(z.$t("继续等待")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: q[1] || (q[1] = (h) => i("log"))
                },
                e.toDisplayString(z.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              Oo,
              e.toDisplayString(z.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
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
          e.createElementVNode("p", Ro, [
            q[11] || (q[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            a.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              qo,
              e.toDisplayString(z.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              Ho,
              e.toDisplayString(z.$t("处理失败（{stage}）：{error}", { stage: e.unref(lt)[a.value.process?.stage || "extract"], error: a.value.process?.error || z.$t("未知原因") })),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("div", Ko, [
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: o.value,
              "data-test": "mm-retry",
              onClick: T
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
                e.toDisplayString(z.$t("重试")),
                1
                /* TEXT */
              )
            ], 8, Wo)) : e.createCommentVNode("v-if", !0),
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: o.value,
              onClick: w
            }, [
              q[12] || (q[12] = e.createElementVNode(
                "i",
                { class: "ri-folder-open-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(z.$t("换文件重新上传")),
                1
                /* TEXT */
              )
            ], 8, Go)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: q[2] || (q[2] = (h) => i("log"))
            }, [
              q[13] || (q[13] = e.createElementVNode(
                "i",
                { class: "ri-file-list-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(z.$t("查看处理日志")),
                1
                /* TEXT */
              )
            ]),
            l.detail.my.isHost ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "span",
              Yo,
              e.toDisplayString(z.$t("等待主持人 {name} 重试", { name: d.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", Jo, [
        q[14] || (q[14] = e.createElementVNode(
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
}), Xo = /* @__PURE__ */ ue(Qo, [["__scopeId", "data-v-44d30354"]]), Zo = ["data-test"], xo = ["aria-label", "data-test", "onClick"], es = ["data-test"], ts = { class: "mm-pss__name" }, ls = { key: 0 }, ns = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], as = ["aria-label", "data-test"], os = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, ss = ["aria-multiselectable", "data-test"], rs = { class: "mm-pss-pop__group" }, is = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], cs = { class: "mm-pss-pop__name" }, ds = { key: 0 }, ms = { key: 1 }, us = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, ps = {
  key: 0,
  class: "mm-pss-pop__empty"
}, vs = /* @__PURE__ */ e.defineComponent({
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
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.ref(null), o = e.ref(null), c = e.ref(null), a = e.ref(!1), d = e.ref(""), s = e.ref(0), N = e.ref(null), y = e.ref(!1), g = e.ref({}), b = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, S = `${b}-list`, p = e.computed(() => n.placeholder || t.t("搜索姓名、拼音或部门")), v = e.computed(() => n.people ?? N.value ?? { depts: [], people: [] }), f = (I) => v.value.depts.find((G) => G.id === I)?.name || "";
    let L = null;
    const j = e.ref(!1);
    function w() {
      L || j.value || Promise.resolve().then(() => bS).then((I) => {
        L = I.pinyin, j.value = !0;
      }).catch(() => {
      });
    }
    const T = /* @__PURE__ */ new Map();
    function z(I) {
      if (j.value, !L || !/[㐀-鿿]/.test(I)) return "";
      const G = T.get(I);
      if (G !== void 0) return G;
      let se = "";
      try {
        const me = L(I, { toneType: "none", type: "array" }).map((ye) => String(ye).toLowerCase());
        se = `${me.join("")} ${me.map((ye) => ye[0] || "").join("")}`;
      } catch {
        se = "";
      }
      return T.set(I, se), se;
    }
    function q(I, G, se, me, ye = "") {
      const he = f(se) || ye, Ne = fe(G), Se = n.hint?.(I) || "";
      return j.value, {
        value: I,
        label: G,
        sub: [he, me].filter(Boolean).join(" · "),
        hint: Se,
        initial: Ne.text,
        color: Ne.color,
        deptId: se,
        search: `${G} ${he} ${me || ""} ${z(G)}`.toLowerCase()
      };
    }
    const h = e.computed(() => {
      const I = n.only ? new Set(n.only) : null, G = new Set(n.exclude ?? []);
      return v.value.people.filter((se) => !se.left && (!I || I.has(se.id)) && !G.has(se.id)).map((se) => q(se.id, se.name, se.deptId, se.title));
    }), $ = e.computed(() => (n.extras ?? []).map((I) => {
      const G = fe(I.label);
      return { value: I.value, label: I.label, sub: I.sub || "", hint: "", initial: G.text, color: G.color, deptId: "", search: `${I.label} ${I.sub || ""} ${z(I.label)}`.toLowerCase() };
    })), V = e.computed(() => {
      const I = new Set(n.exclude ?? []);
      return (n.pinned ?? []).filter((G) => !I.has(G)).map((G) => {
        const se = v.value.people.find((ye) => ye.id === G);
        if (se) return q(se.id, se.name, se.deptId, se.title);
        const me = n.names?.[G];
        return q(G, me?.name || G, "", void 0, me?.deptName || "");
      });
    });
    function E(I, G) {
      return G ? G.split(/\s+/).filter(Boolean).every((se) => I.search.includes(se)) : !0;
    }
    const A = e.computed(() => {
      const I = d.value.trim().toLowerCase(), G = [], se = $.value.filter((pe) => E(pe, I));
      se.length && G.push({ key: "__extras", label: n.extrasLabel || t.t("本场发言人"), options: se });
      const me = V.value.filter((pe) => E(pe, I));
      me.length && G.push({ key: "__pinned", label: n.pinnedLabel || t.t("本场参会人"), options: me });
      const ye = new Set(n.pinned ?? []), he = h.value.filter((pe) => !ye.has(pe.value) && E(pe, I)), Ne = /* @__PURE__ */ new Set();
      for (const pe of v.value.depts) {
        Ne.add(pe.id);
        const we = he.filter((De) => De.deptId === pe.id);
        we.length && G.push({ key: pe.id, label: pe.name, options: we });
      }
      const Se = he.filter((pe) => !Ne.has(pe.deptId));
      return Se.length && G.push({ key: "__other", label: t.t("其他"), options: Se }), G;
    }), H = e.computed(() => A.value.flatMap((I) => I.options)), Y = e.computed(() => n.multiple ? n.values.filter(Boolean) : n.modelValue ? [n.modelValue] : []), W = (I) => Y.value.includes(I), M = e.computed(() => n.multiple ? null : J(n.modelValue)), _ = e.computed(() => Y.value.map(J).filter((I) => !!I));
    function J(I) {
      return I ? $.value.find((G) => G.value === I) ?? V.value.find((G) => G.value === I) ?? h.value.find((G) => G.value === I) ?? (() => {
        const G = v.value.people.find((me) => me.id === I), se = n.names?.[I];
        return G || se ? q(I, G?.name || se.name, G?.deptId || "", G?.title, se?.deptName || "") : null;
      })() : null;
    }
    const ne = (I) => `${b}-${I.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function re() {
      const I = u.value;
      if (!I) return;
      const G = I.getBoundingClientRect(), se = window.innerHeight || 800, me = se - G.bottom - 12, ye = G.top - 12, he = me < 220 && ye > me, Ne = Math.max(160, Math.min(340, he ? ye : me));
      g.value = {
        position: "fixed",
        left: `${Math.round(G.left)}px`,
        width: `${Math.round(Math.max(G.width, 260))}px`,
        maxHeight: `${Math.round(Ne)}px`,
        ...he ? { bottom: `${Math.round(se - G.top + 4)}px` } : { top: `${Math.round(G.bottom + 4)}px` }
      };
    }
    function R() {
      a.value && re();
    }
    function P() {
      if (n.disabled || a.value) return;
      w(), !n.people && !N.value && !y.value && (y.value = !0, Ye().then((G) => {
        N.value = G;
      }).catch(() => {
      }).finally(() => {
        y.value = !1;
      })), d.value = "", a.value = !0;
      const I = H.value.findIndex((G) => W(G.value));
      s.value = I >= 0 ? I : 0, re(), window.addEventListener("scroll", R, !0), window.addEventListener("resize", R), e.nextTick(Q);
    }
    function C() {
      a.value && (a.value = !1, d.value = "", window.removeEventListener("scroll", R, !0), window.removeEventListener("resize", R));
    }
    function ae(I) {
      if (!n.disabled) {
        if (I.target !== o.value && I.preventDefault(), a.value && I.target !== o.value) {
          C();
          return;
        }
        o.value?.focus(), P();
      }
    }
    function k() {
      C();
    }
    function x(I) {
      if (!I) return;
      const G = Y.value;
      G.includes(I) ? i("update:values", G.filter((se) => se !== I)) : (!n.max || G.length < n.max) && i("update:values", [...G, I]), d.value = "";
    }
    function K() {
      if (n.multiple) {
        i("update:values", []);
        return;
      }
      ce("");
    }
    function ce(I) {
      if (n.multiple) {
        x(I);
        return;
      }
      I !== n.modelValue && (i("update:modelValue", I), i("change", I)), C(), o.value?.blur();
    }
    function Q() {
      const I = H.value[s.value];
      if (!I || !c.value) return;
      c.value.querySelector(`#${CSS.escape(ne(I))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function F(I) {
      if (n.multiple && I.key === "Backspace" && !d.value && Y.value.length) {
        x(Y.value[Y.value.length - 1]);
        return;
      }
      if (!a.value && (I.key === "ArrowDown" || I.key === "Enter")) {
        I.preventDefault(), P();
        return;
      }
      if (!a.value) return;
      const G = H.value.length;
      if (I.key === "ArrowDown")
        I.preventDefault(), G && (s.value = (s.value + 1) % G), e.nextTick(Q);
      else if (I.key === "ArrowUp")
        I.preventDefault(), G && (s.value = (s.value - 1 + G) % G), e.nextTick(Q);
      else if (I.key === "Enter") {
        I.preventDefault();
        const se = H.value[s.value];
        se && ce(se.value);
      } else I.key === "Escape" ? (I.preventDefault(), I.stopPropagation(), C()) : I.key === "Tab" && C();
    }
    return e.watch(() => H.value.length, (I) => {
      s.value >= I && (s.value = Math.max(0, I - 1));
    }), e.watch(() => n.disabled, (I) => {
      I && C();
    }), e.onMounted(() => {
      !n.people && Y.value.length && (y.value = !0, Ye().then((I) => {
        N.value = I;
      }).catch(() => {
      }).finally(() => {
        y.value = !1;
      }));
    }), e.onBeforeUnmount(C), (I, G) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: u,
        class: e.normalizeClass(["mm-pss", { open: a.value, disabled: l.disabled, multi: l.multiple }]),
        onMousedown: ae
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
        l.multiple ? (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          { key: 0 },
          e.renderList(_.value, (se) => (e.openBlock(), e.createElementBlock("span", {
            key: se.value,
            class: "mm-pss__chip",
            "data-test": l.dataTest ? `${l.dataTest}-chip-${se.value}` : void 0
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
            e.createTextVNode(
              e.toDisplayString(se.label) + " ",
              1
              /* TEXT */
            ),
            l.disabled ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mm-pss__chip-x",
              "aria-label": I.$t("移除 {name}", { name: se.label }),
              "data-test": l.dataTest ? `${l.dataTest}-chip-x-${se.value}` : void 0,
              onMousedown: G[0] || (G[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (me) => x(se.value)
            }, [...G[5] || (G[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, xo))
          ], 8, Zo))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !l.multiple && !a.value && M.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": l.dataTest ? `${l.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: M.value.color })
            },
            e.toDisplayString(M.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            ts,
            e.toDisplayString(M.value.label),
            1
            /* TEXT */
          ),
          M.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            ls,
            e.toDisplayString(M.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, es)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: o,
          "onUpdate:modelValue": G[1] || (G[1] = (se) => d.value = se),
          class: e.normalizeClass(["mm-pss__input", { ghost: !l.multiple && !a.value && !!M.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": l.ariaLabel || p.value,
          "aria-expanded": a.value,
          "aria-autocomplete": "list",
          "aria-controls": S,
          "aria-activedescendant": a.value && H.value[s.value] ? ne(H.value[s.value]) : void 0,
          placeholder: l.multiple ? Y.value.length ? "" : p.value : !a.value && M.value ? "" : p.value,
          disabled: l.disabled,
          "data-test": l.dataTest,
          onFocus: P,
          onInput: G[2] || (G[2] = (se) => s.value = 0),
          onKeydown: F,
          onBlur: k
        }, null, 42, ns), [
          [e.vModelText, d.value]
        ]),
        l.clearable && Y.value.length && !l.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": I.$t("清除"),
          "data-test": l.dataTest ? `${l.dataTest}-clear` : void 0,
          onMousedown: G[3] || (G[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: K
        }, [...G[6] || (G[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, as)) : (e.openBlock(), e.createElementBlock("i", os)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          a.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: S,
            ref_key: "popEl",
            ref: c,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": l.multiple || void 0,
            style: e.normalizeStyle(g.value),
            "data-test": l.dataTest ? `${l.dataTest}-list` : void 0,
            onMousedown: G[4] || (G[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(A.value, (se) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: se.key
                },
                [
                  e.createElementVNode(
                    "div",
                    rs,
                    e.toDisplayString(se.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(se.options, (me) => (e.openBlock(), e.createElementBlock("div", {
                      id: ne(me),
                      key: me.value,
                      role: "option",
                      "aria-selected": W(me.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: H.value[s.value]?.value === me.value, sel: W(me.value) }]),
                      "data-test": l.dataTest ? `${l.dataTest}-opt-${me.value}` : void 0,
                      onMouseenter: (ye) => s.value = H.value.indexOf(me),
                      onClick: (ye) => ce(me.value)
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
                        cs,
                        e.toDisplayString(me.label),
                        1
                        /* TEXT */
                      ),
                      me.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        ds,
                        e.toDisplayString(me.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      me.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        ms,
                        e.toDisplayString(me.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      W(me.value) ? (e.openBlock(), e.createElementBlock("i", us)) : e.createCommentVNode("v-if", !0)
                    ], 42, is))),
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
              ps,
              e.toDisplayString(y.value ? I.$t("正在加载人员…") : d.value.trim() ? I.$t("没有找到「{q}」", { q: d.value.trim() }) : I.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, ss)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), ut = /* @__PURE__ */ ue(vs, [["__scopeId", "data-v-93b193b5"]]), ks = { class: "mm-sa__head" }, gs = { key: 0 }, ys = { class: "ss-muted" }, fs = ["aria-expanded"], $s = {
  key: 0,
  class: "ss-note"
}, Ns = ["data-test"], Vs = { class: "mm-sa__who" }, Es = { class: "mm-sa__label" }, bs = ["data-test"], hs = { class: "mm-sa__sample" }, _s = ["data-test"], Bs = ["src"], Ss = { class: "mm-sa__ops" }, ws = ["disabled", "data-test", "onClick"], Ds = ["disabled", "title", "data-test", "onClick"], Cs = ["data-test"], Ts = ["data-test"], Is = {
  key: 2,
  class: "ss-chip ok"
}, Ms = {
  key: 3,
  class: "ss-chip warn"
}, As = ["data-test", "onClick"], zs = ["aria-label"], js = ["aria-checked", "data-test", "onClick"], Ls = ["disabled", "data-test", "onClick"], Fs = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], Ps = ["disabled", "data-test", "onClick"], Us = { class: "ss-muted mm-sa__hint" }, Os = ["disabled", "data-test", "onClick"], Rs = {
  key: 3,
  class: "ss-chip warn"
}, qs = {
  key: 0,
  class: "ss-note ok",
  "data-test": "mm-speaker-export-result"
}, Hs = {
  key: 0,
  class: "ss-muted"
}, Ks = {
  key: 1,
  class: "ss-note danger"
}, Ws = { class: "ss-muted" }, Gs = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignPanel",
  props: {
    detail: {},
    inDialog: { type: Boolean }
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.ref(null), o = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], c = e.reactive({}), a = e.reactive({}), d = e.reactive({}), s = e.reactive({}), N = e.reactive({}), y = e.reactive({}), g = e.ref(""), b = e.ref(""), S = e.ref(null), p = $e.useNotificationStore(), v = e.ref(""), f = e.ref("");
    let L = !1;
    const j = e.computed(() => n.detail.meeting), w = e.computed(() => j.value.status !== "pending_assign"), T = e.ref(!w.value || !!n.inDialog), z = e.computed(() => n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(j.value.status)), q = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        q.value = await Ye();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      L = !0, J();
    }), e.watch(() => j.value.id, () => {
      J();
      for (const C of [c, a, d, y, s, N]) Object.keys(C).forEach((ae) => {
        delete C[ae];
      });
      v.value = "", f.value = "";
    });
    function h(C) {
      return j.value.segments.filter((ae) => ae.speakerLabel === C).map((ae) => ae.id).join(",");
    }
    e.watch(() => j.value.speakers.map((C) => `${C.label}:${h(C.label)}`).join("|"), () => {
      for (const C of Object.keys(c)) a[C] !== h(C) && (delete c[C], delete a[C]);
    });
    const $ = e.computed(() => j.value.files.some((C) => (C.kind === "audio" || C.kind === "video") && !!C.path)), V = e.computed(() => n.detail.names[j.value.hostId]?.name || ""), E = (C) => n.detail.names[C]?.name || C;
    function A(C) {
      return !!C.personId || C.kind === "external" || C.kind === "ignored";
    }
    function H(C) {
      return s[C] || "person";
    }
    const Y = e.computed(() => {
      const C = j.value.speakers.map((ae) => {
        const k = j.value.segments.filter((ce) => ce.speakerLabel === ae.label).sort((ce, Q) => ce.start - Q.start), x = k.filter((ce) => ce.text.trim()).slice(0, 2).map((ce) => ce.text.length > 60 ? `${ce.text.slice(0, 60)}…` : ce.text), K = k.reduce((ce, Q) => ce + Math.max(0, Q.end - Q.start), 0);
        return { ...ae, count: k.length, seconds: K, samples: x };
      });
      return [...C.filter((ae) => !A(ae)), ...C.filter((ae) => A(ae))];
    }), W = e.computed(() => Y.value.filter((C) => !A(C)));
    function M(C, ae) {
      return j.value.speakers.find((k) => k.personId === C && k.label !== ae)?.label || "";
    }
    function _(C) {
      v.value = C.label, d[C.label] = C.personId || "", s[C.label] = C.kind === "external" ? "external" : C.kind === "ignored" ? "ignored" : "person", N[C.label] = C.externalName || "";
    }
    e.watch(() => j.value.speakers.map((C) => C.label).join("|"), () => {
      for (const C of j.value.speakers) N[C.label] === void 0 && !/^S\d+$/.test(C.label) && (N[C.label] = C.externalName || C.label);
    }, { immediate: !0 });
    function J(C) {
      u.value?.querySelectorAll("audio").forEach((ae) => {
        ae !== C && ae.pause();
      });
    }
    async function ne(C) {
      if (y[C]) return;
      J();
      const ae = j.value.id;
      if (c[C] && a[C] !== h(C) && (delete c[C], delete a[C]), c[C]) {
        const k = c[C];
        c[C] = "", setTimeout(() => {
          !L && j.value.id === ae && (c[C] = k);
        }, 0);
        return;
      }
      y[C] = !0, f.value = "";
      try {
        const k = await le("meeting.speaker.clip", { id: ae, label: C });
        if (L || j.value.id !== ae) return;
        if (!k?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        J(), c[C] = k.dataUrl, a[C] = h(C);
      } catch (k) {
        !L && j.value.id === ae && (f.value = oe.errorMessage(k));
      } finally {
        delete y[C];
      }
    }
    async function re(C) {
      if (!$.value || b.value) return;
      const ae = j.value.segments.filter((k) => k.speakerLabel === C).sort((k, x) => k.start - x.start).map((k) => k.id);
      if (ae.length) {
        b.value = C, f.value = "";
        try {
          const k = await le("meeting.exportClips", { id: j.value.id, segmentIds: ae, withText: !1 });
          if (!k) return;
          S.value = k, p.success(t.t("已导出：{name}", { name: k.name }));
        } catch (k) {
          f.value = oe.errorMessage(k);
        } finally {
          b.value = "";
        }
      }
    }
    async function R(C, ae) {
      const k = (N[C] || "").trim();
      if (!(ae === "external" && !k)) {
        g.value = C, f.value = "";
        try {
          await le("meeting.speaker.mark", { id: j.value.id, label: C, kind: ae, ...ae === "external" ? { name: k } : {} }), v.value = "", i("changed");
        } catch (x) {
          f.value = oe.errorMessage(x);
        } finally {
          g.value = "";
        }
      }
    }
    async function P(C) {
      const ae = d[C];
      if (ae) {
        g.value = C, f.value = "";
        try {
          await le("meeting.speaker.assign", { id: j.value.id, label: C, personId: ae }), v.value = "", i("changed");
        } catch (k) {
          f.value = oe.errorMessage(k);
        } finally {
          g.value = "";
        }
      }
    }
    return (C, ae) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: u,
        class: e.normalizeClass(["mm-sa", { quiet: w.value, flat: l.inDialog }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", ks, [
          l.inDialog ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "h4",
            gs,
            e.toDisplayString(w.value ? C.$t("更正发言人") : C.$t("指认发言人")),
            1
            /* TEXT */
          )),
          e.createElementVNode(
            "span",
            ys,
            e.toDisplayString(w.value ? C.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : W.value.length ? C.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: W.value.length }) : C.$t("发言人都已认出")),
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
            "aria-expanded": T.value,
            "data-test": "mm-speaker-toggle",
            onClick: ae[0] || (ae[0] = (k) => T.value = !T.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(T.value ? C.$t("收起") : C.$t("展开")),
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
          ], 8, fs)) : e.createCommentVNode("v-if", !0)
        ]),
        !l.detail.my.isHost && !w.value ? (e.openBlock(), e.createElementBlock("p", $s, [
          ae[4] || (ae[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(C.$t("等待主持人 {name} 指认发言人", { name: V.value })),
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
              e.renderList(Y.value, (k) => (e.openBlock(), e.createElementBlock("article", {
                key: k.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !A(k), ignored: k.kind === "ignored" }]),
                "data-test": `mm-speaker-${k.label}`
              }, [
                e.createElementVNode("div", Vs, [
                  e.createElementVNode(
                    "span",
                    Es,
                    e.toDisplayString(k.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(C.$t("{n} 段 · 约 {t}", { n: k.count, t: e.unref(ze)(k.seconds) })),
                    1
                    /* TEXT */
                  ),
                  k.uncertain ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sa__unsure-chip",
                    "data-test": `mm-speaker-uncertain-${k.label}`
                  }, e.toDisplayString(C.$t("零散短句")), 9, bs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", hs, [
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
                      e.toDisplayString(C.$t("这些是声音太短、和本场谁都不像的零散短句，系统分不清是谁，可能来自不同的人。请逐段试听，在下面的纪要里逐段改发言人；都是杂音就整组标「无效」。")),
                      1
                      /* TEXT */
                    )
                  ], 8, _s)) : e.createCommentVNode("v-if", !0),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(k.samples, (x, K) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: K },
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
                    onPlay: ae[1] || (ae[1] = (x) => J(x.target))
                  }, null, 40, Bs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Ss, [
                  e.createCommentVNode(" 文字记录导入的会议没有录音，不给「试听」（B-105） "),
                  $.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!y[k.label],
                    "data-test": `mm-speaker-clip-${k.label}`,
                    onClick: (x) => ne(k.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(y[k.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(C.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, ws)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !$.value || !!b.value || !k.count,
                    title: $.value ? C.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: k.count }) : C.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${k.label}`,
                    onClick: (x) => re(k.label)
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
                      e.toDisplayString(C.$t("导出")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ds),
                  A(k) && v.value !== k.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      k.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${k.label}`
                      }, e.toDisplayString(C.$t("外部人员 · {name}", { name: k.externalName || k.label })), 9, Cs)) : k.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${k.label}`
                      }, e.toDisplayString(C.$t("无效 / 杂音")), 9, Ts)) : (e.openBlock(), e.createElementBlock("span", Is, [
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
                              " · " + e.toDisplayString(C.$t("声纹 {p}", { p: k.score.toFixed(2) })),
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
                              " · " + e.toDisplayString(C.$t("昵称匹配")),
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
                        Ms,
                        e.toDisplayString(C.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      l.detail.my.isHost && z.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${k.label}`,
                        onClick: (x) => _(k)
                      }, e.toDisplayString(C.$t("更正")), 9, As)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : l.detail.my.isHost && z.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode("div", {
                        class: "mm-sa__modes",
                        role: "radiogroup",
                        "aria-label": C.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(o, (x) => e.createElementVNode("button", {
                            key: x.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": H(k.label) === x.key,
                            class: e.normalizeClass({ on: H(k.label) === x.key }),
                            "data-test": `mm-speaker-mode-${x.key}-${k.label}`,
                            onClick: (K) => s[k.label] = x.key
                          }, e.toDisplayString(x.title), 11, js)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, zs),
                      H(k.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(ut, {
                            "model-value": d[k.label] || "",
                            "onUpdate:modelValue": (x) => d[k.label] = x,
                            class: "mm-sa__select",
                            people: q.value,
                            pinned: j.value.attendeeIds,
                            "pinned-label": C.$t("本场参会人"),
                            names: l.detail.names,
                            hint: (x) => M(x, k.label) ? C.$t("（已指认给 {l}）", { l: M(x, k.label) }) : "",
                            "aria-label": C.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${k.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !d[k.label] || g.value === k.label,
                            "data-test": `mm-speaker-save-${k.label}`,
                            onClick: (x) => P(k.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g.value === k.label ? "ri-loader-4-line spin" : "ri-check-line")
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
                          ], 8, Ls)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : H(k.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (x) => N[k.label] = x,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: C.$t("称呼，例如「客户 王总」"),
                            "aria-label": C.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${k.label}`,
                            onKeydown: e.withKeys((x) => R(k.label, "external"), ["enter"])
                          }, null, 40, Fs), [
                            [e.vModelText, N[k.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(N[k.label] || "").trim() || g.value === k.label,
                            "data-test": `mm-speaker-ext-save-${k.label}`,
                            onClick: (x) => R(k.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g.value === k.label ? "ri-loader-4-line spin" : "ri-check-line")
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
                          ], 8, Ps)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            Us,
                            e.toDisplayString(C.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: g.value === k.label,
                            "data-test": `mm-speaker-ign-save-${k.label}`,
                            onClick: (x) => R(k.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g.value === k.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(C.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, Os)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      v.value === k.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: ae[2] || (ae[2] = (x) => v.value = "")
                        },
                        e.toDisplayString(C.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    Rs,
                    e.toDisplayString(C.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Ns))),
              128
              /* KEYED_FRAGMENT */
            )),
            S.value ? (e.openBlock(), e.createElementBlock("p", qs, [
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
                e.toDisplayString(C.$t("已导出 {name}（{n} 段，时长 {t}）", { name: S.value.name, n: S.value.segments, t: e.unref(ze)(S.value.durationSec) })),
                1
                /* TEXT */
              ),
              S.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Hs,
                e.toDisplayString(S.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            f.value ? (e.openBlock(), e.createElementBlock("p", Ks, [
              ae[7] || (ae[7] = e.createElementVNode(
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
              Ws,
              e.toDisplayString(w.value ? C.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : C.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}), Ys = /* @__PURE__ */ ue(Gs, [["__scopeId", "data-v-28fb995c"]]), Js = ["aria-label"], Qs = { class: "mm-sad" }, Xs = { class: "mm-sad__head" }, Zs = { class: "mm-sad__title" }, xs = ["title"], er = ["title", "aria-label"], tr = { class: "mm-sad__body" }, lr = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignDialog",
  props: {
    detail: {}
  },
  emits: ["close", "changed"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.computed(() => n.detail.meeting.status !== "pending_assign"), o = e.computed(() => u.value ? t.t("更正发言人") : t.t("指认发言人"));
    function c(a) {
      a.key === "Escape" && !a.defaultPrevented && i("close");
    }
    return e.onMounted(() => document.addEventListener("keydown", c)), e.onBeforeUnmount(() => document.removeEventListener("keydown", c)), (a, d) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-sad-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": o.value,
        "data-test": "mm-speaker-dialog",
        onClick: d[2] || (d[2] = e.withModifiers((s) => i("close"), ["self"]))
      }, [
        e.createElementVNode("section", Qs, [
          e.createElementVNode("header", Xs, [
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
            e.createElementVNode("div", Zs, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(o.value),
                1
                /* TEXT */
              ),
              e.createElementVNode("small", {
                title: l.detail.meeting.title
              }, e.toDisplayString(l.detail.meeting.title), 9, xs)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-sad__x",
              title: a.$t("关闭"),
              "aria-label": a.$t("关闭"),
              "data-test": "mm-speaker-dialog-close",
              onClick: d[0] || (d[0] = (s) => i("close"))
            }, [...d[3] || (d[3] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, er)
          ]),
          e.createElementVNode("div", tr, [
            (e.openBlock(), e.createBlock(Ys, {
              key: u.value ? "correct" : "assign",
              detail: l.detail,
              "in-dialog": "",
              onChanged: d[1] || (d[1] = (s) => i("changed"))
            }, null, 8, ["detail"]))
          ])
        ])
      ], 8, Js)
    ]));
  }
}), nr = /* @__PURE__ */ ue(lr, [["__scopeId", "data-v-a9932f8e"]]), ar = ["disabled"], or = ["disabled"], sr = {
  key: 0,
  class: "ss-note warn mm-stale",
  "data-test": "mm-minutes-stale"
}, rr = ["disabled"], ir = { class: "mm-side__cols" }, cr = { class: "mm-side__col" }, dr = {
  key: 0,
  class: "ss-muted"
}, mr = {
  key: 1,
  class: "mm-decisions"
}, ur = {
  key: 0,
  class: "mm-side__col",
  "data-test": "mm-summary"
}, pr = { class: "mm-summary" }, vr = {
  key: 0,
  class: "ss-muted"
}, kr = {
  key: 1,
  class: "ss-muted"
}, gr = {
  key: 2,
  class: "ss-muted"
}, yr = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, fr = { class: "mm-mde__no" }, $r = ["onUpdate:modelValue", "aria-label", "data-test"], Nr = ["aria-label", "onClick"], Vr = ["onUpdate:modelValue", "aria-label", "data-test"], Er = { class: "ss-actions" }, br = ["disabled"], hr = ["disabled"], _r = {
  key: 3,
  class: "ss-note"
}, Br = {
  key: 4,
  class: "ss-note danger"
}, Sr = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {},
    wide: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.computed(() => n.detail.meeting), o = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(u.value.status)), c = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(u.value.status)), a = e.computed(() => n.detail.my.isHost && !o.value && n.detail.projectStatus === "active"), d = e.ref(!1), s = e.ref(""), N = e.ref(""), y = e.ref("");
    let g = 0;
    const b = e.reactive({ decisions: [], summary: ["", "", ""] });
    function S() {
      b.decisions = u.value.decisions.map((L) => ({ key: ++g, id: L.id, text: L.text })), b.summary = [0, 1, 2].map((L) => u.value.summaryLines[L] || ""), N.value = "", y.value = "", d.value = !0;
    }
    function p() {
      b.decisions.push({ key: ++g, text: "" });
    }
    async function v() {
      s.value = "save", N.value = "";
      try {
        await le("meeting.minutes.save", {
          id: u.value.id,
          decisions: b.decisions.map((L) => ({ ...L.id ? { id: L.id } : {}, text: L.text })),
          summaryLines: b.summary.map((L) => L.trim()).filter(Boolean)
        }), d.value = !1, i("changed");
      } catch (L) {
        N.value = oe.errorMessage(L);
      } finally {
        s.value = "";
      }
    }
    async function f() {
      if (await Oe(t.t("按现在的发言人和文字重新整理议题、决议和摘要？会覆盖现在的内容（包括你手改过的）。"))) {
        s.value = "ai", N.value = "", y.value = "";
        try {
          const L = await le("meeting.minutes.reorganize", { id: u.value.id });
          y.value = L?.note || t.t("已重新整理"), i("changed");
        } catch (L) {
          N.value = oe.errorMessage(L);
        } finally {
          s.value = "";
        }
      }
    }
    return (L, j) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-side", { wide: l.wide }]),
        "data-test": "mm-decisions"
      },
      [
        e.createElementVNode("h5", null, [
          e.createTextVNode(
            e.toDisplayString(L.$t("AI 识别的决议事项")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.value.decisions.length),
            1
            /* TEXT */
          ),
          j[2] || (j[2] = e.createElementVNode(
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
                disabled: !!s.value,
                "data-test": "mm-minutes-edit",
                onClick: S
              }, [
                j[1] || (j[1] = e.createElementVNode(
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
              ], 8, ar),
              c.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-link",
                disabled: !!s.value || !u.value.segments.length,
                "data-test": "mm-minutes-reorganize",
                onClick: f
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(s.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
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
              ], 8, or)) : e.createCommentVNode("v-if", !0)
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        c.value && u.value.minutesStale && !d.value ? (e.openBlock(), e.createElementBlock("p", sr, [
          j[3] || (j[3] = e.createElementVNode(
            "i",
            { class: "ri-refresh-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(L.$t("发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!s.value || !u.value.segments.length,
            "data-test": "mm-minutes-stale-reorganize",
            onClick: f
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(s.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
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
          ], 8, rr)
        ])) : e.createCommentVNode("v-if", !0),
        d.value ? (e.openBlock(), e.createElementBlock("div", yr, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.decisions, (w, T) => (e.openBlock(), e.createElementBlock("div", {
              key: w.key,
              class: "mm-mde__row"
            }, [
              e.createElementVNode(
                "span",
                fr,
                e.toDisplayString(T + 1),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": (z) => w.text = z,
                rows: "2",
                "aria-label": L.$t("决议 {n}", { n: T + 1 }),
                "data-test": `mm-decision-input-${T}`
              }, null, 8, $r), [
                [e.vModelText, w.text]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-mde__del",
                "aria-label": L.$t("删除这条决议"),
                onClick: (z) => b.decisions.splice(T, 1)
              }, [...j[4] || (j[4] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Nr)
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
            j[5] || (j[5] = e.createElementVNode(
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
            e.renderList(b.summary, (w, T) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
              key: T,
              "onUpdate:modelValue": (z) => b.summary[T] = z,
              type: "text",
              maxlength: "200",
              "aria-label": L.$t("摘要第 {n} 行", { n: T + 1 }),
              "data-test": `mm-summary-input-${T}`
            }, null, 8, Vr)), [
              [e.vModelText, b.summary[T]]
            ])),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("div", Er, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !!s.value,
              "data-test": "mm-minutes-save",
              onClick: v
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(s.value === "save" ? "ri-loader-4-line spin" : "ri-check-line")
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
            ], 8, br),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!s.value,
              onClick: j[0] || (j[0] = (w) => d.value = !1)
            }, e.toDisplayString(L.$t("取消")), 9, hr)
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" 纪要内容页签里铺满宽度：决议在左、摘要在右（窄了上下排） "),
            e.createElementVNode("div", ir, [
              e.createElementVNode("div", cr, [
                u.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", mr, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u.value.decisions, (w, T) => (e.openBlock(), e.createElementBlock("li", {
                      key: w.id
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(T + 1),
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
                  dr,
                  e.toDisplayString(o.value ? L.$t("处理完成后在这里列出会上形成的决议") : L.$t("没有识别到决议事项")),
                  1
                  /* TEXT */
                ))
              ]),
              u.value.summaryLines.length && (!o.value || c.value) ? (e.openBlock(), e.createElementBlock("div", ur, [
                e.createElementVNode(
                  "h6",
                  null,
                  e.toDisplayString(o.value ? L.$t("纪要摘要（草稿）") : L.$t("纪要摘要")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", pr, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u.value.summaryLines, (w, T) => (e.openBlock(), e.createElementBlock(
                      "li",
                      { key: T },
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
              vr,
              e.toDisplayString(L.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
              1
              /* TEXT */
            )) : o.value ? (e.openBlock(), e.createElementBlock(
              "small",
              kr,
              e.toDisplayString(L.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
              1
              /* TEXT */
            )) : a.value ? (e.openBlock(), e.createElementBlock(
              "small",
              gr,
              e.toDisplayString(L.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        y.value ? (e.openBlock(), e.createElementBlock("p", _r, [
          j[6] || (j[6] = e.createElementVNode(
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
        N.value ? (e.openBlock(), e.createElementBlock("p", Br, [
          j[7] || (j[7] = e.createElementVNode(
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
}), wr = /* @__PURE__ */ ue(Sr, [["__scopeId", "data-v-12291787"]]), Dr = ["data-test"], Cr = ["placeholder", "aria-label", "data-test"], Tr = ["disabled", "data-test"], Ir = {
  key: 1,
  class: "ss-note danger"
}, Mr = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.computed(() => n.detail.meeting), o = e.computed(() => u.value.segments.find((v) => v.id === n.segmentId)?.speakerLabel || ""), c = e.ref(`label:${o.value}`), a = e.ref(""), d = e.ref(!1), s = e.ref(""), N = e.ref({ depts: [], people: [] }), y = e.computed(() => {
      const v = u.value.speakers.map((f) => ({
        value: `label:${f.label}`,
        label: f.kind === "external" ? t.t("{name}（外部人员）", { name: f.externalName || f.label }) : f.kind === "ignored" ? t.t("无效 / 杂音") : f.personId ? t.t("{p0}（{p1}）", { p0: dt(n.detail, f.label), p1: f.label }) : f.label,
        sub: f.personId && n.detail.names[f.personId]?.deptName || ""
      }));
      return v.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), u.value.speakers.some((f) => f.kind === "ignored") || v.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), v;
    }), g = e.computed(() => u.value.speakers.filter((v) => !v.kind).map((v) => v.personId).filter(Boolean)), b = e.computed({
      get: () => c.value.startsWith("person:") ? c.value.slice(7) : c.value,
      set: (v) => {
        c.value = v ? /^(label|external|ignored):/.test(v) ? v : `person:${v}` : "";
      }
    }), S = e.computed(() => !c.value || c.value === `label:${o.value}` ? !1 : c.value === "external:" ? !!a.value.trim() : !0);
    async function p() {
      if (!S.value || d.value) return;
      const v = c.value.indexOf(":"), [f, L] = [c.value.slice(0, v), c.value.slice(v + 1)], j = f === "label" ? { label: L } : f === "external" ? { external: a.value.trim() } : f === "ignored" ? { ignored: !0 } : { personId: L };
      d.value = !0, s.value = "";
      try {
        await le("meeting.segment.speaker", { id: u.value.id, segmentId: n.segmentId, ...j }), i("done", !0);
      } catch (w) {
        s.value = oe.errorMessage(w);
      } finally {
        d.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        N.value = await Ye();
      } catch (v) {
        s.value = oe.errorMessage(v);
      }
    }), (v, f) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${l.segmentId}`
    }, [
      e.createVNode(ut, {
        modelValue: b.value,
        "onUpdate:modelValue": f[0] || (f[0] = (L) => b.value = L),
        class: "mm-ssp__select",
        people: N.value,
        extras: y.value,
        "extras-label": v.$t("本场发言人 / 非员工"),
        exclude: g.value,
        "aria-label": v.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${l.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      c.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": f[1] || (f[1] = (L) => a.value = L),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: v.$t("称呼，例如「客户 王总」"),
        "aria-label": v.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${l.segmentId}`,
        onKeydown: e.withKeys(p, ["enter"])
      }, null, 40, Cr)), [
        [e.vModelText, a.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: d.value || !S.value,
        "data-test": `mm-seg-speaker-save-${l.segmentId}`,
        onClick: p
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
      ], 8, Tr),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: f[2] || (f[2] = (L) => i("done", !1))
        },
        e.toDisplayString(v.$t("取消")),
        1
        /* TEXT */
      ),
      s.value ? (e.openBlock(), e.createElementBlock("p", Ir, [
        f[3] || (f[3] = e.createElementVNode(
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
    ], 8, Dr));
  }
}), xt = /* @__PURE__ */ ue(Mr, [["__scopeId", "data-v-3f6fe157"]]);
function Qe(l) {
  return !!l.objection && l.objection.stage !== "resolved";
}
function _t(l) {
  if (Qe(l)) {
    const r = l.objection.stage;
    if (r === "review") return t.t("待复核");
    if (r === "dept_reply") return t.t("待部门回应");
    if (r === "arbitration") return t.t("待裁决");
  }
  return at[l.status] ?? l.status;
}
function Ar(l) {
  return Qe(l) ? dl(l.objection) : at[l.status] ?? l.status;
}
function kl(l) {
  if (Qe(l)) return "bad";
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
function zr(l) {
  const r = (n) => /^\d{4}-\d{2}-\d{2}$/.test(String(n.due || "")) ? String(n.due) : "";
  return [...l].sort((n, i) => {
    const u = r(n), o = r(i);
    return !u || !o ? +!u - +!o || (i.createdAt || 0) - (n.createdAt || 0) : o.localeCompare(u) || (i.createdAt || 0) - (n.createdAt || 0) || String(n.title).localeCompare(String(i.title));
  });
}
const el = (l) => String(l || "").toLowerCase().replace(/\s+/g, "");
function gl(l, r) {
  const n = el(l), i = el(r);
  if (!i || n.includes(i)) return !0;
  const u = String(r).toLowerCase().split(/\s+/).filter(Boolean);
  if (u.length > 1 && u.every((c) => n.includes(c))) return !0;
  let o = 0;
  for (const c of n) if (c === i[o] && ++o === i.length) return !0;
  return !1;
}
function yl(l) {
  return l.ownerIds?.length ? l.ownerIds : l.ownerId ? [l.ownerId] : [];
}
function jr(l, r = Date.now()) {
  const n = new Date(r), i = (u) => Nl(new Date(n.getFullYear(), n.getMonth(), n.getDate() + u).getTime());
  return l >= 0 ? { dueFrom: i(-(l - 1)), dueTo: i(0) } : { dueFrom: i(0), dueTo: i(-l - 1) };
}
function fl(l) {
  return Qe(l) ? `objection_${l.objection.stage}` : l.status;
}
const tl = ["to_accept", "objection_review", "objection_dept_reply", "objection_arbitration", "not_started", "in_progress", "done", "cancelled"];
function Bt(l, r, n = []) {
  const i = (u) => !n.includes(u);
  return l.filter((u) => {
    if (i("project") && r.projectId && u.projectId !== r.projectId || i("meeting") && r.meetingId && u.meetingId !== r.meetingId || i("name") && r.name.trim() && !gl(u.title, r.name) || i("assignee") && r.assigneeId && u.assigneeId !== r.assigneeId || i("owner") && r.ownerId && !yl(u).includes(r.ownerId) || i("status") && r.status && fl(u) !== r.status) return !1;
    if (i("due") && (r.dueFrom || r.dueTo)) {
      if (!u.due) return !1;
      const o = String(u.due).slice(0, 10);
      if (r.dueFrom && o < r.dueFrom || r.dueTo && o > r.dueTo) return !1;
    }
    return !0;
  });
}
function vt(l, r) {
  const n = /* @__PURE__ */ new Map();
  for (const i of l)
    for (const u of r(i)) {
      if (!u.id) continue;
      const o = n.get(u.id) ?? { id: u.id, label: u.label || u.id, count: 0 };
      o.count += 1, n.set(u.id, o);
    }
  return [...n.values()];
}
function Lr(l, r) {
  const n = Bt(l, { ...r, meetingId: "" }, ["name", "assignee", "owner", "due", "status"]), i = Bt(l, r, ["name", "assignee", "owner", "due", "status"]), u = (o) => {
    const c = tl.indexOf(o);
    return c < 0 ? tl.length : c;
  };
  return {
    statuses: vt(i, (o) => [{ id: fl(o), label: _t(o) }]).sort((o, c) => u(o.id) - u(c.id)),
    meetings: vt(n, (o) => [{ id: o.meetingId, label: o.meetingTitle }]),
    assignees: vt(i, (o) => [{ id: o.assigneeId, label: o.deptName ? `${o.assigneeName} · ${o.deptName}` : o.assigneeName }]),
    owners: vt(i, (o) => {
      if (o.owners?.length) return o.owners.map((a) => ({ id: a.id, label: a.name }));
      const c = yl(o);
      return c.map((a) => ({ id: a, label: c.length === 1 ? o.ownerName : a }));
    })
  };
}
function qe(l) {
  const r = Number(l);
  return Number.isFinite(r) ? Math.max(0, Math.min(100, Math.round(r))) : 0;
}
function $l(l, r) {
  return r > 0 ? qe(l / r * 100) : 0;
}
const Me = (l) => String(l).padStart(2, "0");
function He(l, r = !1) {
  if (!l) return "—";
  const n = new Date(l), i = `${n.getFullYear()}-${Me(n.getMonth() + 1)}-${Me(n.getDate())} ${Me(n.getHours())}:${Me(n.getMinutes())}`;
  return r ? `${i}:${Me(n.getSeconds())}` : i;
}
function et(l) {
  if (!l) return "";
  const r = new Date(l);
  return `${Me(r.getMonth() + 1)}-${Me(r.getDate())} ${Me(r.getHours())}:${Me(r.getMinutes())}`;
}
function Ge(l) {
  if (!l) return "";
  const r = new Date(l);
  return `${Me(r.getMonth() + 1)}-${Me(r.getDate())}`;
}
function Nl(l = Date.now()) {
  const r = new Date(l);
  return `${r.getFullYear()}-${Me(r.getMonth() + 1)}-${Me(r.getDate())}`;
}
function Lt(l, r, n = "") {
  if (!r) return n;
  const i = l?.[r];
  return i ? typeof i == "string" ? i : i.name || n || r : n || r;
}
const Fr = /* @__PURE__ */ new Set([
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
function Pr(l) {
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
function Ur(l) {
  return (l ?? []).filter((r) => Fr.has(r.action)).sort((r, n) => n.at - r.at);
}
function Or(l) {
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
function Rr(l, r) {
  const n = {}, i = l.title.trim(), u = l.standard.trim(), o = l.due.trim();
  return i && i !== r.title && (n.title = i), u && u !== r.standard && (n.standard = u), o && o !== r.due && (n.due = o), Object.keys(n).length ? n : void 0;
}
function qr(l) {
  return { title: l.title, standard: l.standard, due: l.objection?.suggestedDue || l.due };
}
function Hr(l, r) {
  return r?.review || r?.reply || r?.escalate || r?.arbitrate || Qe(l) ? "objection" : "detail";
}
function Kr(l, r, n, i = {}) {
  return r ? i.arbitrate ? t.t("项目负责人") : i.review ? t.t("任务负责人") : i.accept || i.object || i.progress || i.complete || i.change || i.reply || i.escalate || l.assigneeId === r ? t.t("部门负责人") : (l.ownerIds?.length ? l.ownerIds : [l.ownerId]).includes(r) ? t.t("任务负责人") : n && n === r ? t.t("项目负责人") : t.t("项目成员") : "";
}
function Wr(l, r) {
  return !l || !r ? "" : l.ownerId === r ? t.t("项目负责人") : l.memberIds.includes(r) ? t.t("项目成员") : "";
}
const Vl = ["active", "closing", "archived"];
function Gr(l) {
  const r = Vl.indexOf(l);
  return r < 0 ? 0 : r;
}
function Yr(l) {
  return l === "active" ? "brand" : l === "closing" ? "warn" : "muted";
}
function kt(l, r = [], n = {}) {
  if (l.kind === "objection") {
    const o = r.find((c) => c.id === l.id)?.objection?.stage === "arbitration" && n.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: o, link: { kind: "task", id: l.id } };
  }
  if (l.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: l.id } };
  const i = r.find((u) => u.id === l.id)?.overdue;
  return { chip: i ? t.t("逾期") : t.t("未完成"), tone: i ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: l.id } };
}
function Jr(l) {
  const r = l ?? [], n = new Set(r.filter((i) => i.kind === "objection").map((i) => i.id));
  return r.filter((i) => !(i.kind === "task" && n.has(i.id)));
}
function Qr(l) {
  return l ? l.kind === "project" ? { projectId: l.id, tab: "gantt" } : l.kind === "project_summary" ? { projectId: l.id, tab: "summary" } : l.kind === "report" ? l.anchor ? { projectId: l.id, reportId: l.anchor, tab: "reports" } : { projectId: l.id, reportId: l.id, tab: "reports" } : null : null;
}
function El(l, r, n) {
  const i = Math.max(1, Math.ceil(l.length / n)), u = Math.min(Math.max(1, r), i);
  return { rows: l.slice((u - 1) * n, u * n), page: u, pages: i };
}
function St(l) {
  if (typeof l == "string") return l;
  if (l && typeof l == "object") {
    const r = l;
    for (const n of ["url", "link", "href"]) if (typeof r[n] == "string") return r[n];
  }
  return "";
}
function Ut(l, r, n) {
  const i = n.trim().toLowerCase();
  return i ? [l.name, l.title, r].some((u) => String(u || "").toLowerCase().includes(i)) : !0;
}
function bl(l, r) {
  if (!r.length) return "none";
  const n = r.filter((i) => l.has(i)).length;
  return n === 0 ? "none" : n === r.length ? "all" : "some";
}
function Xr(l, r) {
  const n = new Set(l);
  if (bl(l, r) === "all") for (const i of r) n.delete(i);
  else for (const i of r) n.add(i);
  return n;
}
function ll(l, r, n = {}) {
  const i = l.filter((o) => !o.left);
  if (r.size) {
    const o = i.filter((c) => r.has(c.person.id));
    return { mode: "picked", rows: o, collected: o.filter((c) => c.status === "collected").length };
  }
  const u = i.filter((o) => o.status === "missing");
  return !u.length && n.fallbackAll ? { mode: "all", rows: i, collected: i.length } : { mode: "missing", rows: u, collected: 0 };
}
function Zr(l, r) {
  const n = [];
  for (const i of l) {
    const u = r(i.speakerLabel), o = n.find((c) => c.name === u);
    o ? o.count += 1 : n.push({ name: u, count: 1 });
  }
  return n;
}
function xr(l, r, n) {
  return n ? l.filter((i) => r(i.speakerLabel) === n) : l;
}
function ei(l) {
  return l.reduce((r, n) => r + Math.max(0, n.end - n.start), 0);
}
async function wt(l) {
  const r = window.electronAPI;
  try {
    if (r?.writeClipboardText) {
      const n = await r.writeClipboardText(l);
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
function ti(l) {
  if (!l) return "";
  const r = window.electronAPI?.getPathForFile;
  try {
    return (r ? r(l) : l.path) || "";
  } catch {
    return "";
  }
}
function li(l, r) {
  const n = $e.useNotificationStore(), i = t.t("这场会议是文字记录导入的，没有录音可以导出"), u = e.ref(!1), o = e.ref(/* @__PURE__ */ new Set()), c = e.ref(""), a = e.ref(!1), d = e.ref(""), s = e.ref(""), N = e.ref(null), y = e.computed(() => [...l().meeting.segments].sort((q, h) => q.start - h.start)), g = (q) => dt(l(), q), b = e.computed(() => Zr(y.value, g)), S = e.computed(() => y.value.filter((q) => o.value.has(q.id))), p = e.computed(() => ei(S.value));
  e.watch(() => l().meeting.segments.map((q) => q.id).join(","), () => {
    const q = new Set(l().meeting.segments.map(($) => $.id)), h = new Set([...o.value].filter(($) => q.has($)));
    h.size !== o.value.size && (o.value = h);
  }), e.watch(() => l().meeting.id, () => {
    o.value = /* @__PURE__ */ new Set(), c.value = "", u.value = !1, N.value = null, s.value = "";
  });
  function v() {
    u.value = !u.value, u.value || (c.value = "");
  }
  function f(q) {
    const h = new Set(o.value);
    h.has(q) ? h.delete(q) : h.add(q), o.value = h;
  }
  function L(q) {
    const h = new Set(o.value);
    for (const $ of q) h.add($);
    o.value = h;
  }
  function j() {
    o.value = /* @__PURE__ */ new Set();
  }
  async function w(q, h) {
    if (!(!r() || d.value || !q.length)) {
      d.value = h, s.value = "";
      try {
        const $ = await le("meeting.exportClips", { id: l().meeting.id, segmentIds: q, withText: a.value });
        if (!$) return;
        N.value = $, n.success(t.t("已导出：{name}", { name: $.name }));
      } catch ($) {
        s.value = oe.errorMessage($), n.error(s.value);
      } finally {
        d.value = "";
      }
    }
  }
  return {
    noAudioText: i,
    picking: u,
    picked: o,
    speakerFilter: c,
    withText: a,
    busy: d,
    error: s,
    result: N,
    transcript: y,
    nameOf: g,
    speakers: b,
    selectedList: S,
    selectedSec: p,
    togglePicking: v,
    togglePick: f,
    selectAll: L,
    clearSelection: j,
    exportOne: (q) => w([q], q),
    exportSelected: () => w(S.value.map((q) => q.id), "many")
  };
}
const ni = ["data-view"], ai = { class: "mm-min__bar" }, oi = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, si = ["aria-selected"], ri = ["aria-selected"], ii = { class: "ss-muted" }, ci = ["title"], di = ["disabled"], mi = ["disabled", "title"], ui = ["disabled"], pi = {
  key: 0,
  class: "mm-min__note",
  "data-test": "mm-clip-no-audio"
}, vi = {
  key: 1,
  class: "mm-min__clipbar",
  "data-test": "mm-clip-bar"
}, ki = ["aria-label"], gi = { value: "" }, yi = ["value"], fi = ["disabled"], $i = {
  class: "mm-min__count",
  "data-test": "mm-clip-count"
}, Ni = ["disabled"], Vi = {
  key: 0,
  class: "mm-min__why",
  "data-test": "mm-clip-note"
}, Ei = {
  key: 3,
  class: "ss-note danger",
  "data-test": "mm-clip-error"
}, bi = {
  key: 1,
  class: "mm-min__empty"
}, hi = ["data-test"], _i = ["aria-expanded", "onClick"], Bi = {
  key: 0,
  class: "mm-topic__body"
}, Si = { class: "mm-seg__body" }, wi = { class: "mm-seg__who" }, Di = { class: "mm-seg__name" }, Ci = {
  key: 0,
  class: "mm-mini"
}, Ti = ["title", "data-test", "onClick"], Ii = { key: 2 }, Mi = {
  key: 3,
  class: "mm-mini brand"
}, Ai = ["title"], zi = ["title"], ji = ["title", "data-test"], Li = ["data-test"], Fi = { class: "ss-actions" }, Pi = ["disabled", "data-test", "onClick"], Ui = {
  key: 2,
  class: "mm-seg__text"
}, Oi = {
  key: 3,
  class: "mm-seg__return"
}, Ri = ["placeholder", "data-test"], qi = ["disabled", "data-test", "onClick"], Hi = {
  key: 0,
  class: "mm-seg__ops"
}, Ki = ["data-test", "onClick"], Wi = ["data-test", "onClick"], Gi = ["data-test", "onClick"], Yi = ["data-test", "onClick"], Ji = ["data-test", "onClick"], Qi = {
  class: "mm-min__empty",
  "data-test": "mm-speeches-empty"
}, Xi = {
  key: 4,
  class: "mm-timeline"
}, Zi = ["data-test"], xi = ["aria-expanded", "data-test", "onClick"], ec = ["data-test"], tc = ["data-test"], lc = { class: "mm-ctx__body" }, nc = { class: "mm-seg__who" }, ac = { class: "mm-seg__name" }, oc = ["title", "data-test", "onClick"], sc = { key: 1 }, rc = { class: "mm-ctx__text" }, ic = ["checked", "aria-label", "data-test", "onChange"], cc = { class: "mm-seg__body" }, dc = { class: "mm-seg__who" }, mc = { class: "mm-seg__name" }, uc = {
  key: 0,
  class: "mm-mini"
}, pc = ["title", "data-test", "onClick"], vc = { key: 2 }, kc = {
  key: 3,
  class: "mm-mini brand"
}, gc = ["title"], yc = ["title"], fc = ["title", "data-test"], $c = ["disabled", "title", "data-test", "onClick"], Nc = ["data-test"], Vc = { class: "ss-actions" }, Ec = ["disabled", "data-test", "onClick"], bc = {
  key: 2,
  class: "mm-seg__text"
}, hc = ["data-test"], _c = {
  key: 4,
  class: "mm-seg__return"
}, Bc = ["placeholder", "data-test"], Sc = ["disabled", "data-test", "onClick"], wc = {
  key: 1,
  class: "mm-seg__ops"
}, Dc = ["data-test", "onClick"], Cc = ["data-test", "onClick"], Tc = ["data-test", "onClick"], Ic = ["data-test", "onClick"], Mc = ["data-test", "onClick"], Ac = {
  key: 5,
  class: "ss-note danger"
}, zc = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: { default: "" },
    anchorSeq: { default: 0 },
    view: { default: "topics" }
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = $e.useNotificationStore(), o = Ae.useDialog(), c = e.ref("all"), a = e.ref(/* @__PURE__ */ new Set()), d = e.ref(/* @__PURE__ */ new Set()), s = e.ref(""), N = e.ref(""), y = e.ref(""), g = e.ref(""), b = e.ref(""), S = e.ref(!1), p = e.ref(!1), v = e.ref(""), f = e.computed(() => n.detail.meeting), L = e.computed(() => ve.value?.me?.person?.id), j = e.computed(() => new Map(f.value.segments.map((O) => [O.id, O]))), w = e.computed(() => on(n.detail)), T = e.computed(() => [...f.value.segments].sort((O, ee) => O.start - ee.start)), z = e.computed(() => f.value.confirmations.find((O) => O.personId === L.value)), q = e.computed(() => f.value.segments.filter((O) => mt(n.detail, O.speakerLabel, L.value)).length), h = e.computed(() => an(n.detail, L.value, 2)), $ = e.computed(() => {
      const O = w.value.map((ee, X) => ({ ...ee, origIndex: X }));
      return c.value !== "mine" ? O : O.map((ee) => {
        const X = ee.segmentIds.filter((te) => F(te));
        return { ...ee, segmentIds: X, speakers: X.length ? [C(X[0])] : [] };
      }).filter((ee) => ee.segmentIds.length > 0);
    }), V = e.computed(() => c.value === "mine" ? T.value.filter((O) => F(O.id)) : T.value), E = e.computed(() => re.picking && re.speakerFilter && c.value === "all" ? xr(V.value, (O) => dt(n.detail, O), re.speakerFilter) : V.value), A = e.computed(() => f.value.segments.filter((O) => O.originalText !== void 0 && O.originalText !== O.text).length), H = e.ref(!1), Y = e.computed(() => f.value.status === "pending_review" && n.detail.my.isHost && n.detail.projectStatus === "active"), W = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(f.value.status)), M = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], _ = e.computed(() => M.includes(f.value.status)), J = e.computed(() => _.value && n.detail.my.isHost && n.detail.projectStatus === "active"), ne = e.computed(() => f.value.files.some((O) => (O.kind === "audio" || O.kind === "video") && !!O.path)), re = e.reactive(li(() => n.detail, () => ne.value)), R = e.computed(() => {
      if (c.value === "mine")
        return f.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: q.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: q.value });
      const O = (f.value.topics || []).length, ee = n.view === "speeches" ? t.t("按时间顺序 · 共 {n} 段", { n: f.value.segments.length }) : O ? t.t("AI 整理 · {n} 个议题", { n: O }) : t.t("AI 整理");
      return Y.value ? `${ee} · ${t.t("悬停段落可修改、退回或改发言人")}` : f.value.status === "pending_confirm" && n.detail.my.isHost ? `${ee} · ${t.t("悬停段落可补全文字或改发言人")}` : f.value.status === "pending_confirm" && z.value ? `${ee} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : W.value ? `${ee} · ${t.t("发言人认错了：悬停段落可改发言人")}` : J.value ? `${ee} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : _.value ? `${ee} · ${t.t("纪要已定稿")}` : ee;
    });
    function P(O) {
      return j.value.get(O)?.speakerLabel || "";
    }
    function C(O) {
      return dt(n.detail, P(O));
    }
    function ae(O) {
      return ln(n.detail, P(O));
    }
    const k = e.computed(() => n.detail.projectStatus === "active");
    function x(O) {
      return k.value && f.value.status === "pending_confirm" && !!z.value && F(O);
    }
    function K(O) {
      const ee = j.value.get(O)?.disputed;
      return !!ee && ee.by === L.value;
    }
    function ce(O) {
      return W.value && !!j.value.get(O)?.disputed;
    }
    function Q(O) {
      return me(O) || ye(O) || W.value || x(O) || ce(O);
    }
    function F(O) {
      return mt(n.detail, P(O), L.value);
    }
    function I(O) {
      return h.value.get(O) || [];
    }
    function G(O) {
      return d.value.has(O);
    }
    function se(O) {
      const ee = new Set(d.value);
      ee.has(O) ? ee.delete(O) : ee.add(O), d.value = ee;
    }
    function me(O) {
      return Y.value || J.value ? !0 : f.value.status !== "pending_confirm" || n.detail.projectStatus !== "active" ? !1 : n.detail.my.isHost || F(O);
    }
    function ye(O) {
      if (!Y.value) return !1;
      const ee = nt(f.value, P(O));
      return !!ee && f.value.confirmations.some((X) => X.personId === ee);
    }
    function he(O) {
      return {
        class: ["mm-seg", {
          own: F(O),
          hoverable: Q(O),
          hl: n.anchor === O,
          picking: n.view === "speeches" && re.picking,
          picked: n.view === "speeches" && re.picked.has(O),
          editing: s.value === O || y.value === O || b.value === O,
          ignored: tn(f.value, P(O)),
          disputed: !!j.value.get(O)?.disputed
        }],
        "data-seg": O,
        "data-test": `mm-seg-${O}`
      };
    }
    function Ne(O) {
      return a.value.has(O);
    }
    function Se(O) {
      const ee = new Set(a.value);
      ee.has(O) ? ee.delete(O) : ee.add(O), a.value = ee;
    }
    const pe = e.ref(""), we = e.ref(""), De = /* @__PURE__ */ new Map();
    let Ve = null, Te = 0, m = !1;
    function B() {
      Te++, Ve?.pause(), pe.value = "", we.value = "";
    }
    function D(O) {
      return we.value === O ? "ri-loader-4-line spin" : pe.value === O ? "ri-pause-fill" : "ri-play-fill";
    }
    async function de(O) {
      if (pe.value === O && Ve) {
        B();
        return;
      }
      B();
      const ee = Te;
      we.value = O, v.value = "";
      try {
        const X = j.value.get(O), te = `${f.value.id}:${O}:${X ? `${X.start}:${X.end}` : ""}`;
        let be = De.get(te);
        if (!be) {
          const Ml = await le("meeting.segment.audio", { id: f.value.id, segmentId: O });
          if (m || ee !== Te) return;
          if (be = Ml?.dataUrl || "", !be) throw new Error(t.t("这段没有可播放的原声"));
          De.size >= 30 && De.delete(De.keys().next().value), De.set(te, be);
        }
        if (m || ee !== Te) return;
        if (Ve || (Ve = new Audio(), Ve.onended = () => {
          pe.value = "";
        }), Ve.src = be, await Ve.play(), m || ee !== Te) {
          Ve.pause();
          return;
        }
        pe.value = O;
      } catch (X) {
        !m && ee === Te && (v.value = oe.errorMessage(X));
      } finally {
        !m && ee === Te && (we.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      m = !0, B(), Ve = null;
    }), e.watch(
      [() => f.value.id, () => f.value.status, () => L.value || "", () => n.detail.my.isHost, () => z.value?.status || "", () => q.value > 0],
      ([O, ee, X], te) => {
        c.value = n.view === "speeches" && nn(n.detail, L.value) ? "mine" : "all", !te || te[0] !== O || te[2] !== X ? (d.value = /* @__PURE__ */ new Set(), s.value = "", y.value = "", b.value = "", te && te[0] !== O && B()) : te[1] !== ee && (s.value = "", y.value = "", b.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => $.value.map((O) => O.id).join("|"), c], () => {
      if (c.value === "mine") {
        a.value = new Set($.value.map((X) => X.id));
        return;
      }
      const O = $.value[0]?.id, ee = new Set([...a.value].filter((X) => $.value.some((te) => te.id === X)));
      !ee.size && O && ee.add(O), a.value = ee;
    }, { immediate: !0 }), e.watch([() => n.anchor, () => n.anchorSeq], async () => {
      const O = n.anchor;
      if (!O || !j.value.has(O)) return;
      c.value === "mine" && !F(O) && (c.value = "all");
      const ee = $.value.find((be) => be.segmentIds.includes(O));
      ee && !a.value.has(ee.id) && (a.value = /* @__PURE__ */ new Set([...a.value, ee.id])), await e.nextTick();
      const X = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(O) : O.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${X}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function ke() {
      if (!p.value) {
        p.value = !0, v.value = "";
        try {
          const O = await le("meeting.exportAudio", { id: f.value.id });
          O && u.success(t.t("已导出：{name}", { name: O.name }));
        } catch (O) {
          v.value = oe.errorMessage(O), u.error(oe.errorMessage(O));
        } finally {
          p.value = !1;
        }
      }
    }
    function Ce(O) {
      s.value = "", y.value = "", b.value = O;
    }
    function U(O) {
      b.value = "", O && i("changed");
    }
    function Z(O) {
      b.value = "", y.value = "", s.value = O, N.value = j.value.get(O)?.text || "";
    }
    function ie(O) {
      s.value = "", b.value = "", y.value = O, g.value = "";
    }
    async function ge(O) {
      const ee = N.value.trim();
      if (!(!ee || S.value)) {
        S.value = !0, v.value = "";
        try {
          await le("meeting.segment.edit", { id: f.value.id, segmentId: O, text: ee }), s.value = "", i("changed");
        } catch (X) {
          v.value = oe.errorMessage(X);
        } finally {
          S.value = !1;
        }
      }
    }
    async function Ee(O) {
      if (S.value) return;
      const ee = K(O);
      let X = "";
      if (!ee) {
        const te = await o.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (te === null) return;
        X = te.trim();
      }
      S.value = !0, v.value = "";
      try {
        await le("meeting.segment.dispute", { id: f.value.id, segmentId: O, ...ee ? { withdraw: !0 } : { note: X } }), u.success(ee ? t.t("已撤回") : t.t("已退回主持人处理")), i("changed");
      } catch (te) {
        v.value = oe.errorMessage(te);
      } finally {
        S.value = !1;
      }
    }
    async function Ke(O) {
      if (S.value) return;
      const ee = nt(f.value, P(O)), X = ee && n.detail.names[ee]?.name || "";
      if (await Oe(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: X }))) {
        S.value = !0, v.value = "";
        try {
          await le("meeting.segment.dispute.keep", { id: f.value.id, segmentId: O }), i("changed");
        } catch (te) {
          v.value = oe.errorMessage(te);
        } finally {
          S.value = !1;
        }
      }
    }
    async function pt(O) {
      const ee = nt(f.value, P(O));
      if (!ee || S.value) return;
      const X = n.detail.names[ee]?.name || "";
      if (await Oe(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: X }))) {
        S.value = !0, v.value = "";
        try {
          await le("meeting.review.return", { id: f.value.id, personId: ee, note: g.value.trim() }), y.value = "", i("changed");
        } catch (te) {
          v.value = oe.errorMessage(te);
        } finally {
          S.value = !1;
        }
      }
    }
    return (O, ee) => (e.openBlock(), e.createElementBlock("section", {
      class: e.normalizeClass(["mm-min", `is-${l.view}`]),
      "data-test": "mm-minutes",
      "data-view": l.view
    }, [
      e.createElementVNode("div", ai, [
        l.view === "speeches" && q.value > 0 ? (e.openBlock(), e.createElementBlock("div", oi, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "mine" }),
            "aria-selected": c.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: ee[0] || (ee[0] = (X) => c.value = "mine")
          }, e.toDisplayString(O.$t("我的发言 {n}", { n: q.value })), 11, si),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "all" }),
            "aria-selected": c.value === "all",
            "data-test": "mm-minutes-all",
            onClick: ee[1] || (ee[1] = (X) => c.value = "all")
          }, e.toDisplayString(O.$t("全部发言")), 11, ri)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          ii,
          e.toDisplayString(R.value),
          1
          /* TEXT */
        ),
        ee[18] || (ee[18] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createCommentVNode(" 发言确认：对照转写原文 + 按发言导出录音（原「转写原文」页签的功能） "),
        l.view === "speeches" && f.value.segments.length ? (e.openBlock(), e.createElementBlock(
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
                  "onUpdate:modelValue": ee[2] || (ee[2] = (X) => H.value = X),
                  type: "checkbox",
                  "data-test": "mm-show-original"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, H.value]
              ]),
              e.createTextVNode(
                e.toDisplayString(O.$t("对照转写原文（{n} 段改过）", { n: A.value })),
                1
                /* TEXT */
              )
            ], 8, ci)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "label",
              {
                class: e.normalizeClass(["mm-min__check", { off: !ne.value }])
              },
              [
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": ee[3] || (ee[3] = (X) => re.withText = X),
                  type: "checkbox",
                  disabled: !ne.value,
                  "data-test": "mm-clip-with-text"
                }, null, 8, di), [
                  [e.vModelCheckbox, re.withText]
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
              class: e.normalizeClass(["ss-btn sm", { on: re.picking }]),
              disabled: !ne.value,
              title: ne.value ? "" : re.noAudioText,
              "data-test": "mm-clip-select-toggle",
              onClick: ee[4] || (ee[4] = (X) => re.togglePicking())
            }, [
              ee[17] || (ee[17] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-multiple-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(re.picking ? O.$t("退出选择") : O.$t("选择发言导出")),
                1
                /* TEXT */
              )
            ], 10, mi),
            ne.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn sm",
              disabled: p.value,
              "data-test": "mm-minutes-export-audio",
              onClick: ke
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(p.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
            ], 8, ui)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      l.view === "speeches" && f.value.segments.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          ne.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", pi, [
            ee[19] || (ee[19] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(re.noAudioText),
              1
              /* TEXT */
            )
          ])),
          re.picking ? (e.openBlock(), e.createElementBlock("div", vi, [
            c.value === "all" ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
              key: 0,
              "onUpdate:modelValue": ee[5] || (ee[5] = (X) => re.speakerFilter = X),
              class: "mm-min__sel",
              "aria-label": O.$t("按发言人筛选"),
              "data-test": "mm-clip-speaker"
            }, [
              e.createElementVNode(
                "option",
                gi,
                e.toDisplayString(O.$t("全部发言人（{n} 段）", { n: re.transcript.length })),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(re.speakers, (X) => (e.openBlock(), e.createElementBlock("option", {
                  key: X.name,
                  value: X.name
                }, e.toDisplayString(O.$t("{name}（{n} 段）", { name: X.name, n: X.count })), 9, yi))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, ki)), [
              [e.vModelSelect, re.speakerFilter]
            ]) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              disabled: !E.value.length,
              "data-test": "mm-clip-all",
              onClick: ee[6] || (ee[6] = (X) => re.selectAll(E.value.map((te) => te.id)))
            }, e.toDisplayString(re.speakerFilter && c.value === "all" ? O.$t("全选 {name} 的 {n} 段", { name: re.speakerFilter, n: E.value.length }) : O.$t("全选 {n} 段", { n: E.value.length })), 9, fi),
            e.createElementVNode(
              "span",
              $i,
              e.toDisplayString(O.$t("已选 {n} 段 · 共 {t}", { n: re.selectedList.length, t: e.unref(ze)(re.selectedSec) })),
              1
              /* TEXT */
            ),
            re.selectedList.length ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 1,
                type: "button",
                class: "ss-link",
                "data-test": "mm-clip-clear",
                onClick: ee[7] || (ee[7] = (X) => re.clearSelection())
              },
              e.toDisplayString(O.$t("清空选择")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0),
            ee[20] || (ee[20] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !re.selectedList.length || !!re.busy || !ne.value,
              "data-test": "mm-clip-export",
              onClick: ee[8] || (ee[8] = (X) => re.exportSelected())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(re.busy === "many" ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(O.$t("导出所选 {n} 段", { n: re.selectedList.length })),
                1
                /* TEXT */
              )
            ], 8, Ni)
          ])) : e.createCommentVNode("v-if", !0),
          re.result ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 2,
              class: e.normalizeClass(["ss-note", re.result.note ? "warn" : "ok"]),
              "data-test": "mm-clip-result"
            },
            [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(re.result.note ? "ri-alert-line" : "ri-checkbox-circle-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(O.$t("已导出 {name}（{n} 段，时长 {t}）", { name: re.result.name, n: re.result.segments, t: e.unref(ze)(re.result.durationSec) })),
                  1
                  /* TEXT */
                ),
                re.result.textName ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(O.$t("，文字：{name}", { name: re.result.textName })),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              re.result.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Vi,
                e.toDisplayString(re.result.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          re.error ? (e.openBlock(), e.createElementBlock("p", Ei, [
            ee[21] || (ee[21] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(re.error),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      f.value.segments.length ? l.view === "topics" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 纪要内容：按议题（全部发言） "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList($.value, (X) => (e.openBlock(), e.createElementBlock("div", {
              key: X.id,
              class: e.normalizeClass(["mm-topic", { open: Ne(X.id) }]),
              "data-test": `mm-topic-${X.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": Ne(X.id),
                onClick: (te) => Se(X.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(Ne(X.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(X.id === "__rest" ? X.title : O.$t("议题{n} · {title}", { n: e.unref(Jl)(X.origIndex), title: X.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(O.$t("{n} 段", { n: X.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !Ne(X.id) && X.speakers.length ? (e.openBlock(), e.createElementBlock(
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
              ], 8, _i),
              Ne(X.id) ? (e.openBlock(), e.createElementBlock("div", Bi, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(X.segmentIds, (te) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: te },
                    [
                      j.value.get(te) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 0,
                          ref_for: !0
                        }, he(te)),
                        [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(fe)(C(te)).color })
                            },
                            e.toDisplayString(e.unref(fe)(C(te)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", Si, [
                            e.createElementVNode("div", wi, [
                              e.createElementVNode(
                                "span",
                                Di,
                                e.toDisplayString(C(te)),
                                1
                                /* TEXT */
                              ),
                              ae(te) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Ci,
                                e.toDisplayString(ae(te)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              ne.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: pe.value === te }]),
                                title: pe.value === te ? O.$t("暂停") : O.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${te}`,
                                onClick: (be) => de(te)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(D(te))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(ze)(j.value.get(te).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Ti)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Ii,
                                e.toDisplayString(e.unref(ze)(j.value.get(te).start)),
                                1
                                /* TEXT */
                              )),
                              F(te) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Mi,
                                e.toDisplayString(O.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              j.value.get(te).originalText !== void 0 && j.value.get(te).originalText !== j.value.get(te).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: O.$t("原文：{t}", { t: j.value.get(te).originalText || "" })
                              }, e.toDisplayString(O.$t("已修改")), 9, Ai)) : e.createCommentVNode("v-if", !0),
                              j.value.get(te).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: O.$t("识别时是 {l}", { l: j.value.get(te).originalSpeakerLabel })
                              }, e.toDisplayString(O.$t("已改发言人")), 9, zi)) : e.createCommentVNode("v-if", !0),
                              j.value.get(te).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: j.value.get(te).disputed.note || "",
                                "data-test": `mm-seg-disputed-${te}`
                              }, e.toDisplayString(O.$t("发言人说不是本人")), 9, ji)) : e.createCommentVNode("v-if", !0)
                            ]),
                            b.value === te && W.value ? (e.openBlock(), e.createBlock(xt, {
                              key: 0,
                              detail: l.detail,
                              "segment-id": te,
                              onDone: U
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            s.value === te && me(te) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": ee[9] || (ee[9] = (be) => N.value = be),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${te}`
                                }, null, 8, Li), [
                                  [e.vModelText, N.value]
                                ]),
                                e.createElementVNode("div", Fi, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: S.value || !N.value.trim(),
                                    "data-test": `mm-seg-save-${te}`,
                                    onClick: (be) => ge(te)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(S.value ? "ri-loader-4-line spin" : "ri-check-line")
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
                                  ], 8, Pi),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: ee[10] || (ee[10] = (be) => s.value = "")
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
                              Ui,
                              e.toDisplayString(j.value.get(te).text),
                              1
                              /* TEXT */
                            )),
                            y.value === te && ye(te) ? (e.openBlock(), e.createElementBlock("div", Oi, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": ee[11] || (ee[11] = (be) => g.value = be),
                                type: "text",
                                placeholder: O.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${te}`
                              }, null, 8, Ri), [
                                [e.vModelText, g.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: S.value,
                                "data-test": `mm-seg-return-ok-${te}`,
                                onClick: (be) => pt(te)
                              }, e.toDisplayString(O.$t("确认退回")), 9, qi),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: ee[12] || (ee[12] = (be) => y.value = "")
                                },
                                e.toDisplayString(O.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          s.value !== te && y.value !== te && b.value !== te && Q(te) ? (e.openBlock(), e.createElementBlock("div", Hi, [
                            ce(te) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${te}`,
                              onClick: (be) => Ke(te)
                            }, [
                              ee[22] || (ee[22] = e.createElementVNode(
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
                            ], 8, Ki)) : e.createCommentVNode("v-if", !0),
                            W.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${te}`,
                              onClick: (be) => Ce(te)
                            }, [
                              ee[23] || (ee[23] = e.createElementVNode(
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
                            ], 8, Wi)) : e.createCommentVNode("v-if", !0),
                            me(te) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${te}`,
                              onClick: (be) => Z(te)
                            }, [
                              ee[24] || (ee[24] = e.createElementVNode(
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
                            ], 8, Gi)) : e.createCommentVNode("v-if", !0),
                            x(te) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${te}`,
                              onClick: (be) => Ee(te)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(K(te) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(K(te) ? O.$t("撤回「不是我」") : O.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, Yi)) : e.createCommentVNode("v-if", !0),
                            ye(te) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${te}`,
                              onClick: (be) => ie(te)
                            }, e.toDisplayString(O.$t("退回给发言人")), 9, Ji)) : e.createCommentVNode("v-if", !0)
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
            ], 10, hi))),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : E.value.length ? (e.openBlock(), e.createElementBlock("div", Xi, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(E.value, (X) => (e.openBlock(), e.createElementBlock(
            e.Fragment,
            {
              key: X.id
            },
            [
              c.value === "mine" && I(X.id).length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-ctx",
                "data-test": `mm-ctx-${X.id}`
              }, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-ctx__btn",
                  "aria-expanded": G(X.id),
                  "data-test": `mm-ctx-toggle-${X.id}`,
                  onClick: (te) => se(X.id)
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(G(X.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(G(X.id) ? O.$t("收起前情（{n} 条上文）", { n: I(X.id).length }) : O.$t("展开前情（{n} 条上文）", { n: I(X.id).length })),
                    1
                    /* TEXT */
                  )
                ], 8, xi),
                G(X.id) ? (e.openBlock(), e.createElementBlock("div", {
                  key: 0,
                  class: "mm-ctx__list",
                  "data-test": `mm-ctx-list-${X.id}`
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(I(X.id), (te) => (e.openBlock(), e.createElementBlock("div", {
                      key: te.id,
                      class: "mm-ctx__item",
                      "data-test": `mm-ctx-seg-${te.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av xs",
                          style: e.normalizeStyle({ background: e.unref(fe)(C(te.id)).color })
                        },
                        e.toDisplayString(e.unref(fe)(C(te.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", lc, [
                        e.createElementVNode("div", nc, [
                          e.createElementVNode(
                            "span",
                            ac,
                            e.toDisplayString(C(te.id)),
                            1
                            /* TEXT */
                          ),
                          ne.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: pe.value === te.id }]),
                            title: pe.value === te.id ? O.$t("暂停") : O.$t("播放这段原声"),
                            "data-test": `mm-ctx-play-${te.id}`,
                            onClick: (be) => de(te.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(D(te.id))
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createElementVNode(
                              "time",
                              null,
                              e.toDisplayString(e.unref(ze)(te.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, oc)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            sc,
                            e.toDisplayString(e.unref(ze)(te.start)),
                            1
                            /* TEXT */
                          ))
                        ]),
                        e.createElementVNode(
                          "p",
                          rc,
                          e.toDisplayString(te.text),
                          1
                          /* TEXT */
                        )
                      ])
                    ], 8, tc))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, ec)) : e.createCommentVNode("v-if", !0)
              ], 8, Zi)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "div",
                e.mergeProps({ ref_for: !0 }, he(X.id)),
                [
                  re.picking ? (e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    type: "checkbox",
                    class: "mm-seg__pick",
                    checked: re.picked.has(X.id),
                    "aria-label": O.$t("选择这段发言"),
                    "data-test": `mm-clip-pick-${X.id}`,
                    onChange: (te) => re.togglePick(X.id)
                  }, null, 40, ic)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    {
                      class: "mm-av",
                      style: e.normalizeStyle({ background: e.unref(fe)(C(X.id)).color })
                    },
                    e.toDisplayString(e.unref(fe)(C(X.id)).text),
                    5
                    /* TEXT, STYLE */
                  ),
                  e.createElementVNode("div", cc, [
                    e.createElementVNode("div", dc, [
                      e.createElementVNode(
                        "span",
                        mc,
                        e.toDisplayString(C(X.id)),
                        1
                        /* TEXT */
                      ),
                      ae(X.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        uc,
                        e.toDisplayString(ae(X.id)),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      ne.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["mm-play", { on: pe.value === X.id }]),
                        title: pe.value === X.id ? O.$t("暂停") : O.$t("播放这段原声"),
                        "data-test": `mm-seg-play-${X.id}`,
                        onClick: (te) => de(X.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(D(X.id))
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(ze)(X.start)),
                          1
                          /* TEXT */
                        )
                      ], 10, pc)) : (e.openBlock(), e.createElementBlock(
                        "time",
                        vc,
                        e.toDisplayString(e.unref(ze)(X.start)),
                        1
                        /* TEXT */
                      )),
                      F(X.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        kc,
                        e.toDisplayString(O.$t("本人")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      X.originalText !== void 0 && X.originalText !== X.text ? (e.openBlock(), e.createElementBlock("span", {
                        key: 4,
                        class: "mm-mini",
                        title: O.$t("原文：{t}", { t: X.originalText || "" })
                      }, e.toDisplayString(O.$t("已修改")), 9, gc)) : e.createCommentVNode("v-if", !0),
                      X.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                        key: 5,
                        class: "mm-mini",
                        title: O.$t("识别时是 {l}", { l: X.originalSpeakerLabel })
                      }, e.toDisplayString(O.$t("已改发言人")), 9, yc)) : e.createCommentVNode("v-if", !0),
                      X.disputed ? (e.openBlock(), e.createElementBlock("span", {
                        key: 6,
                        class: "mm-mini warn",
                        title: X.disputed.note || "",
                        "data-test": `mm-seg-disputed-${X.id}`
                      }, e.toDisplayString(O.$t("发言人说不是本人")), 9, fc)) : e.createCommentVNode("v-if", !0),
                      ne.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 7,
                        type: "button",
                        class: "mm-clipone",
                        disabled: !!re.busy,
                        title: O.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(ze)(X.start), b: e.unref(ze)(X.end) }),
                        "data-test": `mm-clip-one-${X.id}`,
                        onClick: (te) => re.exportOne(X.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(re.busy === X.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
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
                      ], 8, $c)) : e.createCommentVNode("v-if", !0)
                    ]),
                    b.value === X.id && W.value ? (e.openBlock(), e.createBlock(xt, {
                      key: 0,
                      detail: l.detail,
                      "segment-id": X.id,
                      onDone: U
                    }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                    s.value === X.id && me(X.id) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.withDirectives(e.createElementVNode("textarea", {
                          "onUpdate:modelValue": ee[13] || (ee[13] = (te) => N.value = te),
                          class: "mm-seg__edit",
                          rows: "3",
                          "data-test": `mm-seg-edit-${X.id}`
                        }, null, 8, Nc), [
                          [e.vModelText, N.value]
                        ]),
                        e.createElementVNode("div", Vc, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: S.value || !N.value.trim(),
                            "data-test": `mm-seg-save-${X.id}`,
                            onClick: (te) => ge(X.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(S.value ? "ri-loader-4-line spin" : "ri-check-line")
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
                          ], 8, Ec),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: ee[14] || (ee[14] = (te) => s.value = "")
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
                      bc,
                      e.toDisplayString(X.text),
                      1
                      /* TEXT */
                    )),
                    H.value && X.originalText !== void 0 && X.originalText !== X.text ? (e.openBlock(), e.createElementBlock("p", {
                      key: 3,
                      class: "mm-seg__orig",
                      "data-test": `mm-seg-orig-${X.id}`
                    }, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(O.$t("转写原文")),
                        1
                        /* TEXT */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(X.originalText || O.$t("（空）")),
                        1
                        /* TEXT */
                      )
                    ], 8, hc)) : e.createCommentVNode("v-if", !0),
                    y.value === X.id && ye(X.id) ? (e.openBlock(), e.createElementBlock("div", _c, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": ee[15] || (ee[15] = (te) => g.value = te),
                        type: "text",
                        placeholder: O.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                        "data-test": `mm-seg-return-note-${X.id}`
                      }, null, 8, Bc), [
                        [e.vModelText, g.value]
                      ]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm danger",
                        disabled: S.value,
                        "data-test": `mm-seg-return-ok-${X.id}`,
                        onClick: (te) => pt(X.id)
                      }, e.toDisplayString(O.$t("确认退回")), 9, Sc),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: ee[16] || (ee[16] = (te) => y.value = "")
                        },
                        e.toDisplayString(O.$t("取消")),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0)
                  ]),
                  s.value !== X.id && y.value !== X.id && b.value !== X.id && Q(X.id) ? (e.openBlock(), e.createElementBlock("div", wc, [
                    ce(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-keep-${X.id}`,
                      onClick: (te) => Ke(X.id)
                    }, [
                      ee[25] || (ee[25] = e.createElementVNode(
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
                    ], 8, Dc)) : e.createCommentVNode("v-if", !0),
                    W.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-move-${X.id}`,
                      onClick: (te) => Ce(X.id)
                    }, [
                      ee[26] || (ee[26] = e.createElementVNode(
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
                    ], 8, Cc)) : e.createCommentVNode("v-if", !0),
                    me(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-modify-${X.id}`,
                      onClick: (te) => Z(X.id)
                    }, [
                      ee[27] || (ee[27] = e.createElementVNode(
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
                    ], 8, Tc)) : e.createCommentVNode("v-if", !0),
                    x(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 3,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-dispute-${X.id}`,
                      onClick: (te) => Ee(X.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(K(X.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(K(X.id) ? O.$t("撤回「不是我」") : O.$t("这段不是我")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ic)) : e.createCommentVNode("v-if", !0),
                    ye(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 4,
                      type: "button",
                      class: "mm-op danger",
                      "data-test": `mm-seg-return-${X.id}`,
                      onClick: (te) => ie(X.id)
                    }, e.toDisplayString(O.$t("退回给发言人")), 9, Mc)) : e.createCommentVNode("v-if", !0)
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
            Qi,
            e.toDisplayString(O.$t("{name} 没有发言", { name: re.speakerFilter })),
            1
            /* TEXT */
          )
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        bi,
        e.toDisplayString(O.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      v.value ? (e.openBlock(), e.createElementBlock("p", Ac, [
        ee[28] || (ee[28] = e.createElementVNode(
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
    ], 10, ni));
  }
}), nl = /* @__PURE__ */ ue(zc, [["__scopeId", "data-v-4d152101"]]), It = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!It) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
It.default;
const jc = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, Lc = {
  key: 0,
  class: "mm-plan__empty"
}, Fc = { class: "mm-plan__head" }, Pc = { class: "ss-muted" }, Uc = {
  key: 0,
  class: "ss-chip ok"
}, Oc = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, Rc = ["disabled"], qc = {
  key: 1,
  class: "ss-note"
}, Hc = {
  key: 2,
  class: "ss-note"
}, Kc = { class: "mm-plan__summary" }, Wc = { class: "mm-plan__sumhead" }, Gc = ["innerHTML"], Yc = {
  key: 2,
  class: "ss-muted"
}, Jc = { class: "mm-plan__sumhead" }, Qc = { class: "ss-muted" }, Xc = { class: "ss-table-wrap" }, Zc = {
  key: 0,
  class: "c-del"
}, xc = { key: 0 }, ed = ["data-test"], td = { class: "num" }, ld = ["onUpdate:modelValue"], nd = { value: "" }, ad = ["value"], od = { key: 1 }, sd = { class: "wrap" }, rd = ["onUpdate:modelValue", "placeholder"], id = { key: 1 }, cd = {
  key: 2,
  class: "mm-plan__from"
}, dd = { class: "wrap" }, md = ["onUpdate:modelValue", "placeholder"], ud = { key: 1 }, pd = ["onUpdate:modelValue", "data-test"], vd = { key: 1 }, kd = {
  key: 2,
  class: "mm-plan__warn"
}, gd = { class: "mm-plan__to" }, yd = {
  key: 0,
  class: "mm-plan__warn"
}, fd = { key: 0 }, $d = ["title"], Nd = { key: 2 }, Vd = { key: 0 }, Ed = ["title", "onClick"], bd = { key: 0 }, hd = ["colspan"], _d = {
  key: 3,
  class: "mm-plan__problems"
}, Bd = {
  key: 4,
  class: "ss-actions"
}, Sd = ["disabled"], wd = ["disabled"], Dd = ["disabled"], Cd = {
  key: 2,
  class: "ss-note danger"
}, Td = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = $e.useNotificationStore(), o = e.ref({ depts: [], people: [] }), c = e.ref([]), a = e.ref(""), d = e.ref(!1), s = e.ref(!1), N = e.ref(!1), y = e.ref([]), g = e.ref(""), b = e.ref(""), S = Et(Date.now()), p = e.computed(() => n.detail.meeting), v = e.computed(() => p.value.plan), f = e.computed(() => p.value.status === "plan_confirm" && n.detail.my.isPlanOwner), L = e.computed(() => n.detail.my.isHost && (p.value.status === "pending_owner" || p.value.status === "plan_confirm"));
    function j(R) {
      return n.detail.names[R]?.name || o.value.people.find((P) => P.id === R)?.name || R;
    }
    function w(R) {
      return o.value.depts.find((P) => P.id === R)?.name || R || "-";
    }
    function T(R) {
      const P = n.detail.deptLeaders;
      if (P && R in P) {
        const k = P[R];
        return k ? { name: k.name, remembered: !!k.remembered } : null;
      }
      const C = o.value.depts.find((k) => k.id === R)?.leaderIds?.[0], ae = C ? o.value.people.find((k) => k.id === C) : void 0;
      return ae && !ae.left ? { name: ae.name, remembered: !1 } : null;
    }
    function z(R) {
      return T(R)?.name || "";
    }
    function q(R) {
      return R ? o.value.people.filter((P) => P.deptId === R && !P.left).map((P) => P.id) : [];
    }
    function h(R) {
      return R.assigneeId ? j(R.assigneeId) : z(R.deptId);
    }
    function $(R, P) {
      P ? R.assigneeId = P : delete R.assigneeId, d.value = !0;
    }
    function V(R) {
      return R ? p.value.decisions.findIndex((P) => P.id === R) + 1 : 0;
    }
    function E() {
      c.value = (v.value?.items || []).map((R) => ({ ...R })), a.value = v.value?.summary || "", d.value = !1, s.value = !1, N.value = !1;
    }
    e.watch(v, () => {
      d.value || E();
    }, { immediate: !0, deep: !0 });
    const A = e.computed(() => {
      const R = v.value;
      return R ? R.ownerIds?.length ? R.ownerIds : R.ownerId ? [R.ownerId] : [] : [];
    }), H = e.computed(() => A.value.map((R) => j(R)).filter(Boolean).join(t.t("、"))), Y = e.computed(() => y.value.length === A.value.length && y.value.every((R) => A.value.includes(R)));
    e.watch(() => A.value.join(","), () => {
      y.value = [...A.value];
    }, { immediate: !0 });
    const W = e.computed(() => {
      const R = [];
      return c.value.length || R.push(t.t("至少保留一项任务")), c.value.forEach((P, C) => {
        const ae = C + 1;
        P.deptId || R.push(t.t("第 {n} 项没有选责任部门", { n: ae })), P.title.trim() || R.push(t.t("第 {n} 项没有填执行事项", { n: ae })), /^\d{4}-\d{2}-\d{2}$/.test(P.due || "") || R.push(t.t("第 {n} 项没有设完成时间", { n: ae })), P.deptId && !P.assigneeId && o.value.depts.length && !z(P.deptId) && R.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: ae }));
      }), R;
    });
    function M() {
      c.value.push({ id: `new-${Date.now().toString(36)}-${c.value.length}`, deptId: "", title: "", standard: "", due: "" }), d.value = !0;
    }
    function _(R) {
      c.value.splice(R, 1), d.value = !0;
    }
    async function J() {
      if (!(!y.value.length || g.value)) {
        g.value = "owner", b.value = "";
        try {
          const R = [...y.value];
          await le("meeting.plan.owner", { id: p.value.id, ownerIds: R }), u.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: R.map((P) => j(P)).join(t.t("、")) })), i("changed");
        } catch (R) {
          b.value = oe.errorMessage(R);
        } finally {
          g.value = "";
        }
      }
    }
    async function ne(R = !1) {
      if (N.value = !0, W.value.length)
        return b.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      g.value = "save", b.value = "";
      try {
        return await le("meeting.plan.save", { id: p.value.id, items: c.value.map((P) => ({ ...P, title: P.title.trim(), standard: P.standard.trim() })), summary: a.value }), d.value = !1, s.value = !1, R || u.success(t.t("方案已保存")), i("changed"), !0;
      } catch (P) {
        return b.value = oe.errorMessage(P), !1;
      } finally {
        g.value = "";
      }
    }
    async function re() {
      if (N.value = !0, W.value.length) {
        b.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (await Oe(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: c.value.length })) && !(d.value && !await ne(!0))) {
        g.value = "confirm", b.value = "";
        try {
          await le("meeting.plan.confirm", { id: p.value.id }), u.success(t.t("方案已确认，任务已下发")), i("changed");
        } catch (R) {
          b.value = oe.errorMessage(R);
        } finally {
          g.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        o.value = await Ye();
      } catch (R) {
        b.value = oe.errorMessage(R);
      }
    }), (R, P) => (e.openBlock(), e.createElementBlock("section", jc, [
      v.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", Fc, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(R.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Pc,
              e.toDisplayString(R.$t("生成于 {t}", { t: e.unref(Pe)(v.value.generatedAt) })),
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
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["ss-chip", A.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(A.value.length ? R.$t("任务负责人：{name}", { name: H.value }) : R.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            v.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              Uc,
              e.toDisplayString(R.$t("{t} 已确认", { t: e.unref(Pe)(v.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          L.value ? (e.openBlock(), e.createElementBlock("div", Oc, [
            P[10] || (P[10] = e.createElementVNode(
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
              e.toDisplayString(p.value.status === "pending_owner" ? R.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : R.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(ut, {
              values: y.value,
              "onUpdate:values": P[0] || (P[0] = (C) => y.value = C),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: o.value,
              "aria-label": R.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !y.value.length || Y.value || !!g.value,
              "data-test": "mm-plan-owner-save",
              onClick: J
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
                e.toDisplayString(R.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, Rc)
          ])) : p.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", qc, [
            P[11] || (P[11] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(R.$t("等待主持人 {name} 指定任务负责人", { name: j(p.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : p.value.status === "plan_confirm" && !l.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", Hc, [
            P[12] || (P[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(R.$t("等待任务负责人 {name} 确认方案", { name: H.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 方案概述 "),
          e.createElementVNode("div", Kc, [
            e.createElementVNode("div", Wc, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(R.$t("方案概述")),
                1
                /* TEXT */
              ),
              f.value && !s.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: P[1] || (P[1] = (C) => s.value = !0)
                },
                e.toDisplayString(R.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            s.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": P[2] || (P[2] = (C) => a.value = C),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: P[3] || (P[3] = (C) => d.value = !0)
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
                  innerHTML: e.unref(It.renderMarkdown)(a.value)
                }, null, 8, Gc)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              Yc,
              e.toDisplayString(R.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", Jc, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(R.$t("任务清单 · {n} 项", { n: c.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Qc,
              e.toDisplayString(R.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，部门没有负责人时默认是上次给这个部门选的人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Xc, [
            e.createElementVNode(
              "table",
              {
                class: e.normalizeClass(["ss-table mm-plan__table", { edit: f.value }])
              },
              [
                e.createElementVNode("colgroup", null, [
                  P[13] || (P[13] = e.createElementVNode(
                    "col",
                    { class: "c-no" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  P[14] || (P[14] = e.createElementVNode(
                    "col",
                    { class: "c-dept" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  P[15] || (P[15] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  P[16] || (P[16] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  P[17] || (P[17] = e.createElementVNode(
                    "col",
                    { class: "c-due" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  P[18] || (P[18] = e.createElementVNode(
                    "col",
                    { class: "c-to" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  f.value ? (e.openBlock(), e.createElementBlock("col", Zc)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    P[19] || (P[19] = e.createElementVNode(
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
                    f.value ? (e.openBlock(), e.createElementBlock("th", xc)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (C, ae) => (e.openBlock(), e.createElementBlock("tr", {
                      key: C.id,
                      "data-test": `mm-plan-item-${ae}`
                    }, [
                      e.createElementVNode(
                        "td",
                        td,
                        e.toDisplayString(ae + 1),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        f.value ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
                          key: 0,
                          "onUpdate:modelValue": (k) => C.deptId = k,
                          onChange: P[4] || (P[4] = (k) => d.value = !0)
                        }, [
                          e.createElementVNode(
                            "option",
                            nd,
                            e.toDisplayString(R.$t("选择部门")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(o.value.depts, (k) => (e.openBlock(), e.createElementBlock("option", {
                              key: k.id,
                              value: k.id
                            }, e.toDisplayString(k.name), 9, ad))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 40, ld)), [
                          [e.vModelSelect, C.deptId]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          od,
                          e.toDisplayString(w(C.deptId)),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", sd, [
                        f.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (k) => C.title = k,
                          type: "text",
                          class: "wide",
                          placeholder: R.$t("执行事项"),
                          onInput: P[5] || (P[5] = (k) => d.value = !0)
                        }, null, 40, rd)), [
                          [e.vModelText, C.title]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          id,
                          e.toDisplayString(C.title),
                          1
                          /* TEXT */
                        )),
                        V(C.decisionId) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          cd,
                          e.toDisplayString(R.$t("来自决议 {n}", { n: V(C.decisionId) })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", dd, [
                        f.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (k) => C.standard = k,
                          type: "text",
                          class: "wide",
                          placeholder: R.$t("交付标准"),
                          onInput: P[6] || (P[6] = (k) => d.value = !0)
                        }, null, 40, md)), [
                          [e.vModelText, C.standard]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          ud,
                          e.toDisplayString(C.standard || "-"),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", null, [
                        f.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (k) => C.due = k,
                          type: "date",
                          "data-test": `mm-plan-due-${ae}`,
                          onChange: P[7] || (P[7] = (k) => d.value = !0)
                        }, null, 40, pd)), [
                          [e.vModelText, C.due]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          vd,
                          e.toDisplayString(C.due || "-"),
                          1
                          /* TEXT */
                        )),
                        C.due && C.due < e.unref(S) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          kd,
                          e.toDisplayString(R.$t("早于今天")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", gd, [
                        f.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createCommentVNode(" 不选 = 部门第一负责人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                            e.createVNode(ut, {
                              "model-value": C.assigneeId || "",
                              people: o.value,
                              pinned: q(C.deptId),
                              "pinned-label": R.$t("本部门"),
                              placeholder: T(C.deptId) ? T(C.deptId).remembered ? R.$t("默认：{name}（上次选的）", { name: T(C.deptId).name }) : R.$t("默认：{name}", { name: T(C.deptId).name }) : R.$t("选择下发给谁"),
                              "aria-label": R.$t("下发给"),
                              clearable: "",
                              "data-test": `mm-plan-to-${ae}`,
                              "onUpdate:modelValue": (k) => $(C, k)
                            }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                            C.deptId && !C.assigneeId && !z(C.deptId) && o.value.depts.length ? (e.openBlock(), e.createElementBlock(
                              "small",
                              yd,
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
                            h(C) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              fd,
                              e.toDisplayString(h(C)),
                              1
                              /* TEXT */
                            )) : C.deptId ? (e.openBlock(), e.createElementBlock("span", {
                              key: 1,
                              class: "mm-plan__warn",
                              title: R.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                            }, e.toDisplayString(R.$t("部门没有负责人")), 9, $d)) : (e.openBlock(), e.createElementBlock("span", Nd, "-"))
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]),
                      f.value ? (e.openBlock(), e.createElementBlock("td", Vd, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link mm-plan__del",
                          title: R.$t("删除这项任务"),
                          onClick: (k) => _(ae)
                        }, [...P[20] || (P[20] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, Ed)
                      ])) : e.createCommentVNode("v-if", !0)
                    ], 8, ed))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", bd, [
                    e.createElementVNode("td", {
                      colspan: f.value ? 7 : 6,
                      class: "mm-plan__none"
                    }, e.toDisplayString(R.$t("AI 没有从决议里拆出任务")), 9, hd)
                  ]))
                ])
              ],
              2
              /* CLASS */
            )
          ]),
          f.value && W.value.length && N.value ? (e.openBlock(), e.createElementBlock("ul", _d, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(W.value, (C) => (e.openBlock(), e.createElementBlock(
                "li",
                { key: C },
                e.toDisplayString(C),
                1
                /* TEXT */
              ))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : e.createCommentVNode("v-if", !0),
          f.value ? (e.openBlock(), e.createElementBlock("div", Bd, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: M
            }, [
              P[21] || (P[21] = e.createElementVNode(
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
            P[22] || (P[22] = e.createElementVNode(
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
              disabled: !!g.value,
              "data-test": "mm-plan-save",
              onClick: P[8] || (P[8] = (C) => ne())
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
                e.toDisplayString(R.$t("保存修改")),
                1
                /* TEXT */
              )
            ], 8, Sd)) : e.createCommentVNode("v-if", !0),
            d.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!g.value,
              onClick: E
            }, e.toDisplayString(R.$t("放弃修改")), 9, wd)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!g.value,
              "data-test": "mm-plan-confirm",
              onClick: re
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
                e.toDisplayString(R.$t("确认方案并下发")),
                1
                /* TEXT */
              )
            ], 8, Dd)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Lc,
        e.toDisplayString(R.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      b.value ? (e.openBlock(), e.createElementBlock("p", Cd, [
        P[23] || (P[23] = e.createElementVNode(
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
}), Id = /* @__PURE__ */ ue(Td, [["__scopeId", "data-v-c4fb681f"]]), Md = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, Ad = {
  key: 0,
  class: "ss-note danger"
}, zd = {
  key: 1,
  class: "ss-note"
}, jd = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, Ld = { class: "mm-dt__titlerow" }, Fd = { class: "mm-steps" }, Pd = ["data-test"], Ud = {
  key: 0,
  class: "mm-dt__procline"
}, Od = { class: "mm-dt__procbar" }, Rd = { class: "mm-dt__inforow" }, qd = { class: "mm-dt__info" }, Hd = { key: 0 }, Kd = {
  class: "mm-dt__people",
  "data-test": "mm-meeting-attendees"
}, Wd = { class: "mm-dt__plabel" }, Gd = { key: 0 }, Yd = ["aria-label"], Jd = ["title"], Qd = ["title"], Xd = {
  key: 0,
  class: "ss-note warn"
}, Zd = { class: "mm-banner__icon" }, xd = { class: "mm-banner__text" }, em = { key: 0 }, tm = {
  key: 0,
  class: "mm-banner__ops"
}, lm = ["disabled", "data-test", "onClick"], nm = {
  key: 0,
  class: "ri-loader-4-line spin"
}, am = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, om = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, sm = {
  key: 5,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, rm = {
  key: 6,
  class: "ss-note",
  role: "status",
  "aria-live": "polite",
  "data-test": "mm-busy-note"
}, im = {
  key: 7,
  class: "ss-note danger"
}, cm = {
  class: "mm-dt__tabs",
  role: "tablist"
}, dm = ["aria-selected", "data-test", "onClick"], mm = {
  key: 0,
  class: "mm-dt__extra"
}, um = { class: "mm-dt__grid" }, pm = { class: "mm-dt__main" }, vm = { class: "mm-dt__sub" }, km = {
  key: 0,
  class: "ss-muted"
}, gm = {
  key: 0,
  class: "mm-dt__empty"
}, ym = {
  key: 1,
  class: "ss-table-wrap"
}, fm = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, $m = { class: "num" }, Nm = ["data-test"], Vm = { class: "mm-person" }, Em = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, bm = { class: "num" }, hm = ["title"], _m = {
  key: 1,
  class: "ss-chip ok"
}, Bm = ["title"], Sm = {
  key: 3,
  class: "ss-chip warn"
}, wm = {
  key: 4,
  class: "mm-dt__note"
}, Dm = {
  key: 5,
  class: "mm-dt__note"
}, Cm = {
  key: 6,
  class: "mm-dt__proxy"
}, Tm = ["disabled", "data-test", "onClick"], Im = ["disabled", "data-test", "onClick"], Mm = {
  key: 2,
  class: "ss-muted"
}, Am = { class: "mm-dt__sub mm-dt__sub--gap" }, zm = {
  key: 3,
  class: "mm-dt__empty"
}, jm = { class: "mm-dt__sub" }, Lm = ["disabled"], Fm = ["disabled"], Pm = ["disabled", "title"], Um = {
  key: 0,
  class: "mm-dt__empty"
}, Om = {
  key: 1,
  class: "ss-table-wrap"
}, Rm = { class: "ss-table" }, qm = { class: "num" }, Hm = { class: "num" }, Km = ["disabled", "data-test", "onClick"], Wm = {
  key: 1,
  class: "ss-muted"
}, Gm = { class: "mm-dt__sub" }, Ym = {
  key: 0,
  class: "ss-muted"
}, Jm = ["disabled"], Qm = {
  key: 2,
  class: "ss-note danger"
}, Xm = {
  key: 3,
  class: "mm-dt__empty"
}, Zm = {
  key: 4,
  class: "mm-log"
}, xm = {
  key: 0,
  class: "mm-dt__empty"
}, eu = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, tu = ["onClick"], lu = { class: "mm-tasks__main" }, nu = { class: "mm-tasks__bar" }, au = { class: "mm-tasks__pct" }, ou = {
  key: 0,
  class: "ss-chip bad"
}, al = 12, su = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role"],
  setup(l, { expose: r, emit: n }) {
    const i = l, u = n, o = $e.useNotificationStore(), c = Ae.useDialog(), a = e.ref(null), d = e.ref(""), s = e.ref(""), N = {
      generate: t.t("AI 正在按纪要拆解执行方案，通常要半分钟左右"),
      approve: t.t("正在定稿并通知参会人"),
      pick: t.t("正在上传文件"),
      reprocess: t.t("正在准备重新转写"),
      retry: t.t("正在重新开始处理"),
      exportAudio: t.t("正在导出录音")
    }, y = e.ref(0);
    let g = null;
    e.watch(s, (m) => {
      if (g && clearInterval(g), g = null, y.value = 0, !m) return;
      const B = Date.now();
      g = setInterval(() => {
        y.value = Math.floor((Date.now() - B) / 1e3);
      }, 1e3);
    });
    const b = e.computed(() => {
      const m = s.value ? N[s.value] : "";
      return m && y.value >= 2 ? t.t("{text}…已等 {n} 秒", { text: m, n: y.value }) : "";
    }), S = e.ref("minutes"), p = e.ref(""), v = e.ref(0), f = e.ref(null), L = e.ref(Date.now()), j = e.ref(0), w = e.computed(() => a.value?.meeting), T = e.computed(() => ve.value?.me?.person?.id), z = e.computed(() => ve.value?.settings?.confirmTimeoutHours ?? 24), q = e.computed(() => Ll(w.value.status)), h = e.computed(() => bt[w.value.status] || "muted"), $ = e.computed(() => {
      const m = w.value.status;
      return m === "pending_confirm" && a.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: a.value.confirm.done, b: a.value.confirm.total }) : Ct[m];
    }), V = e.computed(() => f.value?.stage || w.value.process?.stage || "extract"), E = e.computed(() => Math.max(0, Math.min(100, Math.round(f.value?.progress ?? w.value.process?.progress ?? 0)))), A = e.computed(() => w.value.confirmations.find((m) => m.personId === T.value)), H = e.computed(() => w.value.files.some((m) => (m.kind === "audio" || m.kind === "video") && !!m.path)), Y = e.computed(() => !!a.value?.my.isHost && a.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(w.value.status) && H.value), W = (m) => m && a.value?.names[m]?.name || "", M = e.computed(() => {
      const m = [...new Set(w.value.files.map((B) => B.kind))].map((B) => Wt[B]).join(" / ");
      return m ? `${At[w.value.source]} ${m}` : At[w.value.source];
    }), _ = e.computed(() => {
      const m = w.value.attendeeIds;
      return [...m.filter((B) => B === w.value.hostId), ...m.filter((B) => B !== w.value.hostId)];
    }), J = e.computed(() => _.value.length > al ? _.value.slice(0, al - 1) : _.value), ne = e.computed(() => _.value.slice(J.value.length)), re = e.computed(() => {
      const m = a.value?.confirm;
      return m?.total ? m.done >= m.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: m.done, b: m.total }) : "";
    });
    function R(m) {
      return !!a.value?.my.isHost && a.value.projectStatus === "active" && w.value.status === "pending_confirm" && m.status === "pending" && !!a.value.names[m.personId]?.left;
    }
    const P = e.computed(() => {
      const m = a.value;
      if (!m?.my.isHost || m.projectStatus !== "active" || m.meeting.status !== "pending_confirm") return "";
      const B = m.meeting.confirmations.filter((D) => D.status === "pending" && m.names[D.personId]?.left).map((D) => W(D.personId));
      return B.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: B.join(t.t("、")) }) : "";
    }), C = e.computed(() => {
      const m = a.value, B = m?.disputes || 0;
      return !B || !m ? "" : m.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: B }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: B });
    }), ae = e.computed(() => {
      const m = a.value?.meeting.process;
      return !m?.restoredAt || a.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: m.error || t.t("未知原因") });
    });
    function k(m) {
      return w.value.segments.filter((B) => nt(w.value, B.speakerLabel) === m).length;
    }
    function x(m) {
      return m.objection ? "warn" : m.status === "done" ? "ok" : m.status === "cancelled" ? "muted" : m.status === "to_accept" ? "brand" : "muted";
    }
    const K = e.computed(() => {
      if (!a.value) return [];
      const m = a.value.confirm, B = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: m?.total ? `${m.done}/${m.total}` : "" },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (w.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(w.value.status)) && B.push({ key: "plan", title: t.t("执行方案") }), (w.value.status === "dispatched" || a.value?.tasks.length) && B.push({ key: "tasks", title: t.t("关联任务"), extra: a.value?.tasks.length ? String(a.value.tasks.length) : "" }), B;
    });
    e.watch(K, (m) => {
      m.length && !m.some((B) => B.key === S.value) && (S.value = "minutes");
    });
    const ce = e.ref(!1), Q = e.computed(() => !!a.value && a.value.my.isHost && a.value.projectStatus === "active" && (a.value.meeting.status === "pending_confirm" || a.value.meeting.status === "pending_review"));
    e.watch(() => a.value?.meeting.status, (m, B) => {
      !ce.value || !B || m === B || (B === "pending_assign" || !(m === "pending_confirm" || m === "pending_review")) && (ce.value = !1);
    }), e.watch(() => i.meetingId, () => {
      ce.value = !1;
    });
    const F = e.computed(() => {
      const m = I.value;
      return !m || !Q.value ? m : { ...m, actions: [...m.actions, { key: "openSpeakers", label: t.t("更正发言人"), kind: "plain" }] };
    }), I = e.computed(() => {
      const m = a.value;
      if (!m) return null;
      const B = m.meeting, D = m.my, de = W(B.hostId), ke = m.projectStatus !== "active", Ce = (Z, ie, ge = "primary") => ke ? [] : [{ key: Z, label: ie, kind: ge }], U = (Z, ie) => ({ tone: "muted", icon: "ri-time-line", title: Z, desc: ie, actions: [] });
      switch (B.status) {
        case "pending_upload":
          return D.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: Ce("pick", t.t("选择文件")) } : U(t.t("等待主持人 {name} 上传会议文件", { name: de }));
        case "processing": {
          const Z = m.queue?.ahead || 0, ie = D.isHost && m.can?.cancel ? Ce("cancel", t.t("取消处理"), "plain") : [];
          return B.process?.queued || Z > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, Z) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: ie } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: lt[V.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: ie };
        }
        case "failed":
          return D.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: B.process?.error || "", actions: Ce("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: de }), desc: B.process?.error || "", actions: [] };
        case "pending_assign": {
          const Z = B.speakers.filter((ie) => !ie.personId && !ie.kind).length;
          return D.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: Z }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: Ce("openSpeakers", t.t("指认发言人")) } : U(t.t("等待主持人 {name} 指认发言人", { name: de }));
        }
        case "pending_confirm": {
          const Z = m.confirm;
          if (A.value?.status === "pending") {
            const ie = B.segments.filter((Ee) => D.myLabels.includes(Ee.speakerLabel) || nt(B, Ee.speakerLabel) === T.value).length, ge = A.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: A.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: ge ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: ie }), desc: ge || t.t("在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」"), actions: Ce("confirm", t.t("确认我的发言")) };
          }
          return A.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: Z.done, b: Z.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: Z.done, b: Z.total }), desc: D.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: S.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return D.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: m.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: Ce("approve", t.t("审核通过")) } : U(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: de }));
        case "finalized":
          return D.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: B.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: B.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: ke ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : U(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: de }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: B.finalizedAt ? t.t("纪要于 {t} 定稿", { t: Pe(B.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return D.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: S.value === "plan" ? [] : Ce("goPlan", t.t("去指定")) } : U(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: de }));
        case "plan_confirm":
          return D.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: S.value === "plan" ? [] : Ce("goPlan", t.t("去确认方案")) } : U(t.t("等待任务负责人 {name} 确认方案", { name: (B.plan?.ownerIds?.length ? B.plan.ownerIds : B.plan?.ownerId ? [B.plan.ownerId] : []).map((Z) => W(Z)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: m.tasks.length || B.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: S.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function G() {
      const m = i.meetingId;
      try {
        const B = await le("meeting.get", { id: m });
        if (m !== i.meetingId) return;
        a.value = B, d.value = "", B?.meeting?.status !== "processing" && (f.value = null);
      } catch (B) {
        d.value = oe.errorMessage(B);
      }
    }
    function se() {
      G(), u("changed");
    }
    let me = null;
    function ye() {
      me && clearTimeout(me), me = setTimeout(() => {
        me = null, G();
      }, 300);
    }
    async function he(m) {
      if (!(!a.value || s.value)) {
        s.value = "exportAudio", d.value = "";
        try {
          const B = await le("meeting.exportAudio", { id: a.value.meeting.id, ...m ? { fileId: m } : {} });
          B && o.success(t.t("已导出：{name}", { name: B.name }));
        } catch (B) {
          d.value = oe.errorMessage(B), o.error(oe.errorMessage(B));
        } finally {
          s.value = "";
        }
      }
    }
    async function Ne(m) {
      if (m === "goPlan") {
        S.value = "plan";
        return;
      }
      if (m === "goTasks") {
        S.value = "tasks";
        return;
      }
      if (m === "openSpeakers") {
        ce.value = !0;
        return;
      }
      if (m === "goConfirm") {
        De("confirm");
        return;
      }
      if (!a.value || s.value) return;
      const B = a.value.meeting.id, D = a.value.my.confirmRev;
      if (!(m === "approve" && !await Oe(a.value.meeting.minutesStale ? t.t("发言人改过后还没有重新整理纪要，决议和摘要里可能还写着原来的人。仍然审核通过？通过后纪要锁定、不能再改，并通知全部参会人。") : t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) && !(m === "none" && !await Oe(t.t("确定无需生成任务？会议将直接结束。"))) && !(m === "reprocess" && !await Oe(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(m === "cancel" && !await Oe(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        s.value = m, d.value = "";
        try {
          m === "pick" ? await le("meeting.pickFiles", { id: B }) && o.success(t.t("文件已上传，开始处理")) : m === "retry" ? await le("meeting.retry", { id: B }) : m === "reprocess" ? (await le("meeting.reprocess", { id: B }), o.success(t.t("已开始重新转写"))) : m === "cancel" ? (await le("meeting.process.cancel", { id: B }), o.success(t.t("已取消处理"))) : m === "confirm" ? (await le("meeting.confirm", { id: B, ...typeof D == "number" ? { rev: D } : {} }), o.success(t.t("已确认你的发言"))) : m === "approve" ? (await le("meeting.review.approve", { id: B }), o.success(t.t("纪要已定稿，已通知参会人"))) : m === "generate" ? (await le("meeting.decide", { id: B, decision: "generate" }), o.success(t.t("执行方案已生成，下一步指定任务负责人")), S.value = "plan") : m === "none" && await le("meeting.decide", { id: B, decision: "none" }), await G(), u("changed");
        } catch (de) {
          if (d.value = oe.errorMessage(de), o.error(oe.errorMessage(de)), m === "confirm") {
            const ke = oe.errorMessage(de);
            G().then(() => {
              d.value = ke;
            });
          }
        } finally {
          s.value = "";
        }
      }
    }
    async function Se(m, B) {
      if (!a.value || s.value) return;
      const D = W(m), de = await c.prompt({
        title: B === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: B === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: D }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: D }),
        confirmLabel: B === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (de !== null) {
        s.value = "proxy", d.value = "";
        try {
          await le("meeting.confirm.proxy", { id: a.value.meeting.id, personId: m, mode: B, note: de.trim() }), o.success(B === "skip" ? t.t("已跳过 {name}", { name: D }) : t.t("已代 {name} 确认", { name: D })), await G(), u("changed");
        } catch (ke) {
          d.value = oe.errorMessage(ke);
        } finally {
          s.value = "";
        }
      }
    }
    let pe = !1, we = !1;
    e.watch(() => i.focus?.seq, () => {
      const m = i.focus;
      if (!m) return;
      const B = ["minutes", "confirm", "files", "plan", "tasks"], D = (ke) => ke === "transcript" ? "confirm" : ke && B.includes(ke) ? ke : null, de = D(m.tab) ?? D(m.anchor);
      de && (S.value = de, pe = !0), m.anchor && !D(m.anchor) && (S.value = "confirm", pe = !0, p.value = m.anchor, v.value = m.seq);
    }, { immediate: !0 }), e.watch(a, (m) => {
      !m || we || (we = !0, !pe && (S.value = m.meeting.status === "pending_confirm" && A.value?.status === "pending" ? "confirm" : "minutes"));
    }), e.watch(() => i.meetingId, () => {
      we = !1, pe = !1;
    });
    function De(m) {
      S.value = m, pe = !0;
    }
    e.watch(() => en(a.value, T.value), (m) => {
      m && u("role", m);
    }, { immediate: !0 });
    let Ve = null;
    e.watch(() => a.value?.meeting.status === "processing", (m) => {
      m && !Ve && (Ve = setInterval(() => {
        L.value = Date.now();
      }, 1e3)), !m && Ve && (clearInterval(Ve), Ve = null);
    }, { immediate: !0 });
    let Te = null;
    return e.onMounted(() => {
      G(), Te = Re((m) => {
        if (m?.type === "changed") {
          (m.scope === "all" || m.scope === "meeting" && (!m.id || m.id === i.meetingId)) && ye();
          return;
        }
        m?.type !== "process" || m.meetingId !== i.meetingId || (f.value = { stage: m.stage, progress: m.progress, text: m.text, at: Date.now() }, L.value = Date.now(), (m.stage === "done" || a.value && a.value.meeting.status !== "processing") && G());
      });
    }), e.onBeforeUnmount(() => {
      Te?.(), me && clearTimeout(me), Ve && clearInterval(Ve), g && clearInterval(g);
    }), r({ refresh: G }), (m, B) => (e.openBlock(), e.createElementBlock("section", Md, [
      d.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Ad, [
        B[8] || (B[8] = e.createElementVNode(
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
            onClick: G
          },
          e.toDisplayString(m.$t("重试")),
          1
          /* TEXT */
        )
      ])) : a.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", zd, [
        B[9] || (B[9] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(m.$t("正在加载会议…")),
          1
          /* TEXT */
        )
      ])),
      a.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） "),
          e.createElementVNode("div", jd, [
            e.createElementVNode("div", Ld, [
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
              B[11] || (B[11] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", Fd, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(cl), (D, de) => (e.openBlock(), e.createElementBlock("li", {
                    key: D.key,
                    class: e.normalizeClass({ done: de < q.value || w.value.status === "dispatched" && de === q.value, cur: de === q.value && w.value.status !== "dispatched", bad: de === q.value && w.value.status === "failed" }),
                    "data-test": `mm-step-${D.key}`
                  }, [
                    B[10] || (B[10] = e.createElementVNode(
                      "i",
                      { class: "mm-steps__dot" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(D.label),
                      1
                      /* TEXT */
                    )
                  ], 10, Pd))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            w.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", Ud, [
              e.createElementVNode("span", Od, [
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
                e.toDisplayString(m.$t("处理中 · {stage} {p}%", { stage: e.unref(lt)[V.value], p: E.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("div", Rd, [
            e.createElementVNode("p", qd, [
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
                e.toDisplayString(e.unref(Pe)(w.value.time)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(m.$t("主持人 {name}", { name: W(w.value.hostId) })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(M.value),
                1
                /* TEXT */
              ),
              w.value.durationSec ? (e.openBlock(), e.createElementBlock(
                "span",
                Hd,
                e.toDisplayString(e.unref(Kl)(w.value.durationSec)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 参会人（2026-12-02 从右栏挪到基本信息这一行）：主持人排第一、带圈；多了收成「+N」 "),
            e.createElementVNode("div", Kd, [
              e.createElementVNode("span", Wd, [
                e.createTextVNode(
                  e.toDisplayString(m.$t("参会人 {n}", { n: w.value.attendeeIds.length })),
                  1
                  /* TEXT */
                ),
                re.value ? (e.openBlock(), e.createElementBlock(
                  "small",
                  Gd,
                  " · " + e.toDisplayString(re.value),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", {
                class: "mm-avatars",
                role: "list",
                "aria-label": m.$t("参会人")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(J.value, (D) => (e.openBlock(), e.createElementBlock("span", {
                    key: D,
                    role: "listitem",
                    class: e.normalizeClass(["mm-av sm", { host: D === w.value.hostId }]),
                    style: e.normalizeStyle({ background: e.unref(fe)(W(D)).color }),
                    title: D === w.value.hostId ? m.$t("{name}（主持人）", { name: W(D) }) : W(D)
                  }, e.toDisplayString(e.unref(fe)(W(D)).text), 15, Jd))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                ne.value.length ? (e.openBlock(), e.createElementBlock("span", {
                  key: 0,
                  role: "listitem",
                  class: "mm-av sm more",
                  title: ne.value.map((D) => W(D)).join(e.unref(t.t)("、")),
                  "data-test": "mm-meeting-attendees-more"
                }, "+" + e.toDisplayString(ne.value.length), 9, Qd)) : e.createCommentVNode("v-if", !0)
              ], 8, Yd)
            ])
          ]),
          a.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", Xd, [
            B[12] || (B[12] = e.createElementVNode(
              "i",
              { class: "ri-lock-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(a.value.projectStatus === "archived" ? m.$t("项目已归档，会议只读") : m.$t("项目结项中，会议只读")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 当前环节的操作横幅 "),
          F.value ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              class: e.normalizeClass(["mm-banner", F.value.tone]),
              "data-test": "mm-meeting-banner"
            },
            [
              e.createElementVNode("span", Zd, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(F.value.icon)
                  },
                  null,
                  2
                  /* CLASS */
                )
              ]),
              e.createElementVNode("div", xd, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(F.value.title),
                  1
                  /* TEXT */
                ),
                F.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  em,
                  e.toDisplayString(F.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              F.value.actions.length ? (e.openBlock(), e.createElementBlock("div", tm, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(F.value.actions, (D) => (e.openBlock(), e.createElementBlock("button", {
                    key: D.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", D.kind]),
                    disabled: !!s.value,
                    "data-test": `mm-action-${D.key}`,
                    onClick: (de) => Ne(D.key)
                  }, [
                    s.value === D.key ? (e.openBlock(), e.createElementBlock("i", nm)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(D.label),
                      1
                      /* TEXT */
                    )
                  ], 10, lm))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 指认 / 更正发言人：从提示条右侧按钮打开的弹窗（不再内嵌在纪要内容里） "),
          ce.value ? (e.openBlock(), e.createBlock(nr, {
            key: 2,
            detail: a.value,
            onChanged: se,
            onClose: B[0] || (B[0] = (D) => ce.value = !1)
          }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
          ae.value ? (e.openBlock(), e.createElementBlock("p", am, [
            B[13] || (B[13] = e.createElementVNode(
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
          C.value ? (e.openBlock(), e.createElementBlock("p", om, [
            B[14] || (B[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(C.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          P.value ? (e.openBlock(), e.createElementBlock("p", sm, [
            B[15] || (B[15] = e.createElementVNode(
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
            S.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: B[1] || (B[1] = (D) => De("confirm"))
              },
              e.toDisplayString(m.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          b.value ? (e.openBlock(), e.createElementBlock("p", rm, [
            B[16] || (B[16] = e.createElementVNode(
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
          d.value ? (e.openBlock(), e.createElementBlock("p", im, [
            B[17] || (B[17] = e.createElementVNode(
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
          e.createElementVNode("nav", cm, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(K.value, (D) => (e.openBlock(), e.createElementBlock("button", {
                key: D.key,
                type: "button",
                role: "tab",
                class: e.normalizeClass({ on: S.value === D.key }),
                "aria-selected": S.value === D.key,
                "data-test": `mm-dtab-${D.key}`,
                onClick: (de) => De(D.key)
              }, [
                e.createTextVNode(
                  e.toDisplayString(D.title),
                  1
                  /* TEXT */
                ),
                D.extra ? (e.openBlock(), e.createElementBlock(
                  "span",
                  mm,
                  e.toDisplayString(D.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, dm))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", um, [
            e.createElementVNode("div", pm, [
              e.createCommentVNode(" 纪要内容 "),
              S.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  w.value.status === "pending_upload" || w.value.status === "processing" || w.value.status === "failed" ? (e.openBlock(), e.createBlock(Xo, {
                    key: 0,
                    detail: a.value,
                    live: f.value,
                    now: L.value,
                    "wait-from": j.value,
                    onChanged: se,
                    onLog: B[2] || (B[2] = (D) => S.value = "files"),
                    onWait: B[3] || (B[3] = (D) => j.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  e.createCommentVNode(" 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） "),
                  w.value.segments.length || !["pending_upload", "processing", "failed"].includes(w.value.status) ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createVNode(wr, {
                        detail: a.value,
                        wide: "",
                        onChanged: se
                      }, null, 8, ["detail"]),
                      e.createVNode(nl, {
                        view: "topics",
                        detail: a.value,
                        onChanged: se
                      }, null, 8, ["detail"])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                64
                /* STABLE_FRAGMENT */
              )) : S.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createCommentVNode(" 发言确认 "),
                  e.createCommentVNode(" 发言确认 = 确认进度 + 发言（我的 / 全部、对照转写原文、按发言导出录音）——2026-12-02 合并了原「转写原文」页签 "),
                  e.createElementVNode("div", vm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(m.$t("确认进度")),
                      1
                      /* TEXT */
                    ),
                    re.value ? (e.openBlock(), e.createElementBlock(
                      "span",
                      km,
                      e.toDisplayString(re.value),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  w.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", ym, [
                    e.createElementVNode("table", fm, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(m.$t("发言人")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(m.$t("部门")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            $m,
                            e.toDisplayString(m.$t("发言段数")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(m.$t("状态")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(m.$t("确认时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(m.$t("催办")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(w.value.confirmations, (D) => (e.openBlock(), e.createElementBlock("tr", {
                            key: D.personId,
                            "data-test": `mm-confirm-${D.personId}`
                          }, [
                            e.createElementVNode("td", null, [
                              e.createElementVNode("span", Vm, [
                                e.createElementVNode(
                                  "span",
                                  {
                                    class: "mm-av sm",
                                    style: e.normalizeStyle({ background: e.unref(fe)(W(D.personId)).color })
                                  },
                                  e.toDisplayString(e.unref(fe)(W(D.personId)).text),
                                  5
                                  /* TEXT, STYLE */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(W(D.personId)),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              a.value.names[D.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Em,
                                e.toDisplayString(m.$t("已离职")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(a.value.names[D.personId]?.deptName || "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              bm,
                              e.toDisplayString(k(D.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              D.status === "confirmed" && D.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: m.$t("{name} 于 {t} 操作", { name: W(D.proxy.by), t: e.unref(Pe)(D.proxy.at) })
                              }, e.toDisplayString(D.proxy.mode === "skip" ? m.$t("已跳过（离职）") : m.$t("主持人代确认")), 9, hm)) : D.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                _m,
                                e.toDisplayString(m.$t("已确认")),
                                1
                                /* TEXT */
                              )) : D.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: D.returnNote || ""
                              }, e.toDisplayString(m.$t("被退回")), 9, Bm)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                Sm,
                                e.toDisplayString(m.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              D.returnedAt && D.returnNote && D.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                wm,
                                e.toDisplayString(D.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              D.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Dm,
                                e.toDisplayString(D.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              R(D) ? (e.openBlock(), e.createElementBlock("span", Cm, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!s.value,
                                  "data-test": `mm-proxy-confirm-${D.personId}`,
                                  onClick: (de) => Se(D.personId, "confirm")
                                }, e.toDisplayString(m.$t("代为确认")), 9, Tm),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!s.value,
                                  "data-test": `mm-proxy-skip-${D.personId}`,
                                  onClick: (de) => Se(D.personId, "skip")
                                }, e.toDisplayString(m.$t("跳过")), 9, Im)
                              ])) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(D.confirmedAt ? e.unref(Pe)(D.confirmedAt) : "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(D.remindedAt ? m.$t("已催办 {t}", { t: e.unref(Pe)(D.remindedAt) }) : "-"),
                              1
                              /* TEXT */
                            )
                          ], 8, Nm))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    gm,
                    e.toDisplayString(m.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  w.value.confirmations.length ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Mm,
                    e.toDisplayString(m.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: z.value })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("div", Am, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(m.$t("发言")),
                      1
                      /* TEXT */
                    )
                  ]),
                  w.value.segments.length ? (e.openBlock(), e.createBlock(nl, {
                    key: 4,
                    view: "speeches",
                    detail: a.value,
                    anchor: p.value,
                    "anchor-seq": v.value,
                    onChanged: se
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    zm,
                    e.toDisplayString(m.$t("还没有转写内容")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : S.value === "files" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 2 },
                [
                  e.createCommentVNode(" 文件与处理记录 "),
                  e.createElementVNode("div", jm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(m.$t("上传的文件")),
                      1
                      /* TEXT */
                    ),
                    B[18] || (B[18] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    a.value.my.isHost && a.value.projectStatus === "active" && (w.value.status === "pending_upload" || w.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!s.value,
                      onClick: B[4] || (B[4] = (D) => Ne("pick"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(s.value === "pick" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(m.$t("上传文件")),
                        1
                        /* TEXT */
                      )
                    ], 8, Lm)) : e.createCommentVNode("v-if", !0),
                    H.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!s.value,
                      "data-test": "mm-files-export-audio",
                      onClick: B[5] || (B[5] = (D) => he())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(s.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(m.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, Fm)) : e.createCommentVNode("v-if", !0),
                    Y.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!s.value,
                      "data-test": "mm-reprocess",
                      title: m.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: B[6] || (B[6] = (D) => Ne("reprocess"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(s.value === "reprocess" ? "ri-loader-4-line spin" : "ri-refresh-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(m.$t("用当前模型重新转写")),
                        1
                        /* TEXT */
                      )
                    ], 8, Pm)) : e.createCommentVNode("v-if", !0)
                  ]),
                  w.value.files.length ? (e.openBlock(), e.createElementBlock("div", Om, [
                    e.createElementVNode("table", Rm, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(m.$t("文件")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(m.$t("类型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            qm,
                            e.toDisplayString(m.$t("大小")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(m.$t("上传时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(m.$t("操作")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(w.value.files, (D) => (e.openBlock(), e.createElementBlock("tr", {
                            key: D.id
                          }, [
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(D.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Wt)[D.kind] || D.kind),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Hm,
                              e.toDisplayString(e.unref(Hl)(D.size)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Pe)(D.uploadedAt)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              D.path ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "ss-link",
                                disabled: !!s.value,
                                "data-test": `mm-file-export-${D.id}`,
                                onClick: (de) => he(D.id)
                              }, e.toDisplayString(m.$t("导出")), 9, Km)) : (e.openBlock(), e.createElementBlock("span", Wm, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Um,
                    e.toDisplayString(m.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", Gm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(m.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    w.value.process ? (e.openBlock(), e.createElementBlock("span", Ym, [
                      e.createTextVNode(
                        e.toDisplayString(m.$t("{stage} · {p}%", { stage: e.unref(lt)[w.value.process.stage], p: Math.round(w.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      w.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(m.$t("完成于 {t}", { t: e.unref(Pe)(w.value.process.finishedAt) })),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0),
                    B[19] || (B[19] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    a.value.my.isHost && a.value.projectStatus === "active" && w.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm primary",
                      disabled: !!s.value,
                      "data-test": "mm-files-retry",
                      onClick: B[7] || (B[7] = (D) => Ne("retry"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(s.value === "retry" ? "ri-loader-4-line spin" : "ri-restart-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(m.$t("重试")),
                        1
                        /* TEXT */
                      )
                    ], 8, Jm)) : e.createCommentVNode("v-if", !0)
                  ]),
                  w.value.process?.error ? (e.openBlock(), e.createElementBlock("p", Qm, [
                    B[20] || (B[20] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(w.value.process.error),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  w.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", Zm, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(w.value.process.log, (D, de) => (e.openBlock(), e.createElementBlock("li", { key: de }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Pe)(D.at)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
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
                    Xm,
                    e.toDisplayString(m.$t("还没有处理记录")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : S.value === "plan" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                [
                  e.createCommentVNode(" 执行方案 "),
                  e.createVNode(Id, {
                    detail: a.value,
                    onChanged: se
                  }, null, 8, ["detail"])
                ],
                2112
                /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
              )) : S.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 4 },
                [
                  e.createCommentVNode(" 关联任务 "),
                  a.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", eu, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(a.value.tasks, (D) => (e.openBlock(), e.createElementBlock("li", {
                        key: D.id,
                        onClick: (de) => e.unref(Be)({ kind: "task", id: D.id })
                      }, [
                        e.createElementVNode("div", lu, [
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
                            e.toDisplayString(D.deptName) + " · " + e.toDisplayString(D.assigneeName) + " · " + e.toDisplayString(m.$t("截止 {d}", { d: D.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", nu, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: D.overdue }),
                              style: e.normalizeStyle({ width: `${Math.max(0, Math.min(100, D.percent || 0))}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "small",
                          au,
                          e.toDisplayString(Math.round(D.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        D.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          ou,
                          e.toDisplayString(m.$t("逾期 {n} 天", { n: D.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", x(D)])
                          },
                          e.toDisplayString(e.unref(dl)(D.objection) || e.unref(at)[D.status]),
                          3
                          /* TEXT, CLASS */
                        ),
                        B[21] || (B[21] = e.createElementVNode(
                          "i",
                          {
                            class: "ri-arrow-right-s-line",
                            "aria-hidden": "true"
                          },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, tu))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    xm,
                    e.toDisplayString(m.$t("这场会议还没有派发任务")),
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
}), ru = /* @__PURE__ */ ue(su, [["__scopeId", "data-v-9a9ee5f7"]]), iu = ["aria-label"], cu = { class: "mm-cd" }, du = { class: "mm-cd__head" }, mu = ["title"], uu = { class: "mm-cd__body" }, pu = {
  key: 0,
  class: "ss-note danger"
}, vu = {
  key: 1,
  class: "ss-note warn"
}, ku = { class: "ss-field" }, gu = { value: "" }, yu = ["value"], fu = { class: "ss-field" }, $u = ["placeholder"], Nu = { class: "mm-cd__row" }, Vu = { class: "ss-field" }, Eu = { class: "ss-field" }, bu = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, hu = ["aria-checked", "data-test", "onClick"], _u = { class: "ss-field" }, Bu = { class: "ss-muted" }, Su = { class: "ss-field" }, wu = { class: "ss-muted" }, Du = {
  key: 0,
  class: "mm-cd__chips"
}, Cu = ["title", "onClick"], Tu = { class: "mm-cd__picker" }, Iu = { class: "mm-cd__search" }, Mu = ["placeholder"], Au = { class: "mm-cd__groups" }, zu = { class: "mm-cd__ghead" }, ju = ["onClick"], Lu = ["data-test"], Fu = ["checked", "disabled", "onChange"], Pu = {
  key: 0,
  class: "mm-cd__none"
}, Uu = { class: "ss-muted" }, Ou = {
  key: 2,
  class: "ss-note danger"
}, Ru = { class: "mm-cd__foot" }, qu = { class: "ss-muted" }, Hu = ["disabled"], Ku = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = ["offline", "tencent", "zoom"], o = $e.useNotificationStore(), c = e.ref([]), a = e.ref({ depts: [], people: [] }), d = e.ref(!1), s = e.ref(""), N = e.ref(""), y = e.ref(!1), g = e.ref(""), b = e.ref(/* @__PURE__ */ new Set());
    function S() {
      const h = /* @__PURE__ */ new Date();
      return h.setMinutes(0, 0, 0), h.setHours(h.getHours() + 1), h.getTime();
    }
    const p = e.reactive({
      projectId: n.projectId || "",
      title: "",
      time: Rl(S()),
      source: "offline",
      hostId: ve.value?.me?.person?.id || ""
    }), v = e.computed(() => pl(a.value, g.value)), f = e.computed(() => {
      const h = new Set(b.value);
      return p.hostId && h.add(p.hostId), a.value.people.filter(($) => h.has($.id));
    }), L = e.computed(() => f.value.length);
    function j(h) {
      if (h === p.hostId) return;
      const $ = new Set(b.value);
      $.has(h) ? $.delete(h) : $.add(h), b.value = $;
    }
    function w(h) {
      const $ = new Set(b.value), V = h.every((E) => $.has(E.id));
      for (const E of h)
        E.id !== p.hostId && (V ? $.delete(E.id) : $.add(E.id));
      b.value = $;
    }
    function T() {
      y.value || i("close");
    }
    function z(h) {
      h.key === "Escape" && T();
    }
    async function q() {
      if (y.value) return;
      N.value = "";
      const h = ql(p.time);
      if (!p.projectId) {
        N.value = t.t("请选择所属项目");
        return;
      }
      if (!p.title.trim()) {
        N.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(h)) {
        N.value = t.t("请填写会议时间");
        return;
      }
      if (!p.hostId) {
        N.value = t.t("请选择主持人");
        return;
      }
      const $ = [.../* @__PURE__ */ new Set([p.hostId, ...b.value])];
      if ($.length < 2) {
        N.value = t.t("请至少再选一位参会人");
        return;
      }
      y.value = !0;
      try {
        const V = await le("meeting.create", {
          projectId: p.projectId,
          title: p.title.trim(),
          time: h,
          source: p.source,
          hostId: p.hostId,
          attendeeIds: $
        });
        o.success(t.t("会议已创建，下一步上传会议文件")), i("created", V.id);
      } catch (V) {
        N.value = oe.errorMessage(V);
      } finally {
        y.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", z);
      try {
        const [h, $] = await Promise.all([
          le("project.list", { status: "active" }),
          Ye()
        ]);
        c.value = (Array.isArray(h) ? h : []).filter((V) => !V.status || V.status === "active"), a.value = $, !p.projectId && c.value.length === 1 && (p.projectId = c.value[0].id);
      } catch (h) {
        s.value = oe.errorMessage(h);
      } finally {
        d.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", z)), (h, $) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": h.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(T, ["self"])
      }, [
        e.createElementVNode("section", cu, [
          e.createElementVNode("header", du, [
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
              onClick: T
            }, [...$[5] || ($[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, mu)
          ]),
          e.createElementVNode("div", uu, [
            s.value ? (e.openBlock(), e.createElementBlock("p", pu, [
              $[6] || ($[6] = e.createElementVNode(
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
            ])) : d.value && !c.value.length ? (e.openBlock(), e.createElementBlock("p", vu, [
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
            e.createElementVNode("label", ku, [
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
                  "onUpdate:modelValue": $[0] || ($[0] = (V) => p.projectId = V),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    gu,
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
                    }, e.toDisplayString(V.name), 9, yu))),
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
            e.createElementVNode("label", fu, [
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
                "onUpdate:modelValue": $[1] || ($[1] = (V) => p.title = V),
                type: "text",
                maxlength: "80",
                placeholder: h.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, $u), [
                [e.vModelText, p.title]
              ])
            ]),
            e.createElementVNode("div", Nu, [
              e.createElementVNode("label", Vu, [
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
                    "onUpdate:modelValue": $[2] || ($[2] = (V) => p.time = V),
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
              e.createElementVNode("div", Eu, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(h.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", bu, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u, (V) => e.createElementVNode("button", {
                      key: V,
                      type: "button",
                      role: "radio",
                      "aria-checked": p.source === V,
                      class: e.normalizeClass({ on: p.source === V }),
                      "data-test": `mm-create-source-${V}`,
                      onClick: (E) => p.source = V
                    }, e.toDisplayString(e.unref(At)[V]), 11, hu)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", _u, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(h.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  Bu,
                  e.toDisplayString(h.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(ut, {
                modelValue: p.hostId,
                "onUpdate:modelValue": $[3] || ($[3] = (V) => p.hostId = V),
                people: a.value,
                "aria-label": h.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", Su, [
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
                  wu,
                  e.toDisplayString(h.$t("已选 {n} 人（主持人自动参会）", { n: L.value })),
                  1
                  /* TEXT */
                )
              ]),
              f.value.length ? (e.openBlock(), e.createElementBlock("div", Du, [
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
                      title: h.$t("移除"),
                      onClick: (E) => j(V.id)
                    }, [...$[12] || ($[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, Cu)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Tu, [
                e.createElementVNode("label", Iu, [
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
                    "onUpdate:modelValue": $[4] || ($[4] = (V) => g.value = V),
                    type: "search",
                    placeholder: h.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Mu), [
                    [e.vModelText, g.value]
                  ])
                ]),
                e.createElementVNode("div", Au, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v.value, (V) => (e.openBlock(), e.createElementBlock("div", {
                      key: V.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", zu, [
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
                        }, e.toDisplayString(V.people.every((E) => b.value.has(E.id)) ? h.$t("取消全选") : h.$t("全选")), 9, ju)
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
                            checked: b.value.has(E.id) || E.id === p.hostId,
                            disabled: E.id === p.hostId,
                            onChange: (A) => j(E.id)
                          }, null, 40, Fu),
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
                        ], 8, Lu))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  d.value && !v.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Pu,
                    e.toDisplayString(g.value.trim() ? h.$t("没有找到这个人") : h.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Uu, [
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
            N.value ? (e.openBlock(), e.createElementBlock("p", Ou, [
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
          e.createElementVNode("footer", Ru, [
            e.createElementVNode(
              "span",
              qu,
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
                onClick: T
              },
              e.toDisplayString(h.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: y.value,
              "data-test": "mm-create-submit",
              onClick: q
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(y.value ? "ri-loader-4-line spin" : "ri-add-line")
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
            ], 8, Hu)
          ])
        ])
      ], 8, iu)
    ]));
  }
}), Wu = /* @__PURE__ */ ue(Ku, [["__scopeId", "data-v-020d76f8"]]), Gu = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, Yu = { class: "mm-meetings__head" }, Ju = { class: "mm-search" }, Qu = ["placeholder"], Xu = {
  key: 0,
  class: "ss-note danger"
}, Zu = {
  class: "mm-mlist",
  "data-test": "mm-meeting-list-pane"
}, xu = { class: "mm-chips" }, ep = ["data-test", "onClick"], tp = {
  key: 0,
  class: "mm-mlist__state"
}, lp = {
  key: 1,
  class: "mm-mlist__empty"
}, np = {
  key: 0,
  class: "mm-mlist__group"
}, ap = ["data-test", "onClick", "onKeydown"], op = { class: "mm-mcard__title" }, sp = { class: "mm-mcard__name" }, rp = ["title"], ip = ["disabled", "title", "aria-label", "data-test", "onClick"], cp = { class: "mm-mcard__meta" }, dp = {
  key: 1,
  class: "mm-placeholder"
}, mp = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(l, { expose: r, emit: n }) {
    const i = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], u = n, o = $e.useNotificationStore(), c = e.ref("all"), a = e.ref(""), d = e.ref(!1), s = e.ref(""), N = e.ref(""), y = e.ref(!1), g = e.ref(Mt.value), b = e.ref(null), S = e.ref(null), p = e.reactive({ all: [], todo: [], processing: [], final: [] }), v = e.ref(null), { paneStyle: f } = vl(v), L = e.computed(() => ({ all: p.all.length, todo: p.todo.length, processing: p.processing.length, final: p.final.length })), j = e.computed(() => p[c.value]), w = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: j.value.filter((Y) => Y.needsMe) },
      { key: "other", title: t.t("其他"), items: j.value.filter((Y) => !Y.needsMe) }
    ]);
    let T = 0, z = "";
    async function q() {
      const Y = ++T;
      d.value = !0;
      try {
        const W = a.value.trim(), M = await Promise.all(i.map((J) => le("meeting.list", { filter: J.key, ...W ? { q: W } : {} })));
        if (Y !== T) return;
        i.forEach((J, ne) => {
          p[J.key] = Array.isArray(M[ne]) ? M[ne] : [];
        }), N.value = "";
        const _ = !p.all.some((J) => J.id === g.value) && !W && g.value !== z;
        if (!g.value || _) {
          const J = p.all.find((ne) => ne.needsMe) || p.all[0];
          J ? $(J.id) : g.value = "";
        }
      } catch (W) {
        Y === T && (N.value = oe.errorMessage(W));
      } finally {
        Y === T && (d.value = !1);
      }
    }
    async function h() {
      await Promise.all([q(), S.value?.refresh?.()]);
    }
    function $(Y) {
      Y !== g.value && (b.value = null), g.value = Y, Mt.value = Y;
    }
    e.watch(g, (Y) => {
      Y || u("role", "");
    });
    function V(Y) {
      y.value = !1, c.value = "all", a.value = "", $(Y), q();
    }
    async function E(Y) {
      if (s.value) return;
      const W = Y.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: Y.title, n: Y.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: Y.title });
      if (await Oe(W, { danger: !0, okText: t.t("删除") })) {
        s.value = Y.id;
        try {
          await le("meeting.delete", { id: Y.id }), g.value === Y.id && (g.value = "", Mt.value = ""), z === Y.id && (z = ""), o.success(t.t("已删除会议")), await Promise.all([q(), _e().catch(() => {
          })]);
        } catch (M) {
          const _ = oe.errorMessage(M);
          N.value = _, o.error(_);
        } finally {
          s.value = "";
        }
      }
    }
    function A() {
      const Y = Fe.value;
      Y.tab !== "meetings" || !Y.link || Y.link.kind !== "meeting" && Y.link.kind !== "meeting_plan" || (p.all.some((W) => W.id === Y.link.id) || (c.value = "all", a.value = ""), z = Y.link.id, $(Y.link.id), b.value = { tab: Y.link.kind === "meeting_plan" ? "plan" : void 0, anchor: Y.link.anchor, seq: Y.seq });
    }
    e.watch(() => Fe.value.seq, A);
    let H = null;
    return e.watch(a, () => {
      H && clearTimeout(H), H = setTimeout(() => {
        H = null, q();
      }, 250);
    }), e.onMounted(() => {
      A(), Kt.value && (Kt.value = !1, y.value = !0), q();
    }), e.onBeforeUnmount(() => {
      H && clearTimeout(H);
    }), r({ refresh: h }), (Y, W) => (e.openBlock(), e.createElementBlock("div", Gu, [
      e.createElementVNode("header", Yu, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(Y.$t("会议")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(Y.$t("上传会议文件后自动转写、识别发言人、整理纪要")),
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
        e.createElementVNode("label", Ju, [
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
            "onUpdate:modelValue": W[0] || (W[0] = (M) => a.value = M),
            type: "search",
            placeholder: Y.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, Qu), [
            [e.vModelText, a.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: W[1] || (W[1] = (M) => y.value = !0)
        }, [
          W[6] || (W[6] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(Y.$t("创建会议")),
            1
            /* TEXT */
          )
        ])
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", Xu, [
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
          e.toDisplayString(Y.$t("重试")),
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
          style: e.normalizeStyle(e.unref(f))
        },
        [
          e.createElementVNode("aside", Zu, [
            e.createElementVNode("div", xu, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (M) => e.createElementVNode("button", {
                  key: M.key,
                  type: "button",
                  class: e.normalizeClass(["mm-chip", { on: c.value === M.key }]),
                  "data-test": `mm-meeting-filter-${M.key}`,
                  onClick: (_) => c.value = M.key
                }, [
                  e.createTextVNode(
                    e.toDisplayString(M.title) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(L.value[M.key]),
                    1
                    /* TEXT */
                  )
                ], 10, ep)),
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            d.value && !p.all.length ? (e.openBlock(), e.createElementBlock("p", tp, [
              W[9] || (W[9] = e.createElementVNode(
                "i",
                { class: "ri-loader-4-line spin" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(Y.$t("正在加载会议…")),
                1
                /* TEXT */
              )
            ])) : j.value.length ? (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 2 },
              e.renderList(w.value, (M) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: M.key
                },
                [
                  M.items.length ? (e.openBlock(), e.createElementBlock("div", np, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(M.title),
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
                    e.renderList(M.items, (_) => (e.openBlock(), e.createElementBlock("div", {
                      key: _.id,
                      role: "button",
                      tabindex: "0",
                      class: e.normalizeClass(["mm-mcard", { on: _.id === g.value }]),
                      "data-test": `mm-meeting-${_.id}`,
                      onClick: (J) => $(_.id),
                      onKeydown: [
                        e.withKeys(e.withModifiers((J) => $(_.id), ["self"]), ["enter"]),
                        e.withKeys(e.withModifiers((J) => $(_.id), ["self", "prevent"]), ["space"])
                      ]
                    }, [
                      e.createElementVNode("span", op, [
                        e.createElementVNode(
                          "span",
                          sp,
                          e.toDisplayString(_.title),
                          1
                          /* TEXT */
                        ),
                        _.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "mm-mcard__dot",
                          title: Y.$t("需要我处理")
                        }, null, 8, rp)) : e.createCommentVNode("v-if", !0),
                        _.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-mcard__del",
                          disabled: s.value === _.id,
                          title: Y.$t("删除会议"),
                          "aria-label": Y.$t("删除会议"),
                          "data-test": `mm-meeting-delete-${_.id}`,
                          onClick: e.withModifiers((J) => E(_), ["stop"])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(s.value === _.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, ip)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("span", cp, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(_.projectName) + " · " + e.toDisplayString(e.unref($t)(_.time)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["mm-tag", e.unref(bt)[_.status]])
                          },
                          e.toDisplayString(_.confirmText || e.unref(Ct)[_.status]),
                          3
                          /* TEXT, CLASS */
                        )
                      ])
                    ], 42, ap))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              ))),
              128
              /* KEYED_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock("div", lp, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(a.value.trim() ? Y.$t("没有找到匹配的会议") : c.value === "all" ? Y.$t("还没有参加过会议") : Y.$t("这个筛选下没有会议")),
                1
                /* TEXT */
              ),
              c.value === "all" && !a.value.trim() ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: W[2] || (W[2] = (M) => y.value = !0)
                },
                e.toDisplayString(Y.$t("新建会议")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]))
          ]),
          g.value ? (e.openBlock(), e.createBlock(ru, {
            key: g.value,
            ref_key: "detailRef",
            ref: S,
            class: "mm-meetings__detail",
            "meeting-id": g.value,
            focus: b.value,
            onChanged: q,
            onRole: W[3] || (W[3] = (M) => u("role", M))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", dp, [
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
              e.toDisplayString(p.all.length ? Y.$t("选择左侧的会议查看详情") : Y.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
              1
              /* TEXT */
            )
          ]))
        ],
        4
        /* STYLE */
      ),
      y.value ? (e.openBlock(), e.createBlock(Wu, {
        key: 1,
        onClose: W[4] || (W[4] = (M) => y.value = !1),
        onCreated: V
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), up = /* @__PURE__ */ ue(mp, [["__scopeId", "data-v-b1d5d294"]]), pp = ["title"], vp = { class: "mm-pc__name" }, kp = { class: "mm-pc__dept" }, gp = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(l) {
    const r = l, n = e.computed(() => fe(r.name));
    return (i, u) => (e.openBlock(), e.createElementBlock("span", {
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
        vp,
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
            kp,
            e.toDisplayString(l.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, pp));
  }
}), ot = /* @__PURE__ */ ue(gp, [["__scopeId", "data-v-4f4c03f2"]]), yp = {
  class: "mm-tt__head",
  "data-test": "mm-tt-head"
}, fp = { key: 0 }, $p = {
  key: 0,
  class: "mm-tt__empty"
}, Np = { class: "mm-tt__title" }, Vp = { key: 0 }, Ep = { class: "mm-tt__prog" }, bp = {
  key: 0,
  class: "mm-tt__ops"
}, hp = ["data-test", "onClick"], _p = /* @__PURE__ */ e.defineComponent({
  __name: "TaskTable",
  props: {
    tasks: {},
    selectedId: { default: "" },
    showProject: { type: Boolean, default: !1 },
    emptyText: { default: "" },
    actions: { type: Boolean, default: !1 }
  },
  emits: ["select", "view"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.computed(() => zr(n.tasks));
    return (o, c) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        class: e.normalizeClass(["mm-tt", { ops: l.actions }])
      },
      [
        e.createCommentVNode(" 表头：各列可由调用方放筛选（任务页：任务名称 / 部门负责人 / 截止 / 状态） "),
        e.createElementVNode("div", yp, [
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
            fp,
            e.toDisplayString(o.$t("操作")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        u.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "p",
          $p,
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
            onClick: (d) => i("select", a)
          }, {
            default: e.withCtx(() => [
              e.createElementVNode("span", Np, [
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
                e.createVNode(ot, {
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
                    e.toDisplayString(e.unref(Pt)(a.due)) + " ",
                    1
                    /* TEXT */
                  ),
                  a.overdue && a.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Vp,
                    e.toDisplayString(o.$t("逾期 {n} 天", { n: a.overdueDays })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              ),
              e.createElementVNode("span", Ep, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: a.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(qe)(a.percent)}%` })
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
                  e.toDisplayString(e.unref(qe)(a.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("span", null, [
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["mm-tag", e.unref(kl)(a)])
                  },
                  e.toDisplayString(e.unref(_t)(a)),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              l.actions ? (e.openBlock(), e.createElementBlock("span", bp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  "data-test": `mm-task-view-${a.id}`,
                  onClick: e.withModifiers((d) => i("view", a), ["stop"])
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
                ], 8, hp)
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
}), Bp = /* @__PURE__ */ ue(_p, [["__scopeId", "data-v-6cb6c005"]]), Sp = ["disabled", "aria-expanded", "aria-label", "title", "data-test"], wp = { class: "mm-fm__k" }, Dp = { class: "mm-fm__v" }, Cp = { class: "mm-fm__k" }, Tp = ["data-test"], Ip = ["aria-label", "dir", "data-test"], Mp = {
  key: 0,
  class: "mm-fm-pop__search"
}, Ap = ["placeholder", "aria-label", "data-test"], zp = ["aria-label"], jp = { key: 0 }, Lp = ["aria-selected", "data-test"], Fp = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Pp = ["aria-selected", "title", "data-test", "onClick"], Up = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Op = {
  key: 1,
  class: "mm-fm-pop__none"
}, Rp = 8, gt = 6, Xe = 8, qp = /* @__PURE__ */ e.defineComponent({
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
  setup(l, { expose: r, emit: n }) {
    const i = l, u = n, o = e.ref(!1), c = e.ref(""), a = e.ref(null), d = e.ref(null), s = e.ref(null), N = e.ref("ltr"), y = e.computed(() => i.options ? i.options.find((E) => E.id === i.modelValue) : void 0), g = e.computed(() => i.active !== void 0 ? i.active : !!i.modelValue), b = e.computed(() => i.options ? i.modelValue ? y.value?.label ?? i.modelValue : i.allText || t.t("全部") : i.value || i.allText || t.t("全部")), S = e.computed(() => g.value ? t.t("{label}：{value}", { label: i.label, value: b.value }) : i.label), p = e.computed(() => {
      const E = i.options ?? [], A = c.value.trim();
      return A ? E.filter((H) => gl(H.label, A)) : E;
    }), v = e.computed(() => s.value ? { top: `${s.value.top}px`, left: `${s.value.left}px`, maxHeight: `${s.value.maxH}px` } : { visibility: "hidden", top: "0px", left: "0px" });
    function f() {
      const E = a.value, A = d.value;
      if (!E || !A) return;
      const H = E.getBoundingClientRect(), Y = window.innerWidth, W = window.innerHeight, M = A.offsetWidth, _ = A.scrollHeight;
      let ne = N.value === "rtl" ? H.right - M : H.left;
      ne = Math.min(Math.max(Xe, ne), Math.max(Xe, Y - M - Xe));
      const re = W - H.bottom - gt - Xe, R = H.top - gt - Xe, P = _ > re && R > re, C = Math.max(120, P ? R : re), ae = P ? Math.max(Xe, H.top - gt - Math.min(_, C)) : H.bottom + gt;
      s.value = { top: Math.round(ae), left: Math.round(ne), maxH: Math.floor(C) };
    }
    function L() {
      const E = d.value;
      if (!E) return;
      E.querySelector('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: !0 });
    }
    async function j() {
      o.value || i.disabled || (N.value = a.value?.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(a.value ?? document.body).direction === "rtl" ? "rtl" : "ltr", c.value = "", s.value = null, o.value = !0, u("open"), await e.nextTick(), f(), await e.nextTick(), L(), document.addEventListener("mousedown", z, !0), document.addEventListener("keydown", q, !0), window.addEventListener("resize", f), window.addEventListener("scroll", h, !0));
    }
    function w(E = !0) {
      o.value && (o.value = !1, s.value = null, document.removeEventListener("mousedown", z, !0), document.removeEventListener("keydown", q, !0), window.removeEventListener("resize", f), window.removeEventListener("scroll", h, !0), u("close"), E && a.value?.focus({ preventScroll: !0 }));
    }
    function T() {
      o.value ? w() : j();
    }
    function z(E) {
      const A = E.target;
      A && (d.value?.contains(A) || a.value?.contains(A)) || w(!1);
    }
    function q(E) {
      E.key !== "Escape" || !o.value || (E.preventDefault(), E.stopPropagation(), w());
    }
    function h(E) {
      const A = E.target;
      A && d.value?.contains(A) || f();
    }
    function $(E) {
      u("update:modelValue", E), w();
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
      const Y = A.indexOf(document.activeElement), W = E.key === "Home" ? 0 : E.key === "End" ? A.length - 1 : E.key === "ArrowDown" ? Y < 0 ? 0 : Math.min(A.length - 1, Y + 1) : Y <= 0 ? 0 : Y - 1;
      A[W]?.focus();
    }
    return e.watch([p, () => i.value], () => {
      o.value && e.nextTick(f);
    }), e.watch(() => i.disabled, (E) => {
      E && w(!1);
    }), e.onBeforeUnmount(() => w(!1)), r({ close: w, show: j }), (E, A) => (e.openBlock(), e.createElementBlock(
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
          "aria-label": S.value,
          title: l.hint ? g.value ? `${l.hint}
${S.value}` : l.hint : S.value,
          "data-test": l.dataTest,
          onClick: T
        }, [
          l.variant === "chip" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode(
                "span",
                wp,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Dp,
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
                Cp,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              g.value ? (e.openBlock(), e.createElementBlock("span", {
                key: 0,
                class: "mm-fm__badge",
                "data-test": `${l.dataTest}-value`
              }, e.toDisplayString(b.value), 9, Tp)) : e.createCommentVNode("v-if", !0),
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
        ], 8, Sp),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            ref_key: "popEl",
            ref: d,
            class: "mm-fm-pop",
            role: "dialog",
            "aria-label": l.label,
            style: e.normalizeStyle(v.value),
            dir: N.value,
            "data-test": `${l.dataTest}-pop`,
            onKeydown: V
          }, [
            l.options ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                l.options.length > Rp ? (e.openBlock(), e.createElementBlock("label", Mp, [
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
                    "onUpdate:modelValue": A[0] || (A[0] = (H) => c.value = H),
                    type: "search",
                    placeholder: E.$t("搜索"),
                    "aria-label": E.$t("搜索"),
                    "data-test": `${l.dataTest}-search`
                  }, null, 8, Ap), [
                    [e.vModelText, c.value]
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  class: "mm-fm-pop__list",
                  role: "listbox",
                  "aria-label": l.label
                }, [
                  c.value.trim() ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("li", jp, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "option",
                      class: e.normalizeClass(["mm-fm-pop__opt", { on: !l.modelValue }]),
                      "aria-selected": !l.modelValue,
                      "data-test": `${l.dataTest}-opt-all`,
                      onClick: A[1] || (A[1] = (H) => $(""))
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.allText || E.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      l.modelValue ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", Fp))
                    ], 10, Lp)
                  ])),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p.value, (H) => (e.openBlock(), e.createElementBlock("li", {
                      key: H.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        class: e.normalizeClass(["mm-fm-pop__opt", { on: l.modelValue === H.id }]),
                        "aria-selected": l.modelValue === H.id,
                        title: H.label,
                        "data-test": `${l.dataTest}-opt-${H.id}`,
                        onClick: (Y) => $(H.id)
                      }, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(H.label),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(H.count),
                          1
                          /* TEXT */
                        ),
                        l.modelValue === H.id ? (e.openBlock(), e.createElementBlock("i", Up)) : e.createCommentVNode("v-if", !0)
                      ], 10, Pp)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, zp),
                c.value.trim() && !p.value.length ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Op,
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
          ], 44, Ip)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), We = /* @__PURE__ */ ue(qp, [["__scopeId", "data-v-76f85d7e"]]), Hp = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, Kp = {
  key: 0,
  class: "ss-note danger"
}, Wp = { class: "mm-ob__title" }, Gp = { class: "ss-chip" }, Yp = { class: "mm-ob__sides" }, Jp = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, Qp = {
  key: 0,
  class: "strong"
}, Xp = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, Zp = {
  key: 0,
  class: "strong"
}, xp = {
  key: 1,
  class: "muted"
}, ev = { key: 2 }, tv = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, lv = { class: "sub" }, nv = { class: "mm-ob__btns" }, av = ["disabled"], ov = ["disabled"], sv = ["disabled"], rv = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, iv = { class: "sub" }, cv = { class: "mm-ob__btns" }, dv = ["disabled"], mv = ["disabled"], uv = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, pv = { class: "sub" }, vv = { class: "mm-ob__btns" }, kv = ["disabled"], gv = ["disabled"], yv = ["disabled"], fv = {
  key: 3,
  class: "ss-note info"
}, $v = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, Nv = { class: "ss-muted" }, Vv = { class: "ss-field" }, Ev = { class: "ss-field" }, bv = { class: "ss-field" }, hv = { class: "ss-field" }, _v = ["placeholder"], Bv = { class: "ss-actions" }, Sv = ["disabled"], wv = {
  key: 2,
  class: "ss-empty"
}, Dv = {
  key: 3,
  class: "mm-ob__hist"
}, Cv = { class: "ss-chip" }, Tv = { class: "mm-ob__log" }, Iv = {
  key: 0,
  class: "ss-muted"
}, Mv = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, Av = /* @__PURE__ */ e.defineComponent({
  __name: "ObjectionPanel",
  props: {
    task: {},
    can: {},
    names: {}
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, o = Ae.useDialog(), c = $e.useNotificationStore(), a = e.ref(!1), d = e.ref(""), s = e.ref(""), N = e.ref(""), y = e.reactive({ title: "", standard: "", due: "" }), g = e.computed(() => Qe(n.task) ? n.task.objection : null), b = e.computed(() => Lt(n.names, g.value?.raisedBy, n.task.assigneeName)), S = e.computed(() => {
      const h = g.value?.review;
      return h ? h.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), p = e.computed(() => !!(n.can.review || n.can.reply || n.can.escalate || n.can.arbitrate)), v = e.computed(() => {
      const h = g.value?.stage;
      return h === "review" ? t.t("等待任务负责人 {name} 复核", { name: n.task.ownerName }) : h === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: b.value }) : h === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), f = e.computed(() => [...n.task.objectionHistory ?? []].sort((h, $) => ($.resolvedAt || $.raisedAt) - (h.resolvedAt || h.raisedAt))), L = e.computed(() => Ur(n.task.events));
    e.watch(() => [n.task.id, g.value?.stage], () => {
      s.value = "", d.value = "";
    });
    function j(h) {
      Object.assign(y, qr(n.task)), N.value = "", s.value = h;
    }
    async function w(h, $, V) {
      a.value = !0, d.value = "";
      try {
        return await le(h, $), c.success(V), s.value = "", i("changed"), !0;
      } catch (E) {
        return d.value = oe.errorMessage(E), !1;
      } finally {
        a.value = !1;
      }
    }
    async function T() {
      const h = n.task.id, $ = N.value.trim(), V = Rr(y, n.task);
      switch (s.value) {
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
    async function z(h) {
      await o.confirm(h === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await w("task.objection.reply", { id: n.task.id, decision: h }, h === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function q(h) {
      const $ = await o.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if ($ === null) return;
      const V = $.trim() || t.t("删除该任务");
      h === "review" ? await w("task.objection.review", { id: n.task.id, decision: "adopt", note: V, changes: { cancel: !0 } }, t.t("任务已删除")) : await w("task.objection.arbitrate", { id: n.task.id, decision: "adjust", note: V, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (h, $) => (e.openBlock(), e.createElementBlock("div", Hp, [
      d.value ? (e.openBlock(), e.createElementBlock("p", Kp, [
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
      g.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", Wp, [
            e.createTextVNode(
              e.toDisplayString(h.$t("当前分歧：{t}", { t: e.unref(zt)[g.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Gp,
              e.toDisplayString(g.value.kind === "change" ? h.$t("执行中申请变更") : h.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Yp, [
            e.createElementVNode("article", Jp, [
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
                e.toDisplayString(g.value.reason),
                1
                /* TEXT */
              ),
              g.value.suggestion || g.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", Qp, [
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
                      e.toDisplayString(g.value.suggestion ? h.$t("，") : "") + e.toDisplayString(h.$t("建议截止调整为 {d}", { d: e.unref(Pt)(g.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(et)(g.value.raisedAt)),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("article", Xp, [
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
                  e.toDisplayString(S.value),
                  1
                  /* TEXT */
                )
              ]),
              g.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                Zp,
                e.toDisplayString(g.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                xp,
                e.toDisplayString(h.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              g.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                ev,
                e.toDisplayString(e.unref(et)(g.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          l.can.review ? (e.openBlock(), e.createElementBlock("section", tv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(h.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              lv,
              e.toDisplayString(h.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", nv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-reject",
                onClick: $[0] || ($[0] = (V) => j("review_reject"))
              }, e.toDisplayString(h.$t("驳回并说明")), 9, av),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adopt",
                onClick: $[1] || ($[1] = (V) => j("review_adopt"))
              }, e.toDisplayString(h.$t("采纳并调整")), 9, ov)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-review",
              onClick: $[2] || ($[2] = (V) => q("review"))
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
            ], 8, sv)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          l.can.reply || l.can.escalate ? (e.openBlock(), e.createElementBlock("section", rv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(h.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              iv,
              e.toDisplayString(h.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", cv, [
              l.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-accept-reject",
                onClick: $[3] || ($[3] = (V) => z("accept"))
              }, e.toDisplayString(h.$t("接受驳回")), 9, dv)) : e.createCommentVNode("v-if", !0),
              l.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-escalate",
                onClick: $[4] || ($[4] = (V) => z("escalate"))
              }, e.toDisplayString(h.$t("提交裁决")), 9, mv)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          l.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", uv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(h.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              pv,
              e.toDisplayString(h.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", vv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-keep",
                onClick: $[5] || ($[5] = (V) => j("arb_keep"))
              }, e.toDisplayString(h.$t("维持原方案")), 9, kv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adjust",
                onClick: $[6] || ($[6] = (V) => j("arb_adjust"))
              }, e.toDisplayString(h.$t("按异议调整")), 9, gv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: $[7] || ($[7] = (V) => q("arbitrate"))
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
            ], 8, yv)
          ])) : e.createCommentVNode("v-if", !0),
          p.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", fv, [
            $[16] || ($[16] = e.createElementVNode(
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
          s.value ? (e.openBlock(), e.createElementBlock("section", $v, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(u[s.value]),
              1
              /* TEXT */
            ),
            s.value === "review_adopt" || s.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Nv,
                  e.toDisplayString(h.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", Vv, [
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
                      "onUpdate:modelValue": $[8] || ($[8] = (V) => y.title = V),
                      type: "text",
                      "data-test": "mm-ob-title"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, y.title]
                  ])
                ]),
                e.createElementVNode("label", Ev, [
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
                      "onUpdate:modelValue": $[9] || ($[9] = (V) => y.standard = V),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, y.standard]
                  ])
                ]),
                e.createElementVNode("label", bv, [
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
                      "onUpdate:modelValue": $[10] || ($[10] = (V) => y.due = V),
                      type: "date",
                      "data-test": "mm-ob-due"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, y.due]
                  ])
                ])
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", hv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(s.value === "review_reject" ? h.$t("驳回理由") : h.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": $[11] || ($[11] = (V) => N.value = V),
                rows: "3",
                placeholder: s.value === "review_reject" ? h.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, _v), [
                [e.vModelText, N.value]
              ])
            ]),
            e.createElementVNode("div", Bv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: a.value || s.value === "review_reject" && !N.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: T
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
                  e.toDisplayString(h.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, Sv),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: $[12] || ($[12] = (V) => s.value = "")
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
        wv,
        e.toDisplayString(h.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      f.value.length ? (e.openBlock(), e.createElementBlock("section", Dv, [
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
            e.renderList(f.value, (V) => (e.openBlock(), e.createElementBlock("li", {
              key: V.id
            }, [
              e.createElementVNode(
                "span",
                Cv,
                e.toDisplayString(V.kind === "change" ? h.$t("变更申请") : h.$t("异议")) + " · " + e.toDisplayString(e.unref(zt)[V.target]),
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
                e.toDisplayString(e.unref(Or)(V.outcome)),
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
      e.createElementVNode("section", Tv, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(h.$t("变更记录")),
          1
          /* TEXT */
        ),
        L.value.length ? (e.openBlock(), e.createElementBlock("ol", Mv, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(L.value, (V, E) => (e.openBlock(), e.createElementBlock("li", { key: E }, [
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
                    e.toDisplayString(e.unref(Lt)(l.names, V.by, V.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Pr)(V)),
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
          Iv,
          e.toDisplayString(h.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), zv = /* @__PURE__ */ ue(Av, [["__scopeId", "data-v-16692f6c"]]), jv = ["aria-label"], Lv = ["aria-label"], Fv = {
  key: 0,
  class: "mm-td__loading"
}, Pv = {
  key: 1,
  class: "ss-note danger"
}, Uv = { class: "mm-td__head" }, Ov = { class: "mm-td__meta" }, Rv = {
  class: "mm-td__tabs",
  role: "tablist"
}, qv = ["aria-selected", "data-test", "onClick"], Hv = ["aria-label"], Kv = { class: "mm-td__body" }, Wv = {
  key: 0,
  class: "mm-td__dl"
}, Gv = { class: "pre" }, Yv = { class: "pre" }, Jv = { class: "mm-td__prog" }, Qv = { class: "mm-td__log" }, Xv = {
  key: 0,
  class: "ss-empty"
}, Zv = {
  key: 1,
  class: "mm-tl"
}, xv = {
  key: 0,
  class: "mm-tl__note"
}, ek = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, tk = { class: "mm-td__range" }, lk = { class: "mm-td__status" }, nk = { class: "mm-tag brand" }, ak = { class: "ss-field" }, ok = ["placeholder"], sk = { class: "ss-actions" }, rk = ["disabled"], ik = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, ck = { class: "ss-muted" }, dk = { class: "ss-field" }, mk = ["placeholder"], uk = { class: "ss-actions" }, pk = ["disabled"], vk = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, kk = { class: "ss-muted" }, gk = ["aria-label"], yk = ["value"], fk = { class: "ss-field" }, $k = ["placeholder"], Nk = { class: "ss-field" }, Vk = ["placeholder"], Ek = {
  key: 0,
  class: "ss-field"
}, bk = ["min"], hk = { class: "ss-actions" }, _k = ["disabled"], Bk = {
  key: 0,
  class: "mm-td__foot"
}, Sk = ["disabled"], wk = ["disabled"], Dk = ["disabled"], Ck = ["disabled"], Tk = ["disabled"], Ik = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailPanel",
  props: {
    taskId: {},
    refreshSeq: { default: 0 },
    inDialog: { type: Boolean, default: !1 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], o = $e.useNotificationStore(), c = e.ref(null), a = e.ref(!1), d = e.ref(!1), s = e.ref(""), N = e.ref("detail"), y = e.ref(""), g = e.reactive({ percent: 0, note: "" }), b = e.ref(""), S = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), p = e.computed(() => c.value?.task ?? null), v = e.computed(() => c.value?.can ?? {}), f = e.computed(() => !!p.value && Qe(p.value)), L = e.computed(() => !!(v.value.accept || v.value.object || v.value.progress || v.value.complete || v.value.change)), j = e.computed(() => [...p.value?.progressLog ?? []].sort((M, _) => _.at - M.at)), w = e.computed(() => v.value.object ? t.t("提出异议") : t.t("申请变更")), T = (M) => M === "done" ? "ok" : M === "in_progress" ? "brand" : M === "to_accept" ? "warn" : "";
    let z = 0, q = !1;
    e.onBeforeUnmount(() => {
      q = !0;
    });
    async function h(M) {
      const _ = n.taskId;
      if (!_) return;
      const J = ++z;
      a.value = !0, s.value = "";
      try {
        const ne = await le("task.get", { id: _ });
        if (q || J !== z || _ !== n.taskId) return;
        c.value = ne, i("role", Kr(ne.task, ve.value?.me.person?.id, ne.project?.ownerId, ne.can)), M && (N.value = Hr(ne.task, ne.can), y.value = "");
      } catch (ne) {
        if (q || J !== z) return;
        s.value = oe.errorMessage(ne), M && (c.value = null);
      } finally {
        !q && J === z && (a.value = !1);
      }
    }
    e.watch(() => n.taskId, () => {
      c.value = null, y.value = "", s.value = "", h(!0);
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      h(!1);
    });
    function $(M) {
      const _ = p.value;
      _ && (M === "progress" && Object.assign(g, { percent: qe(_.percent), note: "" }), M === "complete" && (b.value = ""), M === "raise" && Object.assign(S, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), y.value = M);
    }
    async function V(M, _, J) {
      if (d.value) return;
      const ne = n.taskId;
      d.value = !0, s.value = "";
      try {
        if (await le(M, _), q) return;
        o.success(J), y.value = "", n.taskId === ne ? await E() : i("changed");
      } catch (re) {
        !q && n.taskId === ne && (s.value = oe.errorMessage(re));
      } finally {
        q || (d.value = !1);
      }
    }
    async function E() {
      await h(!1), i("changed");
    }
    function A() {
      return V("task.accept", { id: n.taskId }, t.t("已接收任务"));
    }
    function H() {
      const M = Math.max(0, Math.min(100, Math.round(Number(g.percent) || 0)));
      return V("task.progress", { id: n.taskId, percent: M, note: g.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function Y() {
      return V("task.complete", { id: n.taskId, note: b.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function W() {
      const M = {
        id: n.taskId,
        target: S.target,
        reason: S.reason.trim(),
        suggestion: S.suggestion.trim()
      };
      return S.target === "time" && S.suggestedDue && (M.suggestedDue = S.suggestedDue), V("task.objection.raise", M, t.t("已提交，等待任务负责人复核")).then(() => {
        s.value || (N.value = "objection");
      });
    }
    return (M, _) => (e.openBlock(), e.createElementBlock("aside", {
      class: e.normalizeClass(["mm-td", { flat: l.inDialog }]),
      "aria-label": M.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": M.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: _[0] || (_[0] = (J) => i("close"))
      }, [..._[18] || (_[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, Lv),
      a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", Fv, [
        _[19] || (_[19] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(M.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      s.value ? (e.openBlock(), e.createElementBlock("p", Pv, [
        _[20] || (_[20] = e.createElementVNode(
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
      c.value && p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", Uv, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(kl)(p.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(Ar)(p.value)),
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
            e.createElementVNode("p", Ov, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(p.value.deptName) + " · " + e.toDisplayString(p.value.assigneeName),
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
                e.toDisplayString(M.$t("任务负责人 {name}", { name: p.value.ownerName })),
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
                  class: e.normalizeClass({ bad: p.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(M.$t("截止 {d}", { d: e.unref(Pt)(p.value.due) })),
                    1
                    /* TEXT */
                  ),
                  f.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(M.$t("（处理期间照常计时）")),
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
                        " · " + e.toDisplayString(M.$t("逾期 {n} 天", { n: p.value.overdueDays })),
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
          e.createElementVNode("nav", Rv, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(u, (J) => e.createElementVNode("button", {
                key: J.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === J.key,
                class: e.normalizeClass({ on: N.value === J.key }),
                "data-test": `mm-td-tab-${J.key}`,
                onClick: (ne) => N.value = J.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(J.title),
                  1
                  /* TEXT */
                ),
                J.key === "objection" && f.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": M.$t("有处理中的异议")
                }, null, 8, Hv)) : e.createCommentVNode("v-if", !0)
              ], 10, qv)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Kv, [
            e.createCommentVNode(" 详情 "),
            N.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", Wv, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(M.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[1] || (_[1] = (J) => e.unref(Be)({ kind: "meeting", id: p.value.meetingId }))
                  },
                  e.toDisplayString(p.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(M.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[2] || (_[2] = (J) => e.unref(Be)({ kind: "project", id: p.value.projectId }))
                  },
                  e.toDisplayString(p.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(M.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(ot, {
                  name: p.value.assigneeName,
                  dept: p.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(M.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(ot, {
                  name: p.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(M.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Gv,
                e.toDisplayString(p.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(M.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Yv,
                e.toDisplayString(p.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(M.$t("完成时间")),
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
                        e.toDisplayString(M.$t("（逾期 {n} 天）", { n: p.value.overdueDays })),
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
                e.toDisplayString(M.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", Jv, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: p.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(qe)(p.value.percent)}%` })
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
                  e.toDisplayString(e.unref(qe)(p.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(M.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(He)(p.value.createdAt)),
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
                    e.toDisplayString(M.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(He)(p.value.acceptedAt)),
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
                    e.toDisplayString(M.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(He)(p.value.doneAt)),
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
                e.createElementVNode("div", Qv, [
                  j.value.length ? (e.openBlock(), e.createElementBlock("ol", Zv, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(j.value, (J, ne) => (e.openBlock(), e.createElementBlock("li", { key: ne }, [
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
                              e.toDisplayString(e.unref(Lt)(c.value.names, J.by, J.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(M.$t("更新进度到 {n}%", { n: e.unref(qe)(J.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", T(J.status)])
                              },
                              e.toDisplayString(e.unref(at)[J.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          J.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            xv,
                            e.toDisplayString(J.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(et)(J.at)),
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
                    Xv,
                    e.toDisplayString(M.$t("还没有进度记录")),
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
                e.createVNode(zv, {
                  task: p.value,
                  can: c.value.can,
                  names: c.value.names,
                  onChanged: E
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            y.value === "progress" ? (e.openBlock(), e.createElementBlock("section", ek, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(M.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", tk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(M.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _[3] || (_[3] = (J) => g.percent = J),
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
                    "onUpdate:modelValue": _[4] || (_[4] = (J) => g.percent = J),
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
                _[24] || (_[24] = e.createElementVNode(
                  "em",
                  null,
                  "%",
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("p", lk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(M.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  nk,
                  e.toDisplayString(e.unref(at).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(p.value.status === "not_started" ? M.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : M.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", ak, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(M.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": _[5] || (_[5] = (J) => g.note = J),
                  rows: "3",
                  placeholder: M.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, ok), [
                  [e.vModelText, g.note]
                ])
              ]),
              e.createElementVNode("div", sk, [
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
                    e.toDisplayString(M.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, rk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[6] || (_[6] = (J) => y.value = "")
                  },
                  e.toDisplayString(M.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            y.value === "complete" ? (e.openBlock(), e.createElementBlock("section", ik, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(M.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                ck,
                e.toDisplayString(M.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", dk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(M.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": _[7] || (_[7] = (J) => b.value = J),
                  rows: "3",
                  placeholder: M.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, mk), [
                  [e.vModelText, b.value]
                ])
              ]),
              e.createElementVNode("div", uk, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value,
                  "data-test": "mm-complete-submit",
                  onClick: Y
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
                    e.toDisplayString(M.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, pk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[8] || (_[8] = (J) => y.value = "")
                  },
                  e.toDisplayString(M.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            y.value === "raise" ? (e.openBlock(), e.createElementBlock("section", vk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(w.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                kk,
                e.toDisplayString(M.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": M.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(zt), (J, ne) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: ne,
                      class: e.normalizeClass({ on: S.target === ne })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": _[9] || (_[9] = (re) => S.target = re),
                        type: "radio",
                        value: ne
                      }, null, 8, yk), [
                        [e.vModelRadio, S.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString(J),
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
              ], 8, gk),
              e.createElementVNode("label", fk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(M.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": _[10] || (_[10] = (J) => S.reason = J),
                  rows: "3",
                  placeholder: M.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, $k), [
                  [e.vModelText, S.reason]
                ])
              ]),
              e.createElementVNode("label", Nk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(M.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": _[11] || (_[11] = (J) => S.suggestion = J),
                  rows: "2",
                  placeholder: M.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, Vk), [
                  [e.vModelText, S.suggestion]
                ])
              ]),
              S.target === "time" ? (e.openBlock(), e.createElementBlock("label", Ek, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(M.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": _[12] || (_[12] = (J) => S.suggestedDue = J),
                  type: "date",
                  min: e.unref(Nl)(),
                  "data-test": "mm-raise-due"
                }, null, 8, bk), [
                  [e.vModelText, S.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", hk, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value || !S.reason.trim() || !S.suggestion.trim(),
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
                    e.toDisplayString(M.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, _k),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[13] || (_[13] = (J) => y.value = "")
                  },
                  e.toDisplayString(M.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          L.value && !y.value ? (e.openBlock(), e.createElementBlock("footer", Bk, [
            v.value.accept ? (e.openBlock(), e.createElementBlock("button", {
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
                e.toDisplayString(M.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, Sk)) : e.createCommentVNode("v-if", !0),
            v.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-object",
              onClick: _[14] || (_[14] = (J) => $("raise"))
            }, [
              _[26] || (_[26] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(M.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, wk)) : e.createCommentVNode("v-if", !0),
            v.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-progress",
              onClick: _[15] || (_[15] = (J) => $("progress"))
            }, [
              _[27] || (_[27] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(M.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, Dk)) : e.createCommentVNode("v-if", !0),
            v.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-complete",
              onClick: _[16] || (_[16] = (J) => $("complete"))
            }, [
              _[28] || (_[28] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(M.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, Ck)) : e.createCommentVNode("v-if", !0),
            v.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: d.value,
              "data-test": "mm-task-change",
              onClick: _[17] || (_[17] = (J) => $("raise"))
            }, [
              _[29] || (_[29] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(M.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, Tk)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, jv));
  }
}), Mk = /* @__PURE__ */ ue(Ik, [["__scopeId", "data-v-65cdd2a9"]]), Ak = ["aria-label"], zk = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailDialog",
  props: {
    taskId: {},
    refreshSeq: { default: 0 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: r }) {
    const n = r, i = e.ref(null), u = e.ref(!1);
    let o = null;
    function c() {
      u.value && n("close"), u.value = !1;
    }
    function a(d) {
      d.key === "Escape" && !d.defaultPrevented && n("close");
    }
    return e.onMounted(() => {
      o = document.activeElement instanceof HTMLElement ? document.activeElement : null, document.addEventListener("keydown", a), e.nextTick(() => i.value?.focus({ preventScroll: !0 }));
    }), e.onBeforeUnmount(() => {
      document.removeEventListener("keydown", a), o?.isConnected && o.focus({ preventScroll: !0 });
    }), (d, s) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode(
        "div",
        {
          class: "mm-tdd-overlay",
          "data-test": "mm-task-dialog",
          onMousedown: s[3] || (s[3] = e.withModifiers((N) => u.value = !0, ["self"])),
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
            e.createVNode(Mk, {
              "task-id": l.taskId,
              "refresh-seq": l.refreshSeq,
              "in-dialog": "",
              onClose: s[0] || (s[0] = (N) => n("close")),
              onChanged: s[1] || (s[1] = (N) => n("changed")),
              onRole: s[2] || (s[2] = (N) => n("role", N))
            }, null, 8, ["task-id", "refresh-seq"])
          ], 8, Ak)
        ],
        32
        /* NEED_HYDRATION */
      )
    ]));
  }
}), jk = /* @__PURE__ */ ue(zk, [["__scopeId", "data-v-669c4a70"]]), Lk = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, Fk = { class: "mm-pagehead" }, Pk = {
  key: 0,
  class: "ss-note danger"
}, Uk = { class: "mm-tasks__card" }, Ok = { class: "mm-tasks__main" }, Rk = {
  class: "mm-tasks__bar",
  "data-test": "mm-tasks-filters"
}, qk = ["aria-label"], Hk = ["aria-selected", "title", "data-test", "onClick"], Kk = ["disabled", "aria-label", "title"], Wk = {
  key: 0,
  class: "mm-tasks__hint",
  "data-test": "mm-tasks-due-hidden"
}, Gk = { class: "mm-fm-pop__field" }, Yk = ["placeholder", "aria-label"], Jk = { class: "mm-fm-pop__foot" }, Qk = ["aria-label"], Xk = ["aria-selected", "data-test", "onClick"], Zk = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, xk = { class: "mm-fm-pop__cap" }, eg = ["aria-label"], tg = ["max", "aria-label"], lg = ["min", "aria-label"], ng = /* @__PURE__ */ e.defineComponent({
  __name: "TasksTab",
  emits: ["role"],
  setup(l, { expose: r, emit: n }) {
    const i = [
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
    function c(R) {
      const P = o.find((C) => C.key === R);
      return P ? P.key === "any" ? { dueFrom: "", dueTo: "" } : jr(P.days) : null;
    }
    function a() {
      return { projectId: "", meetingId: "", name: "", assigneeId: "", ownerId: "", status: "", ...c("any") };
    }
    const d = e.ref("all"), s = e.reactive(a()), N = e.ref([]), y = e.ref(""), g = e.ref(0), b = e.ref(!1), S = e.ref(!1), p = e.ref(""), v = n, f = e.computed(() => ({ projects: L.value, ...Lr(N.value, s) })), L = e.computed(() => {
      const R = /* @__PURE__ */ new Map();
      for (const P of N.value) {
        const C = R.get(P.projectId) ?? { id: P.projectId, label: P.projectName || P.projectId, count: 0 };
        C.count += 1, R.set(P.projectId, C);
      }
      return [...R.values()];
    }), j = e.computed(() => Bt(N.value, s)), w = e.computed(() => !s.dueFrom && !s.dueTo ? 0 : Bt(N.value, s, ["due"]).length - j.value.length), T = e.computed({
      get() {
        const R = o.find((P) => {
          const C = c(P.key);
          return C.dueFrom === s.dueFrom && C.dueTo === s.dueTo;
        });
        return R ? R.key : "custom";
      },
      set(R) {
        const P = c(R);
        P && Object.assign(s, P);
      }
    }), z = e.computed(() => {
      const R = o.find((ae) => ae.key === T.value);
      if (R) return R.label;
      const P = `${(/* @__PURE__ */ new Date()).getFullYear()}-`, C = (ae) => ae.startsWith(P) ? ae.slice(P.length) : ae;
      return `${s.dueFrom ? C(s.dueFrom) : "…"} ~ ${s.dueTo ? C(s.dueTo) : "…"}`;
    }), q = e.computed(() => JSON.stringify(s) !== JSON.stringify(a())), h = e.computed(() => b.value && !S.value ? t.t("加载中…") : N.value.length ? t.t("没有符合筛选条件的任务") : u[d.value]);
    function $() {
      Object.assign(s, a());
    }
    e.watch(f, (R) => {
      s.projectId && !R.projects.some((P) => P.id === s.projectId) && (s.projectId = ""), s.meetingId && !R.meetings.some((P) => P.id === s.meetingId) && (s.meetingId = ""), s.assigneeId && !R.assignees.some((P) => P.id === s.assigneeId) && (s.assigneeId = ""), s.ownerId && !R.owners.some((P) => P.id === s.ownerId) && (s.ownerId = ""), s.status && !R.statuses.some((P) => P.id === s.status) && (s.status = "");
    });
    let V = 0;
    async function E() {
      const R = ++V;
      b.value = !0;
      try {
        const P = await le("task.list", { view: d.value });
        if (R !== V) return;
        N.value = Array.isArray(P) ? P : [], S.value = !0, p.value = "";
      } catch (P) {
        R === V && (p.value = oe.errorMessage(P));
      } finally {
        R === V && (b.value = !1);
      }
    }
    async function A() {
      g.value += 1, await E();
    }
    e.watch(d, () => {
      E();
    });
    function H(R) {
      Vt.value = R, v("role", R);
    }
    e.watch(y, (R) => {
      R || H("");
    });
    function Y() {
      const R = Fe.value;
      R.tab !== "tasks" || R.link?.kind !== "task" || (y.value = R.link.id);
    }
    e.watch(() => Fe.value.seq, Y);
    let W = null, M = null, _ = 0;
    function J() {
      W && clearTimeout(W), W = setTimeout(() => {
        W = null, _ = Date.now(), A();
      }, 250);
    }
    function ne() {
      W || Date.now() - _ < 800 || J();
    }
    r({ refresh: ne });
    let re = !1;
    return e.onMounted(async () => {
      Y(), _ = Date.now(), await A(), !re && (M = Re((R) => {
        R.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(R.scope) || J();
      }));
    }), e.onBeforeUnmount(() => {
      re = !0, M?.(), M = null, W && clearTimeout(W), Vt.value = "";
    }), (R, P) => (e.openBlock(), e.createElementBlock("div", Lk, [
      e.createElementVNode("header", Fk, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(R.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(R.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        )
      ]),
      p.value ? (e.openBlock(), e.createElementBlock("p", Pk, [
        P[13] || (P[13] = e.createElementVNode(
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
      e.createElementVNode("section", Uk, [
        e.createElementVNode("div", Ok, [
          e.createCommentVNode(`
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        `),
          e.createElementVNode("div", Rk, [
            e.createElementVNode("div", {
              class: "mm-seg",
              role: "tablist",
              "aria-label": R.$t("任务视图")
            }, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (C) => e.createElementVNode("button", {
                  key: C.key,
                  type: "button",
                  role: "tab",
                  "aria-selected": d.value === C.key,
                  class: e.normalizeClass({ on: d.value === C.key }),
                  title: C.hint,
                  "data-test": `mm-tasks-view-${C.key}`,
                  onClick: (ae) => d.value = C.key
                }, e.toDisplayString(C.title), 11, Hk)),
                64
                /* STABLE_FRAGMENT */
              ))
            ], 8, qk),
            e.createVNode(We, {
              modelValue: s.projectId,
              "onUpdate:modelValue": P[0] || (P[0] = (C) => s.projectId = C),
              label: R.$t("项目"),
              options: f.value.projects,
              "data-test": "mm-tasks-project"
            }, null, 8, ["modelValue", "label", "options"]),
            e.createVNode(We, {
              modelValue: s.meetingId,
              "onUpdate:modelValue": P[1] || (P[1] = (C) => s.meetingId = C),
              label: R.$t("会议"),
              options: f.value.meetings,
              disabled: !f.value.meetings.length,
              "data-test": "mm-tasks-meeting"
            }, null, 8, ["modelValue", "label", "options", "disabled"]),
            e.createVNode(We, {
              modelValue: s.ownerId,
              "onUpdate:modelValue": P[2] || (P[2] = (C) => s.ownerId = C),
              label: R.$t("派发人"),
              options: f.value.owners,
              disabled: !f.value.owners.length,
              hint: R.$t("任务负责人（确认方案、把任务派发出去的人）"),
              "data-test": "mm-tasks-owner"
            }, null, 8, ["modelValue", "label", "options", "disabled", "hint"]),
            q.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link mm-tasks__reset",
              "data-test": "mm-tasks-reset",
              onClick: $
            }, [
              P[14] || (P[14] = e.createElementVNode(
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
                e.toDisplayString(R.$t("重置")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            P[15] || (P[15] = e.createElementVNode(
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
              "aria-label": R.$t("刷新"),
              title: R.$t("刷新"),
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
            ], 8, Kk)
          ]),
          w.value ? (e.openBlock(), e.createElementBlock("p", Wk, [
            P[16] || (P[16] = e.createElementVNode(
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
              e.toDisplayString(R.$t("另有 {n} 项任务的截止日期不在所选范围", { n: w.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                "data-test": "mm-tasks-due-clear",
                onClick: P[3] || (P[3] = (C) => T.value = "any")
              },
              e.toDisplayString(R.$t("不限日期")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createVNode(Bp, {
            tasks: j.value,
            "selected-id": y.value,
            actions: "",
            "empty-text": h.value,
            onSelect: P[10] || (P[10] = (C) => y.value = C.id),
            onView: P[11] || (P[11] = (C) => y.value = C.id)
          }, {
            "head-title": e.withCtx(() => [
              e.createVNode(We, {
                variant: "head",
                label: R.$t("任务"),
                active: !!s.name.trim(),
                value: s.name.trim(),
                "data-test": "mm-tasks-name-filter"
              }, {
                default: e.withCtx(() => [
                  e.createElementVNode("label", Gk, [
                    P[17] || (P[17] = e.createElementVNode(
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
                      "onUpdate:modelValue": P[4] || (P[4] = (C) => s.name = C),
                      type: "search",
                      placeholder: R.$t("任务名称（支持模糊匹配）"),
                      "aria-label": R.$t("任务名称"),
                      "data-test": "mm-tasks-name"
                    }, null, 8, Yk), [
                      [e.vModelText, s.name]
                    ])
                  ]),
                  e.createElementVNode("p", Jk, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(R.$t("连续片段、空格分开的几个词、按顺序出现的字都能找到")),
                      1
                      /* TEXT */
                    ),
                    s.name ? (e.openBlock(), e.createElementBlock(
                      "button",
                      {
                        key: 0,
                        type: "button",
                        class: "ss-link",
                        "data-test": "mm-tasks-name-clear",
                        onClick: P[5] || (P[5] = (C) => s.name = "")
                      },
                      e.toDisplayString(R.$t("清除")),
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
              e.createVNode(We, {
                modelValue: s.assigneeId,
                "onUpdate:modelValue": P[6] || (P[6] = (C) => s.assigneeId = C),
                variant: "head",
                label: R.$t("部门负责人"),
                options: f.value.assignees,
                hint: R.$t("部门负责人（接收并执行任务的人）"),
                "data-test": "mm-tasks-assignee"
              }, null, 8, ["modelValue", "label", "options", "hint"])
            ]),
            "head-due": e.withCtx(() => [
              e.createVNode(We, {
                variant: "head",
                label: R.$t("截止"),
                active: !!(s.dueFrom || s.dueTo),
                value: z.value,
                "data-test": "mm-tasks-due"
              }, {
                default: e.withCtx(({ close: C }) => [
                  e.createElementVNode("ul", {
                    class: "mm-fm-pop__list",
                    role: "listbox",
                    "aria-label": R.$t("截止日期范围")
                  }, [
                    (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o, (ae) => e.createElementVNode("li", {
                        key: ae.key
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          role: "option",
                          class: e.normalizeClass(["mm-fm-pop__opt", { on: T.value === ae.key }]),
                          "aria-selected": T.value === ae.key,
                          "data-test": `mm-tasks-due-preset-${ae.key}`,
                          onClick: (k) => {
                            T.value = ae.key, C();
                          }
                        }, [
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(ae.label),
                            1
                            /* TEXT */
                          ),
                          T.value === ae.key ? (e.openBlock(), e.createElementBlock("i", Zk)) : e.createCommentVNode("v-if", !0)
                        ], 10, Xk)
                      ])),
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ], 8, Qk),
                  P[18] || (P[18] = e.createElementVNode(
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
                    xk,
                    e.toDisplayString(T.value === "custom" ? R.$t("自定义（已选）") : R.$t("自定义")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("div", {
                    class: "mm-fm-pop__range",
                    role: "group",
                    "aria-label": R.$t("截止日期范围")
                  }, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": P[7] || (P[7] = (ae) => s.dueFrom = ae),
                      type: "date",
                      max: s.dueTo || void 0,
                      "aria-label": R.$t("开始日期"),
                      "data-test": "mm-tasks-due-from"
                    }, null, 8, tg), [
                      [e.vModelText, s.dueFrom]
                    ]),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(R.$t("至")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": P[8] || (P[8] = (ae) => s.dueTo = ae),
                      type: "date",
                      min: s.dueFrom || void 0,
                      "aria-label": R.$t("结束日期"),
                      "data-test": "mm-tasks-due-to"
                    }, null, 8, lg), [
                      [e.vModelText, s.dueTo]
                    ])
                  ], 8, eg)
                ]),
                _: 1
                /* STABLE */
              }, 8, ["label", "active", "value"])
            ]),
            "head-status": e.withCtx(() => [
              e.createVNode(We, {
                modelValue: s.status,
                "onUpdate:modelValue": P[9] || (P[9] = (C) => s.status = C),
                variant: "head",
                label: R.$t("状态"),
                options: f.value.statuses,
                "data-test": "mm-tasks-status"
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            _: 1
            /* STABLE */
          }, 8, ["tasks", "selected-id", "empty-text"])
        ])
      ]),
      y.value ? (e.openBlock(), e.createBlock(jk, {
        key: y.value,
        "task-id": y.value,
        "refresh-seq": g.value,
        onClose: P[12] || (P[12] = (C) => y.value = ""),
        onChanged: A,
        onRole: H
      }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), ag = /* @__PURE__ */ ue(ng, [["__scopeId", "data-v-f95668b4"]]), og = { day: 30, week: 12, month: 4 }, sg = 864e5;
function tt(l) {
  const r = new Date(l);
  return new Date(r.getFullYear(), r.getMonth(), r.getDate()).getTime();
}
function rg(l) {
  const r = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(l || ""));
  if (!r) return null;
  const n = new Date(Number(r[1]), Number(r[2]) - 1, Number(r[3])).getTime();
  return Number.isFinite(n) ? n : null;
}
function je(l, r) {
  const n = new Date(l);
  return new Date(n.getFullYear(), n.getMonth(), n.getDate() + r).getTime();
}
function hl(l, r) {
  return Math.round((r - l) / sg);
}
function ig(l) {
  return l.status === "done" ? "ok" : l.objection && l.objection.stage !== "resolved" ? "warn" : l.overdue ? "bad" : l.status === "to_accept" ? "muted" : "brand";
}
function cg(l, r) {
  const n = new Date(l);
  if (r === "month") return new Date(n.getFullYear(), n.getMonth(), 1).getTime();
  const i = (n.getDay() + 6) % 7;
  return je(tt(l), -i);
}
function dg(l, r) {
  const n = new Date(l);
  if (r === "month") return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime();
  const i = (7 - (n.getDay() + 6) % 7) % 7;
  return je(tt(l), i);
}
function _l(l, r, n, i) {
  const u = tt(n), o = r.filter((p) => p.status !== "cancelled"), c = (p) => {
    const v = tt(p.createdAt || n), f = rg(p.due);
    let L = f !== null ? je(f, 1) : Math.max(je(u, 1), je(v, 1));
    L <= v && (L = je(v, 1));
    const j = p.status === "done" && p.doneAt ? tt(p.doneAt) : void 0, w = p.overdue && f !== null && p.status !== "done" && u >= L ? je(u, 1) : void 0;
    return { id: p.id, title: p.title, start: v, end: L, noDue: f === null, doneDay: j, lateUntil: w, percent: Math.max(0, Math.min(100, Math.round(p.percent || 0))), tone: ig(p), task: p };
  }, a = (p, v) => p.start - v.start || p.end - v.end || p.title.localeCompare(v.title), d = (p, v) => {
    const f = v.map(c).sort(a), L = [
      ...f.flatMap((j) => [j.start, j.end, ...j.lateUntil ? [j.lateUntil] : []]),
      ...p ? [p.day, je(p.day, 1)] : []
    ];
    return {
      meeting: p,
      tasks: f,
      span: f.length ? { start: Math.min(...L), end: Math.max(...L) } : null,
      done: v.filter((j) => j.status === "done").length,
      overdue: v.filter((j) => j.overdue && j.status !== "done").length
    };
  }, s = new Set(l.map((p) => p.id)), N = [...l].sort((p, v) => p.time - v.time || p.title.localeCompare(v.title)).map((p) => d({ ...p, day: tt(p.time) }, o.filter((v) => v.meetingId === p.id))), y = o.filter((p) => !s.has(p.meetingId));
  y.length && N.push(d(null, y));
  const g = [u, je(u, 1), ...N.flatMap((p) => [...p.span ? [p.span.start, p.span.end] : [], ...p.meeting ? [p.meeting.day] : []])], b = cg(je(Math.min(...g), -2), i), S = dg(je(Math.max(...g), 3), i);
  return { from: b, to: S, days: hl(b, S), today: u, groups: N };
}
function mg(l, r, n) {
  const i = _l(l, r, n, "day");
  return i.days <= 50 ? "day" : i.days <= 220 ? "week" : "month";
}
function ug(l, r) {
  const n = [];
  let i = l;
  for (; i < r; ) {
    const u = new Date(i), o = Math.min(new Date(u.getFullYear(), u.getMonth() + 1, 1).getTime(), r);
    n.push({ start: i, end: o, label: `${u.getFullYear()}-${String(u.getMonth() + 1).padStart(2, "0")}` }), i = o;
  }
  return n;
}
function pg(l, r, n) {
  if (n === "month") return [];
  const i = [];
  for (let u = l; u < r; u = je(u, n === "day" ? 1 : 7)) {
    const o = new Date(u);
    i.push(n === "day" ? { at: u, label: String(o.getDate()), weekend: o.getDay() === 0 || o.getDay() === 6 } : { at: u, label: `${o.getMonth() + 1}/${o.getDate()}` });
  }
  return i;
}
const vg = {
  class: "mm-gantt",
  "data-test": "mm-gantt"
}, kg = { class: "mm-gantt__bar" }, gg = {
  class: "ss-muted",
  "data-test": "mm-gantt-summary"
}, yg = ["aria-label"], fg = ["aria-label"], $g = ["aria-selected", "data-test", "onClick"], Ng = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-gantt-empty"
}, Vg = { class: "mm-gantt__row head" }, Eg = { class: "mm-gantt__label head" }, bg = { class: "mm-gantt__track head" }, hg = { class: "mm-gantt__months" }, _g = {
  key: 0,
  class: "mm-gantt__ticks"
}, Bg = { class: "mm-gantt__body" }, Sg = ["title"], wg = ["data-test"], Dg = { class: "mm-gantt__label" }, Cg = ["aria-expanded", "aria-label", "disabled", "onClick"], Tg = ["title", "onClick"], Ig = {
  key: 1,
  class: "mm-gantt__name static"
}, Mg = { class: "mm-gantt__track" }, Ag = ["title", "aria-label"], zg = ["data-test"], jg = { class: "mm-gantt__label" }, Lg = ["title", "onClick"], Fg = { class: "mm-gantt__track" }, Pg = ["title", "aria-label", "data-test", "onClick"], Ug = ["title", "data-test"], Og = ["title"], yt = 260, Rg = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectGantt",
  props: {
    meetings: {},
    tasks: {},
    now: {}
  },
  setup(l) {
    const r = l, n = [
      { key: "day", label: t.t("日") },
      { key: "week", label: t.t("周") },
      { key: "month", label: t.t("月") }
    ], i = () => r.now ?? Date.now(), u = e.ref(mg(r.meetings, r.tasks, i())), o = e.computed(() => _l(r.meetings, r.tasks, i(), u.value)), c = e.computed(() => og[u.value]), a = e.computed(() => o.value.days * c.value), d = e.computed(() => ug(o.value.from, o.value.to)), s = e.computed(() => pg(o.value.from, o.value.to, u.value)), N = ($) => hl(o.value.from, $) * c.value, y = e.computed(() => r.tasks.filter(($) => $.status !== "cancelled")), g = e.computed(() => y.value.length), b = e.computed(() => y.value.filter(($) => $.status === "done").length), S = e.computed(() => y.value.filter(($) => $.overdue && $.status !== "done").length), p = e.reactive(/* @__PURE__ */ new Set()), v = ($) => $.meeting?.id || "__other", f = ($) => $.tasks.length > 0 && !p.has(v($));
    function L($) {
      const V = v($);
      p.has(V) ? p.delete(V) : p.add(V);
    }
    function j($) {
      return $ === "failed" ? "bad" : $ === "dispatched" || $ === "ended" ? "ok" : "brand";
    }
    function w($) {
      return $.task.status === "done" ? _t($.task) : `${$.percent}% · ${_t($.task)}`;
    }
    function T($) {
      const V = [
        $.title,
        t.t("负责人 {name}", { name: [$.task.assigneeName, $.task.deptName].filter(Boolean).join(" · ") }),
        t.t("下发 {d}", { d: Ge($.task.createdAt) }) + " · " + ($.noDue ? t.t("没有截止日") : t.t("截止 {d}", { d: $.task.due })),
        `${w($)}${$.task.overdue && $.task.status !== "done" ? ` · ${t.t("逾期 {n} 天", { n: $.task.overdueDays })}` : ""}`
      ];
      return $.doneDay !== void 0 && V.push(t.t("完成于 {d}", { d: Ge($.task.doneAt) })), V.join(`
`);
    }
    const z = e.ref(null);
    function q($ = !1) {
      const V = z.value;
      if (!V) return;
      const E = typeof getComputedStyle == "function" && getComputedStyle(V).direction === "rtl", A = Math.max(0, N(o.value.today) - (V.clientWidth - yt) / 3) * (E ? -1 : 1);
      $ && typeof V.scrollTo == "function" ? V.scrollTo({ left: A, behavior: "smooth" }) : V.scrollLeft = A;
    }
    function h($) {
      u.value = $, e.nextTick(() => q());
    }
    return e.onMounted(() => {
      e.nextTick(() => q());
    }), e.watch(z, ($) => {
      $ && e.nextTick(() => q());
    }), ($, V) => (e.openBlock(), e.createElementBlock("div", vg, [
      e.createElementVNode("div", kg, [
        e.createElementVNode(
          "span",
          gg,
          e.toDisplayString($.$t("{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）", { m: l.meetings.length, t: g.value, d: b.value, o: S.value })),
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
        ], 8, yg),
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
              "aria-selected": u.value === E.key,
              class: e.normalizeClass({ on: u.value === E.key }),
              "data-test": `mm-gantt-scale-${E.key}`,
              onClick: (A) => h(E.key)
            }, e.toDisplayString(E.label), 11, $g)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, fg),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-gantt-today",
          onClick: V[0] || (V[0] = (E) => q(!0))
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
      o.value.groups.length ? (e.openBlock(), e.createElementBlock(
        "div",
        {
          key: 1,
          ref_key: "frame",
          ref: z,
          class: e.normalizeClass(["mm-gantt__frame", `scale-${u.value}`]),
          style: e.normalizeStyle({ "--lw": `${yt}px`, "--cw": `${a.value}px`, "--px": `${c.value}px` })
        },
        [
          e.createElementVNode(
            "div",
            {
              class: "mm-gantt__inner",
              style: e.normalizeStyle({ width: `${yt + a.value}px` })
            },
            [
              e.createCommentVNode(" 表头：月份 + 刻度（滚动时贴顶） "),
              e.createElementVNode("div", Vg, [
                e.createElementVNode(
                  "div",
                  Eg,
                  e.toDisplayString($.$t("会议 / 任务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", bg, [
                  e.createElementVNode("div", hg, [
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
                  s.value.length ? (e.openBlock(), e.createElementBlock("div", _g, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(s.value, (E) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: E.at,
                          class: e.normalizeClass({ we: E.weekend, today: E.at === o.value.today }),
                          style: e.normalizeStyle({ insetInlineStart: `${N(E.at)}px`, width: `${u.value === "day" ? c.value : c.value * 7}px` })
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
              e.createElementVNode("div", Bg, [
                e.createElementVNode("div", {
                  class: "mm-gantt__today",
                  style: e.normalizeStyle({ insetInlineStart: `${yt + N(o.value.today) + c.value / 2}px` }),
                  title: $.$t("今天"),
                  "aria-hidden": "true"
                }, null, 12, Sg),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(o.value.groups, (E) => (e.openBlock(), e.createElementBlock(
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
                        e.createElementVNode("div", Dg, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-gantt__fold",
                            "aria-expanded": f(E),
                            "aria-label": f(E) ? $.$t("收起") : $.$t("展开"),
                            disabled: !E.tasks.length,
                            onClick: (A) => L(E)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(f(E) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, Cg),
                          E.meeting ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "mm-gantt__name",
                            title: $.$t("打开会议：{t}", { t: E.meeting.title }),
                            onClick: (A) => e.unref(Be)({ kind: "meeting", id: E.meeting.id })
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
                                e.toDisplayString(e.unref(Ge)(E.meeting.time)) + " · " + e.toDisplayString(e.unref(Ct)[E.meeting.status] || E.meeting.status),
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
                          ], 8, Tg)) : (e.openBlock(), e.createElementBlock("span", Ig, [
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
                        e.createElementVNode("div", Mg, [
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
                            class: e.normalizeClass(["mm-gantt__dia", j(E.meeting.status)]),
                            style: e.normalizeStyle({ insetInlineStart: `${N(E.meeting.day) + c.value / 2}px` }),
                            title: `${E.meeting.title} · ${e.unref(et)(E.meeting.time)}`,
                            role: "img",
                            "aria-label": $.$t("{t}，{d} 开会", { t: E.meeting.title, d: e.unref(Ge)(E.meeting.time) })
                          }, null, 14, Ag)) : e.createCommentVNode("v-if", !0)
                        ])
                      ], 8, wg),
                      e.createCommentVNode(" 任务行 "),
                      f(E) ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        e.renderList(E.tasks, (A) => (e.openBlock(), e.createElementBlock("div", {
                          key: A.id,
                          class: "mm-gantt__row task",
                          "data-test": `mm-gantt-t-${A.id}`
                        }, [
                          e.createElementVNode("div", jg, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-gantt__name task",
                              title: $.$t("打开任务：{t}", { t: A.title }),
                              onClick: (H) => e.unref(Be)({ kind: "task", id: A.id })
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
                            ], 8, Lg)
                          ]),
                          e.createElementVNode("div", Fg, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: e.normalizeClass(["mm-gantt__task", [A.tone, { nodue: A.noDue }]]),
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.start)}px`, width: `${Math.max(c.value, N(A.end) - N(A.start))}px` }),
                              title: T(A),
                              "aria-label": T(A),
                              "data-test": `mm-gantt-bar-${A.id}`,
                              onClick: (H) => e.unref(Be)({ kind: "task", id: A.id })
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
                            ], 14, Pg),
                            A.lateUntil ? (e.openBlock(), e.createElementBlock("i", {
                              key: 0,
                              class: "mm-gantt__late",
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.end)}px`, width: `${N(A.lateUntil) - N(A.end)}px` }),
                              title: $.$t("逾期 {n} 天", { n: A.task.overdueDays }),
                              "data-test": `mm-gantt-late-${A.id}`
                            }, null, 12, Ug)) : e.createCommentVNode("v-if", !0),
                            A.doneDay !== void 0 ? (e.openBlock(), e.createElementBlock("i", {
                              key: 1,
                              class: "mm-gantt__done",
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.doneDay) + c.value / 2}px` }),
                              title: $.$t("完成于 {d}", { d: e.unref(Ge)(A.task.doneAt) }),
                              "aria-hidden": "true"
                            }, null, 12, Og)) : e.createCommentVNode("v-if", !0),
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
                        ], 8, zg))),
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
        Ng,
        e.toDisplayString($.$t("这个项目还没有会议和任务")),
        1
        /* TEXT */
      ))
    ]));
  }
}), qg = /* @__PURE__ */ ue(Rg, [["__scopeId", "data-v-48979b6d"]]), Hg = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, Kg = { class: "mm-rv__head" }, Wg = { class: "mm-rv__meta" }, Gg = { key: 0 }, Yg = { key: 1 }, Jg = {
  key: 2,
  class: "ok"
}, Qg = ["aria-label"], Xg = { key: 0 }, Zg = { class: "mm-rv__hint" }, xg = ["innerHTML"], ey = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(l) {
    const r = l, n = e.computed(() => r.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), i = e.computed(() => It.renderMarkdown(r.report.markdown || ""));
    return (u, o) => (e.openBlock(), e.createElementBlock("article", Hg, [
      e.createElementVNode("header", Kg, [
        e.createElementVNode("div", Wg, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(l.report.kind === "summary" ? u.$t("项目总结报告") : u.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          l.report.periodFrom && l.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            Gg,
            e.toDisplayString(u.$t("统计区间 {a} ~ {b}", { a: e.unref(jt)(l.report.periodFrom), b: e.unref(jt)(l.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("生成于 {t}", { t: e.unref(He)(l.report.generatedAt) })),
            1
            /* TEXT */
          ),
          l.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Yg,
            e.toDisplayString(u.$t("修改于 {t}", { t: e.unref(He)(l.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          l.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Jg,
            e.toDisplayString(u.$t("{who} 于 {t} 审核通过", { who: l.approverName || "—", t: e.unref(He)(l.report.approvedAt) })),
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
              e.toDisplayString(e.unref(qe)(n.value.completionRate)) + "%",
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
          n.value.cancelled ? (e.openBlock(), e.createElementBlock("li", Xg, [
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
        ], 8, Qg),
        e.createElementVNode("p", Zg, [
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
        innerHTML: i.value
      }, null, 8, xg)
    ]));
  }
}), Bl = /* @__PURE__ */ ue(ey, [["__scopeId", "data-v-776da457"]]), ty = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, ly = { class: "mm-prp__bar" }, ny = { class: "ss-muted" }, ay = ["disabled"], oy = {
  key: 0,
  class: "ss-note warn"
}, sy = {
  key: 1,
  class: "ss-note danger"
}, ry = {
  key: 2,
  class: "ss-empty"
}, iy = { class: "mm-prp__stack" }, cy = ["disabled", "aria-label"], dy = ["aria-label"], my = ["tabindex", "aria-selected", "data-id", "data-test", "onClick"], uy = ["disabled", "aria-label"], py = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = $e.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.ref(0), d = e.ref(""), s = e.ref(null);
    let N = null;
    const y = e.computed(() => {
      const h = [...n.project.weeklyReports ?? []];
      return s.value && !h.some(($) => $.id === s.value.id) && h.push(s.value), h.sort(($, V) => V.generatedAt - $.generatedAt);
    }), g = e.computed(() => y.value.find((h) => h.id === d.value) ?? y.value[0] ?? null), b = e.computed(() => ve.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [n.project.id, n.focusReportId], () => {
      d.value = n.focusReportId && y.value.some((h) => h.id === n.focusReportId) ? n.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => n.project.id, () => {
      s.value = null, c.value = "";
    });
    const S = e.ref(null), p = e.reactive({ left: !1, right: !1 });
    function v() {
      const h = S.value;
      if (!h) {
        p.left = !1, p.right = !1;
        return;
      }
      const $ = h.scrollWidth - h.clientWidth, V = Math.abs(h.scrollLeft), E = getComputedStyle(h).direction === "rtl", A = V <= 1, H = V >= $ - 1;
      p.left = $ > 1 && (E ? !H : !A), p.right = $ > 1 && (E ? !A : !H);
    }
    function f(h) {
      const $ = S.value;
      $ && $.scrollBy({ left: h * Math.max(160, $.clientWidth * 0.8), behavior: "smooth" });
    }
    function L(h) {
      const $ = S.value;
      !$ || $.scrollWidth <= $.clientWidth || Math.abs(h.deltaY) <= Math.abs(h.deltaX) || ($.scrollLeft += h.deltaY, h.preventDefault());
    }
    function j(h) {
      e.nextTick(() => {
        S.value?.querySelector(`[data-id="${CSS.escape(h)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    }
    function w(h) {
      d.value = h, j(h);
    }
    function T(h) {
      const $ = y.value;
      if (!$.length) return;
      const V = S.value ? getComputedStyle(S.value).direction === "rtl" : !1, E = Math.max(0, $.findIndex((H) => H.id === g.value?.id));
      let A = E;
      if (h.key === "ArrowRight") A = V ? E - 1 : E + 1;
      else if (h.key === "ArrowLeft") A = V ? E + 1 : E - 1;
      else if (h.key === "Home") A = 0;
      else if (h.key === "End") A = $.length - 1;
      else return;
      h.preventDefault(), A = Math.max(0, Math.min($.length - 1, A)), w($[A].id), e.nextTick(() => S.value?.querySelector(`[data-id="${CSS.escape($[A].id)}"]`)?.focus());
    }
    const z = typeof ResizeObserver < "u" ? new ResizeObserver(() => v()) : null;
    e.watch(S, (h, $) => {
      $ && z?.unobserve($), h && z?.observe(h), v();
    }), e.onMounted(v), e.watch(() => y.value.length, () => {
      e.nextTick(v);
    }), e.watch(() => g.value?.id, (h) => {
      h && j(h);
    });
    async function q() {
      o.value = !0, c.value = "", a.value = 0;
      const h = Date.now();
      N = setInterval(() => {
        a.value = Math.floor((Date.now() - h) / 1e3);
      }, 1e3);
      try {
        const $ = await le("project.report.generate", { id: n.project.id });
        $?.id && (s.value = $, d.value = $.id), u.success(t.t("进度报告已生成")), i("changed");
      } catch ($) {
        c.value = oe.errorMessage($);
      } finally {
        o.value = !1, N && clearInterval(N), N = null;
      }
    }
    return e.onBeforeUnmount(() => {
      N && clearInterval(N), z?.disconnect();
    }), (h, $) => (e.openBlock(), e.createElementBlock("div", ty, [
      e.createElementVNode("div", ly, [
        e.createElementVNode(
          "p",
          ny,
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
          disabled: o.value,
          "data-test": "mm-report-generate",
          onClick: q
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
            e.toDisplayString(o.value ? h.$t("生成中… {s} 秒", { s: a.value }) : h.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, ay)) : e.createCommentVNode("v-if", !0)
      ]),
      o.value && a.value > 60 ? (e.openBlock(), e.createElementBlock("p", oy, [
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
      c.value ? (e.openBlock(), e.createElementBlock("p", sy, [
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
      y.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          e.createCommentVNode(" 上下结构（2026-12-02）：上面一行日期卡片，超出一行左右滚动选择；下面是选中的报告 "),
          e.createElementVNode("div", iy, [
            e.createElementVNode(
              "div",
              {
                class: e.normalizeClass(["mm-prp__strip", { overflow: p.left || p.right }])
              },
              [
                p.left || p.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !p.left,
                  "aria-label": h.$t("向左滚动"),
                  "data-test": "mm-report-prev",
                  onClick: $[0] || ($[0] = (V) => f(-1))
                }, [...$[5] || ($[5] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-left-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, cy)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  ref_key: "listEl",
                  ref: S,
                  class: "mm-prp__list",
                  role: "listbox",
                  "aria-orientation": "horizontal",
                  "aria-label": h.$t("进度报告列表"),
                  onScrollPassive: v,
                  onWheel: L,
                  onKeydown: T
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(y.value, (V) => (e.openBlock(), e.createElementBlock("li", {
                      key: V.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        tabindex: V.id === g.value?.id ? 0 : -1,
                        "aria-selected": V.id === g.value?.id,
                        class: e.normalizeClass({ on: V.id === g.value?.id }),
                        "data-id": V.id,
                        "data-test": `mm-report-${V.id}`,
                        onClick: (E) => w(V.id)
                      }, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(V.periodFrom && V.periodTo ? `${e.unref(Ge)(V.periodFrom)} ~ ${e.unref(Ge)(V.periodTo)}` : e.unref(He)(V.generatedAt)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(h.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(qe)(V.stats?.completionRate), n: V.stats?.overdue ?? 0 })),
                          1
                          /* TEXT */
                        )
                      ], 10, my)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, dy),
                p.left || p.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !p.right,
                  "aria-label": h.$t("向右滚动"),
                  "data-test": "mm-report-next",
                  onClick: $[1] || ($[1] = (V) => f(1))
                }, [...$[6] || ($[6] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, uy)) : e.createCommentVNode("v-if", !0)
              ],
              2
              /* CLASS */
            ),
            g.value ? (e.openBlock(), e.createBlock(Bl, {
              key: 0,
              report: g.value
            }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
          ])
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        ry,
        e.toDisplayString(h.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), vy = /* @__PURE__ */ ue(py, [["__scopeId", "data-v-04251c77"]]), ky = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, gy = {
  key: 0,
  class: "ss-note danger"
}, yy = {
  key: 1,
  class: "ss-empty"
}, fy = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, $y = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, Ny = ["disabled"], Vy = {
  key: 0,
  class: "ss-note info"
}, Ey = {
  key: 1,
  class: "mm-psm__bar"
}, by = { class: "ss-muted" }, hy = ["disabled"], _y = ["disabled"], By = ["disabled"], Sy = { class: "ss-muted" }, wy = ["disabled"], Dy = ["disabled"], Cy = {
  key: 2,
  class: "ss-note info"
}, Ty = {
  key: 3,
  class: "ss-note ok"
}, Iy = ["aria-label"], My = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectSummary",
  props: {
    project: {},
    can: {},
    members: { default: () => [] },
    generating: { type: Boolean, default: !1 },
    isOwner: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = Ae.useDialog(), o = $e.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.ref(""), s = e.ref(!1), N = e.ref(""), y = e.ref(Date.now());
    let g = null;
    const b = e.computed(() => n.project.summary ?? null), S = e.computed(() => n.members?.find((T) => T.id === b.value?.approvedBy)?.name || ""), p = e.computed(() => {
      const T = n.project.closeCheck?.at, z = T ? Math.max(0, Math.floor((y.value - T) / 1e3)) : 0;
      return T ? z > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(z / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: z }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => n.project.id, () => {
      s.value = !1, d.value = "";
    }), e.onMounted(() => {
      g = setInterval(() => {
        y.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      g && clearInterval(g);
    });
    async function v(T, z, q, h) {
      c.value = !0, a.value = T, d.value = "";
      try {
        return await le(z, q), o.success(h), i("changed"), !0;
      } catch ($) {
        return d.value = oe.errorMessage($), !1;
      } finally {
        c.value = !1, a.value = "";
      }
    }
    function f() {
      N.value = b.value?.markdown ?? "", s.value = !0;
    }
    async function L() {
      await v("save", "project.summary.save", { id: n.project.id, markdown: N.value }, t.t("总结报告已保存")) && (s.value = !1);
    }
    async function j(T) {
      T && !await u.confirm({
        title: t.t("重新生成总结报告"),
        message: b.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!b.value?.editedAt
      }) || await v("regen", "project.summary.regenerate", { id: n.project.id }, t.t("总结报告已重新生成"));
    }
    async function w() {
      await u.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await v("approve", "project.summary.approve", { id: n.project.id }, t.t("项目已归档"));
    }
    return (T, z) => (e.openBlock(), e.createElementBlock("div", ky, [
      d.value ? (e.openBlock(), e.createElementBlock("p", gy, [
        z[4] || (z[4] = e.createElementVNode(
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
        yy,
        e.toDisplayString(T.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : b.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          l.generating ? (e.openBlock(), e.createElementBlock("p", Vy, [
            z[8] || (z[8] = e.createElementVNode(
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
          l.project.status === "closing" && l.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", Ey, [
            s.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  Sy,
                  e.toDisplayString(T.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
                  1
                  /* TEXT */
                ),
                z[11] || (z[11] = e.createElementVNode(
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
                  onClick: z[2] || (z[2] = (q) => s.value = !1)
                }, e.toDisplayString(T.$t("取消")), 9, wy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || !N.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: L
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
                    e.toDisplayString(T.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, Dy)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  by,
                  e.toDisplayString(T.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
                  1
                  /* TEXT */
                ),
                z[10] || (z[10] = e.createElementVNode(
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
                  onClick: f
                }, [
                  z[9] || (z[9] = e.createElementVNode(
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
                ], 8, hy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-regen",
                  onClick: z[1] || (z[1] = (q) => j(!0))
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
                    e.toDisplayString(T.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, _y),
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
                      class: e.normalizeClass(c.value && a.value === "approve" ? "ri-loader-4-line spin" : "ri-checkbox-circle-line")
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
                ], 8, By)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : l.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", Cy, [
            z[12] || (z[12] = e.createElementVNode(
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
          ])) : l.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", Ty, [
            z[13] || (z[13] = e.createElementVNode(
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
          s.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": z[3] || (z[3] = (q) => N.value = q),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": T.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, Iy)), [
            [e.vModelText, N.value]
          ]) : (e.openBlock(), e.createBlock(Bl, {
            key: 5,
            report: b.value,
            "approver-name": S.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          l.generating || c.value && a.value === "regen" ? (e.openBlock(), e.createElementBlock("div", fy, [
            z[5] || (z[5] = e.createElementVNode(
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
                e.toDisplayString(p.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", $y, [
            z[7] || (z[7] = e.createElementVNode(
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
                e.toDisplayString(l.isOwner ? T.$t("上次生成可能没成功，点「重新生成」再试一次") : T.$t("等项目负责人重新生成")),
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
              onClick: z[0] || (z[0] = (q) => j(!1))
            }, [
              z[6] || (z[6] = e.createElementVNode(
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
            ], 8, Ny)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), Ay = /* @__PURE__ */ ue(My, [["__scopeId", "data-v-a7ff6e93"]]), Sl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!Sl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const Dt = Sl.default, zy = { class: "mm-pp" }, jy = {
  key: 0,
  class: "mm-pp__chosen"
}, Ly = ["aria-label", "onClick"], Fy = { key: 1 }, Py = { class: "mm-pp__search" }, Uy = ["placeholder"], Oy = ["aria-multiselectable"], Ry = { class: "mm-pp__dept" }, qy = ["aria-selected", "disabled", "data-test", "onClick"], Hy = { key: 0 }, Ky = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Wy = {
  key: 0,
  class: "mm-pp__empty"
}, Gy = /* @__PURE__ */ e.defineComponent({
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
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.ref(""), o = e.computed(() => {
      const g = n.modelValue;
      return Array.isArray(g) ? g : g ? [g] : [];
    }), c = (g) => o.value.includes(g), a = (g) => n.depts.find((b) => b.id === g)?.name || "", d = e.computed(() => n.people.filter((g) => !g.left)), s = e.computed(() => o.value.map((g) => n.people.find((b) => b.id === g)).filter((g) => !!g)), N = e.computed(() => {
      const g = [], b = /* @__PURE__ */ new Map();
      for (const S of d.value) {
        if (!Ut(S, a(S.deptId), u.value)) continue;
        const p = b.get(S.deptId) ?? [];
        p.push(S), b.set(S.deptId, p);
      }
      for (const S of n.depts) {
        const p = b.get(S.id);
        p?.length && g.push({ id: S.id, name: S.name, people: p }), b.delete(S.id);
      }
      for (const [S, p] of b) g.push({ id: S, name: a(S) || "—", people: p });
      return g;
    });
    function y(g) {
      if (!n.multiple) {
        i("update:modelValue", g);
        return;
      }
      if (c(g)) {
        if (n.locked?.includes(g)) return;
        i("update:modelValue", o.value.filter((b) => b !== g));
      } else
        i("update:modelValue", [...o.value, g]);
    }
    return (g, b) => (e.openBlock(), e.createElementBlock("div", zy, [
      l.multiple && s.value.length ? (e.openBlock(), e.createElementBlock("div", jy, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(s.value, (S) => (e.openBlock(), e.createElementBlock("span", {
            key: S.id,
            class: "mm-pp__chip"
          }, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ background: e.unref(fe)(S.name).color }),
                "aria-hidden": "true"
              },
              e.toDisplayString(e.unref(fe)(S.name).text),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(S.name) + " ",
              1
              /* TEXT */
            ),
            l.locked?.includes(S.id) ? (e.openBlock(), e.createElementBlock(
              "em",
              Fy,
              e.toDisplayString(l.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": g.$t("移除 {name}", { name: S.name }),
              onClick: (p) => y(S.id)
            }, [...b[1] || (b[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Ly))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Py, [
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
          "onUpdate:modelValue": b[0] || (b[0] = (S) => u.value = S),
          type: "search",
          placeholder: g.$t("搜索姓名、部门")
        }, null, 8, Uy), [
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
          e.renderList(N.value, (S) => (e.openBlock(), e.createElementBlock("li", {
            key: S.id
          }, [
            e.createElementVNode(
              "p",
              Ry,
              e.toDisplayString(S.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(S.people, (p) => (e.openBlock(), e.createElementBlock("button", {
                key: p.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: c(p.id) }]),
                "aria-selected": c(p.id),
                disabled: l.locked?.includes(p.id) && c(p.id),
                "data-test": `mm-pp-${p.id}`,
                onClick: (v) => y(p.id)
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
                  Hy,
                  e.toDisplayString(p.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                c(p.id) ? (e.openBlock(), e.createElementBlock("b", Ky)) : e.createCommentVNode("v-if", !0)
              ], 10, qy))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        N.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          Wy,
          e.toDisplayString(g.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, Oy)
    ]));
  }
}), Je = /* @__PURE__ */ ue(Gy, [["__scopeId", "data-v-60f28bb6"]]), Yy = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, Jy = { class: "ss-muted" }, Qy = {
  key: 0,
  class: "ss-muted"
}, Xy = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, Zy = ["disabled"], xy = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectMembersDialog",
  props: {
    open: { type: Boolean },
    projectId: {},
    ownerId: {},
    memberIds: {},
    members: {}
  },
  emits: ["close", "saved"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.ref([]), o = e.ref([]), c = e.ref([]), a = e.ref(!1), d = e.ref(""), s = e.computed(() => c.value.length !== n.memberIds.length || c.value.some((g) => !n.memberIds.includes(g))), N = e.computed(() => n.memberIds.filter((g) => !c.value.includes(g)).map((g) => u.value.find((b) => b.id === g)?.name || n.members?.find((b) => b.id === g)?.name || g));
    e.watch(() => n.open, async (g) => {
      if (g) {
        c.value = [...n.memberIds], d.value = "";
        try {
          const b = await le("people.list"), S = (n.members ?? []).filter((p) => !(b?.people ?? []).some((v) => v.id === p.id)).map((p) => ({ ...p, left: !1 }));
          u.value = [...b?.people ?? [], ...S], o.value = b?.depts ?? [];
        } catch (b) {
          d.value = oe.errorMessage(b);
        }
      }
    }, { immediate: !0 });
    async function y() {
      a.value = !0, d.value = "";
      try {
        const g = [.../* @__PURE__ */ new Set([n.ownerId, ...c.value])], b = await le("project.members", { id: n.projectId, memberIds: g });
        i("saved", b);
      } catch (g) {
        d.value = oe.errorMessage(g);
      } finally {
        a.value = !1;
      }
    }
    return (g, b) => (e.openBlock(), e.createBlock(Dt, {
      open: l.open,
      title: g.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: b[2] || (b[2] = (S) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: b[1] || (b[1] = (S) => i("close"))
          },
          e.toDisplayString(g.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !s.value,
          "data-test": "mm-pm-save",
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
            e.toDisplayString(g.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, Zy)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Yy, [
          e.createElementVNode(
            "p",
            Jy,
            e.toDisplayString(g.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(Je, {
            modelValue: c.value,
            "onUpdate:modelValue": b[0] || (b[0] = (S) => c.value = S),
            people: u.value,
            depts: o.value,
            locked: [l.ownerId],
            "locked-hint": g.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          N.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            Qy,
            e.toDisplayString(g.$t("将移除：{names}", { names: N.value.join(g.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          d.value ? (e.openBlock(), e.createElementBlock("p", Xy, [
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
}), ef = /* @__PURE__ */ ue(xy, [["__scopeId", "data-v-a1802897"]]), tf = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, lf = {
  key: 0,
  class: "mm-pd__loading"
}, nf = {
  key: 1,
  class: "ss-note danger"
}, af = { class: "mm-pd__head" }, of = { class: "mm-pd__titlerow" }, sf = ["title"], rf = ["aria-label"], cf = ["aria-current"], df = ["aria-label", "aria-expanded"], mf = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, uf = ["disabled"], pf = ["disabled"], vf = { class: "mm-pd__metarow" }, kf = { class: "mm-pd__meta" }, gf = ["aria-label"], yf = ["title", "aria-label"], ff = ["title"], $f = {
  key: 0,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, Nf = ["aria-label"], Vf = { class: "ss-muted" }, Ef = { class: "mm-block-list" }, bf = { class: "t" }, hf = ["onClick"], _f = {
  class: "mm-pd__tabs",
  role: "tablist"
}, Bf = ["aria-selected", "data-test", "onClick"], Sf = { key: 0 }, ol = 10, wf = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = Ae.useDialog(), o = $e.useNotificationStore(), c = e.ref(null), a = e.ref(!1), d = e.ref(!1), s = e.ref(""), N = e.ref("gantt"), y = e.ref(""), g = e.ref(null), b = e.ref(!1), S = e.ref(!1), p = e.ref(null), v = e.computed(() => c.value?.project ?? null), f = e.computed(() => v.value ? Gr(v.value.status) : 0), L = e.computed(() => !!v.value && v.value.ownerId === ve.value?.me.person?.id), j = e.computed(() => [
      { key: "gantt", title: t.t("甘特图"), count: void 0 },
      { key: "reports", title: t.t("进度报告"), count: v.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]), w = t.listSeparator(), T = e.computed(() => {
      const W = c.value?.members ?? [], M = v.value?.ownerId;
      return [...W.filter((_) => _.id === M), ...W.filter((_) => _.id !== M)];
    }), z = e.computed(() => T.value.length > ol ? T.value.slice(0, ol - 1) : T.value), q = e.computed(() => T.value.slice(z.value.length));
    let h = 0, $ = !1;
    async function V() {
      const W = n.projectId;
      if (!W) return;
      const M = ++h;
      a.value = !0;
      try {
        const _ = await le("project.get", { id: W });
        if ($ || M !== h || W !== n.projectId) return;
        c.value = _, i("role", Wr(_.project, ve.value?.me.person?.id)), s.value = "";
      } catch (_) {
        !$ && M === h && (s.value = oe.errorMessage(_));
      } finally {
        !$ && M === h && (a.value = !1);
      }
    }
    e.watch(() => n.projectId, () => {
      c.value = null, g.value = null, b.value = !1, S.value = !1, y.value = "", N.value = "gantt", V();
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      V();
    }), e.watch(() => n.focus?.seq, () => {
      n.focus && (N.value = n.focus.tab, y.value = n.focus.reportId || "");
    }, { immediate: !0 });
    async function E() {
      if (!v.value || d.value) return;
      const W = v.value.id;
      if (!(!await u.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || $ || n.projectId !== W)) {
        d.value = !0, s.value = "";
        try {
          const _ = await le("project.close", { id: W });
          if ($) return;
          if (n.projectId !== W) {
            i("changed");
            return;
          }
          _?.ok ? (g.value = null, o.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), N.value = "summary") : g.value = Jr(_?.items), await V(), i("changed");
        } catch (_) {
          !$ && n.projectId === W && (s.value = oe.errorMessage(_));
        } finally {
          $ || (d.value = !1);
        }
      }
    }
    async function A() {
      await V(), i("changed");
    }
    async function H() {
      S.value = !1, o.success(t.t("成员已更新")), await V(), i("changed");
    }
    function Y(W) {
      b.value && p.value && !p.value.contains(W.target) && (b.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", Y)), e.onBeforeUnmount(() => {
      $ = !0, document.removeEventListener("click", Y);
    }), (W, M) => (e.openBlock(), e.createElementBlock("section", tf, [
      a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", lf, [
        M[5] || (M[5] = e.createElementVNode(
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
      s.value ? (e.openBlock(), e.createElementBlock("p", nf, [
        M[6] || (M[6] = e.createElementVNode(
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
      c.value && v.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", af, [
            e.createElementVNode("div", of, [
              e.createElementVNode("h3", {
                title: v.value.desc || void 0
              }, e.toDisplayString(v.value.name), 9, sf),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(Yr)(v.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(ct)[v.value.status]),
                3
                /* TEXT, CLASS */
              ),
              M[11] || (M[11] = e.createElementVNode(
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
                  e.renderList(e.unref(Vl), (_, J) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: _ },
                    [
                      J > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: J <= f.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: J < f.value, on: J === f.value }]),
                        "aria-current": J === f.value ? "step" : void 0
                      }, [
                        M[7] || (M[7] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(ct)[_]),
                          1
                          /* TEXT */
                        )
                      ], 10, cf)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, rf),
              e.createElementVNode(
                "div",
                {
                  ref_key: "moreEl",
                  ref: p,
                  class: "mm-more"
                },
                [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "mm-more__btn",
                    "aria-label": W.$t("更多"),
                    "aria-expanded": b.value,
                    "data-test": "mm-project-more",
                    onClick: M[0] || (M[0] = e.withModifiers((_) => b.value = !b.value, ["stop"]))
                  }, [...M[8] || (M[8] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, df),
                  b.value ? (e.openBlock(), e.createElementBlock("div", mf, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !c.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: M[1] || (M[1] = (_) => {
                        b.value = !1, S.value = !0;
                      })
                    }, [
                      M[9] || (M[9] = e.createElementVNode(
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
                    ], 8, uf),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: M[2] || (M[2] = (_) => {
                        b.value = !1, V();
                      })
                    }, [
                      M[10] || (M[10] = e.createElementVNode(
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
              c.value.can.close && v.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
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
              ], 8, pf)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 负责人 / 成员数 / 创建时间 + 成员头像（2026-12-02 从概览挪上来） "),
            e.createElementVNode("div", vf, [
              e.createElementVNode(
                "p",
                kf,
                e.toDisplayString(W.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: c.value.ownerName, n: c.value.members.length, date: e.unref(jt)(v.value.createdAt) })),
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
                  e.renderList(z.value, (_) => (e.openBlock(), e.createElementBlock("i", {
                    key: _.id,
                    role: "listitem",
                    class: e.normalizeClass({ owner: _.id === v.value.ownerId }),
                    style: e.normalizeStyle({ background: e.unref(fe)(_.name).color }),
                    title: _.id === v.value.ownerId ? W.$t("{name}（负责人）", { name: _.name }) : _.name,
                    "aria-label": _.name
                  }, e.toDisplayString(e.unref(fe)(_.name).text), 15, yf))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                q.value.length ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  role: "listitem",
                  class: "more",
                  title: q.value.map((_) => _.name).join(e.unref(w)),
                  "data-test": "mm-project-members-more"
                }, "+" + e.toDisplayString(q.value.length), 9, ff)) : e.createCommentVNode("v-if", !0)
              ], 8, gf)) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          g.value ? (e.openBlock(), e.createElementBlock("section", $f, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(W.$t("结项检查未通过，还有 {n} 项未完成", { n: g.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": W.$t("关闭"),
                onClick: M[3] || (M[3] = (_) => g.value = null)
              }, [...M[12] || (M[12] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Nf)
            ]),
            e.createElementVNode(
              "p",
              Vf,
              e.toDisplayString(W.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", Ef, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(g.value, (_) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${_.kind}-${_.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(kt)(_, c.value.tasks, { canArbitrate: !!c.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(kt)(_, c.value.tasks, { canArbitrate: !!c.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", bf, [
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
                    onClick: (J) => e.unref(Be)(e.unref(kt)(_, c.value.tasks, { canArbitrate: !!c.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(kt)(_, c.value.tasks, { canArbitrate: !!c.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    M[13] || (M[13] = e.createElementVNode(
                      "i",
                      { class: "ri-arrow-right-s-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, hf)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("nav", _f, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(j.value, (_) => (e.openBlock(), e.createElementBlock("button", {
                key: _.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === _.key,
                class: e.normalizeClass({ on: N.value === _.key }),
                "data-test": `mm-pd-tab-${_.key}`,
                onClick: (J) => N.value = _.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(_.title),
                  1
                  /* TEXT */
                ),
                _.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  Sf,
                  e.toDisplayString(_.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, Bf))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          N.value === "gantt" ? (e.openBlock(), e.createBlock(qg, {
            key: 1,
            meetings: c.value.meetings,
            tasks: c.value.tasks
          }, null, 8, ["meetings", "tasks"])) : N.value === "reports" ? (e.openBlock(), e.createBlock(vy, {
            key: 2,
            project: v.value,
            "focus-report-id": y.value,
            "can-generate": c.value.can.generateReport ?? v.value.status !== "archived",
            onChanged: A
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(Ay, {
            key: 3,
            project: v.value,
            can: c.value.can,
            members: c.value.members,
            generating: !!c.value.summaryGenerating,
            "is-owner": L.value,
            onChanged: A
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value && v.value ? (e.openBlock(), e.createBlock(ef, {
        key: 3,
        open: S.value,
        "project-id": v.value.id,
        "owner-id": v.value.ownerId,
        "member-ids": v.value.memberIds,
        members: c.value.members,
        onClose: M[4] || (M[4] = (_) => S.value = !1),
        onSaved: H
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Df = /* @__PURE__ */ ue(wf, [["__scopeId", "data-v-eaf6aae5"]]), Cf = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, Tf = { class: "ss-field" }, If = ["placeholder"], Mf = { class: "ss-field" }, Af = ["placeholder"], zf = { class: "mm-pcd__cols" }, jf = { class: "mm-pcd__f" }, Lf = { class: "mm-pcd__f" }, Ff = { class: "ss-muted" }, Pf = {
  key: 0,
  class: "ss-note danger"
}, Uf = ["disabled"], Of = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.ref([]), o = e.ref([]), c = e.ref(!1), a = e.ref(""), d = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), s = e.computed(() => [.../* @__PURE__ */ new Set([...d.ownerId ? [d.ownerId] : [], ...d.memberIds])]);
    e.watch(() => n.open, async (y) => {
      if (!y) return;
      const g = ve.value?.me.person?.id || "";
      Object.assign(d, { name: "", desc: "", ownerId: g, memberIds: g ? [g] : [] }), a.value = "";
      try {
        const b = await le("people.list");
        u.value = b?.people ?? [], o.value = b?.depts ?? [];
      } catch (b) {
        a.value = oe.errorMessage(b);
      }
    }, { immediate: !0 }), e.watch(() => d.ownerId, (y) => {
      y && !d.memberIds.includes(y) && (d.memberIds = [y, ...d.memberIds]);
    });
    async function N() {
      c.value = !0, a.value = "";
      try {
        const y = await le("project.create", { name: d.name.trim(), desc: d.desc.trim(), ownerId: d.ownerId, memberIds: s.value });
        i("created", y);
      } catch (y) {
        a.value = oe.errorMessage(y);
      } finally {
        c.value = !1;
      }
    }
    return (y, g) => (e.openBlock(), e.createBlock(Dt, {
      open: l.open,
      title: y.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: g[5] || (g[5] = (b) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: g[4] || (g[4] = (b) => i("close"))
          },
          e.toDisplayString(y.$t("取消")),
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
            e.toDisplayString(y.$t("创建项目")),
            1
            /* TEXT */
          )
        ], 8, Uf)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Cf, [
          e.createElementVNode("label", Tf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(y.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": g[0] || (g[0] = (b) => d.name = b),
              type: "text",
              maxlength: "60",
              placeholder: y.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, If), [
              [e.vModelText, d.name]
            ])
          ]),
          e.createElementVNode("label", Mf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(y.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": g[1] || (g[1] = (b) => d.desc = b),
              rows: "3",
              placeholder: y.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, Af), [
              [e.vModelText, d.desc]
            ])
          ]),
          e.createElementVNode("div", zf, [
            e.createElementVNode("div", jf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(y.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(Je, {
                modelValue: d.ownerId,
                "onUpdate:modelValue": g[2] || (g[2] = (b) => d.ownerId = b),
                people: u.value,
                depts: o.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", Lf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(y.$t("项目成员（{n} 人）", { n: s.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(Je, {
                modelValue: d.memberIds,
                "onUpdate:modelValue": g[3] || (g[3] = (b) => d.memberIds = b),
                people: u.value,
                depts: o.value,
                locked: d.ownerId ? [d.ownerId] : [],
                "locked-hint": y.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            Ff,
            e.toDisplayString(y.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          a.value ? (e.openBlock(), e.createElementBlock("p", Pf, [
            g[6] || (g[6] = e.createElementVNode(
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
}), Rf = /* @__PURE__ */ ue(Of, [["__scopeId", "data-v-ed67c1d7"]]), qf = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, Hf = { class: "mm-pagehead" }, Kf = { class: "mm-search" }, Wf = ["placeholder", "aria-label"], Gf = { class: "mm-pagehead__right" }, Yf = ["aria-label"], Jf = ["aria-selected", "data-test", "onClick"], Qf = {
  key: 0,
  class: "ss-note danger"
}, Xf = { class: "mm-projects__grid" }, Zf = { class: "mm-plist" }, xf = {
  key: 0,
  class: "mm-plist__empty"
}, e1 = {
  key: 1,
  class: "mm-plist__empty"
}, t1 = ["data-test", "onClick"], l1 = { class: "mm-pcard__top" }, n1 = {
  key: 0,
  class: "mm-pcard__over"
}, a1 = { class: "mm-pcard__bot" }, o1 = { class: "mm-bar" }, s1 = { class: "owner" }, r1 = { class: "mm-plist__foot" }, i1 = { class: "mm-projects__detail" }, c1 = {
  key: 1,
  class: "mm-projects__none"
}, d1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(l, { expose: r, emit: n }) {
    const i = ["active", "closing", "archived"], u = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, o = $e.useNotificationStore(), c = e.ref([]), a = e.ref("active"), d = e.ref(""), s = e.ref(""), N = e.ref(0), y = e.ref(null), g = e.ref(!1), b = e.ref(!1), S = e.ref(""), p = n;
    function v(_) {
      Vt.value = _, p("role", _);
    }
    e.watch(s, (_) => {
      _ || v("");
    });
    const f = e.computed(() => Object.fromEntries(i.map((_) => [_, c.value.filter((J) => J.status === _).length]))), L = e.computed(() => {
      const _ = d.value.trim().toLowerCase();
      return c.value.filter((J) => J.status === a.value && (!_ || `${J.name} ${J.ownerName}`.toLowerCase().includes(_)));
    }), j = (_) => typeof _.rate == "number" && Number.isFinite(_.rate) ? qe(_.rate) : $l(_.done, _.total);
    async function w() {
      b.value = !0;
      try {
        const _ = await le("project.list", {});
        c.value = Array.isArray(_) ? _ : [], S.value = "", z();
      } catch (_) {
        S.value = oe.errorMessage(_);
      } finally {
        b.value = !1;
      }
    }
    let T = !0;
    function z() {
      const _ = c.value.find((J) => J.id === s.value);
      if (_) {
        _.status !== a.value && (a.value = _.status);
        return;
      }
      if (!(s.value && y.value)) {
        if (T && !f.value[a.value]) {
          const J = i.find((ne) => f.value[ne] > 0);
          J && (a.value = J);
        }
        T = !1, s.value = L.value[0]?.id ?? "";
      }
    }
    e.watch(a, () => {
      L.value.some((_) => _.id === s.value) || (s.value = L.value[0]?.id ?? "");
    });
    function q(_) {
      s.value = _, y.value = null;
    }
    async function h(_) {
      if (c.value.some((J) => J.id === _)) return _;
      for (const J of c.value)
        try {
          const ne = await le("project.get", { id: J.id });
          if (ne?.project?.weeklyReports?.some((re) => re.id === _) || ne?.project?.summary?.id === _) return J.id;
        } catch {
        }
      return "";
    }
    async function $() {
      const _ = Fe.value;
      if (_.tab !== "projects") return;
      const J = Qr(_.link);
      if (!J) return;
      let ne = J.projectId || "", re = J.reportId;
      if (_.link?.kind === "report" && !_.link.anchor && (ne = await h(_.link.id), ne === _.link.id && (re = void 0)), !ne) {
        o.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const R = c.value.find((P) => P.id === ne);
      R && (a.value = R.status), d.value = "", s.value = ne, y.value = { tab: J.tab, reportId: re, seq: _.seq };
    }
    e.watch(() => Fe.value.seq, () => {
      $();
    });
    async function V(_) {
      g.value = !1, o.success(t.t("项目已创建")), a.value = "active", d.value = "", await w(), _?.id && q(_.id);
    }
    let E = null, A = null, H = 0;
    function Y() {
      E && clearTimeout(E), E = setTimeout(() => {
        E = null, H = Date.now(), w(), N.value += 1;
      }, 250);
    }
    function W() {
      E || Date.now() - H < 800 || Y();
    }
    r({ refresh: W });
    let M = !1;
    return e.onMounted(async () => {
      H = Date.now(), await w(), !M && (await $(), !M && (A = Re((_) => {
        _.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(_.scope) || Y();
      })));
    }), e.onBeforeUnmount(() => {
      M = !0, A?.(), A = null, E && clearTimeout(E), Vt.value = "";
    }), (_, J) => (e.openBlock(), e.createElementBlock("div", qf, [
      e.createCommentVNode(" 顶栏（2026-12-02）：去掉「项目」标题；搜索对齐左侧项目列表，状态筛选对齐右侧详情 "),
      e.createElementVNode("header", Hf, [
        e.createElementVNode("label", Kf, [
          J[4] || (J[4] = e.createElementVNode(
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
            "onUpdate:modelValue": J[0] || (J[0] = (ne) => d.value = ne),
            type: "search",
            placeholder: _.$t("搜索项目"),
            "aria-label": _.$t("搜索项目"),
            "data-test": "mm-projects-search"
          }, null, 8, Wf), [
            [e.vModelText, d.value]
          ])
        ]),
        e.createElementVNode("div", Gf, [
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": _.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(i, (ne) => e.createElementVNode("button", {
                key: ne,
                type: "button",
                role: "tab",
                "aria-selected": a.value === ne,
                class: e.normalizeClass({ on: a.value === ne }),
                "data-test": `mm-projects-filter-${ne}`,
                onClick: (re) => a.value = ne
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(ct)[ne]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(f.value[ne]),
                  1
                  /* TEXT */
                )
              ], 10, Jf)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, Yf),
          J[6] || (J[6] = e.createElementVNode(
            "span",
            { class: "grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(ve)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            "data-test": "mm-project-new",
            onClick: J[1] || (J[1] = (ne) => g.value = !0)
          }, [
            J[5] || (J[5] = e.createElementVNode(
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
      S.value ? (e.openBlock(), e.createElementBlock("p", Qf, [
        J[7] || (J[7] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(S.value),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Xf, [
        e.createElementVNode("aside", Zf, [
          b.value && !c.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            xf,
            e.toDisplayString(_.$t("加载中…")),
            1
            /* TEXT */
          )) : L.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            e1,
            e.toDisplayString(d.value ? _.$t("没有匹配的项目") : u[a.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(L.value, (ne) => (e.openBlock(), e.createElementBlock("button", {
              key: ne.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: ne.id === s.value }]),
              "data-test": `mm-project-card-${ne.id}`,
              onClick: (re) => q(ne.id)
            }, [
              e.createElementVNode("span", l1, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(ne.name),
                  1
                  /* TEXT */
                ),
                ne.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  n1,
                  e.toDisplayString(_.$t("逾期 {n}", { n: ne.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", a1, [
                e.createElementVNode("i", o1, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${j(ne)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(j(ne)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  s1,
                  e.toDisplayString(ne.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, t1))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            r1,
            e.toDisplayString(_.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", i1, [
          s.value ? (e.openBlock(), e.createBlock(Df, {
            key: 0,
            "project-id": s.value,
            "refresh-seq": N.value,
            focus: y.value,
            onChanged: w,
            onRole: v
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", c1, [
            J[9] || (J[9] = e.createElementVNode(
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
            !c.value.length && e.unref(ve)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: J[2] || (J[2] = (ne) => g.value = !0)
            }, [
              J[8] || (J[8] = e.createElementVNode(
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
      e.createVNode(Rf, {
        open: g.value,
        onClose: J[3] || (J[3] = (ne) => g.value = !1),
        onCreated: V
      }, null, 8, ["open"])
    ]));
  }
}), m1 = /* @__PURE__ */ ue(d1, [["__scopeId", "data-v-952ccf24"]]), u1 = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, p1 = { class: "mm-rec__tip" }, v1 = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, k1 = { class: "mm-rec__bar" }, g1 = ["disabled"], y1 = {
  key: 0,
  class: "mm-rec__dot"
}, f1 = { class: "mm-rec__meter" }, $1 = {
  key: 0,
  class: "ss-note warn"
}, N1 = ["src"], V1 = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, sl = 10, E1 = 15, b1 = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(l, { emit: r }) {
    const n = r, i = e.ref("idle"), u = e.ref(0), o = e.ref(0), c = e.ref(""), a = e.ref("");
    let d = null, s = null, N = [], y = null, g = 0, b = null, S = 0;
    function p() {
      y && (clearInterval(y), y = null), g && (cancelAnimationFrame(g), g = 0);
      try {
        d?.getTracks().forEach((w) => w.stop());
      } catch {
      }
      d = null;
      try {
        b?.close();
      } catch {
      }
      b = null, o.value = 0;
    }
    function v() {
      for (const w of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(w)) return w;
        } catch {
        }
      return "";
    }
    async function f() {
      c.value = "", a.value && (URL.revokeObjectURL(a.value), a.value = ""), n("reset");
      try {
        d = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (T) {
        c.value = T?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: T?.message || "-" }), p();
        return;
      }
      const w = v();
      try {
        s = w ? new MediaRecorder(d, { mimeType: w }) : new MediaRecorder(d);
      } catch (T) {
        c.value = t.t("这台电脑不支持录音：{p0}", { p0: T?.message || "-" }), p();
        return;
      }
      N = [], s.ondataavailable = (T) => {
        T.data && T.data.size && N.push(T.data);
      }, s.onstop = () => void j(s?.mimeType || w);
      try {
        b = new AudioContext();
        const T = b.createAnalyser();
        T.fftSize = 1024, b.createMediaStreamSource(d).connect(T);
        const z = new Uint8Array(T.fftSize), q = () => {
          T.getByteTimeDomainData(z);
          let h = 0;
          for (const $ of z) h = Math.max(h, Math.abs($ - 128));
          o.value = Math.min(100, Math.round(h / 128 * 140)), g = requestAnimationFrame(q);
        };
        q();
      } catch {
      }
      S = Date.now(), u.value = 0, i.value = "recording", s.start(250), y = setInterval(() => {
        u.value = Math.floor((Date.now() - S) / 1e3), u.value >= E1 && L();
      }, 200);
    }
    function L() {
      s && s.state !== "inactive" && s.stop(), y && (clearInterval(y), y = null);
    }
    async function j(w) {
      const T = Math.round((Date.now() - S) / 100) / 10;
      p(), i.value = "done", u.value = Math.round(T);
      const z = new Blob(N, { type: w || "audio/webm" });
      if (!z.size) {
        c.value = t.t("没有录到声音，请重录");
        return;
      }
      a.value = URL.createObjectURL(z);
      const q = new Uint8Array(await z.arrayBuffer());
      let h = "";
      for (let V = 0; V < q.length; V += 32768) h += String.fromCharCode(...q.subarray(V, V + 32768));
      const $ = /ogg/.test(w) ? "ogg" : /mp4/.test(w) ? "m4a" : "webm";
      n("recorded", { data: btoa(h), ext: $, seconds: T });
    }
    return e.onBeforeUnmount(() => {
      try {
        s && s.state !== "inactive" && s.stop();
      } catch {
      }
      p(), a.value && URL.revokeObjectURL(a.value);
    }), (w, T) => (e.openBlock(), e.createElementBlock("div", u1, [
      e.createElementVNode(
        "p",
        p1,
        e.toDisplayString(w.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        v1,
        e.toDisplayString(l.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", k1, [
        i.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", i.value === "idle" ? "primary" : ""]),
          disabled: l.disabled,
          "data-test": "mm-rec-start",
          onClick: f
        }, [
          T[0] || (T[0] = e.createElementVNode(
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
        ], 10, g1)) : (e.openBlock(), e.createElementBlock("button", {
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
            e.toDisplayString(w.$t("停止录音")),
            1
            /* TEXT */
          )
        ])),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["mm-rec__time", { live: i.value === "recording", short: u.value > 0 && u.value < sl && i.value !== "recording" }])
          },
          [
            i.value === "recording" ? (e.openBlock(), e.createElementBlock("i", y1)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(w.$t("{s} 秒", { s: u.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", f1, [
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
      i.value === "done" && u.value < sl ? (e.openBlock(), e.createElementBlock("p", $1, [
        T[2] || (T[2] = e.createElementVNode(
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
      }, null, 8, N1)) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", V1, [
        T[3] || (T[3] = e.createElementVNode(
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
}), wl = /* @__PURE__ */ ue(b1, [["__scopeId", "data-v-f9d93abd"]]), h1 = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, _1 = { class: "mm-sp__head" }, B1 = { class: "ss-actions" }, S1 = ["disabled"], w1 = ["disabled", "title"], D1 = {
  key: 0,
  class: "ss-note warn"
}, C1 = { class: "ss-muted mm-sv__tip" }, T1 = {
  key: 2,
  class: "ss-note danger"
}, I1 = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, M1 = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, A1 = { class: "mm-sv__num" }, z1 = { class: "mm-sv__bar" }, j1 = { class: "mm-bar" }, L1 = { class: "mm-sv__tools" }, F1 = {
  class: "mm-subtabs",
  role: "tablist"
}, P1 = ["aria-selected", "data-test", "onClick"], U1 = { class: "mm-search" }, O1 = ["placeholder", "aria-label"], R1 = { class: "ss-table-wrap" }, q1 = { class: "ss-table mm-sv__table" }, H1 = { class: "mm-sv__ck" }, K1 = ["checked", "disabled", "aria-label", "title"], W1 = { class: "num" }, G1 = { key: 0 }, Y1 = {
  colspan: "7",
  class: "mm-sv__empty"
}, J1 = ["data-test"], Q1 = { class: "mm-sv__ck" }, X1 = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], Z1 = ["data-test"], x1 = { class: "mm-sv__st" }, e$ = ["title"], t$ = ["title", "data-test"], l$ = ["title", "data-test"], n$ = { class: "mono" }, a$ = ["data-test"], o$ = { class: "mono" }, s$ = { class: "num" }, r$ = ["disabled", "data-test", "onClick"], i$ = ["disabled", "onClick"], c$ = ["disabled", "data-test", "onClick"], d$ = ["disabled", "data-test", "title", "onClick"], m$ = ["disabled", "data-test", "onClick"], u$ = ["disabled", "data-test", "onClick"], p$ = ["disabled", "data-test", "onClick"], v$ = ["disabled", "data-test", "onClick"], k$ = ["disabled", "data-test", "onClick"], g$ = ["onClick"], y$ = { class: "mm-sv__foot" }, f$ = ["aria-label"], $$ = ["disabled", "aria-label"], N$ = ["aria-current", "onClick"], V$ = ["disabled", "aria-label"], E$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, b$ = { class: "mm-sv__f" }, h$ = { class: "mm-sv__f" }, _$ = {
  key: 0,
  class: "ss-muted"
}, B$ = { class: "mm-sv__consent" }, S$ = {
  key: 0,
  class: "ss-note danger"
}, w$ = ["disabled"], D$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, C$ = { class: "mm-sv__f" }, T$ = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, I$ = { class: "mm-sv__consent" }, M$ = ["disabled"], A$ = { key: 0 }, z$ = { key: 1 }, j$ = {
  key: 1,
  class: "ss-note danger"
}, L$ = ["disabled"], F$ = 8, P$ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsVoiceprint",
  props: {
    people: {},
    depts: {},
    refreshSeq: { default: 0 }
  },
  setup(l) {
    const r = [
      { key: "all", title: t.t("全部人员") },
      { key: "missing", title: t.t("未采集") },
      { key: "collected", title: t.t("已采集") }
    ], n = l, i = Ae.useDialog(), u = $e.useNotificationStore(), o = e.ref([]), c = e.ref(!1), a = e.ref(!1), d = e.ref(""), s = e.ref({}), N = e.ref(null), y = e.ref("all"), g = e.ref(""), b = e.ref(1), S = e.ref(!1), p = e.reactive({ personId: "", path: "", consent: !1 }), v = e.ref(""), f = e.ref(null), L = e.ref(!1), j = e.reactive({ personId: "", consent: !1, recorded: null }), w = e.ref(""), T = e.computed(() => !!ve.value?.pushChannel || !!ve.value?.wecomConnected), z = e.computed(() => ve.value?.me.person?.id || ""), q = e.computed(() => !!ve.value?.me.isAdmin);
    function h(m) {
      const B = m.collectedBy && m.collectedBy !== m.person.id ? t.t("{name} 代为采集", { name: m.collectedByName || m.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: m.consentBy && m.consentBy !== m.person.id ? m.consentByName || m.consentBy : t.t("本人"), by: B });
    }
    function $(m) {
      const B = m.quality;
      return B ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: B.speechSec, snr: B.snrDb, lv: B.levelDb }) : "";
    }
    function V(m) {
      return (m.samples || []).map((B) => t.t("{title}（{s} 秒）", { title: B.meetingTitle || B.meetingId, s: B.seconds })).join(`
`);
    }
    const E = e.computed(() => ve.value?.pushChannel === "webhook"), A = e.computed(() => o.value.filter((m) => m.status === "collected").length), H = e.computed(() => $l(A.value, o.value.length)), Y = (m) => m === "all" ? o.value.length : o.value.filter((B) => B.status === m).length, W = e.computed(() => o.value.filter((m) => y.value === "all" || m.status === y.value).filter((m) => Ut(m.person, m.deptName, g.value)).sort((m, B) => m.status === B.status ? (B.enrolledAt || 0) - (m.enrolledAt || 0) : m.status === "missing" ? -1 : 1)), M = e.computed(() => El(W.value, b.value, F$)), _ = e.ref(/* @__PURE__ */ new Set()), J = e.ref(null), ne = e.computed(() => _.value.size > 0), re = e.computed(() => W.value.filter((m) => !m.left).map((m) => m.person.id)), R = e.computed(() => bl(_.value, re.value));
    e.watch([R, J], ([m, B]) => {
      B && (B.indeterminate = m === "some");
    }, { immediate: !0 });
    const P = e.computed(() => ll(o.value, _.value)), C = e.computed(() => o.value.filter((m) => !m.left && m.status === "missing").length), ae = e.computed(() => ne.value ? t.t("复制所选 {n} 人的链接", { n: P.value.rows.length }) : C.value ? t.t("复制采集链接（未采集 {n} 人）", { n: C.value }) : t.t("复制采集链接")), k = e.computed(() => ne.value ? E.value ? t.t("发到企微群（所选 {n} 人）", { n: P.value.rows.length }) : t.t("推送给所选 {n} 人", { n: P.value.rows.length }) : E.value ? t.t("发送到企微群（未采集 {n} 人）", { n: C.value }) : t.t("推送到企微（未采集 {n} 人）", { n: C.value }));
    function x(m) {
      if (m.left) return;
      const B = new Set(_.value);
      B.has(m.person.id) ? B.delete(m.person.id) : B.add(m.person.id), _.value = B;
    }
    function K() {
      _.value = Xr(_.value, re.value);
    }
    function ce() {
      _.value = /* @__PURE__ */ new Set();
    }
    async function Q() {
      c.value = !0;
      try {
        const m = await le("voiceprint.list");
        if (o.value = Array.isArray(m) ? m : [], _.value.size) {
          const B = new Set(o.value.filter((de) => !de.left).map((de) => de.person.id)), D = new Set([..._.value].filter((de) => B.has(de)));
          D.size !== _.value.size && (_.value = D);
        }
        d.value = "";
      } catch (m) {
        d.value = oe.errorMessage(m);
      } finally {
        c.value = !1;
      }
    }
    e.watch(() => n.refreshSeq, () => {
      Q();
    }, { immediate: !0 }), e.watch(() => j.personId, () => {
      j.consent = !1;
    });
    const F = (m) => o.value.find((B) => B.person.id === m)?.person.name || n.people.find((B) => B.id === m)?.name || m, I = e.computed(() => {
      const m = o.value.find((de) => de.person.id === j.personId), B = m?.person || n.people.find((de) => de.id === j.personId), D = m?.deptName || n.depts.find((de) => de.id === B?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: D,
        name: B?.name || ""
      });
    });
    async function G() {
      const m = await le("voiceprint.link"), B = {};
      if (m && typeof m == "object" && Array.isArray(m.links))
        for (const ke of m.links) ke?.personId && ke.url && (B[ke.personId] = ke.url);
      const D = ve.value?.me.person?.id, de = St(m);
      if (D && de && !B[D] && (B[D] = de), !Object.keys(B).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return s.value = B, B;
    }
    async function se() {
      a.value = !0, d.value = "";
      try {
        const m = await G(), B = ll(o.value, _.value, { fallbackAll: !0 }), D = B.rows.filter((ke) => m[ke.person.id]);
        if (!D.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const de = D.map((ke) => `${ke.person.name}${ke.deptName ? ` · ${ke.deptName}` : ""}${t.t("：")}${m[ke.person.id]}`).join(`
`);
        await wt(de) ? u.success(B.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: D.length }) : B.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: D.length }) : t.t("已复制 {n} 人的采集链接", { n: D.length })) : d.value = t.t("复制失败，请重试");
      } catch (m) {
        d.value = oe.errorMessage(m);
      } finally {
        a.value = !1;
      }
    }
    async function me(m) {
      a.value = !0, d.value = "";
      try {
        const D = (s.value[m.person.id] ? s.value : await G())[m.person.id];
        if (!D) throw new Error(t.t("没拿到 {name} 的采集链接", { name: m.person.name }));
        await wt(D) && u.success(t.t("已复制 {name} 的采集链接", { name: m.person.name }));
      } catch (B) {
        d.value = oe.errorMessage(B);
      } finally {
        a.value = !1;
      }
    }
    async function ye() {
      const m = P.value, B = m.mode === "picked", D = B && m.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: m.collected }) : "";
      if (await i.confirm({
        title: E.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: B ? (E.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: m.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: m.rows.length })) + D : E.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        a.value = !0, d.value = "", N.value = null;
        try {
          const ke = await le(
            "voiceprint.send",
            B ? { personIds: m.rows.map((Ce) => Ce.person.id) } : void 0
          );
          N.value = { sent: Number(ke?.sent) || 0, failed: Array.isArray(ke?.failed) ? ke.failed : [] }, ke?.skipped ? u.success(t.t("所有人都已采集过声纹，不用再发")) : N.value.failed.length || u.success(ke?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (ke) {
          d.value = oe.errorMessage(ke);
        } finally {
          a.value = !1;
        }
      }
    }
    async function he(m) {
      if (await i.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: m.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        a.value = !0, d.value = "";
        try {
          await le("voiceprint.delete", { personId: m.person.id }), u.success(t.t("已删除并撤回授权")), await Q();
        } catch (D) {
          d.value = oe.errorMessage(D);
        } finally {
          a.value = !1;
        }
      }
    }
    async function Ne(m) {
      if (await i.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: m.person.name, n: m.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        a.value = !0, d.value = "";
        try {
          await le("voiceprint.samples.clear", { personId: m.person.id }), u.success(t.t("已删除补充样本")), await Q();
        } catch (D) {
          d.value = oe.errorMessage(D);
        } finally {
          a.value = !1;
        }
      }
    }
    async function Se(m) {
      const B = !m.autoLearn;
      if (!(!B && !await i.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: m.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        a.value = !0, d.value = "";
        try {
          await le("voiceprint.autoLearn.set", { enabled: B, ...m.person.id !== z.value ? { personId: m.person.id } : {} }), u.success(B ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await Q();
        } catch (D) {
          d.value = oe.errorMessage(D);
        } finally {
          a.value = !1;
        }
      }
    }
    function pe(m) {
      Object.assign(p, { personId: m, path: "", consent: !1 }), v.value = "", f.value && (f.value.value = ""), S.value = !0;
    }
    function we(m) {
      const B = m.target.files?.[0];
      p.path = ti(B), v.value = B && !p.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function De() {
      a.value = !0, v.value = "";
      try {
        await le("voiceprint.enroll", { personId: p.personId, path: p.path, consent: !0 }), S.value = !1, u.success(t.t("声纹已采集")), await Q();
      } catch (m) {
        v.value = oe.errorMessage(m);
      } finally {
        a.value = !1;
      }
    }
    function Ve(m) {
      Object.assign(j, { personId: m, consent: !1, recorded: null }), w.value = "", L.value = !0;
    }
    async function Te() {
      if (!(!j.recorded || !j.personId)) {
        a.value = !0, w.value = "";
        try {
          const m = await le("voiceprint.enrollData", {
            personId: j.personId,
            consent: !0,
            data: j.recorded.data,
            ext: j.recorded.ext
          });
          L.value = !1, u.success(m?.seconds ? t.t("声纹已采集（{s} 秒）", { s: m.seconds }) : t.t("声纹已采集")), await Q();
        } catch (m) {
          w.value = oe.errorMessage(m);
        } finally {
          a.value = !1;
        }
      }
    }
    return (m, B) => (e.openBlock(), e.createElementBlock("div", h1, [
      e.createElementVNode("header", _1, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(m.$t("声纹库")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(m.$t("员工在企微里打开采集链接，授权同意后录 10～15 秒，用于会议发言人识别（只在本场参会人中比对）")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", B1, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value || ne.value && !P.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: se
          }, [
            B[16] || (B[16] = e.createElementVNode(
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
          ], 8, S1),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !T.value || ne.value && !P.value.rows.length,
            title: T.value ? "" : m.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: ye
          }, [
            B[17] || (B[17] = e.createElementVNode(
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
          ], 8, w1)
        ])
      ]),
      T.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", D1, [
        B[18] || (B[18] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(m.$t("未连接企微：先在「消息推送」里配置企微自建应用或群机器人才能推送；也可以复制采集链接自己发。采集链接要先在「手机端」开启手机页服务。")),
          1
          /* TEXT */
        )
      ])),
      e.createElementVNode(
        "p",
        C1,
        e.toDisplayString(m.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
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
            " " + e.toDisplayString(m.$t("已推送 {a} 人", { a: N.value.sent })),
            1
            /* TEXT */
          ),
          N.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(m.$t("，{b} 人失败：{names}", { b: N.value.failed.length, names: N.value.failed.slice(0, 6).map((D) => m.$t("{p0}（{p1}）", { p0: F(D.personId), p1: D.error })).join(m.$t("；")) })),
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
      d.value ? (e.openBlock(), e.createElementBlock("p", T1, [
        B[19] || (B[19] = e.createElementVNode(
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
      ne.value ? (e.openBlock(), e.createElementBlock("div", I1, [
        B[20] || (B[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(m.$t("已选 {n} 人", { n: P.value.rows.length })),
            1
            /* TEXT */
          ),
          P.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(m.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: P.value.collected })),
                1
                /* TEXT */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        B[21] || (B[21] = e.createElementVNode(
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
            onClick: ce
          },
          e.toDisplayString(m.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", M1, [
        e.createElementVNode("div", A1, [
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
            "/ " + e.toDisplayString(m.$t("{n} 人", { n: o.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(m.$t("已采集")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", z1, [
          e.createElementVNode("i", j1, [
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
            e.toDisplayString(m.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: H.value, n: o.value.length - A.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", L1, [
        e.createElementVNode("nav", F1, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(r, (D) => e.createElementVNode("button", {
              key: D.key,
              type: "button",
              role: "tab",
              "aria-selected": y.value === D.key,
              class: e.normalizeClass({ on: y.value === D.key }),
              "data-test": `mm-vp-filter-${D.key}`,
              onClick: (de) => {
                y.value = D.key, b.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(D.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(Y(D.key)),
                1
                /* TEXT */
              )
            ], 10, P1)),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        B[25] || (B[25] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", U1, [
          B[22] || (B[22] = e.createElementVNode(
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
            "onUpdate:modelValue": B[0] || (B[0] = (D) => g.value = D),
            type: "search",
            placeholder: m.$t("搜索员工"),
            "aria-label": m.$t("搜索员工"),
            onInput: B[1] || (B[1] = (D) => b.value = 1)
          }, null, 40, O1), [
            [e.vModelText, g.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: B[2] || (B[2] = (D) => Ve(""))
        }, [
          B[23] || (B[23] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.$t("现场录音")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-import",
          onClick: B[3] || (B[3] = (D) => pe(""))
        }, [
          B[24] || (B[24] = e.createElementVNode(
            "i",
            { class: "ri-upload-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(m.$t("导入录音代为采集")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", R1, [
        e.createElementVNode("table", q1, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", H1, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: J,
                  type: "checkbox",
                  checked: R.value === "all",
                  disabled: !re.value.length,
                  "aria-label": m.$t("全选当前筛选结果"),
                  title: m.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: re.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: K
                }, null, 40, K1)
              ]),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(m.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(m.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(m.$t("状态")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(m.$t("授权时间（个保法单独同意）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(m.$t("采集时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                W1,
                e.toDisplayString(m.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            M.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", G1, [
              e.createElementVNode(
                "td",
                Y1,
                e.toDisplayString(c.value ? m.$t("加载中…") : m.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(M.value.rows, (D) => (e.openBlock(), e.createElementBlock("tr", {
                key: D.person.id,
                class: e.normalizeClass({ picked: _.value.has(D.person.id) }),
                "data-test": `mm-vp-row-${D.person.id}`
              }, [
                e.createElementVNode("td", Q1, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: _.value.has(D.person.id),
                    disabled: !!D.left,
                    "aria-label": m.$t("选择 {name}", { name: D.person.name }),
                    title: D.left ? m.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${D.person.id}`,
                    onChange: (de) => x(D)
                  }, null, 40, X1)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(ot, {
                    name: D.person.name
                  }, null, 8, ["name"]),
                  D.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${D.person.id}`
                  }, e.toDisplayString(m.$t("已离职")), 9, Z1)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(D.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", x1, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", D.status === "collected" ? "ok" : "warn"]),
                      title: $(D)
                    }, e.toDisplayString(D.status === "collected" ? m.$t("已采集") : m.$t("未采集")), 11, e$),
                    D.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: m.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${D.person.id}`
                    }, e.toDisplayString(m.$t("建议重录")), 9, t$)) : e.createCommentVNode("v-if", !0),
                    D.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: m.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${D.person.id}`
                    }, [
                      B[26] || (B[26] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(D.extraCount ? m.$t("会议补充 {n} 条", { n: D.extraCount }) : m.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, l$)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", n$, [
                  e.createTextVNode(
                    e.toDisplayString(D.consentAt ? e.unref(He)(D.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  D.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${D.person.id}`
                  }, e.toDisplayString(h(D)), 9, a$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  o$,
                  e.toDisplayString(D.enrolledAt ? e.unref(He)(D.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", s$, [
                  D.status === "collected" && D.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: a.value,
                    "data-test": `mm-vp-del-${D.person.id}`,
                    onClick: (de) => he(D)
                  }, e.toDisplayString(m.$t("删除（已离职）")), 9, r$)) : D.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      D.person.id === z.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (de) => Se(D)
                          }, e.toDisplayString(D.autoLearn ? m.$t("关闭会议补充") : m.$t("开启会议补充")), 9, i$),
                          B[27] || (B[27] = e.createElementVNode(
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
                      )) : q.value && D.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-learn-off-${D.person.id}`,
                            onClick: (de) => Se(D)
                          }, e.toDisplayString(m.$t("关闭会议补充")), 9, c$),
                          B[28] || (B[28] = e.createElementVNode(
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
                      D.extraCount && (D.person.id === z.value || q.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-samples-clear-${D.person.id}`,
                            title: V(D),
                            onClick: (de) => Ne(D)
                          }, e.toDisplayString(m.$t("删除补充样本")), 9, d$),
                          B[29] || (B[29] = e.createElementVNode(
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
                      D.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 3 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-copy-${D.person.id}`,
                            onClick: (de) => me(D)
                          }, e.toDisplayString(m.$t("复制重录链接")), 9, m$),
                          B[30] || (B[30] = e.createElementVNode(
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
                        "data-test": `mm-vp-rec-${D.person.id}`,
                        onClick: (de) => Ve(D.person.id)
                      }, e.toDisplayString(m.$t("现场重录")), 9, u$),
                      B[31] || (B[31] = e.createElementVNode(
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
                        "data-test": `mm-vp-del-${D.person.id}`,
                        onClick: (de) => he(D)
                      }, e.toDisplayString(m.$t("删除（撤回授权）")), 9, p$)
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
                        "data-test": `mm-vp-rec-${D.person.id}`,
                        onClick: (de) => Ve(D.person.id)
                      }, e.toDisplayString(m.$t("现场录音")), 9, v$),
                      B[32] || (B[32] = e.createElementVNode(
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
                        "data-test": `mm-vp-copy-${D.person.id}`,
                        onClick: (de) => me(D)
                      }, e.toDisplayString(m.$t("复制链接")), 9, k$),
                      B[33] || (B[33] = e.createElementVNode(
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
                        onClick: (de) => pe(D.person.id)
                      }, e.toDisplayString(m.$t("代为采集")), 9, g$)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, J1))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", y$, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(m.$t("共 {n} 人", { n: W.value.length })),
          1
          /* TEXT */
        ),
        B[36] || (B[36] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        M.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": m.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: M.value.page <= 1,
            "aria-label": m.$t("上一页"),
            onClick: B[4] || (B[4] = (D) => b.value = M.value.page - 1)
          }, [...B[34] || (B[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, $$),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(M.value.pages, (D) => (e.openBlock(), e.createElementBlock("button", {
              key: D,
              type: "button",
              class: e.normalizeClass({ on: D === M.value.page }),
              "aria-current": D === M.value.page ? "page" : void 0,
              onClick: (de) => b.value = D
            }, e.toDisplayString(D), 11, N$))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: M.value.page >= M.value.pages,
            "aria-label": m.$t("下一页"),
            onClick: B[5] || (B[5] = (D) => b.value = M.value.page + 1)
          }, [...B[35] || (B[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, V$)
        ], 8, f$)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(Dt, {
        open: S.value,
        title: m.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: m.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: B[9] || (B[9] = (D) => S.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: B[8] || (B[8] = (D) => S.value = !1)
            },
            e.toDisplayString(m.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !p.personId || !p.path || !p.consent,
            "data-test": "mm-vp-import-submit",
            onClick: De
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
              e.toDisplayString(m.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, w$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", E$, [
            e.createElementVNode("div", b$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(m.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Je, {
                modelValue: p.personId,
                "onUpdate:modelValue": B[6] || (B[6] = (D) => p.personId = D),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", h$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(m.$t("录音文件")),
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
                  onChange: we
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              p.path ? (e.openBlock(), e.createElementBlock(
                "small",
                _$,
                e.toDisplayString(p.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", B$, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": B[7] || (B[7] = (D) => p.consent = D),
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
                e.toDisplayString(m.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            v.value ? (e.openBlock(), e.createElementBlock("p", S$, [
              B[37] || (B[37] = e.createElementVNode(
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
      e.createVNode(Dt, {
        open: L.value,
        title: m.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: m.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: B[15] || (B[15] = (D) => L.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: B[14] || (B[14] = (D) => L.value = !1)
            },
            e.toDisplayString(m.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !j.personId || !j.recorded || !j.consent,
            "data-test": "mm-vp-rec-submit",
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
              e.toDisplayString(m.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, L$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", D$, [
            e.createElementVNode("div", C$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(m.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Je, {
                modelValue: j.personId,
                "onUpdate:modelValue": B[10] || (B[10] = (D) => j.personId = D),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              j.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                T$,
                e.toDisplayString(m.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            L.value ? (e.openBlock(), e.createBlock(wl, {
              key: 0,
              script: I.value,
              disabled: a.value,
              onRecorded: B[11] || (B[11] = (D) => j.recorded = D),
              onReset: B[12] || (B[12] = (D) => j.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", I$, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": B[13] || (B[13] = (D) => j.consent = D),
                type: "checkbox",
                disabled: !j.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, M$), [
                [e.vModelCheckbox, j.consent]
              ]),
              j.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                z$,
                e.toDisplayString(j.personId === z.value ? m.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : m.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                A$,
                e.toDisplayString(m.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            w.value ? (e.openBlock(), e.createElementBlock("p", j$, [
              B[38] || (B[38] = e.createElementVNode(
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
}), U$ = /* @__PURE__ */ ue(P$, [["__scopeId", "data-v-de34ed81"]]), O$ = {
  class: "mm-so",
  "data-test": "mm-org"
}, R$ = { class: "mm-sp__head" }, q$ = { class: "ss-actions" }, H$ = ["disabled"], K$ = ["disabled"], W$ = {
  key: 0,
  class: "ss-note warn"
}, G$ = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, Y$ = {
  key: 2,
  class: "ss-note danger"
}, J$ = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, Q$ = { class: "mm-so__lasthead" }, X$ = {
  key: 0,
  class: "ss-chip bad"
}, Z$ = {
  key: 0,
  class: "ss-note danger"
}, x$ = { class: "mm-so__diff" }, eN = ["disabled", "aria-expanded", "onClick"], tN = {
  key: 1,
  class: "mm-so__names"
}, lN = {
  key: 4,
  class: "ss-muted"
}, nN = { class: "mm-so__cols" }, aN = ["aria-label"], oN = { class: "mm-so__cap" }, sN = ["data-test", "onClick"], rN = {
  key: 0,
  class: "ss-muted"
}, iN = { class: "ss-table-wrap" }, cN = { class: "ss-table" }, dN = { key: 0 }, mN = {
  colspan: "7",
  class: "mm-so__empty"
}, uN = ["data-test"], pN = ["placeholder"], vN = ["placeholder"], kN = { class: "mm-so__ops" }, gN = ["disabled", "onClick"], yN = ["title"], fN = { class: "mono" }, $N = { class: "mm-so__ops" }, NN = ["data-test", "onClick"], VN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsOrg",
  props: {
    people: {},
    depts: {}
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = [
      { key: "added", title: t.t("新增") },
      { key: "changed", title: t.t("变更") },
      { key: "left", title: t.t("离职") }
    ], i = l, u = r, o = $e.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.ref(null), s = e.ref(""), N = e.ref(""), y = e.computed(() => !!ve.value?.wecomConnected), g = (V) => ve.value?.org.source !== "demo" || !!V.wecomIdManual, b = (V) => V.mobile || V.wecomUserId && g(V) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), S = e.ref(""), p = e.reactive({ mobile: "", wecomUserId: "" });
    function v(V) {
      S.value = V.id, p.mobile = V.mobile || "", p.wecomUserId = V.wecomUserId && g(V) ? V.wecomUserId : "";
    }
    async function f(V) {
      c.value = !0, a.value = "";
      try {
        const E = { personId: V.id, mobile: p.mobile.trim() };
        (p.wecomUserId.trim() || g(V)) && (E.wecomUserId = p.wecomUserId.trim()), await le("org.person.contact", E), S.value = "", o.success(t.t("已保存")), u("changed");
      } catch (E) {
        a.value = oe.errorMessage(E);
      } finally {
        c.value = !1;
      }
    }
    async function L() {
      c.value = !0, a.value = "";
      try {
        const V = await le("org.importFile");
        if (!V) return;
        d.value = V, o.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: V.added.length, b: V.changed.length, c: V.left.length })), u("changed");
      } catch (V) {
        a.value = oe.errorMessage(V);
      } finally {
        c.value = !1;
      }
    }
    const j = e.computed(() => d.value ?? ve.value?.org.lastSync ?? null), w = e.computed(() => i.people.filter((V) => V.deptId === N.value && !V.left)), T = (V) => i.people.find((E) => E.id === V)?.name || V, z = (V) => i.people.filter((E) => E.deptId === V && !E.left).length, q = (V) => V.leaderIds.map(T).join(t.t("、")), h = (V) => {
      const E = i.depts.find((A) => A.id === N.value);
      return E ? E.leaderIds.indexOf(V) + 1 : 0;
    };
    e.watch(() => i.depts, (V) => {
      V.some((E) => E.id === N.value) || (N.value = V[0]?.id ?? "");
    }, { immediate: !0 });
    async function $() {
      c.value = !0, a.value = "";
      try {
        const V = await le("org.sync");
        d.value = V, V?.error ? a.value = V.error : o.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: V?.added?.length ?? 0, b: V?.changed?.length ?? 0, c: V?.left?.length ?? 0 })), u("changed");
      } catch (V) {
        a.value = oe.errorMessage(V);
      } finally {
        c.value = !1;
      }
    }
    return (V, E) => (e.openBlock(), e.createElementBlock("div", O$, [
      e.createElementVNode("header", R$, [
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
              onClick: E[0] || (E[0] = (A) => e.unref(Ie)(e.unref(Ue).contacts))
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
        e.createElementVNode("div", q$, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-org-import",
            onClick: L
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
          ], 8, H$),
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
          ], 8, K$)
        ])
      ]),
      y.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", W$, [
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
      j.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", G$, [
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
            e.renderList(j.value.warnings, (A, H) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: H },
              e.toDisplayString(A),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", Y$, [
        E[8] || (E[8] = e.createElementVNode(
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
      j.value ? (e.openBlock(), e.createElementBlock("section", J$, [
        e.createElementVNode("div", Q$, [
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
            e.toDisplayString(e.unref(He)(j.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(V.$t("操作人 {name}", { name: T(j.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", j.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(j.value.source === "wecom" ? V.$t("企微通讯录") : j.value.source === "import" ? V.$t("导入的通讯录") : V.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          j.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            X$,
            e.toDisplayString(V.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        j.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          Z$,
          e.toDisplayString(j.value.error),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", x$, [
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
                  disabled: !j.value[A.key].length,
                  "aria-expanded": s.value === A.key,
                  onClick: (H) => s.value = s.value === A.key ? "" : A.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(j.value[A.key].length),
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
                ], 8, eN)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        s.value && j.value[s.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          tN,
          e.toDisplayString(j.value[s.value].map(T).join(V.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        lN,
        e.toDisplayString(V.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", nN, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": V.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            oN,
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
              onClick: (H) => N.value = A.id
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
                e.toDisplayString(V.$t("{n} 人", { n: z(A.id) })) + " · " + e.toDisplayString(V.$t("负责人 {names}", { names: q(A) || "—" })),
                1
                /* TEXT */
              )
            ], 10, sN))),
            128
            /* KEYED_FRAGMENT */
          )),
          l.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            rN,
            e.toDisplayString(V.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, aN),
        e.createElementVNode("div", iN, [
          e.createElementVNode("table", cN, [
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
              w.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", dN, [
                e.createElementVNode(
                  "td",
                  mN,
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
                    e.createVNode(ot, {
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
                    e.toDisplayString(A.leaderId ? T(A.leaderId) : "—"),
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
                  S.value === A.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": E[1] || (E[1] = (H) => p.wecomUserId = H),
                          class: "mm-so__in mono",
                          placeholder: V.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, pN), [
                          [e.vModelText, p.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": E[2] || (E[2] = (H) => p.mobile = H),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: V.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, vN), [
                          [e.vModelText, p.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", kN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: c.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (H) => f(A)
                        }, e.toDisplayString(V.$t("保存")), 9, gN),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: E[3] || (E[3] = (H) => S.value = "")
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
                      }, e.toDisplayString(A.wecomUserId && g(A) ? A.wecomUserId : "—"), 9, yN),
                      e.createElementVNode(
                        "td",
                        fN,
                        e.toDisplayString(A.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", $N, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${A.id}`,
                          onClick: (H) => v(A)
                        }, e.toDisplayString(V.$t("编辑")), 9, NN)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, uN))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), EN = /* @__PURE__ */ ue(VN, [["__scopeId", "data-v-8cd11796"]]), bN = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, hN = { class: "mm-sp__head" }, _N = {
  key: 0,
  class: "ss-note danger"
}, BN = { class: "mm-sr__cols" }, SN = { class: "mm-sr__card" }, wN = { class: "ss-muted" }, DN = { class: "mm-sr__card" }, CN = { class: "ss-muted" }, TN = {
  key: 1,
  class: "ss-note warn"
}, IN = { class: "ss-actions" }, MN = ["disabled"], AN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = Ae.useDialog(), o = $e.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.reactive({ adminIds: [], projectCreatorIds: [] }), s = (p, v) => p.length === v.length && p.every((f) => v.includes(f)), N = e.computed(() => !s(d.adminIds, n.settings.adminIds) || !s(d.projectCreatorIds, n.settings.projectCreatorIds)), y = e.computed(() => ve.value?.me.person?.id || ""), g = e.computed(() => !!y.value && n.settings.adminIds.includes(y.value) && !d.adminIds.includes(y.value));
    function b() {
      d.adminIds = [...n.settings.adminIds], d.projectCreatorIds = [...n.settings.projectCreatorIds];
    }
    e.watch(() => n.settings, b, { immediate: !0 });
    async function S() {
      if (!(g.value && !await u.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        c.value = !0, a.value = "";
        try {
          const p = await le("settings.save", { patch: { adminIds: d.adminIds, projectCreatorIds: d.projectCreatorIds } });
          o.success(t.t("角色权限已保存")), i("saved", p);
        } catch (p) {
          a.value = oe.errorMessage(p);
        } finally {
          c.value = !1;
        }
      }
    }
    return (p, v) => (e.openBlock(), e.createElementBlock("div", bN, [
      e.createElementVNode("header", hN, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", _N, [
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
      e.createElementVNode("div", BN, [
        e.createElementVNode("section", SN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(p.$t("管理员（{n}）", { n: d.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            wN,
            e.toDisplayString(p.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(Je, {
            modelValue: d.adminIds,
            "onUpdate:modelValue": v[0] || (v[0] = (f) => d.adminIds = f),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", DN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(p.$t("可新建项目的人（{n}）", { n: d.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            CN,
            e.toDisplayString(p.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(Je, {
            modelValue: d.projectCreatorIds,
            "onUpdate:modelValue": v[1] || (v[1] = (f) => d.projectCreatorIds = f),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      g.value ? (e.openBlock(), e.createElementBlock("p", TN, [
        v[3] || (v[3] = e.createElementVNode(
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
      e.createElementVNode("div", IN, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !N.value || !d.adminIds.length,
          "data-test": "mm-roles-save",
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
            e.toDisplayString(p.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, MN),
        N.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: b
          },
          e.toDisplayString(p.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), zN = /* @__PURE__ */ ue(AN, [["__scopeId", "data-v-cae13c9f"]]), jN = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, LN = ["aria-label"], FN = ["aria-checked"], PN = ["aria-checked"], UN = {
  key: 0,
  class: "ss-muted"
}, ON = { class: "mm-asr__tag" }, RN = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, qN = { class: "mm-asr__facts" }, HN = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, KN = { class: "mm-asr__act" }, WN = ["disabled"], GN = { key: 0 }, YN = ["disabled"], JN = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, QN = { class: "ss-table-wrap" }, XN = { class: "ss-table mm-asr__table" }, ZN = { class: "num" }, xN = { class: "num" }, eV = { class: "num" }, tV = { class: "num" }, lV = { class: "num" }, nV = ["data-test"], aV = { class: "num" }, oV = { class: "num" }, sV = { class: "num" }, rV = { class: "num" }, iV = { class: "num" }, cV = { class: "mm-asr__cell-act" }, dV = { class: "ss-chip ok" }, mV = ["disabled", "data-test", "onClick"], uV = ["disabled", "data-test", "onClick"], pV = {
  key: 2,
  class: "ss-muted"
}, vV = { class: "ss-muted mm-asr__src" }, kV = { class: "ss-field mm-asr__pref" }, gV = { value: "auto" }, yV = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, fV = { class: "ss-field" }, $V = { value: "dashscope" }, NV = { value: "siliconflow" }, VV = { value: "custom" }, EV = { class: "ss-field" }, bV = { class: "ss-field" }, hV = { id: "mm-asr-models" }, _V = ["value"], BV = { class: "ss-field" }, SV = {
  key: 0,
  class: "mm-asr__set"
}, wV = { class: "mm-asr__secret" }, DV = ["type", "placeholder"], CV = ["title"], TV = { class: "ss-note info" }, IV = { class: "mm-asr__act" }, MV = ["disabled"], AV = ["disabled"], zV = ["disabled"], jV = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, LV = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, FV = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, PV = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(l, { expose: r, emit: n }) {
    const i = n, u = $e.useNotificationStore(), o = e.ref(null), c = e.ref(!1), a = e.ref(!1), d = e.ref(""), s = e.ref(""), N = e.ref(""), y = e.ref(""), g = e.ref(null), b = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), S = e.ref("local"), p = e.ref("auto"), v = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), f = e.ref(!1), L = e.ref(""), j = e.ref(!1), w = e.computed(() => o.value?.asr.presets ?? []), T = e.computed(() => w.value.find((Q) => Q.id === v.provider)), z = e.computed(() => T.value?.models ?? []), q = e.computed(() => T.value?.keyUrl || ""), h = e.computed(() => !!o.value?.models.asrReady), $ = e.computed(() => o.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), V = e.computed(() => {
      const Q = o.value?.recommend, F = o.value?.hardware;
      if (!Q?.downgradeReason || !F) return "";
      const I = Q.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: F.memGb }) : Q.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: F.cores }) : t.t("磁盘只剩 {n} GB", { n: F.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: I });
    }), E = e.computed(() => {
      const Q = o.value;
      if (!Q) return [];
      const F = Q.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: F ? t.t("约 {n} 分钟", { n: F.firered }) : "—", size: "1.2 GB", ready: !!Q.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: F ? t.t("约 {n} 分钟", { n: F.sensevoice }) : "—", size: "228 MB", ready: !!Q.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: Q.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function A(Q) {
      S.value = Q.asr.mode, p.value = Q.asr.localModel;
      const F = Q.asr.cloud, I = F?.provider ?? "dashscope", G = Q.asr.presets.find((se) => se.id === I);
      Object.assign(v, { provider: I, baseUrl: F?.baseUrl ?? G?.baseUrl ?? "", model: F?.model ?? G?.models[0] ?? "", apiKey: "" });
    }
    function H(Q) {
      if (!Q) return;
      const F = Q.activeId && b.has(Q.activeId) ? Q.activeId : (Q.queue || []).find((G) => b.has(G)) || "", I = !!N.value;
      N.value = F, F ? (y.value = Q.line || t.t("正在下载…"), g.value = typeof Q.percent == "number" ? Q.percent : null, s.value = "") : (g.value = null, Q.error ? (s.value = Q.error, y.value = "") : I && (y.value = Q.line || t.t("下载完成")));
    }
    async function Y() {
      c.value = !0;
      try {
        const Q = await le("setup.status");
        o.value = Q, Q && (A(Q), H(Q.modelDownload)), Q?.modelDownload?.error || (s.value = "");
      } catch (Q) {
        s.value = oe.errorMessage(Q);
      } finally {
        c.value = !1;
      }
    }
    async function W(Q, F) {
      a.value = !0, d.value = Q, s.value = "";
      try {
        await F();
      } catch (I) {
        s.value = oe.errorMessage(I);
      } finally {
        a.value = !1, d.value = "";
      }
    }
    function M(Q) {
      if (L.value = "", Q === "cloud") {
        S.value = "cloud";
        return;
      }
      S.value = "local", o.value?.asr.mode !== "local" && _();
    }
    function _() {
      return W("mode", async () => {
        const Q = await le("asr.mode.save", { mode: S.value === "cloud" ? "cloud" : "local", localModel: p.value });
        o.value && Q && (o.value.asr = Q), i("changed");
      });
    }
    function J() {
      const Q = T.value;
      v.baseUrl = Q?.baseUrl ?? "", v.model = Q?.models[0] ?? "", L.value = "";
    }
    function ne() {
      return { provider: v.provider, baseUrl: v.baseUrl.trim(), model: v.model.trim(), apiKey: v.apiKey.trim() };
    }
    function re() {
      return L.value = "", W("test", async () => {
        const Q = await le("asr.cloud.test", ne());
        j.value = !!Q?.ok, L.value = Q?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: Q.ms ?? 0 }) : Q?.error || t.t("连接失败");
      });
    }
    function R() {
      return W("save", async () => {
        await le("asr.cloud.save", ne());
        const Q = await le("asr.mode.save", { mode: "cloud", localModel: p.value });
        o.value && Q && (o.value.asr = Q), v.apiKey = "", f.value = !1, u.success(t.t("已改为在线接口转写")), i("changed");
      });
    }
    async function P() {
      if (await Oe(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。"), { danger: !0 }))
        return W("clear", async () => {
          const Q = await le("asr.cloud.save", { clear: !0 });
          o.value && Q && (o.value.asr = Q, A(o.value)), i("changed");
        });
    }
    async function C() {
      if (f.value) {
        f.value = !1;
        return;
      }
      if (!v.apiKey && o.value?.asr.cloud?.hasKey)
        try {
          v.apiKey = (await le("asr.cloud.reveal"))?.apiKey || "";
        } catch (Q) {
          s.value = oe.errorMessage(Q);
          return;
        }
      f.value = !0;
    }
    function ae() {
      Ie(q.value);
    }
    const k = () => window.electronAPI?.pyExt;
    async function x(Q, F = !1) {
      const I = F ? [...Q] : Q.filter((se) => !(se === "asr-meeting-firered2" && o.value?.models.fireRed) && !(se === "asr-meeting-sensevoice" && o.value?.models.senseVoice));
      if (!I.length) {
        y.value = t.t("下载完成"), i("changed");
        return;
      }
      s.value = "", N.value = I[0], g.value = 0, y.value = t.t("开始下载…");
      try {
        const se = await le("model.download.start", { ids: I, ...F ? { force: !0 } : {} });
        H(se);
        return;
      } catch (se) {
        const me = oe.errorMessage(se);
        if (!/未知操作|unexpected action/i.test(me)) {
          N.value = "", g.value = null, s.value = me;
          return;
        }
      }
      const G = k();
      if (!G?.install) {
        N.value = "", g.value = null, s.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const se of I) {
          N.value = se, y.value = t.t("开始下载…"), F && G.remove && await G.remove(se);
          const me = await G.install(se);
          if (!me?.ok) {
            s.value = me?.error || t.t("下载失败");
            break;
          }
          await Y();
        }
        s.value || (y.value = t.t("下载完成")), i("changed");
      } catch (se) {
        s.value = oe.errorMessage(se);
      } finally {
        N.value = "", g.value = null;
      }
    }
    let K = null, ce = null;
    return e.onMounted(() => {
      Y(), ce = Re((F) => {
        if (F.type !== "model_download") return;
        const I = N.value;
        H(F.status), I && !N.value && Y().then(() => i("changed"));
      });
      const Q = k();
      Q?.onInstallProgress && (K = Q.onInstallProgress((F) => {
        F?.id && F.id === N.value && F.line && (y.value = String(F.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        K?.();
      } catch {
      }
      try {
        ce?.();
      } catch {
      }
    }), r({ reload: Y }), (Q, F) => (e.openBlock(), e.createElementBlock("section", jN, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": Q.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": S.value !== "cloud",
          class: e.normalizeClass({ on: S.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: F[0] || (F[0] = (I) => M("local"))
        }, [
          F[10] || (F[10] = e.createElementVNode(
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
              e.toDisplayString(Q.$t("本机模型")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(Q.$t("推荐 · 录音不出这台电脑")),
              1
              /* TEXT */
            )
          ])
        ], 10, FN),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": S.value === "cloud",
          class: e.normalizeClass({ on: S.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: F[1] || (F[1] = (I) => M("cloud"))
        }, [
          F[11] || (F[11] = e.createElementVNode(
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
              e.toDisplayString(Q.$t("在线接口")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(Q.$t("填自己的语音识别 API")),
              1
              /* TEXT */
            )
          ])
        ], 10, PN)
      ], 8, LN),
      c.value && !o.value ? (e.openBlock(), e.createElementBlock("p", UN, [
        F[12] || (F[12] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          " " + e.toDisplayString(Q.$t("正在检测这台电脑…")),
          1
          /* TEXT */
        )
      ])) : o.value && S.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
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
                e.createElementVNode("span", ON, [
                  F[13] || (F[13] = e.createElementVNode(
                    "i",
                    { class: "ri-medal-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(Q.$t("为这台电脑推荐")),
                    1
                    /* TEXT */
                  )
                ]),
                h.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  RN,
                  e.toDisplayString(Q.$t("已就绪")),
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
              e.createElementVNode("ul", qN, [
                e.createElementVNode("li", null, [
                  F[14] || (F[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(Q.$t("约 {n} MB", { n: o.value.recommend.sizeMb })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  F[15] || (F[15] = e.createElementVNode(
                    "i",
                    { class: "ri-timer-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(Q.$t("1 小时录音约 {n} 分钟", { n: o.value.recommend.estMinPerHour })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  F[16] || (F[16] = e.createElementVNode(
                    "i",
                    { class: "ri-shield-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(Q.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              o.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", HN, [
                F[17] || (F[17] = e.createElementVNode(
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
              e.createElementVNode("div", KN, [
                h.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!N.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: F[3] || (F[3] = (I) => x(o.value.recommend.installIds, !0))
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
                    e.toDisplayString(Q.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, YN)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!N.value,
                      "data-test": "mm-asr-best-install",
                      onClick: F[2] || (F[2] = (I) => x(o.value.recommend.installIds))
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
                        e.toDisplayString(Q.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, WN),
                    o.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      GN,
                      e.toDisplayString(Q.$t("会依次下载 SenseVoice（嘈杂片段的兜底）和 FireRedASR2")),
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
          e.createElementVNode("details", JN, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(Q.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", QN, [
              e.createElementVNode("table", XN, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(Q.$t("模型")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      ZN,
                      e.toDisplayString(Q.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      xN,
                      e.toDisplayString(Q.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      eV,
                      e.toDisplayString(Q.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      tV,
                      e.toDisplayString(Q.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      lV,
                      e.toDisplayString(Q.$t("体积")),
                      1
                      /* TEXT */
                    ),
                    F[18] || (F[18] = e.createElementVNode(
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
                    e.renderList(E.value, (I) => (e.openBlock(), e.createElementBlock("tr", {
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
                        aV,
                        e.toDisplayString(I.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        oV,
                        e.toDisplayString(I.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        sV,
                        e.toDisplayString(I.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        rV,
                        e.toDisplayString(I.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        iV,
                        e.toDisplayString(I.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", cV, [
                        I.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              dV,
                              e.toDisplayString(Q.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            I.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!N.value,
                              "data-test": `mm-asr-reinstall-${I.key}`,
                              onClick: (G) => x([I.installId], !0)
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
                                e.toDisplayString(Q.$t("重新下载")),
                                1
                                /* TEXT */
                              )
                            ], 8, mV)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : I.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!N.value,
                          "data-test": `mm-asr-install-${I.key}`,
                          onClick: (G) => x([I.installId])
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
                            e.toDisplayString(Q.$t("下载")),
                            1
                            /* TEXT */
                          )
                        ], 8, uV)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          pV,
                          e.toDisplayString(Q.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, nV))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              vV,
              e.toDisplayString(Q.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", kV, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(Q.$t("转写时用")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": F[4] || (F[4] = (I) => p.value = I),
                  "data-test": "mm-asr-pref",
                  onChange: F[5] || (F[5] = (I) => _())
                },
                [
                  e.createElementVNode(
                    "option",
                    gV,
                    e.toDisplayString(Q.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
                    1
                    /* TEXT */
                  ),
                  F[19] || (F[19] = e.createElementVNode(
                    "option",
                    { value: "firered" },
                    "FireRedASR2",
                    -1
                    /* CACHED */
                  )),
                  F[20] || (F[20] = e.createElementVNode(
                    "option",
                    { value: "sensevoice" },
                    "SenseVoice",
                    -1
                    /* CACHED */
                  )),
                  F[21] || (F[21] = e.createElementVNode(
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
      )) : o.value && S.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", yV, [
        e.createElementVNode("label", fV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(Q.$t("服务商")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": F[6] || (F[6] = (I) => v.provider = I),
              "data-test": "mm-asr-cloud-provider",
              onChange: J
            },
            [
              e.createElementVNode(
                "option",
                $V,
                e.toDisplayString(Q.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                NV,
                e.toDisplayString(Q.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
                1
                /* TEXT */
              ),
              F[22] || (F[22] = e.createElementVNode(
                "option",
                { value: "openai" },
                "OpenAI",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "option",
                VV,
                e.toDisplayString(Q.$t("其他（OpenAI 兼容接口）")),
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
        e.createElementVNode("label", EV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(Q.$t("接口地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": F[7] || (F[7] = (I) => v.baseUrl = I),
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
        e.createElementVNode("label", bV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(Q.$t("模型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": F[8] || (F[8] = (I) => v.model = I),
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
          e.createElementVNode("datalist", hV, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(z.value, (I) => (e.openBlock(), e.createElementBlock("option", {
                key: I,
                value: I
              }, null, 8, _V))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", BV, [
          e.createElementVNode("span", null, [
            F[23] || (F[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            o.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              SV,
              e.toDisplayString(Q.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", wV, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": F[9] || (F[9] = (I) => v.apiKey = I),
              type: f.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: o.value.asr.cloud?.hasKey ? Q.$t("已保存，点右边的眼睛查看") : Q.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, DV), [
              [e.vModelDynamic, v.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: f.value ? Q.$t("隐藏") : Q.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: C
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
            ], 8, CV)
          ]),
          q.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(ae, ["prevent"])
            },
            e.toDisplayString(Q.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", TV, [
          F[24] || (F[24] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(Q.$t("选在线接口后，会议录音会按片段（每段不超过 20 秒）上传到这个服务转写，按服务商的价格计费；认人（声纹）仍在本机。API Key 只加密保存在这台电脑。")),
            1
            /* TEXT */
          )
        ]),
        L.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", j.value ? "ok" : "danger"]),
            "data-test": "mm-asr-cloud-test-msg"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(j.value ? "ri-checkbox-circle-line" : "ri-error-warning-line")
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
        e.createElementVNode("div", IV, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value,
            "data-test": "mm-asr-cloud-test",
            onClick: re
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
              e.toDisplayString(Q.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, MV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !v.model.trim() || !(v.apiKey.trim() || o.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: R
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
              e.toDisplayString(Q.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, AV),
          o.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: a.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: P
          }, e.toDisplayString(Q.$t("清除在线接口")), 9, zV)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      N.value && g.value !== null ? (e.openBlock(), e.createElementBlock("div", jV, [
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
      y.value ? (e.openBlock(), e.createElementBlock(
        "p",
        LV,
        e.toDisplayString(y.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      s.value ? (e.openBlock(), e.createElementBlock("p", FV, [
        F[25] || (F[25] = e.createElementVNode(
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
}), Dl = /* @__PURE__ */ ue(PV, [["__scopeId", "data-v-c6d76b1e"]]), UV = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, OV = { class: "mm-sp__head" }, RV = {
  key: 0,
  class: "ss-note danger"
}, qV = { class: "mm-sa__block" }, HV = { class: "ss-muted" }, KV = { class: "ss-field" }, WV = ["placeholder"], GV = { class: "ss-muted" }, YV = {
  key: 0,
  class: "mm-sa__hw",
  "data-test": "mm-ai-hotword"
}, JV = {
  class: "ss-chip ok",
  "data-test": "mm-ai-hotword-ready"
}, QV = { class: "ss-muted" }, XV = { class: "ss-chip warn" }, ZV = { class: "ss-muted" }, xV = ["disabled"], eE = {
  key: 2,
  class: "mm-sa__hwbar"
}, tE = {
  key: 3,
  class: "ss-muted mono",
  "data-test": "mm-ai-hotword-log"
}, lE = {
  key: 4,
  class: "ss-note danger"
}, nE = { class: "mm-sa__block" }, aE = { class: "mm-sa__range" }, oE = { class: "ss-muted" }, sE = { class: "mm-sa__block" }, rE = { class: "ss-field" }, iE = ["placeholder"], cE = { class: "ss-field" }, dE = ["placeholder"], mE = { class: "ss-field" }, uE = ["placeholder"], pE = { class: "ss-actions" }, vE = ["disabled"], kE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = $e.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.reactive({ voiceprintThreshold: 0.55, glossary: "", planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function d(f) {
      const L = f.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(L.voiceprintThreshold) ? L.voiceprintThreshold : 0.55,
        glossary: L.glossary ?? "",
        planPrompt: L.planPrompt ?? "",
        summaryPrompt: L.summaryPrompt ?? "",
        organizePrompt: L.organizePrompt ?? ""
      };
    }
    const s = e.reactive({ loaded: !1, ready: !1, id: "asr-meeting-seaco-hotword", sizeMb: 337, installing: !1, pct: null, line: "", error: "" });
    function N(f) {
      if (!f) return !1;
      const L = f.activeId === s.id || (f.queue || []).includes(s.id), j = s.installing;
      return s.installing = L, L ? (s.line = f.line || t.t("正在下载…"), s.pct = typeof f.percent == "number" ? f.percent : null, s.error = "") : j && (s.pct = null, f.error ? (s.error = f.error, s.line = "") : s.line = f.line || t.t("下载完成")), j && !L;
    }
    async function y() {
      try {
        const f = await le("setup.status");
        s.ready = !!f?.models?.hotword, f?.recommend?.hotwordInstallId && (s.id = f.recommend.hotwordInstallId), f?.recommend?.hotwordSizeMb && (s.sizeMb = f.recommend.hotwordSizeMb), N(f?.modelDownload), s.loaded = !0;
      } catch {
        s.loaded = !1;
      }
    }
    async function g() {
      s.error = "", s.installing = !0, s.pct = 0, s.line = t.t("开始下载…");
      try {
        N(await le("model.download.start", { ids: [s.id] }));
      } catch (f) {
        s.installing = !1, s.error = oe.errorMessage(f);
      }
    }
    let b = null;
    e.onMounted(() => {
      y(), b = Re((f) => {
        f.type === "model_download" && N(f.status) && y();
      });
    }), e.onBeforeUnmount(() => {
      try {
        b?.();
      } catch {
      }
    });
    const S = e.computed(() => JSON.stringify(d(n.settings)) !== JSON.stringify({ ...a, voiceprintThreshold: Number(a.voiceprintThreshold) }));
    function p() {
      Object.assign(a, d(n.settings));
    }
    e.watch(() => n.settings, p, { immediate: !0 });
    async function v() {
      o.value = !0, c.value = "";
      try {
        const f = Math.max(0, Math.min(1, Number(a.voiceprintThreshold) || 0.55)), L = {
          voiceprintThreshold: Math.round(f * 100) / 100,
          glossary: a.glossary.trim(),
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: a.planPrompt.trim(),
          summaryPrompt: a.summaryPrompt.trim(),
          organizePrompt: a.organizePrompt.trim()
        }, j = await le("settings.save", { patch: { ai: L } });
        u.success(t.t("AI 能力配置已保存")), i("saved", j);
      } catch (f) {
        c.value = oe.errorMessage(f);
      } finally {
        o.value = !1;
      }
    }
    return (f, L) => (e.openBlock(), e.createElementBlock("div", UV, [
      e.createElementVNode("header", OV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(f.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(f.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", RV, [
        L[5] || (L[5] = e.createElementVNode(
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
      e.createElementVNode("section", qV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(f.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(Dl),
        e.createElementVNode(
          "p",
          HV,
          e.toDisplayString(f.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", KV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.$t("转写术语表（热词）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": L[0] || (L[0] = (j) => a.glossary = j),
            rows: "4",
            "data-test": "mm-ai-glossary",
            placeholder: f.$t("一行一个，例如：漏扫率、错分率、签收率、D仓、中班")
          }, null, 8, WV), [
            [e.vModelText, a.glossary]
          ])
        ]),
        e.createElementVNode(
          "p",
          GV,
          e.toDisplayString(f.$t("公司自己的指标名、仓号、班次、产品名、客户名等。语音识别常把这类词听成读音相近的别的词（「漏扫率」听成「漏水率」）：下好热词增强模型后，转写时就按这张表识别；连上大模型时，校对还会再按它改一遍。")),
          1
          /* TEXT */
        ),
        s.loaded ? (e.openBlock(), e.createElementBlock("div", YV, [
          s.ready ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("span", JV, [
                L[6] || (L[6] = e.createElementVNode(
                  "i",
                  { class: "ri-check-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(f.$t("热词增强模型已就绪")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "small",
                QV,
                e.toDisplayString(f.$t("转写时按术语表识别行业词，不用等大模型校对；术语表为空时不起作用。")),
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
                XV,
                e.toDisplayString(f.$t("热词增强模型未下载")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                ZV,
                e.toDisplayString(f.$t("下载后（约 {n} MB），本机转写时就按术语表识别行业词，比只靠大模型校对准；录音不出这台电脑。", { n: s.sizeMb })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn sm",
                disabled: s.installing,
                "data-test": "mm-ai-hotword-install",
                onClick: g
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(s.installing ? "ri-loader-4-line spin" : "ri-download-2-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(s.installing ? f.$t("正在下载…") : f.$t("下载")),
                  1
                  /* TEXT */
                )
              ], 8, xV)
            ],
            64
            /* STABLE_FRAGMENT */
          )),
          s.installing && s.pct !== null ? (e.openBlock(), e.createElementBlock("div", eE, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ width: `${s.pct}%` })
              },
              null,
              4
              /* STYLE */
            )
          ])) : e.createCommentVNode("v-if", !0),
          s.line ? (e.openBlock(), e.createElementBlock(
            "small",
            tE,
            e.toDisplayString(s.line),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          s.error ? (e.openBlock(), e.createElementBlock("p", lE, [
            L[7] || (L[7] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(s.error),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode("section", nE, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(f.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", aE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": L[1] || (L[1] = (j) => a.voiceprintThreshold = j),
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
          oE,
          e.toDisplayString(f.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", sE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(f.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(f.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", rE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": L[2] || (L[2] = (j) => a.organizePrompt = j),
            rows: "4",
            placeholder: f.$t("留空使用内置")
          }, null, 8, iE), [
            [e.vModelText, a.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", cE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": L[3] || (L[3] = (j) => a.planPrompt = j),
            rows: "4",
            placeholder: f.$t("留空使用内置")
          }, null, 8, dE), [
            [e.vModelText, a.planPrompt]
          ])
        ]),
        e.createElementVNode("label", mE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": L[4] || (L[4] = (j) => a.summaryPrompt = j),
            rows: "4",
            placeholder: f.$t("留空使用内置")
          }, null, 8, uE), [
            [e.vModelText, a.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", pE, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: o.value || !S.value,
          "data-test": "mm-ai-save",
          onClick: v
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
            e.toDisplayString(f.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, vE),
        S.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: p
          },
          e.toDisplayString(f.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), gE = /* @__PURE__ */ ue(kE, [["__scopeId", "data-v-0003ca1e"]]), yE = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, fE = { class: "mm-pf__head" }, $E = ["disabled", "title"], NE = { class: "ss-muted" }, VE = {
  key: 1,
  class: "ss-note danger"
}, EE = {
  key: 2,
  class: "mm-pf__empty"
}, bE = {
  key: 3,
  class: "ss-table-wrap"
}, hE = { class: "ss-table" }, _E = { class: "num" }, BE = ["data-test"], SE = { class: "nowrap" }, wE = { class: "nowrap" }, DE = { class: "mm-pf__err" }, CE = { class: "num" }, TE = ["disabled", "data-test", "onClick"], IE = {
  key: 4,
  class: "ss-muted"
}, ME = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(l) {
    const r = e.ref([]), n = e.ref(0), i = e.ref(!1), u = e.ref(""), o = e.ref(""), c = e.ref(null), a = e.computed(() => !!ve.value?.pushChannel || !!ve.value?.wecomConnected);
    async function d() {
      try {
        const y = await le("notice.push.failed");
        r.value = y?.items ?? [], n.value = y?.total ?? 0, o.value = "";
      } catch (y) {
        o.value = oe.errorMessage(y);
      } finally {
        i.value = !0;
      }
    }
    async function s(y) {
      u.value = y || "all", o.value = "", c.value = null;
      try {
        c.value = await le("notice.push.retry", y ? { ids: [y] } : { all: !0 }), await Promise.all([d(), _e().catch(() => null)]);
      } catch (g) {
        o.value = oe.errorMessage(g);
      } finally {
        u.value = "";
      }
    }
    let N = null;
    return e.onMounted(() => {
      d(), N = Re((y) => {
        y.type === "changed" && y.scope === "notice" && !u.value && d();
      });
    }), e.onBeforeUnmount(() => N?.()), (y, g) => (e.openBlock(), e.createElementBlock("section", yE, [
      e.createElementVNode("div", fE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(y.$t("推送失败记录")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(y.$t("{n} 条", { n: n.value })),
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
          title: a.value ? "" : y.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: g[0] || (g[0] = (b) => s())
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
            e.toDisplayString(y.$t("全部重发")),
            1
            /* TEXT */
          )
        ], 8, $E)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        NE,
        e.toDisplayString(y.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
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
            e.toDisplayString(y.$t("重发成功 {a} 条，仍失败 {b} 条", { a: c.value.sent, b: c.value.failed })),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      o.value ? (e.openBlock(), e.createElementBlock("p", VE, [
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
      !r.value.length && i.value ? (e.openBlock(), e.createElementBlock(
        "p",
        EE,
        e.toDisplayString(y.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : r.value.length ? (e.openBlock(), e.createElementBlock("div", bE, [
        e.createElementVNode("table", hE, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(y.$t("时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(y.$t("接收人")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(y.$t("通知")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(y.$t("失败原因")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                _E,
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
              e.renderList(r.value, (b) => (e.openBlock(), e.createElementBlock("tr", {
                key: b.id,
                "data-test": `mm-push-row-${b.id}`
              }, [
                e.createElementVNode(
                  "td",
                  SE,
                  e.toDisplayString(e.unref(Pe)(b.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  wE,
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
                  DE,
                  e.toDisplayString(b.error),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", CE, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!u.value || !a.value,
                    "data-test": `mm-push-retry-${b.id}`,
                    onClick: (S) => s(b.id)
                  }, e.toDisplayString(u.value === b.id ? y.$t("发送中…") : y.$t("重发")), 9, TE)
                ])
              ], 8, BE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      n.value > r.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        IE,
        e.toDisplayString(y.$t("只列出最近 {n} 条", { n: r.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), AE = /* @__PURE__ */ ue(ME, [["__scopeId", "data-v-f0a4a0e3"]]), zE = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, jE = { class: "mm-sp__head" }, LE = {
  key: 0,
  class: "ss-note danger"
}, FE = { class: "mm-sw__form" }, PE = { class: "ss-grid" }, UE = { class: "ss-field" }, OE = { class: "ss-field" }, RE = { class: "ss-field" }, qE = {
  key: 0,
  class: "mm-sw__set"
}, HE = { class: "mm-sw__secret" }, KE = ["type", "placeholder"], WE = ["title", "disabled"], GE = { class: "ss-field" }, YE = ["placeholder"], JE = { class: "ss-muted" }, QE = { class: "ss-actions" }, XE = ["disabled"], ZE = ["disabled"], xE = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, eb = { class: "mm-sw__h" }, tb = { class: "mm-sw__steps" }, lb = { class: "ss-field" }, nb = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, ab = ["placeholder"], ob = { class: "ss-muted" }, sb = { class: "ss-actions" }, rb = ["disabled"], ib = ["disabled"], cb = ["disabled"], db = { class: "mm-sw__events" }, mb = { class: "ss-table-wrap" }, ub = { class: "ss-table" }, pb = { class: "num" }, vb = { class: "wrap" }, kb = { class: "wrap" }, gb = { class: "ss-muted" }, yb = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = t.t("标题 + 摘要 + 按钮"), o = [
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
    ], c = Ae.useDialog(), a = $e.useNotificationStore(), d = e.ref(!1), s = e.ref(""), N = e.ref(""), y = e.ref(null), g = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), b = e.computed(() => !!ve.value?.wecomConnected), S = e.computed(() => ve.value?.pushChannel ?? (b.value ? "app" : null)), p = e.ref(""), v = e.ref(!1);
    async function f() {
      if (!v.value && !g.secret && n.settings.wecom.hasSecret)
        try {
          const E = await le("wecom.secret.reveal");
          g.secret = E?.secret || "";
        } catch (E) {
          N.value = oe.errorMessage(E);
          return;
        }
      v.value = !v.value;
    }
    const L = e.ref(null), j = e.computed(() => !g.corpId.trim() && !g.agentId.trim()), w = e.computed(() => j.value ? !!(n.settings.wecom.corpId || n.settings.wecom.agentId || n.settings.wecom.hasSecret) : !!g.corpId.trim() && !!g.agentId.trim() && (n.settings.wecom.hasSecret || !!g.secret));
    e.watch(() => n.settings.wecom, (E) => {
      Object.assign(g, { corpId: E?.corpId ?? "", agentId: E?.agentId ?? "", secret: g.secret, cardBaseUrl: E?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function T() {
      if (!(j.value && !await c.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        d.value = !0, s.value = "save", N.value = "", y.value = null;
        try {
          const E = { corpId: g.corpId.trim(), agentId: g.agentId.trim(), cardBaseUrl: g.cardBaseUrl.trim() };
          g.secret && (E.secret = g.secret), await le("wecom.save", E), j.value && (g.secret = "", v.value = !1), a.success(j.value ? t.t("已断开企微") : t.t("企微配置已保存")), i("saved"), await _e().catch(() => null);
        } catch (E) {
          N.value = oe.errorMessage(E);
        } finally {
          d.value = !1, s.value = "";
        }
      }
    }
    async function z(E, A) {
      d.value = !0, s.value = E, N.value = "", L.value = null;
      try {
        await A();
      } catch (H) {
        L.value = { ok: !1, error: oe.errorMessage(H) };
      } finally {
        d.value = !1, s.value = "";
      }
    }
    function q() {
      return z("hook", async () => {
        await le("wecom.webhook.save", { url: p.value.trim() }), p.value = "", a.success(t.t("群机器人已保存")), i("saved"), await _e().catch(() => null);
      });
    }
    function h() {
      return z("hookTest", async () => {
        const E = await le("wecom.webhook.test");
        L.value = { ok: !!E?.ok, error: E?.error };
      });
    }
    async function $() {
      await c.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await z("hook", async () => {
        await le("wecom.webhook.save", { url: "" }), a.success(t.t("已移除群机器人")), i("saved"), await _e().catch(() => null);
      });
    }
    async function V() {
      d.value = !0, s.value = "test", N.value = "", y.value = null;
      try {
        const E = await le("wecom.test");
        y.value = { ok: !!E?.ok, error: E?.error }, await _e().catch(() => null);
      } catch (E) {
        y.value = { ok: !1, error: oe.errorMessage(E) };
      } finally {
        d.value = !1, s.value = "";
      }
    }
    return (E, A) => (e.openBlock(), e.createElementBlock("div", zE, [
      e.createElementVNode("header", jE, [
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
            class: e.normalizeClass(["ss-chip", S.value ? "ok" : "warn"]),
            "data-test": "mm-wecom-state"
          },
          e.toDisplayString(S.value === "app" ? E.$t("企微已连接") : S.value === "webhook" ? E.$t("群机器人已连接") : E.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", LE, [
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
      y.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", y.value.ok ? "ok" : "danger"]),
          "data-test": "mm-wecom-test-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(y.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(y.value.ok ? E.$t("连接正常") : y.value.error || E.$t("连接失败")),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", FE, [
        e.createElementVNode("div", PE, [
          e.createElementVNode("label", UE, [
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
                "onUpdate:modelValue": A[0] || (A[0] = (H) => g.corpId = H),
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
          e.createElementVNode("label", OE, [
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
                "onUpdate:modelValue": A[1] || (A[1] = (H) => g.agentId = H),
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
          e.createElementVNode("label", RE, [
            e.createElementVNode("span", null, [
              A[11] || (A[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              l.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                qE,
                e.toDisplayString(E.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", HE, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": A[2] || (A[2] = (H) => g.secret = H),
                type: v.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: l.settings.wecom.hasSecret ? E.$t("已保存，点右边的眼睛查看") : E.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, KE), [
                [e.vModelDynamic, g.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: v.value ? E.$t("隐藏") : E.$t("查看"),
                disabled: d.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: f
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
              ], 8, WE)
            ])
          ])
        ]),
        e.createElementVNode("label", GE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(E.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[3] || (A[3] = (H) => g.cardBaseUrl = H),
            type: "url",
            placeholder: E.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, YE), [
            [e.vModelText, g.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          JE,
          e.toDisplayString(E.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", QE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !w.value,
            "data-test": "mm-wecom-save",
            onClick: T
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && s.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, XE),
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
                class: e.normalizeClass(d.value && s.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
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
          ], 8, ZE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: A[4] || (A[4] = (H) => e.unref(Ie)(e.unref(Ue).profile))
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
            onClick: A[5] || (A[5] = (H) => e.unref(Ie)(e.unref(Ue).apps))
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
      e.createElementVNode("section", xE, [
        e.createElementVNode("h4", eb, [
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
            onClick: A[6] || (A[6] = (H) => e.unref(Ie)(e.unref(Ue).webhookDoc))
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
        e.createElementVNode("ol", tb, [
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
        e.createElementVNode("label", lb, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(E.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              nb,
              e.toDisplayString(E.$t("已配置")) + " " + e.toDisplayString(l.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[7] || (A[7] = (H) => p.value = H),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: l.settings.wecom.hasWebhook ? E.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, ab), [
            [e.vModelText, p.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          ob,
          e.toDisplayString(E.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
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
              e.toDisplayString(L.value.ok ? E.$t("已发到群里，请到企微群里看一眼") : L.value.error || E.$t("发送失败")),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", sb, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !p.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: q
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && s.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, rb),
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
                class: e.normalizeClass(d.value && s.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
          ], 8, ib),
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
          ], 8, cb)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(AE),
      e.createElementVNode("section", db, [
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
        e.createElementVNode("div", mb, [
          e.createElementVNode("table", ub, [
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
                e.renderList(o, (H, Y) => e.createElementVNode("tr", { key: Y }, [
                  e.createElementVNode(
                    "td",
                    pb,
                    e.toDisplayString(Y + 1),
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
                    vb,
                    e.toDisplayString(H.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    kb,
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
          gb,
          e.toDisplayString(E.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), fb = /* @__PURE__ */ ue(yb, [["__scopeId", "data-v-c940056b"]]), $b = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, Nb = {
  class: "mm-spa",
  "data-test": "mm-params"
}, Vb = { class: "mm-sp__head" }, Eb = {
  key: 0,
  class: "ss-note danger"
}, bb = { class: "mm-spa__list" }, hb = { class: "mm-spa__num" }, _b = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], Bb = {
  key: 1,
  class: "ss-note warn"
}, Sb = { class: "ss-actions" }, wb = ["disabled"], Db = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsParams",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: r }) {
    const n = [
      { key: "confirmTimeoutHours", title: t.t("发言确认超时"), hint: t.t("发言人超过这么久没确认，就催办一次（不改状态）"), unit: t.t("小时"), min: 1, max: 720 },
      { key: "dueRemindDays", title: t.t("到期提前提醒"), hint: t.t("任务截止前几天提醒部门负责人"), unit: t.t("天"), min: 0, max: 30 },
      { key: "trackCycleDays", title: t.t("进度跟踪周期"), hint: t.t("多久提醒部门负责人更新一次进度"), unit: t.t("天"), min: 1, max: 90 },
      { key: "reportCycleDays", title: t.t("周报周期"), hint: t.t("多久给任务负责人和项目负责人发一份进度汇总报告"), unit: t.t("天"), min: 1, max: 90 }
    ], i = l, u = r, o = $e.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), s = e.computed(() => n.some((S) => Number(d[S.key]) !== i.settings[S.key])), N = e.computed(() => {
      for (const S of n) {
        const p = Number(d[S.key]);
        if (!Number.isInteger(p) || p < S.min || p > S.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: S.title, a: S.min, b: S.max });
      }
      return "";
    });
    function y() {
      for (const S of n) d[S.key] = i.settings[S.key];
    }
    function g() {
      for (const S of n) d[S.key] = $b[S.key];
    }
    e.watch(() => i.settings, y, { immediate: !0 });
    async function b() {
      c.value = !0, a.value = "";
      try {
        const S = Object.fromEntries(n.map((v) => [v.key, Number(d[v.key])])), p = await le("settings.save", { patch: S });
        o.success(t.t("参数已保存")), u("saved", p);
      } catch (S) {
        a.value = oe.errorMessage(S);
      } finally {
        c.value = !1;
      }
    }
    return (S, p) => (e.openBlock(), e.createElementBlock("div", Nb, [
      e.createElementVNode("header", Vb, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(S.$t("参数设置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(S.$t("催办与提醒周期。提醒只推消息，不改任何状态；逾期是任务上的标记，不是状态。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", Eb, [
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
      e.createElementVNode("ul", bb, [
        (e.openBlock(), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(n, (v) => e.createElementVNode("li", {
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
            e.createElementVNode("label", hb, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (f) => d[v.key] = f,
                type: "number",
                min: v.min,
                max: v.max,
                step: "1",
                "aria-label": v.title,
                "data-test": `mm-param-${v.key}`
              }, null, 8, _b), [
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
      N.value ? (e.openBlock(), e.createElementBlock("p", Bb, [
        p[1] || (p[1] = e.createElementVNode(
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
      e.createElementVNode("div", Sb, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !s.value || !!N.value,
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
            e.toDisplayString(S.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, wb),
        s.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: y
          },
          e.toDisplayString(S.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: g
          },
          e.toDisplayString(S.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), Cb = /* @__PURE__ */ ue(Db, [["__scopeId", "data-v-ae3507ae"]]), Cl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Cl) throw new Error("宿主模块未就绪：npm:qrcode");
const Tl = Cl.default, Tb = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, Ib = { class: "mm-sp__head" }, Mb = {
  key: 0,
  class: "ss-note danger"
}, Ab = { class: "mm-sm__svc" }, zb = { class: "mm-sm__addr" }, jb = {
  key: 0,
  class: "mono"
}, Lb = {
  key: 1,
  class: "muted"
}, Fb = { class: "ss-muted" }, Pb = { class: "mm-sm__tools" }, Ub = { class: "mm-sm__qr" }, Ob = { class: "mm-search" }, Rb = ["placeholder", "aria-label"], qb = { class: "ss-table-wrap" }, Hb = { class: "ss-table" }, Kb = { class: "num" }, Wb = { key: 0 }, Gb = {
  colspan: "4",
  class: "mm-sm__empty"
}, Yb = { class: "mm-sm__link" }, Jb = { class: "mono" }, Qb = ["src", "alt"], Xb = {
  key: 1,
  class: "ss-muted"
}, Zb = { class: "num" }, xb = ["disabled", "title", "data-test", "onClick"], eh = ["disabled", "data-test", "onClick"], th = { class: "mm-sm__foot" }, lh = ["aria-label"], nh = ["disabled", "aria-label"], ah = ["onClick"], oh = ["disabled", "aria-label"], sh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(l) {
    const r = l, n = Ae.useDialog(), i = $e.useNotificationStore(), u = e.ref({ running: !!ve.value?.mobile.running, url: ve.value?.mobile.url }), o = e.ref(""), c = e.ref(""), a = e.ref(""), d = e.ref(1), s = e.ref(!1), N = e.reactive({}), y = e.reactive({}), g = (w) => r.depts.find((T) => T.id === w)?.name || "", b = e.computed(() => r.people.filter((w) => !w.left && Ut(w, g(w.deptId), a.value))), S = e.computed(() => El(b.value, d.value, 10));
    e.watch(a, () => {
      d.value = 1;
    });
    async function p() {
      try {
        const w = await le("mobile.status");
        w && (u.value = { running: !!w.running, url: w.url });
      } catch (w) {
        c.value = oe.errorMessage(w);
      }
    }
    async function v(w) {
      !N[w] || y[w] || (y[w] = await Tl.toDataURL(N[w], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function f(w) {
      o.value = w.id, c.value = "";
      try {
        if (!N[w.id]) {
          const T = St(await le("mobile.link", { personId: w.id }));
          if (!T) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[w.id] = T;
        }
        s.value && await v(w.id), await wt(N[w.id]) && i.success(t.t("已复制 {name} 的专属链接", { name: w.name }));
      } catch (T) {
        c.value = oe.errorMessage(T);
      } finally {
        o.value = "";
      }
    }
    async function L(w) {
      if (await n.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: w.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        o.value = w.id, c.value = "";
        try {
          const z = St(await le("mobile.link", { personId: w.id, reset: !0 }));
          if (!z) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[w.id] = z, delete y[w.id], s.value && await v(w.id), i.success(t.t("已重置 {name} 的专属链接", { name: w.name }));
        } catch (z) {
          c.value = oe.errorMessage(z);
        } finally {
          o.value = "";
        }
      }
    }
    e.watch(s, (w) => {
      w && Object.keys(N).forEach((T) => {
        v(T);
      });
    });
    let j = null;
    return e.onMounted(() => {
      p(), j = Re((w) => {
        w.type === "mobile" && (u.value = { running: w.running, url: w.url }, w.running || (Object.keys(N).forEach((T) => delete N[T]), Object.keys(y).forEach((T) => delete y[T])));
      });
    }), e.onBeforeUnmount(() => j?.()), (w, T) => (e.openBlock(), e.createElementBlock("div", Tb, [
      e.createElementVNode("header", Ib, [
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
            class: e.normalizeClass(["ss-chip", u.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(u.value.running ? w.$t("运行中") : w.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", Mb, [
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
      e.createElementVNode("section", Ab, [
        e.createElementVNode("div", zb, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(w.$t("局域网地址")),
            1
            /* TEXT */
          ),
          u.value.running && u.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            jb,
            e.toDisplayString(u.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            Lb,
            e.toDisplayString(w.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: T[0] || (T[0] = (z) => e.unref(it)("home"))
        }, [
          T[6] || (T[6] = e.createElementVNode(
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
        Fb,
        e.toDisplayString(w.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Pb, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(w.$t("每人专属链接")),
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
        e.createElementVNode("label", Ub, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": T[1] || (T[1] = (z) => s.value = z),
              type: "checkbox",
              "data-test": "mm-mobile-qr"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelCheckbox, s.value]
          ]),
          e.createTextVNode(
            e.toDisplayString(w.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", Ob, [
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
            "onUpdate:modelValue": T[2] || (T[2] = (z) => a.value = z),
            type: "search",
            placeholder: w.$t("搜索员工"),
            "aria-label": w.$t("搜索员工")
          }, null, 8, Rb), [
            [e.vModelText, a.value]
          ])
        ])
      ]),
      e.createElementVNode("div", qb, [
        e.createElementVNode("table", Hb, [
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
                Kb,
                e.toDisplayString(w.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            S.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Wb, [
              e.createElementVNode(
                "td",
                Gb,
                e.toDisplayString(w.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(S.value.rows, (z) => (e.openBlock(), e.createElementBlock("tr", {
                key: z.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(ot, {
                    name: z.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(g(z.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", Yb, [
                  N[z.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        Jb,
                        e.toDisplayString(N[z.id]),
                        1
                        /* TEXT */
                      ),
                      s.value && y[z.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: y[z.id],
                        alt: w.$t("{name} 的专属链接二维码", { name: z.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, Qb)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", Xb, "—"))
                ]),
                e.createElementVNode("td", Zb, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !u.value.running || o.value === z.id,
                    title: u.value.running ? "" : w.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${z.id}`,
                    onClick: (q) => f(z)
                  }, e.toDisplayString(N[z.id] ? w.$t("复制链接") : w.$t("生成并复制")), 9, xb),
                  N[z.id] ? (e.openBlock(), e.createElementBlock(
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
                        disabled: o.value === z.id,
                        "data-test": `mm-mobile-reset-${z.id}`,
                        onClick: (q) => L(z)
                      }, e.toDisplayString(w.$t("重置")), 9, eh)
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
      e.createElementVNode("footer", th, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(w.$t("共 {n} 人", { n: b.value.length })),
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
        S.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": w.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: S.value.page <= 1,
            "aria-label": w.$t("上一页"),
            onClick: T[3] || (T[3] = (z) => d.value = S.value.page - 1)
          }, [...T[10] || (T[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, nh),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(S.value.pages, (z) => (e.openBlock(), e.createElementBlock("button", {
              key: z,
              type: "button",
              class: e.normalizeClass({ on: z === S.value.page }),
              onClick: (q) => d.value = z
            }, e.toDisplayString(z), 11, ah))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: S.value.page >= S.value.pages,
            "aria-label": w.$t("下一页"),
            onClick: T[4] || (T[4] = (z) => d.value = S.value.page + 1)
          }, [...T[11] || (T[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, oh)
        ], 8, lh)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), rh = /* @__PURE__ */ ue(sh, [["__scopeId", "data-v-cee4d1a1"]]), ih = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, ch = { class: "mm-sp__head" }, dh = {
  key: 0,
  class: "ss-note danger"
}, mh = { class: "ss-note warn" }, uh = { class: "mm-sd__cards" }, ph = { class: "mm-sd__card" }, vh = ["disabled"], kh = { class: "mm-sd__card" }, gh = ["disabled"], yh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = r, i = Ae.useDialog(), u = $e.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.ref("");
    async function d(y, g) {
      o.value = !0, c.value = y, a.value = "";
      try {
        await le(y === "load" ? "demo.load" : "demo.clear"), await _e().catch(() => null), u.success(g), n("changed");
      } catch (b) {
        a.value = oe.errorMessage(b);
      } finally {
        o.value = !1, c.value = "";
      }
    }
    async function s() {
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
    return (y, g) => (e.openBlock(), e.createElementBlock("div", ih, [
      e.createElementVNode("header", ch, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(y.$t("演示数据")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(y.$t("一键载入演示组织（20 人、6 个部门）和 3 个项目，以及若干会议、任务、异议，与原型同名，用来演示完整闭环或培训；也可以一键清空。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", dh, [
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
      e.createElementVNode("p", mh, [
        g[1] || (g[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(y.$t("演示数据和正式数据在同一个工作台里。正式使用前请先清空演示数据；清空不能撤销。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", uh, [
        e.createElementVNode("section", ph, [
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
              e.toDisplayString(y.$t("载入演示数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(y.$t("载入后右上角「当前身份」可以切到任意演示人员，看每个角色的按钮")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value,
            "data-test": "mm-demo-load",
            onClick: s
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
              e.toDisplayString(y.$t("载入")),
              1
              /* TEXT */
            )
          ], 8, vh)
        ]),
        e.createElementVNode("section", kh, [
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
              e.toDisplayString(y.$t("清空数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(y.$t("删除全部项目、会议（含上传的文件）、任务和通知；组织、声纹与系统设置保留")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn danger",
            disabled: o.value,
            "data-test": "mm-demo-clear",
            onClick: N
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
              e.toDisplayString(y.$t("清空")),
              1
              /* TEXT */
            )
          ], 8, gh)
        ])
      ])
    ]));
  }
}), fh = /* @__PURE__ */ ue(yh, [["__scopeId", "data-v-2c906f2d"]]), $h = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, Nh = { class: "mm-pagehead" }, Vh = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, Eh = ["aria-label"], bh = ["aria-current", "data-test", "onClick"], hh = {
  key: 0,
  class: "ss-note danger"
}, _h = {
  key: 1,
  class: "ss-muted"
}, Bh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsTab",
  setup(l, { expose: r }) {
    const n = [
      { key: "voiceprint", title: t.t("声纹库"), sub: t.t("采集链接与采集情况") },
      { key: "org", title: t.t("通讯录同步"), sub: t.t("企微部门与成员") },
      { key: "roles", title: t.t("角色权限"), sub: t.t("管理员与可创建项目人员") },
      { key: "ai", title: t.t("AI 能力配置"), sub: t.t("转写、声纹、方案、总结") },
      { key: "wecom", title: t.t("消息推送"), sub: t.t("14 类企微通知") },
      { key: "params", title: t.t("参数设置"), sub: t.t("催办与提醒周期") },
      { key: "mobile", title: t.t("手机端"), sub: t.t("手机页服务与专属链接") },
      { key: "demo", title: t.t("演示数据"), sub: t.t("载入或清空演示组织与项目") }
    ], i = e.ref("voiceprint"), u = e.ref(null), o = e.ref(null), { paneStyle: c } = vl(u);
    e.watch(i, () => {
      o.value && (o.value.scrollTop = 0);
    }), e.watch(qt, (T) => {
      T && n.some((z) => z.key === T) && (i.value = T), T && (qt.value = "");
    }, { immediate: !0 });
    const a = e.ref(null), d = e.ref([]), s = e.ref([]), N = e.ref(0), y = e.ref(""), g = e.computed(() => !!ve.value?.me.isAdmin);
    async function b() {
      try {
        a.value = await le("settings.get"), y.value = "";
      } catch (T) {
        y.value = oe.errorMessage(T);
      }
    }
    async function S() {
      try {
        const T = await le("people.list");
        d.value = T?.people ?? [], s.value = T?.depts ?? [];
      } catch (T) {
        y.value = oe.errorMessage(T);
      }
    }
    let p = 0;
    async function v() {
      p = Date.now(), N.value += 1, await Promise.all([b(), S(), _e().catch(() => null)]);
    }
    async function f(T) {
      T && typeof T == "object" && "adminIds" in T ? a.value = T : await b(), await _e().catch(() => null);
    }
    let L = null, j = null;
    e.onMounted(() => {
      g.value && v(), j = Re((T) => {
        T.type !== "changed" || !["all", "org", "settings"].includes(T.scope) || (L && clearTimeout(L), L = setTimeout(() => {
          L = null, g.value && v();
        }, 300));
      });
    }), e.watch(g, (T) => {
      T && !a.value && v();
    });
    function w() {
      L || !g.value || Date.now() - p < 800 || (L = setTimeout(() => {
        L = null, v();
      }, 300));
    }
    return r({ refresh: w }), e.onBeforeUnmount(() => {
      j?.(), L && clearTimeout(L);
    }), (T, z) => (e.openBlock(), e.createElementBlock("div", $h, [
      e.createElementVNode("header", Nh, [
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
                "aria-label": T.$t("设置项")
              }, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(n, (q) => e.createElementVNode("button", {
                    key: q.key,
                    type: "button",
                    class: e.normalizeClass({ on: i.value === q.key }),
                    "aria-current": i.value === q.key ? "page" : void 0,
                    "data-test": `mm-settings-menu-${q.key}`,
                    onClick: (h) => i.value = q.key
                  }, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(q.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(q.sub),
                      1
                      /* TEXT */
                    )
                  ], 10, bh)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, Eh),
              e.createElementVNode(
                "section",
                {
                  ref_key: "panelEl",
                  ref: o,
                  class: "mm-settings__panel",
                  "data-test": "mm-settings-panel"
                },
                [
                  y.value ? (e.openBlock(), e.createElementBlock("p", hh, [
                    z[0] || (z[0] = e.createElementVNode(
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
                  !a.value && !y.value ? (e.openBlock(), e.createElementBlock(
                    "p",
                    _h,
                    e.toDisplayString(T.$t("加载中…")),
                    1
                    /* TEXT */
                  )) : a.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      i.value === "voiceprint" ? (e.openBlock(), e.createBlock(U$, {
                        key: 0,
                        people: d.value,
                        depts: s.value,
                        "refresh-seq": N.value
                      }, null, 8, ["people", "depts", "refresh-seq"])) : i.value === "org" ? (e.openBlock(), e.createBlock(EN, {
                        key: 1,
                        people: d.value,
                        depts: s.value,
                        onChanged: v
                      }, null, 8, ["people", "depts"])) : i.value === "roles" ? (e.openBlock(), e.createBlock(zN, {
                        key: 2,
                        settings: a.value,
                        people: d.value,
                        depts: s.value,
                        onSaved: f
                      }, null, 8, ["settings", "people", "depts"])) : i.value === "ai" ? (e.openBlock(), e.createBlock(gE, {
                        key: 3,
                        settings: a.value,
                        onSaved: f
                      }, null, 8, ["settings"])) : i.value === "wecom" ? (e.openBlock(), e.createBlock(fb, {
                        key: 4,
                        settings: a.value,
                        onSaved: f
                      }, null, 8, ["settings"])) : i.value === "params" ? (e.openBlock(), e.createBlock(Cb, {
                        key: 5,
                        settings: a.value,
                        onSaved: f
                      }, null, 8, ["settings"])) : i.value === "mobile" ? (e.openBlock(), e.createBlock(rh, {
                        key: 6,
                        people: d.value,
                        depts: s.value
                      }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(fh, {
                        key: 7,
                        onChanged: v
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
        Vh,
        e.toDisplayString(T.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Sh = /* @__PURE__ */ ue(Bh, [["__scopeId", "data-v-bdf827d5"]]), wh = { class: "mm-mob__bar" }, Dh = { class: "mm-mob__visual" }, Ch = ["title"], Th = ["src", "alt"], Ih = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Mh = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, Ah = { class: "mm-mob__info" }, zh = { class: "mm-mob__top" }, jh = { class: "mm-mob__title" }, Lh = { class: "mm-mob__pill" }, Fh = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, Ph = {
  key: 1,
  class: "muted"
}, Uh = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, Oh = {
  key: 0,
  class: "mm-mob__desc"
}, Rh = { class: "mm-mob__note" }, qh = { class: "mm-mob__ops" }, Hh = ["disabled"], Kh = ["disabled"], Wh = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, Gh = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, Yh = { class: "mm-card__head" }, Jh = ["disabled"], Qh = ["disabled"], Xh = {
  key: 0,
  class: "ss-note danger"
}, Zh = { class: "mm-mob__addr" }, xh = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, e_ = {
  key: 1,
  class: "muted"
}, t_ = {
  key: 1,
  class: "mm-mob__qr"
}, l_ = ["src", "alt"], n_ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, a_ = { class: "mm-mob__qr-text" }, o_ = { class: "mm-mob__qr-acts" }, s_ = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, r_ = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, i_ = { class: "mm-mob__note" }, c_ = { class: "mm-mob-modal__box" }, d_ = { class: "mm-mob-modal__head" }, m_ = ["src", "alt"], u_ = {
  key: 0,
  class: "mono"
}, p_ = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(l) {
    const r = $e.useNotificationStore(), n = e.ref({ ...ve.value?.mobile ?? {}, running: !!ve.value?.mobile.running }), i = e.ref(!1), u = e.ref(""), o = e.ref(""), c = e.ref(""), a = e.ref(!1), d = e.computed(() => ve.value?.me?.person ?? null), s = e.computed(() => !!ve.value?.me?.isAdmin);
    async function N() {
      if (o.value = "", c.value = "", a.value = !1, !(!n.value.running || !d.value))
        try {
          const v = St(await le("mobile.link", {}));
          if (!v) return;
          o.value = v, c.value = await Tl.toDataURL(v, { margin: 1, width: 264 }).catch(() => "");
        } catch (v) {
          u.value = oe.errorMessage(v);
        }
    }
    async function y() {
      try {
        const v = await le("mobile.status");
        v && (n.value = { ...v, running: !!v.running });
      } catch (v) {
        u.value = oe.errorMessage(v);
      }
    }
    async function g(v) {
      i.value = !0, u.value = "";
      try {
        const f = await le(v ? "mobile.start" : "mobile.stop");
        f && typeof f == "object" && "running" in f ? n.value = { ...f, running: !!f.running } : await y(), r.success(v ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (f) {
        u.value = oe.errorMessage(f);
      } finally {
        i.value = !1;
      }
    }
    async function b() {
      o.value && await wt(o.value) && r.success(t.t("已复制专属链接"));
    }
    function S(v) {
      v.key === "Escape" && a.value && (a.value = !1);
    }
    e.watch(() => [n.value.running, n.value.url, d.value?.id], () => {
      N();
    });
    let p = null;
    return e.onMounted(() => {
      y().then(N), p = Re((v) => {
        v.type === "mobile" && (n.value = { ...n.value, running: v.running, url: v.url }, ve.value && (ve.value.mobile = { ...ve.value.mobile, running: v.running, url: v.url }), y());
      }), document.addEventListener("keydown", S);
    }), e.onBeforeUnmount(() => {
      p?.(), document.removeEventListener("keydown", S);
    }), (v, f) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", wh, [
              e.createElementVNode("div", Dh, [
                n.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    c.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: v.$t("用手机扫码打开"),
                      onClick: f[0] || (f[0] = (L) => a.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: c.value,
                        alt: v.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, Th),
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
                    ], 8, Ch)) : (e.openBlock(), e.createElementBlock("span", Ih, [...f[10] || (f[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", Mh, [...f[11] || (f[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", Ah, [
                e.createElementVNode("div", zh, [
                  e.createElementVNode("span", jh, [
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
                      e.toDisplayString(v.$t("手机端")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                        "data-test": "mm-mobile-state"
                      },
                      e.toDisplayString(n.value.running ? v.$t("运行中") : v.$t("未开启")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("span", Lh, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(v.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      Fh,
                      e.toDisplayString(n.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      Ph,
                      e.toDisplayString(s.value ? v.$t("服务未开启") : v.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  n.value.publicBase && !(n.value.running && n.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", Uh, [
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
                      e.toDisplayString(v.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                n.value.running ? (e.openBlock(), e.createElementBlock("p", Oh, [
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
                  Rh,
                  e.toDisplayString(v.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", qh, [
                n.value.running && o.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-copy",
                      onClick: b
                    }, [
                      f[14] || (f[14] = e.createElementVNode(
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
                      onClick: f[1] || (f[1] = (L) => e.unref(Ie)(o.value))
                    }, [
                      f[15] || (f[15] = e.createElementVNode(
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
                s.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    n.value.running ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: i.value,
                      "data-test": "mm-mobile-stop",
                      onClick: f[3] || (f[3] = (L) => g(!1))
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
                        e.toDisplayString(v.$t("停止服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, Kh)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: i.value,
                      "data-test": "mm-mobile-start",
                      onClick: f[2] || (f[2] = (L) => g(!0))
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
                        e.toDisplayString(v.$t("开启手机页服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, Hh))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", Wh, [
              f[16] || (f[16] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", Gh, [
              f[17] || (f[17] = e.createElementVNode(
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
                s.value ? (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("header", Yh, [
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
                  class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                  "data-test": "mm-mobile-state"
                },
                e.toDisplayString(n.value.running ? v.$t("运行中") : v.$t("未开启")),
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
              s.value ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  n.value.running ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: i.value,
                    "data-test": "mm-mobile-stop",
                    onClick: f[5] || (f[5] = (L) => g(!1))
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
                      e.toDisplayString(v.$t("停止服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, Qh)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: i.value,
                    "data-test": "mm-mobile-start",
                    onClick: f[4] || (f[4] = (L) => g(!0))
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
                      e.toDisplayString(v.$t("开启手机页服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, Jh))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", Xh, [
              f[19] || (f[19] = e.createElementVNode(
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
            e.createElementVNode("div", Zh, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(v.$t("局域网地址")),
                1
                /* TEXT */
              ),
              n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                xh,
                e.toDisplayString(n.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                e_,
                e.toDisplayString(s.value ? v.$t("服务未开启") : v.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            n.value.running ? (e.openBlock(), e.createElementBlock("div", t_, [
              c.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: c.value,
                alt: v.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, l_)) : (e.openBlock(), e.createElementBlock("span", n_, [...f[20] || (f[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", a_, [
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
                e.createElementVNode("div", o_, [
                  o.value ? (e.openBlock(), e.createElementBlock(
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
                  o.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: f[6] || (f[6] = (L) => e.unref(Ie)(o.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(v.$t("在浏览器打开")) + " ",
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", s_, [
              f[22] || (f[22] = e.createElementVNode(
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
                s.value ? (e.openBlock(), e.createElementBlock(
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
            ])) : n.value.publicBase ? (e.openBlock(), e.createElementBlock("p", r_, [
              f[23] || (f[23] = e.createElementVNode(
                "i",
                { class: "ri-global-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(v.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              i_,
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
            onClick: f[8] || (f[8] = e.withModifiers((L) => a.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", c_, [
              e.createElementVNode("div", d_, [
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
                  onClick: f[7] || (f[7] = (L) => a.value = !1)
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
                src: c.value,
                alt: v.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, m_),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(d.value ? v.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : ""),
                1
                /* TEXT */
              ),
              n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                u_,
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
}), Il = /* @__PURE__ */ ue(p_, [["__scopeId", "data-v-4b081dd9"]]), v_ = ["aria-label"], k_ = { class: "mm-sw2" }, g_ = { class: "mm-sw2__head" }, y_ = { class: "mm-sw2__title" }, f_ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, $_ = { class: "mm-bar" }, N_ = { class: "mm-sw2__body" }, V_ = ["aria-label"], E_ = ["data-test", "onClick"], b_ = { class: "mm-sw2__num" }, h_ = {
  key: 0,
  class: "ri-check-line"
}, __ = { class: "mm-sw2__stxt" }, B_ = { class: "mm-sw2__panel" }, S_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, w_ = { class: "ss-muted" }, D_ = ["placeholder"], C_ = { class: "mm-sw2__people" }, T_ = ["disabled", "data-test", "onClick"], I_ = {
  key: 0,
  class: "ss-muted"
}, M_ = {
  key: 0,
  class: "ss-note danger"
}, A_ = {
  key: 0,
  class: "ss-note danger"
}, z_ = {
  key: 1,
  class: "ss-note"
}, j_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, L_ = { class: "ss-muted" }, F_ = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, P_ = { class: "mm-sw2__items" }, U_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, O_ = ["disabled"], R_ = ["disabled"], q_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, H_ = ["disabled"], K_ = ["disabled"], W_ = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, G_ = {
  key: 1,
  class: "ss-note danger"
}, Y_ = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, J_ = { class: "ss-muted" }, Q_ = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, X_ = { class: "mm-sw2__opts" }, Z_ = ["disabled"], x_ = { class: "mm-sw2__row" }, eB = ["disabled"], tB = { class: "mm-sw2__links" }, lB = { class: "mm-sw2__form" }, nB = { class: "mm-sw2__secret" }, aB = ["type", "placeholder"], oB = ["title", "disabled"], sB = ["disabled"], rB = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, iB = { class: "mm-sw2__ol" }, cB = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, dB = { class: "mono" }, mB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, uB = { class: "ss-muted" }, pB = { class: "mm-sw2__box" }, vB = { class: "mm-sw2__boxhead" }, kB = { class: "mm-sw2__ol" }, gB = { class: "mm-sw2__row" }, yB = ["placeholder"], fB = ["disabled"], $B = ["disabled"], NB = { class: "mm-sw2__box" }, VB = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, EB = { class: "mm-sw2__row" }, bB = { class: "mm-sw2__who" }, hB = ["placeholder"], _B = ["disabled"], BB = { class: "ss-muted" }, SB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, wB = { class: "ss-muted" }, DB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, CB = { class: "ss-muted" }, TB = {
  key: 0,
  class: "ss-note warn"
}, IB = { class: "mm-sw2__consent" }, MB = { class: "mm-sw2__row" }, AB = ["disabled"], zB = ["disabled"], jB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, LB = { class: "ss-muted" }, FB = ["disabled"], PB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, UB = { class: "mm-sw2__sum" }, OB = ["onClick"], RB = { class: "ss-muted" }, qB = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, HB = { class: "mm-sw2__foot" }, KB = ["disabled"], WB = ["disabled"], GB = /* @__PURE__ */ e.defineComponent({
  __name: "SetupWizard",
  emits: ["close", "done"],
  setup(l, { emit: r }) {
    const n = [
      { key: "models", title: t.t("电脑配置与语音模型") },
      { key: "org", title: t.t("组织架构") },
      { key: "push", title: t.t("通知推送") },
      { key: "mobile", title: t.t("手机端") },
      { key: "voice", title: t.t("采集你的声纹") },
      { key: "ai", title: t.t("大模型") }
    ], i = [...n.map((U) => U.key), "finish"], u = r, o = e.ref(null), c = e.ref("models"), a = e.computed(() => i.indexOf(c.value)), d = e.reactive(/* @__PURE__ */ new Set()), s = e.ref(""), N = e.ref(""), y = e.ref(!1), g = e.ref(""), b = e.ref(""), S = e.ref(""), p = e.ref(null), v = e.reactive({ corpId: "", agentId: "", secret: "" }), f = e.ref(""), L = e.ref(null), j = e.ref(""), w = e.ref(!1), T = e.ref(null), z = e.ref(null), q = e.ref(null), h = e.ref(!1), $ = e.ref(!1), V = e.ref(!1), E = e.ref([]), A = e.ref([]), H = e.ref(""), Y = e.computed(() => {
      const U = H.value.trim(), Z = U ? E.value.filter((Ee) => Ee.name.includes(U)) : E.value, ie = [];
      for (const Ee of A.value) {
        const Ke = Z.filter((pt) => pt.deptId === Ee.id);
        Ke.length && ie.push({ id: Ee.id, name: Ee.name, people: Ke });
      }
      const ge = Z.filter((Ee) => !A.value.some((Ke) => Ke.id === Ee.deptId));
      return ge.length && ie.push({ id: "_", name: t.t("其他"), people: ge }), ie;
    }), W = e.computed(() => /60020|可信 IP|trusted IP/i.test(N.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(N.value)?.[1] ?? "" : "");
    async function M() {
      try {
        await navigator.clipboard.writeText(W.value);
      } catch {
      }
    }
    const _ = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function J() {
      try {
        o.value = await le("setup.status"), s.value = "", V.value = !1, j.value = o.value.me.mobile || "", !v.corpId && o.value.wecom?.corpId && (v.corpId = o.value.wecom.corpId), !v.agentId && o.value.wecom?.agentId && (v.agentId = o.value.wecom.agentId), Se(o.value.modelDownload);
      } catch (U) {
        const Z = oe.errorMessage(U);
        _.test(Z) ? await ne() : s.value = Z;
      }
    }
    async function ne() {
      try {
        const U = await le("people.list");
        A.value = U?.depts ?? [], E.value = U?.people ?? [];
      } catch {
      }
      H.value = "", V.value = !0;
    }
    function re(U) {
      return I("identity", async () => {
        await le("identity.set", { personId: U }), ft(), await _e().catch(() => null), V.value = !1, await J();
      });
    }
    async function R() {
      if (!$.value && !v.secret && o.value?.wecom?.hasSecret)
        try {
          const U = await le("wecom.secret.reveal");
          v.secret = U?.secret || "";
        } catch (U) {
          N.value = oe.errorMessage(U);
          return;
        }
      $.value = !$.value;
    }
    function P(U) {
      const Z = o.value;
      if (!Z) return !1;
      switch (U) {
        case "models":
          return (Z.models.asrReady || Z.asr?.mode === "cloud" && !!Z.asr.cloud?.hasKey) && Z.models.speaker && Z.models.python && Z.models.ffmpeg;
        case "org":
          return Z.org.people > 0 && (Z.org.source !== "demo" || h.value);
        case "push":
          return !!Z.push.channel;
        case "mobile":
          return Z.mobile.running;
        case "voice":
          return Z.me.voiceprint;
        case "ai":
          return !!q.value?.ok;
      }
    }
    function C(U) {
      return U === "finish" ? "todo" : P(U) ? "done" : d.has(U) ? "skipped" : "todo";
    }
    const ae = e.computed(() => n.filter((U) => P(U.key)).length);
    function k(U) {
      const Z = o.value;
      if (!Z) return "";
      switch (U) {
        case "models": {
          const ie = Z.asr?.mode === "cloud" ? t.t("在线接口") : Z.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return P(U) ? t.t("{m} 和声纹模型已就绪", { m: ie }) : t.t("推荐 {m}", { m: ie });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: x.value, n: Z.org.people });
        case "push":
          return Z.push.channel === "app" ? t.t("企微自建应用") : Z.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return Z.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return Z.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return q.value ? q.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const x = e.computed(() => {
      const U = o.value?.org.source;
      return U === "wecom" ? t.t("企微通讯录") : U === "import" ? t.t("导入的通讯录") : U === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), K = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[o.value?.recommend.tier || "ok"]), ce = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[o.value?.recommend.tier || "ok"]), Q = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: o.value?.me.deptName || "",
      name: o.value?.me.name || ""
    }));
    let F = 0;
    async function I(U, Z) {
      F++, y.value = !0, g.value = U, N.value = "";
      try {
        await Z();
      } catch (ie) {
        N.value = oe.errorMessage(ie);
      } finally {
        F = Math.max(0, F - 1), y.value = F > 0, F || (g.value = "");
      }
    }
    function G(U) {
      U && (c.value = U, N.value = "");
    }
    function se() {
      c.value !== "finish" && d.add(c.value), G(i[a.value + 1]);
    }
    e.watch(c, (U) => {
      U === "mobile" && o.value && !o.value.mobile.running && I("mobile", async () => {
        await le("mobile.start"), await J(), await _e().catch(() => null);
      });
    });
    const me = () => window.electronAPI?.pyExt;
    let ye = null, he = null;
    const Ne = e.computed(() => o.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function Se(U) {
      if (!U) return;
      const Z = [o.value?.recommend.speakerInstallId || "speaker-campplus", Ne.value], ie = Z.find((Ee) => U.activeId === Ee) || Z.find((Ee) => (U.queue || []).includes(Ee)) || "", ge = !!b.value;
      b.value = ie, ie ? (S.value = U.activeId === ie ? U.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), N.value = "") : ge && (U.error ? (N.value = U.error, S.value = "") : S.value = U.line || t.t("下载完成"));
    }
    async function pe(U, Z = !1) {
      b.value = U, S.value = t.t("开始下载…"), N.value = "";
      try {
        const ge = await le("model.download.start", { ids: [U], ...Z ? { force: !0 } : {} });
        Se(ge);
        return;
      } catch (ge) {
        const Ee = oe.errorMessage(ge);
        if (!/未知操作|unexpected action/i.test(Ee)) {
          b.value = "", N.value = Ee;
          return;
        }
      }
      const ie = me();
      if (!ie?.install) {
        b.value = "", N.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        Z && ie.remove && await ie.remove(U);
        const ge = await ie.install(U);
        ge?.ok ? S.value = t.t("下载完成") : N.value = ge?.error || t.t("下载失败"), await J();
      } catch (ge) {
        N.value = oe.errorMessage(ge);
      } finally {
        b.value = "";
      }
    }
    function we() {
      return I("demo", async () => {
        const U = o.value?.org.source !== "demo" ? await le("org.sync", { source: "demo" }) : null;
        if (U?.error) throw new Error(U.error);
        h.value = !0, await _e().catch(() => null), U?.needIdentity ? await ne() : await J();
      });
    }
    function De() {
      return I("import", async () => {
        const U = await le("org.importFile");
        U && (p.value = U, await _e().catch(() => null), U.needIdentity ? await ne() : await J());
      });
    }
    function Ve() {
      return I("app", async () => {
        const U = { corpId: v.corpId.trim(), agentId: v.agentId.trim() };
        v.secret && (U.secret = v.secret), await le("wecom.save", U);
        const Z = await le("org.sync");
        if (Z?.error) throw new Error(Z.error);
        await _e().catch(() => null), Z?.needIdentity ? await ne() : await J();
      });
    }
    function Te() {
      return I("hook", async () => {
        L.value = null, await le("wecom.webhook.save", { url: f.value.trim() }), f.value = "", await J(), await _e().catch(() => null);
      });
    }
    function m() {
      return I("hookTest", async () => {
        const U = await le("wecom.webhook.test");
        L.value = { ok: !!U?.ok, error: U?.error };
      });
    }
    function B() {
      return I("mobileNo", async () => {
        o.value && (await le("org.person.contact", { personId: o.value.me.id, mobile: j.value.trim() }), await J());
      });
    }
    function D() {
      return I("voice", async () => {
        if (!(!T.value || !o.value)) {
          z.value = null;
          try {
            const U = await le("voiceprint.enrollData", { personId: o.value.me.id, consent: !0, data: T.value.data, ext: T.value.ext });
            z.value = { ok: !0, seconds: U?.seconds };
          } catch (U) {
            z.value = { ok: !1, error: oe.errorMessage(U) };
          }
          await J();
        }
      });
    }
    function de() {
      return I("voice", async () => {
        if (o.value) {
          z.value = null;
          try {
            const U = await le("voiceprint.import", { personId: o.value.me.id, consent: !0 });
            U && (z.value = { ok: !0, seconds: U.seconds });
          } catch (U) {
            z.value = { ok: !1, error: oe.errorMessage(U) };
          }
          await J();
        }
      });
    }
    function ke() {
      return I("llm", async () => {
        q.value = await le("setup.llmTest");
      });
    }
    function Ce() {
      return I("finish", async () => {
        await le("setup.finish"), await _e().catch(() => null), u("done");
      });
    }
    return e.onMounted(() => {
      J(), he = Re((Z) => {
        if (Z.type !== "model_download") return;
        const ie = b.value;
        Se(Z.status), ie && !b.value && J();
      });
      const U = me();
      U?.onInstallProgress && (ye = U.onInstallProgress((Z) => {
        Z?.id && Z.id === b.value && Z.line && (S.value = String(Z.line).slice(0, 200));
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
    }), (U, Z) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": U.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", k_, [
        e.createElementVNode("header", g_, [
          e.createElementVNode("div", y_, [
            e.createElementVNode(
              "h2",
              null,
              e.toDisplayString(U.$t("配置引导")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(U.$t("把泰途会议智能管理要用到的配置一步步配好。每一步都可以先跳过，之后点右上角「配置引导」继续。")),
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
              onClick: Z[0] || (Z[0] = (ie) => u("close"))
            },
            e.toDisplayString(U.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", f_, [
          e.createElementVNode("i", $_, [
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
            e.toDisplayString(U.$t("已完成 {a} / {b}", { a: ae.value, b: n.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", N_, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": U.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(n, (ie, ge) => e.createElementVNode("button", {
                key: ie.key,
                type: "button",
                class: e.normalizeClass({ on: c.value === ie.key, ok: C(ie.key) === "done", skip: C(ie.key) === "skipped" }),
                "data-test": `mm-setup-step-${ie.key}`,
                onClick: (Ee) => G(ie.key)
              }, [
                e.createElementVNode("span", b_, [
                  C(ie.key) === "done" ? (e.openBlock(), e.createElementBlock("i", h_)) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(ge + 1),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ]),
                e.createElementVNode("span", __, [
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
              ], 10, E_)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, V_),
          e.createElementVNode("section", B_, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            V.value ? (e.openBlock(), e.createElementBlock("div", S_, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(U.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                w_,
                e.toDisplayString(U.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: E.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": Z[1] || (Z[1] = (ie) => H.value = ie),
                class: "mm-sw2__search",
                type: "search",
                placeholder: U.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, D_), [
                [e.vModelText, H.value]
              ]),
              e.createElementVNode("div", C_, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Y.value, (ie) => (e.openBlock(), e.createElementBlock(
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
                        e.renderList(ie.people, (ge) => (e.openBlock(), e.createElementBlock("button", {
                          key: ge.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: y.value,
                          "data-test": `mm-setup-me-${ge.id}`,
                          onClick: (Ee) => re(ge.id)
                        }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(ge.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(ge.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, T_))),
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
                Y.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  I_,
                  e.toDisplayString(U.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              N.value ? (e.openBlock(), e.createElementBlock("p", M_, [
                Z[23] || (Z[23] = e.createElementVNode(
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
                s.value ? (e.openBlock(), e.createElementBlock("p", A_, [
                  Z[24] || (Z[24] = e.createElementVNode(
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
                !o.value && !s.value ? (e.openBlock(), e.createElementBlock("p", z_, [
                  Z[25] || (Z[25] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(U.$t("正在检测…")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                o.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 1 电脑配置与语音模型 "),
                    c.value === "models" ? (e.openBlock(), e.createElementBlock("div", j_, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(U.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        L_,
                        e.toDisplayString(U.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", F_, [
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(U.$t("处理器")),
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
                            e.toDisplayString(U.$t("{n} 核", { n: o.value.hardware.cores })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(U.$t("内存")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(U.$t("{n} GB", { n: o.value.hardware.memGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(U.$t("模型所在磁盘剩余")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(o.value.hardware.freeDiskGb === null ? "—" : U.$t("{n} GB", { n: o.value.hardware.freeDiskGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(U.$t("评级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("b", null, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", ce.value])
                              },
                              e.toDisplayString(K.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(Dl, {
                        "data-test": "mm-setup-asr",
                        onChanged: J
                      }),
                      e.createElementVNode("ul", P_, [
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(U.$t("声纹模型 CAM++")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(U.$t("用来按声音认出是谁在发言")),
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
                                U_,
                                e.toDisplayString(U.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!b.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: Z[2] || (Z[2] = (ie) => pe(o.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(b.value === o.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, O_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!b.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: Z[3] || (Z[3] = (ie) => pe(o.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(b.value === o.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, R_))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(U.$t("重叠说话检测模型")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(U.$t("可选，1.5 MB：两人同时说话时分开认人；不装也能正常处理")),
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
                                q_,
                                e.toDisplayString(U.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!b.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: Z[4] || (Z[4] = (ie) => pe(Ne.value, !0))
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
                                  e.toDisplayString(U.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, H_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!b.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: Z[5] || (Z[5] = (ie) => pe(Ne.value))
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
                              e.toDisplayString(U.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, K_))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(U.$t("本机语音运行组件")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(U.$t("随应用自带的 Python 和 ffmpeg")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", o.value.models.python && o.value.models.ffmpeg ? "ok" : "bad"])
                            },
                            e.toDisplayString(o.value.models.python && o.value.models.ffmpeg ? U.$t("正常") : U.$t("缺失")),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ]),
                      S.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        W_,
                        e.toDisplayString(S.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      o.value.models.python && o.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", G_, [
                        Z[26] || (Z[26] = e.createElementVNode(
                          "i",
                          { class: "ri-error-warning-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(U.$t("本机语音运行组件不完整，录音没法处理。请重新安装应用，或到应用的 设置 → 语音 里修复。")),
                          1
                          /* TEXT */
                        )
                      ]))
                    ])) : c.value === "org" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createCommentVNode(" 2 组织架构 "),
                        e.createElementVNode("div", Y_, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(U.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            J_,
                            e.toDisplayString(U.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", Q_, [
                            Z[27] || (Z[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(U.$t("现在：{src} · {n} 人 · {d} 个部门", { src: x.value, n: o.value.org.people, d: o.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", X_, [
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(U.$t("先用演示组织")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(U.$t("20 人、6 个部门，和原型同名，适合演示和培训。右上角「当前身份」能切到任意人推进流程。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: y.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: we
                              }, e.toDisplayString(o.value.org.source === "demo" ? U.$t("就用演示组织") : U.$t("换回演示组织")), 9, Z_)
                            ]),
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(U.$t("导入通讯录表格（推荐）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(U.$t("企业微信管理后台 → 通讯录 → 批量导入/导出 → 导出成员，把导出的表格直接导进来。自己整理的表格也行：至少要有「姓名」「部门」，「手机」「账号」「是否部门负责人」「直属上级」有就更好。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", x_, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: y.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: De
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
                                    e.toDisplayString(U.$t("选择表格导入")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, eB),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: Z[6] || (Z[6] = (ie) => e.unref(Ie)(e.unref(Ue).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(U.$t("去企微后台导出")) + " ",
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
                                e.toDisplayString(U.$t("企业微信自建应用")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(U.$t("有自建应用（CorpID、AgentID、Secret，且本机出口 IP 在企业可信 IP 里）时，直接从企微同步通讯录，通知按人发卡片。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", tB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: Z[7] || (Z[7] = (ie) => e.unref(Ie)(e.unref(Ue).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(U.$t("打开企微·我的企业（查 CorpID）")) + " ",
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
                                  onClick: Z[8] || (Z[8] = (ie) => e.unref(Ie)(e.unref(Ue).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(U.$t("打开企微·应用管理")) + " ",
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
                              e.createElementVNode("div", lB, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": Z[9] || (Z[9] = (ie) => v.corpId = ie),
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
                                    "onUpdate:modelValue": Z[10] || (Z[10] = (ie) => v.agentId = ie),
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
                                e.createElementVNode("span", nB, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": Z[11] || (Z[11] = (ie) => v.secret = ie),
                                    type: $.value ? "text" : "password",
                                    placeholder: o.value.wecom?.hasSecret ? U.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, aB), [
                                    [e.vModelDynamic, v.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: $.value ? U.$t("隐藏") : U.$t("查看"),
                                    disabled: y.value,
                                    "data-test": "mm-setup-secret-eye",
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
                                  ], 8, oB)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: y.value || !v.corpId.trim() || !v.agentId.trim() || !v.secret && !o.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: Ve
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
                                  e.toDisplayString(U.$t("保存并同步通讯录")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, sB),
                              e.createElementVNode("details", rB, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(U.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", iB, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(U.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: Z[12] || (Z[12] = (ie) => e.unref(Ie)(e.unref(Ue).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(U.$t("去打开")) + " ",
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
                                    e.toDisplayString(U.$t("应用详情 → 开发者接口 → 网页授权及 JS-SDK → 设置可信域名：填公司备案的域名，下载 WW_verify 开头的验证文件，放到网站根目录后点验证")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "li",
                                    null,
                                    e.toDisplayString(U.$t("同一页「企业可信 IP」：填这台电脑所在网络的公网出口 IP。不知道就先点上面的「保存并同步通讯录」，失败时这里会显示要填的 IP")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(U.$t("「我的企业」页面底部复制企业 ID（CorpID），应用详情里复制 AgentId 和 Secret，填到上面，再点「保存并同步通讯录」")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: Z[13] || (Z[13] = (ie) => e.unref(Ie)(e.unref(Ue).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(U.$t("去打开")) + " ",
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
                          W.value ? (e.openBlock(), e.createElementBlock("p", cB, [
                            Z[34] || (Z[34] = e.createElementVNode(
                              "i",
                              { class: "ri-global-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createElementVNode("span", null, [
                              e.createTextVNode(
                                e.toDisplayString(U.$t("企业微信要求把这个 IP 加进应用的「企业可信 IP」：")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "b",
                                dB,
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
                                onClick: M
                              },
                              e.toDisplayString(U.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: Z[14] || (Z[14] = (ie) => e.unref(Ie)(e.unref(Ue).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(U.$t("去应用管理填写")) + " ",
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
                                  e.toDisplayString(U.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: p.value.people, d: p.value.depts, a: p.value.added.length, c: p.value.changed.length, l: p.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(p.value.warnings || [], (ie, ge) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: ge },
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
                        e.createElementVNode("div", mB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(U.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            uB,
                            e.toDisplayString(U.$t("发言待确认、新任务、到期提醒这些通知发到哪里。不配也能用，通知只进系统内的消息中心。")),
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
                                " " + e.toDisplayString(o.value.push.channel === "app" ? U.$t("已连接企业微信自建应用：通知按人发卡片") : o.value.push.channel === "webhook" ? U.$t("已连接企微群机器人：通知发到群里") : U.$t("还没配置：通知只进消息中心")),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode("article", pB, [
                            e.createElementVNode("div", vB, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(U.$t("企微群机器人（推荐，最省事）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-link",
                                "data-test": "mm-setup-link-webhook-doc",
                                onClick: Z[15] || (Z[15] = (ie) => e.unref(Ie)(e.unref(Ue).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(U.$t("查看企微官方说明")) + " ",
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
                            e.createElementVNode("ol", kB, [
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(U.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(U.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(U.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode("div", gB, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": Z[16] || (Z[16] = (ie) => f.value = ie),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: o.value.push.hasWebhook ? U.$t("已配置 {m}，要换地址再粘贴", { m: o.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, yB), [
                                [e.vModelText, f.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: y.value || !f.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: Te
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
                                  e.toDisplayString(U.$t("保存")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, fB),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: y.value || !o.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: m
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
                                  e.toDisplayString(U.$t("测试发送")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, $B)
                            ]),
                            L.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", L.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(L.value.ok ? U.$t("已发到群里，请到企微群里看一眼") : L.value.error),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", NB, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(U.$t("让群消息真正提醒到人")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(U.$t("群机器人按手机号或企微账号提醒本人（对方企微里会有提醒）。导入的通讯录里带了就不用管；演示时可以把你自己的手机号填上，群里就会提醒到你。")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "p",
                              VB,
                              e.toDisplayString(U.$t("现在能提醒到本人的：{a} / {b} 人", { a: o.value.org.mentionable, b: o.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", EB, [
                              e.createElementVNode(
                                "span",
                                bB,
                                e.toDisplayString(o.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": Z[17] || (Z[17] = (ie) => j.value = ie),
                                type: "tel",
                                placeholder: U.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, hB), [
                                [e.vModelText, j.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: y.value || j.value.trim() === (o.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: B
                              }, e.toDisplayString(U.$t("保存")), 9, _B)
                            ]),
                            e.createElementVNode(
                              "p",
                              BB,
                              e.toDisplayString(U.$t("其他人的手机号、企微账号在「系统设置 → 通讯录」里逐个填。")),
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
                        e.createElementVNode("div", SB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(U.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            wB,
                            e.toDisplayString(U.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(Il)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : c.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", DB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(U.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            CB,
                            e.toDisplayString(U.$t("采集过声纹的人，上传会议录音后会被自动认出来。先录你自己的；其他同事可以扫码在手机上自己录，或管理员在「系统设置 → 声纹库」代为导入。")),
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
                                " " + e.toDisplayString(o.value.me.voiceprint ? U.$t("{name} 的声纹已采集（重新录会覆盖）", { name: o.value.me.name }) : U.$t("{name} 还没有采集声纹", { name: o.value.me.name })) + " · " + e.toDisplayString(U.$t("全公司已采集 {a} / {b} 人", { a: o.value.voiceprints.collected, b: o.value.voiceprints.total })),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          o.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", TB, [
                            Z[36] || (Z[36] = e.createElementVNode(
                              "i",
                              { class: "ri-alert-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(U.$t("还没有下载声纹模型：请先在第 1 步下载。")),
                              1
                              /* TEXT */
                            )
                          ])),
                          e.createElementVNode("label", IB, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": Z[18] || (Z[18] = (ie) => w.value = ie),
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
                              e.toDisplayString(U.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(wl, {
                            script: Q.value,
                            disabled: y.value || !o.value.models.speaker,
                            onRecorded: Z[19] || (Z[19] = (ie) => T.value = ie),
                            onReset: Z[20] || (Z[20] = (ie) => T.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", MB, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: y.value || !w.value || !T.value || !o.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: D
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
                                e.toDisplayString(U.$t("提交声纹")),
                                1
                                /* TEXT */
                              )
                            ], 8, AB),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: y.value || !w.value || !o.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: de
                            }, e.toDisplayString(U.$t("改用已有的录音文件")), 9, zB)
                          ]),
                          z.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", z.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(z.value.ok ? U.$t("声纹已采集（{s} 秒）", { s: z.value.seconds }) : z.value.error),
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
                        e.createElementVNode("div", jB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(U.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            LB,
                            e.toDisplayString(U.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: y.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: ke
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
                              e.toDisplayString(U.$t("测试连接")),
                              1
                              /* TEXT */
                            )
                          ], 8, FB),
                          q.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 0,
                              class: e.normalizeClass(["ss-note", q.value.ok ? "ok" : "warn"]),
                              "data-test": "mm-setup-llm-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(q.value.ok ? "ri-checkbox-circle-line" : "ri-alert-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(q.value.ok ? U.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: q.value.reply, s: ((q.value.ms || 0) / 1e3).toFixed(1) }) : U.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                        e.createElementVNode("div", PB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(U.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", UB, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(n, (ie) => e.createElementVNode(
                                "li",
                                {
                                  key: ie.key,
                                  class: e.normalizeClass(C(ie.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(C(ie.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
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
                                  C(ie.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (ge) => G(ie.key)
                                  }, e.toDisplayString(U.$t("去配置")), 9, OB)) : e.createCommentVNode("v-if", !0)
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
                            RB,
                            e.toDisplayString(U.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    N.value ? (e.openBlock(), e.createElementBlock("p", qB, [
                      Z[37] || (Z[37] = e.createElementVNode(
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
        e.createElementVNode("footer", HB, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: Z[21] || (Z[21] = (ie) => G(i[a.value - 1]))
          }, e.toDisplayString(U.$t("上一步")), 9, KB),
          Z[38] || (Z[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          c.value !== "finish" && C(c.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: se
            },
            e.toDisplayString(U.$t("先跳过")),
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
              onClick: Z[22] || (Z[22] = (ie) => G(i[a.value + 1]))
            },
            e.toDisplayString(U.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: y.value,
            "data-test": "mm-setup-done",
            onClick: Ce
          }, e.toDisplayString(U.$t("完成")), 9, WB))
        ])
      ])
    ], 8, v_));
  }
}), YB = /* @__PURE__ */ ue(GB, [["__scopeId", "data-v-e9f14774"]]), JB = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, QB = { class: "mm-head" }, XB = { class: "mm-head__top" }, ZB = { class: "mm-head__sub" }, xB = ["title"], eS = ["aria-expanded", "title"], tS = ["aria-label"], lS = ["disabled", "title"], nS = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, aS = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, oS = { class: "mm-id__tip" }, sS = ["placeholder"], rS = {
  key: 1,
  class: "mm-id__state"
}, iS = {
  key: 2,
  class: "mm-id__state danger"
}, cS = {
  key: 3,
  class: "mm-id__list"
}, dS = ["disabled", "data-test", "onClick"], mS = { class: "mm-id__name" }, uS = {
  key: 0,
  class: "mm-id__tag"
}, pS = {
  key: 0,
  class: "mm-id__state"
}, vS = {
  class: "mm-tabs",
  role: "tablist"
}, kS = ["aria-selected", "data-test", "onClick"], gS = {
  key: 0,
  class: "mm-badge"
}, yS = {
  key: 0,
  class: "ss-note danger"
}, fS = {
  key: 1,
  class: "ss-note"
}, $S = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, NS = ["disabled"], VS = {
  key: 1,
  class: "ss-note warn"
}, rl = "totalclaw:meeting-mgmt-tab:v1", ES = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(l) {
    const r = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], n = $e.useNotificationStore(), i = ve, u = e.computed(() => i.value?.me ?? null), o = e.computed(() => Fe.value.tab), c = e.ref(""), a = e.ref(!1), d = e.ref(0), s = e.ref(null), N = e.reactive({}), y = e.ref(!1), g = e.computed(() => !!u.value?.isAdmin || (i.value?.settings.adminIds.length ?? 0) === 0), b = e.computed(() => !!i.value && (i.value.canSwitchIdentity ?? (g.value || !!Ze.value))), S = e.computed(() => r.filter((F) => F.key !== "settings" || !!u.value?.isAdmin)), p = e.computed(() => `${u.value?.person?.id || "none"}:${d.value}`);
    function v(F) {
      const I = i.value?.badges;
      return I ? F === "home" ? I.home : F === "meetings" ? I.meetings : F === "tasks" ? I.tasks : 0 : 0;
    }
    function f(F, I) {
      N[F] = typeof I == "string" ? I : "";
    }
    const L = e.computed(() => {
      if (o.value === "settings") return t.t("管理员");
      const F = N[o.value];
      return F || (u.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), j = e.ref(null), w = e.ref(!1), T = e.ref(""), z = e.ref(!1), q = e.ref(""), h = e.ref(!1), $ = e.ref({ depts: [], people: [] }), V = e.computed(() => pl($.value, T.value)), E = e.computed(() => $.value.people.find((F) => F.id === Ze.value)?.name || ""), A = (F) => (i.value?.settings.adminIds || []).includes(F);
    async function H() {
      if (b.value) {
        w.value = !0, T.value = "", z.value = !0, q.value = "";
        try {
          $.value = await Ye();
        } catch (F) {
          q.value = oe.errorMessage(F);
        } finally {
          z.value = !1;
        }
      }
    }
    function Y() {
      if (w.value) {
        w.value = !1;
        return;
      }
      H();
    }
    async function W(F) {
      if (!h.value) {
        if (F === u.value?.person?.id) {
          w.value = !1;
          return;
        }
        h.value = !0;
        try {
          await le("identity.set", { personId: F }), await _e(), w.value = !1;
          const I = u.value?.person?.name || "";
          n.success(t.t("当前身份已切换为 {name}", { name: I }));
        } catch (I) {
          q.value = oe.errorMessage(I), n.error(oe.errorMessage(I));
        } finally {
          h.value = !1;
        }
      }
    }
    const M = e.ref(null), _ = e.ref(!1);
    function J(F) {
      F.key === "Escape" && _.value && (_.value = !1);
    }
    function ne(F) {
      if (_.value && F.target instanceof Element && !M.value?.contains(F.target) && !F.target.closest(".mm-mob-modal") && (_.value = !1), !w.value) return;
      const I = j.value;
      I && F.target instanceof Node && I.contains(F.target) || (w.value = !1);
    }
    async function re() {
      c.value = "";
      try {
        await _e();
      } catch (F) {
        c.value = oe.errorMessage(F);
      }
    }
    async function R() {
      if (!a.value) {
        a.value = !0;
        try {
          await le("demo.load"), ft(), await _e(), d.value += 1, n.success(t.t("演示数据已载入"));
        } catch (F) {
          n.error(oe.errorMessage(F));
        } finally {
          a.value = !1;
        }
      }
    }
    let P = null;
    function C() {
      P || (P = setTimeout(() => {
        P = null, _e().catch(() => {
        });
        try {
          s.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const ae = e.computed(() => !!i.value && !u.value?.person && i.value.org.peopleCount > 0 && !!i.value.canSwitchIdentity);
    e.watch(() => i.value?.setupPending, (F) => {
      F && !Rt.value && (Rt.value = !0, y.value = !0);
    }, { immediate: !0 }), e.watch(ae, (F) => {
      F && (y.value = !0);
    }, { immediate: !0 });
    function k() {
      y.value = !1, ft(), d.value += 1, n.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => u.value, (F) => {
      F?.isAdmin && F.person?.id && Ol(F.person.id);
    }, { immediate: !0 }), e.watch(() => u.value?.person?.id, () => {
      for (const F of Object.keys(N)) delete N[F];
    }), e.watch([o, () => u.value?.isAdmin, i], () => {
      i.value && o.value === "settings" && !u.value?.isAdmin && it("home");
    }), e.watch(o, (F) => {
      try {
        localStorage.setItem(rl, F);
      } catch {
      }
    });
    const x = Nt.useRoute(), K = Nt.useRouter();
    function ce() {
      const F = x?.query || {}, I = jl(F.mmOpen);
      if (!I) return;
      Be(I);
      const G = {};
      for (const [se, me] of Object.entries(F)) se !== "mmOpen" && se !== "mmN" && (G[se] = me);
      try {
        Promise.resolve(K?.replace?.({ path: x.path, query: G })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [x?.query?.mmOpen, x?.query?.mmN], ce, { immediate: !0 });
    let Q = null;
    return e.onMounted(() => {
      if (Fe.value.seq === 0)
        try {
          const F = localStorage.getItem(rl);
          F && r.some((I) => I.key === F) && F !== "home" && it(F);
        } catch {
        }
      re(), Q = Re((F) => {
        F && (F.type === "changed" ? ((F.scope === "org" || F.scope === "all") && ft(), C()) : F.type === "mobile" && i.value && (i.value = { ...i.value, mobile: { running: F.running, url: F.url } }));
      }), document.addEventListener("mousedown", ne), document.addEventListener("keydown", J);
    }), e.onBeforeUnmount(() => {
      Q?.(), P && clearTimeout(P), document.removeEventListener("mousedown", ne), document.removeEventListener("keydown", J);
    }), (F, I) => (e.openBlock(), e.createElementBlock("div", JB, [
      e.createElementVNode("section", QB, [
        e.createElementVNode("div", XB, [
          e.createVNode(zl),
          I[13] || (I[13] = e.createElementVNode(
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
            e.toDisplayString(F.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            ZB,
            e.toDisplayString(F.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
            1
            /* TEXT */
          ),
          I[14] || (I[14] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(i) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(i).wecomConnected || e.unref(i).pushChannel === "webhook" }]),
            title: e.unref(i).wecomConnected ? F.$t("通讯录与消息卡片走企业微信") : e.unref(i).pushChannel === "webhook" ? F.$t("通知发到企微群（群机器人）") : F.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(i).wecomConnected ? F.$t("企微已连接") : e.unref(i).pushChannel === "webhook" ? F.$t("群机器人已连接") : F.$t("未连接企微")), 11, xB)) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 手机端：原来在首页底部的横条，收进这个按钮（点开是同一张卡：服务开关、地址、本人专属二维码） "),
          e.unref(i) ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              ref_key: "mobRoot",
              ref: M,
              class: "mm-mobbtn"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", { on: _.value }]),
                "aria-expanded": _.value,
                title: e.unref(i).mobile?.running ? F.$t("手机页服务运行中，点开扫码") : F.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: I[0] || (I[0] = (G) => _.value = !_.value)
              }, [
                I[9] || (I[9] = e.createElementVNode(
                  "i",
                  { class: "ri-smartphone-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(F.$t("手机端")),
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
              ], 10, eS),
              _.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": F.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(Il)
              ], 8, tS)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(i) && (u.value?.isAdmin || ae.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: I[1] || (I[1] = (G) => y.value = !0)
          }, [
            I[10] || (I[10] = e.createElementVNode(
              "i",
              { class: "ri-settings-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(F.$t("配置引导")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "div",
            {
              ref_key: "idRoot",
              ref: j,
              class: "mm-id"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["mm-id__pill", { switchable: b.value }]),
                disabled: !e.unref(i),
                title: b.value ? F.$t("切换当前身份") : F.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: Y
              }, [
                u.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(L.value) + " · " + e.toDisplayString(u.value.person.name),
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
                      e.toDisplayString(F.$t("选择身份")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )),
                b.value ? (e.openBlock(), e.createElementBlock("i", nS)) : e.createCommentVNode("v-if", !0)
              ], 10, lS),
              w.value ? (e.openBlock(), e.createElementBlock("div", aS, [
                e.createElementVNode(
                  "p",
                  oS,
                  e.toDisplayString(F.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(Ze) && e.unref(Ze) !== u.value?.person?.id && E.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: I[2] || (I[2] = (G) => W(e.unref(Ze)))
                }, [
                  I[11] || (I[11] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(F.$t("回到 {name}（管理员）", { name: E.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": I[3] || (I[3] = (G) => T.value = G),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: F.$t("搜索姓名")
                }, null, 8, sS), [
                  [e.vModelText, T.value]
                ]),
                z.value ? (e.openBlock(), e.createElementBlock("p", rS, [
                  I[12] || (I[12] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(F.$t("正在加载人员…")),
                    1
                    /* TEXT */
                  )
                ])) : q.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  iS,
                  e.toDisplayString(q.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", cS, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(V.value, (G) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: G.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(G.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(G.people, (se) => (e.openBlock(), e.createElementBlock("button", {
                            key: se.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: se.id === u.value?.person?.id }]),
                            disabled: h.value,
                            "data-test": `mm-identity-${se.id}`,
                            onClick: (me) => W(se.id)
                          }, [
                            e.createElementVNode(
                              "span",
                              {
                                class: "mm-av",
                                style: e.normalizeStyle({ background: e.unref(fe)(se.name).color })
                              },
                              e.toDisplayString(e.unref(fe)(se.name).text),
                              5
                              /* TEXT, STYLE */
                            ),
                            e.createElementVNode(
                              "span",
                              mS,
                              e.toDisplayString(se.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(se.title || ""),
                              1
                              /* TEXT */
                            ),
                            A(se.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              uS,
                              e.toDisplayString(F.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, dS))),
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
                    pS,
                    e.toDisplayString(F.$t("找不到人员请联系管理员同步通讯录")),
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
        e.createElementVNode("nav", vS, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(S.value, (G) => (e.openBlock(), e.createElementBlock("button", {
              key: G.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: o.value === G.key }]),
              "aria-selected": o.value === G.key,
              "data-test": `mm-tab-${G.key}`,
              onClick: (se) => e.unref(it)(G.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(G.title),
                1
                /* TEXT */
              ),
              v(G.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                gS,
                e.toDisplayString(v(G.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, kS))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      c.value && !e.unref(i) ? (e.openBlock(), e.createElementBlock("p", yS, [
        I[15] || (I[15] = e.createElementVNode(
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
            onClick: re
          },
          e.toDisplayString(F.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(i) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(i).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", $S, [
            I[17] || (I[17] = e.createElementVNode(
              "i",
              { class: "ri-team-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(g.value ? F.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : F.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            g.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: a.value,
              "data-test": "mm-demo-load",
              onClick: R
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
                e.toDisplayString(F.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, NS)) : e.createCommentVNode("v-if", !0)
          ])) : u.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", VS, [
            I[18] || (I[18] = e.createElementVNode(
              "i",
              { class: "ri-user-search-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(F.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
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
              e.toDisplayString(F.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: p.value,
            class: "mm-body"
          }, [
            u.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                o.value === "home" ? (e.openBlock(), e.createBlock(
                  Eo,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: s,
                    onRole: I[4] || (I[4] = (G) => f("home", G))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "meetings" ? (e.openBlock(), e.createBlock(
                  up,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: s,
                    onRole: I[5] || (I[5] = (G) => f("meetings", G))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "tasks" ? (e.openBlock(), e.createBlock(
                  ag,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: s,
                    onRole: I[6] || (I[6] = (G) => f("tasks", G))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "projects" ? (e.openBlock(), e.createBlock(
                  m1,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: s,
                    onRole: I[7] || (I[7] = (G) => f("projects", G))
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
              Sh,
              {
                key: 1,
                ref_key: "tabRef",
                ref: s
              },
              null,
              512
              /* NEED_PATCH */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock("p", fS, [
        I[16] || (I[16] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(F.$t("正在加载工作台…")),
          1
          /* TEXT */
        )
      ])),
      y.value ? (e.openBlock(), e.createBlock(YB, {
        key: 3,
        onClose: I[8] || (I[8] = (G) => y.value = !1),
        onDone: k
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), hS = /* @__PURE__ */ ue(ES, [["__scopeId", "data-v-af0caf2f"]]), Ot = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Ot) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Ot.default;
const bS = /* @__PURE__ */ Al({
  __proto__: null
}, [Ot]);
export {
  hS as default
};
