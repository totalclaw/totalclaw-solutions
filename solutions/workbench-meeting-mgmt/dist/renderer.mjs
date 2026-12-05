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
const cl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!cl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const jl = cl.default, Ft = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Ft) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Ft.default;
const se = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!se) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
se.default;
async function ne(l, r) {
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
  const l = await ne("boot");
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
function Ll(l) {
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
}, dl = [
  { key: "upload", label: t.t("上传"), statuses: ["pending_upload"] },
  { key: "process", label: t.t("处理"), statuses: ["processing", "failed", "pending_assign"] },
  { key: "confirm", label: t.t("发言确认"), statuses: ["pending_confirm"] },
  { key: "review", label: t.t("终审"), statuses: ["pending_review"] },
  { key: "final", label: t.t("定稿"), statuses: ["finalized", "ended"] },
  { key: "plan", label: t.t("方案"), statuses: ["pending_owner", "plan_confirm"] },
  { key: "dispatched", label: t.t("已派发"), statuses: ["dispatched"] }
];
function Fl(l) {
  const r = dl.findIndex((n) => n.statuses.includes(l));
  return r < 0 ? 0 : r;
}
const zt = {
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
function ml(l) {
  return l ? l.stage === "review" ? t.t("异议处理中 · 待复核") : l.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : l.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const At = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, ct = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
}, Pl = {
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
}, Ul = {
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
function Ae(l) {
  const r = Math.max(0, Math.floor(l || 0)), n = Math.floor(r / 3600), i = Math.floor(r % 3600 / 60), u = r % 60, o = (c) => String(c).padStart(2, "0");
  return n ? `${n}:${o(i)}:${o(u)}` : `${o(i)}:${o(u)}`;
}
function ul(l, r = Date.now()) {
  if (!l) return "";
  const n = r - l;
  if (n < 6e4) return t.t("刚刚");
  if (n < 36e5) return t.t("{n} 分钟前", { n: Math.floor(n / 6e4) });
  const i = new Date(l), u = (d) => String(d).padStart(2, "0"), o = new Date(r), c = new Date(r - 864e5), a = `${u(i.getHours())}:${u(i.getMinutes())}`;
  return i.toDateString() === o.toDateString() ? t.t("今天 {t}", { t: a }) : i.toDateString() === c.toDateString() ? t.t("昨天 {t}", { t: a }) : `${u(i.getMonth() + 1)}-${u(i.getDate())} ${a}`;
}
const Kt = e.ref(!1), Mt = e.ref(""), pl = "totalclaw:meeting-mgmt-operator:v1";
function Ol() {
  try {
    return localStorage.getItem(pl) || "";
  } catch {
    return "";
  }
}
const Ze = e.ref(Ol());
function Rl(l) {
  Ze.value = l;
  try {
    localStorage.setItem(pl, l);
  } catch {
  }
}
let xe = null;
function Je(l = !1) {
  if (!l && xe && Date.now() - xe.at < 3e4) return xe.data;
  const r = ne("people.list").then((n) => ({ depts: n?.depts ?? [], people: n?.people ?? [] }));
  return xe = { at: Date.now(), data: r }, r.catch(() => {
    xe = null;
  }), r;
}
function ft() {
  xe = null;
}
function vl(l, r = "", n) {
  const i = r.trim().toLowerCase(), u = l.people.filter((d) => !d.left && !0 && (!i || d.name.toLowerCase().includes(i) || (d.title || "").toLowerCase().includes(i))), o = [], c = /* @__PURE__ */ new Set();
  for (const d of l.depts) {
    const s = u.filter((V) => V.deptId === d.id);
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
function ql(l) {
  const r = new Date(l);
  return `${Et(l)}T${Le(r.getHours())}:${Le(r.getMinutes())}`;
}
function Hl(l) {
  const r = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(l || "");
  return r ? new Date(+r[1], +r[2] - 1, +r[3], +r[4], +r[5]).getTime() : NaN;
}
function Kl(l) {
  const r = Number(l) || 0;
  return r >= 1024 ** 3 ? `${(r / 1024 ** 3).toFixed(2)} GB` : r >= 1024 ** 2 ? `${(r / 1024 ** 2).toFixed(1)} MB` : r >= 1024 ? `${Math.round(r / 1024)} KB` : `${r} B`;
}
function Wl(l) {
  const r = Math.round(Number(l) || 0);
  if (!r) return "";
  const n = Math.max(1, Math.round(r / 60));
  return n < 60 ? t.t("{n} 分钟", { n }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Le(n % 60) });
}
function Gl(l) {
  const r = Math.max(0, Math.floor(l / 1e3));
  if (r < 60) return t.t("{n} 秒", { n: r });
  const n = Math.floor(r / 60);
  return n < 60 ? t.t("{m} 分 {s} 秒", { m: n, s: r % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Le(n % 60) });
}
const Yl = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function Jl(l, r = Date.now()) {
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(l || "");
  if (!n) return { day: "", md: l || "-" };
  const i = `${n[2]}-${n[3]}`;
  if (l === Et(r)) return { day: t.t("今天"), md: i };
  if (l === Et(r + 864e5)) return { day: t.t("明天"), md: i };
  const u = new Date(+n[1], +n[2] - 1, +n[3]).getDay();
  return { day: Yl()[u], md: i };
}
const st = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function Ql(l) {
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
  "review_report"
], ht = { urgent: 0, today: 1, week: 2 };
function Xl(l) {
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
    title: o === "overdue_task" ? t.t("任务逾期") : Pl[o] || o,
    urgent: c.some((a) => a.urgency === "urgent"),
    items: [...c].sort((a, d) => ht[a.urgency] - ht[d.urgency] || (a.at || 0) - (d.at || 0))
  }));
  return u.sort((o, c) => Number(c.urgent) - Number(o.urgent) || i(o.key) - i(c.key)), u;
}
const Zl = {
  speech_confirm: t.t("等确认发言"),
  plan_confirm: t.t("等确认方案"),
  accept_task: t.t("等接收任务"),
  dept_reply: t.t("等回应驳回"),
  task_overdue: t.t("任务逾期"),
  task_progress: t.t("等更新进度")
}, Qt = ["speech_confirm", "plan_confirm", "accept_task", "dept_reply", "task_overdue", "task_progress"];
function xl(l) {
  const r = /* @__PURE__ */ new Map();
  for (const i of Array.isArray(l) ? l : [])
    r.has(i.type) || r.set(i.type, []), r.get(i.type).push(i);
  const n = (i) => {
    const u = Qt.indexOf(i);
    return u < 0 ? Qt.length : u;
  };
  return [...r.entries()].map(([i, u]) => ({
    key: i,
    title: Zl[i] || i,
    urgent: u.some((o) => o.urgency === "urgent"),
    items: [...u].sort((o, c) => ht[o.urgency] - ht[c.urgency] || (o.since || 0) - (c.since || 0))
  })).sort((i, u) => Number(u.urgent) - Number(i.urgent) || n(i.key) - n(u.key));
}
function en(l) {
  if (!l) return "";
  const r = l.me?.person?.name;
  if (r && (l.projects || []).some((i) => i.ownerName === r)) return t.t("项目负责人");
  const n = new Set((l.todos || []).map((i) => i.type));
  return n.has("arbitrate") || n.has("review_report") ? t.t("项目负责人") : n.has("review_minutes") || n.has("assign_speaker") || n.has("decide_tasks") || n.has("assign_owner") || n.has("retry_process") || n.has("resolve_dispute") || n.has("proxy_confirm") ? t.t("主持人") : n.has("confirm_plan") || n.has("review_objection") ? t.t("任务负责人") : n.has("accept_task") || n.has("update_progress") || n.has("dept_reply") ? t.t("部门负责人") : n.has("confirm_speech") ? t.t("发言人") : l.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function tn(l, r) {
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
function ln(l, r) {
  return Tt(l, r)?.kind === "ignored";
}
function dt(l, r) {
  const n = Tt(l.meeting, r);
  if (n?.kind === "external") return n.externalName || r;
  if (n?.kind === "ignored") return t.t("无效 / 杂音");
  const i = n?.personId;
  return i && l.names[i] ? l.names[i].name : t.t("未识别 {label}", { label: r });
}
function nn(l, r) {
  const n = Tt(l.meeting, r);
  return n?.kind === "external" ? t.t("外部") : n?.personId && l.names[n.personId]?.left ? t.t("已离职") : "";
}
function mt(l, r, n) {
  if (Tt(l.meeting, r)?.kind) return !1;
  if (l.my.myLabels.includes(r)) return !0;
  const i = nt(l.meeting, r);
  return !!n && i === n;
}
function an(l, r) {
  const n = l.meeting;
  return n.status !== "pending_confirm" || !n.segments.some((u) => mt(l, u.speakerLabel, r)) ? !1 : l.my.isHost ? (r ? n.confirmations.find((u) => u.personId === r) : void 0)?.status === "pending" : !0;
}
function on(l, r, n = 2) {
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
function sn(l) {
  const r = l.meeting, n = new Map(r.segments.map((a) => [a.id, a])), i = /* @__PURE__ */ new Set(), u = [], o = (a) => {
    const d = [];
    for (const s of a) {
      const V = n.get(s);
      if (!V) continue;
      const g = dt(l, V.speakerLabel);
      d.includes(g) || d.push(g);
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
function rn(l, r) {
  const n = l?.log?.length ? l.log[l.log.length - 1].at : void 0;
  return Math.max(r || 0, n || 0, l?.startedAt || 0) || void 0;
}
const cn = 10 * 6e4, dn = {
  class: "mm-pcols",
  "data-test": "mm-pcols"
}, mn = {
  key: 0,
  class: "mm-pcols__empty"
}, un = {
  class: "mm-pcol",
  "data-test": "mm-pcol-projects"
}, pn = { class: "mm-pcol__head" }, vn = { class: "mm-pcol__n" }, kn = ["aria-label"], gn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], yn = { class: "mm-item__main" }, fn = ["title"], $n = ["title"], Nn = { class: "mm-item__foot" }, Vn = ["title"], En = { class: "mm-bar" }, bn = {
  class: "mm-pcol",
  "data-test": "mm-pcol-meetings"
}, hn = { class: "mm-pcol__head" }, _n = { class: "mm-pcol__n" }, Bn = {
  key: 0,
  class: "mm-pcol__ctx",
  "data-test": "mm-pcol-project-ctx"
}, Sn = ["title"], wn = ["aria-label"], Dn = {
  key: 0,
  class: "mm-pcol__none",
  "data-test": "mm-pcol-meetings-empty"
}, Cn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], Tn = { class: "mm-item__main" }, In = ["title"], Mn = ["title"], zn = { class: "mm-item__foot" }, An = ["title"], jn = { class: "mm-bar" }, Ln = {
  class: "mm-pcol prog",
  "data-test": "mm-pcol-progress"
}, Fn = { class: "mm-pcol__head" }, Pn = ["title"], Un = { class: "mm-prog__head" }, On = ["aria-label"], Rn = ["aria-current"], qn = { class: "mm-steps__dot" }, Hn = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Kn = { class: "mm-steps__label" }, Wn = { class: "mm-facts" }, Gn = {
  key: 0,
  class: "mm-bar wide"
}, Yn = {
  key: 1,
  class: "mm-prog__note",
  "data-test": "mm-prog-note"
}, Jn = { class: "mm-facts" }, Qn = {
  key: 0,
  class: "mm-bar wide"
}, Xn = {
  key: 3,
  class: "mm-ptasks",
  "data-test": "mm-prog-tasks"
}, Zn = {
  key: 0,
  class: "mm-pcol__none inline"
}, xn = { key: 1 }, ea = ["data-test"], ta = ["aria-expanded", "data-test", "onClick"], la = {
  class: "mm-ptask__ico",
  "aria-hidden": "true"
}, na = { class: "mm-item__main" }, aa = ["title"], oa = ["title"], sa = { class: "mm-item__foot" }, ra = ["title"], ia = { class: "mm-bar" }, ca = ["data-test"], da = ["aria-label", "data-test"], ma = ["aria-current"], ua = { class: "mm-steps__dot" }, pa = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, va = { class: "mm-steps__label" }, ka = { class: "mm-facts" }, ga = {
  key: 0,
  class: "mm-bar wide"
}, ya = { class: "mm-ptask__act" }, fa = ["data-test", "onClick"], $a = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectColumns",
  props: {
    tree: {}
  },
  setup(l) {
    const r = l, n = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, i = ($) => $.replace(/["\\]/g, "\\$&"), u = ($, ee) => ee ? Math.max(0, Math.min(100, Math.round($ / ee * 100))) : 0, o = ($) => Math.max(0, Math.min(100, Math.round(Number($) || 0))), c = ($, ee, K) => ee ? { pct: u($, ee), text: `${$}/${ee}`, title: t.t("任务完成 {a}/{b}", { a: $, b: ee }), bad: K > 0 } : void 0, a = e.computed(() => r.tree.map(($) => ({
      key: `p:${$.id}`,
      id: $.id,
      kind: "project",
      title: $.name,
      note: $.note,
      icon: "ri-folder-3-line",
      tone: $.overdue ? "bad" : $.status === "closing" ? "warn" : "brand",
      tags: [
        { text: ct[$.status] || $.status, tone: $.status === "active" ? "brand" : "warn" },
        ...$.isOwner ? [{ text: t.t("我负责"), tone: "" }] : []
      ],
      progress: c($.done, $.total, $.overdue),
      late: $.overdue > 0
    })));
    function d($) {
      return $.overdue ? "bad" : bt[$.status] || "";
    }
    function s($) {
      return [
        { text: Ct[$.status] || $.status, tone: bt[$.status] || "" },
        ...$.isHost ? [{ text: t.t("我主持"), tone: "" }] : []
      ];
    }
    const V = e.ref(""), g = e.ref(""), k = /* @__PURE__ */ new Map(), b = e.computed(() => r.tree.find(($) => $.id === V.value)), S = e.computed(() => {
      const $ = b.value;
      if (!$) return [];
      const ee = $.meetings.map((K) => ({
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
      if ($.otherTasks.length) {
        const K = $.otherTasks.filter((ce) => ce.overdue).length;
        ee.push({
          key: `o:${$.id}`,
          id: $.id,
          kind: "other",
          title: t.t("其他任务"),
          note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: $.otherTasks.length }),
          icon: "ri-stack-line",
          tone: K ? "bad" : "muted",
          tags: [],
          progress: c($.otherTasks.filter((ce) => ce.status === "done").length, $.otherTasks.length, K),
          late: K > 0
        });
      }
      return ee;
    }), p = e.computed(() => g.value.startsWith("m:") ? b.value?.meetings.find(($) => `m:${$.id}` === g.value) : void 0), v = e.computed(() => !!b.value && g.value === `o:${b.value.id}`), y = e.computed(() => p.value?.tasks ?? (v.value ? b.value.otherTasks : [])), L = e.computed(() => {
      const $ = p.value;
      return $ ? $.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : $.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务") : "";
    }), j = e.computed(() => p.value?.title ?? (v.value ? t.t("其他任务") : b.value?.name ?? ""));
    function w() {
      const $ = S.value.map((K) => K.key);
      if ($.includes(g.value)) return;
      const ee = k.get(V.value);
      g.value = ee && $.includes(ee) ? ee : $[0] ?? "";
    }
    e.watch(() => r.tree, ($) => {
      $.some((ee) => ee.id === V.value) || (V.value = $[0]?.id ?? ""), w();
    }, { immediate: !0 });
    const C = e.ref(null), M = e.ref(null), R = e.ref(null);
    function _($) {
      $ !== V.value && (V.value = $, g.value = "", w(), e.nextTick(() => {
        M.value?.scrollTo?.({ top: 0 }), R.value?.scrollTo?.({ top: 0 });
      }));
    }
    function f($) {
      $ !== g.value && (g.value = $, k.set(V.value, $), e.nextTick(() => R.value?.scrollTo?.({ top: 0 })));
    }
    const E = e.ref(/* @__PURE__ */ new Set());
    function N($) {
      const ee = new Set(E.value);
      ee.has($) ? ee.delete($) : ee.add($), E.value = ee;
    }
    function z($) {
      return $.status === "done" ? "ok" : $.overdue ? "bad" : $.objectionStage || $.status === "to_accept" ? "warn" : $.status === "in_progress" ? "brand" : "muted";
    }
    function H($) {
      return $.status === "done" ? "ri-checkbox-circle-fill" : $.overdue ? "ri-error-warning-fill" : $.objectionStage ? "ri-question-answer-line" : "ri-checkbox-blank-circle-line";
    }
    function Y($) {
      const ee = [];
      return $.objectionStage ? ee.push({ text: t.t("异议中"), tone: "warn" }) : ee.push({ text: at[$.status] || $.status, tone: $.status === "done" ? "ok" : $.status === "to_accept" ? "warn" : $.status === "in_progress" ? "brand" : "" }), $.overdue && ee.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, $.overdueDays) }), tone: "bad" }), $.mine ? ee.push({ text: t.t("我的"), tone: "brand" }) : $.byMe && ee.push({ text: t.t("我派发"), tone: "" }), ee;
    }
    const G = [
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
    function h($) {
      const ee = $.status, K = G.findIndex((ce) => ce.statuses.includes(ee));
      return G.map((ce, X) => ({
        label: ce.label,
        state: ee === "dispatched" ? "done" : ee === "ended" ? X <= K ? "done" : "skip" : X < K ? "done" : X === K ? ee === "failed" ? "bad" : "cur" : "todo"
      }));
    }
    function Q($) {
      const ee = I.findIndex((K) => K.status === $.status);
      return I.map((K, ce) => ({
        label: K.label,
        state: $.status === "done" || ce < ee ? "done" : ce === ee ? $.overdue || $.objectionStage ? "bad" : "cur" : "todo"
      }));
    }
    function oe($) {
      return [
        { label: t.t("时间"), value: $t($.time) },
        { label: t.t("主持人"), value: $.isHost ? t.t("{p0}（我）", { p0: $.hostName }) : $.hostName },
        ...$.total ? [
          { label: t.t("任务完成"), value: `${$.done}/${$.total}`, pct: u($.done, $.total), tone: $.overdue ? "bad" : void 0 },
          { label: t.t("逾期任务"), value: $.overdue ? t.t("{n} 项", { n: $.overdue }) : t.t("没有"), tone: $.overdue ? "bad" : "ok" }
        ] : []
      ];
    }
    function O($) {
      return [
        { label: t.t("项目负责人"), value: $.isOwner ? t.t("{p0}（我）", { p0: $.ownerName }) : $.ownerName },
        { label: t.t("状态"), value: ct[$.status] || $.status },
        { label: t.t("任务完成"), value: $.total ? `${$.done}/${$.total}` : t.t("还没有派发任务"), pct: $.total ? u($.done, $.total) : void 0, tone: $.overdue ? "bad" : void 0 },
        { label: t.t("逾期任务"), value: $.overdue ? t.t("{n} 项", { n: $.overdue }) : t.t("没有"), tone: $.overdue ? "bad" : "ok" }
      ];
    }
    function q($) {
      const ee = $.due ? Jl($.due).md : "—";
      return [
        { label: t.t("接收人"), value: $.mine ? t.t("{p0}（我）", { p0: $.assigneeName }) : $.assigneeName },
        ...$.deptName ? [{ label: t.t("部门"), value: $.deptName }] : [],
        { label: t.t("任务负责人"), value: $.byMe ? t.t("{p0}（我）", { p0: $.ownerNames }) : $.ownerNames },
        { label: t.t("截止"), value: $.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: ee, n: Math.max(1, $.overdueDays) }) : ee, tone: $.overdue ? "bad" : void 0 },
        $.status === "done" ? { label: t.t("完成时间"), value: $.doneAt ? $t($.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${o($.percent)}%`, pct: o($.percent), tone: $.overdue ? "bad" : void 0 },
        ...$.status !== "done" && $.status !== "to_accept" ? [{ label: t.t("最近更新"), value: ul($.lastProgressAt) }] : []
      ];
    }
    function W($, ee) {
      e.nextTick(() => {
        const K = $?.querySelector(`[data-key="${i(ee)}"]`);
        K?.focus(), K?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function A($, ee) {
      const K = ee === 0 ? a.value : S.value, ce = ee === 0 ? `p:${V.value}` : g.value, X = K.findIndex((J) => J.key === ce), F = (J) => {
        J && (ee === 0 ? _(J.id) : f(J.key), W(ee === 0 ? C.value : M.value, J.key));
      };
      let T = !0;
      if ($.key === "ArrowDown") F(K[Math.min(K.length - 1, X + 1)]);
      else if ($.key === "ArrowUp") F(K[Math.max(0, X - 1)]);
      else if ($.key === "Home") F(K[0]);
      else if ($.key === "End") F(K[K.length - 1]);
      else if ($.key === "ArrowRight")
        ee === 0 && g.value ? W(M.value, g.value) : ee === 1 && e.nextTick(() => R.value?.querySelector("button")?.focus());
      else if ($.key === "ArrowLeft")
        ee === 1 && W(C.value, `p:${V.value}`);
      else if ($.key === "Enter") {
        const J = K[X];
        J?.kind === "project" ? Be({ kind: "project", id: J.id }) : J?.kind === "meeting" && Be({ kind: "meeting", id: J.id });
      } else T = !1;
      T && $.preventDefault();
    }
    function ae($) {
      $.key !== "ArrowLeft" || !g.value || ($.preventDefault(), W(M.value, g.value));
    }
    return ($, ee) => (e.openBlock(), e.createElementBlock("div", dn, [
      l.tree.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" ① 项目 "),
          e.createElementVNode("section", un, [
            e.createElementVNode("header", pn, [
              ee[5] || (ee[5] = e.createElementVNode(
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
                e.toDisplayString($.$t("项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                vn,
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
              "aria-label": $.$t("项目"),
              onKeydown: ee[0] || (ee[0] = (K) => A(K, 0))
            }, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(a.value, (K) => (e.openBlock(), e.createElementBlock("div", {
                  key: K.key,
                  class: e.normalizeClass(["mm-item", { on: K.id === V.value, late: K.late }]),
                  role: "option",
                  "aria-selected": K.id === V.value,
                  tabindex: K.id === V.value ? 0 : -1,
                  "data-key": K.key,
                  "data-test": `mm-pcol-p-${K.id}`,
                  title: $.$t("双击打开项目"),
                  onClick: (ce) => _(K.id),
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
                  e.createElementVNode("span", yn, [
                    e.createElementVNode("strong", {
                      title: K.title
                    }, e.toDisplayString(K.title), 9, fn),
                    e.createElementVNode("small", {
                      title: K.note
                    }, e.toDisplayString(K.note), 9, $n),
                    e.createElementVNode("span", Nn, [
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
                        e.createElementVNode("span", En, [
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
                      ], 8, Vn)) : e.createCommentVNode("v-if", !0)
                    ])
                  ]),
                  ee[6] || (ee[6] = e.createElementVNode(
                    "i",
                    {
                      class: "ri-arrow-right-s-line mm-item__go",
                      "aria-hidden": "true"
                    },
                    null,
                    -1
                    /* CACHED */
                  ))
                ], 42, gn))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 40, kn)
          ]),
          e.createCommentVNode(" ② 会议（选中项目的） "),
          e.createElementVNode("section", bn, [
            e.createElementVNode("header", hn, [
              ee[8] || (ee[8] = e.createElementVNode(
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
                e.toDisplayString($.$t("会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                _n,
                e.toDisplayString(b.value?.meetings.length ?? 0),
                1
                /* TEXT */
              ),
              ee[9] || (ee[9] = e.createElementVNode(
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
                onClick: ee[1] || (ee[1] = (K) => e.unref(Be)({ kind: "project", id: b.value.id }))
              }, [
                e.createTextVNode(
                  e.toDisplayString($.$t("打开项目")),
                  1
                  /* TEXT */
                ),
                ee[7] || (ee[7] = e.createElementVNode(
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
            b.value ? (e.openBlock(), e.createElementBlock("p", Bn, [
              ee[10] || (ee[10] = e.createElementVNode(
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
              }, e.toDisplayString(b.value.name), 9, Sn),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString($.$t("负责人 {p0}", { p0: b.value.isOwner ? $.$t("{p0}（我）", { p0: b.value.ownerName }) : b.value.ownerName })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("div", {
              ref_key: "col2",
              ref: M,
              class: "mm-pcol__body",
              role: "listbox",
              "aria-label": $.$t("会议"),
              onKeydown: ee[2] || (ee[2] = (K) => A(K, 1))
            }, [
              S.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "p",
                Dn,
                e.toDisplayString($.$t("这个项目还没有和你有关的会议")),
                1
                /* TEXT */
              )),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(S.value, (K) => (e.openBlock(), e.createElementBlock("div", {
                  key: K.key,
                  class: e.normalizeClass(["mm-item", [K.kind, { on: K.key === g.value, late: K.late }]]),
                  role: "option",
                  "aria-selected": K.key === g.value,
                  tabindex: K.key === g.value ? 0 : -1,
                  "data-key": K.key,
                  "data-test": K.kind === "other" ? `mm-pcol-o-${V.value}` : `mm-pcol-m-${K.id}`,
                  title: K.kind === "meeting" ? $.$t("双击打开会议") : void 0,
                  onClick: (ce) => f(K.key),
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
                  e.createElementVNode("span", Tn, [
                    e.createElementVNode("strong", {
                      title: K.title
                    }, e.toDisplayString(K.title), 9, In),
                    e.createElementVNode("small", {
                      title: K.note
                    }, e.toDisplayString(K.note), 9, Mn),
                    e.createElementVNode("span", zn, [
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
                        e.createElementVNode("span", jn, [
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
                  ee[11] || (ee[11] = e.createElementVNode(
                    "i",
                    {
                      class: "ri-arrow-right-s-line mm-item__go",
                      "aria-hidden": "true"
                    },
                    null,
                    -1
                    /* CACHED */
                  ))
                ], 42, Cn))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 40, wn)
          ]),
          e.createCommentVNode(" ③ 进展（选中会议的；项目还没有会议时是项目概况） "),
          e.createElementVNode("section", Ln, [
            e.createElementVNode("header", Fn, [
              ee[12] || (ee[12] = e.createElementVNode(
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
                e.toDisplayString($.$t("进展")),
                1
                /* TEXT */
              ),
              e.createElementVNode("small", {
                class: "mm-pcol__sub",
                title: j.value
              }, e.toDisplayString(j.value), 9, Pn)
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
                p.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("div", Un, [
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
                      ee[14] || (ee[14] = e.createElementVNode(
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
                        onClick: ee[3] || (ee[3] = (K) => e.unref(Be)({ kind: "meeting", id: p.value.id }))
                      }, [
                        e.createTextVNode(
                          e.toDisplayString($.$t("打开会议")),
                          1
                          /* TEXT */
                        ),
                        ee[13] || (ee[13] = e.createElementVNode(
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
                      "aria-label": $.$t("进度阶段"),
                      "data-test": "mm-prog-steps"
                    }, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(h(p.value), (K, ce) => (e.openBlock(), e.createElementBlock("li", {
                          key: K.label,
                          class: e.normalizeClass(K.state),
                          "aria-current": K.state === "cur" ? "step" : void 0
                        }, [
                          e.createElementVNode("span", qn, [
                            K.state === "done" ? (e.openBlock(), e.createElementBlock("i", Hn)) : (e.openBlock(), e.createElementBlock(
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
                            Kn,
                            e.toDisplayString(K.label),
                            1
                            /* TEXT */
                          )
                        ], 10, Rn))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ], 8, On),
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
                    e.createElementVNode("dl", Wn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(oe(p.value), (K) => (e.openBlock(), e.createElementBlock(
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
                                K.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Gn, [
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
                )) : v.value && b.value ? (e.openBlock(), e.createElementBlock("p", Yn, [
                  ee[15] || (ee[15] = e.createElementVNode(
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
                    e.toDisplayString($.$t("这些任务由你接收或由你派发，但所属会议你不在参会人里，所以只列任务本身")),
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
                    e.createElementVNode("dl", Jn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(O(b.value), (K) => (e.openBlock(), e.createElementBlock(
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
                                K.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Qn, [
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
                p.value || v.value ? (e.openBlock(), e.createElementBlock("section", Xn, [
                  e.createElementVNode("h5", null, [
                    e.createTextVNode(
                      e.toDisplayString(p.value ? $.$t("派发的任务") : $.$t("任务")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(y.value.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  y.value.length ? (e.openBlock(), e.createElementBlock("ul", xn, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(y.value, (K) => (e.openBlock(), e.createElementBlock("li", {
                        key: K.id,
                        class: e.normalizeClass(["mm-ptask", [z(K), { open: E.value.has(K.id) }]]),
                        "data-test": `mm-prog-t-${K.id}`
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "mm-ptask__row",
                          "aria-expanded": E.value.has(K.id),
                          "data-test": `mm-prog-ttoggle-${K.id}`,
                          onClick: (ce) => N(K.id)
                        }, [
                          e.createElementVNode("span", la, [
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
                          e.createElementVNode("span", na, [
                            e.createElementVNode("strong", {
                              title: K.title
                            }, e.toDisplayString(K.title), 9, aa),
                            e.createElementVNode("small", {
                              title: K.note
                            }, e.toDisplayString(K.note), 9, oa),
                            e.createElementVNode("span", sa, [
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
                                title: $.$t("进度 {n}%", { n: o(K.percent) })
                              }, [
                                e.createElementVNode("span", ia, [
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
                              ], 8, ra)) : e.createCommentVNode("v-if", !0)
                            ])
                          ]),
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(["mm-ptask__caret", E.value.has(K.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"]),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, ta),
                        E.value.has(K.id) ? (e.openBlock(), e.createElementBlock("div", {
                          key: 0,
                          class: "mm-ptask__det",
                          "data-test": `mm-prog-tdet-${K.id}`
                        }, [
                          e.createElementVNode("ol", {
                            class: "mm-steps sm",
                            "aria-label": $.$t("进度阶段"),
                            "data-test": `mm-prog-tsteps-${K.id}`
                          }, [
                            (e.openBlock(!0), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(Q(K), (ce, X) => (e.openBlock(), e.createElementBlock("li", {
                                key: ce.label,
                                class: e.normalizeClass(ce.state),
                                "aria-current": ce.state === "cur" ? "step" : void 0
                              }, [
                                e.createElementVNode("span", ua, [
                                  ce.state === "done" ? (e.openBlock(), e.createElementBlock("i", pa)) : (e.openBlock(), e.createElementBlock(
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
                                  va,
                                  e.toDisplayString(ce.label),
                                  1
                                  /* TEXT */
                                )
                              ], 10, ma))),
                              128
                              /* KEYED_FRAGMENT */
                            ))
                          ], 8, da),
                          e.createElementVNode("dl", ka, [
                            (e.openBlock(!0), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(q(K), (ce) => (e.openBlock(), e.createElementBlock(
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
                                      ce.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", ga, [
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
                          e.createElementVNode("div", ya, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-btn sm soft",
                              "data-test": `mm-prog-topen-${K.id}`,
                              onClick: (ce) => e.unref(Be)({ kind: "task", id: K.id })
                            }, [
                              e.createTextVNode(
                                e.toDisplayString($.$t("打开任务")),
                                1
                                /* TEXT */
                              ),
                              ee[16] || (ee[16] = e.createElementVNode(
                                "i",
                                {
                                  class: "ri-arrow-right-up-line",
                                  "aria-hidden": "true"
                                },
                                null,
                                -1
                                /* CACHED */
                              ))
                            ], 8, fa)
                          ])
                        ], 8, ca)) : e.createCommentVNode("v-if", !0)
                      ], 10, ea))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Zn,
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
      )) : (e.openBlock(), e.createElementBlock("p", mn, [
        ee[4] || (ee[4] = e.createElementVNode(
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
          e.toDisplayString($.$t("还没有参与的项目")),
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
}, Na = /* @__PURE__ */ ue($a, [["__scopeId", "data-v-7aa68608"]]), Va = ["data-test"], Ea = { class: "mm-select" }, ba = ["value", "data-test"], ha = { value: "" }, _a = ["value"], Ba = { class: "mm-select" }, Sa = ["value", "disabled", "data-test"], wa = { value: "" }, Da = ["value"], Ca = ["data-test"], Ta = /* @__PURE__ */ e.defineComponent({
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
      const { projectId: d, meetingId: s } = n.modelValue, V = !!d && !a.projects.some((k) => k.id === d), g = !!s && !a.meetings.some((k) => k.id === s);
      (V || g) && i("update:modelValue", { projectId: V ? "" : d, meetingId: V || g ? "" : s });
    }), (a, d) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-scope",
      "data-test": l.testId
    }, [
      e.createElementVNode("label", Ea, [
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
            ha,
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
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: s.label, p1: s.count })), 9, _a))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, ba),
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
      e.createElementVNode("label", Ba, [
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
            wa,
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
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: s.label, p1: s.count })), 9, Da))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, Sa),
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
      }, e.toDisplayString(a.$t("清除")), 9, Ca)) : e.createCommentVNode("v-if", !0)
    ], 8, Va));
  }
}), Xt = /* @__PURE__ */ ue(Ta, [["__scopeId", "data-v-0ef27d05"]]), Ia = {
  class: "mm-home",
  "data-test": "mm-home"
}, Ma = {
  key: 0,
  class: "ss-note danger"
}, za = {
  key: 1,
  class: "ss-note"
}, Aa = {
  class: "mm-card",
  "data-test": "mm-home-todos"
}, ja = { class: "mm-card__head" }, La = {
  class: "mm-card__n",
  "data-test": "mm-todo-count"
}, Fa = { class: "mm-card__sub" }, Pa = {
  key: 0,
  class: "mm-empty",
  "data-test": "mm-todo-empty"
}, Ua = {
  key: 1,
  class: "mm-cats"
}, Oa = ["data-test"], Ra = { class: "mm-cat__head" }, qa = { class: "mm-cat__n" }, Ha = ["data-test", "onClick"], Ka = { class: "mm-todo__main" }, Wa = ["title"], Ga = ["title"], Ya = { class: "mm-todo__side" }, Ja = ["onClick"], Qa = ["data-test", "onClick"], Xa = {
  class: "mm-card",
  "data-test": "mm-home-followups"
}, Za = { class: "mm-card__head" }, xa = {
  class: "mm-card__n",
  "data-test": "mm-follow-count"
}, eo = { class: "mm-card__sub" }, to = {
  key: 0,
  class: "ss-note danger",
  "data-test": "mm-follow-error"
}, lo = {
  key: 1,
  class: "ss-note",
  "data-test": "mm-follow-done"
}, no = {
  key: 2,
  class: "mm-empty",
  "data-test": "mm-follow-empty"
}, ao = {
  key: 3,
  class: "mm-cats"
}, oo = ["data-test"], so = { class: "mm-cat__head" }, ro = { class: "mm-cat__n" }, io = ["data-test", "onClick"], co = { class: "mm-todo__main" }, mo = ["title"], uo = ["title"], po = ["data-test"], vo = { class: "mm-todo__side" }, ko = ["disabled", "title", "data-test", "onClick"], go = ["data-test", "onClick"], yo = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, fo = { class: "mm-card__head" }, $o = { class: "mm-card__n" }, No = { class: "mm-card__sub" }, Vo = ["aria-label"], rt = 3, Eo = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(l, { expose: r, emit: n }) {
    const i = n, u = e.ref(null), o = e.ref(""), c = e.reactive({}), a = e.ref({ projectId: "", meetingId: "" }), d = e.ref({ projectId: "", meetingId: "" }), s = e.computed(() => u.value?.todos ?? []), V = e.computed(() => u.value?.followups ?? []), g = e.computed(() => u.value?.projectTree ?? []), k = e.computed(() => Yt(s.value, a.value)), b = e.computed(() => Yt(V.value, d.value)), S = e.computed(() => Xl(k.value)), p = e.computed(() => xl(b.value));
    function v(H, Y) {
      return c[H] ? Y : Y.slice(0, rt);
    }
    function y(H) {
      c[H] = !c[H];
    }
    async function L() {
      try {
        u.value = await ne("home.get"), o.value = "";
      } catch (H) {
        o.value = se.errorMessage(H);
      }
    }
    const j = e.ref(Date.now());
    let w = null;
    const C = e.reactive({}), M = e.ref(""), R = e.ref("");
    let _ = null;
    const f = (H) => H.targets.map((Y) => Y.name).join(t.t("、"));
    function E(H) {
      return !!H.nextNudgeAt && H.nextNudgeAt > j.value;
    }
    function N(H) {
      return E(H) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((H.nextNudgeAt - j.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: f(H) });
    }
    async function z(H) {
      if (!(E(H) || C[H.id])) {
        C[H.id] = !0, M.value = "";
        try {
          await ne("followup.nudge", { id: H.id }), R.value = t.t("已催办 {p0}：{p1}", { p0: f(H), p1: H.title }), _ && clearTimeout(_), _ = setTimeout(() => {
            R.value = "";
          }, 5e3), j.value = Date.now(), await L();
        } catch (Y) {
          R.value = "", M.value = se.errorMessage(Y);
        } finally {
          C[H.id] = !1;
        }
      }
    }
    return e.watch(() => en(u.value), (H) => {
      H && i("role", H);
    }, { immediate: !0 }), e.onMounted(() => {
      L(), w = setInterval(() => {
        j.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      w && clearInterval(w), _ && clearTimeout(_);
    }), r({ refresh: L }), (H, Y) => (e.openBlock(), e.createElementBlock("div", Ia, [
      o.value ? (e.openBlock(), e.createElementBlock("p", Ma, [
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
      !u.value && !o.value ? (e.openBlock(), e.createElementBlock("p", za, [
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
            e.createElementVNode("header", ja, [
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
                La,
                e.toDisplayString(k.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Fa,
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
                "onUpdate:modelValue": Y[0] || (Y[0] = (G) => a.value = G),
                items: s.value,
                "test-id": "mm-todo-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            S.value.length ? (e.openBlock(), e.createElementBlock("div", Ua, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(S.value, (G) => (e.openBlock(), e.createElementBlock("section", {
                  key: G.key,
                  class: e.normalizeClass(["mm-cat", { urgent: G.urgent }]),
                  "data-test": `mm-todo-cat-${G.key}`
                }, [
                  e.createElementVNode("header", Ra, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(G.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      qa,
                      e.toDisplayString(G.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v(`t:${G.key}`, G.items), (I) => (e.openBlock(), e.createElementBlock("article", {
                      key: I.id,
                      class: e.normalizeClass(["mm-todo", { urgent: I.urgency === "urgent" }]),
                      "data-test": `mm-todo-${I.id}`,
                      onClick: (h) => e.unref(Be)(I.link)
                    }, [
                      e.createElementVNode("div", Ka, [
                        e.createElementVNode("strong", {
                          title: I.title
                        }, e.toDisplayString(I.title), 9, Wa),
                        I.subtitle ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          title: I.subtitle
                        }, e.toDisplayString(I.subtitle), 9, Ga)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Ya, [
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
                          onClick: e.withModifiers((h) => e.unref(Be)(I.link), ["stop"])
                        }, e.toDisplayString(e.unref(Ul)[I.type]), 11, Ja)
                      ])
                    ], 10, Ha))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  G.items.length > rt ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${G.key}`,
                    onClick: (I) => y(`t:${G.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`t:${G.key}`] ? H.$t("收起") : H.$t("展开其余 {n} 项", { n: G.items.length - rt })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[`t:${G.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, Qa)) : e.createCommentVNode("v-if", !0)
                ], 10, Oa))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", Pa, [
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
          e.createElementVNode("section", Xa, [
            e.createElementVNode("header", Za, [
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
                xa,
                e.toDisplayString(b.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                eo,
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
                "onUpdate:modelValue": Y[1] || (Y[1] = (G) => d.value = G),
                items: V.value,
                "test-id": "mm-follow-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            M.value ? (e.openBlock(), e.createElementBlock("p", to, [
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
                e.toDisplayString(M.value),
                1
                /* TEXT */
              )
            ])) : R.value ? (e.openBlock(), e.createElementBlock("p", lo, [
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
                e.toDisplayString(R.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            p.value.length ? (e.openBlock(), e.createElementBlock("div", ao, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(p.value, (G) => (e.openBlock(), e.createElementBlock("section", {
                  key: G.key,
                  class: e.normalizeClass(["mm-cat", { urgent: G.urgent }]),
                  "data-test": `mm-follow-cat-${G.key}`
                }, [
                  e.createElementVNode("header", so, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(G.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      ro,
                      e.toDisplayString(G.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v(`f:${G.key}`, G.items), (I) => (e.openBlock(), e.createElementBlock("article", {
                      key: I.id,
                      class: e.normalizeClass(["mm-todo", { urgent: I.urgency === "urgent" }]),
                      "data-test": `mm-follow-${I.id}`,
                      onClick: (h) => e.unref(Be)(I.link)
                    }, [
                      e.createElementVNode("div", co, [
                        e.createElementVNode("strong", {
                          title: I.title
                        }, e.toDisplayString(I.title), 9, mo),
                        e.createElementVNode("small", {
                          title: I.subtitle
                        }, e.toDisplayString(I.subtitle), 9, uo),
                        I.nudge ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          class: "mm-nudged",
                          "data-test": `mm-follow-nudged-${I.id}`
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
                            e.toDisplayString(H.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: I.nudge.count, p0: e.unref(ul)(I.nudge.at), p1: I.nudge.byName })),
                            1
                            /* TEXT */
                          )
                        ], 8, po)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", vo, [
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
                          class: e.normalizeClass(["mm-btn sm", E(I) ? "" : I.urgency === "urgent" ? "primary" : "soft"]),
                          disabled: E(I) || !!C[I.id],
                          title: N(I),
                          "data-test": `mm-follow-nudge-${I.id}`,
                          onClick: e.withModifiers((h) => z(I), ["stop"])
                        }, e.toDisplayString(E(I) ? H.$t("已催办") : H.$t("催办")), 11, ko)
                      ])
                    ], 10, io))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  G.items.length > rt ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-follow-cat-more-${G.key}`,
                    onClick: (I) => y(`f:${G.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`f:${G.key}`] ? H.$t("收起") : H.$t("展开其余 {n} 项", { n: G.items.length - rt })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[`f:${G.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, go)) : e.createCommentVNode("v-if", !0)
                ], 10, oo))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", no, [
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
                e.toDisplayString(V.value.length ? H.$t("这个项目 / 会议下没有要跟进的事") : H.$t("没有要跟进的事：你派发出去的都已处理，或还不到该催的时候")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 3. 我的项目：项目 / 会议 / 进展 三栏联动 "),
          e.createElementVNode("section", yo, [
            e.createElementVNode("header", fo, [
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
                $o,
                e.toDisplayString(g.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                No,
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
              ], 8, Vo),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                onClick: Y[2] || (Y[2] = (G) => e.unref(it)("projects"))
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
            e.createVNode(Na, { tree: g.value }, null, 8, ["tree"])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), bo = /* @__PURE__ */ ue(Eo, [["__scopeId", "data-v-3408c213"]]);
function Zt(l) {
  for (let r = l.parentElement; r; r = r.parentElement) {
    const n = getComputedStyle(r).overflowY;
    if (n === "auto" || n === "scroll") return r;
  }
  return null;
}
function kl(l, r = {}) {
  const n = r.minHeight ?? 480, i = r.bottomGap ?? 20, u = e.ref(0), o = e.ref(0);
  function c() {
    const V = l.value;
    if (!V) return;
    const g = Zt(V), k = V.getBoundingClientRect(), b = g ? k.top - g.getBoundingClientRect().top + g.scrollTop : k.top + window.scrollY, S = g ? g.clientHeight : window.innerHeight, p = g && parseFloat(getComputedStyle(g).paddingBottom) || 0, v = window.devicePixelRatio || 1, y = k.top * v, L = (Math.ceil(y - 1e-3) - y) / v;
    o.value = L > 0.01 ? Math.round(L * 1e3) / 1e3 : 0, u.value = Math.max(n, Math.floor(S - b - o.value - p - i));
  }
  let a = null;
  function d() {
    a?.disconnect(), a = null;
    const V = l.value;
    if (!V || (c(), typeof ResizeObserver > "u")) return;
    const g = Zt(V);
    a = new ResizeObserver(() => c()), g && a.observe(g), V.parentElement && a.observe(V.parentElement);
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
const ze = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!ze) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
ze.default;
function Oe(l, r = {}) {
  return ze.useDialog().confirm({
    message: l,
    ...r.title ? { title: r.title } : {},
    ...r.okText ? { confirmLabel: r.okText } : {},
    ...r.cancelText ? { cancelLabel: r.cancelText } : {},
    ...r.danger ? { danger: !0 } : {}
  });
}
const ho = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, _o = {
  key: 0,
  class: "mm-up__zone"
}, Bo = ["disabled"], So = { class: "mm-up__formats" }, wo = { class: "ss-muted" }, Do = {
  key: 1,
  class: "ss-note"
}, Co = {
  key: 0,
  class: "mm-up__proc",
  "data-test": "mm-process-queued"
}, To = { class: "mm-up__line" }, Io = ["disabled"], Mo = { class: "ss-muted" }, zo = {
  key: 1,
  class: "mm-up__proc"
}, Ao = { class: "mm-up__stages" }, jo = { class: "mm-up__bar" }, Lo = { class: "mm-up__line" }, Fo = {
  key: 0,
  class: "ss-muted"
}, Po = {
  key: 1,
  class: "ss-muted"
}, Uo = ["disabled"], Oo = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, Ro = {
  key: 1,
  class: "ss-muted"
}, qo = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, Ho = { key: 0 }, Ko = { key: 1 }, Wo = { class: "ss-actions" }, Go = ["disabled"], Yo = ["disabled"], Jo = {
  key: 2,
  class: "ss-muted"
}, Qo = {
  key: 3,
  class: "ss-note danger"
}, Xo = /* @__PURE__ */ e.defineComponent({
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
      const M = a.value.process;
      return n.live ? { stage: n.live.stage, progress: n.live.progress, text: n.live.text } : { stage: M?.stage || "extract", progress: M?.progress || 0, text: M?.log?.length ? M.log[M.log.length - 1].text : "" };
    }), V = e.computed(() => Math.max(0, Math.min(100, Math.round(s.value.progress || 0)))), g = e.computed(() => {
      const M = a.value.files || [];
      if (M.length && M.every((_) => _.kind === "transcript")) return ["parse", "organize"];
      const R = M.some((_) => _.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return R.includes(s.value.stage) ? R : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), k = e.computed(() => Math.max(0, g.value.indexOf(s.value.stage))), b = e.computed(() => a.value.process?.startedAt || 0), S = e.computed(() => Math.max(rn(a.value.process, n.live?.at) || 0, n.waitFrom || 0)), p = e.computed(() => !!S.value && n.now - S.value > cn), v = e.computed(() => Math.floor((n.now - S.value) / 6e4)), y = e.computed(() => !!a.value.process?.queued), L = e.computed(() => !!n.detail.my.isHost && !!n.detail.can?.cancel);
    async function j() {
      if (!o.value && await Oe(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        o.value = !0, c.value = "";
        try {
          await ne("meeting.process.cancel", { id: a.value.id }), u.success(t.t("已取消处理")), i("changed");
        } catch (M) {
          c.value = se.errorMessage(M);
        } finally {
          o.value = !1;
        }
      }
    }
    async function w() {
      if (!o.value) {
        o.value = !0, c.value = "";
        try {
          await ne("meeting.pickFiles", { id: a.value.id }) && u.success(t.t("文件已上传，开始处理")), i("changed");
        } catch (M) {
          c.value = se.errorMessage(M);
        } finally {
          o.value = !1;
        }
      }
    }
    async function C() {
      if (!o.value) {
        o.value = !0, c.value = "";
        try {
          await ne("meeting.retry", { id: a.value.id }), i("changed");
        } catch (M) {
          c.value = se.errorMessage(M);
        } finally {
          o.value = !1;
        }
      }
    }
    return (M, R) => (e.openBlock(), e.createElementBlock("section", ho, [
      e.createCommentVNode(" 待上传 "),
      a.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", _o, [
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
                e.toDisplayString(o.value ? M.$t("正在拷入文件…") : M.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, Bo),
            e.createElementVNode("ul", So, [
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
              wo,
              e.toDisplayString(M.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", Do, [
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
      )) : a.value.status === "processing" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 处理中 "),
          y.value ? (e.openBlock(), e.createElementBlock("div", Co, [
            e.createElementVNode("p", To, [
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
              L.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: o.value,
                "data-test": "mm-process-cancel",
                onClick: j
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
              ], 8, Io)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              Mo,
              e.toDisplayString(M.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", zo, [
            e.createElementVNode("ol", Ao, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(g.value, (_, f) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: _,
                    class: e.normalizeClass({ done: f < k.value, cur: f === k.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(f < k.value ? "ri-checkbox-circle-fill" : f === k.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(lt)[_]),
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
            e.createElementVNode("div", jo, [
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
            e.createElementVNode("p", Lo, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(lt)[s.value.stage]) + " · " + e.toDisplayString(V.value) + "%",
                1
                /* TEXT */
              ),
              s.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                Fo,
                e.toDisplayString(s.value.text),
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
                Po,
                e.toDisplayString(M.$t("已用时 {t}", { t: e.unref(Gl)(l.now - b.value) })),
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
              ], 8, Uo)) : e.createCommentVNode("v-if", !0)
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", Oo, [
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
                e.toDisplayString(M.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: v.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: R[0] || (R[0] = (_) => i("wait"))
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
                  onClick: R[1] || (R[1] = (_) => i("log"))
                },
                e.toDisplayString(M.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              Ro,
              e.toDisplayString(M.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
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
          e.createElementVNode("p", qo, [
            R[11] || (R[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            a.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              Ho,
              e.toDisplayString(M.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              Ko,
              e.toDisplayString(M.$t("处理失败（{stage}）：{error}", { stage: e.unref(lt)[a.value.process?.stage || "extract"], error: a.value.process?.error || M.$t("未知原因") })),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("div", Wo, [
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: o.value,
              "data-test": "mm-retry",
              onClick: C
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
                e.toDisplayString(M.$t("重试")),
                1
                /* TEXT */
              )
            ], 8, Go)) : e.createCommentVNode("v-if", !0),
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: o.value,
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
            ], 8, Yo)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: R[2] || (R[2] = (_) => i("log"))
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
              Jo,
              e.toDisplayString(M.$t("等待主持人 {name} 重试", { name: d.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", Qo, [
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
}), Zo = /* @__PURE__ */ ue(Xo, [["__scopeId", "data-v-44d30354"]]), xo = ["data-test"], es = ["aria-label", "data-test", "onClick"], ts = ["data-test"], ls = { class: "mm-pss__name" }, ns = { key: 0 }, as = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], os = ["aria-label", "data-test"], ss = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, rs = ["aria-multiselectable", "data-test"], is = { class: "mm-pss-pop__group" }, cs = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], ds = { class: "mm-pss-pop__name" }, ms = { key: 0 }, us = { key: 1 }, ps = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, vs = {
  key: 0,
  class: "mm-pss-pop__empty"
}, ks = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = r, u = e.ref(null), o = e.ref(null), c = e.ref(null), a = e.ref(!1), d = e.ref(""), s = e.ref(0), V = e.ref(null), g = e.ref(!1), k = e.ref({}), b = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, S = `${b}-list`, p = e.computed(() => n.placeholder || t.t("搜索姓名、拼音或部门")), v = e.computed(() => n.people ?? V.value ?? { depts: [], people: [] }), y = (T) => v.value.depts.find((J) => J.id === T)?.name || "";
    let L = null;
    const j = e.ref(!1);
    function w() {
      L || j.value || Promise.resolve().then(() => _S).then((T) => {
        L = T.pinyin, j.value = !0;
      }).catch(() => {
      });
    }
    const C = /* @__PURE__ */ new Map();
    function M(T) {
      if (j.value, !L || !/[㐀-鿿]/.test(T)) return "";
      const J = C.get(T);
      if (J !== void 0) return J;
      let re = "";
      try {
        const me = L(T, { toneType: "none", type: "array" }).map((ye) => String(ye).toLowerCase());
        re = `${me.join("")} ${me.map((ye) => ye[0] || "").join("")}`;
      } catch {
        re = "";
      }
      return C.set(T, re), re;
    }
    function R(T, J, re, me, ye = "") {
      const he = y(re) || ye, Ne = fe(J), Se = n.hint?.(T) || "";
      return j.value, {
        value: T,
        label: J,
        sub: [he, me].filter(Boolean).join(" · "),
        hint: Se,
        initial: Ne.text,
        color: Ne.color,
        deptId: re,
        search: `${J} ${he} ${me || ""} ${M(J)}`.toLowerCase()
      };
    }
    const _ = e.computed(() => {
      const T = n.only ? new Set(n.only) : null, J = new Set(n.exclude ?? []);
      return v.value.people.filter((re) => !re.left && (!T || T.has(re.id)) && !J.has(re.id)).map((re) => R(re.id, re.name, re.deptId, re.title));
    }), f = e.computed(() => (n.extras ?? []).map((T) => {
      const J = fe(T.label);
      return { value: T.value, label: T.label, sub: T.sub || "", hint: "", initial: J.text, color: J.color, deptId: "", search: `${T.label} ${T.sub || ""} ${M(T.label)}`.toLowerCase() };
    })), E = e.computed(() => {
      const T = new Set(n.exclude ?? []);
      return (n.pinned ?? []).filter((J) => !T.has(J)).map((J) => {
        const re = v.value.people.find((ye) => ye.id === J);
        if (re) return R(re.id, re.name, re.deptId, re.title);
        const me = n.names?.[J];
        return R(J, me?.name || J, "", void 0, me?.deptName || "");
      });
    });
    function N(T, J) {
      return J ? J.split(/\s+/).filter(Boolean).every((re) => T.search.includes(re)) : !0;
    }
    const z = e.computed(() => {
      const T = d.value.trim().toLowerCase(), J = [], re = f.value.filter((pe) => N(pe, T));
      re.length && J.push({ key: "__extras", label: n.extrasLabel || t.t("本场发言人"), options: re });
      const me = E.value.filter((pe) => N(pe, T));
      me.length && J.push({ key: "__pinned", label: n.pinnedLabel || t.t("本场参会人"), options: me });
      const ye = new Set(n.pinned ?? []), he = _.value.filter((pe) => !ye.has(pe.value) && N(pe, T)), Ne = /* @__PURE__ */ new Set();
      for (const pe of v.value.depts) {
        Ne.add(pe.id);
        const we = he.filter((De) => De.deptId === pe.id);
        we.length && J.push({ key: pe.id, label: pe.name, options: we });
      }
      const Se = he.filter((pe) => !Ne.has(pe.deptId));
      return Se.length && J.push({ key: "__other", label: t.t("其他"), options: Se }), J;
    }), H = e.computed(() => z.value.flatMap((T) => T.options)), Y = e.computed(() => n.multiple ? n.values.filter(Boolean) : n.modelValue ? [n.modelValue] : []), G = (T) => Y.value.includes(T), I = e.computed(() => n.multiple ? null : Q(n.modelValue)), h = e.computed(() => Y.value.map(Q).filter((T) => !!T));
    function Q(T) {
      return T ? f.value.find((J) => J.value === T) ?? E.value.find((J) => J.value === T) ?? _.value.find((J) => J.value === T) ?? (() => {
        const J = v.value.people.find((me) => me.id === T), re = n.names?.[T];
        return J || re ? R(T, J?.name || re.name, J?.deptId || "", J?.title, re?.deptName || "") : null;
      })() : null;
    }
    const oe = (T) => `${b}-${T.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function O() {
      const T = u.value;
      if (!T) return;
      const J = T.getBoundingClientRect(), re = window.innerHeight || 800, me = re - J.bottom - 12, ye = J.top - 12, he = me < 220 && ye > me, Ne = Math.max(160, Math.min(340, he ? ye : me));
      k.value = {
        position: "fixed",
        left: `${Math.round(J.left)}px`,
        width: `${Math.round(Math.max(J.width, 260))}px`,
        maxHeight: `${Math.round(Ne)}px`,
        ...he ? { bottom: `${Math.round(re - J.top + 4)}px` } : { top: `${Math.round(J.bottom + 4)}px` }
      };
    }
    function q() {
      a.value && O();
    }
    function W() {
      if (n.disabled || a.value) return;
      w(), !n.people && !V.value && !g.value && (g.value = !0, Je().then((J) => {
        V.value = J;
      }).catch(() => {
      }).finally(() => {
        g.value = !1;
      })), d.value = "", a.value = !0;
      const T = H.value.findIndex((J) => G(J.value));
      s.value = T >= 0 ? T : 0, O(), window.addEventListener("scroll", q, !0), window.addEventListener("resize", q), e.nextTick(X);
    }
    function A() {
      a.value && (a.value = !1, d.value = "", window.removeEventListener("scroll", q, !0), window.removeEventListener("resize", q));
    }
    function ae(T) {
      if (!n.disabled) {
        if (T.target !== o.value && T.preventDefault(), a.value && T.target !== o.value) {
          A();
          return;
        }
        o.value?.focus(), W();
      }
    }
    function $() {
      A();
    }
    function ee(T) {
      if (!T) return;
      const J = Y.value;
      J.includes(T) ? i("update:values", J.filter((re) => re !== T)) : (!n.max || J.length < n.max) && i("update:values", [...J, T]), d.value = "";
    }
    function K() {
      if (n.multiple) {
        i("update:values", []);
        return;
      }
      ce("");
    }
    function ce(T) {
      if (n.multiple) {
        ee(T);
        return;
      }
      T !== n.modelValue && (i("update:modelValue", T), i("change", T)), A(), o.value?.blur();
    }
    function X() {
      const T = H.value[s.value];
      if (!T || !c.value) return;
      c.value.querySelector(`#${CSS.escape(oe(T))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function F(T) {
      if (n.multiple && T.key === "Backspace" && !d.value && Y.value.length) {
        ee(Y.value[Y.value.length - 1]);
        return;
      }
      if (!a.value && (T.key === "ArrowDown" || T.key === "Enter")) {
        T.preventDefault(), W();
        return;
      }
      if (!a.value) return;
      const J = H.value.length;
      if (T.key === "ArrowDown")
        T.preventDefault(), J && (s.value = (s.value + 1) % J), e.nextTick(X);
      else if (T.key === "ArrowUp")
        T.preventDefault(), J && (s.value = (s.value - 1 + J) % J), e.nextTick(X);
      else if (T.key === "Enter") {
        T.preventDefault();
        const re = H.value[s.value];
        re && ce(re.value);
      } else T.key === "Escape" ? (T.preventDefault(), T.stopPropagation(), A()) : T.key === "Tab" && A();
    }
    return e.watch(() => H.value.length, (T) => {
      s.value >= T && (s.value = Math.max(0, T - 1));
    }), e.watch(() => n.disabled, (T) => {
      T && A();
    }), e.onMounted(() => {
      !n.people && Y.value.length && (g.value = !0, Je().then((T) => {
        V.value = T;
      }).catch(() => {
      }).finally(() => {
        g.value = !1;
      }));
    }), e.onBeforeUnmount(A), (T, J) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: u,
        class: e.normalizeClass(["mm-pss", { open: a.value, disabled: l.disabled, multi: l.multiple }]),
        onMousedown: ae
      },
      [
        J[7] || (J[7] = e.createElementVNode(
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
          e.renderList(h.value, (re) => (e.openBlock(), e.createElementBlock("span", {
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
              onMousedown: J[0] || (J[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (me) => ee(re.value)
            }, [...J[5] || (J[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, es))
          ], 8, xo))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !l.multiple && !a.value && I.value ? (e.openBlock(), e.createElementBlock("span", {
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
            ls,
            e.toDisplayString(I.value.label),
            1
            /* TEXT */
          ),
          I.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            ns,
            e.toDisplayString(I.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, ts)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: o,
          "onUpdate:modelValue": J[1] || (J[1] = (re) => d.value = re),
          class: e.normalizeClass(["mm-pss__input", { ghost: !l.multiple && !a.value && !!I.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": l.ariaLabel || p.value,
          "aria-expanded": a.value,
          "aria-autocomplete": "list",
          "aria-controls": S,
          "aria-activedescendant": a.value && H.value[s.value] ? oe(H.value[s.value]) : void 0,
          placeholder: l.multiple ? Y.value.length ? "" : p.value : !a.value && I.value ? "" : p.value,
          disabled: l.disabled,
          "data-test": l.dataTest,
          onFocus: W,
          onInput: J[2] || (J[2] = (re) => s.value = 0),
          onKeydown: F,
          onBlur: $
        }, null, 42, as), [
          [e.vModelText, d.value]
        ]),
        l.clearable && Y.value.length && !l.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": T.$t("清除"),
          "data-test": l.dataTest ? `${l.dataTest}-clear` : void 0,
          onMousedown: J[3] || (J[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: K
        }, [...J[6] || (J[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, os)) : (e.openBlock(), e.createElementBlock("i", ss)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          a.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: S,
            ref_key: "popEl",
            ref: c,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": l.multiple || void 0,
            style: e.normalizeStyle(k.value),
            "data-test": l.dataTest ? `${l.dataTest}-list` : void 0,
            onMousedown: J[4] || (J[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(z.value, (re) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: re.key
                },
                [
                  e.createElementVNode(
                    "div",
                    is,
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
                      "aria-selected": G(me.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: H.value[s.value]?.value === me.value, sel: G(me.value) }]),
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
                        ds,
                        e.toDisplayString(me.label),
                        1
                        /* TEXT */
                      ),
                      me.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        ms,
                        e.toDisplayString(me.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      me.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        us,
                        e.toDisplayString(me.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      G(me.value) ? (e.openBlock(), e.createElementBlock("i", ps)) : e.createCommentVNode("v-if", !0)
                    ], 42, cs))),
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
              vs,
              e.toDisplayString(g.value ? T.$t("正在加载人员…") : d.value.trim() ? T.$t("没有找到「{q}」", { q: d.value.trim() }) : T.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, rs)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), ut = /* @__PURE__ */ ue(ks, [["__scopeId", "data-v-93b193b5"]]), gs = { class: "mm-sa__head" }, ys = { key: 0 }, fs = { class: "ss-muted" }, $s = ["aria-expanded"], Ns = {
  key: 0,
  class: "ss-note"
}, Vs = ["data-test"], Es = { class: "mm-sa__who" }, bs = { class: "mm-sa__label" }, hs = ["data-test"], _s = { class: "mm-sa__sample" }, Bs = ["data-test"], Ss = ["src"], ws = { class: "mm-sa__ops" }, Ds = ["disabled", "data-test", "onClick"], Cs = ["disabled", "title", "data-test", "onClick"], Ts = ["data-test"], Is = ["data-test"], Ms = {
  key: 2,
  class: "ss-chip ok"
}, zs = {
  key: 3,
  class: "ss-chip warn"
}, As = ["data-test", "onClick"], js = ["aria-label"], Ls = ["aria-checked", "data-test", "onClick"], Fs = ["disabled", "data-test", "onClick"], Ps = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], Us = ["disabled", "data-test", "onClick"], Os = { class: "ss-muted mm-sa__hint" }, Rs = ["disabled", "data-test", "onClick"], qs = {
  key: 3,
  class: "ss-chip warn"
}, Hs = {
  key: 0,
  class: "ss-note ok",
  "data-test": "mm-speaker-export-result"
}, Ks = {
  key: 0,
  class: "ss-muted"
}, Ws = {
  key: 1,
  class: "ss-note danger"
}, Gs = { class: "ss-muted" }, Ys = /* @__PURE__ */ e.defineComponent({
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
    ], c = e.reactive({}), a = e.reactive({}), d = e.reactive({}), s = e.reactive({}), V = e.reactive({}), g = e.reactive({}), k = e.ref(""), b = e.ref(""), S = e.ref(null), p = $e.useNotificationStore(), v = e.ref(""), y = e.ref("");
    let L = !1;
    const j = e.computed(() => n.detail.meeting), w = e.computed(() => j.value.status !== "pending_assign"), C = e.ref(!w.value || !!n.inDialog), M = e.computed(() => n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(j.value.status)), R = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        R.value = await Je();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      L = !0, Q();
    }), e.watch(() => j.value.id, () => {
      Q();
      for (const A of [c, a, d, g, s, V]) Object.keys(A).forEach((ae) => {
        delete A[ae];
      });
      v.value = "", y.value = "";
    });
    function _(A) {
      return j.value.segments.filter((ae) => ae.speakerLabel === A).map((ae) => ae.id).join(",");
    }
    e.watch(() => j.value.speakers.map((A) => `${A.label}:${_(A.label)}`).join("|"), () => {
      for (const A of Object.keys(c)) a[A] !== _(A) && (delete c[A], delete a[A]);
    });
    const f = e.computed(() => j.value.files.some((A) => (A.kind === "audio" || A.kind === "video") && !!A.path)), E = e.computed(() => n.detail.names[j.value.hostId]?.name || ""), N = (A) => n.detail.names[A]?.name || A;
    function z(A) {
      return !!A.personId || A.kind === "external" || A.kind === "ignored";
    }
    function H(A) {
      return s[A] || "person";
    }
    const Y = e.computed(() => {
      const A = j.value.speakers.map((ae) => {
        const $ = j.value.segments.filter((ce) => ce.speakerLabel === ae.label).sort((ce, X) => ce.start - X.start), ee = $.filter((ce) => ce.text.trim()).slice(0, 2).map((ce) => ce.text.length > 60 ? `${ce.text.slice(0, 60)}…` : ce.text), K = $.reduce((ce, X) => ce + Math.max(0, X.end - X.start), 0);
        return { ...ae, count: $.length, seconds: K, samples: ee };
      });
      return [...A.filter((ae) => !z(ae)), ...A.filter((ae) => z(ae))];
    }), G = e.computed(() => Y.value.filter((A) => !z(A)));
    function I(A, ae) {
      return j.value.speakers.find(($) => $.personId === A && $.label !== ae)?.label || "";
    }
    function h(A) {
      v.value = A.label, d[A.label] = A.personId || "", s[A.label] = A.kind === "external" ? "external" : A.kind === "ignored" ? "ignored" : "person", V[A.label] = A.externalName || "";
    }
    e.watch(() => j.value.speakers.map((A) => A.label).join("|"), () => {
      for (const A of j.value.speakers) V[A.label] === void 0 && !/^S\d+$/.test(A.label) && (V[A.label] = A.externalName || A.label);
    }, { immediate: !0 });
    function Q(A) {
      u.value?.querySelectorAll("audio").forEach((ae) => {
        ae !== A && ae.pause();
      });
    }
    async function oe(A) {
      if (g[A]) return;
      Q();
      const ae = j.value.id;
      if (c[A] && a[A] !== _(A) && (delete c[A], delete a[A]), c[A]) {
        const $ = c[A];
        c[A] = "", setTimeout(() => {
          !L && j.value.id === ae && (c[A] = $);
        }, 0);
        return;
      }
      g[A] = !0, y.value = "";
      try {
        const $ = await ne("meeting.speaker.clip", { id: ae, label: A });
        if (L || j.value.id !== ae) return;
        if (!$?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        Q(), c[A] = $.dataUrl, a[A] = _(A);
      } catch ($) {
        !L && j.value.id === ae && (y.value = se.errorMessage($));
      } finally {
        delete g[A];
      }
    }
    async function O(A) {
      if (!f.value || b.value) return;
      const ae = j.value.segments.filter(($) => $.speakerLabel === A).sort(($, ee) => $.start - ee.start).map(($) => $.id);
      if (ae.length) {
        b.value = A, y.value = "";
        try {
          const $ = await ne("meeting.exportClips", { id: j.value.id, segmentIds: ae, withText: !1 });
          if (!$) return;
          S.value = $, p.success(t.t("已导出：{name}", { name: $.name }));
        } catch ($) {
          y.value = se.errorMessage($);
        } finally {
          b.value = "";
        }
      }
    }
    async function q(A, ae) {
      const $ = (V[A] || "").trim();
      if (!(ae === "external" && !$)) {
        k.value = A, y.value = "";
        try {
          await ne("meeting.speaker.mark", { id: j.value.id, label: A, kind: ae, ...ae === "external" ? { name: $ } : {} }), v.value = "", i("changed");
        } catch (ee) {
          y.value = se.errorMessage(ee);
        } finally {
          k.value = "";
        }
      }
    }
    async function W(A) {
      const ae = d[A];
      if (ae) {
        k.value = A, y.value = "";
        try {
          await ne("meeting.speaker.assign", { id: j.value.id, label: A, personId: ae }), v.value = "", i("changed");
        } catch ($) {
          y.value = se.errorMessage($);
        } finally {
          k.value = "";
        }
      }
    }
    return (A, ae) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: u,
        class: e.normalizeClass(["mm-sa", { quiet: w.value, flat: l.inDialog }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", gs, [
          l.inDialog ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "h4",
            ys,
            e.toDisplayString(w.value ? A.$t("更正发言人") : A.$t("指认发言人")),
            1
            /* TEXT */
          )),
          e.createElementVNode(
            "span",
            fs,
            e.toDisplayString(w.value ? A.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : G.value.length ? A.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: G.value.length }) : A.$t("发言人都已认出")),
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
            onClick: ae[0] || (ae[0] = ($) => C.value = !C.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(C.value ? A.$t("收起") : A.$t("展开")),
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
          ], 8, $s)) : e.createCommentVNode("v-if", !0)
        ]),
        !l.detail.my.isHost && !w.value ? (e.openBlock(), e.createElementBlock("p", Ns, [
          ae[4] || (ae[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(A.$t("等待主持人 {name} 指认发言人", { name: E.value })),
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
              e.renderList(Y.value, ($) => (e.openBlock(), e.createElementBlock("article", {
                key: $.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !z($), ignored: $.kind === "ignored" }]),
                "data-test": `mm-speaker-${$.label}`
              }, [
                e.createElementVNode("div", Es, [
                  e.createElementVNode(
                    "span",
                    bs,
                    e.toDisplayString($.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(A.$t("{n} 段 · 约 {t}", { n: $.count, t: e.unref(Ae)($.seconds) })),
                    1
                    /* TEXT */
                  ),
                  $.uncertain ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sa__unsure-chip",
                    "data-test": `mm-speaker-uncertain-${$.label}`
                  }, e.toDisplayString(A.$t("零散短句")), 9, hs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", _s, [
                  $.uncertain && !z($) ? (e.openBlock(), e.createElementBlock("p", {
                    key: 0,
                    class: "ss-note warn mm-sa__unsure",
                    "data-test": `mm-speaker-uncertain-hint-${$.label}`
                  }, [
                    ae[5] || (ae[5] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(A.$t("这些是声音太短、和本场谁都不像的零散短句，系统分不清是谁，可能来自不同的人。请逐段试听，在下面的纪要里逐段改发言人；都是杂音就整组标「无效」。")),
                      1
                      /* TEXT */
                    )
                  ], 8, Bs)) : e.createCommentVNode("v-if", !0),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList($.samples, (ee, K) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: K },
                      e.toDisplayString(ee),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c[$.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 1,
                    src: c[$.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: ae[1] || (ae[1] = (ee) => Q(ee.target))
                  }, null, 40, Ss)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", ws, [
                  e.createCommentVNode(" 文字记录导入的会议没有录音，不给「试听」（B-105） "),
                  f.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!g[$.label],
                    "data-test": `mm-speaker-clip-${$.label}`,
                    onClick: (ee) => oe($.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(g[$.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(A.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ds)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !f.value || !!b.value || !$.count,
                    title: f.value ? A.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: $.count }) : A.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${$.label}`,
                    onClick: (ee) => O($.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(b.value === $.label ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(A.$t("导出")),
                      1
                      /* TEXT */
                    )
                  ], 8, Cs),
                  z($) && v.value !== $.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      $.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${$.label}`
                      }, e.toDisplayString(A.$t("外部人员 · {name}", { name: $.externalName || $.label })), 9, Ts)) : $.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${$.label}`
                      }, e.toDisplayString(A.$t("无效 / 杂音")), 9, Is)) : (e.openBlock(), e.createElementBlock("span", Ms, [
                        e.createTextVNode(
                          e.toDisplayString(N($.personId)),
                          1
                          /* TEXT */
                        ),
                        $.matchedBy === "voiceprint" && $.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(A.$t("声纹 {p}", { p: $.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : $.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(A.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])),
                      $.personId && l.detail.names[$.personId]?.left ? (e.openBlock(), e.createElementBlock(
                        "span",
                        zs,
                        e.toDisplayString(A.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      l.detail.my.isHost && M.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${$.label}`,
                        onClick: (ee) => h($)
                      }, e.toDisplayString(A.$t("更正")), 9, As)) : e.createCommentVNode("v-if", !0)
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
                        "aria-label": A.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(o, (ee) => e.createElementVNode("button", {
                            key: ee.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": H($.label) === ee.key,
                            class: e.normalizeClass({ on: H($.label) === ee.key }),
                            "data-test": `mm-speaker-mode-${ee.key}-${$.label}`,
                            onClick: (K) => s[$.label] = ee.key
                          }, e.toDisplayString(ee.title), 11, Ls)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, js),
                      H($.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(ut, {
                            "model-value": d[$.label] || "",
                            "onUpdate:modelValue": (ee) => d[$.label] = ee,
                            class: "mm-sa__select",
                            people: R.value,
                            pinned: j.value.attendeeIds,
                            "pinned-label": A.$t("本场参会人"),
                            names: l.detail.names,
                            hint: (ee) => I(ee, $.label) ? A.$t("（已指认给 {l}）", { l: I(ee, $.label) }) : "",
                            "aria-label": A.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${$.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !d[$.label] || k.value === $.label,
                            "data-test": `mm-speaker-save-${$.label}`,
                            onClick: (ee) => W($.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(k.value === $.label ? "ri-loader-4-line spin" : "ri-check-line")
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
                          ], 8, Fs)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : H($.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (ee) => V[$.label] = ee,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: A.$t("称呼，例如「客户 王总」"),
                            "aria-label": A.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${$.label}`,
                            onKeydown: e.withKeys((ee) => q($.label, "external"), ["enter"])
                          }, null, 40, Ps), [
                            [e.vModelText, V[$.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(V[$.label] || "").trim() || k.value === $.label,
                            "data-test": `mm-speaker-ext-save-${$.label}`,
                            onClick: (ee) => q($.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(k.value === $.label ? "ri-loader-4-line spin" : "ri-check-line")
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
                          ], 8, Us)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            Os,
                            e.toDisplayString(A.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: k.value === $.label,
                            "data-test": `mm-speaker-ign-save-${$.label}`,
                            onClick: (ee) => q($.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(k.value === $.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(A.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, Rs)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      v.value === $.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: ae[2] || (ae[2] = (ee) => v.value = "")
                        },
                        e.toDisplayString(A.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    qs,
                    e.toDisplayString(A.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Vs))),
              128
              /* KEYED_FRAGMENT */
            )),
            S.value ? (e.openBlock(), e.createElementBlock("p", Hs, [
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
                e.toDisplayString(A.$t("已导出 {name}（{n} 段，时长 {t}）", { name: S.value.name, n: S.value.segments, t: e.unref(Ae)(S.value.durationSec) })),
                1
                /* TEXT */
              ),
              S.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Ks,
                e.toDisplayString(S.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            y.value ? (e.openBlock(), e.createElementBlock("p", Ws, [
              ae[7] || (ae[7] = e.createElementVNode(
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
            e.createElementVNode(
              "small",
              Gs,
              e.toDisplayString(w.value ? A.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : A.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}), Js = /* @__PURE__ */ ue(Ys, [["__scopeId", "data-v-28fb995c"]]), Qs = ["aria-label"], Xs = { class: "mm-sad" }, Zs = { class: "mm-sad__head" }, xs = { class: "mm-sad__title" }, er = ["title"], tr = ["title", "aria-label"], lr = { class: "mm-sad__body" }, nr = /* @__PURE__ */ e.defineComponent({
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
        e.createElementVNode("section", Xs, [
          e.createElementVNode("header", Zs, [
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
            e.createElementVNode("div", xs, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(o.value),
                1
                /* TEXT */
              ),
              e.createElementVNode("small", {
                title: l.detail.meeting.title
              }, e.toDisplayString(l.detail.meeting.title), 9, er)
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
            ])], 8, tr)
          ]),
          e.createElementVNode("div", lr, [
            (e.openBlock(), e.createBlock(Js, {
              key: u.value ? "correct" : "assign",
              detail: l.detail,
              "in-dialog": "",
              onChanged: d[1] || (d[1] = (s) => i("changed"))
            }, null, 8, ["detail"]))
          ])
        ])
      ], 8, Qs)
    ]));
  }
}), ar = /* @__PURE__ */ ue(nr, [["__scopeId", "data-v-a9932f8e"]]), or = ["disabled"], sr = ["disabled"], rr = {
  key: 0,
  class: "ss-note warn mm-stale",
  "data-test": "mm-minutes-stale"
}, ir = ["disabled"], cr = { class: "mm-side__cols" }, dr = { class: "mm-side__col" }, mr = {
  key: 0,
  class: "ss-muted"
}, ur = {
  key: 1,
  class: "mm-decisions"
}, pr = {
  key: 0,
  class: "mm-side__col",
  "data-test": "mm-summary"
}, vr = { class: "mm-summary" }, kr = {
  key: 0,
  class: "ss-muted"
}, gr = {
  key: 1,
  class: "ss-muted"
}, yr = {
  key: 2,
  class: "ss-muted"
}, fr = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, $r = { class: "mm-mde__no" }, Nr = ["onUpdate:modelValue", "aria-label", "data-test"], Vr = ["aria-label", "onClick"], Er = ["onUpdate:modelValue", "aria-label", "data-test"], br = { class: "ss-actions" }, hr = ["disabled"], _r = ["disabled"], Br = {
  key: 3,
  class: "ss-note"
}, Sr = {
  key: 4,
  class: "ss-note danger"
}, wr = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {},
    wide: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.computed(() => n.detail.meeting), o = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(u.value.status)), c = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(u.value.status)), a = e.computed(() => n.detail.my.isHost && !o.value && n.detail.projectStatus === "active"), d = e.ref(!1), s = e.ref(""), V = e.ref(""), g = e.ref("");
    let k = 0;
    const b = e.reactive({ decisions: [], summary: ["", "", ""] });
    function S() {
      b.decisions = u.value.decisions.map((L) => ({ key: ++k, id: L.id, text: L.text })), b.summary = [0, 1, 2].map((L) => u.value.summaryLines[L] || ""), V.value = "", g.value = "", d.value = !0;
    }
    function p() {
      b.decisions.push({ key: ++k, text: "" });
    }
    async function v() {
      s.value = "save", V.value = "";
      try {
        await ne("meeting.minutes.save", {
          id: u.value.id,
          decisions: b.decisions.map((L) => ({ ...L.id ? { id: L.id } : {}, text: L.text })),
          summaryLines: b.summary.map((L) => L.trim()).filter(Boolean)
        }), d.value = !1, i("changed");
      } catch (L) {
        V.value = se.errorMessage(L);
      } finally {
        s.value = "";
      }
    }
    async function y() {
      if (await Oe(t.t("按现在的发言人和文字重新整理议题、决议和摘要？会覆盖现在的内容（包括你手改过的）。"))) {
        s.value = "ai", V.value = "", g.value = "";
        try {
          const L = await ne("meeting.minutes.reorganize", { id: u.value.id });
          g.value = L?.note || t.t("已重新整理"), i("changed");
        } catch (L) {
          V.value = se.errorMessage(L);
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
              ], 8, or),
              c.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-link",
                disabled: !!s.value || !u.value.segments.length,
                "data-test": "mm-minutes-reorganize",
                onClick: y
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
              ], 8, sr)) : e.createCommentVNode("v-if", !0)
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        c.value && u.value.minutesStale && !d.value ? (e.openBlock(), e.createElementBlock("p", rr, [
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
            onClick: y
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
          ], 8, ir)
        ])) : e.createCommentVNode("v-if", !0),
        d.value ? (e.openBlock(), e.createElementBlock("div", fr, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.decisions, (w, C) => (e.openBlock(), e.createElementBlock("div", {
              key: w.key,
              class: "mm-mde__row"
            }, [
              e.createElementVNode(
                "span",
                $r,
                e.toDisplayString(C + 1),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": (M) => w.text = M,
                rows: "2",
                "aria-label": L.$t("决议 {n}", { n: C + 1 }),
                "data-test": `mm-decision-input-${C}`
              }, null, 8, Nr), [
                [e.vModelText, w.text]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-mde__del",
                "aria-label": L.$t("删除这条决议"),
                onClick: (M) => b.decisions.splice(C, 1)
              }, [...j[4] || (j[4] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Vr)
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
            e.renderList(b.summary, (w, C) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
              key: C,
              "onUpdate:modelValue": (M) => b.summary[C] = M,
              type: "text",
              maxlength: "200",
              "aria-label": L.$t("摘要第 {n} 行", { n: C + 1 }),
              "data-test": `mm-summary-input-${C}`
            }, null, 8, Er)), [
              [e.vModelText, b.summary[C]]
            ])),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("div", br, [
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
            ], 8, hr),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!s.value,
              onClick: j[0] || (j[0] = (w) => d.value = !1)
            }, e.toDisplayString(L.$t("取消")), 9, _r)
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" 纪要内容页签里铺满宽度：决议在左、摘要在右（窄了上下排） "),
            e.createElementVNode("div", cr, [
              e.createElementVNode("div", dr, [
                u.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", ur, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u.value.decisions, (w, C) => (e.openBlock(), e.createElementBlock("li", {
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
                  mr,
                  e.toDisplayString(o.value ? L.$t("处理完成后在这里列出会上形成的决议") : L.$t("没有识别到决议事项")),
                  1
                  /* TEXT */
                ))
              ]),
              u.value.summaryLines.length && (!o.value || c.value) ? (e.openBlock(), e.createElementBlock("div", pr, [
                e.createElementVNode(
                  "h6",
                  null,
                  e.toDisplayString(o.value ? L.$t("纪要摘要（草稿）") : L.$t("纪要摘要")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", vr, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u.value.summaryLines, (w, C) => (e.openBlock(), e.createElementBlock(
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
              kr,
              e.toDisplayString(L.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
              1
              /* TEXT */
            )) : o.value ? (e.openBlock(), e.createElementBlock(
              "small",
              gr,
              e.toDisplayString(L.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
              1
              /* TEXT */
            )) : a.value ? (e.openBlock(), e.createElementBlock(
              "small",
              yr,
              e.toDisplayString(L.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        g.value ? (e.openBlock(), e.createElementBlock("p", Br, [
          j[6] || (j[6] = e.createElementVNode(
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
        V.value ? (e.openBlock(), e.createElementBlock("p", Sr, [
          j[7] || (j[7] = e.createElementVNode(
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
      2
      /* CLASS */
    ));
  }
}), Dr = /* @__PURE__ */ ue(wr, [["__scopeId", "data-v-12291787"]]), Cr = ["data-test"], Tr = ["placeholder", "aria-label", "data-test"], Ir = ["disabled", "data-test"], Mr = {
  key: 1,
  class: "ss-note danger"
}, zr = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.computed(() => n.detail.meeting), o = e.computed(() => u.value.segments.find((v) => v.id === n.segmentId)?.speakerLabel || ""), c = e.ref(`label:${o.value}`), a = e.ref(""), d = e.ref(!1), s = e.ref(""), V = e.ref({ depts: [], people: [] }), g = e.computed(() => {
      const v = u.value.speakers.map((y) => ({
        value: `label:${y.label}`,
        label: y.kind === "external" ? t.t("{name}（外部人员）", { name: y.externalName || y.label }) : y.kind === "ignored" ? t.t("无效 / 杂音") : y.personId ? t.t("{p0}（{p1}）", { p0: dt(n.detail, y.label), p1: y.label }) : y.label,
        sub: y.personId && n.detail.names[y.personId]?.deptName || ""
      }));
      return v.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), u.value.speakers.some((y) => y.kind === "ignored") || v.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), v;
    }), k = e.computed(() => u.value.speakers.filter((v) => !v.kind).map((v) => v.personId).filter(Boolean)), b = e.computed({
      get: () => c.value.startsWith("person:") ? c.value.slice(7) : c.value,
      set: (v) => {
        c.value = v ? /^(label|external|ignored):/.test(v) ? v : `person:${v}` : "";
      }
    }), S = e.computed(() => !c.value || c.value === `label:${o.value}` ? !1 : c.value === "external:" ? !!a.value.trim() : !0);
    async function p() {
      if (!S.value || d.value) return;
      const v = c.value.indexOf(":"), [y, L] = [c.value.slice(0, v), c.value.slice(v + 1)], j = y === "label" ? { label: L } : y === "external" ? { external: a.value.trim() } : y === "ignored" ? { ignored: !0 } : { personId: L };
      d.value = !0, s.value = "";
      try {
        await ne("meeting.segment.speaker", { id: u.value.id, segmentId: n.segmentId, ...j }), i("done", !0);
      } catch (w) {
        s.value = se.errorMessage(w);
      } finally {
        d.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        V.value = await Je();
      } catch (v) {
        s.value = se.errorMessage(v);
      }
    }), (v, y) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${l.segmentId}`
    }, [
      e.createVNode(ut, {
        modelValue: b.value,
        "onUpdate:modelValue": y[0] || (y[0] = (L) => b.value = L),
        class: "mm-ssp__select",
        people: V.value,
        extras: g.value,
        "extras-label": v.$t("本场发言人 / 非员工"),
        exclude: k.value,
        "aria-label": v.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${l.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      c.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": y[1] || (y[1] = (L) => a.value = L),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: v.$t("称呼，例如「客户 王总」"),
        "aria-label": v.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${l.segmentId}`,
        onKeydown: e.withKeys(p, ["enter"])
      }, null, 40, Tr)), [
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
      ], 8, Ir),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: y[2] || (y[2] = (L) => i("done", !1))
        },
        e.toDisplayString(v.$t("取消")),
        1
        /* TEXT */
      ),
      s.value ? (e.openBlock(), e.createElementBlock("p", Mr, [
        y[3] || (y[3] = e.createElementVNode(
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
    ], 8, Cr));
  }
}), xt = /* @__PURE__ */ ue(zr, [["__scopeId", "data-v-3f6fe157"]]);
function Ke(l) {
  return !!l.objection && l.objection.stage !== "resolved";
}
function _t(l) {
  if (Ke(l)) {
    const r = l.objection.stage;
    if (r === "review") return t.t("待复核");
    if (r === "dept_reply") return t.t("待部门回应");
    if (r === "arbitration") return t.t("待裁决");
  }
  return at[l.status] ?? l.status;
}
function Ar(l) {
  return Ke(l) ? ml(l.objection) : at[l.status] ?? l.status;
}
function gl(l) {
  if (Ke(l)) return "bad";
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
function jr(l) {
  return l.status === "done" || l.status === "cancelled" ? "done" : l.status === "to_accept" || Ke(l) ? "action" : "doing";
}
function Lr(l) {
  const r = (n) => n.status === "done" || n.status === "cancelled" ? 1 : 0;
  return [...l].sort((n, i) => r(n) - r(i) || +!!i.overdue - +!!n.overdue || String(n.due || "9999").localeCompare(String(i.due || "9999")) || String(n.title).localeCompare(String(i.title)));
}
function Fr(l) {
  return ["action", "doing", "done"].flatMap((n) => Lr(l.filter((i) => jr(i) === n)));
}
const el = (l) => String(l || "").toLowerCase().replace(/\s+/g, "");
function yl(l, r) {
  const n = el(l), i = el(r);
  if (!i || n.includes(i)) return !0;
  const u = String(r).toLowerCase().split(/\s+/).filter(Boolean);
  if (u.length > 1 && u.every((c) => n.includes(c))) return !0;
  let o = 0;
  for (const c of n) if (c === i[o] && ++o === i.length) return !0;
  return !1;
}
function fl(l) {
  return l.ownerIds?.length ? l.ownerIds : l.ownerId ? [l.ownerId] : [];
}
function tl(l, r = Date.now()) {
  const n = new Date(r), i = (u) => Vl(new Date(n.getFullYear(), n.getMonth(), n.getDate() + u).getTime());
  return l >= 0 ? { dueFrom: i(-(l - 1)), dueTo: i(0) } : { dueFrom: i(0), dueTo: i(-l - 1) };
}
function $l(l) {
  return Ke(l) ? `objection_${l.objection.stage}` : l.status;
}
const ll = ["to_accept", "objection_review", "objection_dept_reply", "objection_arbitration", "not_started", "in_progress", "done", "cancelled"];
function Bt(l, r, n = []) {
  const i = (u) => !n.includes(u);
  return l.filter((u) => {
    if (i("project") && r.projectId && u.projectId !== r.projectId || i("meeting") && r.meetingId && u.meetingId !== r.meetingId || i("name") && r.name.trim() && !yl(u.title, r.name) || i("assignee") && r.assigneeId && u.assigneeId !== r.assigneeId || i("owner") && r.ownerId && !fl(u).includes(r.ownerId) || i("status") && r.status && $l(u) !== r.status) return !1;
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
function Pr(l, r) {
  const n = Bt(l, { ...r, meetingId: "" }, ["name", "assignee", "owner", "due", "status"]), i = Bt(l, r, ["name", "assignee", "owner", "due", "status"]), u = (o) => {
    const c = ll.indexOf(o);
    return c < 0 ? ll.length : c;
  };
  return {
    statuses: vt(i, (o) => [{ id: $l(o), label: _t(o) }]).sort((o, c) => u(o.id) - u(c.id)),
    meetings: vt(n, (o) => [{ id: o.meetingId, label: o.meetingTitle }]),
    assignees: vt(i, (o) => [{ id: o.assigneeId, label: o.deptName ? `${o.assigneeName} · ${o.deptName}` : o.assigneeName }]),
    owners: vt(i, (o) => {
      if (o.owners?.length) return o.owners.map((a) => ({ id: a.id, label: a.name }));
      const c = fl(o);
      return c.map((a) => ({ id: a, label: c.length === 1 ? o.ownerName : a }));
    })
  };
}
function qe(l) {
  const r = Number(l);
  return Number.isFinite(r) ? Math.max(0, Math.min(100, Math.round(r))) : 0;
}
function Nl(l, r) {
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
function Ye(l) {
  if (!l) return "";
  const r = new Date(l);
  return `${Me(r.getMonth() + 1)}-${Me(r.getDate())}`;
}
function Vl(l = Date.now()) {
  const r = new Date(l);
  return `${r.getFullYear()}-${Me(r.getMonth() + 1)}-${Me(r.getDate())}`;
}
function Lt(l, r, n = "") {
  if (!r) return n;
  const i = l?.[r];
  return i ? typeof i == "string" ? i : i.name || n || r : n || r;
}
const Ur = /* @__PURE__ */ new Set([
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
function Or(l) {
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
function Rr(l) {
  return (l ?? []).filter((r) => Ur.has(r.action)).sort((r, n) => n.at - r.at);
}
function qr(l) {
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
function Hr(l, r) {
  const n = {}, i = l.title.trim(), u = l.standard.trim(), o = l.due.trim();
  return i && i !== r.title && (n.title = i), u && u !== r.standard && (n.standard = u), o && o !== r.due && (n.due = o), Object.keys(n).length ? n : void 0;
}
function Kr(l) {
  return { title: l.title, standard: l.standard, due: l.objection?.suggestedDue || l.due };
}
function Wr(l, r) {
  return r?.review || r?.reply || r?.escalate || r?.arbitrate || Ke(l) ? "objection" : "detail";
}
function Gr(l, r, n, i = {}) {
  return r ? i.arbitrate ? t.t("项目负责人") : i.review ? t.t("任务负责人") : i.accept || i.object || i.progress || i.complete || i.change || i.reply || i.escalate || l.assigneeId === r ? t.t("部门负责人") : (l.ownerIds?.length ? l.ownerIds : [l.ownerId]).includes(r) ? t.t("任务负责人") : n && n === r ? t.t("项目负责人") : t.t("项目成员") : "";
}
function Yr(l, r) {
  return !l || !r ? "" : l.ownerId === r ? t.t("项目负责人") : l.memberIds.includes(r) ? t.t("项目成员") : "";
}
const El = ["active", "closing", "archived"];
function Jr(l) {
  const r = El.indexOf(l);
  return r < 0 ? 0 : r;
}
function Qr(l) {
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
function Xr(l) {
  const r = l ?? [], n = new Set(r.filter((i) => i.kind === "objection").map((i) => i.id));
  return r.filter((i) => !(i.kind === "task" && n.has(i.id)));
}
function Zr(l) {
  return l ? l.kind === "project" ? { projectId: l.id, tab: "gantt" } : l.kind === "project_summary" ? { projectId: l.id, tab: "summary" } : l.kind === "report" ? l.anchor ? { projectId: l.id, reportId: l.anchor, tab: "reports" } : { projectId: l.id, reportId: l.id, tab: "reports" } : null : null;
}
function bl(l, r, n) {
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
function hl(l, r) {
  if (!r.length) return "none";
  const n = r.filter((i) => l.has(i)).length;
  return n === 0 ? "none" : n === r.length ? "all" : "some";
}
function xr(l, r) {
  const n = new Set(l);
  if (hl(l, r) === "all") for (const i of r) n.delete(i);
  else for (const i of r) n.add(i);
  return n;
}
function nl(l, r, n = {}) {
  const i = l.filter((o) => !o.left);
  if (r.size) {
    const o = i.filter((c) => r.has(c.person.id));
    return { mode: "picked", rows: o, collected: o.filter((c) => c.status === "collected").length };
  }
  const u = i.filter((o) => o.status === "missing");
  return !u.length && n.fallbackAll ? { mode: "all", rows: i, collected: i.length } : { mode: "missing", rows: u, collected: 0 };
}
function ei(l, r) {
  const n = [];
  for (const i of l) {
    const u = r(i.speakerLabel), o = n.find((c) => c.name === u);
    o ? o.count += 1 : n.push({ name: u, count: 1 });
  }
  return n;
}
function ti(l, r, n) {
  return n ? l.filter((i) => r(i.speakerLabel) === n) : l;
}
function li(l) {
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
function ni(l) {
  if (!l) return "";
  const r = window.electronAPI?.getPathForFile;
  try {
    return (r ? r(l) : l.path) || "";
  } catch {
    return "";
  }
}
function ai(l, r) {
  const n = $e.useNotificationStore(), i = t.t("这场会议是文字记录导入的，没有录音可以导出"), u = e.ref(!1), o = e.ref(/* @__PURE__ */ new Set()), c = e.ref(""), a = e.ref(!1), d = e.ref(""), s = e.ref(""), V = e.ref(null), g = e.computed(() => [...l().meeting.segments].sort((R, _) => R.start - _.start)), k = (R) => dt(l(), R), b = e.computed(() => ei(g.value, k)), S = e.computed(() => g.value.filter((R) => o.value.has(R.id))), p = e.computed(() => li(S.value));
  e.watch(() => l().meeting.segments.map((R) => R.id).join(","), () => {
    const R = new Set(l().meeting.segments.map((f) => f.id)), _ = new Set([...o.value].filter((f) => R.has(f)));
    _.size !== o.value.size && (o.value = _);
  }), e.watch(() => l().meeting.id, () => {
    o.value = /* @__PURE__ */ new Set(), c.value = "", u.value = !1, V.value = null, s.value = "";
  });
  function v() {
    u.value = !u.value, u.value || (c.value = "");
  }
  function y(R) {
    const _ = new Set(o.value);
    _.has(R) ? _.delete(R) : _.add(R), o.value = _;
  }
  function L(R) {
    const _ = new Set(o.value);
    for (const f of R) _.add(f);
    o.value = _;
  }
  function j() {
    o.value = /* @__PURE__ */ new Set();
  }
  async function w(R, _) {
    if (!(!r() || d.value || !R.length)) {
      d.value = _, s.value = "";
      try {
        const f = await ne("meeting.exportClips", { id: l().meeting.id, segmentIds: R, withText: a.value });
        if (!f) return;
        V.value = f, n.success(t.t("已导出：{name}", { name: f.name }));
      } catch (f) {
        s.value = se.errorMessage(f), n.error(s.value);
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
    result: V,
    transcript: g,
    nameOf: k,
    speakers: b,
    selectedList: S,
    selectedSec: p,
    togglePicking: v,
    togglePick: y,
    selectAll: L,
    clearSelection: j,
    exportOne: (R) => w([R], R),
    exportSelected: () => w(S.value.map((R) => R.id), "many")
  };
}
const oi = ["data-view"], si = { class: "mm-min__bar" }, ri = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, ii = ["aria-selected"], ci = ["aria-selected"], di = { class: "ss-muted" }, mi = ["title"], ui = ["disabled"], pi = ["disabled", "title"], vi = ["disabled"], ki = {
  key: 0,
  class: "mm-min__note",
  "data-test": "mm-clip-no-audio"
}, gi = {
  key: 1,
  class: "mm-min__clipbar",
  "data-test": "mm-clip-bar"
}, yi = ["aria-label"], fi = { value: "" }, $i = ["value"], Ni = ["disabled"], Vi = {
  class: "mm-min__count",
  "data-test": "mm-clip-count"
}, Ei = ["disabled"], bi = {
  key: 0,
  class: "mm-min__why",
  "data-test": "mm-clip-note"
}, hi = {
  key: 3,
  class: "ss-note danger",
  "data-test": "mm-clip-error"
}, _i = {
  key: 1,
  class: "mm-min__empty"
}, Bi = ["data-test"], Si = ["aria-expanded", "onClick"], wi = {
  key: 0,
  class: "mm-topic__body"
}, Di = { class: "mm-seg__body" }, Ci = { class: "mm-seg__who" }, Ti = { class: "mm-seg__name" }, Ii = {
  key: 0,
  class: "mm-mini"
}, Mi = ["title", "data-test", "onClick"], zi = { key: 2 }, Ai = {
  key: 3,
  class: "mm-mini brand"
}, ji = ["title"], Li = ["title"], Fi = ["title", "data-test"], Pi = ["data-test"], Ui = { class: "ss-actions" }, Oi = ["disabled", "data-test", "onClick"], Ri = {
  key: 2,
  class: "mm-seg__text"
}, qi = {
  key: 3,
  class: "mm-seg__return"
}, Hi = ["placeholder", "data-test"], Ki = ["disabled", "data-test", "onClick"], Wi = {
  key: 0,
  class: "mm-seg__ops"
}, Gi = ["data-test", "onClick"], Yi = ["data-test", "onClick"], Ji = ["data-test", "onClick"], Qi = ["data-test", "onClick"], Xi = ["data-test", "onClick"], Zi = {
  class: "mm-min__empty",
  "data-test": "mm-speeches-empty"
}, xi = {
  key: 4,
  class: "mm-timeline"
}, ec = ["data-test"], tc = ["aria-expanded", "data-test", "onClick"], lc = ["data-test"], nc = ["data-test"], ac = { class: "mm-ctx__body" }, oc = { class: "mm-seg__who" }, sc = { class: "mm-seg__name" }, rc = ["title", "data-test", "onClick"], ic = { key: 1 }, cc = { class: "mm-ctx__text" }, dc = ["checked", "aria-label", "data-test", "onChange"], mc = { class: "mm-seg__body" }, uc = { class: "mm-seg__who" }, pc = { class: "mm-seg__name" }, vc = {
  key: 0,
  class: "mm-mini"
}, kc = ["title", "data-test", "onClick"], gc = { key: 2 }, yc = {
  key: 3,
  class: "mm-mini brand"
}, fc = ["title"], $c = ["title"], Nc = ["title", "data-test"], Vc = ["disabled", "title", "data-test", "onClick"], Ec = ["data-test"], bc = { class: "ss-actions" }, hc = ["disabled", "data-test", "onClick"], _c = {
  key: 2,
  class: "mm-seg__text"
}, Bc = ["data-test"], Sc = {
  key: 4,
  class: "mm-seg__return"
}, wc = ["placeholder", "data-test"], Dc = ["disabled", "data-test", "onClick"], Cc = {
  key: 1,
  class: "mm-seg__ops"
}, Tc = ["data-test", "onClick"], Ic = ["data-test", "onClick"], Mc = ["data-test", "onClick"], zc = ["data-test", "onClick"], Ac = ["data-test", "onClick"], jc = {
  key: 5,
  class: "ss-note danger"
}, Lc = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: { default: "" },
    anchorSeq: { default: 0 },
    view: { default: "topics" }
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = $e.useNotificationStore(), o = ze.useDialog(), c = e.ref("all"), a = e.ref(/* @__PURE__ */ new Set()), d = e.ref(/* @__PURE__ */ new Set()), s = e.ref(""), V = e.ref(""), g = e.ref(""), k = e.ref(""), b = e.ref(""), S = e.ref(!1), p = e.ref(!1), v = e.ref(""), y = e.computed(() => n.detail.meeting), L = e.computed(() => ve.value?.me?.person?.id), j = e.computed(() => new Map(y.value.segments.map((U) => [U.id, U]))), w = e.computed(() => sn(n.detail)), C = e.computed(() => [...y.value.segments].sort((U, te) => U.start - te.start)), M = e.computed(() => y.value.confirmations.find((U) => U.personId === L.value)), R = e.computed(() => y.value.segments.filter((U) => mt(n.detail, U.speakerLabel, L.value)).length), _ = e.computed(() => on(n.detail, L.value, 2)), f = e.computed(() => {
      const U = w.value.map((te, Z) => ({ ...te, origIndex: Z }));
      return c.value !== "mine" ? U : U.map((te) => {
        const Z = te.segmentIds.filter((le) => F(le));
        return { ...te, segmentIds: Z, speakers: Z.length ? [A(Z[0])] : [] };
      }).filter((te) => te.segmentIds.length > 0);
    }), E = e.computed(() => c.value === "mine" ? C.value.filter((U) => F(U.id)) : C.value), N = e.computed(() => O.picking && O.speakerFilter && c.value === "all" ? ti(E.value, (U) => dt(n.detail, U), O.speakerFilter) : E.value), z = e.computed(() => y.value.segments.filter((U) => U.originalText !== void 0 && U.originalText !== U.text).length), H = e.ref(!1), Y = e.computed(() => y.value.status === "pending_review" && n.detail.my.isHost && n.detail.projectStatus === "active"), G = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(y.value.status)), I = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], h = e.computed(() => I.includes(y.value.status)), Q = e.computed(() => h.value && n.detail.my.isHost && n.detail.projectStatus === "active"), oe = e.computed(() => y.value.files.some((U) => (U.kind === "audio" || U.kind === "video") && !!U.path)), O = e.reactive(ai(() => n.detail, () => oe.value)), q = e.computed(() => {
      if (c.value === "mine")
        return y.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: R.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: R.value });
      const U = (y.value.topics || []).length, te = n.view === "speeches" ? t.t("按时间顺序 · 共 {n} 段", { n: y.value.segments.length }) : U ? t.t("AI 整理 · {n} 个议题", { n: U }) : t.t("AI 整理");
      return Y.value ? `${te} · ${t.t("悬停段落可修改、退回或改发言人")}` : y.value.status === "pending_confirm" && n.detail.my.isHost ? `${te} · ${t.t("悬停段落可补全文字或改发言人")}` : y.value.status === "pending_confirm" && M.value ? `${te} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : G.value ? `${te} · ${t.t("发言人认错了：悬停段落可改发言人")}` : Q.value ? `${te} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : h.value ? `${te} · ${t.t("纪要已定稿")}` : te;
    });
    function W(U) {
      return j.value.get(U)?.speakerLabel || "";
    }
    function A(U) {
      return dt(n.detail, W(U));
    }
    function ae(U) {
      return nn(n.detail, W(U));
    }
    const $ = e.computed(() => n.detail.projectStatus === "active");
    function ee(U) {
      return $.value && y.value.status === "pending_confirm" && !!M.value && F(U);
    }
    function K(U) {
      const te = j.value.get(U)?.disputed;
      return !!te && te.by === L.value;
    }
    function ce(U) {
      return G.value && !!j.value.get(U)?.disputed;
    }
    function X(U) {
      return me(U) || ye(U) || G.value || ee(U) || ce(U);
    }
    function F(U) {
      return mt(n.detail, W(U), L.value);
    }
    function T(U) {
      return _.value.get(U) || [];
    }
    function J(U) {
      return d.value.has(U);
    }
    function re(U) {
      const te = new Set(d.value);
      te.has(U) ? te.delete(U) : te.add(U), d.value = te;
    }
    function me(U) {
      return Y.value || Q.value ? !0 : y.value.status !== "pending_confirm" || n.detail.projectStatus !== "active" ? !1 : n.detail.my.isHost || F(U);
    }
    function ye(U) {
      if (!Y.value) return !1;
      const te = nt(y.value, W(U));
      return !!te && y.value.confirmations.some((Z) => Z.personId === te);
    }
    function he(U) {
      return {
        class: ["mm-seg", {
          own: F(U),
          hoverable: X(U),
          hl: n.anchor === U,
          picking: n.view === "speeches" && O.picking,
          picked: n.view === "speeches" && O.picked.has(U),
          editing: s.value === U || g.value === U || b.value === U,
          ignored: ln(y.value, W(U)),
          disputed: !!j.value.get(U)?.disputed
        }],
        "data-seg": U,
        "data-test": `mm-seg-${U}`
      };
    }
    function Ne(U) {
      return a.value.has(U);
    }
    function Se(U) {
      const te = new Set(a.value);
      te.has(U) ? te.delete(U) : te.add(U), a.value = te;
    }
    const pe = e.ref(""), we = e.ref(""), De = /* @__PURE__ */ new Map();
    let Ve = null, Te = 0, m = !1;
    function B() {
      Te++, Ve?.pause(), pe.value = "", we.value = "";
    }
    function D(U) {
      return we.value === U ? "ri-loader-4-line spin" : pe.value === U ? "ri-pause-fill" : "ri-play-fill";
    }
    async function de(U) {
      if (pe.value === U && Ve) {
        B();
        return;
      }
      B();
      const te = Te;
      we.value = U, v.value = "";
      try {
        const Z = j.value.get(U), le = `${y.value.id}:${U}:${Z ? `${Z.start}:${Z.end}` : ""}`;
        let be = De.get(le);
        if (!be) {
          const zl = await ne("meeting.segment.audio", { id: y.value.id, segmentId: U });
          if (m || te !== Te) return;
          if (be = zl?.dataUrl || "", !be) throw new Error(t.t("这段没有可播放的原声"));
          De.size >= 30 && De.delete(De.keys().next().value), De.set(le, be);
        }
        if (m || te !== Te) return;
        if (Ve || (Ve = new Audio(), Ve.onended = () => {
          pe.value = "";
        }), Ve.src = be, await Ve.play(), m || te !== Te) {
          Ve.pause();
          return;
        }
        pe.value = U;
      } catch (Z) {
        !m && te === Te && (v.value = se.errorMessage(Z));
      } finally {
        !m && te === Te && (we.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      m = !0, B(), Ve = null;
    }), e.watch(
      [() => y.value.id, () => y.value.status, () => L.value || "", () => n.detail.my.isHost, () => M.value?.status || "", () => R.value > 0],
      ([U, te, Z], le) => {
        c.value = n.view === "speeches" && an(n.detail, L.value) ? "mine" : "all", !le || le[0] !== U || le[2] !== Z ? (d.value = /* @__PURE__ */ new Set(), s.value = "", g.value = "", b.value = "", le && le[0] !== U && B()) : le[1] !== te && (s.value = "", g.value = "", b.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => f.value.map((U) => U.id).join("|"), c], () => {
      if (c.value === "mine") {
        a.value = new Set(f.value.map((Z) => Z.id));
        return;
      }
      const U = f.value[0]?.id, te = new Set([...a.value].filter((Z) => f.value.some((le) => le.id === Z)));
      !te.size && U && te.add(U), a.value = te;
    }, { immediate: !0 }), e.watch([() => n.anchor, () => n.anchorSeq], async () => {
      const U = n.anchor;
      if (!U || !j.value.has(U)) return;
      c.value === "mine" && !F(U) && (c.value = "all");
      const te = f.value.find((be) => be.segmentIds.includes(U));
      te && !a.value.has(te.id) && (a.value = /* @__PURE__ */ new Set([...a.value, te.id])), await e.nextTick();
      const Z = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(U) : U.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${Z}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function ke() {
      if (!p.value) {
        p.value = !0, v.value = "";
        try {
          const U = await ne("meeting.exportAudio", { id: y.value.id });
          U && u.success(t.t("已导出：{name}", { name: U.name }));
        } catch (U) {
          v.value = se.errorMessage(U), u.error(se.errorMessage(U));
        } finally {
          p.value = !1;
        }
      }
    }
    function Ce(U) {
      s.value = "", g.value = "", b.value = U;
    }
    function P(U) {
      b.value = "", U && i("changed");
    }
    function x(U) {
      b.value = "", g.value = "", s.value = U, V.value = j.value.get(U)?.text || "";
    }
    function ie(U) {
      s.value = "", b.value = "", g.value = U, k.value = "";
    }
    async function ge(U) {
      const te = V.value.trim();
      if (!(!te || S.value)) {
        S.value = !0, v.value = "";
        try {
          await ne("meeting.segment.edit", { id: y.value.id, segmentId: U, text: te }), s.value = "", i("changed");
        } catch (Z) {
          v.value = se.errorMessage(Z);
        } finally {
          S.value = !1;
        }
      }
    }
    async function Ee(U) {
      if (S.value) return;
      const te = K(U);
      let Z = "";
      if (!te) {
        const le = await o.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (le === null) return;
        Z = le.trim();
      }
      S.value = !0, v.value = "";
      try {
        await ne("meeting.segment.dispute", { id: y.value.id, segmentId: U, ...te ? { withdraw: !0 } : { note: Z } }), u.success(te ? t.t("已撤回") : t.t("已退回主持人处理")), i("changed");
      } catch (le) {
        v.value = se.errorMessage(le);
      } finally {
        S.value = !1;
      }
    }
    async function We(U) {
      if (S.value) return;
      const te = nt(y.value, W(U)), Z = te && n.detail.names[te]?.name || "";
      if (await Oe(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: Z }))) {
        S.value = !0, v.value = "";
        try {
          await ne("meeting.segment.dispute.keep", { id: y.value.id, segmentId: U }), i("changed");
        } catch (le) {
          v.value = se.errorMessage(le);
        } finally {
          S.value = !1;
        }
      }
    }
    async function pt(U) {
      const te = nt(y.value, W(U));
      if (!te || S.value) return;
      const Z = n.detail.names[te]?.name || "";
      if (await Oe(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: Z }))) {
        S.value = !0, v.value = "";
        try {
          await ne("meeting.review.return", { id: y.value.id, personId: te, note: k.value.trim() }), g.value = "", i("changed");
        } catch (le) {
          v.value = se.errorMessage(le);
        } finally {
          S.value = !1;
        }
      }
    }
    return (U, te) => (e.openBlock(), e.createElementBlock("section", {
      class: e.normalizeClass(["mm-min", `is-${l.view}`]),
      "data-test": "mm-minutes",
      "data-view": l.view
    }, [
      e.createElementVNode("div", si, [
        l.view === "speeches" && R.value > 0 ? (e.openBlock(), e.createElementBlock("div", ri, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "mine" }),
            "aria-selected": c.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: te[0] || (te[0] = (Z) => c.value = "mine")
          }, e.toDisplayString(U.$t("我的发言 {n}", { n: R.value })), 11, ii),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "all" }),
            "aria-selected": c.value === "all",
            "data-test": "mm-minutes-all",
            onClick: te[1] || (te[1] = (Z) => c.value = "all")
          }, e.toDisplayString(U.$t("全部发言")), 11, ci)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          di,
          e.toDisplayString(q.value),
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
        l.view === "speeches" && y.value.segments.length ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            z.value ? (e.openBlock(), e.createElementBlock("label", {
              key: 0,
              class: "mm-min__check",
              title: U.$t("改过的段下面显示转写时的原文")
            }, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": te[2] || (te[2] = (Z) => H.value = Z),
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
                e.toDisplayString(U.$t("对照转写原文（{n} 段改过）", { n: z.value })),
                1
                /* TEXT */
              )
            ], 8, mi)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "label",
              {
                class: e.normalizeClass(["mm-min__check", { off: !oe.value }])
              },
              [
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": te[3] || (te[3] = (Z) => O.withText = Z),
                  type: "checkbox",
                  disabled: !oe.value,
                  "data-test": "mm-clip-with-text"
                }, null, 8, ui), [
                  [e.vModelCheckbox, O.withText]
                ]),
                e.createTextVNode(
                  e.toDisplayString(U.$t("同时导出文字")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: e.normalizeClass(["ss-btn sm", { on: O.picking }]),
              disabled: !oe.value,
              title: oe.value ? "" : O.noAudioText,
              "data-test": "mm-clip-select-toggle",
              onClick: te[4] || (te[4] = (Z) => O.togglePicking())
            }, [
              te[17] || (te[17] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-multiple-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(O.picking ? U.$t("退出选择") : U.$t("选择发言导出")),
                1
                /* TEXT */
              )
            ], 10, pi),
            oe.value ? (e.openBlock(), e.createElementBlock("button", {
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
                e.toDisplayString(U.$t("导出录音")),
                1
                /* TEXT */
              )
            ], 8, vi)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      l.view === "speeches" && y.value.segments.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          oe.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", ki, [
            te[19] || (te[19] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(O.noAudioText),
              1
              /* TEXT */
            )
          ])),
          O.picking ? (e.openBlock(), e.createElementBlock("div", gi, [
            c.value === "all" ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
              key: 0,
              "onUpdate:modelValue": te[5] || (te[5] = (Z) => O.speakerFilter = Z),
              class: "mm-min__sel",
              "aria-label": U.$t("按发言人筛选"),
              "data-test": "mm-clip-speaker"
            }, [
              e.createElementVNode(
                "option",
                fi,
                e.toDisplayString(U.$t("全部发言人（{n} 段）", { n: O.transcript.length })),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(O.speakers, (Z) => (e.openBlock(), e.createElementBlock("option", {
                  key: Z.name,
                  value: Z.name
                }, e.toDisplayString(U.$t("{name}（{n} 段）", { name: Z.name, n: Z.count })), 9, $i))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, yi)), [
              [e.vModelSelect, O.speakerFilter]
            ]) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              disabled: !N.value.length,
              "data-test": "mm-clip-all",
              onClick: te[6] || (te[6] = (Z) => O.selectAll(N.value.map((le) => le.id)))
            }, e.toDisplayString(O.speakerFilter && c.value === "all" ? U.$t("全选 {name} 的 {n} 段", { name: O.speakerFilter, n: N.value.length }) : U.$t("全选 {n} 段", { n: N.value.length })), 9, Ni),
            e.createElementVNode(
              "span",
              Vi,
              e.toDisplayString(U.$t("已选 {n} 段 · 共 {t}", { n: O.selectedList.length, t: e.unref(Ae)(O.selectedSec) })),
              1
              /* TEXT */
            ),
            O.selectedList.length ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 1,
                type: "button",
                class: "ss-link",
                "data-test": "mm-clip-clear",
                onClick: te[7] || (te[7] = (Z) => O.clearSelection())
              },
              e.toDisplayString(U.$t("清空选择")),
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
              disabled: !O.selectedList.length || !!O.busy || !oe.value,
              "data-test": "mm-clip-export",
              onClick: te[8] || (te[8] = (Z) => O.exportSelected())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(O.busy === "many" ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(U.$t("导出所选 {n} 段", { n: O.selectedList.length })),
                1
                /* TEXT */
              )
            ], 8, Ei)
          ])) : e.createCommentVNode("v-if", !0),
          O.result ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 2,
              class: e.normalizeClass(["ss-note", O.result.note ? "warn" : "ok"]),
              "data-test": "mm-clip-result"
            },
            [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(O.result.note ? "ri-alert-line" : "ri-checkbox-circle-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(U.$t("已导出 {name}（{n} 段，时长 {t}）", { name: O.result.name, n: O.result.segments, t: e.unref(Ae)(O.result.durationSec) })),
                  1
                  /* TEXT */
                ),
                O.result.textName ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(U.$t("，文字：{name}", { name: O.result.textName })),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              O.result.note ? (e.openBlock(), e.createElementBlock(
                "small",
                bi,
                e.toDisplayString(O.result.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          O.error ? (e.openBlock(), e.createElementBlock("p", hi, [
            te[21] || (te[21] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(O.error),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      y.value.segments.length ? l.view === "topics" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 纪要内容：按议题（全部发言） "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(f.value, (Z) => (e.openBlock(), e.createElementBlock("div", {
              key: Z.id,
              class: e.normalizeClass(["mm-topic", { open: Ne(Z.id) }]),
              "data-test": `mm-topic-${Z.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": Ne(Z.id),
                onClick: (le) => Se(Z.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(Ne(Z.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(Z.id === "__rest" ? Z.title : U.$t("议题{n} · {title}", { n: e.unref(Ql)(Z.origIndex), title: Z.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(U.$t("{n} 段", { n: Z.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !Ne(Z.id) && Z.speakers.length ? (e.openBlock(), e.createElementBlock(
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
              ], 8, Si),
              Ne(Z.id) ? (e.openBlock(), e.createElementBlock("div", wi, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Z.segmentIds, (le) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: le },
                    [
                      j.value.get(le) ? (e.openBlock(), e.createElementBlock(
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
                              style: e.normalizeStyle({ background: e.unref(fe)(A(le)).color })
                            },
                            e.toDisplayString(e.unref(fe)(A(le)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", Di, [
                            e.createElementVNode("div", Ci, [
                              e.createElementVNode(
                                "span",
                                Ti,
                                e.toDisplayString(A(le)),
                                1
                                /* TEXT */
                              ),
                              ae(le) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Ii,
                                e.toDisplayString(ae(le)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              oe.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: pe.value === le }]),
                                title: pe.value === le ? U.$t("暂停") : U.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${le}`,
                                onClick: (be) => de(le)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(D(le))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(Ae)(j.value.get(le).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Mi)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                zi,
                                e.toDisplayString(e.unref(Ae)(j.value.get(le).start)),
                                1
                                /* TEXT */
                              )),
                              F(le) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Ai,
                                e.toDisplayString(U.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              j.value.get(le).originalText !== void 0 && j.value.get(le).originalText !== j.value.get(le).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: U.$t("原文：{t}", { t: j.value.get(le).originalText || "" })
                              }, e.toDisplayString(U.$t("已修改")), 9, ji)) : e.createCommentVNode("v-if", !0),
                              j.value.get(le).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: U.$t("识别时是 {l}", { l: j.value.get(le).originalSpeakerLabel })
                              }, e.toDisplayString(U.$t("已改发言人")), 9, Li)) : e.createCommentVNode("v-if", !0),
                              j.value.get(le).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: j.value.get(le).disputed.note || "",
                                "data-test": `mm-seg-disputed-${le}`
                              }, e.toDisplayString(U.$t("发言人说不是本人")), 9, Fi)) : e.createCommentVNode("v-if", !0)
                            ]),
                            b.value === le && G.value ? (e.openBlock(), e.createBlock(xt, {
                              key: 0,
                              detail: l.detail,
                              "segment-id": le,
                              onDone: P
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            s.value === le && me(le) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": te[9] || (te[9] = (be) => V.value = be),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${le}`
                                }, null, 8, Pi), [
                                  [e.vModelText, V.value]
                                ]),
                                e.createElementVNode("div", Ui, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: S.value || !V.value.trim(),
                                    "data-test": `mm-seg-save-${le}`,
                                    onClick: (be) => ge(le)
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
                                      e.toDisplayString(U.$t("保存")),
                                      1
                                      /* TEXT */
                                    )
                                  ], 8, Oi),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: te[10] || (te[10] = (be) => s.value = "")
                                    },
                                    e.toDisplayString(U.$t("取消")),
                                    1
                                    /* TEXT */
                                  )
                                ])
                              ],
                              64
                              /* STABLE_FRAGMENT */
                            )) : (e.openBlock(), e.createElementBlock(
                              "p",
                              Ri,
                              e.toDisplayString(j.value.get(le).text),
                              1
                              /* TEXT */
                            )),
                            g.value === le && ye(le) ? (e.openBlock(), e.createElementBlock("div", qi, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": te[11] || (te[11] = (be) => k.value = be),
                                type: "text",
                                placeholder: U.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${le}`
                              }, null, 8, Hi), [
                                [e.vModelText, k.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: S.value,
                                "data-test": `mm-seg-return-ok-${le}`,
                                onClick: (be) => pt(le)
                              }, e.toDisplayString(U.$t("确认退回")), 9, Ki),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: te[12] || (te[12] = (be) => g.value = "")
                                },
                                e.toDisplayString(U.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          s.value !== le && g.value !== le && b.value !== le && X(le) ? (e.openBlock(), e.createElementBlock("div", Wi, [
                            ce(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${le}`,
                              onClick: (be) => We(le)
                            }, [
                              te[22] || (te[22] = e.createElementVNode(
                                "i",
                                { class: "ri-user-follow-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(U.$t("确认就是本人")),
                                1
                                /* TEXT */
                              )
                            ], 8, Gi)) : e.createCommentVNode("v-if", !0),
                            G.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${le}`,
                              onClick: (be) => Ce(le)
                            }, [
                              te[23] || (te[23] = e.createElementVNode(
                                "i",
                                { class: "ri-user-shared-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(U.$t("改发言人")),
                                1
                                /* TEXT */
                              )
                            ], 8, Yi)) : e.createCommentVNode("v-if", !0),
                            me(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${le}`,
                              onClick: (be) => x(le)
                            }, [
                              te[24] || (te[24] = e.createElementVNode(
                                "i",
                                { class: "ri-pencil-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(U.$t("修改")),
                                1
                                /* TEXT */
                              )
                            ], 8, Ji)) : e.createCommentVNode("v-if", !0),
                            ee(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${le}`,
                              onClick: (be) => Ee(le)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(K(le) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(K(le) ? U.$t("撤回「不是我」") : U.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, Qi)) : e.createCommentVNode("v-if", !0),
                            ye(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${le}`,
                              onClick: (be) => ie(le)
                            }, e.toDisplayString(U.$t("退回给发言人")), 9, Xi)) : e.createCommentVNode("v-if", !0)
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
            ], 10, Bi))),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : N.value.length ? (e.openBlock(), e.createElementBlock("div", xi, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(N.value, (Z) => (e.openBlock(), e.createElementBlock(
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
                  "aria-expanded": J(Z.id),
                  "data-test": `mm-ctx-toggle-${Z.id}`,
                  onClick: (le) => re(Z.id)
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(J(Z.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(J(Z.id) ? U.$t("收起前情（{n} 条上文）", { n: T(Z.id).length }) : U.$t("展开前情（{n} 条上文）", { n: T(Z.id).length })),
                    1
                    /* TEXT */
                  )
                ], 8, tc),
                J(Z.id) ? (e.openBlock(), e.createElementBlock("div", {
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
                          style: e.normalizeStyle({ background: e.unref(fe)(A(le.id)).color })
                        },
                        e.toDisplayString(e.unref(fe)(A(le.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", ac, [
                        e.createElementVNode("div", oc, [
                          e.createElementVNode(
                            "span",
                            sc,
                            e.toDisplayString(A(le.id)),
                            1
                            /* TEXT */
                          ),
                          oe.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: pe.value === le.id }]),
                            title: pe.value === le.id ? U.$t("暂停") : U.$t("播放这段原声"),
                            "data-test": `mm-ctx-play-${le.id}`,
                            onClick: (be) => de(le.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(D(le.id))
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createElementVNode(
                              "time",
                              null,
                              e.toDisplayString(e.unref(Ae)(le.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, rc)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            ic,
                            e.toDisplayString(e.unref(Ae)(le.start)),
                            1
                            /* TEXT */
                          ))
                        ]),
                        e.createElementVNode(
                          "p",
                          cc,
                          e.toDisplayString(le.text),
                          1
                          /* TEXT */
                        )
                      ])
                    ], 8, nc))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, lc)) : e.createCommentVNode("v-if", !0)
              ], 8, ec)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "div",
                e.mergeProps({ ref_for: !0 }, he(Z.id)),
                [
                  O.picking ? (e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    type: "checkbox",
                    class: "mm-seg__pick",
                    checked: O.picked.has(Z.id),
                    "aria-label": U.$t("选择这段发言"),
                    "data-test": `mm-clip-pick-${Z.id}`,
                    onChange: (le) => O.togglePick(Z.id)
                  }, null, 40, dc)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    {
                      class: "mm-av",
                      style: e.normalizeStyle({ background: e.unref(fe)(A(Z.id)).color })
                    },
                    e.toDisplayString(e.unref(fe)(A(Z.id)).text),
                    5
                    /* TEXT, STYLE */
                  ),
                  e.createElementVNode("div", mc, [
                    e.createElementVNode("div", uc, [
                      e.createElementVNode(
                        "span",
                        pc,
                        e.toDisplayString(A(Z.id)),
                        1
                        /* TEXT */
                      ),
                      ae(Z.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        vc,
                        e.toDisplayString(ae(Z.id)),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      oe.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["mm-play", { on: pe.value === Z.id }]),
                        title: pe.value === Z.id ? U.$t("暂停") : U.$t("播放这段原声"),
                        "data-test": `mm-seg-play-${Z.id}`,
                        onClick: (le) => de(Z.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(D(Z.id))
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Ae)(Z.start)),
                          1
                          /* TEXT */
                        )
                      ], 10, kc)) : (e.openBlock(), e.createElementBlock(
                        "time",
                        gc,
                        e.toDisplayString(e.unref(Ae)(Z.start)),
                        1
                        /* TEXT */
                      )),
                      F(Z.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        yc,
                        e.toDisplayString(U.$t("本人")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      Z.originalText !== void 0 && Z.originalText !== Z.text ? (e.openBlock(), e.createElementBlock("span", {
                        key: 4,
                        class: "mm-mini",
                        title: U.$t("原文：{t}", { t: Z.originalText || "" })
                      }, e.toDisplayString(U.$t("已修改")), 9, fc)) : e.createCommentVNode("v-if", !0),
                      Z.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                        key: 5,
                        class: "mm-mini",
                        title: U.$t("识别时是 {l}", { l: Z.originalSpeakerLabel })
                      }, e.toDisplayString(U.$t("已改发言人")), 9, $c)) : e.createCommentVNode("v-if", !0),
                      Z.disputed ? (e.openBlock(), e.createElementBlock("span", {
                        key: 6,
                        class: "mm-mini warn",
                        title: Z.disputed.note || "",
                        "data-test": `mm-seg-disputed-${Z.id}`
                      }, e.toDisplayString(U.$t("发言人说不是本人")), 9, Nc)) : e.createCommentVNode("v-if", !0),
                      oe.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 7,
                        type: "button",
                        class: "mm-clipone",
                        disabled: !!O.busy,
                        title: U.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(Ae)(Z.start), b: e.unref(Ae)(Z.end) }),
                        "data-test": `mm-clip-one-${Z.id}`,
                        onClick: (le) => O.exportOne(Z.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(O.busy === Z.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(U.$t("导出这段")),
                          1
                          /* TEXT */
                        )
                      ], 8, Vc)) : e.createCommentVNode("v-if", !0)
                    ]),
                    b.value === Z.id && G.value ? (e.openBlock(), e.createBlock(xt, {
                      key: 0,
                      detail: l.detail,
                      "segment-id": Z.id,
                      onDone: P
                    }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                    s.value === Z.id && me(Z.id) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.withDirectives(e.createElementVNode("textarea", {
                          "onUpdate:modelValue": te[13] || (te[13] = (le) => V.value = le),
                          class: "mm-seg__edit",
                          rows: "3",
                          "data-test": `mm-seg-edit-${Z.id}`
                        }, null, 8, Ec), [
                          [e.vModelText, V.value]
                        ]),
                        e.createElementVNode("div", bc, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: S.value || !V.value.trim(),
                            "data-test": `mm-seg-save-${Z.id}`,
                            onClick: (le) => ge(Z.id)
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
                              e.toDisplayString(U.$t("保存")),
                              1
                              /* TEXT */
                            )
                          ], 8, hc),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: te[14] || (te[14] = (le) => s.value = "")
                            },
                            e.toDisplayString(U.$t("取消")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "p",
                      _c,
                      e.toDisplayString(Z.text),
                      1
                      /* TEXT */
                    )),
                    H.value && Z.originalText !== void 0 && Z.originalText !== Z.text ? (e.openBlock(), e.createElementBlock("p", {
                      key: 3,
                      class: "mm-seg__orig",
                      "data-test": `mm-seg-orig-${Z.id}`
                    }, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(U.$t("转写原文")),
                        1
                        /* TEXT */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(Z.originalText || U.$t("（空）")),
                        1
                        /* TEXT */
                      )
                    ], 8, Bc)) : e.createCommentVNode("v-if", !0),
                    g.value === Z.id && ye(Z.id) ? (e.openBlock(), e.createElementBlock("div", Sc, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": te[15] || (te[15] = (le) => k.value = le),
                        type: "text",
                        placeholder: U.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                        "data-test": `mm-seg-return-note-${Z.id}`
                      }, null, 8, wc), [
                        [e.vModelText, k.value]
                      ]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm danger",
                        disabled: S.value,
                        "data-test": `mm-seg-return-ok-${Z.id}`,
                        onClick: (le) => pt(Z.id)
                      }, e.toDisplayString(U.$t("确认退回")), 9, Dc),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: te[16] || (te[16] = (le) => g.value = "")
                        },
                        e.toDisplayString(U.$t("取消")),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0)
                  ]),
                  s.value !== Z.id && g.value !== Z.id && b.value !== Z.id && X(Z.id) ? (e.openBlock(), e.createElementBlock("div", Cc, [
                    ce(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-keep-${Z.id}`,
                      onClick: (le) => We(Z.id)
                    }, [
                      te[25] || (te[25] = e.createElementVNode(
                        "i",
                        { class: "ri-user-follow-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(U.$t("确认就是本人")),
                        1
                        /* TEXT */
                      )
                    ], 8, Tc)) : e.createCommentVNode("v-if", !0),
                    G.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-move-${Z.id}`,
                      onClick: (le) => Ce(Z.id)
                    }, [
                      te[26] || (te[26] = e.createElementVNode(
                        "i",
                        { class: "ri-user-shared-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(U.$t("改发言人")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ic)) : e.createCommentVNode("v-if", !0),
                    me(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-modify-${Z.id}`,
                      onClick: (le) => x(Z.id)
                    }, [
                      te[27] || (te[27] = e.createElementVNode(
                        "i",
                        { class: "ri-pencil-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(U.$t("修改")),
                        1
                        /* TEXT */
                      )
                    ], 8, Mc)) : e.createCommentVNode("v-if", !0),
                    ee(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 3,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-dispute-${Z.id}`,
                      onClick: (le) => Ee(Z.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(K(Z.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(K(Z.id) ? U.$t("撤回「不是我」") : U.$t("这段不是我")),
                        1
                        /* TEXT */
                      )
                    ], 8, zc)) : e.createCommentVNode("v-if", !0),
                    ye(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 4,
                      type: "button",
                      class: "mm-op danger",
                      "data-test": `mm-seg-return-${Z.id}`,
                      onClick: (le) => ie(Z.id)
                    }, e.toDisplayString(U.$t("退回给发言人")), 9, Ac)) : e.createCommentVNode("v-if", !0)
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
            Zi,
            e.toDisplayString(U.$t("{name} 没有发言", { name: O.speakerFilter })),
            1
            /* TEXT */
          )
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        _i,
        e.toDisplayString(U.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      v.value ? (e.openBlock(), e.createElementBlock("p", jc, [
        te[28] || (te[28] = e.createElementVNode(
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
    ], 10, oi));
  }
}), al = /* @__PURE__ */ ue(Lc, [["__scopeId", "data-v-4d152101"]]), It = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!It) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
It.default;
const Fc = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, Pc = {
  key: 0,
  class: "mm-plan__empty"
}, Uc = { class: "mm-plan__head" }, Oc = { class: "ss-muted" }, Rc = {
  key: 0,
  class: "ss-chip ok"
}, qc = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, Hc = ["disabled"], Kc = {
  key: 1,
  class: "ss-note"
}, Wc = {
  key: 2,
  class: "ss-note"
}, Gc = { class: "mm-plan__summary" }, Yc = { class: "mm-plan__sumhead" }, Jc = ["innerHTML"], Qc = {
  key: 2,
  class: "ss-muted"
}, Xc = { class: "mm-plan__sumhead" }, Zc = { class: "ss-muted" }, xc = { class: "ss-table-wrap" }, ed = {
  key: 0,
  class: "c-del"
}, td = { key: 0 }, ld = ["data-test"], nd = { class: "num" }, ad = ["onUpdate:modelValue"], od = { value: "" }, sd = ["value"], rd = { key: 1 }, id = { class: "wrap" }, cd = ["onUpdate:modelValue", "placeholder"], dd = { key: 1 }, md = {
  key: 2,
  class: "mm-plan__from"
}, ud = { class: "wrap" }, pd = ["onUpdate:modelValue", "placeholder"], vd = { key: 1 }, kd = ["onUpdate:modelValue", "data-test"], gd = { key: 1 }, yd = {
  key: 2,
  class: "mm-plan__warn"
}, fd = { class: "mm-plan__to" }, $d = {
  key: 0,
  class: "mm-plan__warn"
}, Nd = { key: 0 }, Vd = ["title"], Ed = { key: 2 }, bd = { key: 0 }, hd = ["title", "onClick"], _d = { key: 0 }, Bd = ["colspan"], Sd = {
  key: 3,
  class: "mm-plan__problems"
}, wd = {
  key: 4,
  class: "ss-actions"
}, Dd = ["disabled"], Cd = ["disabled"], Td = ["disabled"], Id = {
  key: 2,
  class: "ss-note danger"
}, Md = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = $e.useNotificationStore(), o = e.ref({ depts: [], people: [] }), c = e.ref([]), a = e.ref(""), d = e.ref(!1), s = e.ref(!1), V = e.ref(!1), g = e.ref([]), k = e.ref(""), b = e.ref(""), S = Et(Date.now()), p = e.computed(() => n.detail.meeting), v = e.computed(() => p.value.plan), y = e.computed(() => p.value.status === "plan_confirm" && n.detail.my.isPlanOwner), L = e.computed(() => n.detail.my.isHost && (p.value.status === "pending_owner" || p.value.status === "plan_confirm"));
    function j(O) {
      return n.detail.names[O]?.name || o.value.people.find((q) => q.id === O)?.name || O;
    }
    function w(O) {
      return o.value.depts.find((q) => q.id === O)?.name || O || "-";
    }
    function C(O) {
      const q = o.value.depts.find((A) => A.id === O)?.leaderIds?.[0], W = q ? o.value.people.find((A) => A.id === q) : void 0;
      return W && !W.left ? W.name : "";
    }
    function M(O) {
      return O ? o.value.people.filter((q) => q.deptId === O && !q.left).map((q) => q.id) : [];
    }
    function R(O) {
      return O.assigneeId ? j(O.assigneeId) : C(O.deptId);
    }
    function _(O, q) {
      q ? O.assigneeId = q : delete O.assigneeId, d.value = !0;
    }
    function f(O) {
      return O ? p.value.decisions.findIndex((q) => q.id === O) + 1 : 0;
    }
    function E() {
      c.value = (v.value?.items || []).map((O) => ({ ...O })), a.value = v.value?.summary || "", d.value = !1, s.value = !1, V.value = !1;
    }
    e.watch(v, () => {
      d.value || E();
    }, { immediate: !0, deep: !0 });
    const N = e.computed(() => {
      const O = v.value;
      return O ? O.ownerIds?.length ? O.ownerIds : O.ownerId ? [O.ownerId] : [] : [];
    }), z = e.computed(() => N.value.map((O) => j(O)).filter(Boolean).join(t.t("、"))), H = e.computed(() => g.value.length === N.value.length && g.value.every((O) => N.value.includes(O)));
    e.watch(() => N.value.join(","), () => {
      g.value = [...N.value];
    }, { immediate: !0 });
    const Y = e.computed(() => {
      const O = [];
      return c.value.length || O.push(t.t("至少保留一项任务")), c.value.forEach((q, W) => {
        const A = W + 1;
        q.deptId || O.push(t.t("第 {n} 项没有选责任部门", { n: A })), q.title.trim() || O.push(t.t("第 {n} 项没有填执行事项", { n: A })), /^\d{4}-\d{2}-\d{2}$/.test(q.due || "") || O.push(t.t("第 {n} 项没有设完成时间", { n: A })), q.deptId && !q.assigneeId && o.value.depts.length && !C(q.deptId) && O.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: A }));
      }), O;
    });
    function G() {
      c.value.push({ id: `new-${Date.now().toString(36)}-${c.value.length}`, deptId: "", title: "", standard: "", due: "" }), d.value = !0;
    }
    function I(O) {
      c.value.splice(O, 1), d.value = !0;
    }
    async function h() {
      if (!(!g.value.length || k.value)) {
        k.value = "owner", b.value = "";
        try {
          const O = [...g.value];
          await ne("meeting.plan.owner", { id: p.value.id, ownerIds: O }), u.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: O.map((q) => j(q)).join(t.t("、")) })), i("changed");
        } catch (O) {
          b.value = se.errorMessage(O);
        } finally {
          k.value = "";
        }
      }
    }
    async function Q(O = !1) {
      if (V.value = !0, Y.value.length)
        return b.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      k.value = "save", b.value = "";
      try {
        return await ne("meeting.plan.save", { id: p.value.id, items: c.value.map((q) => ({ ...q, title: q.title.trim(), standard: q.standard.trim() })), summary: a.value }), d.value = !1, s.value = !1, O || u.success(t.t("方案已保存")), i("changed"), !0;
      } catch (q) {
        return b.value = se.errorMessage(q), !1;
      } finally {
        k.value = "";
      }
    }
    async function oe() {
      if (V.value = !0, Y.value.length) {
        b.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (await Oe(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: c.value.length })) && !(d.value && !await Q(!0))) {
        k.value = "confirm", b.value = "";
        try {
          await ne("meeting.plan.confirm", { id: p.value.id }), u.success(t.t("方案已确认，任务已下发")), i("changed");
        } catch (O) {
          b.value = se.errorMessage(O);
        } finally {
          k.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        o.value = await Je();
      } catch (O) {
        b.value = se.errorMessage(O);
      }
    }), (O, q) => (e.openBlock(), e.createElementBlock("section", Fc, [
      v.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", Uc, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(O.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Oc,
              e.toDisplayString(O.$t("生成于 {t}", { t: e.unref(Pe)(v.value.generatedAt) })),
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
                class: e.normalizeClass(["ss-chip", N.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(N.value.length ? O.$t("任务负责人：{name}", { name: z.value }) : O.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            v.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              Rc,
              e.toDisplayString(O.$t("{t} 已确认", { t: e.unref(Pe)(v.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          L.value ? (e.openBlock(), e.createElementBlock("div", qc, [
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
              e.toDisplayString(p.value.status === "pending_owner" ? O.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : O.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(ut, {
              values: g.value,
              "onUpdate:values": q[0] || (q[0] = (W) => g.value = W),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: o.value,
              "aria-label": O.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !g.value.length || H.value || !!k.value,
              "data-test": "mm-plan-owner-save",
              onClick: h
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(k.value === "owner" ? "ri-loader-4-line spin" : "ri-check-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(O.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, Hc)
          ])) : p.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", Kc, [
            q[11] || (q[11] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(O.$t("等待主持人 {name} 指定任务负责人", { name: j(p.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : p.value.status === "plan_confirm" && !l.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", Wc, [
            q[12] || (q[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(O.$t("等待任务负责人 {name} 确认方案", { name: z.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 方案概述 "),
          e.createElementVNode("div", Gc, [
            e.createElementVNode("div", Yc, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(O.$t("方案概述")),
                1
                /* TEXT */
              ),
              y.value && !s.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: q[1] || (q[1] = (W) => s.value = !0)
                },
                e.toDisplayString(O.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            s.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": q[2] || (q[2] = (W) => a.value = W),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: q[3] || (q[3] = (W) => d.value = !0)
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
                }, null, 8, Jc)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              Qc,
              e.toDisplayString(O.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", Xc, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(O.$t("任务清单 · {n} 项", { n: c.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Zc,
              e.toDisplayString(O.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", xc, [
            e.createElementVNode(
              "table",
              {
                class: e.normalizeClass(["ss-table mm-plan__table", { edit: y.value }])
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
                  y.value ? (e.openBlock(), e.createElementBlock("col", ed)) : e.createCommentVNode("v-if", !0)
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
                      e.toDisplayString(O.$t("责任部门")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(O.$t("执行事项")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(O.$t("交付标准")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(O.$t("完成时间")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(O.$t("下发给")),
                      1
                      /* TEXT */
                    ),
                    y.value ? (e.openBlock(), e.createElementBlock("th", td)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (W, A) => (e.openBlock(), e.createElementBlock("tr", {
                      key: W.id,
                      "data-test": `mm-plan-item-${A}`
                    }, [
                      e.createElementVNode(
                        "td",
                        nd,
                        e.toDisplayString(A + 1),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        y.value ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
                          key: 0,
                          "onUpdate:modelValue": (ae) => W.deptId = ae,
                          onChange: q[4] || (q[4] = (ae) => d.value = !0)
                        }, [
                          e.createElementVNode(
                            "option",
                            od,
                            e.toDisplayString(O.$t("选择部门")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(o.value.depts, (ae) => (e.openBlock(), e.createElementBlock("option", {
                              key: ae.id,
                              value: ae.id
                            }, e.toDisplayString(ae.name), 9, sd))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 40, ad)), [
                          [e.vModelSelect, W.deptId]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          rd,
                          e.toDisplayString(w(W.deptId)),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", id, [
                        y.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (ae) => W.title = ae,
                          type: "text",
                          class: "wide",
                          placeholder: O.$t("执行事项"),
                          onInput: q[5] || (q[5] = (ae) => d.value = !0)
                        }, null, 40, cd)), [
                          [e.vModelText, W.title]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          dd,
                          e.toDisplayString(W.title),
                          1
                          /* TEXT */
                        )),
                        f(W.decisionId) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          md,
                          e.toDisplayString(O.$t("来自决议 {n}", { n: f(W.decisionId) })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", ud, [
                        y.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (ae) => W.standard = ae,
                          type: "text",
                          class: "wide",
                          placeholder: O.$t("交付标准"),
                          onInput: q[6] || (q[6] = (ae) => d.value = !0)
                        }, null, 40, pd)), [
                          [e.vModelText, W.standard]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          vd,
                          e.toDisplayString(W.standard || "-"),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", null, [
                        y.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (ae) => W.due = ae,
                          type: "date",
                          "data-test": `mm-plan-due-${A}`,
                          onChange: q[7] || (q[7] = (ae) => d.value = !0)
                        }, null, 40, kd)), [
                          [e.vModelText, W.due]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          gd,
                          e.toDisplayString(W.due || "-"),
                          1
                          /* TEXT */
                        )),
                        W.due && W.due < e.unref(S) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          yd,
                          e.toDisplayString(O.$t("早于今天")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", fd, [
                        y.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createCommentVNode(" 不选 = 部门第一负责人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                            e.createVNode(ut, {
                              "model-value": W.assigneeId || "",
                              people: o.value,
                              pinned: M(W.deptId),
                              "pinned-label": O.$t("本部门"),
                              placeholder: C(W.deptId) ? O.$t("默认：{name}", { name: C(W.deptId) }) : O.$t("选择下发给谁"),
                              "aria-label": O.$t("下发给"),
                              clearable: "",
                              "data-test": `mm-plan-to-${A}`,
                              "onUpdate:modelValue": (ae) => _(W, ae)
                            }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                            W.deptId && !W.assigneeId && !C(W.deptId) && o.value.depts.length ? (e.openBlock(), e.createElementBlock(
                              "small",
                              $d,
                              e.toDisplayString(O.$t("部门没有负责人，请选人")),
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
                            R(W) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              Nd,
                              e.toDisplayString(R(W)),
                              1
                              /* TEXT */
                            )) : W.deptId ? (e.openBlock(), e.createElementBlock("span", {
                              key: 1,
                              class: "mm-plan__warn",
                              title: O.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                            }, e.toDisplayString(O.$t("部门没有负责人")), 9, Vd)) : (e.openBlock(), e.createElementBlock("span", Ed, "-"))
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]),
                      y.value ? (e.openBlock(), e.createElementBlock("td", bd, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link mm-plan__del",
                          title: O.$t("删除这项任务"),
                          onClick: (ae) => I(A)
                        }, [...q[20] || (q[20] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, hd)
                      ])) : e.createCommentVNode("v-if", !0)
                    ], 8, ld))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", _d, [
                    e.createElementVNode("td", {
                      colspan: y.value ? 7 : 6,
                      class: "mm-plan__none"
                    }, e.toDisplayString(O.$t("AI 没有从决议里拆出任务")), 9, Bd)
                  ]))
                ])
              ],
              2
              /* CLASS */
            )
          ]),
          y.value && Y.value.length && V.value ? (e.openBlock(), e.createElementBlock("ul", Sd, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(Y.value, (W) => (e.openBlock(), e.createElementBlock(
                "li",
                { key: W },
                e.toDisplayString(W),
                1
                /* TEXT */
              ))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : e.createCommentVNode("v-if", !0),
          y.value ? (e.openBlock(), e.createElementBlock("div", wd, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: G
            }, [
              q[21] || (q[21] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(O.$t("添加任务")),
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
            d.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm",
              disabled: !!k.value,
              "data-test": "mm-plan-save",
              onClick: q[8] || (q[8] = (W) => Q())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(k.value === "save" ? "ri-loader-4-line spin" : "ri-save-3-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(O.$t("保存修改")),
                1
                /* TEXT */
              )
            ], 8, Dd)) : e.createCommentVNode("v-if", !0),
            d.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!k.value,
              onClick: E
            }, e.toDisplayString(O.$t("放弃修改")), 9, Cd)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!k.value,
              "data-test": "mm-plan-confirm",
              onClick: oe
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(k.value === "confirm" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(O.$t("确认方案并下发")),
                1
                /* TEXT */
              )
            ], 8, Td)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Pc,
        e.toDisplayString(O.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      b.value ? (e.openBlock(), e.createElementBlock("p", Id, [
        q[23] || (q[23] = e.createElementVNode(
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
}), zd = /* @__PURE__ */ ue(Md, [["__scopeId", "data-v-622ca766"]]), Ad = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, jd = {
  key: 0,
  class: "ss-note danger"
}, Ld = {
  key: 1,
  class: "ss-note"
}, Fd = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, Pd = { class: "mm-dt__titlerow" }, Ud = { class: "mm-steps" }, Od = ["data-test"], Rd = {
  key: 0,
  class: "mm-dt__procline"
}, qd = { class: "mm-dt__procbar" }, Hd = { class: "mm-dt__inforow" }, Kd = { class: "mm-dt__info" }, Wd = { key: 0 }, Gd = {
  class: "mm-dt__people",
  "data-test": "mm-meeting-attendees"
}, Yd = { class: "mm-dt__plabel" }, Jd = { key: 0 }, Qd = ["aria-label"], Xd = ["title"], Zd = ["title"], xd = {
  key: 0,
  class: "ss-note warn"
}, em = { class: "mm-banner__icon" }, tm = { class: "mm-banner__text" }, lm = { key: 0 }, nm = {
  key: 0,
  class: "mm-banner__ops"
}, am = ["disabled", "data-test", "onClick"], om = {
  key: 0,
  class: "ri-loader-4-line spin"
}, sm = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, rm = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, im = {
  key: 5,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, cm = {
  key: 6,
  class: "ss-note",
  role: "status",
  "aria-live": "polite",
  "data-test": "mm-busy-note"
}, dm = {
  key: 7,
  class: "ss-note danger"
}, mm = {
  class: "mm-dt__tabs",
  role: "tablist"
}, um = ["aria-selected", "data-test", "onClick"], pm = {
  key: 0,
  class: "mm-dt__extra"
}, vm = { class: "mm-dt__grid" }, km = { class: "mm-dt__main" }, gm = { class: "mm-dt__sub" }, ym = {
  key: 0,
  class: "ss-muted"
}, fm = {
  key: 0,
  class: "mm-dt__empty"
}, $m = {
  key: 1,
  class: "ss-table-wrap"
}, Nm = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, Vm = { class: "num" }, Em = ["data-test"], bm = { class: "mm-person" }, hm = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, _m = { class: "num" }, Bm = ["title"], Sm = {
  key: 1,
  class: "ss-chip ok"
}, wm = ["title"], Dm = {
  key: 3,
  class: "ss-chip warn"
}, Cm = {
  key: 4,
  class: "mm-dt__note"
}, Tm = {
  key: 5,
  class: "mm-dt__note"
}, Im = {
  key: 6,
  class: "mm-dt__proxy"
}, Mm = ["disabled", "data-test", "onClick"], zm = ["disabled", "data-test", "onClick"], Am = {
  key: 2,
  class: "ss-muted"
}, jm = { class: "mm-dt__sub mm-dt__sub--gap" }, Lm = {
  key: 3,
  class: "mm-dt__empty"
}, Fm = { class: "mm-dt__sub" }, Pm = ["disabled"], Um = ["disabled"], Om = ["disabled", "title"], Rm = {
  key: 0,
  class: "mm-dt__empty"
}, qm = {
  key: 1,
  class: "ss-table-wrap"
}, Hm = { class: "ss-table" }, Km = { class: "num" }, Wm = { class: "num" }, Gm = ["disabled", "data-test", "onClick"], Ym = {
  key: 1,
  class: "ss-muted"
}, Jm = { class: "mm-dt__sub" }, Qm = {
  key: 0,
  class: "ss-muted"
}, Xm = ["disabled"], Zm = {
  key: 2,
  class: "ss-note danger"
}, xm = {
  key: 3,
  class: "mm-dt__empty"
}, eu = {
  key: 4,
  class: "mm-log"
}, tu = {
  key: 0,
  class: "mm-dt__empty"
}, lu = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, nu = ["onClick"], au = { class: "mm-tasks__main" }, ou = { class: "mm-tasks__bar" }, su = { class: "mm-tasks__pct" }, ru = {
  key: 0,
  class: "ss-chip bad"
}, ol = 12, iu = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role"],
  setup(l, { expose: r, emit: n }) {
    const i = l, u = n, o = $e.useNotificationStore(), c = ze.useDialog(), a = e.ref(null), d = e.ref(""), s = e.ref(""), V = {
      generate: t.t("AI 正在按纪要拆解执行方案，通常要半分钟左右"),
      approve: t.t("正在定稿并通知参会人"),
      pick: t.t("正在上传文件"),
      reprocess: t.t("正在准备重新转写"),
      retry: t.t("正在重新开始处理"),
      exportAudio: t.t("正在导出录音")
    }, g = e.ref(0);
    let k = null;
    e.watch(s, (m) => {
      if (k && clearInterval(k), k = null, g.value = 0, !m) return;
      const B = Date.now();
      k = setInterval(() => {
        g.value = Math.floor((Date.now() - B) / 1e3);
      }, 1e3);
    });
    const b = e.computed(() => {
      const m = s.value ? V[s.value] : "";
      return m && g.value >= 2 ? t.t("{text}…已等 {n} 秒", { text: m, n: g.value }) : "";
    }), S = e.ref("minutes"), p = e.ref(""), v = e.ref(0), y = e.ref(null), L = e.ref(Date.now()), j = e.ref(0), w = e.computed(() => a.value?.meeting), C = e.computed(() => ve.value?.me?.person?.id), M = e.computed(() => ve.value?.settings?.confirmTimeoutHours ?? 24), R = e.computed(() => Fl(w.value.status)), _ = e.computed(() => bt[w.value.status] || "muted"), f = e.computed(() => {
      const m = w.value.status;
      return m === "pending_confirm" && a.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: a.value.confirm.done, b: a.value.confirm.total }) : Ct[m];
    }), E = e.computed(() => y.value?.stage || w.value.process?.stage || "extract"), N = e.computed(() => Math.max(0, Math.min(100, Math.round(y.value?.progress ?? w.value.process?.progress ?? 0)))), z = e.computed(() => w.value.confirmations.find((m) => m.personId === C.value)), H = e.computed(() => w.value.files.some((m) => (m.kind === "audio" || m.kind === "video") && !!m.path)), Y = e.computed(() => !!a.value?.my.isHost && a.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(w.value.status) && H.value), G = (m) => m && a.value?.names[m]?.name || "", I = e.computed(() => {
      const m = [...new Set(w.value.files.map((B) => B.kind))].map((B) => Wt[B]).join(" / ");
      return m ? `${zt[w.value.source]} ${m}` : zt[w.value.source];
    }), h = e.computed(() => {
      const m = w.value.attendeeIds;
      return [...m.filter((B) => B === w.value.hostId), ...m.filter((B) => B !== w.value.hostId)];
    }), Q = e.computed(() => h.value.length > ol ? h.value.slice(0, ol - 1) : h.value), oe = e.computed(() => h.value.slice(Q.value.length)), O = e.computed(() => {
      const m = a.value?.confirm;
      return m?.total ? m.done >= m.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: m.done, b: m.total }) : "";
    });
    function q(m) {
      return !!a.value?.my.isHost && a.value.projectStatus === "active" && w.value.status === "pending_confirm" && m.status === "pending" && !!a.value.names[m.personId]?.left;
    }
    const W = e.computed(() => {
      const m = a.value;
      if (!m?.my.isHost || m.projectStatus !== "active" || m.meeting.status !== "pending_confirm") return "";
      const B = m.meeting.confirmations.filter((D) => D.status === "pending" && m.names[D.personId]?.left).map((D) => G(D.personId));
      return B.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: B.join(t.t("、")) }) : "";
    }), A = e.computed(() => {
      const m = a.value, B = m?.disputes || 0;
      return !B || !m ? "" : m.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: B }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: B });
    }), ae = e.computed(() => {
      const m = a.value?.meeting.process;
      return !m?.restoredAt || a.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: m.error || t.t("未知原因") });
    });
    function $(m) {
      return w.value.segments.filter((B) => nt(w.value, B.speakerLabel) === m).length;
    }
    function ee(m) {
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
    const ce = e.ref(!1), X = e.computed(() => !!a.value && a.value.my.isHost && a.value.projectStatus === "active" && (a.value.meeting.status === "pending_confirm" || a.value.meeting.status === "pending_review"));
    e.watch(() => a.value?.meeting.status, (m, B) => {
      !ce.value || !B || m === B || (B === "pending_assign" || !(m === "pending_confirm" || m === "pending_review")) && (ce.value = !1);
    }), e.watch(() => i.meetingId, () => {
      ce.value = !1;
    });
    const F = e.computed(() => {
      const m = T.value;
      return !m || !X.value ? m : { ...m, actions: [...m.actions, { key: "openSpeakers", label: t.t("更正发言人"), kind: "plain" }] };
    }), T = e.computed(() => {
      const m = a.value;
      if (!m) return null;
      const B = m.meeting, D = m.my, de = G(B.hostId), ke = m.projectStatus !== "active", Ce = (x, ie, ge = "primary") => ke ? [] : [{ key: x, label: ie, kind: ge }], P = (x, ie) => ({ tone: "muted", icon: "ri-time-line", title: x, desc: ie, actions: [] });
      switch (B.status) {
        case "pending_upload":
          return D.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: Ce("pick", t.t("选择文件")) } : P(t.t("等待主持人 {name} 上传会议文件", { name: de }));
        case "processing": {
          const x = m.queue?.ahead || 0, ie = D.isHost && m.can?.cancel ? Ce("cancel", t.t("取消处理"), "plain") : [];
          return B.process?.queued || x > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, x) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: ie } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: lt[E.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: ie };
        }
        case "failed":
          return D.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: B.process?.error || "", actions: Ce("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: de }), desc: B.process?.error || "", actions: [] };
        case "pending_assign": {
          const x = B.speakers.filter((ie) => !ie.personId && !ie.kind).length;
          return D.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: x }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: Ce("openSpeakers", t.t("指认发言人")) } : P(t.t("等待主持人 {name} 指认发言人", { name: de }));
        }
        case "pending_confirm": {
          const x = m.confirm;
          if (z.value?.status === "pending") {
            const ie = B.segments.filter((Ee) => D.myLabels.includes(Ee.speakerLabel) || nt(B, Ee.speakerLabel) === C.value).length, ge = z.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: z.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: ge ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: ie }), desc: ge || t.t("在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」"), actions: Ce("confirm", t.t("确认我的发言")) };
          }
          return z.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: x.done, b: x.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: x.done, b: x.total }), desc: D.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: S.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return D.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: m.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: Ce("approve", t.t("审核通过")) } : P(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: de }));
        case "finalized":
          return D.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: B.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: B.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: ke ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : P(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: de }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: B.finalizedAt ? t.t("纪要于 {t} 定稿", { t: Pe(B.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return D.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: S.value === "plan" ? [] : Ce("goPlan", t.t("去指定")) } : P(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: de }));
        case "plan_confirm":
          return D.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: S.value === "plan" ? [] : Ce("goPlan", t.t("去确认方案")) } : P(t.t("等待任务负责人 {name} 确认方案", { name: (B.plan?.ownerIds?.length ? B.plan.ownerIds : B.plan?.ownerId ? [B.plan.ownerId] : []).map((x) => G(x)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: m.tasks.length || B.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: S.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function J() {
      const m = i.meetingId;
      try {
        const B = await ne("meeting.get", { id: m });
        if (m !== i.meetingId) return;
        a.value = B, d.value = "", B?.meeting?.status !== "processing" && (y.value = null);
      } catch (B) {
        d.value = se.errorMessage(B);
      }
    }
    function re() {
      J(), u("changed");
    }
    let me = null;
    function ye() {
      me && clearTimeout(me), me = setTimeout(() => {
        me = null, J();
      }, 300);
    }
    async function he(m) {
      if (!(!a.value || s.value)) {
        s.value = "exportAudio", d.value = "";
        try {
          const B = await ne("meeting.exportAudio", { id: a.value.meeting.id, ...m ? { fileId: m } : {} });
          B && o.success(t.t("已导出：{name}", { name: B.name }));
        } catch (B) {
          d.value = se.errorMessage(B), o.error(se.errorMessage(B));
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
          m === "pick" ? await ne("meeting.pickFiles", { id: B }) && o.success(t.t("文件已上传，开始处理")) : m === "retry" ? await ne("meeting.retry", { id: B }) : m === "reprocess" ? (await ne("meeting.reprocess", { id: B }), o.success(t.t("已开始重新转写"))) : m === "cancel" ? (await ne("meeting.process.cancel", { id: B }), o.success(t.t("已取消处理"))) : m === "confirm" ? (await ne("meeting.confirm", { id: B, ...typeof D == "number" ? { rev: D } : {} }), o.success(t.t("已确认你的发言"))) : m === "approve" ? (await ne("meeting.review.approve", { id: B }), o.success(t.t("纪要已定稿，已通知参会人"))) : m === "generate" ? (await ne("meeting.decide", { id: B, decision: "generate" }), o.success(t.t("执行方案已生成，下一步指定任务负责人")), S.value = "plan") : m === "none" && await ne("meeting.decide", { id: B, decision: "none" }), await J(), u("changed");
        } catch (de) {
          if (d.value = se.errorMessage(de), o.error(se.errorMessage(de)), m === "confirm") {
            const ke = se.errorMessage(de);
            J().then(() => {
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
      const D = G(m), de = await c.prompt({
        title: B === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: B === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: D }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: D }),
        confirmLabel: B === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (de !== null) {
        s.value = "proxy", d.value = "";
        try {
          await ne("meeting.confirm.proxy", { id: a.value.meeting.id, personId: m, mode: B, note: de.trim() }), o.success(B === "skip" ? t.t("已跳过 {name}", { name: D }) : t.t("已代 {name} 确认", { name: D })), await J(), u("changed");
        } catch (ke) {
          d.value = se.errorMessage(ke);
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
      !m || we || (we = !0, !pe && (S.value = m.meeting.status === "pending_confirm" && z.value?.status === "pending" ? "confirm" : "minutes"));
    }), e.watch(() => i.meetingId, () => {
      we = !1, pe = !1;
    });
    function De(m) {
      S.value = m, pe = !0;
    }
    e.watch(() => tn(a.value, C.value), (m) => {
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
      J(), Te = Re((m) => {
        if (m?.type === "changed") {
          (m.scope === "all" || m.scope === "meeting" && (!m.id || m.id === i.meetingId)) && ye();
          return;
        }
        m?.type !== "process" || m.meetingId !== i.meetingId || (y.value = { stage: m.stage, progress: m.progress, text: m.text, at: Date.now() }, L.value = Date.now(), (m.stage === "done" || a.value && a.value.meeting.status !== "processing") && J());
      });
    }), e.onBeforeUnmount(() => {
      Te?.(), me && clearTimeout(me), Ve && clearInterval(Ve), k && clearInterval(k);
    }), r({ refresh: J }), (m, B) => (e.openBlock(), e.createElementBlock("section", Ad, [
      d.value && !a.value ? (e.openBlock(), e.createElementBlock("p", jd, [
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
            onClick: J
          },
          e.toDisplayString(m.$t("重试")),
          1
          /* TEXT */
        )
      ])) : a.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Ld, [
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
          e.createElementVNode("div", Fd, [
            e.createElementVNode("div", Pd, [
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
                  class: e.normalizeClass(["ss-chip", _.value]),
                  "data-test": "mm-meeting-status"
                },
                e.toDisplayString(f.value),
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
              e.createElementVNode("ol", Ud, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(dl), (D, de) => (e.openBlock(), e.createElementBlock("li", {
                    key: D.key,
                    class: e.normalizeClass({ done: de < R.value || w.value.status === "dispatched" && de === R.value, cur: de === R.value && w.value.status !== "dispatched", bad: de === R.value && w.value.status === "failed" }),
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
                  ], 10, Od))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            w.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", Rd, [
              e.createElementVNode("span", qd, [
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
                e.toDisplayString(m.$t("处理中 · {stage} {p}%", { stage: e.unref(lt)[E.value], p: N.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("div", Hd, [
            e.createElementVNode("p", Kd, [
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
                e.toDisplayString(m.$t("主持人 {name}", { name: G(w.value.hostId) })),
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
                Wd,
                e.toDisplayString(e.unref(Wl)(w.value.durationSec)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 参会人（2026-12-02 从右栏挪到基本信息这一行）：主持人排第一、带圈；多了收成「+N」 "),
            e.createElementVNode("div", Gd, [
              e.createElementVNode("span", Yd, [
                e.createTextVNode(
                  e.toDisplayString(m.$t("参会人 {n}", { n: w.value.attendeeIds.length })),
                  1
                  /* TEXT */
                ),
                O.value ? (e.openBlock(), e.createElementBlock(
                  "small",
                  Jd,
                  " · " + e.toDisplayString(O.value),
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
                  e.renderList(Q.value, (D) => (e.openBlock(), e.createElementBlock("span", {
                    key: D,
                    role: "listitem",
                    class: e.normalizeClass(["mm-av sm", { host: D === w.value.hostId }]),
                    style: e.normalizeStyle({ background: e.unref(fe)(G(D)).color }),
                    title: D === w.value.hostId ? m.$t("{name}（主持人）", { name: G(D) }) : G(D)
                  }, e.toDisplayString(e.unref(fe)(G(D)).text), 15, Xd))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                oe.value.length ? (e.openBlock(), e.createElementBlock("span", {
                  key: 0,
                  role: "listitem",
                  class: "mm-av sm more",
                  title: oe.value.map((D) => G(D)).join(e.unref(t.t)("、")),
                  "data-test": "mm-meeting-attendees-more"
                }, "+" + e.toDisplayString(oe.value.length), 9, Zd)) : e.createCommentVNode("v-if", !0)
              ], 8, Qd)
            ])
          ]),
          a.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", xd, [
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
              e.createElementVNode("span", em, [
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
              e.createElementVNode("div", tm, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(F.value.title),
                  1
                  /* TEXT */
                ),
                F.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  lm,
                  e.toDisplayString(F.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              F.value.actions.length ? (e.openBlock(), e.createElementBlock("div", nm, [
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
                    s.value === D.key ? (e.openBlock(), e.createElementBlock("i", om)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(D.label),
                      1
                      /* TEXT */
                    )
                  ], 10, am))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 指认 / 更正发言人：从提示条右侧按钮打开的弹窗（不再内嵌在纪要内容里） "),
          ce.value ? (e.openBlock(), e.createBlock(ar, {
            key: 2,
            detail: a.value,
            onChanged: re,
            onClose: B[0] || (B[0] = (D) => ce.value = !1)
          }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
          ae.value ? (e.openBlock(), e.createElementBlock("p", sm, [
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
          A.value ? (e.openBlock(), e.createElementBlock("p", rm, [
            B[14] || (B[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(A.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          W.value ? (e.openBlock(), e.createElementBlock("p", im, [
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
              e.toDisplayString(W.value),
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
          b.value ? (e.openBlock(), e.createElementBlock("p", cm, [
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
          d.value ? (e.openBlock(), e.createElementBlock("p", dm, [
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
          e.createElementVNode("nav", mm, [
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
                  pm,
                  e.toDisplayString(D.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, um))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", vm, [
            e.createElementVNode("div", km, [
              e.createCommentVNode(" 纪要内容 "),
              S.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  w.value.status === "pending_upload" || w.value.status === "processing" || w.value.status === "failed" ? (e.openBlock(), e.createBlock(Zo, {
                    key: 0,
                    detail: a.value,
                    live: y.value,
                    now: L.value,
                    "wait-from": j.value,
                    onChanged: re,
                    onLog: B[2] || (B[2] = (D) => S.value = "files"),
                    onWait: B[3] || (B[3] = (D) => j.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  e.createCommentVNode(" 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） "),
                  w.value.segments.length || !["pending_upload", "processing", "failed"].includes(w.value.status) ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createVNode(Dr, {
                        detail: a.value,
                        wide: "",
                        onChanged: re
                      }, null, 8, ["detail"]),
                      e.createVNode(al, {
                        view: "topics",
                        detail: a.value,
                        onChanged: re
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
                  e.createElementVNode("div", gm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(m.$t("确认进度")),
                      1
                      /* TEXT */
                    ),
                    O.value ? (e.openBlock(), e.createElementBlock(
                      "span",
                      ym,
                      e.toDisplayString(O.value),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  w.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", $m, [
                    e.createElementVNode("table", Nm, [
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
                            Vm,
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
                              e.createElementVNode("span", bm, [
                                e.createElementVNode(
                                  "span",
                                  {
                                    class: "mm-av sm",
                                    style: e.normalizeStyle({ background: e.unref(fe)(G(D.personId)).color })
                                  },
                                  e.toDisplayString(e.unref(fe)(G(D.personId)).text),
                                  5
                                  /* TEXT, STYLE */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(G(D.personId)),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              a.value.names[D.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                "span",
                                hm,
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
                              _m,
                              e.toDisplayString($(D.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              D.status === "confirmed" && D.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: m.$t("{name} 于 {t} 操作", { name: G(D.proxy.by), t: e.unref(Pe)(D.proxy.at) })
                              }, e.toDisplayString(D.proxy.mode === "skip" ? m.$t("已跳过（离职）") : m.$t("主持人代确认")), 9, Bm)) : D.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Sm,
                                e.toDisplayString(m.$t("已确认")),
                                1
                                /* TEXT */
                              )) : D.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: D.returnNote || ""
                              }, e.toDisplayString(m.$t("被退回")), 9, wm)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                Dm,
                                e.toDisplayString(m.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              D.returnedAt && D.returnNote && D.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Cm,
                                e.toDisplayString(D.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              D.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Tm,
                                e.toDisplayString(D.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              q(D) ? (e.openBlock(), e.createElementBlock("span", Im, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!s.value,
                                  "data-test": `mm-proxy-confirm-${D.personId}`,
                                  onClick: (de) => Se(D.personId, "confirm")
                                }, e.toDisplayString(m.$t("代为确认")), 9, Mm),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!s.value,
                                  "data-test": `mm-proxy-skip-${D.personId}`,
                                  onClick: (de) => Se(D.personId, "skip")
                                }, e.toDisplayString(m.$t("跳过")), 9, zm)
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
                          ], 8, Em))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    fm,
                    e.toDisplayString(m.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  w.value.confirmations.length ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Am,
                    e.toDisplayString(m.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: M.value })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("div", jm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(m.$t("发言")),
                      1
                      /* TEXT */
                    )
                  ]),
                  w.value.segments.length ? (e.openBlock(), e.createBlock(al, {
                    key: 4,
                    view: "speeches",
                    detail: a.value,
                    anchor: p.value,
                    "anchor-seq": v.value,
                    onChanged: re
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Lm,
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
                  e.createElementVNode("div", Fm, [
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
                    ], 8, Pm)) : e.createCommentVNode("v-if", !0),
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
                    ], 8, Um)) : e.createCommentVNode("v-if", !0),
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
                    ], 8, Om)) : e.createCommentVNode("v-if", !0)
                  ]),
                  w.value.files.length ? (e.openBlock(), e.createElementBlock("div", qm, [
                    e.createElementVNode("table", Hm, [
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
                            Km,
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
                              Wm,
                              e.toDisplayString(e.unref(Kl)(D.size)),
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
                              }, e.toDisplayString(m.$t("导出")), 9, Gm)) : (e.openBlock(), e.createElementBlock("span", Ym, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Rm,
                    e.toDisplayString(m.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", Jm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(m.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    w.value.process ? (e.openBlock(), e.createElementBlock("span", Qm, [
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
                    ], 8, Xm)) : e.createCommentVNode("v-if", !0)
                  ]),
                  w.value.process?.error ? (e.openBlock(), e.createElementBlock("p", Zm, [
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
                  w.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", eu, [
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
                    xm,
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
                  e.createVNode(zd, {
                    detail: a.value,
                    onChanged: re
                  }, null, 8, ["detail"])
                ],
                2112
                /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
              )) : S.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 4 },
                [
                  e.createCommentVNode(" 关联任务 "),
                  a.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", lu, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(a.value.tasks, (D) => (e.openBlock(), e.createElementBlock("li", {
                        key: D.id,
                        onClick: (de) => e.unref(Be)({ kind: "task", id: D.id })
                      }, [
                        e.createElementVNode("div", au, [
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
                        e.createElementVNode("span", ou, [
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
                          su,
                          e.toDisplayString(Math.round(D.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        D.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          ru,
                          e.toDisplayString(m.$t("逾期 {n} 天", { n: D.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", ee(D)])
                          },
                          e.toDisplayString(e.unref(ml)(D.objection) || e.unref(at)[D.status]),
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
                      ], 8, nu))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    tu,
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
}), cu = /* @__PURE__ */ ue(iu, [["__scopeId", "data-v-9a9ee5f7"]]), du = ["aria-label"], mu = { class: "mm-cd" }, uu = { class: "mm-cd__head" }, pu = ["title"], vu = { class: "mm-cd__body" }, ku = {
  key: 0,
  class: "ss-note danger"
}, gu = {
  key: 1,
  class: "ss-note warn"
}, yu = { class: "ss-field" }, fu = { value: "" }, $u = ["value"], Nu = { class: "ss-field" }, Vu = ["placeholder"], Eu = { class: "mm-cd__row" }, bu = { class: "ss-field" }, hu = { class: "ss-field" }, _u = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, Bu = ["aria-checked", "data-test", "onClick"], Su = { class: "ss-field" }, wu = { class: "ss-muted" }, Du = { class: "ss-field" }, Cu = { class: "ss-muted" }, Tu = {
  key: 0,
  class: "mm-cd__chips"
}, Iu = ["title", "onClick"], Mu = { class: "mm-cd__picker" }, zu = { class: "mm-cd__search" }, Au = ["placeholder"], ju = { class: "mm-cd__groups" }, Lu = { class: "mm-cd__ghead" }, Fu = ["onClick"], Pu = ["data-test"], Uu = ["checked", "disabled", "onChange"], Ou = {
  key: 0,
  class: "mm-cd__none"
}, Ru = { class: "ss-muted" }, qu = {
  key: 2,
  class: "ss-note danger"
}, Hu = { class: "mm-cd__foot" }, Ku = { class: "ss-muted" }, Wu = ["disabled"], Gu = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = ["offline", "tencent", "zoom"], o = $e.useNotificationStore(), c = e.ref([]), a = e.ref({ depts: [], people: [] }), d = e.ref(!1), s = e.ref(""), V = e.ref(""), g = e.ref(!1), k = e.ref(""), b = e.ref(/* @__PURE__ */ new Set());
    function S() {
      const _ = /* @__PURE__ */ new Date();
      return _.setMinutes(0, 0, 0), _.setHours(_.getHours() + 1), _.getTime();
    }
    const p = e.reactive({
      projectId: n.projectId || "",
      title: "",
      time: ql(S()),
      source: "offline",
      hostId: ve.value?.me?.person?.id || ""
    }), v = e.computed(() => vl(a.value, k.value)), y = e.computed(() => {
      const _ = new Set(b.value);
      return p.hostId && _.add(p.hostId), a.value.people.filter((f) => _.has(f.id));
    }), L = e.computed(() => y.value.length);
    function j(_) {
      if (_ === p.hostId) return;
      const f = new Set(b.value);
      f.has(_) ? f.delete(_) : f.add(_), b.value = f;
    }
    function w(_) {
      const f = new Set(b.value), E = _.every((N) => f.has(N.id));
      for (const N of _)
        N.id !== p.hostId && (E ? f.delete(N.id) : f.add(N.id));
      b.value = f;
    }
    function C() {
      g.value || i("close");
    }
    function M(_) {
      _.key === "Escape" && C();
    }
    async function R() {
      if (g.value) return;
      V.value = "";
      const _ = Hl(p.time);
      if (!p.projectId) {
        V.value = t.t("请选择所属项目");
        return;
      }
      if (!p.title.trim()) {
        V.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(_)) {
        V.value = t.t("请填写会议时间");
        return;
      }
      if (!p.hostId) {
        V.value = t.t("请选择主持人");
        return;
      }
      const f = [.../* @__PURE__ */ new Set([p.hostId, ...b.value])];
      if (f.length < 2) {
        V.value = t.t("请至少再选一位参会人");
        return;
      }
      g.value = !0;
      try {
        const E = await ne("meeting.create", {
          projectId: p.projectId,
          title: p.title.trim(),
          time: _,
          source: p.source,
          hostId: p.hostId,
          attendeeIds: f
        });
        o.success(t.t("会议已创建，下一步上传会议文件")), i("created", E.id);
      } catch (E) {
        V.value = se.errorMessage(E);
      } finally {
        g.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", M);
      try {
        const [_, f] = await Promise.all([
          ne("project.list", { status: "active" }),
          Je()
        ]);
        c.value = (Array.isArray(_) ? _ : []).filter((E) => !E.status || E.status === "active"), a.value = f, !p.projectId && c.value.length === 1 && (p.projectId = c.value[0].id);
      } catch (_) {
        s.value = se.errorMessage(_);
      } finally {
        d.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", M)), (_, f) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": _.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(C, ["self"])
      }, [
        e.createElementVNode("section", mu, [
          e.createElementVNode("header", uu, [
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(_.$t("创建会议")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-cd__x",
              title: _.$t("关闭"),
              onClick: C
            }, [...f[5] || (f[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, pu)
          ]),
          e.createElementVNode("div", vu, [
            s.value ? (e.openBlock(), e.createElementBlock("p", ku, [
              f[6] || (f[6] = e.createElementVNode(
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
            ])) : d.value && !c.value.length ? (e.openBlock(), e.createElementBlock("p", gu, [
              f[7] || (f[7] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(_.$t("没有进行中的项目：先在「项目」里新建项目（结项中、已归档的项目不能新建会议）。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", yu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(_.$t("所属项目")) + " ",
                  1
                  /* TEXT */
                ),
                f[8] || (f[8] = e.createElementVNode(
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
                  "onUpdate:modelValue": f[0] || (f[0] = (E) => p.projectId = E),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    fu,
                    e.toDisplayString(_.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (E) => (e.openBlock(), e.createElementBlock("option", {
                      key: E.id,
                      value: E.id
                    }, e.toDisplayString(E.name), 9, $u))),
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
            e.createElementVNode("label", Nu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(_.$t("会议主题")) + " ",
                  1
                  /* TEXT */
                ),
                f[9] || (f[9] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                ))
              ]),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": f[1] || (f[1] = (E) => p.title = E),
                type: "text",
                maxlength: "80",
                placeholder: _.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, Vu), [
                [e.vModelText, p.title]
              ])
            ]),
            e.createElementVNode("div", Eu, [
              e.createElementVNode("label", bu, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(_.$t("会议时间")) + " ",
                    1
                    /* TEXT */
                  ),
                  f[10] || (f[10] = e.createElementVNode(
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
                    "onUpdate:modelValue": f[2] || (f[2] = (E) => p.time = E),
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
              e.createElementVNode("div", hu, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(_.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", _u, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u, (E) => e.createElementVNode("button", {
                      key: E,
                      type: "button",
                      role: "radio",
                      "aria-checked": p.source === E,
                      class: e.normalizeClass({ on: p.source === E }),
                      "data-test": `mm-create-source-${E}`,
                      onClick: (N) => p.source = E
                    }, e.toDisplayString(e.unref(zt)[E]), 11, Bu)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", Su, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(_.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  wu,
                  e.toDisplayString(_.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(ut, {
                modelValue: p.hostId,
                "onUpdate:modelValue": f[3] || (f[3] = (E) => p.hostId = E),
                people: a.value,
                "aria-label": _.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", Du, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(_.$t("参会人")) + " ",
                  1
                  /* TEXT */
                ),
                f[11] || (f[11] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "small",
                  Cu,
                  e.toDisplayString(_.$t("已选 {n} 人（主持人自动参会）", { n: L.value })),
                  1
                  /* TEXT */
                )
              ]),
              y.value.length ? (e.openBlock(), e.createElementBlock("div", Tu, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(y.value, (E) => (e.openBlock(), e.createElementBlock("span", {
                    key: E.id,
                    class: "mm-cd__chip"
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(E.name) + " ",
                      1
                      /* TEXT */
                    ),
                    E.id !== p.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: _.$t("移除"),
                      onClick: (N) => j(E.id)
                    }, [...f[12] || (f[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, Iu)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Mu, [
                e.createElementVNode("label", zu, [
                  f[13] || (f[13] = e.createElementVNode(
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
                    "onUpdate:modelValue": f[4] || (f[4] = (E) => k.value = E),
                    type: "search",
                    placeholder: _.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Au), [
                    [e.vModelText, k.value]
                  ])
                ]),
                e.createElementVNode("div", ju, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v.value, (E) => (e.openBlock(), e.createElementBlock("div", {
                      key: E.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", Lu, [
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(E.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(E.people.length),
                          1
                          /* TEXT */
                        ),
                        f[14] || (f[14] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          onClick: (N) => w(E.people)
                        }, e.toDisplayString(E.people.every((N) => b.value.has(N.id)) ? _.$t("取消全选") : _.$t("全选")), 9, Fu)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(E.people, (N) => (e.openBlock(), e.createElementBlock("label", {
                          key: N.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${N.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: b.value.has(N.id) || N.id === p.hostId,
                            disabled: N.id === p.hostId,
                            onChange: (z) => j(N.id)
                          }, null, 40, Uu),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(fe)(N.name).color })
                            },
                            e.toDisplayString(e.unref(fe)(N.name).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(N.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(N.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, Pu))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  d.value && !v.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Ou,
                    e.toDisplayString(k.value.trim() ? _.$t("没有找到这个人") : _.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Ru, [
                f[15] || (f[15] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(_.$t("找不到人员请联系管理员同步通讯录")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            V.value ? (e.openBlock(), e.createElementBlock("p", qu, [
              f[16] || (f[16] = e.createElementVNode(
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
          e.createElementVNode("footer", Hu, [
            e.createElementVNode(
              "span",
              Ku,
              e.toDisplayString(_.$t("创建后在会议详情里上传录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            f[17] || (f[17] = e.createElementVNode(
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
              e.toDisplayString(_.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: g.value,
              "data-test": "mm-create-submit",
              onClick: R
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
                e.toDisplayString(_.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, Wu)
          ])
        ])
      ], 8, du)
    ]));
  }
}), Yu = /* @__PURE__ */ ue(Gu, [["__scopeId", "data-v-020d76f8"]]), Ju = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, Qu = { class: "mm-meetings__head" }, Xu = { class: "mm-search" }, Zu = ["placeholder"], xu = {
  key: 0,
  class: "ss-note danger"
}, ep = {
  class: "mm-mlist",
  "data-test": "mm-meeting-list-pane"
}, tp = { class: "mm-chips" }, lp = ["data-test", "onClick"], np = {
  key: 0,
  class: "mm-mlist__state"
}, ap = {
  key: 1,
  class: "mm-mlist__empty"
}, op = {
  key: 0,
  class: "mm-mlist__group"
}, sp = ["data-test", "onClick", "onKeydown"], rp = { class: "mm-mcard__title" }, ip = { class: "mm-mcard__name" }, cp = ["title"], dp = ["disabled", "title", "aria-label", "data-test", "onClick"], mp = { class: "mm-mcard__meta" }, up = {
  key: 1,
  class: "mm-placeholder"
}, pp = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(l, { expose: r, emit: n }) {
    const i = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], u = n, o = $e.useNotificationStore(), c = e.ref("all"), a = e.ref(""), d = e.ref(!1), s = e.ref(""), V = e.ref(""), g = e.ref(!1), k = e.ref(Mt.value), b = e.ref(null), S = e.ref(null), p = e.reactive({ all: [], todo: [], processing: [], final: [] }), v = e.ref(null), { paneStyle: y } = kl(v), L = e.computed(() => ({ all: p.all.length, todo: p.todo.length, processing: p.processing.length, final: p.final.length })), j = e.computed(() => p[c.value]), w = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: j.value.filter((Y) => Y.needsMe) },
      { key: "other", title: t.t("其他"), items: j.value.filter((Y) => !Y.needsMe) }
    ]);
    let C = 0, M = "";
    async function R() {
      const Y = ++C;
      d.value = !0;
      try {
        const G = a.value.trim(), I = await Promise.all(i.map((Q) => ne("meeting.list", { filter: Q.key, ...G ? { q: G } : {} })));
        if (Y !== C) return;
        i.forEach((Q, oe) => {
          p[Q.key] = Array.isArray(I[oe]) ? I[oe] : [];
        }), V.value = "";
        const h = !p.all.some((Q) => Q.id === k.value) && !G && k.value !== M;
        if (!k.value || h) {
          const Q = p.all.find((oe) => oe.needsMe) || p.all[0];
          Q ? f(Q.id) : k.value = "";
        }
      } catch (G) {
        Y === C && (V.value = se.errorMessage(G));
      } finally {
        Y === C && (d.value = !1);
      }
    }
    async function _() {
      await Promise.all([R(), S.value?.refresh?.()]);
    }
    function f(Y) {
      Y !== k.value && (b.value = null), k.value = Y, Mt.value = Y;
    }
    e.watch(k, (Y) => {
      Y || u("role", "");
    });
    function E(Y) {
      g.value = !1, c.value = "all", a.value = "", f(Y), R();
    }
    async function N(Y) {
      if (s.value) return;
      const G = Y.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: Y.title, n: Y.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: Y.title });
      if (await Oe(G, { danger: !0, okText: t.t("删除") })) {
        s.value = Y.id;
        try {
          await ne("meeting.delete", { id: Y.id }), k.value === Y.id && (k.value = "", Mt.value = ""), M === Y.id && (M = ""), o.success(t.t("已删除会议")), await Promise.all([R(), _e().catch(() => {
          })]);
        } catch (I) {
          const h = se.errorMessage(I);
          V.value = h, o.error(h);
        } finally {
          s.value = "";
        }
      }
    }
    function z() {
      const Y = Fe.value;
      Y.tab !== "meetings" || !Y.link || Y.link.kind !== "meeting" && Y.link.kind !== "meeting_plan" || (p.all.some((G) => G.id === Y.link.id) || (c.value = "all", a.value = ""), M = Y.link.id, f(Y.link.id), b.value = { tab: Y.link.kind === "meeting_plan" ? "plan" : void 0, anchor: Y.link.anchor, seq: Y.seq });
    }
    e.watch(() => Fe.value.seq, z);
    let H = null;
    return e.watch(a, () => {
      H && clearTimeout(H), H = setTimeout(() => {
        H = null, R();
      }, 250);
    }), e.onMounted(() => {
      z(), Kt.value && (Kt.value = !1, g.value = !0), R();
    }), e.onBeforeUnmount(() => {
      H && clearTimeout(H);
    }), r({ refresh: _ }), (Y, G) => (e.openBlock(), e.createElementBlock("div", Ju, [
      e.createElementVNode("header", Qu, [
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
        G[7] || (G[7] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Xu, [
          G[5] || (G[5] = e.createElementVNode(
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
            "onUpdate:modelValue": G[0] || (G[0] = (I) => a.value = I),
            type: "search",
            placeholder: Y.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, Zu), [
            [e.vModelText, a.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: G[1] || (G[1] = (I) => g.value = !0)
        }, [
          G[6] || (G[6] = e.createElementVNode(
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
      V.value ? (e.openBlock(), e.createElementBlock("p", xu, [
        G[8] || (G[8] = e.createElementVNode(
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
            onClick: _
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
          style: e.normalizeStyle(e.unref(y))
        },
        [
          e.createElementVNode("aside", ep, [
            e.createElementVNode("div", tp, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (I) => e.createElementVNode("button", {
                  key: I.key,
                  type: "button",
                  class: e.normalizeClass(["mm-chip", { on: c.value === I.key }]),
                  "data-test": `mm-meeting-filter-${I.key}`,
                  onClick: (h) => c.value = I.key
                }, [
                  e.createTextVNode(
                    e.toDisplayString(I.title) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(L.value[I.key]),
                    1
                    /* TEXT */
                  )
                ], 10, lp)),
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            d.value && !p.all.length ? (e.openBlock(), e.createElementBlock("p", np, [
              G[9] || (G[9] = e.createElementVNode(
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
              e.renderList(w.value, (I) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: I.key
                },
                [
                  I.items.length ? (e.openBlock(), e.createElementBlock("div", op, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(I.title),
                      1
                      /* TEXT */
                    ),
                    G[10] || (G[10] = e.createElementVNode(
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
                    e.renderList(I.items, (h) => (e.openBlock(), e.createElementBlock("div", {
                      key: h.id,
                      role: "button",
                      tabindex: "0",
                      class: e.normalizeClass(["mm-mcard", { on: h.id === k.value }]),
                      "data-test": `mm-meeting-${h.id}`,
                      onClick: (Q) => f(h.id),
                      onKeydown: [
                        e.withKeys(e.withModifiers((Q) => f(h.id), ["self"]), ["enter"]),
                        e.withKeys(e.withModifiers((Q) => f(h.id), ["self", "prevent"]), ["space"])
                      ]
                    }, [
                      e.createElementVNode("span", rp, [
                        e.createElementVNode(
                          "span",
                          ip,
                          e.toDisplayString(h.title),
                          1
                          /* TEXT */
                        ),
                        h.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "mm-mcard__dot",
                          title: Y.$t("需要我处理")
                        }, null, 8, cp)) : e.createCommentVNode("v-if", !0),
                        h.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-mcard__del",
                          disabled: s.value === h.id,
                          title: Y.$t("删除会议"),
                          "aria-label": Y.$t("删除会议"),
                          "data-test": `mm-meeting-delete-${h.id}`,
                          onClick: e.withModifiers((Q) => N(h), ["stop"])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(s.value === h.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, dp)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("span", mp, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(h.projectName) + " · " + e.toDisplayString(e.unref($t)(h.time)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["mm-tag", e.unref(bt)[h.status]])
                          },
                          e.toDisplayString(h.confirmText || e.unref(Ct)[h.status]),
                          3
                          /* TEXT, CLASS */
                        )
                      ])
                    ], 42, sp))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              ))),
              128
              /* KEYED_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock("div", ap, [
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
                  onClick: G[2] || (G[2] = (I) => g.value = !0)
                },
                e.toDisplayString(Y.$t("新建会议")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]))
          ]),
          k.value ? (e.openBlock(), e.createBlock(cu, {
            key: k.value,
            ref_key: "detailRef",
            ref: S,
            class: "mm-meetings__detail",
            "meeting-id": k.value,
            focus: b.value,
            onChanged: R,
            onRole: G[3] || (G[3] = (I) => u("role", I))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", up, [
            G[11] || (G[11] = e.createElementVNode(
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
      g.value ? (e.openBlock(), e.createBlock(Yu, {
        key: 1,
        onClose: G[4] || (G[4] = (I) => g.value = !1),
        onCreated: E
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), vp = /* @__PURE__ */ ue(pp, [["__scopeId", "data-v-b1d5d294"]]), kp = ["title"], gp = { class: "mm-pc__name" }, yp = { class: "mm-pc__dept" }, fp = /* @__PURE__ */ e.defineComponent({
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
        gp,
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
            yp,
            e.toDisplayString(l.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, kp));
  }
}), ot = /* @__PURE__ */ ue(fp, [["__scopeId", "data-v-4f4c03f2"]]), $p = {
  class: "mm-tt__head",
  "data-test": "mm-tt-head"
}, Np = { key: 0 }, Vp = {
  key: 0,
  class: "mm-tt__empty"
}, Ep = { class: "mm-tt__title" }, bp = { key: 0 }, hp = { class: "mm-tt__prog" }, _p = {
  key: 0,
  class: "mm-tt__ops"
}, Bp = ["data-test", "onClick"], Sp = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = r, u = e.computed(() => Fr(n.tasks));
    return (o, c) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        class: e.normalizeClass(["mm-tt", { ops: l.actions }])
      },
      [
        e.createCommentVNode(" 表头：各列可由调用方放筛选（任务页：任务名称 / 部门负责人 / 截止 / 状态） "),
        e.createElementVNode("div", $p, [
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
            Np,
            e.toDisplayString(o.$t("操作")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        u.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "p",
          Vp,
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
              e.createElementVNode("span", Ep, [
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
                    bp,
                    e.toDisplayString(o.$t("逾期 {n} 天", { n: a.overdueDays })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              ),
              e.createElementVNode("span", hp, [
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
                    class: e.normalizeClass(["mm-tag", e.unref(gl)(a)])
                  },
                  e.toDisplayString(e.unref(_t)(a)),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              l.actions ? (e.openBlock(), e.createElementBlock("span", _p, [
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
                ], 8, Bp)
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
}), wp = /* @__PURE__ */ ue(Sp, [["__scopeId", "data-v-ad92261a"]]), Dp = ["disabled", "aria-expanded", "aria-label", "title", "data-test"], Cp = { class: "mm-fm__k" }, Tp = { class: "mm-fm__v" }, Ip = { class: "mm-fm__k" }, Mp = ["data-test"], zp = ["aria-label", "dir", "data-test"], Ap = {
  key: 0,
  class: "mm-fm-pop__search"
}, jp = ["placeholder", "aria-label", "data-test"], Lp = ["aria-label"], Fp = { key: 0 }, Pp = ["aria-selected", "data-test"], Up = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Op = ["aria-selected", "title", "data-test", "onClick"], Rp = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, qp = {
  key: 1,
  class: "mm-fm-pop__none"
}, Hp = 8, gt = 6, Xe = 8, Kp = /* @__PURE__ */ e.defineComponent({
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
    const i = l, u = n, o = e.ref(!1), c = e.ref(""), a = e.ref(null), d = e.ref(null), s = e.ref(null), V = e.ref("ltr"), g = e.computed(() => i.options ? i.options.find((N) => N.id === i.modelValue) : void 0), k = e.computed(() => i.active !== void 0 ? i.active : !!i.modelValue), b = e.computed(() => i.options ? i.modelValue ? g.value?.label ?? i.modelValue : i.allText || t.t("全部") : i.value || i.allText || t.t("全部")), S = e.computed(() => k.value ? t.t("{label}：{value}", { label: i.label, value: b.value }) : i.label), p = e.computed(() => {
      const N = i.options ?? [], z = c.value.trim();
      return z ? N.filter((H) => yl(H.label, z)) : N;
    }), v = e.computed(() => s.value ? { top: `${s.value.top}px`, left: `${s.value.left}px`, maxHeight: `${s.value.maxH}px` } : { visibility: "hidden", top: "0px", left: "0px" });
    function y() {
      const N = a.value, z = d.value;
      if (!N || !z) return;
      const H = N.getBoundingClientRect(), Y = window.innerWidth, G = window.innerHeight, I = z.offsetWidth, h = z.scrollHeight;
      let oe = V.value === "rtl" ? H.right - I : H.left;
      oe = Math.min(Math.max(Xe, oe), Math.max(Xe, Y - I - Xe));
      const O = G - H.bottom - gt - Xe, q = H.top - gt - Xe, W = h > O && q > O, A = Math.max(120, W ? q : O), ae = W ? Math.max(Xe, H.top - gt - Math.min(h, A)) : H.bottom + gt;
      s.value = { top: Math.round(ae), left: Math.round(oe), maxH: Math.floor(A) };
    }
    function L() {
      const N = d.value;
      if (!N) return;
      N.querySelector('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: !0 });
    }
    async function j() {
      o.value || i.disabled || (V.value = a.value?.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(a.value ?? document.body).direction === "rtl" ? "rtl" : "ltr", c.value = "", s.value = null, o.value = !0, u("open"), await e.nextTick(), y(), await e.nextTick(), L(), document.addEventListener("mousedown", M, !0), document.addEventListener("keydown", R, !0), window.addEventListener("resize", y), window.addEventListener("scroll", _, !0));
    }
    function w(N = !0) {
      o.value && (o.value = !1, s.value = null, document.removeEventListener("mousedown", M, !0), document.removeEventListener("keydown", R, !0), window.removeEventListener("resize", y), window.removeEventListener("scroll", _, !0), u("close"), N && a.value?.focus({ preventScroll: !0 }));
    }
    function C() {
      o.value ? w() : j();
    }
    function M(N) {
      const z = N.target;
      z && (d.value?.contains(z) || a.value?.contains(z)) || w(!1);
    }
    function R(N) {
      N.key !== "Escape" || !o.value || (N.preventDefault(), N.stopPropagation(), w());
    }
    function _(N) {
      const z = N.target;
      z && d.value?.contains(z) || y();
    }
    function f(N) {
      u("update:modelValue", N), w();
    }
    function E(N) {
      if (N.key === "Escape") {
        N.preventDefault(), N.stopPropagation(), w();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(N.key)) return;
      const z = [...d.value?.querySelectorAll('[role="option"]') ?? []];
      if (!z.length || N.target?.tagName === "INPUT" && (N.key === "Home" || N.key === "End")) return;
      N.preventDefault();
      const Y = z.indexOf(document.activeElement), G = N.key === "Home" ? 0 : N.key === "End" ? z.length - 1 : N.key === "ArrowDown" ? Y < 0 ? 0 : Math.min(z.length - 1, Y + 1) : Y <= 0 ? 0 : Y - 1;
      z[G]?.focus();
    }
    return e.watch([p, () => i.value], () => {
      o.value && e.nextTick(y);
    }), e.watch(() => i.disabled, (N) => {
      N && w(!1);
    }), e.onBeforeUnmount(() => w(!1)), r({ close: w, show: j }), (N, z) => (e.openBlock(), e.createElementBlock(
      "span",
      {
        class: e.normalizeClass(["mm-fm", [l.variant, { on: k.value, open: o.value }]])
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
          title: l.hint ? k.value ? `${l.hint}
${S.value}` : l.hint : S.value,
          "data-test": l.dataTest,
          onClick: C
        }, [
          l.variant === "chip" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode(
                "span",
                Cp,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Tp,
                e.toDisplayString(b.value),
                1
                /* TEXT */
              ),
              z[2] || (z[2] = e.createElementVNode(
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
                Ip,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              k.value ? (e.openBlock(), e.createElementBlock("span", {
                key: 0,
                class: "mm-fm__badge",
                "data-test": `${l.dataTest}-value`
              }, e.toDisplayString(b.value), 9, Mp)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(k.value ? "ri-filter-3-fill" : "ri-filter-3-line"),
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
        ], 8, Dp),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            ref_key: "popEl",
            ref: d,
            class: "mm-fm-pop",
            role: "dialog",
            "aria-label": l.label,
            style: e.normalizeStyle(v.value),
            dir: V.value,
            "data-test": `${l.dataTest}-pop`,
            onKeydown: E
          }, [
            l.options ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                l.options.length > Hp ? (e.openBlock(), e.createElementBlock("label", Ap, [
                  z[3] || (z[3] = e.createElementVNode(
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
                    "onUpdate:modelValue": z[0] || (z[0] = (H) => c.value = H),
                    type: "search",
                    placeholder: N.$t("搜索"),
                    "aria-label": N.$t("搜索"),
                    "data-test": `${l.dataTest}-search`
                  }, null, 8, jp), [
                    [e.vModelText, c.value]
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  class: "mm-fm-pop__list",
                  role: "listbox",
                  "aria-label": l.label
                }, [
                  c.value.trim() ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("li", Fp, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "option",
                      class: e.normalizeClass(["mm-fm-pop__opt", { on: !l.modelValue }]),
                      "aria-selected": !l.modelValue,
                      "data-test": `${l.dataTest}-opt-all`,
                      onClick: z[1] || (z[1] = (H) => f(""))
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.allText || N.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      l.modelValue ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", Up))
                    ], 10, Pp)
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
                        onClick: (Y) => f(H.id)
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
                        l.modelValue === H.id ? (e.openBlock(), e.createElementBlock("i", Rp)) : e.createCommentVNode("v-if", !0)
                      ], 10, Op)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, Lp),
                c.value.trim() && !p.value.length ? (e.openBlock(), e.createElementBlock(
                  "p",
                  qp,
                  e.toDisplayString(N.$t("没有匹配的选项")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.renderSlot(N.$slots, "default", {
              key: 1,
              close: w
            }, void 0, !0)
          ], 44, zp)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), Ge = /* @__PURE__ */ ue(Kp, [["__scopeId", "data-v-76f85d7e"]]), Wp = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, Gp = {
  key: 0,
  class: "ss-note danger"
}, Yp = { class: "mm-ob__title" }, Jp = { class: "ss-chip" }, Qp = { class: "mm-ob__sides" }, Xp = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, Zp = {
  key: 0,
  class: "strong"
}, xp = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, ev = {
  key: 0,
  class: "strong"
}, tv = {
  key: 1,
  class: "muted"
}, lv = { key: 2 }, nv = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, av = { class: "sub" }, ov = { class: "mm-ob__btns" }, sv = ["disabled"], rv = ["disabled"], iv = ["disabled"], cv = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, dv = { class: "sub" }, mv = { class: "mm-ob__btns" }, uv = ["disabled"], pv = ["disabled"], vv = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, kv = { class: "sub" }, gv = { class: "mm-ob__btns" }, yv = ["disabled"], fv = ["disabled"], $v = ["disabled"], Nv = {
  key: 3,
  class: "ss-note info"
}, Vv = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, Ev = { class: "ss-muted" }, bv = { class: "ss-field" }, hv = { class: "ss-field" }, _v = { class: "ss-field" }, Bv = { class: "ss-field" }, Sv = ["placeholder"], wv = { class: "ss-actions" }, Dv = ["disabled"], Cv = {
  key: 2,
  class: "ss-empty"
}, Tv = {
  key: 3,
  class: "mm-ob__hist"
}, Iv = { class: "ss-chip" }, Mv = { class: "mm-ob__log" }, zv = {
  key: 0,
  class: "ss-muted"
}, Av = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, jv = /* @__PURE__ */ e.defineComponent({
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
    }, o = ze.useDialog(), c = $e.useNotificationStore(), a = e.ref(!1), d = e.ref(""), s = e.ref(""), V = e.ref(""), g = e.reactive({ title: "", standard: "", due: "" }), k = e.computed(() => Ke(n.task) ? n.task.objection : null), b = e.computed(() => Lt(n.names, k.value?.raisedBy, n.task.assigneeName)), S = e.computed(() => {
      const _ = k.value?.review;
      return _ ? _.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), p = e.computed(() => !!(n.can.review || n.can.reply || n.can.escalate || n.can.arbitrate)), v = e.computed(() => {
      const _ = k.value?.stage;
      return _ === "review" ? t.t("等待任务负责人 {name} 复核", { name: n.task.ownerName }) : _ === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: b.value }) : _ === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), y = e.computed(() => [...n.task.objectionHistory ?? []].sort((_, f) => (f.resolvedAt || f.raisedAt) - (_.resolvedAt || _.raisedAt))), L = e.computed(() => Rr(n.task.events));
    e.watch(() => [n.task.id, k.value?.stage], () => {
      s.value = "", d.value = "";
    });
    function j(_) {
      Object.assign(g, Kr(n.task)), V.value = "", s.value = _;
    }
    async function w(_, f, E) {
      a.value = !0, d.value = "";
      try {
        return await ne(_, f), c.success(E), s.value = "", i("changed"), !0;
      } catch (N) {
        return d.value = se.errorMessage(N), !1;
      } finally {
        a.value = !1;
      }
    }
    async function C() {
      const _ = n.task.id, f = V.value.trim(), E = Hr(g, n.task);
      switch (s.value) {
        case "review_adopt":
          await w("task.objection.review", { id: _, decision: "adopt", note: f, changes: E }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await w("task.objection.review", { id: _, decision: "reject", note: f }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await w("task.objection.arbitrate", { id: _, decision: "keep", note: f }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await w("task.objection.arbitrate", { id: _, decision: "adjust", note: f, changes: E }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function M(_) {
      await o.confirm(_ === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await w("task.objection.reply", { id: n.task.id, decision: _ }, _ === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function R(_) {
      const f = await o.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (f === null) return;
      const E = f.trim() || t.t("删除该任务");
      _ === "review" ? await w("task.objection.review", { id: n.task.id, decision: "adopt", note: E, changes: { cancel: !0 } }, t.t("任务已删除")) : await w("task.objection.arbitrate", { id: n.task.id, decision: "adjust", note: E, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (_, f) => (e.openBlock(), e.createElementBlock("div", Wp, [
      d.value ? (e.openBlock(), e.createElementBlock("p", Gp, [
        f[13] || (f[13] = e.createElementVNode(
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
      k.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", Yp, [
            e.createTextVNode(
              e.toDisplayString(_.$t("当前分歧：{t}", { t: e.unref(At)[k.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Jp,
              e.toDisplayString(k.value.kind === "change" ? _.$t("执行中申请变更") : _.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Qp, [
            e.createElementVNode("article", Xp, [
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
                  e.toDisplayString(_.$t("部门负责人")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(k.value.reason),
                1
                /* TEXT */
              ),
              k.value.suggestion || k.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", Zp, [
                e.createTextVNode(
                  e.toDisplayString(k.value.suggestion),
                  1
                  /* TEXT */
                ),
                k.value.suggestedDue ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(k.value.suggestion ? _.$t("，") : "") + e.toDisplayString(_.$t("建议截止调整为 {d}", { d: e.unref(Pt)(k.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(et)(k.value.raisedAt)),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("article", xp, [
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
              k.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                ev,
                e.toDisplayString(k.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                tv,
                e.toDisplayString(_.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              k.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                lv,
                e.toDisplayString(e.unref(et)(k.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          l.can.review ? (e.openBlock(), e.createElementBlock("section", nv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(_.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              av,
              e.toDisplayString(_.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", ov, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-reject",
                onClick: f[0] || (f[0] = (E) => j("review_reject"))
              }, e.toDisplayString(_.$t("驳回并说明")), 9, sv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adopt",
                onClick: f[1] || (f[1] = (E) => j("review_adopt"))
              }, e.toDisplayString(_.$t("采纳并调整")), 9, rv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-review",
              onClick: f[2] || (f[2] = (E) => R("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(_.$t("更多：删除该任务")) + " ",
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
            ], 8, iv)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          l.can.reply || l.can.escalate ? (e.openBlock(), e.createElementBlock("section", cv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(_.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              dv,
              e.toDisplayString(_.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", mv, [
              l.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-accept-reject",
                onClick: f[3] || (f[3] = (E) => M("accept"))
              }, e.toDisplayString(_.$t("接受驳回")), 9, uv)) : e.createCommentVNode("v-if", !0),
              l.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-escalate",
                onClick: f[4] || (f[4] = (E) => M("escalate"))
              }, e.toDisplayString(_.$t("提交裁决")), 9, pv)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          l.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", vv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(_.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              kv,
              e.toDisplayString(_.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", gv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-keep",
                onClick: f[5] || (f[5] = (E) => j("arb_keep"))
              }, e.toDisplayString(_.$t("维持原方案")), 9, yv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adjust",
                onClick: f[6] || (f[6] = (E) => j("arb_adjust"))
              }, e.toDisplayString(_.$t("按异议调整")), 9, fv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: f[7] || (f[7] = (E) => R("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(_.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              f[15] || (f[15] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, $v)
          ])) : e.createCommentVNode("v-if", !0),
          p.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Nv, [
            f[16] || (f[16] = e.createElementVNode(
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
          s.value ? (e.openBlock(), e.createElementBlock("section", Vv, [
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
                  Ev,
                  e.toDisplayString(_.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", bv, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(_.$t("任务标题")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": f[8] || (f[8] = (E) => g.title = E),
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
                e.createElementVNode("label", hv, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(_.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": f[9] || (f[9] = (E) => g.standard = E),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, g.standard]
                  ])
                ]),
                e.createElementVNode("label", _v, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(_.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": f[10] || (f[10] = (E) => g.due = E),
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
            e.createElementVNode("label", Bv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(s.value === "review_reject" ? _.$t("驳回理由") : _.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": f[11] || (f[11] = (E) => V.value = E),
                rows: "3",
                placeholder: s.value === "review_reject" ? _.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, Sv), [
                [e.vModelText, V.value]
              ])
            ]),
            e.createElementVNode("div", wv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: a.value || s.value === "review_reject" && !V.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: C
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
                  e.toDisplayString(_.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, Dv),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: f[12] || (f[12] = (E) => s.value = "")
                },
                e.toDisplayString(_.$t("取消")),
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
        Cv,
        e.toDisplayString(_.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      y.value.length ? (e.openBlock(), e.createElementBlock("section", Tv, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(_.$t("以往的异议")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(y.value, (E) => (e.openBlock(), e.createElementBlock("li", {
              key: E.id
            }, [
              e.createElementVNode(
                "span",
                Iv,
                e.toDisplayString(E.kind === "change" ? _.$t("变更申请") : _.$t("异议")) + " · " + e.toDisplayString(e.unref(At)[E.target]),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(E.reason),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", E.outcome === "adopted" || E.outcome === "adjusted" ? "ok" : E.outcome === "cancelled" ? "bad" : ""])
                },
                e.toDisplayString(e.unref(qr)(E.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(et)(E.resolvedAt || E.raisedAt)),
                1
                /* TEXT */
              )
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", Mv, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(_.$t("变更记录")),
          1
          /* TEXT */
        ),
        L.value.length ? (e.openBlock(), e.createElementBlock("ol", Av, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(L.value, (E, N) => (e.openBlock(), e.createElementBlock("li", { key: N }, [
              f[17] || (f[17] = e.createElementVNode(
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
                    e.toDisplayString(e.unref(Lt)(l.names, E.by, E.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Or)(E)),
                    1
                    /* TEXT */
                  ),
                  E.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(_.$t("：")) + e.toDisplayString(E.note),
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
                  e.toDisplayString(e.unref(et)(E.at)),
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
          zv,
          e.toDisplayString(_.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Lv = /* @__PURE__ */ ue(jv, [["__scopeId", "data-v-16692f6c"]]), Fv = ["aria-label"], Pv = ["aria-label"], Uv = {
  key: 0,
  class: "mm-td__loading"
}, Ov = {
  key: 1,
  class: "ss-note danger"
}, Rv = { class: "mm-td__head" }, qv = { class: "mm-td__meta" }, Hv = {
  class: "mm-td__tabs",
  role: "tablist"
}, Kv = ["aria-selected", "data-test", "onClick"], Wv = ["aria-label"], Gv = { class: "mm-td__body" }, Yv = {
  key: 0,
  class: "mm-td__dl"
}, Jv = { class: "pre" }, Qv = { class: "pre" }, Xv = { class: "mm-td__prog" }, Zv = { class: "mm-td__log" }, xv = {
  key: 0,
  class: "ss-empty"
}, ek = {
  key: 1,
  class: "mm-tl"
}, tk = {
  key: 0,
  class: "mm-tl__note"
}, lk = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, nk = { class: "mm-td__range" }, ak = { class: "mm-td__status" }, ok = { class: "mm-tag brand" }, sk = { class: "ss-field" }, rk = ["placeholder"], ik = { class: "ss-actions" }, ck = ["disabled"], dk = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, mk = { class: "ss-muted" }, uk = { class: "ss-field" }, pk = ["placeholder"], vk = { class: "ss-actions" }, kk = ["disabled"], gk = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, yk = { class: "ss-muted" }, fk = ["aria-label"], $k = ["value"], Nk = { class: "ss-field" }, Vk = ["placeholder"], Ek = { class: "ss-field" }, bk = ["placeholder"], hk = {
  key: 0,
  class: "ss-field"
}, _k = ["min"], Bk = { class: "ss-actions" }, Sk = ["disabled"], wk = {
  key: 0,
  class: "mm-td__foot"
}, Dk = ["disabled"], Ck = ["disabled"], Tk = ["disabled"], Ik = ["disabled"], Mk = ["disabled"], zk = /* @__PURE__ */ e.defineComponent({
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
    ], o = $e.useNotificationStore(), c = e.ref(null), a = e.ref(!1), d = e.ref(!1), s = e.ref(""), V = e.ref("detail"), g = e.ref(""), k = e.reactive({ percent: 0, note: "" }), b = e.ref(""), S = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), p = e.computed(() => c.value?.task ?? null), v = e.computed(() => c.value?.can ?? {}), y = e.computed(() => !!p.value && Ke(p.value)), L = e.computed(() => !!(v.value.accept || v.value.object || v.value.progress || v.value.complete || v.value.change)), j = e.computed(() => [...p.value?.progressLog ?? []].sort((I, h) => h.at - I.at)), w = e.computed(() => v.value.object ? t.t("提出异议") : t.t("申请变更")), C = (I) => I === "done" ? "ok" : I === "in_progress" ? "brand" : I === "to_accept" ? "warn" : "";
    let M = 0, R = !1;
    e.onBeforeUnmount(() => {
      R = !0;
    });
    async function _(I) {
      const h = n.taskId;
      if (!h) return;
      const Q = ++M;
      a.value = !0, s.value = "";
      try {
        const oe = await ne("task.get", { id: h });
        if (R || Q !== M || h !== n.taskId) return;
        c.value = oe, i("role", Gr(oe.task, ve.value?.me.person?.id, oe.project?.ownerId, oe.can)), I && (V.value = Wr(oe.task, oe.can), g.value = "");
      } catch (oe) {
        if (R || Q !== M) return;
        s.value = se.errorMessage(oe), I && (c.value = null);
      } finally {
        !R && Q === M && (a.value = !1);
      }
    }
    e.watch(() => n.taskId, () => {
      c.value = null, g.value = "", s.value = "", _(!0);
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      _(!1);
    });
    function f(I) {
      const h = p.value;
      h && (I === "progress" && Object.assign(k, { percent: qe(h.percent), note: "" }), I === "complete" && (b.value = ""), I === "raise" && Object.assign(S, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), g.value = I);
    }
    async function E(I, h, Q) {
      if (d.value) return;
      const oe = n.taskId;
      d.value = !0, s.value = "";
      try {
        if (await ne(I, h), R) return;
        o.success(Q), g.value = "", n.taskId === oe ? await N() : i("changed");
      } catch (O) {
        !R && n.taskId === oe && (s.value = se.errorMessage(O));
      } finally {
        R || (d.value = !1);
      }
    }
    async function N() {
      await _(!1), i("changed");
    }
    function z() {
      return E("task.accept", { id: n.taskId }, t.t("已接收任务"));
    }
    function H() {
      const I = Math.max(0, Math.min(100, Math.round(Number(k.percent) || 0)));
      return E("task.progress", { id: n.taskId, percent: I, note: k.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function Y() {
      return E("task.complete", { id: n.taskId, note: b.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function G() {
      const I = {
        id: n.taskId,
        target: S.target,
        reason: S.reason.trim(),
        suggestion: S.suggestion.trim()
      };
      return S.target === "time" && S.suggestedDue && (I.suggestedDue = S.suggestedDue), E("task.objection.raise", I, t.t("已提交，等待任务负责人复核")).then(() => {
        s.value || (V.value = "objection");
      });
    }
    return (I, h) => (e.openBlock(), e.createElementBlock("aside", {
      class: e.normalizeClass(["mm-td", { flat: l.inDialog }]),
      "aria-label": I.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": I.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: h[0] || (h[0] = (Q) => i("close"))
      }, [...h[18] || (h[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, Pv),
      a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", Uv, [
        h[19] || (h[19] = e.createElementVNode(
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
      s.value ? (e.openBlock(), e.createElementBlock("p", Ov, [
        h[20] || (h[20] = e.createElementVNode(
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
          e.createElementVNode("header", Rv, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(gl)(p.value)]),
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
            e.createElementVNode("p", qv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(p.value.deptName) + " · " + e.toDisplayString(p.value.assigneeName),
                1
                /* TEXT */
              ),
              h[21] || (h[21] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(I.$t("任务负责人 {name}", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              h[22] || (h[22] = e.createElementVNode(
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
                    e.toDisplayString(I.$t("截止 {d}", { d: e.unref(Pt)(p.value.due) })),
                    1
                    /* TEXT */
                  ),
                  y.value ? (e.openBlock(), e.createElementBlock(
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
                  p.value.overdue && p.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(I.$t("逾期 {n} 天", { n: p.value.overdueDays })),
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
          e.createElementVNode("nav", Hv, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(u, (Q) => e.createElementVNode("button", {
                key: Q.key,
                type: "button",
                role: "tab",
                "aria-selected": V.value === Q.key,
                class: e.normalizeClass({ on: V.value === Q.key }),
                "data-test": `mm-td-tab-${Q.key}`,
                onClick: (oe) => V.value = Q.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(Q.title),
                  1
                  /* TEXT */
                ),
                Q.key === "objection" && y.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": I.$t("有处理中的异议")
                }, null, 8, Wv)) : e.createCommentVNode("v-if", !0)
              ], 10, Kv)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Gv, [
            e.createCommentVNode(" 详情 "),
            V.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", Yv, [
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
                    onClick: h[1] || (h[1] = (Q) => e.unref(Be)({ kind: "meeting", id: p.value.meetingId }))
                  },
                  e.toDisplayString(p.value.meetingTitle || "—"),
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
                    onClick: h[2] || (h[2] = (Q) => e.unref(Be)({ kind: "project", id: p.value.projectId }))
                  },
                  e.toDisplayString(p.value.projectName || "—"),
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
                e.createVNode(ot, {
                  name: p.value.assigneeName,
                  dept: p.value.deptName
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
                e.createVNode(ot, {
                  name: p.value.ownerName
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
                Jv,
                e.toDisplayString(p.value.title),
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
                Qv,
                e.toDisplayString(p.value.standard || "—"),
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
                        e.toDisplayString(I.$t("（逾期 {n} 天）", { n: p.value.overdueDays })),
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
              e.createElementVNode("dd", Xv, [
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
                e.toDisplayString(I.$t("下发时间")),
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
                    e.toDisplayString(I.$t("接收时间")),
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
                    e.toDisplayString(I.$t("完成于")),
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
            ])) : V.value === "progress" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createCommentVNode(" 进度记录 "),
                e.createElementVNode("div", Zv, [
                  j.value.length ? (e.openBlock(), e.createElementBlock("ol", ek, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(j.value, (Q, oe) => (e.openBlock(), e.createElementBlock("li", { key: oe }, [
                        h[23] || (h[23] = e.createElementVNode(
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
                              e.toDisplayString(e.unref(Lt)(c.value.names, Q.by, Q.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(I.$t("更新进度到 {n}%", { n: e.unref(qe)(Q.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", C(Q.status)])
                              },
                              e.toDisplayString(e.unref(at)[Q.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          Q.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            tk,
                            e.toDisplayString(Q.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(et)(Q.at)),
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
                    xv,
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
                e.createVNode(Lv, {
                  task: p.value,
                  can: c.value.can,
                  names: c.value.names,
                  onChanged: N
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            g.value === "progress" ? (e.openBlock(), e.createElementBlock("section", lk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(I.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", nk, [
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
                    "onUpdate:modelValue": h[3] || (h[3] = (Q) => k.percent = Q),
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
                    k.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": h[4] || (h[4] = (Q) => k.percent = Q),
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
                    k.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                h[24] || (h[24] = e.createElementVNode(
                  "em",
                  null,
                  "%",
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("p", ak, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  ok,
                  e.toDisplayString(e.unref(at).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(p.value.status === "not_started" ? I.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : I.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", sk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": h[5] || (h[5] = (Q) => k.note = Q),
                  rows: "3",
                  placeholder: I.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, rk), [
                  [e.vModelText, k.note]
                ])
              ]),
              e.createElementVNode("div", ik, [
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
                    e.toDisplayString(I.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, ck),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: h[6] || (h[6] = (Q) => g.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            g.value === "complete" ? (e.openBlock(), e.createElementBlock("section", dk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(I.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                mk,
                e.toDisplayString(I.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", uk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": h[7] || (h[7] = (Q) => b.value = Q),
                  rows: "3",
                  placeholder: I.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, pk), [
                  [e.vModelText, b.value]
                ])
              ]),
              e.createElementVNode("div", vk, [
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
                    e.toDisplayString(I.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, kk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: h[8] || (h[8] = (Q) => g.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            g.value === "raise" ? (e.openBlock(), e.createElementBlock("section", gk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(w.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                yk,
                e.toDisplayString(I.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: p.value.ownerName })),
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
                  e.renderList(e.unref(At), (Q, oe) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: oe,
                      class: e.normalizeClass({ on: S.target === oe })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": h[9] || (h[9] = (O) => S.target = O),
                        type: "radio",
                        value: oe
                      }, null, 8, $k), [
                        [e.vModelRadio, S.target]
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
              ], 8, fk),
              e.createElementVNode("label", Nk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": h[10] || (h[10] = (Q) => S.reason = Q),
                  rows: "3",
                  placeholder: I.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, Vk), [
                  [e.vModelText, S.reason]
                ])
              ]),
              e.createElementVNode("label", Ek, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": h[11] || (h[11] = (Q) => S.suggestion = Q),
                  rows: "2",
                  placeholder: I.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, bk), [
                  [e.vModelText, S.suggestion]
                ])
              ]),
              S.target === "time" ? (e.openBlock(), e.createElementBlock("label", hk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": h[12] || (h[12] = (Q) => S.suggestedDue = Q),
                  type: "date",
                  min: e.unref(Vl)(),
                  "data-test": "mm-raise-due"
                }, null, 8, _k), [
                  [e.vModelText, S.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Bk, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value || !S.reason.trim() || !S.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: G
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
                ], 8, Sk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: h[13] || (h[13] = (Q) => g.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          L.value && !g.value ? (e.openBlock(), e.createElementBlock("footer", wk, [
            v.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-accept",
              onClick: z
            }, [
              h[25] || (h[25] = e.createElementVNode(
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
            ], 8, Dk)) : e.createCommentVNode("v-if", !0),
            v.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-object",
              onClick: h[14] || (h[14] = (Q) => f("raise"))
            }, [
              h[26] || (h[26] = e.createElementVNode(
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
            ], 8, Ck)) : e.createCommentVNode("v-if", !0),
            v.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-progress",
              onClick: h[15] || (h[15] = (Q) => f("progress"))
            }, [
              h[27] || (h[27] = e.createElementVNode(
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
            ], 8, Tk)) : e.createCommentVNode("v-if", !0),
            v.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-complete",
              onClick: h[16] || (h[16] = (Q) => f("complete"))
            }, [
              h[28] || (h[28] = e.createElementVNode(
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
            ], 8, Ik)) : e.createCommentVNode("v-if", !0),
            v.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: d.value,
              "data-test": "mm-task-change",
              onClick: h[17] || (h[17] = (Q) => f("raise"))
            }, [
              h[29] || (h[29] = e.createElementVNode(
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
            ], 8, Mk)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Fv));
  }
}), Ak = /* @__PURE__ */ ue(zk, [["__scopeId", "data-v-65cdd2a9"]]), jk = ["aria-label"], Lk = /* @__PURE__ */ e.defineComponent({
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
          onMousedown: s[3] || (s[3] = e.withModifiers((V) => u.value = !0, ["self"])),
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
            e.createVNode(Ak, {
              "task-id": l.taskId,
              "refresh-seq": l.refreshSeq,
              "in-dialog": "",
              onClose: s[0] || (s[0] = (V) => n("close")),
              onChanged: s[1] || (s[1] = (V) => n("changed")),
              onRole: s[2] || (s[2] = (V) => n("role", V))
            }, null, 8, ["task-id", "refresh-seq"])
          ], 8, jk)
        ],
        32
        /* NEED_HYDRATION */
      )
    ]));
  }
}), Fk = /* @__PURE__ */ ue(Lk, [["__scopeId", "data-v-669c4a70"]]), Pk = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, Uk = { class: "mm-pagehead" }, Ok = {
  key: 0,
  class: "ss-note danger"
}, Rk = { class: "mm-tasks__card" }, qk = { class: "mm-tasks__main" }, Hk = {
  class: "mm-tasks__bar",
  "data-test": "mm-tasks-filters"
}, Kk = ["aria-label"], Wk = ["aria-selected", "title", "data-test", "onClick"], Gk = ["disabled", "aria-label", "title"], Yk = {
  key: 0,
  class: "mm-tasks__hint",
  "data-test": "mm-tasks-due-hidden"
}, Jk = { class: "mm-fm-pop__field" }, Qk = ["placeholder", "aria-label"], Xk = { class: "mm-fm-pop__foot" }, Zk = ["aria-label"], xk = ["aria-selected", "data-test", "onClick"], eg = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, tg = { class: "mm-fm-pop__cap" }, lg = ["aria-label"], ng = ["max", "aria-label"], ag = ["min", "aria-label"], og = /* @__PURE__ */ e.defineComponent({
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
      { key: "since7", label: t.t("近 7 天起"), days: 7 },
      { key: "last7", label: t.t("近 7 天"), days: 7 },
      { key: "last30", label: t.t("近 30 天"), days: 30 },
      { key: "next7", label: t.t("未来 7 天"), days: -7 },
      { key: "next30", label: t.t("未来 30 天"), days: -30 },
      { key: "any", label: t.t("不限"), days: 0 }
    ];
    function c(q) {
      const W = o.find((A) => A.key === q);
      return W ? W.key === "any" ? { dueFrom: "", dueTo: "" } : W.key === "since7" ? { dueFrom: tl(W.days).dueFrom, dueTo: "" } : tl(W.days) : null;
    }
    function a() {
      return { projectId: "", meetingId: "", name: "", assigneeId: "", ownerId: "", status: "", ...c("since7") };
    }
    const d = e.ref("all"), s = e.reactive(a()), V = e.ref([]), g = e.ref(""), k = e.ref(0), b = e.ref(!1), S = e.ref(!1), p = e.ref(""), v = n, y = e.computed(() => ({ projects: L.value, ...Pr(V.value, s) })), L = e.computed(() => {
      const q = /* @__PURE__ */ new Map();
      for (const W of V.value) {
        const A = q.get(W.projectId) ?? { id: W.projectId, label: W.projectName || W.projectId, count: 0 };
        A.count += 1, q.set(W.projectId, A);
      }
      return [...q.values()];
    }), j = e.computed(() => Bt(V.value, s)), w = e.computed(() => !s.dueFrom && !s.dueTo ? 0 : Bt(V.value, s, ["due"]).length - j.value.length), C = e.computed({
      get() {
        const q = o.find((W) => {
          const A = c(W.key);
          return A.dueFrom === s.dueFrom && A.dueTo === s.dueTo;
        });
        return q ? q.key : "custom";
      },
      set(q) {
        const W = c(q);
        W && Object.assign(s, W);
      }
    }), M = e.computed(() => {
      const q = o.find((ae) => ae.key === C.value);
      if (q) return q.label;
      const W = `${(/* @__PURE__ */ new Date()).getFullYear()}-`, A = (ae) => ae.startsWith(W) ? ae.slice(W.length) : ae;
      return `${s.dueFrom ? A(s.dueFrom) : "…"} ~ ${s.dueTo ? A(s.dueTo) : "…"}`;
    }), R = e.computed(() => JSON.stringify(s) !== JSON.stringify(a())), _ = e.computed(() => b.value && !S.value ? t.t("加载中…") : V.value.length ? t.t("没有符合筛选条件的任务") : u[d.value]);
    function f() {
      Object.assign(s, a());
    }
    e.watch(y, (q) => {
      s.projectId && !q.projects.some((W) => W.id === s.projectId) && (s.projectId = ""), s.meetingId && !q.meetings.some((W) => W.id === s.meetingId) && (s.meetingId = ""), s.assigneeId && !q.assignees.some((W) => W.id === s.assigneeId) && (s.assigneeId = ""), s.ownerId && !q.owners.some((W) => W.id === s.ownerId) && (s.ownerId = ""), s.status && !q.statuses.some((W) => W.id === s.status) && (s.status = "");
    });
    let E = 0;
    async function N() {
      const q = ++E;
      b.value = !0;
      try {
        const W = await ne("task.list", { view: d.value });
        if (q !== E) return;
        V.value = Array.isArray(W) ? W : [], S.value = !0, p.value = "";
      } catch (W) {
        q === E && (p.value = se.errorMessage(W));
      } finally {
        q === E && (b.value = !1);
      }
    }
    async function z() {
      k.value += 1, await N();
    }
    e.watch(d, () => {
      N();
    });
    function H(q) {
      Vt.value = q, v("role", q);
    }
    e.watch(g, (q) => {
      q || H("");
    });
    function Y() {
      const q = Fe.value;
      q.tab !== "tasks" || q.link?.kind !== "task" || (g.value = q.link.id);
    }
    e.watch(() => Fe.value.seq, Y);
    let G = null, I = null, h = 0;
    function Q() {
      G && clearTimeout(G), G = setTimeout(() => {
        G = null, h = Date.now(), z();
      }, 250);
    }
    function oe() {
      G || Date.now() - h < 800 || Q();
    }
    r({ refresh: oe });
    let O = !1;
    return e.onMounted(async () => {
      Y(), h = Date.now(), await z(), !O && (I = Re((q) => {
        q.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(q.scope) || Q();
      }));
    }), e.onBeforeUnmount(() => {
      O = !0, I?.(), I = null, G && clearTimeout(G), Vt.value = "";
    }), (q, W) => (e.openBlock(), e.createElementBlock("div", Pk, [
      e.createElementVNode("header", Uk, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(q.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(q.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        )
      ]),
      p.value ? (e.openBlock(), e.createElementBlock("p", Ok, [
        W[13] || (W[13] = e.createElementVNode(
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
      e.createElementVNode("section", Rk, [
        e.createElementVNode("div", qk, [
          e.createCommentVNode(`
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        `),
          e.createElementVNode("div", Hk, [
            e.createElementVNode("div", {
              class: "mm-seg",
              role: "tablist",
              "aria-label": q.$t("任务视图")
            }, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (A) => e.createElementVNode("button", {
                  key: A.key,
                  type: "button",
                  role: "tab",
                  "aria-selected": d.value === A.key,
                  class: e.normalizeClass({ on: d.value === A.key }),
                  title: A.hint,
                  "data-test": `mm-tasks-view-${A.key}`,
                  onClick: (ae) => d.value = A.key
                }, e.toDisplayString(A.title), 11, Wk)),
                64
                /* STABLE_FRAGMENT */
              ))
            ], 8, Kk),
            e.createVNode(Ge, {
              modelValue: s.projectId,
              "onUpdate:modelValue": W[0] || (W[0] = (A) => s.projectId = A),
              label: q.$t("项目"),
              options: y.value.projects,
              "data-test": "mm-tasks-project"
            }, null, 8, ["modelValue", "label", "options"]),
            e.createVNode(Ge, {
              modelValue: s.meetingId,
              "onUpdate:modelValue": W[1] || (W[1] = (A) => s.meetingId = A),
              label: q.$t("会议"),
              options: y.value.meetings,
              disabled: !y.value.meetings.length,
              "data-test": "mm-tasks-meeting"
            }, null, 8, ["modelValue", "label", "options", "disabled"]),
            e.createVNode(Ge, {
              modelValue: s.ownerId,
              "onUpdate:modelValue": W[2] || (W[2] = (A) => s.ownerId = A),
              label: q.$t("派发人"),
              options: y.value.owners,
              disabled: !y.value.owners.length,
              hint: q.$t("任务负责人（确认方案、把任务派发出去的人）"),
              "data-test": "mm-tasks-owner"
            }, null, 8, ["modelValue", "label", "options", "disabled", "hint"]),
            R.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link mm-tasks__reset",
              "data-test": "mm-tasks-reset",
              onClick: f
            }, [
              W[14] || (W[14] = e.createElementVNode(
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
                e.toDisplayString(q.$t("重置")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            W[15] || (W[15] = e.createElementVNode(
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
              "aria-label": q.$t("刷新"),
              title: q.$t("刷新"),
              onClick: z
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
            ], 8, Gk)
          ]),
          w.value ? (e.openBlock(), e.createElementBlock("p", Yk, [
            W[16] || (W[16] = e.createElementVNode(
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
              e.toDisplayString(q.$t("另有 {n} 项任务的截止日期不在所选范围", { n: w.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                "data-test": "mm-tasks-due-clear",
                onClick: W[3] || (W[3] = (A) => C.value = "any")
              },
              e.toDisplayString(q.$t("不限日期")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createVNode(wp, {
            tasks: j.value,
            "selected-id": g.value,
            actions: "",
            "empty-text": _.value,
            onSelect: W[10] || (W[10] = (A) => g.value = A.id),
            onView: W[11] || (W[11] = (A) => g.value = A.id)
          }, {
            "head-title": e.withCtx(() => [
              e.createVNode(Ge, {
                variant: "head",
                label: q.$t("任务"),
                active: !!s.name.trim(),
                value: s.name.trim(),
                "data-test": "mm-tasks-name-filter"
              }, {
                default: e.withCtx(() => [
                  e.createElementVNode("label", Jk, [
                    W[17] || (W[17] = e.createElementVNode(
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
                      "onUpdate:modelValue": W[4] || (W[4] = (A) => s.name = A),
                      type: "search",
                      placeholder: q.$t("任务名称（支持模糊匹配）"),
                      "aria-label": q.$t("任务名称"),
                      "data-test": "mm-tasks-name"
                    }, null, 8, Qk), [
                      [e.vModelText, s.name]
                    ])
                  ]),
                  e.createElementVNode("p", Xk, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(q.$t("连续片段、空格分开的几个词、按顺序出现的字都能找到")),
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
                        onClick: W[5] || (W[5] = (A) => s.name = "")
                      },
                      e.toDisplayString(q.$t("清除")),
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
                modelValue: s.assigneeId,
                "onUpdate:modelValue": W[6] || (W[6] = (A) => s.assigneeId = A),
                variant: "head",
                label: q.$t("部门负责人"),
                options: y.value.assignees,
                hint: q.$t("部门负责人（接收并执行任务的人）"),
                "data-test": "mm-tasks-assignee"
              }, null, 8, ["modelValue", "label", "options", "hint"])
            ]),
            "head-due": e.withCtx(() => [
              e.createVNode(Ge, {
                variant: "head",
                label: q.$t("截止"),
                active: !!(s.dueFrom || s.dueTo),
                value: M.value,
                "data-test": "mm-tasks-due"
              }, {
                default: e.withCtx(({ close: A }) => [
                  e.createElementVNode("ul", {
                    class: "mm-fm-pop__list",
                    role: "listbox",
                    "aria-label": q.$t("截止日期范围")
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
                          class: e.normalizeClass(["mm-fm-pop__opt", { on: C.value === ae.key }]),
                          "aria-selected": C.value === ae.key,
                          "data-test": `mm-tasks-due-preset-${ae.key}`,
                          onClick: ($) => {
                            C.value = ae.key, A();
                          }
                        }, [
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(ae.label),
                            1
                            /* TEXT */
                          ),
                          C.value === ae.key ? (e.openBlock(), e.createElementBlock("i", eg)) : e.createCommentVNode("v-if", !0)
                        ], 10, xk)
                      ])),
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ], 8, Zk),
                  W[18] || (W[18] = e.createElementVNode(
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
                    tg,
                    e.toDisplayString(C.value === "custom" ? q.$t("自定义（已选）") : q.$t("自定义")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("div", {
                    class: "mm-fm-pop__range",
                    role: "group",
                    "aria-label": q.$t("截止日期范围")
                  }, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": W[7] || (W[7] = (ae) => s.dueFrom = ae),
                      type: "date",
                      max: s.dueTo || void 0,
                      "aria-label": q.$t("开始日期"),
                      "data-test": "mm-tasks-due-from"
                    }, null, 8, ng), [
                      [e.vModelText, s.dueFrom]
                    ]),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(q.$t("至")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": W[8] || (W[8] = (ae) => s.dueTo = ae),
                      type: "date",
                      min: s.dueFrom || void 0,
                      "aria-label": q.$t("结束日期"),
                      "data-test": "mm-tasks-due-to"
                    }, null, 8, ag), [
                      [e.vModelText, s.dueTo]
                    ])
                  ], 8, lg)
                ]),
                _: 1
                /* STABLE */
              }, 8, ["label", "active", "value"])
            ]),
            "head-status": e.withCtx(() => [
              e.createVNode(Ge, {
                modelValue: s.status,
                "onUpdate:modelValue": W[9] || (W[9] = (A) => s.status = A),
                variant: "head",
                label: q.$t("状态"),
                options: y.value.statuses,
                "data-test": "mm-tasks-status"
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            _: 1
            /* STABLE */
          }, 8, ["tasks", "selected-id", "empty-text"])
        ])
      ]),
      g.value ? (e.openBlock(), e.createBlock(Fk, {
        key: g.value,
        "task-id": g.value,
        "refresh-seq": k.value,
        onClose: W[12] || (W[12] = (A) => g.value = ""),
        onChanged: z,
        onRole: H
      }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), sg = /* @__PURE__ */ ue(og, [["__scopeId", "data-v-53496bad"]]), rg = { day: 30, week: 12, month: 4 }, ig = 864e5;
function tt(l) {
  const r = new Date(l);
  return new Date(r.getFullYear(), r.getMonth(), r.getDate()).getTime();
}
function cg(l) {
  const r = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(l || ""));
  if (!r) return null;
  const n = new Date(Number(r[1]), Number(r[2]) - 1, Number(r[3])).getTime();
  return Number.isFinite(n) ? n : null;
}
function je(l, r) {
  const n = new Date(l);
  return new Date(n.getFullYear(), n.getMonth(), n.getDate() + r).getTime();
}
function _l(l, r) {
  return Math.round((r - l) / ig);
}
function dg(l) {
  return l.status === "done" ? "ok" : l.objection && l.objection.stage !== "resolved" ? "warn" : l.overdue ? "bad" : l.status === "to_accept" ? "muted" : "brand";
}
function mg(l, r) {
  const n = new Date(l);
  if (r === "month") return new Date(n.getFullYear(), n.getMonth(), 1).getTime();
  const i = (n.getDay() + 6) % 7;
  return je(tt(l), -i);
}
function ug(l, r) {
  const n = new Date(l);
  if (r === "month") return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime();
  const i = (7 - (n.getDay() + 6) % 7) % 7;
  return je(tt(l), i);
}
function Bl(l, r, n, i) {
  const u = tt(n), o = r.filter((p) => p.status !== "cancelled"), c = (p) => {
    const v = tt(p.createdAt || n), y = cg(p.due);
    let L = y !== null ? je(y, 1) : Math.max(je(u, 1), je(v, 1));
    L <= v && (L = je(v, 1));
    const j = p.status === "done" && p.doneAt ? tt(p.doneAt) : void 0, w = p.overdue && y !== null && p.status !== "done" && u >= L ? je(u, 1) : void 0;
    return { id: p.id, title: p.title, start: v, end: L, noDue: y === null, doneDay: j, lateUntil: w, percent: Math.max(0, Math.min(100, Math.round(p.percent || 0))), tone: dg(p), task: p };
  }, a = (p, v) => p.start - v.start || p.end - v.end || p.title.localeCompare(v.title), d = (p, v) => {
    const y = v.map(c).sort(a), L = [
      ...y.flatMap((j) => [j.start, j.end, ...j.lateUntil ? [j.lateUntil] : []]),
      ...p ? [p.day, je(p.day, 1)] : []
    ];
    return {
      meeting: p,
      tasks: y,
      span: y.length ? { start: Math.min(...L), end: Math.max(...L) } : null,
      done: v.filter((j) => j.status === "done").length,
      overdue: v.filter((j) => j.overdue && j.status !== "done").length
    };
  }, s = new Set(l.map((p) => p.id)), V = [...l].sort((p, v) => p.time - v.time || p.title.localeCompare(v.title)).map((p) => d({ ...p, day: tt(p.time) }, o.filter((v) => v.meetingId === p.id))), g = o.filter((p) => !s.has(p.meetingId));
  g.length && V.push(d(null, g));
  const k = [u, je(u, 1), ...V.flatMap((p) => [...p.span ? [p.span.start, p.span.end] : [], ...p.meeting ? [p.meeting.day] : []])], b = mg(je(Math.min(...k), -2), i), S = ug(je(Math.max(...k), 3), i);
  return { from: b, to: S, days: _l(b, S), today: u, groups: V };
}
function pg(l, r, n) {
  const i = Bl(l, r, n, "day");
  return i.days <= 50 ? "day" : i.days <= 220 ? "week" : "month";
}
function vg(l, r) {
  const n = [];
  let i = l;
  for (; i < r; ) {
    const u = new Date(i), o = Math.min(new Date(u.getFullYear(), u.getMonth() + 1, 1).getTime(), r);
    n.push({ start: i, end: o, label: `${u.getFullYear()}-${String(u.getMonth() + 1).padStart(2, "0")}` }), i = o;
  }
  return n;
}
function kg(l, r, n) {
  if (n === "month") return [];
  const i = [];
  for (let u = l; u < r; u = je(u, n === "day" ? 1 : 7)) {
    const o = new Date(u);
    i.push(n === "day" ? { at: u, label: String(o.getDate()), weekend: o.getDay() === 0 || o.getDay() === 6 } : { at: u, label: `${o.getMonth() + 1}/${o.getDate()}` });
  }
  return i;
}
const gg = {
  class: "mm-gantt",
  "data-test": "mm-gantt"
}, yg = { class: "mm-gantt__bar" }, fg = {
  class: "ss-muted",
  "data-test": "mm-gantt-summary"
}, $g = ["aria-label"], Ng = ["aria-label"], Vg = ["aria-selected", "data-test", "onClick"], Eg = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-gantt-empty"
}, bg = { class: "mm-gantt__row head" }, hg = { class: "mm-gantt__label head" }, _g = { class: "mm-gantt__track head" }, Bg = { class: "mm-gantt__months" }, Sg = {
  key: 0,
  class: "mm-gantt__ticks"
}, wg = { class: "mm-gantt__body" }, Dg = ["title"], Cg = ["data-test"], Tg = { class: "mm-gantt__label" }, Ig = ["aria-expanded", "aria-label", "disabled", "onClick"], Mg = ["title", "onClick"], zg = {
  key: 1,
  class: "mm-gantt__name static"
}, Ag = { class: "mm-gantt__track" }, jg = ["title", "aria-label"], Lg = ["data-test"], Fg = { class: "mm-gantt__label" }, Pg = ["title", "onClick"], Ug = { class: "mm-gantt__track" }, Og = ["title", "aria-label", "data-test", "onClick"], Rg = ["title", "data-test"], qg = ["title"], yt = 260, Hg = /* @__PURE__ */ e.defineComponent({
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
    ], i = () => r.now ?? Date.now(), u = e.ref(pg(r.meetings, r.tasks, i())), o = e.computed(() => Bl(r.meetings, r.tasks, i(), u.value)), c = e.computed(() => rg[u.value]), a = e.computed(() => o.value.days * c.value), d = e.computed(() => vg(o.value.from, o.value.to)), s = e.computed(() => kg(o.value.from, o.value.to, u.value)), V = (f) => _l(o.value.from, f) * c.value, g = e.computed(() => r.tasks.filter((f) => f.status !== "cancelled")), k = e.computed(() => g.value.length), b = e.computed(() => g.value.filter((f) => f.status === "done").length), S = e.computed(() => g.value.filter((f) => f.overdue && f.status !== "done").length), p = e.reactive(/* @__PURE__ */ new Set()), v = (f) => f.meeting?.id || "__other", y = (f) => f.tasks.length > 0 && !p.has(v(f));
    function L(f) {
      const E = v(f);
      p.has(E) ? p.delete(E) : p.add(E);
    }
    function j(f) {
      return f === "failed" ? "bad" : f === "dispatched" || f === "ended" ? "ok" : "brand";
    }
    function w(f) {
      return f.task.status === "done" ? _t(f.task) : `${f.percent}% · ${_t(f.task)}`;
    }
    function C(f) {
      const E = [
        f.title,
        t.t("负责人 {name}", { name: [f.task.assigneeName, f.task.deptName].filter(Boolean).join(" · ") }),
        t.t("下发 {d}", { d: Ye(f.task.createdAt) }) + " · " + (f.noDue ? t.t("没有截止日") : t.t("截止 {d}", { d: f.task.due })),
        `${w(f)}${f.task.overdue && f.task.status !== "done" ? ` · ${t.t("逾期 {n} 天", { n: f.task.overdueDays })}` : ""}`
      ];
      return f.doneDay !== void 0 && E.push(t.t("完成于 {d}", { d: Ye(f.task.doneAt) })), E.join(`
`);
    }
    const M = e.ref(null);
    function R(f = !1) {
      const E = M.value;
      if (!E) return;
      const N = typeof getComputedStyle == "function" && getComputedStyle(E).direction === "rtl", z = Math.max(0, V(o.value.today) - (E.clientWidth - yt) / 3) * (N ? -1 : 1);
      f && typeof E.scrollTo == "function" ? E.scrollTo({ left: z, behavior: "smooth" }) : E.scrollLeft = z;
    }
    function _(f) {
      u.value = f, e.nextTick(() => R());
    }
    return e.onMounted(() => {
      e.nextTick(() => R());
    }), e.watch(M, (f) => {
      f && e.nextTick(() => R());
    }), (f, E) => (e.openBlock(), e.createElementBlock("div", gg, [
      e.createElementVNode("div", yg, [
        e.createElementVNode(
          "span",
          fg,
          e.toDisplayString(f.$t("{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）", { m: l.meetings.length, t: k.value, d: b.value, o: S.value })),
          1
          /* TEXT */
        ),
        E[9] || (E[9] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("ul", {
          class: "mm-gantt__legend",
          "aria-label": f.$t("图例")
        }, [
          e.createElementVNode("li", null, [
            E[1] || (E[1] = e.createElementVNode(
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
              e.toDisplayString(f.$t("会议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            E[2] || (E[2] = e.createElementVNode(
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
              e.toDisplayString(f.$t("进行中")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            E[3] || (E[3] = e.createElementVNode(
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
              e.toDisplayString(f.$t("待接收")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            E[4] || (E[4] = e.createElementVNode(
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
              e.toDisplayString(f.$t("已完成")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            E[5] || (E[5] = e.createElementVNode(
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
              e.toDisplayString(f.$t("异议处理中")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            E[6] || (E[6] = e.createElementVNode(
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
              e.toDisplayString(f.$t("逾期")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            E[7] || (E[7] = e.createElementVNode(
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
              e.toDisplayString(f.$t("今天")),
              1
              /* TEXT */
            )
          ])
        ], 8, $g),
        e.createElementVNode("div", {
          class: "mm-gantt__scale",
          role: "tablist",
          "aria-label": f.$t("时间刻度")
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
              onClick: (z) => _(N.key)
            }, e.toDisplayString(N.label), 11, Vg)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, Ng),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-gantt-today",
          onClick: E[0] || (E[0] = (N) => R(!0))
        }, [
          E[8] || (E[8] = e.createElementVNode(
            "i",
            { class: "ri-focus-3-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(f.$t("回到今天")),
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
          ref: M,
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
              e.createElementVNode("div", bg, [
                e.createElementVNode(
                  "div",
                  hg,
                  e.toDisplayString(f.$t("会议 / 任务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", _g, [
                  e.createElementVNode("div", Bg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(d.value, (N) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: N.start,
                          style: e.normalizeStyle({ insetInlineStart: `${V(N.start)}px`, width: `${V(N.end) - V(N.start)}px` })
                        },
                        e.toDisplayString(N.label),
                        5
                        /* TEXT, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ]),
                  s.value.length ? (e.openBlock(), e.createElementBlock("div", Sg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(s.value, (N) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: N.at,
                          class: e.normalizeClass({ we: N.weekend, today: N.at === o.value.today }),
                          style: e.normalizeStyle({ insetInlineStart: `${V(N.at)}px`, width: `${u.value === "day" ? c.value : c.value * 7}px` })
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
              e.createElementVNode("div", wg, [
                e.createElementVNode("div", {
                  class: "mm-gantt__today",
                  style: e.normalizeStyle({ insetInlineStart: `${yt + V(o.value.today) + c.value / 2}px` }),
                  title: f.$t("今天"),
                  "aria-hidden": "true"
                }, null, 12, Dg),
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
                        e.createElementVNode("div", Tg, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-gantt__fold",
                            "aria-expanded": y(N),
                            "aria-label": y(N) ? f.$t("收起") : f.$t("展开"),
                            disabled: !N.tasks.length,
                            onClick: (z) => L(N)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y(N) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, Ig),
                          N.meeting ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "mm-gantt__name",
                            title: f.$t("打开会议：{t}", { t: N.meeting.title }),
                            onClick: (z) => e.unref(Be)({ kind: "meeting", id: N.meeting.id })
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
                                e.toDisplayString(e.unref(Ye)(N.meeting.time)) + " · " + e.toDisplayString(e.unref(Ct)[N.meeting.status] || N.meeting.status),
                                1
                                /* TEXT */
                              ),
                              N.tasks.length ? (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 0 },
                                [
                                  e.createTextVNode(
                                    " · " + e.toDisplayString(f.$t("{d}/{n} 项完成", { d: N.done, n: N.tasks.length })),
                                    1
                                    /* TEXT */
                                  )
                                ],
                                64
                                /* STABLE_FRAGMENT */
                              )) : e.createCommentVNode("v-if", !0)
                            ])
                          ], 8, Mg)) : (e.openBlock(), e.createElementBlock("span", zg, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(f.$t("其他任务")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(f.$t("不属于上面任何一场会议")) + " · " + e.toDisplayString(f.$t("{d}/{n} 项完成", { d: N.done, n: N.tasks.length })),
                              1
                              /* TEXT */
                            )
                          ]))
                        ]),
                        e.createElementVNode("div", Ag, [
                          N.span ? (e.openBlock(), e.createElementBlock(
                            "i",
                            {
                              key: 0,
                              class: "mm-gantt__span",
                              style: e.normalizeStyle({ insetInlineStart: `${V(N.span.start)}px`, width: `${V(N.span.end) - V(N.span.start)}px` }),
                              "aria-hidden": "true"
                            },
                            null,
                            4
                            /* STYLE */
                          )) : e.createCommentVNode("v-if", !0),
                          N.meeting ? (e.openBlock(), e.createElementBlock("i", {
                            key: 1,
                            class: e.normalizeClass(["mm-gantt__dia", j(N.meeting.status)]),
                            style: e.normalizeStyle({ insetInlineStart: `${V(N.meeting.day) + c.value / 2}px` }),
                            title: `${N.meeting.title} · ${e.unref(et)(N.meeting.time)}`,
                            role: "img",
                            "aria-label": f.$t("{t}，{d} 开会", { t: N.meeting.title, d: e.unref(Ye)(N.meeting.time) })
                          }, null, 14, jg)) : e.createCommentVNode("v-if", !0)
                        ])
                      ], 8, Cg),
                      e.createCommentVNode(" 任务行 "),
                      y(N) ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        e.renderList(N.tasks, (z) => (e.openBlock(), e.createElementBlock("div", {
                          key: z.id,
                          class: "mm-gantt__row task",
                          "data-test": `mm-gantt-t-${z.id}`
                        }, [
                          e.createElementVNode("div", Fg, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-gantt__name task",
                              title: f.$t("打开任务：{t}", { t: z.title }),
                              onClick: (H) => e.unref(Be)({ kind: "task", id: z.id })
                            }, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(z.title),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("small", null, [
                                e.createTextVNode(
                                  e.toDisplayString(z.task.assigneeName),
                                  1
                                  /* TEXT */
                                ),
                                z.task.deptName ? (e.openBlock(), e.createElementBlock(
                                  e.Fragment,
                                  { key: 0 },
                                  [
                                    e.createTextVNode(
                                      " · " + e.toDisplayString(z.task.deptName),
                                      1
                                      /* TEXT */
                                    )
                                  ],
                                  64
                                  /* STABLE_FRAGMENT */
                                )) : e.createCommentVNode("v-if", !0)
                              ])
                            ], 8, Pg)
                          ]),
                          e.createElementVNode("div", Ug, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: e.normalizeClass(["mm-gantt__task", [z.tone, { nodue: z.noDue }]]),
                              style: e.normalizeStyle({ insetInlineStart: `${V(z.start)}px`, width: `${Math.max(c.value, V(z.end) - V(z.start))}px` }),
                              title: C(z),
                              "aria-label": C(z),
                              "data-test": `mm-gantt-bar-${z.id}`,
                              onClick: (H) => e.unref(Be)({ kind: "task", id: z.id })
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: "fill",
                                  style: e.normalizeStyle({ width: `${z.percent}%` }),
                                  "aria-hidden": "true"
                                },
                                null,
                                4
                                /* STYLE */
                              )
                            ], 14, Og),
                            z.lateUntil ? (e.openBlock(), e.createElementBlock("i", {
                              key: 0,
                              class: "mm-gantt__late",
                              style: e.normalizeStyle({ insetInlineStart: `${V(z.end)}px`, width: `${V(z.lateUntil) - V(z.end)}px` }),
                              title: f.$t("逾期 {n} 天", { n: z.task.overdueDays }),
                              "data-test": `mm-gantt-late-${z.id}`
                            }, null, 12, Rg)) : e.createCommentVNode("v-if", !0),
                            z.doneDay !== void 0 ? (e.openBlock(), e.createElementBlock("i", {
                              key: 1,
                              class: "mm-gantt__done",
                              style: e.normalizeStyle({ insetInlineStart: `${V(z.doneDay) + c.value / 2}px` }),
                              title: f.$t("完成于 {d}", { d: e.unref(Ye)(z.task.doneAt) }),
                              "aria-hidden": "true"
                            }, null, 12, qg)) : e.createCommentVNode("v-if", !0),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-gantt__pct", z.tone]),
                                style: e.normalizeStyle({ insetInlineStart: `${Math.max(V(z.end), z.lateUntil ? V(z.lateUntil) : 0) + 6}px` })
                              },
                              e.toDisplayString(w(z)),
                              7
                              /* TEXT, CLASS, STYLE */
                            )
                          ])
                        ], 8, Lg))),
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
        Eg,
        e.toDisplayString(f.$t("这个项目还没有会议和任务")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Kg = /* @__PURE__ */ ue(Hg, [["__scopeId", "data-v-48979b6d"]]), Wg = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, Gg = { class: "mm-rv__head" }, Yg = { class: "mm-rv__meta" }, Jg = { key: 0 }, Qg = { key: 1 }, Xg = {
  key: 2,
  class: "ok"
}, Zg = ["aria-label"], xg = { key: 0 }, ey = { class: "mm-rv__hint" }, ty = ["innerHTML"], ly = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(l) {
    const r = l, n = e.computed(() => r.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), i = e.computed(() => It.renderMarkdown(r.report.markdown || ""));
    return (u, o) => (e.openBlock(), e.createElementBlock("article", Wg, [
      e.createElementVNode("header", Gg, [
        e.createElementVNode("div", Yg, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(l.report.kind === "summary" ? u.$t("项目总结报告") : u.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          l.report.periodFrom && l.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            Jg,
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
            Qg,
            e.toDisplayString(u.$t("修改于 {t}", { t: e.unref(He)(l.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          l.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Xg,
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
          n.value.cancelled ? (e.openBlock(), e.createElementBlock("li", xg, [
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
        ], 8, Zg),
        e.createElementVNode("p", ey, [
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
      }, null, 8, ty)
    ]));
  }
}), Sl = /* @__PURE__ */ ue(ly, [["__scopeId", "data-v-776da457"]]), ny = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, ay = { class: "mm-prp__bar" }, oy = { class: "ss-muted" }, sy = ["disabled"], ry = {
  key: 0,
  class: "ss-note warn"
}, iy = {
  key: 1,
  class: "ss-note danger"
}, cy = {
  key: 2,
  class: "ss-empty"
}, dy = { class: "mm-prp__stack" }, my = ["disabled", "aria-label"], uy = ["aria-label"], py = ["tabindex", "aria-selected", "data-id", "data-test", "onClick"], vy = ["disabled", "aria-label"], ky = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = $e.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.ref(0), d = e.ref(""), s = e.ref(null);
    let V = null;
    const g = e.computed(() => {
      const _ = [...n.project.weeklyReports ?? []];
      return s.value && !_.some((f) => f.id === s.value.id) && _.push(s.value), _.sort((f, E) => E.generatedAt - f.generatedAt);
    }), k = e.computed(() => g.value.find((_) => _.id === d.value) ?? g.value[0] ?? null), b = e.computed(() => ve.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [n.project.id, n.focusReportId], () => {
      d.value = n.focusReportId && g.value.some((_) => _.id === n.focusReportId) ? n.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => n.project.id, () => {
      s.value = null, c.value = "";
    });
    const S = e.ref(null), p = e.reactive({ left: !1, right: !1 });
    function v() {
      const _ = S.value;
      if (!_) {
        p.left = !1, p.right = !1;
        return;
      }
      const f = _.scrollWidth - _.clientWidth, E = Math.abs(_.scrollLeft), N = getComputedStyle(_).direction === "rtl", z = E <= 1, H = E >= f - 1;
      p.left = f > 1 && (N ? !H : !z), p.right = f > 1 && (N ? !z : !H);
    }
    function y(_) {
      const f = S.value;
      f && f.scrollBy({ left: _ * Math.max(160, f.clientWidth * 0.8), behavior: "smooth" });
    }
    function L(_) {
      const f = S.value;
      !f || f.scrollWidth <= f.clientWidth || Math.abs(_.deltaY) <= Math.abs(_.deltaX) || (f.scrollLeft += _.deltaY, _.preventDefault());
    }
    function j(_) {
      e.nextTick(() => {
        S.value?.querySelector(`[data-id="${CSS.escape(_)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    }
    function w(_) {
      d.value = _, j(_);
    }
    function C(_) {
      const f = g.value;
      if (!f.length) return;
      const E = S.value ? getComputedStyle(S.value).direction === "rtl" : !1, N = Math.max(0, f.findIndex((H) => H.id === k.value?.id));
      let z = N;
      if (_.key === "ArrowRight") z = E ? N - 1 : N + 1;
      else if (_.key === "ArrowLeft") z = E ? N + 1 : N - 1;
      else if (_.key === "Home") z = 0;
      else if (_.key === "End") z = f.length - 1;
      else return;
      _.preventDefault(), z = Math.max(0, Math.min(f.length - 1, z)), w(f[z].id), e.nextTick(() => S.value?.querySelector(`[data-id="${CSS.escape(f[z].id)}"]`)?.focus());
    }
    const M = typeof ResizeObserver < "u" ? new ResizeObserver(() => v()) : null;
    e.watch(S, (_, f) => {
      f && M?.unobserve(f), _ && M?.observe(_), v();
    }), e.onMounted(v), e.watch(() => g.value.length, () => {
      e.nextTick(v);
    }), e.watch(() => k.value?.id, (_) => {
      _ && j(_);
    });
    async function R() {
      o.value = !0, c.value = "", a.value = 0;
      const _ = Date.now();
      V = setInterval(() => {
        a.value = Math.floor((Date.now() - _) / 1e3);
      }, 1e3);
      try {
        const f = await ne("project.report.generate", { id: n.project.id });
        f?.id && (s.value = f, d.value = f.id), u.success(t.t("进度报告已生成")), i("changed");
      } catch (f) {
        c.value = se.errorMessage(f);
      } finally {
        o.value = !1, V && clearInterval(V), V = null;
      }
    }
    return e.onBeforeUnmount(() => {
      V && clearInterval(V), M?.disconnect();
    }), (_, f) => (e.openBlock(), e.createElementBlock("div", ny, [
      e.createElementVNode("div", ay, [
        e.createElementVNode(
          "p",
          oy,
          e.toDisplayString(l.canGenerate ? _.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: b.value }) : _.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: b.value })),
          1
          /* TEXT */
        ),
        f[2] || (f[2] = e.createElementVNode(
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
          onClick: R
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
            e.toDisplayString(o.value ? _.$t("生成中… {s} 秒", { s: a.value }) : _.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, sy)) : e.createCommentVNode("v-if", !0)
      ]),
      o.value && a.value > 60 ? (e.openBlock(), e.createElementBlock("p", ry, [
        f[3] || (f[3] = e.createElementVNode(
          "i",
          { class: "ri-time-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(_.$t("比平时慢，模型还在写叙述；数字已由系统算好，模型不可用时会用模板兜底。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", iy, [
        f[4] || (f[4] = e.createElementVNode(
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
      g.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          e.createCommentVNode(" 上下结构（2026-12-02）：上面一行日期卡片，超出一行左右滚动选择；下面是选中的报告 "),
          e.createElementVNode("div", dy, [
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
                  "aria-label": _.$t("向左滚动"),
                  "data-test": "mm-report-prev",
                  onClick: f[0] || (f[0] = (E) => y(-1))
                }, [...f[5] || (f[5] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-left-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, my)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  ref_key: "listEl",
                  ref: S,
                  class: "mm-prp__list",
                  role: "listbox",
                  "aria-orientation": "horizontal",
                  "aria-label": _.$t("进度报告列表"),
                  onScrollPassive: v,
                  onWheel: L,
                  onKeydown: C
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(g.value, (E) => (e.openBlock(), e.createElementBlock("li", {
                      key: E.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        tabindex: E.id === k.value?.id ? 0 : -1,
                        "aria-selected": E.id === k.value?.id,
                        class: e.normalizeClass({ on: E.id === k.value?.id }),
                        "data-id": E.id,
                        "data-test": `mm-report-${E.id}`,
                        onClick: (N) => w(E.id)
                      }, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(E.periodFrom && E.periodTo ? `${e.unref(Ye)(E.periodFrom)} ~ ${e.unref(Ye)(E.periodTo)}` : e.unref(He)(E.generatedAt)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(_.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(qe)(E.stats?.completionRate), n: E.stats?.overdue ?? 0 })),
                          1
                          /* TEXT */
                        )
                      ], 10, py)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, uy),
                p.left || p.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !p.right,
                  "aria-label": _.$t("向右滚动"),
                  "data-test": "mm-report-next",
                  onClick: f[1] || (f[1] = (E) => y(1))
                }, [...f[6] || (f[6] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, vy)) : e.createCommentVNode("v-if", !0)
              ],
              2
              /* CLASS */
            ),
            k.value ? (e.openBlock(), e.createBlock(Sl, {
              key: 0,
              report: k.value
            }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
          ])
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        cy,
        e.toDisplayString(_.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), gy = /* @__PURE__ */ ue(ky, [["__scopeId", "data-v-04251c77"]]), yy = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, fy = {
  key: 0,
  class: "ss-note danger"
}, $y = {
  key: 1,
  class: "ss-empty"
}, Ny = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, Vy = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, Ey = ["disabled"], by = {
  key: 0,
  class: "ss-note info"
}, hy = {
  key: 1,
  class: "mm-psm__bar"
}, _y = { class: "ss-muted" }, By = ["disabled"], Sy = ["disabled"], wy = ["disabled"], Dy = { class: "ss-muted" }, Cy = ["disabled"], Ty = ["disabled"], Iy = {
  key: 2,
  class: "ss-note info"
}, My = {
  key: 3,
  class: "ss-note ok"
}, zy = ["aria-label"], Ay = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = r, u = ze.useDialog(), o = $e.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.ref(""), s = e.ref(!1), V = e.ref(""), g = e.ref(Date.now());
    let k = null;
    const b = e.computed(() => n.project.summary ?? null), S = e.computed(() => n.members?.find((C) => C.id === b.value?.approvedBy)?.name || ""), p = e.computed(() => {
      const C = n.project.closeCheck?.at, M = C ? Math.max(0, Math.floor((g.value - C) / 1e3)) : 0;
      return C ? M > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(M / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: M }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => n.project.id, () => {
      s.value = !1, d.value = "";
    }), e.onMounted(() => {
      k = setInterval(() => {
        g.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      k && clearInterval(k);
    });
    async function v(C, M, R, _) {
      c.value = !0, a.value = C, d.value = "";
      try {
        return await ne(M, R), o.success(_), i("changed"), !0;
      } catch (f) {
        return d.value = se.errorMessage(f), !1;
      } finally {
        c.value = !1, a.value = "";
      }
    }
    function y() {
      V.value = b.value?.markdown ?? "", s.value = !0;
    }
    async function L() {
      await v("save", "project.summary.save", { id: n.project.id, markdown: V.value }, t.t("总结报告已保存")) && (s.value = !1);
    }
    async function j(C) {
      C && !await u.confirm({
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
    return (C, M) => (e.openBlock(), e.createElementBlock("div", yy, [
      d.value ? (e.openBlock(), e.createElementBlock("p", fy, [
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
        $y,
        e.toDisplayString(C.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : b.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          l.generating ? (e.openBlock(), e.createElementBlock("p", by, [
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
          l.project.status === "closing" && l.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", hy, [
            s.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  Dy,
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
                  onClick: M[2] || (M[2] = (R) => s.value = !1)
                }, e.toDisplayString(C.$t("取消")), 9, Cy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || !V.value.trim(),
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
                    e.toDisplayString(C.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, Ty)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  _y,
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
                  onClick: y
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
                ], 8, By),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-regen",
                  onClick: M[1] || (M[1] = (R) => j(!0))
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
                    e.toDisplayString(C.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, Sy),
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
                    e.toDisplayString(C.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, wy)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : l.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", Iy, [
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
          ])) : l.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", My, [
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
          s.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": M[3] || (M[3] = (R) => V.value = R),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": C.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, zy)), [
            [e.vModelText, V.value]
          ]) : (e.openBlock(), e.createBlock(Sl, {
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
          l.generating || c.value && a.value === "regen" ? (e.openBlock(), e.createElementBlock("div", Ny, [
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
                e.toDisplayString(p.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", Vy, [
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
              onClick: M[0] || (M[0] = (R) => j(!1))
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
            ], 8, Ey)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), jy = /* @__PURE__ */ ue(Ay, [["__scopeId", "data-v-a7ff6e93"]]), wl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!wl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const Dt = wl.default, Ly = { class: "mm-pp" }, Fy = {
  key: 0,
  class: "mm-pp__chosen"
}, Py = ["aria-label", "onClick"], Uy = { key: 1 }, Oy = { class: "mm-pp__search" }, Ry = ["placeholder"], qy = ["aria-multiselectable"], Hy = { class: "mm-pp__dept" }, Ky = ["aria-selected", "disabled", "data-test", "onClick"], Wy = { key: 0 }, Gy = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Yy = {
  key: 0,
  class: "mm-pp__empty"
}, Jy = /* @__PURE__ */ e.defineComponent({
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
      const k = n.modelValue;
      return Array.isArray(k) ? k : k ? [k] : [];
    }), c = (k) => o.value.includes(k), a = (k) => n.depts.find((b) => b.id === k)?.name || "", d = e.computed(() => n.people.filter((k) => !k.left)), s = e.computed(() => o.value.map((k) => n.people.find((b) => b.id === k)).filter((k) => !!k)), V = e.computed(() => {
      const k = [], b = /* @__PURE__ */ new Map();
      for (const S of d.value) {
        if (!Ut(S, a(S.deptId), u.value)) continue;
        const p = b.get(S.deptId) ?? [];
        p.push(S), b.set(S.deptId, p);
      }
      for (const S of n.depts) {
        const p = b.get(S.id);
        p?.length && k.push({ id: S.id, name: S.name, people: p }), b.delete(S.id);
      }
      for (const [S, p] of b) k.push({ id: S, name: a(S) || "—", people: p });
      return k;
    });
    function g(k) {
      if (!n.multiple) {
        i("update:modelValue", k);
        return;
      }
      if (c(k)) {
        if (n.locked?.includes(k)) return;
        i("update:modelValue", o.value.filter((b) => b !== k));
      } else
        i("update:modelValue", [...o.value, k]);
    }
    return (k, b) => (e.openBlock(), e.createElementBlock("div", Ly, [
      l.multiple && s.value.length ? (e.openBlock(), e.createElementBlock("div", Fy, [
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
              Uy,
              e.toDisplayString(l.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": k.$t("移除 {name}", { name: S.name }),
              onClick: (p) => g(S.id)
            }, [...b[1] || (b[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Py))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Oy, [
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
          placeholder: k.$t("搜索姓名、部门")
        }, null, 8, Ry), [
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
          e.renderList(V.value, (S) => (e.openBlock(), e.createElementBlock("li", {
            key: S.id
          }, [
            e.createElementVNode(
              "p",
              Hy,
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
                onClick: (v) => g(p.id)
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
                  Wy,
                  e.toDisplayString(p.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                c(p.id) ? (e.openBlock(), e.createElementBlock("b", Gy)) : e.createCommentVNode("v-if", !0)
              ], 10, Ky))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        V.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          Yy,
          e.toDisplayString(k.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, qy)
    ]));
  }
}), Qe = /* @__PURE__ */ ue(Jy, [["__scopeId", "data-v-60f28bb6"]]), Qy = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, Xy = { class: "ss-muted" }, Zy = {
  key: 0,
  class: "ss-muted"
}, xy = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, ef = ["disabled"], tf = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = r, u = e.ref([]), o = e.ref([]), c = e.ref([]), a = e.ref(!1), d = e.ref(""), s = e.computed(() => c.value.length !== n.memberIds.length || c.value.some((k) => !n.memberIds.includes(k))), V = e.computed(() => n.memberIds.filter((k) => !c.value.includes(k)).map((k) => u.value.find((b) => b.id === k)?.name || n.members?.find((b) => b.id === k)?.name || k));
    e.watch(() => n.open, async (k) => {
      if (k) {
        c.value = [...n.memberIds], d.value = "";
        try {
          const b = await ne("people.list"), S = (n.members ?? []).filter((p) => !(b?.people ?? []).some((v) => v.id === p.id)).map((p) => ({ ...p, left: !1 }));
          u.value = [...b?.people ?? [], ...S], o.value = b?.depts ?? [];
        } catch (b) {
          d.value = se.errorMessage(b);
        }
      }
    }, { immediate: !0 });
    async function g() {
      a.value = !0, d.value = "";
      try {
        const k = [.../* @__PURE__ */ new Set([n.ownerId, ...c.value])], b = await ne("project.members", { id: n.projectId, memberIds: k });
        i("saved", b);
      } catch (k) {
        d.value = se.errorMessage(k);
      } finally {
        a.value = !1;
      }
    }
    return (k, b) => (e.openBlock(), e.createBlock(Dt, {
      open: l.open,
      title: k.$t("编辑成员"),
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
          e.toDisplayString(k.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !s.value,
          "data-test": "mm-pm-save",
          onClick: g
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
            e.toDisplayString(k.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, ef)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Qy, [
          e.createElementVNode(
            "p",
            Xy,
            e.toDisplayString(k.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: c.value,
            "onUpdate:modelValue": b[0] || (b[0] = (S) => c.value = S),
            people: u.value,
            depts: o.value,
            locked: [l.ownerId],
            "locked-hint": k.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          V.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            Zy,
            e.toDisplayString(k.$t("将移除：{names}", { names: V.value.join(k.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          d.value ? (e.openBlock(), e.createElementBlock("p", xy, [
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
}), lf = /* @__PURE__ */ ue(tf, [["__scopeId", "data-v-a1802897"]]), nf = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, af = {
  key: 0,
  class: "mm-pd__loading"
}, of = {
  key: 1,
  class: "ss-note danger"
}, sf = { class: "mm-pd__head" }, rf = { class: "mm-pd__titlerow" }, cf = ["title"], df = ["aria-label"], mf = ["aria-current"], uf = ["aria-label", "aria-expanded"], pf = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, vf = ["disabled"], kf = ["disabled"], gf = { class: "mm-pd__metarow" }, yf = { class: "mm-pd__meta" }, ff = ["aria-label"], $f = ["title", "aria-label"], Nf = ["title"], Vf = {
  key: 0,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, Ef = ["aria-label"], bf = { class: "ss-muted" }, hf = { class: "mm-block-list" }, _f = { class: "t" }, Bf = ["onClick"], Sf = {
  class: "mm-pd__tabs",
  role: "tablist"
}, wf = ["aria-selected", "data-test", "onClick"], Df = { key: 0 }, sl = 10, Cf = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = ze.useDialog(), o = $e.useNotificationStore(), c = e.ref(null), a = e.ref(!1), d = e.ref(!1), s = e.ref(""), V = e.ref("gantt"), g = e.ref(""), k = e.ref(null), b = e.ref(!1), S = e.ref(!1), p = e.ref(null), v = e.computed(() => c.value?.project ?? null), y = e.computed(() => v.value ? Jr(v.value.status) : 0), L = e.computed(() => !!v.value && v.value.ownerId === ve.value?.me.person?.id), j = e.computed(() => [
      { key: "gantt", title: t.t("甘特图"), count: void 0 },
      { key: "reports", title: t.t("进度报告"), count: v.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]), w = t.listSeparator(), C = e.computed(() => {
      const G = c.value?.members ?? [], I = v.value?.ownerId;
      return [...G.filter((h) => h.id === I), ...G.filter((h) => h.id !== I)];
    }), M = e.computed(() => C.value.length > sl ? C.value.slice(0, sl - 1) : C.value), R = e.computed(() => C.value.slice(M.value.length));
    let _ = 0, f = !1;
    async function E() {
      const G = n.projectId;
      if (!G) return;
      const I = ++_;
      a.value = !0;
      try {
        const h = await ne("project.get", { id: G });
        if (f || I !== _ || G !== n.projectId) return;
        c.value = h, i("role", Yr(h.project, ve.value?.me.person?.id)), s.value = "";
      } catch (h) {
        !f && I === _ && (s.value = se.errorMessage(h));
      } finally {
        !f && I === _ && (a.value = !1);
      }
    }
    e.watch(() => n.projectId, () => {
      c.value = null, k.value = null, b.value = !1, S.value = !1, g.value = "", V.value = "gantt", E();
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      E();
    }), e.watch(() => n.focus?.seq, () => {
      n.focus && (V.value = n.focus.tab, g.value = n.focus.reportId || "");
    }, { immediate: !0 });
    async function N() {
      if (!v.value || d.value) return;
      const G = v.value.id;
      if (!(!await u.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || f || n.projectId !== G)) {
        d.value = !0, s.value = "";
        try {
          const h = await ne("project.close", { id: G });
          if (f) return;
          if (n.projectId !== G) {
            i("changed");
            return;
          }
          h?.ok ? (k.value = null, o.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), V.value = "summary") : k.value = Xr(h?.items), await E(), i("changed");
        } catch (h) {
          !f && n.projectId === G && (s.value = se.errorMessage(h));
        } finally {
          f || (d.value = !1);
        }
      }
    }
    async function z() {
      await E(), i("changed");
    }
    async function H() {
      S.value = !1, o.success(t.t("成员已更新")), await E(), i("changed");
    }
    function Y(G) {
      b.value && p.value && !p.value.contains(G.target) && (b.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", Y)), e.onBeforeUnmount(() => {
      f = !0, document.removeEventListener("click", Y);
    }), (G, I) => (e.openBlock(), e.createElementBlock("section", nf, [
      a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", af, [
        I[5] || (I[5] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(G.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      s.value ? (e.openBlock(), e.createElementBlock("p", of, [
        I[6] || (I[6] = e.createElementVNode(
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
          e.createElementVNode("header", sf, [
            e.createElementVNode("div", rf, [
              e.createElementVNode("h3", {
                title: v.value.desc || void 0
              }, e.toDisplayString(v.value.name), 9, cf),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(Qr)(v.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(ct)[v.value.status]),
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
                "aria-label": G.$t("项目状态")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(El), (h, Q) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: h },
                    [
                      Q > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: Q <= y.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: Q < y.value, on: Q === y.value }]),
                        "aria-current": Q === y.value ? "step" : void 0
                      }, [
                        I[7] || (I[7] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(ct)[h]),
                          1
                          /* TEXT */
                        )
                      ], 10, mf)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, df),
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
                    "aria-label": G.$t("更多"),
                    "aria-expanded": b.value,
                    "data-test": "mm-project-more",
                    onClick: I[0] || (I[0] = e.withModifiers((h) => b.value = !b.value, ["stop"]))
                  }, [...I[8] || (I[8] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, uf),
                  b.value ? (e.openBlock(), e.createElementBlock("div", pf, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !c.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: I[1] || (I[1] = (h) => {
                        b.value = !1, S.value = !0;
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
                        e.toDisplayString(G.$t("编辑成员")),
                        1
                        /* TEXT */
                      )
                    ], 8, vf),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: I[2] || (I[2] = (h) => {
                        b.value = !1, E();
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
                        e.toDisplayString(G.$t("刷新")),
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
                  e.toDisplayString(G.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, kf)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 负责人 / 成员数 / 创建时间 + 成员头像（2026-12-02 从概览挪上来） "),
            e.createElementVNode("div", gf, [
              e.createElementVNode(
                "p",
                yf,
                e.toDisplayString(G.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: c.value.ownerName, n: c.value.members.length, date: e.unref(jt)(v.value.createdAt) })),
                1
                /* TEXT */
              ),
              c.value.members.length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-avs",
                role: "list",
                "aria-label": G.$t("成员"),
                "data-test": "mm-project-members"
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(M.value, (h) => (e.openBlock(), e.createElementBlock("i", {
                    key: h.id,
                    role: "listitem",
                    class: e.normalizeClass({ owner: h.id === v.value.ownerId }),
                    style: e.normalizeStyle({ background: e.unref(fe)(h.name).color }),
                    title: h.id === v.value.ownerId ? G.$t("{name}（负责人）", { name: h.name }) : h.name,
                    "aria-label": h.name
                  }, e.toDisplayString(e.unref(fe)(h.name).text), 15, $f))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                R.value.length ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  role: "listitem",
                  class: "more",
                  title: R.value.map((h) => h.name).join(e.unref(w)),
                  "data-test": "mm-project-members-more"
                }, "+" + e.toDisplayString(R.value.length), 9, Nf)) : e.createCommentVNode("v-if", !0)
              ], 8, ff)) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          k.value ? (e.openBlock(), e.createElementBlock("section", Vf, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(G.$t("结项检查未通过，还有 {n} 项未完成", { n: k.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": G.$t("关闭"),
                onClick: I[3] || (I[3] = (h) => k.value = null)
              }, [...I[12] || (I[12] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Ef)
            ]),
            e.createElementVNode(
              "p",
              bf,
              e.toDisplayString(G.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", hf, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(k.value, (h) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${h.kind}-${h.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(kt)(h, c.value.tasks, { canArbitrate: !!c.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(kt)(h, c.value.tasks, { canArbitrate: !!c.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", _f, [
                    e.createTextVNode(
                      e.toDisplayString(h.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      " · " + e.toDisplayString(h.reason),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: (Q) => e.unref(Be)(e.unref(kt)(h, c.value.tasks, { canArbitrate: !!c.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(kt)(h, c.value.tasks, { canArbitrate: !!c.value.can.close }).action) + " ",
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
                  ], 8, Bf)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("nav", Sf, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(j.value, (h) => (e.openBlock(), e.createElementBlock("button", {
                key: h.key,
                type: "button",
                role: "tab",
                "aria-selected": V.value === h.key,
                class: e.normalizeClass({ on: V.value === h.key }),
                "data-test": `mm-pd-tab-${h.key}`,
                onClick: (Q) => V.value = h.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(h.title),
                  1
                  /* TEXT */
                ),
                h.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  Df,
                  e.toDisplayString(h.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, wf))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          V.value === "gantt" ? (e.openBlock(), e.createBlock(Kg, {
            key: 1,
            meetings: c.value.meetings,
            tasks: c.value.tasks
          }, null, 8, ["meetings", "tasks"])) : V.value === "reports" ? (e.openBlock(), e.createBlock(gy, {
            key: 2,
            project: v.value,
            "focus-report-id": g.value,
            "can-generate": c.value.can.generateReport ?? v.value.status !== "archived",
            onChanged: z
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(jy, {
            key: 3,
            project: v.value,
            can: c.value.can,
            members: c.value.members,
            generating: !!c.value.summaryGenerating,
            "is-owner": L.value,
            onChanged: z
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value && v.value ? (e.openBlock(), e.createBlock(lf, {
        key: 3,
        open: S.value,
        "project-id": v.value.id,
        "owner-id": v.value.ownerId,
        "member-ids": v.value.memberIds,
        members: c.value.members,
        onClose: I[4] || (I[4] = (h) => S.value = !1),
        onSaved: H
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Tf = /* @__PURE__ */ ue(Cf, [["__scopeId", "data-v-eaf6aae5"]]), If = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, Mf = { class: "ss-field" }, zf = ["placeholder"], Af = { class: "ss-field" }, jf = ["placeholder"], Lf = { class: "mm-pcd__cols" }, Ff = { class: "mm-pcd__f" }, Pf = { class: "mm-pcd__f" }, Uf = { class: "ss-muted" }, Of = {
  key: 0,
  class: "ss-note danger"
}, Rf = ["disabled"], qf = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = e.ref([]), o = e.ref([]), c = e.ref(!1), a = e.ref(""), d = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), s = e.computed(() => [.../* @__PURE__ */ new Set([...d.ownerId ? [d.ownerId] : [], ...d.memberIds])]);
    e.watch(() => n.open, async (g) => {
      if (!g) return;
      const k = ve.value?.me.person?.id || "";
      Object.assign(d, { name: "", desc: "", ownerId: k, memberIds: k ? [k] : [] }), a.value = "";
      try {
        const b = await ne("people.list");
        u.value = b?.people ?? [], o.value = b?.depts ?? [];
      } catch (b) {
        a.value = se.errorMessage(b);
      }
    }, { immediate: !0 }), e.watch(() => d.ownerId, (g) => {
      g && !d.memberIds.includes(g) && (d.memberIds = [g, ...d.memberIds]);
    });
    async function V() {
      c.value = !0, a.value = "";
      try {
        const g = await ne("project.create", { name: d.name.trim(), desc: d.desc.trim(), ownerId: d.ownerId, memberIds: s.value });
        i("created", g);
      } catch (g) {
        a.value = se.errorMessage(g);
      } finally {
        c.value = !1;
      }
    }
    return (g, k) => (e.openBlock(), e.createBlock(Dt, {
      open: l.open,
      title: g.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: k[5] || (k[5] = (b) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: k[4] || (k[4] = (b) => i("close"))
          },
          e.toDisplayString(g.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !d.name.trim() || !d.ownerId,
          "data-test": "mm-pc-submit",
          onClick: V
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
            e.toDisplayString(g.$t("创建项目")),
            1
            /* TEXT */
          )
        ], 8, Rf)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", If, [
          e.createElementVNode("label", Mf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(g.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": k[0] || (k[0] = (b) => d.name = b),
              type: "text",
              maxlength: "60",
              placeholder: g.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, zf), [
              [e.vModelText, d.name]
            ])
          ]),
          e.createElementVNode("label", Af, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(g.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": k[1] || (k[1] = (b) => d.desc = b),
              rows: "3",
              placeholder: g.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, jf), [
              [e.vModelText, d.desc]
            ])
          ]),
          e.createElementVNode("div", Lf, [
            e.createElementVNode("div", Ff, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: d.ownerId,
                "onUpdate:modelValue": k[2] || (k[2] = (b) => d.ownerId = b),
                people: u.value,
                depts: o.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", Pf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.$t("项目成员（{n} 人）", { n: s.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: d.memberIds,
                "onUpdate:modelValue": k[3] || (k[3] = (b) => d.memberIds = b),
                people: u.value,
                depts: o.value,
                locked: d.ownerId ? [d.ownerId] : [],
                "locked-hint": g.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            Uf,
            e.toDisplayString(g.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          a.value ? (e.openBlock(), e.createElementBlock("p", Of, [
            k[6] || (k[6] = e.createElementVNode(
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
}), Hf = /* @__PURE__ */ ue(qf, [["__scopeId", "data-v-ed67c1d7"]]), Kf = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, Wf = { class: "mm-pagehead" }, Gf = { class: "mm-search" }, Yf = ["placeholder", "aria-label"], Jf = { class: "mm-pagehead__right" }, Qf = ["aria-label"], Xf = ["aria-selected", "data-test", "onClick"], Zf = {
  key: 0,
  class: "ss-note danger"
}, xf = { class: "mm-projects__grid" }, e1 = { class: "mm-plist" }, t1 = {
  key: 0,
  class: "mm-plist__empty"
}, l1 = {
  key: 1,
  class: "mm-plist__empty"
}, n1 = ["data-test", "onClick"], a1 = { class: "mm-pcard__top" }, o1 = {
  key: 0,
  class: "mm-pcard__over"
}, s1 = { class: "mm-pcard__bot" }, r1 = { class: "mm-bar" }, i1 = { class: "owner" }, c1 = { class: "mm-plist__foot" }, d1 = { class: "mm-projects__detail" }, m1 = {
  key: 1,
  class: "mm-projects__none"
}, u1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(l, { expose: r, emit: n }) {
    const i = ["active", "closing", "archived"], u = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, o = $e.useNotificationStore(), c = e.ref([]), a = e.ref("active"), d = e.ref(""), s = e.ref(""), V = e.ref(0), g = e.ref(null), k = e.ref(!1), b = e.ref(!1), S = e.ref(""), p = n;
    function v(h) {
      Vt.value = h, p("role", h);
    }
    e.watch(s, (h) => {
      h || v("");
    });
    const y = e.computed(() => Object.fromEntries(i.map((h) => [h, c.value.filter((Q) => Q.status === h).length]))), L = e.computed(() => {
      const h = d.value.trim().toLowerCase();
      return c.value.filter((Q) => Q.status === a.value && (!h || `${Q.name} ${Q.ownerName}`.toLowerCase().includes(h)));
    }), j = (h) => typeof h.rate == "number" && Number.isFinite(h.rate) ? qe(h.rate) : Nl(h.done, h.total);
    async function w() {
      b.value = !0;
      try {
        const h = await ne("project.list", {});
        c.value = Array.isArray(h) ? h : [], S.value = "", M();
      } catch (h) {
        S.value = se.errorMessage(h);
      } finally {
        b.value = !1;
      }
    }
    let C = !0;
    function M() {
      const h = c.value.find((Q) => Q.id === s.value);
      if (h) {
        h.status !== a.value && (a.value = h.status);
        return;
      }
      if (!(s.value && g.value)) {
        if (C && !y.value[a.value]) {
          const Q = i.find((oe) => y.value[oe] > 0);
          Q && (a.value = Q);
        }
        C = !1, s.value = L.value[0]?.id ?? "";
      }
    }
    e.watch(a, () => {
      L.value.some((h) => h.id === s.value) || (s.value = L.value[0]?.id ?? "");
    });
    function R(h) {
      s.value = h, g.value = null;
    }
    async function _(h) {
      if (c.value.some((Q) => Q.id === h)) return h;
      for (const Q of c.value)
        try {
          const oe = await ne("project.get", { id: Q.id });
          if (oe?.project?.weeklyReports?.some((O) => O.id === h) || oe?.project?.summary?.id === h) return Q.id;
        } catch {
        }
      return "";
    }
    async function f() {
      const h = Fe.value;
      if (h.tab !== "projects") return;
      const Q = Zr(h.link);
      if (!Q) return;
      let oe = Q.projectId || "", O = Q.reportId;
      if (h.link?.kind === "report" && !h.link.anchor && (oe = await _(h.link.id), oe === h.link.id && (O = void 0)), !oe) {
        o.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const q = c.value.find((W) => W.id === oe);
      q && (a.value = q.status), d.value = "", s.value = oe, g.value = { tab: Q.tab, reportId: O, seq: h.seq };
    }
    e.watch(() => Fe.value.seq, () => {
      f();
    });
    async function E(h) {
      k.value = !1, o.success(t.t("项目已创建")), a.value = "active", d.value = "", await w(), h?.id && R(h.id);
    }
    let N = null, z = null, H = 0;
    function Y() {
      N && clearTimeout(N), N = setTimeout(() => {
        N = null, H = Date.now(), w(), V.value += 1;
      }, 250);
    }
    function G() {
      N || Date.now() - H < 800 || Y();
    }
    r({ refresh: G });
    let I = !1;
    return e.onMounted(async () => {
      H = Date.now(), await w(), !I && (await f(), !I && (z = Re((h) => {
        h.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(h.scope) || Y();
      })));
    }), e.onBeforeUnmount(() => {
      I = !0, z?.(), z = null, N && clearTimeout(N), Vt.value = "";
    }), (h, Q) => (e.openBlock(), e.createElementBlock("div", Kf, [
      e.createCommentVNode(" 顶栏（2026-12-02）：去掉「项目」标题；搜索对齐左侧项目列表，状态筛选对齐右侧详情 "),
      e.createElementVNode("header", Wf, [
        e.createElementVNode("label", Gf, [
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
            placeholder: h.$t("搜索项目"),
            "aria-label": h.$t("搜索项目"),
            "data-test": "mm-projects-search"
          }, null, 8, Yf), [
            [e.vModelText, d.value]
          ])
        ]),
        e.createElementVNode("div", Jf, [
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": h.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(i, (oe) => e.createElementVNode("button", {
                key: oe,
                type: "button",
                role: "tab",
                "aria-selected": a.value === oe,
                class: e.normalizeClass({ on: a.value === oe }),
                "data-test": `mm-projects-filter-${oe}`,
                onClick: (O) => a.value = oe
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(ct)[oe]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(y.value[oe]),
                  1
                  /* TEXT */
                )
              ], 10, Xf)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, Qf),
          Q[6] || (Q[6] = e.createElementVNode(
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
            onClick: Q[1] || (Q[1] = (oe) => k.value = !0)
          }, [
            Q[5] || (Q[5] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(h.$t("新建项目")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      S.value ? (e.openBlock(), e.createElementBlock("p", Zf, [
        Q[7] || (Q[7] = e.createElementVNode(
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
      e.createElementVNode("div", xf, [
        e.createElementVNode("aside", e1, [
          b.value && !c.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            t1,
            e.toDisplayString(h.$t("加载中…")),
            1
            /* TEXT */
          )) : L.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            l1,
            e.toDisplayString(d.value ? h.$t("没有匹配的项目") : u[a.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(L.value, (oe) => (e.openBlock(), e.createElementBlock("button", {
              key: oe.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: oe.id === s.value }]),
              "data-test": `mm-project-card-${oe.id}`,
              onClick: (O) => R(oe.id)
            }, [
              e.createElementVNode("span", a1, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(oe.name),
                  1
                  /* TEXT */
                ),
                oe.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  o1,
                  e.toDisplayString(h.$t("逾期 {n}", { n: oe.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", s1, [
                e.createElementVNode("i", r1, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${j(oe)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(j(oe)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  i1,
                  e.toDisplayString(oe.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, n1))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            c1,
            e.toDisplayString(h.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", d1, [
          s.value ? (e.openBlock(), e.createBlock(Tf, {
            key: 0,
            "project-id": s.value,
            "refresh-seq": V.value,
            focus: g.value,
            onChanged: w,
            onRole: v
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", m1, [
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
              e.toDisplayString(c.value.length ? h.$t("选择左侧的一个项目查看详情") : h.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !c.value.length && e.unref(ve)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: Q[2] || (Q[2] = (oe) => k.value = !0)
            }, [
              Q[8] || (Q[8] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(h.$t("新建项目")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]))
        ])
      ]),
      e.createVNode(Hf, {
        open: k.value,
        onClose: Q[3] || (Q[3] = (oe) => k.value = !1),
        onCreated: E
      }, null, 8, ["open"])
    ]));
  }
}), p1 = /* @__PURE__ */ ue(u1, [["__scopeId", "data-v-952ccf24"]]), v1 = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, k1 = { class: "mm-rec__tip" }, g1 = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, y1 = { class: "mm-rec__bar" }, f1 = ["disabled"], $1 = {
  key: 0,
  class: "mm-rec__dot"
}, N1 = { class: "mm-rec__meter" }, V1 = {
  key: 0,
  class: "ss-note warn"
}, E1 = ["src"], b1 = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, rl = 10, h1 = 15, _1 = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(l, { emit: r }) {
    const n = r, i = e.ref("idle"), u = e.ref(0), o = e.ref(0), c = e.ref(""), a = e.ref("");
    let d = null, s = null, V = [], g = null, k = 0, b = null, S = 0;
    function p() {
      g && (clearInterval(g), g = null), k && (cancelAnimationFrame(k), k = 0);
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
    async function y() {
      c.value = "", a.value && (URL.revokeObjectURL(a.value), a.value = ""), n("reset");
      try {
        d = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (C) {
        c.value = C?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: C?.message || "-" }), p();
        return;
      }
      const w = v();
      try {
        s = w ? new MediaRecorder(d, { mimeType: w }) : new MediaRecorder(d);
      } catch (C) {
        c.value = t.t("这台电脑不支持录音：{p0}", { p0: C?.message || "-" }), p();
        return;
      }
      V = [], s.ondataavailable = (C) => {
        C.data && C.data.size && V.push(C.data);
      }, s.onstop = () => void j(s?.mimeType || w);
      try {
        b = new AudioContext();
        const C = b.createAnalyser();
        C.fftSize = 1024, b.createMediaStreamSource(d).connect(C);
        const M = new Uint8Array(C.fftSize), R = () => {
          C.getByteTimeDomainData(M);
          let _ = 0;
          for (const f of M) _ = Math.max(_, Math.abs(f - 128));
          o.value = Math.min(100, Math.round(_ / 128 * 140)), k = requestAnimationFrame(R);
        };
        R();
      } catch {
      }
      S = Date.now(), u.value = 0, i.value = "recording", s.start(250), g = setInterval(() => {
        u.value = Math.floor((Date.now() - S) / 1e3), u.value >= h1 && L();
      }, 200);
    }
    function L() {
      s && s.state !== "inactive" && s.stop(), g && (clearInterval(g), g = null);
    }
    async function j(w) {
      const C = Math.round((Date.now() - S) / 100) / 10;
      p(), i.value = "done", u.value = Math.round(C);
      const M = new Blob(V, { type: w || "audio/webm" });
      if (!M.size) {
        c.value = t.t("没有录到声音，请重录");
        return;
      }
      a.value = URL.createObjectURL(M);
      const R = new Uint8Array(await M.arrayBuffer());
      let _ = "";
      for (let E = 0; E < R.length; E += 32768) _ += String.fromCharCode(...R.subarray(E, E + 32768));
      const f = /ogg/.test(w) ? "ogg" : /mp4/.test(w) ? "m4a" : "webm";
      n("recorded", { data: btoa(_), ext: f, seconds: C });
    }
    return e.onBeforeUnmount(() => {
      try {
        s && s.state !== "inactive" && s.stop();
      } catch {
      }
      p(), a.value && URL.revokeObjectURL(a.value);
    }), (w, C) => (e.openBlock(), e.createElementBlock("div", v1, [
      e.createElementVNode(
        "p",
        k1,
        e.toDisplayString(w.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        g1,
        e.toDisplayString(l.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", y1, [
        i.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", i.value === "idle" ? "primary" : ""]),
          disabled: l.disabled,
          "data-test": "mm-rec-start",
          onClick: y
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
        ], 10, f1)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: L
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
            class: e.normalizeClass(["mm-rec__time", { live: i.value === "recording", short: u.value > 0 && u.value < rl && i.value !== "recording" }])
          },
          [
            i.value === "recording" ? (e.openBlock(), e.createElementBlock("i", $1)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(w.$t("{s} 秒", { s: u.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", N1, [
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
      i.value === "done" && u.value < rl ? (e.openBlock(), e.createElementBlock("p", V1, [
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
      a.value ? (e.openBlock(), e.createElementBlock("audio", {
        key: 1,
        src: a.value,
        controls: "",
        class: "mm-rec__audio",
        "data-test": "mm-rec-preview"
      }, null, 8, E1)) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", b1, [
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
}), Dl = /* @__PURE__ */ ue(_1, [["__scopeId", "data-v-f9d93abd"]]), B1 = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, S1 = { class: "mm-sp__head" }, w1 = { class: "ss-actions" }, D1 = ["disabled"], C1 = ["disabled", "title"], T1 = {
  key: 0,
  class: "ss-note warn"
}, I1 = { class: "ss-muted mm-sv__tip" }, M1 = {
  key: 2,
  class: "ss-note danger"
}, z1 = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, A1 = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, j1 = { class: "mm-sv__num" }, L1 = { class: "mm-sv__bar" }, F1 = { class: "mm-bar" }, P1 = { class: "mm-sv__tools" }, U1 = {
  class: "mm-subtabs",
  role: "tablist"
}, O1 = ["aria-selected", "data-test", "onClick"], R1 = { class: "mm-search" }, q1 = ["placeholder", "aria-label"], H1 = { class: "ss-table-wrap" }, K1 = { class: "ss-table mm-sv__table" }, W1 = { class: "mm-sv__ck" }, G1 = ["checked", "disabled", "aria-label", "title"], Y1 = { class: "num" }, J1 = { key: 0 }, Q1 = {
  colspan: "7",
  class: "mm-sv__empty"
}, X1 = ["data-test"], Z1 = { class: "mm-sv__ck" }, x1 = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], e$ = ["data-test"], t$ = { class: "mm-sv__st" }, l$ = ["title"], n$ = ["title", "data-test"], a$ = ["title", "data-test"], o$ = { class: "mono" }, s$ = ["data-test"], r$ = { class: "mono" }, i$ = { class: "num" }, c$ = ["disabled", "data-test", "onClick"], d$ = ["disabled", "onClick"], m$ = ["disabled", "data-test", "onClick"], u$ = ["disabled", "data-test", "title", "onClick"], p$ = ["disabled", "data-test", "onClick"], v$ = ["disabled", "data-test", "onClick"], k$ = ["disabled", "data-test", "onClick"], g$ = ["disabled", "data-test", "onClick"], y$ = ["disabled", "data-test", "onClick"], f$ = ["onClick"], $$ = { class: "mm-sv__foot" }, N$ = ["aria-label"], V$ = ["disabled", "aria-label"], E$ = ["aria-current", "onClick"], b$ = ["disabled", "aria-label"], h$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, _$ = { class: "mm-sv__f" }, B$ = { class: "mm-sv__f" }, S$ = {
  key: 0,
  class: "ss-muted"
}, w$ = { class: "mm-sv__consent" }, D$ = {
  key: 0,
  class: "ss-note danger"
}, C$ = ["disabled"], T$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, I$ = { class: "mm-sv__f" }, M$ = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, z$ = { class: "mm-sv__consent" }, A$ = ["disabled"], j$ = { key: 0 }, L$ = { key: 1 }, F$ = {
  key: 1,
  class: "ss-note danger"
}, P$ = ["disabled"], U$ = 8, O$ = /* @__PURE__ */ e.defineComponent({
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
    ], n = l, i = ze.useDialog(), u = $e.useNotificationStore(), o = e.ref([]), c = e.ref(!1), a = e.ref(!1), d = e.ref(""), s = e.ref({}), V = e.ref(null), g = e.ref("all"), k = e.ref(""), b = e.ref(1), S = e.ref(!1), p = e.reactive({ personId: "", path: "", consent: !1 }), v = e.ref(""), y = e.ref(null), L = e.ref(!1), j = e.reactive({ personId: "", consent: !1, recorded: null }), w = e.ref(""), C = e.computed(() => !!ve.value?.pushChannel || !!ve.value?.wecomConnected), M = e.computed(() => ve.value?.me.person?.id || ""), R = e.computed(() => !!ve.value?.me.isAdmin);
    function _(m) {
      const B = m.collectedBy && m.collectedBy !== m.person.id ? t.t("{name} 代为采集", { name: m.collectedByName || m.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: m.consentBy && m.consentBy !== m.person.id ? m.consentByName || m.consentBy : t.t("本人"), by: B });
    }
    function f(m) {
      const B = m.quality;
      return B ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: B.speechSec, snr: B.snrDb, lv: B.levelDb }) : "";
    }
    function E(m) {
      return (m.samples || []).map((B) => t.t("{title}（{s} 秒）", { title: B.meetingTitle || B.meetingId, s: B.seconds })).join(`
`);
    }
    const N = e.computed(() => ve.value?.pushChannel === "webhook"), z = e.computed(() => o.value.filter((m) => m.status === "collected").length), H = e.computed(() => Nl(z.value, o.value.length)), Y = (m) => m === "all" ? o.value.length : o.value.filter((B) => B.status === m).length, G = e.computed(() => o.value.filter((m) => g.value === "all" || m.status === g.value).filter((m) => Ut(m.person, m.deptName, k.value)).sort((m, B) => m.status === B.status ? (B.enrolledAt || 0) - (m.enrolledAt || 0) : m.status === "missing" ? -1 : 1)), I = e.computed(() => bl(G.value, b.value, U$)), h = e.ref(/* @__PURE__ */ new Set()), Q = e.ref(null), oe = e.computed(() => h.value.size > 0), O = e.computed(() => G.value.filter((m) => !m.left).map((m) => m.person.id)), q = e.computed(() => hl(h.value, O.value));
    e.watch([q, Q], ([m, B]) => {
      B && (B.indeterminate = m === "some");
    }, { immediate: !0 });
    const W = e.computed(() => nl(o.value, h.value)), A = e.computed(() => o.value.filter((m) => !m.left && m.status === "missing").length), ae = e.computed(() => oe.value ? t.t("复制所选 {n} 人的链接", { n: W.value.rows.length }) : A.value ? t.t("复制采集链接（未采集 {n} 人）", { n: A.value }) : t.t("复制采集链接")), $ = e.computed(() => oe.value ? N.value ? t.t("发到企微群（所选 {n} 人）", { n: W.value.rows.length }) : t.t("推送给所选 {n} 人", { n: W.value.rows.length }) : N.value ? t.t("发送到企微群（未采集 {n} 人）", { n: A.value }) : t.t("推送到企微（未采集 {n} 人）", { n: A.value }));
    function ee(m) {
      if (m.left) return;
      const B = new Set(h.value);
      B.has(m.person.id) ? B.delete(m.person.id) : B.add(m.person.id), h.value = B;
    }
    function K() {
      h.value = xr(h.value, O.value);
    }
    function ce() {
      h.value = /* @__PURE__ */ new Set();
    }
    async function X() {
      c.value = !0;
      try {
        const m = await ne("voiceprint.list");
        if (o.value = Array.isArray(m) ? m : [], h.value.size) {
          const B = new Set(o.value.filter((de) => !de.left).map((de) => de.person.id)), D = new Set([...h.value].filter((de) => B.has(de)));
          D.size !== h.value.size && (h.value = D);
        }
        d.value = "";
      } catch (m) {
        d.value = se.errorMessage(m);
      } finally {
        c.value = !1;
      }
    }
    e.watch(() => n.refreshSeq, () => {
      X();
    }, { immediate: !0 }), e.watch(() => j.personId, () => {
      j.consent = !1;
    });
    const F = (m) => o.value.find((B) => B.person.id === m)?.person.name || n.people.find((B) => B.id === m)?.name || m, T = e.computed(() => {
      const m = o.value.find((de) => de.person.id === j.personId), B = m?.person || n.people.find((de) => de.id === j.personId), D = m?.deptName || n.depts.find((de) => de.id === B?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: D,
        name: B?.name || ""
      });
    });
    async function J() {
      const m = await ne("voiceprint.link"), B = {};
      if (m && typeof m == "object" && Array.isArray(m.links))
        for (const ke of m.links) ke?.personId && ke.url && (B[ke.personId] = ke.url);
      const D = ve.value?.me.person?.id, de = St(m);
      if (D && de && !B[D] && (B[D] = de), !Object.keys(B).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return s.value = B, B;
    }
    async function re() {
      a.value = !0, d.value = "";
      try {
        const m = await J(), B = nl(o.value, h.value, { fallbackAll: !0 }), D = B.rows.filter((ke) => m[ke.person.id]);
        if (!D.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const de = D.map((ke) => `${ke.person.name}${ke.deptName ? ` · ${ke.deptName}` : ""}${t.t("：")}${m[ke.person.id]}`).join(`
`);
        await wt(de) ? u.success(B.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: D.length }) : B.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: D.length }) : t.t("已复制 {n} 人的采集链接", { n: D.length })) : d.value = t.t("复制失败，请重试");
      } catch (m) {
        d.value = se.errorMessage(m);
      } finally {
        a.value = !1;
      }
    }
    async function me(m) {
      a.value = !0, d.value = "";
      try {
        const D = (s.value[m.person.id] ? s.value : await J())[m.person.id];
        if (!D) throw new Error(t.t("没拿到 {name} 的采集链接", { name: m.person.name }));
        await wt(D) && u.success(t.t("已复制 {name} 的采集链接", { name: m.person.name }));
      } catch (B) {
        d.value = se.errorMessage(B);
      } finally {
        a.value = !1;
      }
    }
    async function ye() {
      const m = W.value, B = m.mode === "picked", D = B && m.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: m.collected }) : "";
      if (await i.confirm({
        title: N.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: B ? (N.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: m.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: m.rows.length })) + D : N.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        a.value = !0, d.value = "", V.value = null;
        try {
          const ke = await ne(
            "voiceprint.send",
            B ? { personIds: m.rows.map((Ce) => Ce.person.id) } : void 0
          );
          V.value = { sent: Number(ke?.sent) || 0, failed: Array.isArray(ke?.failed) ? ke.failed : [] }, ke?.skipped ? u.success(t.t("所有人都已采集过声纹，不用再发")) : V.value.failed.length || u.success(ke?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (ke) {
          d.value = se.errorMessage(ke);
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
          await ne("voiceprint.delete", { personId: m.person.id }), u.success(t.t("已删除并撤回授权")), await X();
        } catch (D) {
          d.value = se.errorMessage(D);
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
          await ne("voiceprint.samples.clear", { personId: m.person.id }), u.success(t.t("已删除补充样本")), await X();
        } catch (D) {
          d.value = se.errorMessage(D);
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
          await ne("voiceprint.autoLearn.set", { enabled: B, ...m.person.id !== M.value ? { personId: m.person.id } : {} }), u.success(B ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await X();
        } catch (D) {
          d.value = se.errorMessage(D);
        } finally {
          a.value = !1;
        }
      }
    }
    function pe(m) {
      Object.assign(p, { personId: m, path: "", consent: !1 }), v.value = "", y.value && (y.value.value = ""), S.value = !0;
    }
    function we(m) {
      const B = m.target.files?.[0];
      p.path = ni(B), v.value = B && !p.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function De() {
      a.value = !0, v.value = "";
      try {
        await ne("voiceprint.enroll", { personId: p.personId, path: p.path, consent: !0 }), S.value = !1, u.success(t.t("声纹已采集")), await X();
      } catch (m) {
        v.value = se.errorMessage(m);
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
          const m = await ne("voiceprint.enrollData", {
            personId: j.personId,
            consent: !0,
            data: j.recorded.data,
            ext: j.recorded.ext
          });
          L.value = !1, u.success(m?.seconds ? t.t("声纹已采集（{s} 秒）", { s: m.seconds }) : t.t("声纹已采集")), await X();
        } catch (m) {
          w.value = se.errorMessage(m);
        } finally {
          a.value = !1;
        }
      }
    }
    return (m, B) => (e.openBlock(), e.createElementBlock("div", B1, [
      e.createElementVNode("header", S1, [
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
        e.createElementVNode("div", w1, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value || oe.value && !W.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: re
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
          ], 8, D1),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !C.value || oe.value && !W.value.rows.length,
            title: C.value ? "" : m.$t("未连接企微"),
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
              e.toDisplayString($.value),
              1
              /* TEXT */
            )
          ], 8, C1)
        ])
      ]),
      C.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", T1, [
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
        I1,
        e.toDisplayString(m.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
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
            " " + e.toDisplayString(m.$t("已推送 {a} 人", { a: V.value.sent })),
            1
            /* TEXT */
          ),
          V.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(m.$t("，{b} 人失败：{names}", { b: V.value.failed.length, names: V.value.failed.slice(0, 6).map((D) => m.$t("{p0}（{p1}）", { p0: F(D.personId), p1: D.error })).join(m.$t("；")) })),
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
      d.value ? (e.openBlock(), e.createElementBlock("p", M1, [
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
      oe.value ? (e.openBlock(), e.createElementBlock("div", z1, [
        B[20] || (B[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(m.$t("已选 {n} 人", { n: W.value.rows.length })),
            1
            /* TEXT */
          ),
          W.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(m.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: W.value.collected })),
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
      e.createElementVNode("div", A1, [
        e.createElementVNode("div", j1, [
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
        e.createElementVNode("div", L1, [
          e.createElementVNode("i", F1, [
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
            e.toDisplayString(m.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: H.value, n: o.value.length - z.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", P1, [
        e.createElementVNode("nav", U1, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(r, (D) => e.createElementVNode("button", {
              key: D.key,
              type: "button",
              role: "tab",
              "aria-selected": g.value === D.key,
              class: e.normalizeClass({ on: g.value === D.key }),
              "data-test": `mm-vp-filter-${D.key}`,
              onClick: (de) => {
                g.value = D.key, b.value = 1;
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
            ], 10, O1)),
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
        e.createElementVNode("label", R1, [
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
            "onUpdate:modelValue": B[0] || (B[0] = (D) => k.value = D),
            type: "search",
            placeholder: m.$t("搜索员工"),
            "aria-label": m.$t("搜索员工"),
            onInput: B[1] || (B[1] = (D) => b.value = 1)
          }, null, 40, q1), [
            [e.vModelText, k.value]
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
      e.createElementVNode("div", H1, [
        e.createElementVNode("table", K1, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", W1, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: Q,
                  type: "checkbox",
                  checked: q.value === "all",
                  disabled: !O.value.length,
                  "aria-label": m.$t("全选当前筛选结果"),
                  title: m.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: O.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: K
                }, null, 40, G1)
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
                Y1,
                e.toDisplayString(m.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            I.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", J1, [
              e.createElementVNode(
                "td",
                Q1,
                e.toDisplayString(c.value ? m.$t("加载中…") : m.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.value.rows, (D) => (e.openBlock(), e.createElementBlock("tr", {
                key: D.person.id,
                class: e.normalizeClass({ picked: h.value.has(D.person.id) }),
                "data-test": `mm-vp-row-${D.person.id}`
              }, [
                e.createElementVNode("td", Z1, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: h.value.has(D.person.id),
                    disabled: !!D.left,
                    "aria-label": m.$t("选择 {name}", { name: D.person.name }),
                    title: D.left ? m.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${D.person.id}`,
                    onChange: (de) => ee(D)
                  }, null, 40, x1)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(ot, {
                    name: D.person.name
                  }, null, 8, ["name"]),
                  D.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${D.person.id}`
                  }, e.toDisplayString(m.$t("已离职")), 9, e$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(D.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", t$, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", D.status === "collected" ? "ok" : "warn"]),
                      title: f(D)
                    }, e.toDisplayString(D.status === "collected" ? m.$t("已采集") : m.$t("未采集")), 11, l$),
                    D.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: m.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${D.person.id}`
                    }, e.toDisplayString(m.$t("建议重录")), 9, n$)) : e.createCommentVNode("v-if", !0),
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
                    ], 8, a$)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", o$, [
                  e.createTextVNode(
                    e.toDisplayString(D.consentAt ? e.unref(He)(D.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  D.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${D.person.id}`
                  }, e.toDisplayString(_(D)), 9, s$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  r$,
                  e.toDisplayString(D.enrolledAt ? e.unref(He)(D.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", i$, [
                  D.status === "collected" && D.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: a.value,
                    "data-test": `mm-vp-del-${D.person.id}`,
                    onClick: (de) => he(D)
                  }, e.toDisplayString(m.$t("删除（已离职）")), 9, c$)) : D.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      D.person.id === M.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (de) => Se(D)
                          }, e.toDisplayString(D.autoLearn ? m.$t("关闭会议补充") : m.$t("开启会议补充")), 9, d$),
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
                      )) : R.value && D.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-learn-off-${D.person.id}`,
                            onClick: (de) => Se(D)
                          }, e.toDisplayString(m.$t("关闭会议补充")), 9, m$),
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
                      D.extraCount && (D.person.id === M.value || R.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-samples-clear-${D.person.id}`,
                            title: E(D),
                            onClick: (de) => Ne(D)
                          }, e.toDisplayString(m.$t("删除补充样本")), 9, u$),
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
                          }, e.toDisplayString(m.$t("复制重录链接")), 9, p$),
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
                      }, e.toDisplayString(m.$t("现场重录")), 9, v$),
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
                      }, e.toDisplayString(m.$t("删除（撤回授权）")), 9, k$)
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
                      }, e.toDisplayString(m.$t("现场录音")), 9, g$),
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
                      }, e.toDisplayString(m.$t("复制链接")), 9, y$),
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
                      }, e.toDisplayString(m.$t("代为采集")), 9, f$)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, X1))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", $$, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(m.$t("共 {n} 人", { n: G.value.length })),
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
        I.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": m.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: I.value.page <= 1,
            "aria-label": m.$t("上一页"),
            onClick: B[4] || (B[4] = (D) => b.value = I.value.page - 1)
          }, [...B[34] || (B[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, V$),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(I.value.pages, (D) => (e.openBlock(), e.createElementBlock("button", {
              key: D,
              type: "button",
              class: e.normalizeClass({ on: D === I.value.page }),
              "aria-current": D === I.value.page ? "page" : void 0,
              onClick: (de) => b.value = D
            }, e.toDisplayString(D), 11, E$))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: I.value.page >= I.value.pages,
            "aria-label": m.$t("下一页"),
            onClick: B[5] || (B[5] = (D) => b.value = I.value.page + 1)
          }, [...B[35] || (B[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, b$)
        ], 8, N$)) : e.createCommentVNode("v-if", !0)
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
          ], 8, C$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", h$, [
            e.createElementVNode("div", _$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(m.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: p.personId,
                "onUpdate:modelValue": B[6] || (B[6] = (D) => p.personId = D),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", B$, [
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
                  ref: y,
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
                S$,
                e.toDisplayString(p.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", w$, [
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
            v.value ? (e.openBlock(), e.createElementBlock("p", D$, [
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
          ], 8, P$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", T$, [
            e.createElementVNode("div", I$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(m.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: j.personId,
                "onUpdate:modelValue": B[10] || (B[10] = (D) => j.personId = D),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              j.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                M$,
                e.toDisplayString(m.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            L.value ? (e.openBlock(), e.createBlock(Dl, {
              key: 0,
              script: T.value,
              disabled: a.value,
              onRecorded: B[11] || (B[11] = (D) => j.recorded = D),
              onReset: B[12] || (B[12] = (D) => j.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", z$, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": B[13] || (B[13] = (D) => j.consent = D),
                type: "checkbox",
                disabled: !j.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, A$), [
                [e.vModelCheckbox, j.consent]
              ]),
              j.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                L$,
                e.toDisplayString(j.personId === M.value ? m.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : m.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                j$,
                e.toDisplayString(m.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            w.value ? (e.openBlock(), e.createElementBlock("p", F$, [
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
}), R$ = /* @__PURE__ */ ue(O$, [["__scopeId", "data-v-de34ed81"]]), q$ = {
  class: "mm-so",
  "data-test": "mm-org"
}, H$ = { class: "mm-sp__head" }, K$ = { class: "ss-actions" }, W$ = ["disabled"], G$ = ["disabled"], Y$ = {
  key: 0,
  class: "ss-note warn"
}, J$ = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, Q$ = {
  key: 2,
  class: "ss-note danger"
}, X$ = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, Z$ = { class: "mm-so__lasthead" }, x$ = {
  key: 0,
  class: "ss-chip bad"
}, eN = {
  key: 0,
  class: "ss-note danger"
}, tN = { class: "mm-so__diff" }, lN = ["disabled", "aria-expanded", "onClick"], nN = {
  key: 1,
  class: "mm-so__names"
}, aN = {
  key: 4,
  class: "ss-muted"
}, oN = { class: "mm-so__cols" }, sN = ["aria-label"], rN = { class: "mm-so__cap" }, iN = ["data-test", "onClick"], cN = {
  key: 0,
  class: "ss-muted"
}, dN = { class: "ss-table-wrap" }, mN = { class: "ss-table" }, uN = { key: 0 }, pN = {
  colspan: "7",
  class: "mm-so__empty"
}, vN = ["data-test"], kN = ["placeholder"], gN = ["placeholder"], yN = { class: "mm-so__ops" }, fN = ["disabled", "onClick"], $N = ["title"], NN = { class: "mono" }, VN = { class: "mm-so__ops" }, EN = ["data-test", "onClick"], bN = /* @__PURE__ */ e.defineComponent({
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
    ], i = l, u = r, o = $e.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.ref(null), s = e.ref(""), V = e.ref(""), g = e.computed(() => !!ve.value?.wecomConnected), k = (E) => ve.value?.org.source !== "demo" || !!E.wecomIdManual, b = (E) => E.mobile || E.wecomUserId && k(E) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), S = e.ref(""), p = e.reactive({ mobile: "", wecomUserId: "" });
    function v(E) {
      S.value = E.id, p.mobile = E.mobile || "", p.wecomUserId = E.wecomUserId && k(E) ? E.wecomUserId : "";
    }
    async function y(E) {
      c.value = !0, a.value = "";
      try {
        const N = { personId: E.id, mobile: p.mobile.trim() };
        (p.wecomUserId.trim() || k(E)) && (N.wecomUserId = p.wecomUserId.trim()), await ne("org.person.contact", N), S.value = "", o.success(t.t("已保存")), u("changed");
      } catch (N) {
        a.value = se.errorMessage(N);
      } finally {
        c.value = !1;
      }
    }
    async function L() {
      c.value = !0, a.value = "";
      try {
        const E = await ne("org.importFile");
        if (!E) return;
        d.value = E, o.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: E.added.length, b: E.changed.length, c: E.left.length })), u("changed");
      } catch (E) {
        a.value = se.errorMessage(E);
      } finally {
        c.value = !1;
      }
    }
    const j = e.computed(() => d.value ?? ve.value?.org.lastSync ?? null), w = e.computed(() => i.people.filter((E) => E.deptId === V.value && !E.left)), C = (E) => i.people.find((N) => N.id === E)?.name || E, M = (E) => i.people.filter((N) => N.deptId === E && !N.left).length, R = (E) => E.leaderIds.map(C).join(t.t("、")), _ = (E) => {
      const N = i.depts.find((z) => z.id === V.value);
      return N ? N.leaderIds.indexOf(E) + 1 : 0;
    };
    e.watch(() => i.depts, (E) => {
      E.some((N) => N.id === V.value) || (V.value = E[0]?.id ?? "");
    }, { immediate: !0 });
    async function f() {
      c.value = !0, a.value = "";
      try {
        const E = await ne("org.sync");
        d.value = E, E?.error ? a.value = E.error : o.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: E?.added?.length ?? 0, b: E?.changed?.length ?? 0, c: E?.left?.length ?? 0 })), u("changed");
      } catch (E) {
        a.value = se.errorMessage(E);
      } finally {
        c.value = !1;
      }
    }
    return (E, N) => (e.openBlock(), e.createElementBlock("div", q$, [
      e.createElementVNode("header", H$, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(E.$t("通讯录同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(E.$t("人员只来自企微通讯录：部门、部门负责人（任务下发给第一位）、成员、职务、直属上级。系统内不维护人员信息；离职人员保留历史数据，不能再被选。")),
            1
            /* TEXT */
          ),
          e.createElementVNode("p", null, [
            e.createTextVNode(
              e.toDisplayString(E.$t("没有企微自建应用时，可以导入企微管理后台导出的通讯录表格（通讯录 → 批量导入/导出 → 导出成员）。群消息按手机号或企微账号提醒本人，表里没有的可以在下面逐个填。")) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              "data-test": "mm-org-link-contacts",
              onClick: N[0] || (N[0] = (z) => e.unref(Ie)(e.unref(Ue).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(E.$t("去企微后台导出")) + " ",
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
        e.createElementVNode("div", K$, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-org-import",
            onClick: L
          }, [
            N[5] || (N[5] = e.createElementVNode(
              "i",
              { class: "ri-file-excel-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(E.$t("导入通讯录表格")),
              1
              /* TEXT */
            )
          ], 8, W$),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: c.value,
            "data-test": "mm-org-sync",
            onClick: f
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
              e.toDisplayString(E.$t("立即同步")),
              1
              /* TEXT */
            )
          ], 8, G$)
        ])
      ]),
      g.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Y$, [
        N[6] || (N[6] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(E.$t("未连接企微：「立即同步」会载入演示组织。到「消息推送」里填好 CorpID / AgentID / Secret 后再同步，就是真实通讯录。")),
          1
          /* TEXT */
        )
      ])),
      j.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", J$, [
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
            e.renderList(j.value.warnings, (z, H) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: H },
              e.toDisplayString(z),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", Q$, [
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
      j.value ? (e.openBlock(), e.createElementBlock("section", X$, [
        e.createElementVNode("div", Z$, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(E.$t("上次同步")),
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
            e.toDisplayString(E.$t("操作人 {name}", { name: C(j.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", j.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(j.value.source === "wecom" ? E.$t("企微通讯录") : j.value.source === "import" ? E.$t("导入的通讯录") : E.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          j.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            x$,
            e.toDisplayString(E.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        j.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          eN,
          e.toDisplayString(j.value.error),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", tN, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n, (z) => e.createElementVNode(
              "li",
              {
                key: z.key,
                class: e.normalizeClass(z.key)
              },
              [
                e.createElementVNode("button", {
                  type: "button",
                  disabled: !j.value[z.key].length,
                  "aria-expanded": s.value === z.key,
                  onClick: (H) => s.value = s.value === z.key ? "" : z.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(j.value[z.key].length),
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
                ], 8, lN)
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
          nN,
          e.toDisplayString(j.value[s.value].map(C).join(E.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        aN,
        e.toDisplayString(E.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", oN, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": E.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            rN,
            e.toDisplayString(E.$t("部门（{n}）", { n: l.depts.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l.depts, (z) => (e.openBlock(), e.createElementBlock("button", {
              key: z.id,
              type: "button",
              class: e.normalizeClass({ on: V.value === z.id }),
              "data-test": `mm-org-dept-${z.id}`,
              onClick: (H) => V.value = z.id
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
                e.toDisplayString(E.$t("{n} 人", { n: M(z.id) })) + " · " + e.toDisplayString(E.$t("负责人 {names}", { names: R(z) || "—" })),
                1
                /* TEXT */
              )
            ], 10, iN))),
            128
            /* KEYED_FRAGMENT */
          )),
          l.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            cN,
            e.toDisplayString(E.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, sN),
        e.createElementVNode("div", dN, [
          e.createElementVNode("table", mN, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(E.$t("姓名")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(E.$t("职务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(E.$t("直属上级")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(E.$t("部门负责人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(E.$t("企微账号")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(E.$t("手机号")),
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
              w.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", uN, [
                e.createElementVNode(
                  "td",
                  pN,
                  e.toDisplayString(E.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(w.value, (z) => (e.openBlock(), e.createElementBlock("tr", {
                  key: z.id,
                  "data-test": `mm-org-row-${z.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(ot, {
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
                    e.toDisplayString(z.leaderId ? C(z.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    _(z.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", _(z.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(_(z.id) === 1 ? E.$t("第一负责人") : E.$t("负责人 {n}", { n: _(z.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  S.value === z.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": N[1] || (N[1] = (H) => p.wecomUserId = H),
                          class: "mm-so__in mono",
                          placeholder: E.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, kN), [
                          [e.vModelText, p.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": N[2] || (N[2] = (H) => p.mobile = H),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: E.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, gN), [
                          [e.vModelText, p.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", yN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: c.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (H) => y(z)
                        }, e.toDisplayString(E.$t("保存")), 9, fN),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: N[3] || (N[3] = (H) => S.value = "")
                          },
                          e.toDisplayString(E.$t("取消")),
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
                        title: b(z)
                      }, e.toDisplayString(z.wecomUserId && k(z) ? z.wecomUserId : "—"), 9, $N),
                      e.createElementVNode(
                        "td",
                        NN,
                        e.toDisplayString(z.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", VN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${z.id}`,
                          onClick: (H) => v(z)
                        }, e.toDisplayString(E.$t("编辑")), 9, EN)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, vN))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), hN = /* @__PURE__ */ ue(bN, [["__scopeId", "data-v-8cd11796"]]), _N = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, BN = { class: "mm-sp__head" }, SN = {
  key: 0,
  class: "ss-note danger"
}, wN = { class: "mm-sr__cols" }, DN = { class: "mm-sr__card" }, CN = { class: "ss-muted" }, TN = { class: "mm-sr__card" }, IN = { class: "ss-muted" }, MN = {
  key: 1,
  class: "ss-note warn"
}, zN = { class: "ss-actions" }, AN = ["disabled"], jN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = ze.useDialog(), o = $e.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.reactive({ adminIds: [], projectCreatorIds: [] }), s = (p, v) => p.length === v.length && p.every((y) => v.includes(y)), V = e.computed(() => !s(d.adminIds, n.settings.adminIds) || !s(d.projectCreatorIds, n.settings.projectCreatorIds)), g = e.computed(() => ve.value?.me.person?.id || ""), k = e.computed(() => !!g.value && n.settings.adminIds.includes(g.value) && !d.adminIds.includes(g.value));
    function b() {
      d.adminIds = [...n.settings.adminIds], d.projectCreatorIds = [...n.settings.projectCreatorIds];
    }
    e.watch(() => n.settings, b, { immediate: !0 });
    async function S() {
      if (!(k.value && !await u.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        c.value = !0, a.value = "";
        try {
          const p = await ne("settings.save", { patch: { adminIds: d.adminIds, projectCreatorIds: d.projectCreatorIds } });
          o.success(t.t("角色权限已保存")), i("saved", p);
        } catch (p) {
          a.value = se.errorMessage(p);
        } finally {
          c.value = !1;
        }
      }
    }
    return (p, v) => (e.openBlock(), e.createElementBlock("div", _N, [
      e.createElementVNode("header", BN, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", SN, [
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
      e.createElementVNode("div", wN, [
        e.createElementVNode("section", DN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(p.$t("管理员（{n}）", { n: d.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            CN,
            e.toDisplayString(p.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: d.adminIds,
            "onUpdate:modelValue": v[0] || (v[0] = (y) => d.adminIds = y),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", TN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(p.$t("可新建项目的人（{n}）", { n: d.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            IN,
            e.toDisplayString(p.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: d.projectCreatorIds,
            "onUpdate:modelValue": v[1] || (v[1] = (y) => d.projectCreatorIds = y),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      k.value ? (e.openBlock(), e.createElementBlock("p", MN, [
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
      e.createElementVNode("div", zN, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !V.value || !d.adminIds.length,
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
        ], 8, AN),
        V.value ? (e.openBlock(), e.createElementBlock(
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
}), LN = /* @__PURE__ */ ue(jN, [["__scopeId", "data-v-cae13c9f"]]), FN = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, PN = ["aria-label"], UN = ["aria-checked"], ON = ["aria-checked"], RN = {
  key: 0,
  class: "ss-muted"
}, qN = { class: "mm-asr__tag" }, HN = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, KN = { class: "mm-asr__facts" }, WN = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, GN = { class: "mm-asr__act" }, YN = ["disabled"], JN = { key: 0 }, QN = ["disabled"], XN = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, ZN = { class: "ss-table-wrap" }, xN = { class: "ss-table mm-asr__table" }, eV = { class: "num" }, tV = { class: "num" }, lV = { class: "num" }, nV = { class: "num" }, aV = { class: "num" }, oV = ["data-test"], sV = { class: "num" }, rV = { class: "num" }, iV = { class: "num" }, cV = { class: "num" }, dV = { class: "num" }, mV = { class: "mm-asr__cell-act" }, uV = { class: "ss-chip ok" }, pV = ["disabled", "data-test", "onClick"], vV = ["disabled", "data-test", "onClick"], kV = {
  key: 2,
  class: "ss-muted"
}, gV = { class: "ss-muted mm-asr__src" }, yV = { class: "ss-field mm-asr__pref" }, fV = { value: "auto" }, $V = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, NV = { class: "ss-field" }, VV = { value: "dashscope" }, EV = { value: "siliconflow" }, bV = { value: "custom" }, hV = { class: "ss-field" }, _V = { class: "ss-field" }, BV = { id: "mm-asr-models" }, SV = ["value"], wV = { class: "ss-field" }, DV = {
  key: 0,
  class: "mm-asr__set"
}, CV = { class: "mm-asr__secret" }, TV = ["type", "placeholder"], IV = ["title"], MV = { class: "ss-note info" }, zV = { class: "mm-asr__act" }, AV = ["disabled"], jV = ["disabled"], LV = ["disabled"], FV = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, PV = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, UV = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, OV = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(l, { expose: r, emit: n }) {
    const i = n, u = $e.useNotificationStore(), o = e.ref(null), c = e.ref(!1), a = e.ref(!1), d = e.ref(""), s = e.ref(""), V = e.ref(""), g = e.ref(""), k = e.ref(null), b = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), S = e.ref("local"), p = e.ref("auto"), v = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), y = e.ref(!1), L = e.ref(""), j = e.ref(!1), w = e.computed(() => o.value?.asr.presets ?? []), C = e.computed(() => w.value.find((X) => X.id === v.provider)), M = e.computed(() => C.value?.models ?? []), R = e.computed(() => C.value?.keyUrl || ""), _ = e.computed(() => !!o.value?.models.asrReady), f = e.computed(() => o.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), E = e.computed(() => {
      const X = o.value?.recommend, F = o.value?.hardware;
      if (!X?.downgradeReason || !F) return "";
      const T = X.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: F.memGb }) : X.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: F.cores }) : t.t("磁盘只剩 {n} GB", { n: F.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: T });
    }), N = e.computed(() => {
      const X = o.value;
      if (!X) return [];
      const F = X.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: F ? t.t("约 {n} 分钟", { n: F.firered }) : "—", size: "1.2 GB", ready: !!X.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: F ? t.t("约 {n} 分钟", { n: F.sensevoice }) : "—", size: "228 MB", ready: !!X.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: X.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function z(X) {
      S.value = X.asr.mode, p.value = X.asr.localModel;
      const F = X.asr.cloud, T = F?.provider ?? "dashscope", J = X.asr.presets.find((re) => re.id === T);
      Object.assign(v, { provider: T, baseUrl: F?.baseUrl ?? J?.baseUrl ?? "", model: F?.model ?? J?.models[0] ?? "", apiKey: "" });
    }
    function H(X) {
      if (!X) return;
      const F = X.activeId && b.has(X.activeId) ? X.activeId : (X.queue || []).find((J) => b.has(J)) || "", T = !!V.value;
      V.value = F, F ? (g.value = X.line || t.t("正在下载…"), k.value = typeof X.percent == "number" ? X.percent : null, s.value = "") : (k.value = null, X.error ? (s.value = X.error, g.value = "") : T && (g.value = X.line || t.t("下载完成")));
    }
    async function Y() {
      c.value = !0;
      try {
        const X = await ne("setup.status");
        o.value = X, X && (z(X), H(X.modelDownload)), X?.modelDownload?.error || (s.value = "");
      } catch (X) {
        s.value = se.errorMessage(X);
      } finally {
        c.value = !1;
      }
    }
    async function G(X, F) {
      a.value = !0, d.value = X, s.value = "";
      try {
        await F();
      } catch (T) {
        s.value = se.errorMessage(T);
      } finally {
        a.value = !1, d.value = "";
      }
    }
    function I(X) {
      if (L.value = "", X === "cloud") {
        S.value = "cloud";
        return;
      }
      S.value = "local", o.value?.asr.mode !== "local" && h();
    }
    function h() {
      return G("mode", async () => {
        const X = await ne("asr.mode.save", { mode: S.value === "cloud" ? "cloud" : "local", localModel: p.value });
        o.value && X && (o.value.asr = X), i("changed");
      });
    }
    function Q() {
      const X = C.value;
      v.baseUrl = X?.baseUrl ?? "", v.model = X?.models[0] ?? "", L.value = "";
    }
    function oe() {
      return { provider: v.provider, baseUrl: v.baseUrl.trim(), model: v.model.trim(), apiKey: v.apiKey.trim() };
    }
    function O() {
      return L.value = "", G("test", async () => {
        const X = await ne("asr.cloud.test", oe());
        j.value = !!X?.ok, L.value = X?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: X.ms ?? 0 }) : X?.error || t.t("连接失败");
      });
    }
    function q() {
      return G("save", async () => {
        await ne("asr.cloud.save", oe());
        const X = await ne("asr.mode.save", { mode: "cloud", localModel: p.value });
        o.value && X && (o.value.asr = X), v.apiKey = "", y.value = !1, u.success(t.t("已改为在线接口转写")), i("changed");
      });
    }
    async function W() {
      if (await Oe(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。"), { danger: !0 }))
        return G("clear", async () => {
          const X = await ne("asr.cloud.save", { clear: !0 });
          o.value && X && (o.value.asr = X, z(o.value)), i("changed");
        });
    }
    async function A() {
      if (y.value) {
        y.value = !1;
        return;
      }
      if (!v.apiKey && o.value?.asr.cloud?.hasKey)
        try {
          v.apiKey = (await ne("asr.cloud.reveal"))?.apiKey || "";
        } catch (X) {
          s.value = se.errorMessage(X);
          return;
        }
      y.value = !0;
    }
    function ae() {
      Ie(R.value);
    }
    const $ = () => window.electronAPI?.pyExt;
    async function ee(X, F = !1) {
      const T = F ? [...X] : X.filter((re) => !(re === "asr-meeting-firered2" && o.value?.models.fireRed) && !(re === "asr-meeting-sensevoice" && o.value?.models.senseVoice));
      if (!T.length) {
        g.value = t.t("下载完成"), i("changed");
        return;
      }
      s.value = "", V.value = T[0], k.value = 0, g.value = t.t("开始下载…");
      try {
        const re = await ne("model.download.start", { ids: T, ...F ? { force: !0 } : {} });
        H(re);
        return;
      } catch (re) {
        const me = se.errorMessage(re);
        if (!/未知操作|unexpected action/i.test(me)) {
          V.value = "", k.value = null, s.value = me;
          return;
        }
      }
      const J = $();
      if (!J?.install) {
        V.value = "", k.value = null, s.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const re of T) {
          V.value = re, g.value = t.t("开始下载…"), F && J.remove && await J.remove(re);
          const me = await J.install(re);
          if (!me?.ok) {
            s.value = me?.error || t.t("下载失败");
            break;
          }
          await Y();
        }
        s.value || (g.value = t.t("下载完成")), i("changed");
      } catch (re) {
        s.value = se.errorMessage(re);
      } finally {
        V.value = "", k.value = null;
      }
    }
    let K = null, ce = null;
    return e.onMounted(() => {
      Y(), ce = Re((F) => {
        if (F.type !== "model_download") return;
        const T = V.value;
        H(F.status), T && !V.value && Y().then(() => i("changed"));
      });
      const X = $();
      X?.onInstallProgress && (K = X.onInstallProgress((F) => {
        F?.id && F.id === V.value && F.line && (g.value = String(F.line).slice(0, 200));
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
    }), r({ reload: Y }), (X, F) => (e.openBlock(), e.createElementBlock("section", FN, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": X.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": S.value !== "cloud",
          class: e.normalizeClass({ on: S.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: F[0] || (F[0] = (T) => I("local"))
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
        ], 10, UN),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": S.value === "cloud",
          class: e.normalizeClass({ on: S.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: F[1] || (F[1] = (T) => I("cloud"))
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
        ], 10, ON)
      ], 8, PN),
      c.value && !o.value ? (e.openBlock(), e.createElementBlock("p", RN, [
        F[12] || (F[12] = e.createElementVNode(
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
      ])) : o.value && S.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode(
            "article",
            {
              class: e.normalizeClass(["mm-asr__best", { ready: _.value }]),
              "data-test": "mm-asr-best"
            },
            [
              e.createElementVNode("header", null, [
                e.createElementVNode("span", qN, [
                  F[13] || (F[13] = e.createElementVNode(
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
                _.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  HN,
                  e.toDisplayString(X.$t("已就绪")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(f.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(f.value.desc),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", KN, [
                e.createElementVNode("li", null, [
                  F[14] || (F[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(X.$t("约 {n} MB", { n: o.value.recommend.sizeMb })),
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
                    e.toDisplayString(X.$t("1 小时录音约 {n} 分钟", { n: o.value.recommend.estMinPerHour })),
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
                    e.toDisplayString(X.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              o.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", WN, [
                F[17] || (F[17] = e.createElementVNode(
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
              e.createElementVNode("div", GN, [
                _.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!V.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: F[3] || (F[3] = (T) => ee(o.value.recommend.installIds, !0))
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
                    e.toDisplayString(X.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, QN)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!V.value,
                      "data-test": "mm-asr-best-install",
                      onClick: F[2] || (F[2] = (T) => ee(o.value.recommend.installIds))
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
                        e.toDisplayString(X.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, YN),
                    o.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      JN,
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
          e.createElementVNode("details", XN, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(X.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", ZN, [
              e.createElementVNode("table", xN, [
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
                      eV,
                      e.toDisplayString(X.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      tV,
                      e.toDisplayString(X.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      lV,
                      e.toDisplayString(X.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      nV,
                      e.toDisplayString(X.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      aV,
                      e.toDisplayString(X.$t("体积")),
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
                    e.renderList(N.value, (T) => (e.openBlock(), e.createElementBlock("tr", {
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
                        sV,
                        e.toDisplayString(T.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        rV,
                        e.toDisplayString(T.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        iV,
                        e.toDisplayString(T.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        cV,
                        e.toDisplayString(T.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        dV,
                        e.toDisplayString(T.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", mV, [
                        T.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              uV,
                              e.toDisplayString(X.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            T.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!V.value,
                              "data-test": `mm-asr-reinstall-${T.key}`,
                              onClick: (J) => ee([T.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(V.value === T.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                            ], 8, pV)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : T.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!V.value,
                          "data-test": `mm-asr-install-${T.key}`,
                          onClick: (J) => ee([T.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(V.value === T.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                        ], 8, vV)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          kV,
                          e.toDisplayString(X.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, oV))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              gV,
              e.toDisplayString(X.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", yV, [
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
                  "onUpdate:modelValue": F[4] || (F[4] = (T) => p.value = T),
                  "data-test": "mm-asr-pref",
                  onChange: F[5] || (F[5] = (T) => h())
                },
                [
                  e.createElementVNode(
                    "option",
                    fV,
                    e.toDisplayString(X.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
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
      )) : o.value && S.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", $V, [
        e.createElementVNode("label", NV, [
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
              "onUpdate:modelValue": F[6] || (F[6] = (T) => v.provider = T),
              "data-test": "mm-asr-cloud-provider",
              onChange: Q
            },
            [
              e.createElementVNode(
                "option",
                VV,
                e.toDisplayString(X.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                EV,
                e.toDisplayString(X.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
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
                bV,
                e.toDisplayString(X.$t("其他（OpenAI 兼容接口）")),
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
        e.createElementVNode("label", hV, [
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
              "onUpdate:modelValue": F[7] || (F[7] = (T) => v.baseUrl = T),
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
        e.createElementVNode("label", _V, [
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
              "onUpdate:modelValue": F[8] || (F[8] = (T) => v.model = T),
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
          e.createElementVNode("datalist", BV, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(M.value, (T) => (e.openBlock(), e.createElementBlock("option", {
                key: T,
                value: T
              }, null, 8, SV))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", wV, [
          e.createElementVNode("span", null, [
            F[23] || (F[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            o.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              DV,
              e.toDisplayString(X.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", CV, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": F[9] || (F[9] = (T) => v.apiKey = T),
              type: y.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: o.value.asr.cloud?.hasKey ? X.$t("已保存，点右边的眼睛查看") : X.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, TV), [
              [e.vModelDynamic, v.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: y.value ? X.$t("隐藏") : X.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: A
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(y.value ? "ri-eye-off-line" : "ri-eye-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, IV)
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
        e.createElementVNode("p", MV, [
          F[24] || (F[24] = e.createElementVNode(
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
        e.createElementVNode("div", zV, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value,
            "data-test": "mm-asr-cloud-test",
            onClick: O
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
          ], 8, AV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !v.model.trim() || !(v.apiKey.trim() || o.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: q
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
          ], 8, jV),
          o.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: a.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: W
          }, e.toDisplayString(X.$t("清除在线接口")), 9, LV)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      V.value && k.value !== null ? (e.openBlock(), e.createElementBlock("div", FV, [
        e.createElementVNode(
          "i",
          {
            style: e.normalizeStyle({ width: `${k.value}%` })
          },
          null,
          4
          /* STYLE */
        )
      ])) : e.createCommentVNode("v-if", !0),
      g.value ? (e.openBlock(), e.createElementBlock(
        "p",
        PV,
        e.toDisplayString(g.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      s.value ? (e.openBlock(), e.createElementBlock("p", UV, [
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
}), Cl = /* @__PURE__ */ ue(OV, [["__scopeId", "data-v-c6d76b1e"]]), RV = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, qV = { class: "mm-sp__head" }, HV = {
  key: 0,
  class: "ss-note danger"
}, KV = { class: "mm-sa__block" }, WV = { class: "ss-muted" }, GV = { class: "ss-field" }, YV = ["placeholder"], JV = { class: "ss-muted" }, QV = {
  key: 0,
  class: "mm-sa__hw",
  "data-test": "mm-ai-hotword"
}, XV = {
  class: "ss-chip ok",
  "data-test": "mm-ai-hotword-ready"
}, ZV = { class: "ss-muted" }, xV = { class: "ss-chip warn" }, eE = { class: "ss-muted" }, tE = ["disabled"], lE = {
  key: 2,
  class: "mm-sa__hwbar"
}, nE = {
  key: 3,
  class: "ss-muted mono",
  "data-test": "mm-ai-hotword-log"
}, aE = {
  key: 4,
  class: "ss-note danger"
}, oE = { class: "mm-sa__block" }, sE = { class: "mm-sa__range" }, rE = { class: "ss-muted" }, iE = { class: "mm-sa__block" }, cE = { class: "ss-field" }, dE = ["placeholder"], mE = { class: "ss-field" }, uE = ["placeholder"], pE = { class: "ss-field" }, vE = ["placeholder"], kE = { class: "ss-actions" }, gE = ["disabled"], yE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: r }) {
    const n = l, i = r, u = $e.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.reactive({ voiceprintThreshold: 0.55, glossary: "", planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function d(y) {
      const L = y.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(L.voiceprintThreshold) ? L.voiceprintThreshold : 0.55,
        glossary: L.glossary ?? "",
        planPrompt: L.planPrompt ?? "",
        summaryPrompt: L.summaryPrompt ?? "",
        organizePrompt: L.organizePrompt ?? ""
      };
    }
    const s = e.reactive({ loaded: !1, ready: !1, id: "asr-meeting-seaco-hotword", sizeMb: 337, installing: !1, pct: null, line: "", error: "" });
    function V(y) {
      if (!y) return !1;
      const L = y.activeId === s.id || (y.queue || []).includes(s.id), j = s.installing;
      return s.installing = L, L ? (s.line = y.line || t.t("正在下载…"), s.pct = typeof y.percent == "number" ? y.percent : null, s.error = "") : j && (s.pct = null, y.error ? (s.error = y.error, s.line = "") : s.line = y.line || t.t("下载完成")), j && !L;
    }
    async function g() {
      try {
        const y = await ne("setup.status");
        s.ready = !!y?.models?.hotword, y?.recommend?.hotwordInstallId && (s.id = y.recommend.hotwordInstallId), y?.recommend?.hotwordSizeMb && (s.sizeMb = y.recommend.hotwordSizeMb), V(y?.modelDownload), s.loaded = !0;
      } catch {
        s.loaded = !1;
      }
    }
    async function k() {
      s.error = "", s.installing = !0, s.pct = 0, s.line = t.t("开始下载…");
      try {
        V(await ne("model.download.start", { ids: [s.id] }));
      } catch (y) {
        s.installing = !1, s.error = se.errorMessage(y);
      }
    }
    let b = null;
    e.onMounted(() => {
      g(), b = Re((y) => {
        y.type === "model_download" && V(y.status) && g();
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
        const y = Math.max(0, Math.min(1, Number(a.voiceprintThreshold) || 0.55)), L = {
          voiceprintThreshold: Math.round(y * 100) / 100,
          glossary: a.glossary.trim(),
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: a.planPrompt.trim(),
          summaryPrompt: a.summaryPrompt.trim(),
          organizePrompt: a.organizePrompt.trim()
        }, j = await ne("settings.save", { patch: { ai: L } });
        u.success(t.t("AI 能力配置已保存")), i("saved", j);
      } catch (y) {
        c.value = se.errorMessage(y);
      } finally {
        o.value = !1;
      }
    }
    return (y, L) => (e.openBlock(), e.createElementBlock("div", RV, [
      e.createElementVNode("header", qV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(y.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(y.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", HV, [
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
      e.createElementVNode("section", KV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(y.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(Cl),
        e.createElementVNode(
          "p",
          WV,
          e.toDisplayString(y.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", GV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(y.$t("转写术语表（热词）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": L[0] || (L[0] = (j) => a.glossary = j),
            rows: "4",
            "data-test": "mm-ai-glossary",
            placeholder: y.$t("一行一个，例如：漏扫率、错分率、签收率、D仓、中班")
          }, null, 8, YV), [
            [e.vModelText, a.glossary]
          ])
        ]),
        e.createElementVNode(
          "p",
          JV,
          e.toDisplayString(y.$t("公司自己的指标名、仓号、班次、产品名、客户名等。语音识别常把这类词听成读音相近的别的词（「漏扫率」听成「漏水率」）：下好热词增强模型后，转写时就按这张表识别；连上大模型时，校对还会再按它改一遍。")),
          1
          /* TEXT */
        ),
        s.loaded ? (e.openBlock(), e.createElementBlock("div", QV, [
          s.ready ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("span", XV, [
                L[6] || (L[6] = e.createElementVNode(
                  "i",
                  { class: "ri-check-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(y.$t("热词增强模型已就绪")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "small",
                ZV,
                e.toDisplayString(y.$t("转写时按术语表识别行业词，不用等大模型校对；术语表为空时不起作用。")),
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
                xV,
                e.toDisplayString(y.$t("热词增强模型未下载")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                eE,
                e.toDisplayString(y.$t("下载后（约 {n} MB），本机转写时就按术语表识别行业词，比只靠大模型校对准；录音不出这台电脑。", { n: s.sizeMb })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn sm",
                disabled: s.installing,
                "data-test": "mm-ai-hotword-install",
                onClick: k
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
                  e.toDisplayString(s.installing ? y.$t("正在下载…") : y.$t("下载")),
                  1
                  /* TEXT */
                )
              ], 8, tE)
            ],
            64
            /* STABLE_FRAGMENT */
          )),
          s.installing && s.pct !== null ? (e.openBlock(), e.createElementBlock("div", lE, [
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
            nE,
            e.toDisplayString(s.line),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          s.error ? (e.openBlock(), e.createElementBlock("p", aE, [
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
      e.createElementVNode("section", oE, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(y.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", sE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(y.$t("相似度下限")),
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
          rE,
          e.toDisplayString(y.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", iE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(y.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(y.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", cE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(y.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": L[2] || (L[2] = (j) => a.organizePrompt = j),
            rows: "4",
            placeholder: y.$t("留空使用内置")
          }, null, 8, dE), [
            [e.vModelText, a.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", mE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(y.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": L[3] || (L[3] = (j) => a.planPrompt = j),
            rows: "4",
            placeholder: y.$t("留空使用内置")
          }, null, 8, uE), [
            [e.vModelText, a.planPrompt]
          ])
        ]),
        e.createElementVNode("label", pE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(y.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": L[4] || (L[4] = (j) => a.summaryPrompt = j),
            rows: "4",
            placeholder: y.$t("留空使用内置")
          }, null, 8, vE), [
            [e.vModelText, a.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", kE, [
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
            e.toDisplayString(y.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, gE),
        S.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: p
          },
          e.toDisplayString(y.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), fE = /* @__PURE__ */ ue(yE, [["__scopeId", "data-v-0003ca1e"]]), $E = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, NE = { class: "mm-pf__head" }, VE = ["disabled", "title"], EE = { class: "ss-muted" }, bE = {
  key: 1,
  class: "ss-note danger"
}, hE = {
  key: 2,
  class: "mm-pf__empty"
}, _E = {
  key: 3,
  class: "ss-table-wrap"
}, BE = { class: "ss-table" }, SE = { class: "num" }, wE = ["data-test"], DE = { class: "nowrap" }, CE = { class: "nowrap" }, TE = { class: "mm-pf__err" }, IE = { class: "num" }, ME = ["disabled", "data-test", "onClick"], zE = {
  key: 4,
  class: "ss-muted"
}, AE = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(l) {
    const r = e.ref([]), n = e.ref(0), i = e.ref(!1), u = e.ref(""), o = e.ref(""), c = e.ref(null), a = e.computed(() => !!ve.value?.pushChannel || !!ve.value?.wecomConnected);
    async function d() {
      try {
        const g = await ne("notice.push.failed");
        r.value = g?.items ?? [], n.value = g?.total ?? 0, o.value = "";
      } catch (g) {
        o.value = se.errorMessage(g);
      } finally {
        i.value = !0;
      }
    }
    async function s(g) {
      u.value = g || "all", o.value = "", c.value = null;
      try {
        c.value = await ne("notice.push.retry", g ? { ids: [g] } : { all: !0 }), await Promise.all([d(), _e().catch(() => null)]);
      } catch (k) {
        o.value = se.errorMessage(k);
      } finally {
        u.value = "";
      }
    }
    let V = null;
    return e.onMounted(() => {
      d(), V = Re((g) => {
        g.type === "changed" && g.scope === "notice" && !u.value && d();
      });
    }), e.onBeforeUnmount(() => V?.()), (g, k) => (e.openBlock(), e.createElementBlock("section", $E, [
      e.createElementVNode("div", NE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(g.$t("推送失败记录")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(g.$t("{n} 条", { n: n.value })),
            1
            /* TEXT */
          )
        ]),
        k[1] || (k[1] = e.createElementVNode(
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
          title: a.value ? "" : g.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: k[0] || (k[0] = (b) => s())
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
            e.toDisplayString(g.$t("全部重发")),
            1
            /* TEXT */
          )
        ], 8, VE)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        EE,
        e.toDisplayString(g.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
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
            e.toDisplayString(g.$t("重发成功 {a} 条，仍失败 {b} 条", { a: c.value.sent, b: c.value.failed })),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      o.value ? (e.openBlock(), e.createElementBlock("p", bE, [
        k[2] || (k[2] = e.createElementVNode(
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
        hE,
        e.toDisplayString(g.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : r.value.length ? (e.openBlock(), e.createElementBlock("div", _E, [
        e.createElementVNode("table", BE, [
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
                SE,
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
              e.renderList(r.value, (b) => (e.openBlock(), e.createElementBlock("tr", {
                key: b.id,
                "data-test": `mm-push-row-${b.id}`
              }, [
                e.createElementVNode(
                  "td",
                  DE,
                  e.toDisplayString(e.unref(Pe)(b.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  CE,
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
                  TE,
                  e.toDisplayString(b.error),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", IE, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!u.value || !a.value,
                    "data-test": `mm-push-retry-${b.id}`,
                    onClick: (S) => s(b.id)
                  }, e.toDisplayString(u.value === b.id ? g.$t("发送中…") : g.$t("重发")), 9, ME)
                ])
              ], 8, wE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      n.value > r.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        zE,
        e.toDisplayString(g.$t("只列出最近 {n} 条", { n: r.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), jE = /* @__PURE__ */ ue(AE, [["__scopeId", "data-v-f0a4a0e3"]]), LE = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, FE = { class: "mm-sp__head" }, PE = {
  key: 0,
  class: "ss-note danger"
}, UE = { class: "mm-sw__form" }, OE = { class: "ss-grid" }, RE = { class: "ss-field" }, qE = { class: "ss-field" }, HE = { class: "ss-field" }, KE = {
  key: 0,
  class: "mm-sw__set"
}, WE = { class: "mm-sw__secret" }, GE = ["type", "placeholder"], YE = ["title", "disabled"], JE = { class: "ss-field" }, QE = ["placeholder"], XE = { class: "ss-muted" }, ZE = { class: "ss-actions" }, xE = ["disabled"], eb = ["disabled"], tb = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, lb = { class: "mm-sw__h" }, nb = { class: "mm-sw__steps" }, ab = { class: "ss-field" }, ob = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, sb = ["placeholder"], rb = { class: "ss-muted" }, ib = { class: "ss-actions" }, cb = ["disabled"], db = ["disabled"], mb = ["disabled"], ub = { class: "mm-sw__events" }, pb = { class: "ss-table-wrap" }, vb = { class: "ss-table" }, kb = { class: "num" }, gb = { class: "wrap" }, yb = { class: "wrap" }, fb = { class: "ss-muted" }, $b = /* @__PURE__ */ e.defineComponent({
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
    ], c = ze.useDialog(), a = $e.useNotificationStore(), d = e.ref(!1), s = e.ref(""), V = e.ref(""), g = e.ref(null), k = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), b = e.computed(() => !!ve.value?.wecomConnected), S = e.computed(() => ve.value?.pushChannel ?? (b.value ? "app" : null)), p = e.ref(""), v = e.ref(!1);
    async function y() {
      if (!v.value && !k.secret && n.settings.wecom.hasSecret)
        try {
          const N = await ne("wecom.secret.reveal");
          k.secret = N?.secret || "";
        } catch (N) {
          V.value = se.errorMessage(N);
          return;
        }
      v.value = !v.value;
    }
    const L = e.ref(null), j = e.computed(() => !k.corpId.trim() && !k.agentId.trim()), w = e.computed(() => j.value ? !!(n.settings.wecom.corpId || n.settings.wecom.agentId || n.settings.wecom.hasSecret) : !!k.corpId.trim() && !!k.agentId.trim() && (n.settings.wecom.hasSecret || !!k.secret));
    e.watch(() => n.settings.wecom, (N) => {
      Object.assign(k, { corpId: N?.corpId ?? "", agentId: N?.agentId ?? "", secret: k.secret, cardBaseUrl: N?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function C() {
      if (!(j.value && !await c.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        d.value = !0, s.value = "save", V.value = "", g.value = null;
        try {
          const N = { corpId: k.corpId.trim(), agentId: k.agentId.trim(), cardBaseUrl: k.cardBaseUrl.trim() };
          k.secret && (N.secret = k.secret), await ne("wecom.save", N), j.value && (k.secret = "", v.value = !1), a.success(j.value ? t.t("已断开企微") : t.t("企微配置已保存")), i("saved"), await _e().catch(() => null);
        } catch (N) {
          V.value = se.errorMessage(N);
        } finally {
          d.value = !1, s.value = "";
        }
      }
    }
    async function M(N, z) {
      d.value = !0, s.value = N, V.value = "", L.value = null;
      try {
        await z();
      } catch (H) {
        L.value = { ok: !1, error: se.errorMessage(H) };
      } finally {
        d.value = !1, s.value = "";
      }
    }
    function R() {
      return M("hook", async () => {
        await ne("wecom.webhook.save", { url: p.value.trim() }), p.value = "", a.success(t.t("群机器人已保存")), i("saved"), await _e().catch(() => null);
      });
    }
    function _() {
      return M("hookTest", async () => {
        const N = await ne("wecom.webhook.test");
        L.value = { ok: !!N?.ok, error: N?.error };
      });
    }
    async function f() {
      await c.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await M("hook", async () => {
        await ne("wecom.webhook.save", { url: "" }), a.success(t.t("已移除群机器人")), i("saved"), await _e().catch(() => null);
      });
    }
    async function E() {
      d.value = !0, s.value = "test", V.value = "", g.value = null;
      try {
        const N = await ne("wecom.test");
        g.value = { ok: !!N?.ok, error: N?.error }, await _e().catch(() => null);
      } catch (N) {
        g.value = { ok: !1, error: se.errorMessage(N) };
      } finally {
        d.value = !1, s.value = "";
      }
    }
    return (N, z) => (e.openBlock(), e.createElementBlock("div", LE, [
      e.createElementVNode("header", FE, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(N.$t("消息推送")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(N.$t("配置企业微信自建应用后，通讯录真实同步、14 类通知以卡片推到企微；没配置时用演示组织，通知只进系统内消息中心。卡片只放标题、摘要和按钮，长文在系统内看。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(N.$t("配不了自建应用（要 CorpID、Secret 和企业可信 IP）时，可以只配一个「企微群机器人」：通知发到一个企微群里并点名提醒相关的人，见下方。")),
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
          e.toDisplayString(S.value === "app" ? N.$t("企微已连接") : S.value === "webhook" ? N.$t("群机器人已连接") : N.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      V.value ? (e.openBlock(), e.createElementBlock("p", PE, [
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
            e.toDisplayString(g.value.ok ? N.$t("连接正常") : g.value.error || N.$t("连接失败")),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", UE, [
        e.createElementVNode("div", OE, [
          e.createElementVNode("label", RE, [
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
                "onUpdate:modelValue": z[0] || (z[0] = (H) => k.corpId = H),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-corp"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, k.corpId]
            ])
          ]),
          e.createElementVNode("label", qE, [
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
                "onUpdate:modelValue": z[1] || (z[1] = (H) => k.agentId = H),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-agent"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, k.agentId]
            ])
          ]),
          e.createElementVNode("label", HE, [
            e.createElementVNode("span", null, [
              z[11] || (z[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              l.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                KE,
                e.toDisplayString(N.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", WE, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": z[2] || (z[2] = (H) => k.secret = H),
                type: v.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: l.settings.wecom.hasSecret ? N.$t("已保存，点右边的眼睛查看") : N.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, GE), [
                [e.vModelDynamic, k.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: v.value ? N.$t("隐藏") : N.$t("查看"),
                disabled: d.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: y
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
              ], 8, YE)
            ])
          ])
        ]),
        e.createElementVNode("label", JE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(N.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": z[3] || (z[3] = (H) => k.cardBaseUrl = H),
            type: "url",
            placeholder: N.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, QE), [
            [e.vModelText, k.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          XE,
          e.toDisplayString(N.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", ZE, [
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
                class: e.normalizeClass(d.value && s.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(N.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, xE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !l.settings.wecom.hasSecret && !b.value,
            "data-test": "mm-wecom-test",
            onClick: E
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
              e.toDisplayString(N.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, eb),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: z[4] || (z[4] = (H) => e.unref(Ie)(e.unref(Ue).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(N.$t("打开企微·我的企业")) + " ",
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
            onClick: z[5] || (z[5] = (H) => e.unref(Ie)(e.unref(Ue).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(N.$t("打开企微·应用管理")) + " ",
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
      e.createElementVNode("section", tb, [
        e.createElementVNode("h4", lb, [
          e.createTextVNode(
            e.toDisplayString(N.$t("企微群机器人")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(N.$t("没有自建应用时用：通知发到一个企微群里，并点名提醒要处理的人")),
            1
            /* TEXT */
          ),
          z[15] || (z[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: z[6] || (z[6] = (H) => e.unref(Ie)(e.unref(Ue).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(N.$t("查看企微官方说明")) + " ",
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
        e.createElementVNode("ol", nb, [
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(N.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(N.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(N.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", ab, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(N.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              ob,
              e.toDisplayString(N.$t("已配置")) + " " + e.toDisplayString(l.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": z[7] || (z[7] = (H) => p.value = H),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: l.settings.wecom.hasWebhook ? N.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, sb), [
            [e.vModelText, p.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          rb,
          e.toDisplayString(N.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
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
              e.toDisplayString(L.value.ok ? N.$t("已发到群里，请到企微群里看一眼") : L.value.error || N.$t("发送失败")),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", ib, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !p.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: R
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
              e.toDisplayString(N.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, cb),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !l.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: _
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
              e.toDisplayString(N.$t("测试发送")),
              1
              /* TEXT */
            )
          ], 8, db),
          l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: d.value,
            "data-test": "mm-webhook-remove",
            onClick: f
          }, [
            z[16] || (z[16] = e.createElementVNode(
              "i",
              { class: "ri-delete-bin-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(N.$t("移除")),
              1
              /* TEXT */
            )
          ], 8, mb)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(jE),
      e.createElementVNode("section", ub, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(N.$t("14 类通知")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(N.$t("只发提醒，不改任何状态")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", pb, [
          e.createElementVNode("table", vb, [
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
                  e.toDisplayString(N.$t("事件")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(N.$t("接收人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(N.$t("卡片内容")),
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
                    kb,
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
                    gb,
                    e.toDisplayString(H.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    yb,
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
          fb,
          e.toDisplayString(N.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), Nb = /* @__PURE__ */ ue($b, [["__scopeId", "data-v-c940056b"]]), Vb = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, Eb = {
  class: "mm-spa",
  "data-test": "mm-params"
}, bb = { class: "mm-sp__head" }, hb = {
  key: 0,
  class: "ss-note danger"
}, _b = { class: "mm-spa__list" }, Bb = { class: "mm-spa__num" }, Sb = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], wb = {
  key: 1,
  class: "ss-note warn"
}, Db = { class: "ss-actions" }, Cb = ["disabled"], Tb = /* @__PURE__ */ e.defineComponent({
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
    ], i = l, u = r, o = $e.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), s = e.computed(() => n.some((S) => Number(d[S.key]) !== i.settings[S.key])), V = e.computed(() => {
      for (const S of n) {
        const p = Number(d[S.key]);
        if (!Number.isInteger(p) || p < S.min || p > S.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: S.title, a: S.min, b: S.max });
      }
      return "";
    });
    function g() {
      for (const S of n) d[S.key] = i.settings[S.key];
    }
    function k() {
      for (const S of n) d[S.key] = Vb[S.key];
    }
    e.watch(() => i.settings, g, { immediate: !0 });
    async function b() {
      c.value = !0, a.value = "";
      try {
        const S = Object.fromEntries(n.map((v) => [v.key, Number(d[v.key])])), p = await ne("settings.save", { patch: S });
        o.success(t.t("参数已保存")), u("saved", p);
      } catch (S) {
        a.value = se.errorMessage(S);
      } finally {
        c.value = !1;
      }
    }
    return (S, p) => (e.openBlock(), e.createElementBlock("div", Eb, [
      e.createElementVNode("header", bb, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", hb, [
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
      e.createElementVNode("ul", _b, [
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
            e.createElementVNode("label", Bb, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (y) => d[v.key] = y,
                type: "number",
                min: v.min,
                max: v.max,
                step: "1",
                "aria-label": v.title,
                "data-test": `mm-param-${v.key}`
              }, null, 8, Sb), [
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
      V.value ? (e.openBlock(), e.createElementBlock("p", wb, [
        p[1] || (p[1] = e.createElementVNode(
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
      e.createElementVNode("div", Db, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !s.value || !!V.value,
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
        ], 8, Cb),
        s.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: g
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
            onClick: k
          },
          e.toDisplayString(S.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), Ib = /* @__PURE__ */ ue(Tb, [["__scopeId", "data-v-ae3507ae"]]), Tl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Tl) throw new Error("宿主模块未就绪：npm:qrcode");
const Il = Tl.default, Mb = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, zb = { class: "mm-sp__head" }, Ab = {
  key: 0,
  class: "ss-note danger"
}, jb = { class: "mm-sm__svc" }, Lb = { class: "mm-sm__addr" }, Fb = {
  key: 0,
  class: "mono"
}, Pb = {
  key: 1,
  class: "muted"
}, Ub = { class: "ss-muted" }, Ob = { class: "mm-sm__tools" }, Rb = { class: "mm-sm__qr" }, qb = { class: "mm-search" }, Hb = ["placeholder", "aria-label"], Kb = { class: "ss-table-wrap" }, Wb = { class: "ss-table" }, Gb = { class: "num" }, Yb = { key: 0 }, Jb = {
  colspan: "4",
  class: "mm-sm__empty"
}, Qb = { class: "mm-sm__link" }, Xb = { class: "mono" }, Zb = ["src", "alt"], xb = {
  key: 1,
  class: "ss-muted"
}, eh = { class: "num" }, th = ["disabled", "title", "data-test", "onClick"], lh = ["disabled", "data-test", "onClick"], nh = { class: "mm-sm__foot" }, ah = ["aria-label"], oh = ["disabled", "aria-label"], sh = ["onClick"], rh = ["disabled", "aria-label"], ih = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(l) {
    const r = l, n = ze.useDialog(), i = $e.useNotificationStore(), u = e.ref({ running: !!ve.value?.mobile.running, url: ve.value?.mobile.url }), o = e.ref(""), c = e.ref(""), a = e.ref(""), d = e.ref(1), s = e.ref(!1), V = e.reactive({}), g = e.reactive({}), k = (w) => r.depts.find((C) => C.id === w)?.name || "", b = e.computed(() => r.people.filter((w) => !w.left && Ut(w, k(w.deptId), a.value))), S = e.computed(() => bl(b.value, d.value, 10));
    e.watch(a, () => {
      d.value = 1;
    });
    async function p() {
      try {
        const w = await ne("mobile.status");
        w && (u.value = { running: !!w.running, url: w.url });
      } catch (w) {
        c.value = se.errorMessage(w);
      }
    }
    async function v(w) {
      !V[w] || g[w] || (g[w] = await Il.toDataURL(V[w], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function y(w) {
      o.value = w.id, c.value = "";
      try {
        if (!V[w.id]) {
          const C = St(await ne("mobile.link", { personId: w.id }));
          if (!C) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          V[w.id] = C;
        }
        s.value && await v(w.id), await wt(V[w.id]) && i.success(t.t("已复制 {name} 的专属链接", { name: w.name }));
      } catch (C) {
        c.value = se.errorMessage(C);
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
          const M = St(await ne("mobile.link", { personId: w.id, reset: !0 }));
          if (!M) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          V[w.id] = M, delete g[w.id], s.value && await v(w.id), i.success(t.t("已重置 {name} 的专属链接", { name: w.name }));
        } catch (M) {
          c.value = se.errorMessage(M);
        } finally {
          o.value = "";
        }
      }
    }
    e.watch(s, (w) => {
      w && Object.keys(V).forEach((C) => {
        v(C);
      });
    });
    let j = null;
    return e.onMounted(() => {
      p(), j = Re((w) => {
        w.type === "mobile" && (u.value = { running: w.running, url: w.url }, w.running || (Object.keys(V).forEach((C) => delete V[C]), Object.keys(g).forEach((C) => delete g[C])));
      });
    }), e.onBeforeUnmount(() => j?.()), (w, C) => (e.openBlock(), e.createElementBlock("div", Mb, [
      e.createElementVNode("header", zb, [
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
      c.value ? (e.openBlock(), e.createElementBlock("p", Ab, [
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
      e.createElementVNode("section", jb, [
        e.createElementVNode("div", Lb, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(w.$t("局域网地址")),
            1
            /* TEXT */
          ),
          u.value.running && u.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            Fb,
            e.toDisplayString(u.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            Pb,
            e.toDisplayString(w.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: C[0] || (C[0] = (M) => e.unref(it)("home"))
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
        Ub,
        e.toDisplayString(w.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Ob, [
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
        e.createElementVNode("label", Rb, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": C[1] || (C[1] = (M) => s.value = M),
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
        e.createElementVNode("label", qb, [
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
            "onUpdate:modelValue": C[2] || (C[2] = (M) => a.value = M),
            type: "search",
            placeholder: w.$t("搜索员工"),
            "aria-label": w.$t("搜索员工")
          }, null, 8, Hb), [
            [e.vModelText, a.value]
          ])
        ])
      ]),
      e.createElementVNode("div", Kb, [
        e.createElementVNode("table", Wb, [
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
                Gb,
                e.toDisplayString(w.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            S.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Yb, [
              e.createElementVNode(
                "td",
                Jb,
                e.toDisplayString(w.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(S.value.rows, (M) => (e.openBlock(), e.createElementBlock("tr", {
                key: M.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(ot, {
                    name: M.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(k(M.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", Qb, [
                  V[M.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        Xb,
                        e.toDisplayString(V[M.id]),
                        1
                        /* TEXT */
                      ),
                      s.value && g[M.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: g[M.id],
                        alt: w.$t("{name} 的专属链接二维码", { name: M.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, Zb)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", xb, "—"))
                ]),
                e.createElementVNode("td", eh, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !u.value.running || o.value === M.id,
                    title: u.value.running ? "" : w.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${M.id}`,
                    onClick: (R) => y(M)
                  }, e.toDisplayString(V[M.id] ? w.$t("复制链接") : w.$t("生成并复制")), 9, th),
                  V[M.id] ? (e.openBlock(), e.createElementBlock(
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
                        disabled: o.value === M.id,
                        "data-test": `mm-mobile-reset-${M.id}`,
                        onClick: (R) => L(M)
                      }, e.toDisplayString(w.$t("重置")), 9, lh)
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
      e.createElementVNode("footer", nh, [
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
        S.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": w.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: S.value.page <= 1,
            "aria-label": w.$t("上一页"),
            onClick: C[3] || (C[3] = (M) => d.value = S.value.page - 1)
          }, [...C[10] || (C[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, oh),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(S.value.pages, (M) => (e.openBlock(), e.createElementBlock("button", {
              key: M,
              type: "button",
              class: e.normalizeClass({ on: M === S.value.page }),
              onClick: (R) => d.value = M
            }, e.toDisplayString(M), 11, sh))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: S.value.page >= S.value.pages,
            "aria-label": w.$t("下一页"),
            onClick: C[4] || (C[4] = (M) => d.value = S.value.page + 1)
          }, [...C[11] || (C[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, rh)
        ], 8, ah)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), ch = /* @__PURE__ */ ue(ih, [["__scopeId", "data-v-cee4d1a1"]]), dh = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, mh = { class: "mm-sp__head" }, uh = {
  key: 0,
  class: "ss-note danger"
}, ph = { class: "ss-note warn" }, vh = { class: "mm-sd__cards" }, kh = { class: "mm-sd__card" }, gh = ["disabled"], yh = { class: "mm-sd__card" }, fh = ["disabled"], $h = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = r, i = ze.useDialog(), u = $e.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.ref("");
    async function d(g, k) {
      o.value = !0, c.value = g, a.value = "";
      try {
        await ne(g === "load" ? "demo.load" : "demo.clear"), await _e().catch(() => null), u.success(k), n("changed");
      } catch (b) {
        a.value = se.errorMessage(b);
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
    async function V() {
      await i.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await d("clear", t.t("数据已清空"));
    }
    return (g, k) => (e.openBlock(), e.createElementBlock("div", dh, [
      e.createElementVNode("header", mh, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", uh, [
        k[0] || (k[0] = e.createElementVNode(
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
      e.createElementVNode("p", ph, [
        k[1] || (k[1] = e.createElementVNode(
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
      e.createElementVNode("div", vh, [
        e.createElementVNode("section", kh, [
          k[2] || (k[2] = e.createElementVNode(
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
              e.toDisplayString(g.$t("载入")),
              1
              /* TEXT */
            )
          ], 8, gh)
        ]),
        e.createElementVNode("section", yh, [
          k[3] || (k[3] = e.createElementVNode(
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
            disabled: o.value,
            "data-test": "mm-demo-clear",
            onClick: V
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
              e.toDisplayString(g.$t("清空")),
              1
              /* TEXT */
            )
          ], 8, fh)
        ])
      ])
    ]));
  }
}), Nh = /* @__PURE__ */ ue($h, [["__scopeId", "data-v-2c906f2d"]]), Vh = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, Eh = { class: "mm-pagehead" }, bh = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, hh = ["aria-label"], _h = ["aria-current", "data-test", "onClick"], Bh = {
  key: 0,
  class: "ss-note danger"
}, Sh = {
  key: 1,
  class: "ss-muted"
}, wh = /* @__PURE__ */ e.defineComponent({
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
    ], i = e.ref("voiceprint"), u = e.ref(null), o = e.ref(null), { paneStyle: c } = kl(u);
    e.watch(i, () => {
      o.value && (o.value.scrollTop = 0);
    }), e.watch(qt, (C) => {
      C && n.some((M) => M.key === C) && (i.value = C), C && (qt.value = "");
    }, { immediate: !0 });
    const a = e.ref(null), d = e.ref([]), s = e.ref([]), V = e.ref(0), g = e.ref(""), k = e.computed(() => !!ve.value?.me.isAdmin);
    async function b() {
      try {
        a.value = await ne("settings.get"), g.value = "";
      } catch (C) {
        g.value = se.errorMessage(C);
      }
    }
    async function S() {
      try {
        const C = await ne("people.list");
        d.value = C?.people ?? [], s.value = C?.depts ?? [];
      } catch (C) {
        g.value = se.errorMessage(C);
      }
    }
    let p = 0;
    async function v() {
      p = Date.now(), V.value += 1, await Promise.all([b(), S(), _e().catch(() => null)]);
    }
    async function y(C) {
      C && typeof C == "object" && "adminIds" in C ? a.value = C : await b(), await _e().catch(() => null);
    }
    let L = null, j = null;
    e.onMounted(() => {
      k.value && v(), j = Re((C) => {
        C.type !== "changed" || !["all", "org", "settings"].includes(C.scope) || (L && clearTimeout(L), L = setTimeout(() => {
          L = null, k.value && v();
        }, 300));
      });
    }), e.watch(k, (C) => {
      C && !a.value && v();
    });
    function w() {
      L || !k.value || Date.now() - p < 800 || (L = setTimeout(() => {
        L = null, v();
      }, 300));
    }
    return r({ refresh: w }), e.onBeforeUnmount(() => {
      j?.(), L && clearTimeout(L);
    }), (C, M) => (e.openBlock(), e.createElementBlock("div", Vh, [
      e.createElementVNode("header", Eh, [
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
      k.value ? (e.openBlock(), e.createElementBlock(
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
                    onClick: (_) => i.value = R.key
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
                  ], 10, _h)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, hh),
              e.createElementVNode(
                "section",
                {
                  ref_key: "panelEl",
                  ref: o,
                  class: "mm-settings__panel",
                  "data-test": "mm-settings-panel"
                },
                [
                  g.value ? (e.openBlock(), e.createElementBlock("p", Bh, [
                    M[0] || (M[0] = e.createElementVNode(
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
                  !a.value && !g.value ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Sh,
                    e.toDisplayString(C.$t("加载中…")),
                    1
                    /* TEXT */
                  )) : a.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      i.value === "voiceprint" ? (e.openBlock(), e.createBlock(R$, {
                        key: 0,
                        people: d.value,
                        depts: s.value,
                        "refresh-seq": V.value
                      }, null, 8, ["people", "depts", "refresh-seq"])) : i.value === "org" ? (e.openBlock(), e.createBlock(hN, {
                        key: 1,
                        people: d.value,
                        depts: s.value,
                        onChanged: v
                      }, null, 8, ["people", "depts"])) : i.value === "roles" ? (e.openBlock(), e.createBlock(LN, {
                        key: 2,
                        settings: a.value,
                        people: d.value,
                        depts: s.value,
                        onSaved: y
                      }, null, 8, ["settings", "people", "depts"])) : i.value === "ai" ? (e.openBlock(), e.createBlock(fE, {
                        key: 3,
                        settings: a.value,
                        onSaved: y
                      }, null, 8, ["settings"])) : i.value === "wecom" ? (e.openBlock(), e.createBlock(Nb, {
                        key: 4,
                        settings: a.value,
                        onSaved: y
                      }, null, 8, ["settings"])) : i.value === "params" ? (e.openBlock(), e.createBlock(Ib, {
                        key: 5,
                        settings: a.value,
                        onSaved: y
                      }, null, 8, ["settings"])) : i.value === "mobile" ? (e.openBlock(), e.createBlock(ch, {
                        key: 6,
                        people: d.value,
                        depts: s.value
                      }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(Nh, {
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
        bh,
        e.toDisplayString(C.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Dh = /* @__PURE__ */ ue(wh, [["__scopeId", "data-v-bdf827d5"]]), Ch = { class: "mm-mob__bar" }, Th = { class: "mm-mob__visual" }, Ih = ["title"], Mh = ["src", "alt"], zh = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Ah = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, jh = { class: "mm-mob__info" }, Lh = { class: "mm-mob__top" }, Fh = { class: "mm-mob__title" }, Ph = { class: "mm-mob__pill" }, Uh = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, Oh = {
  key: 1,
  class: "muted"
}, Rh = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, qh = {
  key: 0,
  class: "mm-mob__desc"
}, Hh = { class: "mm-mob__note" }, Kh = { class: "mm-mob__ops" }, Wh = ["disabled"], Gh = ["disabled"], Yh = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, Jh = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, Qh = { class: "mm-card__head" }, Xh = ["disabled"], Zh = ["disabled"], xh = {
  key: 0,
  class: "ss-note danger"
}, e_ = { class: "mm-mob__addr" }, t_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, l_ = {
  key: 1,
  class: "muted"
}, n_ = {
  key: 1,
  class: "mm-mob__qr"
}, a_ = ["src", "alt"], o_ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, s_ = { class: "mm-mob__qr-text" }, r_ = { class: "mm-mob__qr-acts" }, i_ = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, c_ = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, d_ = { class: "mm-mob__note" }, m_ = { class: "mm-mob-modal__box" }, u_ = { class: "mm-mob-modal__head" }, p_ = ["src", "alt"], v_ = {
  key: 0,
  class: "mono"
}, k_ = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(l) {
    const r = $e.useNotificationStore(), n = e.ref({ ...ve.value?.mobile ?? {}, running: !!ve.value?.mobile.running }), i = e.ref(!1), u = e.ref(""), o = e.ref(""), c = e.ref(""), a = e.ref(!1), d = e.computed(() => ve.value?.me?.person ?? null), s = e.computed(() => !!ve.value?.me?.isAdmin);
    async function V() {
      if (o.value = "", c.value = "", a.value = !1, !(!n.value.running || !d.value))
        try {
          const v = St(await ne("mobile.link", {}));
          if (!v) return;
          o.value = v, c.value = await Il.toDataURL(v, { margin: 1, width: 264 }).catch(() => "");
        } catch (v) {
          u.value = se.errorMessage(v);
        }
    }
    async function g() {
      try {
        const v = await ne("mobile.status");
        v && (n.value = { ...v, running: !!v.running });
      } catch (v) {
        u.value = se.errorMessage(v);
      }
    }
    async function k(v) {
      i.value = !0, u.value = "";
      try {
        const y = await ne(v ? "mobile.start" : "mobile.stop");
        y && typeof y == "object" && "running" in y ? n.value = { ...y, running: !!y.running } : await g(), r.success(v ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (y) {
        u.value = se.errorMessage(y);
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
      V();
    });
    let p = null;
    return e.onMounted(() => {
      g().then(V), p = Re((v) => {
        v.type === "mobile" && (n.value = { ...n.value, running: v.running, url: v.url }, ve.value && (ve.value.mobile = { ...ve.value.mobile, running: v.running, url: v.url }), g());
      }), document.addEventListener("keydown", S);
    }), e.onBeforeUnmount(() => {
      p?.(), document.removeEventListener("keydown", S);
    }), (v, y) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", Ch, [
              e.createElementVNode("div", Th, [
                n.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    c.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: v.$t("用手机扫码打开"),
                      onClick: y[0] || (y[0] = (L) => a.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: c.value,
                        alt: v.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, Mh),
                      y[9] || (y[9] = e.createElementVNode(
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
                    ], 8, Ih)) : (e.openBlock(), e.createElementBlock("span", zh, [...y[10] || (y[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", Ah, [...y[11] || (y[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", jh, [
                e.createElementVNode("div", Lh, [
                  e.createElementVNode("span", Fh, [
                    y[12] || (y[12] = e.createElementVNode(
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
                  e.createElementVNode("span", Ph, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(v.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      Uh,
                      e.toDisplayString(n.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      Oh,
                      e.toDisplayString(s.value ? v.$t("服务未开启") : v.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  n.value.publicBase && !(n.value.running && n.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", Rh, [
                    y[13] || (y[13] = e.createElementVNode(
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
                n.value.running ? (e.openBlock(), e.createElementBlock("p", qh, [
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
                  Hh,
                  e.toDisplayString(v.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", Kh, [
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
                      y[14] || (y[14] = e.createElementVNode(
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
                      onClick: y[1] || (y[1] = (L) => e.unref(Ie)(o.value))
                    }, [
                      y[15] || (y[15] = e.createElementVNode(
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
                      onClick: y[3] || (y[3] = (L) => k(!1))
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
                    ], 8, Gh)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: i.value,
                      "data-test": "mm-mobile-start",
                      onClick: y[2] || (y[2] = (L) => k(!0))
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
                    ], 8, Wh))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", Yh, [
              y[16] || (y[16] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", Jh, [
              y[17] || (y[17] = e.createElementVNode(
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
            e.createElementVNode("header", Qh, [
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
              y[18] || (y[18] = e.createElementVNode(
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
                    onClick: y[5] || (y[5] = (L) => k(!1))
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
                  ], 8, Zh)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: i.value,
                    "data-test": "mm-mobile-start",
                    onClick: y[4] || (y[4] = (L) => k(!0))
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
                  ], 8, Xh))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", xh, [
              y[19] || (y[19] = e.createElementVNode(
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
            e.createElementVNode("div", e_, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(v.$t("局域网地址")),
                1
                /* TEXT */
              ),
              n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                t_,
                e.toDisplayString(n.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                l_,
                e.toDisplayString(s.value ? v.$t("服务未开启") : v.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            n.value.running ? (e.openBlock(), e.createElementBlock("div", n_, [
              c.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: c.value,
                alt: v.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, a_)) : (e.openBlock(), e.createElementBlock("span", o_, [...y[20] || (y[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", s_, [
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
                e.createElementVNode("div", r_, [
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
                    onClick: y[6] || (y[6] = (L) => e.unref(Ie)(o.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(v.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    y[21] || (y[21] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", i_, [
              y[22] || (y[22] = e.createElementVNode(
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
            ])) : n.value.publicBase ? (e.openBlock(), e.createElementBlock("p", c_, [
              y[23] || (y[23] = e.createElementVNode(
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
              d_,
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
            onClick: y[8] || (y[8] = e.withModifiers((L) => a.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", m_, [
              e.createElementVNode("div", u_, [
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
                  onClick: y[7] || (y[7] = (L) => a.value = !1)
                }, [...y[24] || (y[24] = [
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
              }, null, 8, p_),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(d.value ? v.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : ""),
                1
                /* TEXT */
              ),
              n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                v_,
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
}), Ml = /* @__PURE__ */ ue(k_, [["__scopeId", "data-v-4b081dd9"]]), g_ = ["aria-label"], y_ = { class: "mm-sw2" }, f_ = { class: "mm-sw2__head" }, $_ = { class: "mm-sw2__title" }, N_ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, V_ = { class: "mm-bar" }, E_ = { class: "mm-sw2__body" }, b_ = ["aria-label"], h_ = ["data-test", "onClick"], __ = { class: "mm-sw2__num" }, B_ = {
  key: 0,
  class: "ri-check-line"
}, S_ = { class: "mm-sw2__stxt" }, w_ = { class: "mm-sw2__panel" }, D_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, C_ = { class: "ss-muted" }, T_ = ["placeholder"], I_ = { class: "mm-sw2__people" }, M_ = ["disabled", "data-test", "onClick"], z_ = {
  key: 0,
  class: "ss-muted"
}, A_ = {
  key: 0,
  class: "ss-note danger"
}, j_ = {
  key: 0,
  class: "ss-note danger"
}, L_ = {
  key: 1,
  class: "ss-note"
}, F_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, P_ = { class: "ss-muted" }, U_ = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, O_ = { class: "mm-sw2__items" }, R_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, q_ = ["disabled"], H_ = ["disabled"], K_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, W_ = ["disabled"], G_ = ["disabled"], Y_ = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, J_ = {
  key: 1,
  class: "ss-note danger"
}, Q_ = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, X_ = { class: "ss-muted" }, Z_ = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, x_ = { class: "mm-sw2__opts" }, eB = ["disabled"], tB = { class: "mm-sw2__row" }, lB = ["disabled"], nB = { class: "mm-sw2__links" }, aB = { class: "mm-sw2__form" }, oB = { class: "mm-sw2__secret" }, sB = ["type", "placeholder"], rB = ["title", "disabled"], iB = ["disabled"], cB = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, dB = { class: "mm-sw2__ol" }, mB = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, uB = { class: "mono" }, pB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, vB = { class: "ss-muted" }, kB = { class: "mm-sw2__box" }, gB = { class: "mm-sw2__boxhead" }, yB = { class: "mm-sw2__ol" }, fB = { class: "mm-sw2__row" }, $B = ["placeholder"], NB = ["disabled"], VB = ["disabled"], EB = { class: "mm-sw2__box" }, bB = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, hB = { class: "mm-sw2__row" }, _B = { class: "mm-sw2__who" }, BB = ["placeholder"], SB = ["disabled"], wB = { class: "ss-muted" }, DB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, CB = { class: "ss-muted" }, TB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, IB = { class: "ss-muted" }, MB = {
  key: 0,
  class: "ss-note warn"
}, zB = { class: "mm-sw2__consent" }, AB = { class: "mm-sw2__row" }, jB = ["disabled"], LB = ["disabled"], FB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, PB = { class: "ss-muted" }, UB = ["disabled"], OB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, RB = { class: "mm-sw2__sum" }, qB = ["onClick"], HB = { class: "ss-muted" }, KB = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, WB = { class: "mm-sw2__foot" }, GB = ["disabled"], YB = ["disabled"], JB = /* @__PURE__ */ e.defineComponent({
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
    ], i = [...n.map((P) => P.key), "finish"], u = r, o = e.ref(null), c = e.ref("models"), a = e.computed(() => i.indexOf(c.value)), d = e.reactive(/* @__PURE__ */ new Set()), s = e.ref(""), V = e.ref(""), g = e.ref(!1), k = e.ref(""), b = e.ref(""), S = e.ref(""), p = e.ref(null), v = e.reactive({ corpId: "", agentId: "", secret: "" }), y = e.ref(""), L = e.ref(null), j = e.ref(""), w = e.ref(!1), C = e.ref(null), M = e.ref(null), R = e.ref(null), _ = e.ref(!1), f = e.ref(!1), E = e.ref(!1), N = e.ref([]), z = e.ref([]), H = e.ref(""), Y = e.computed(() => {
      const P = H.value.trim(), x = P ? N.value.filter((Ee) => Ee.name.includes(P)) : N.value, ie = [];
      for (const Ee of z.value) {
        const We = x.filter((pt) => pt.deptId === Ee.id);
        We.length && ie.push({ id: Ee.id, name: Ee.name, people: We });
      }
      const ge = x.filter((Ee) => !z.value.some((We) => We.id === Ee.deptId));
      return ge.length && ie.push({ id: "_", name: t.t("其他"), people: ge }), ie;
    }), G = e.computed(() => /60020|可信 IP|trusted IP/i.test(V.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(V.value)?.[1] ?? "" : "");
    async function I() {
      try {
        await navigator.clipboard.writeText(G.value);
      } catch {
      }
    }
    const h = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function Q() {
      try {
        o.value = await ne("setup.status"), s.value = "", E.value = !1, j.value = o.value.me.mobile || "", !v.corpId && o.value.wecom?.corpId && (v.corpId = o.value.wecom.corpId), !v.agentId && o.value.wecom?.agentId && (v.agentId = o.value.wecom.agentId), Se(o.value.modelDownload);
      } catch (P) {
        const x = se.errorMessage(P);
        h.test(x) ? await oe() : s.value = x;
      }
    }
    async function oe() {
      try {
        const P = await ne("people.list");
        z.value = P?.depts ?? [], N.value = P?.people ?? [];
      } catch {
      }
      H.value = "", E.value = !0;
    }
    function O(P) {
      return T("identity", async () => {
        await ne("identity.set", { personId: P }), ft(), await _e().catch(() => null), E.value = !1, await Q();
      });
    }
    async function q() {
      if (!f.value && !v.secret && o.value?.wecom?.hasSecret)
        try {
          const P = await ne("wecom.secret.reveal");
          v.secret = P?.secret || "";
        } catch (P) {
          V.value = se.errorMessage(P);
          return;
        }
      f.value = !f.value;
    }
    function W(P) {
      const x = o.value;
      if (!x) return !1;
      switch (P) {
        case "models":
          return (x.models.asrReady || x.asr?.mode === "cloud" && !!x.asr.cloud?.hasKey) && x.models.speaker && x.models.python && x.models.ffmpeg;
        case "org":
          return x.org.people > 0 && (x.org.source !== "demo" || _.value);
        case "push":
          return !!x.push.channel;
        case "mobile":
          return x.mobile.running;
        case "voice":
          return x.me.voiceprint;
        case "ai":
          return !!R.value?.ok;
      }
    }
    function A(P) {
      return P === "finish" ? "todo" : W(P) ? "done" : d.has(P) ? "skipped" : "todo";
    }
    const ae = e.computed(() => n.filter((P) => W(P.key)).length);
    function $(P) {
      const x = o.value;
      if (!x) return "";
      switch (P) {
        case "models": {
          const ie = x.asr?.mode === "cloud" ? t.t("在线接口") : x.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return W(P) ? t.t("{m} 和声纹模型已就绪", { m: ie }) : t.t("推荐 {m}", { m: ie });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: ee.value, n: x.org.people });
        case "push":
          return x.push.channel === "app" ? t.t("企微自建应用") : x.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return x.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return x.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return R.value ? R.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const ee = e.computed(() => {
      const P = o.value?.org.source;
      return P === "wecom" ? t.t("企微通讯录") : P === "import" ? t.t("导入的通讯录") : P === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), K = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[o.value?.recommend.tier || "ok"]), ce = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[o.value?.recommend.tier || "ok"]), X = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: o.value?.me.deptName || "",
      name: o.value?.me.name || ""
    }));
    let F = 0;
    async function T(P, x) {
      F++, g.value = !0, k.value = P, V.value = "";
      try {
        await x();
      } catch (ie) {
        V.value = se.errorMessage(ie);
      } finally {
        F = Math.max(0, F - 1), g.value = F > 0, F || (k.value = "");
      }
    }
    function J(P) {
      P && (c.value = P, V.value = "");
    }
    function re() {
      c.value !== "finish" && d.add(c.value), J(i[a.value + 1]);
    }
    e.watch(c, (P) => {
      P === "mobile" && o.value && !o.value.mobile.running && T("mobile", async () => {
        await ne("mobile.start"), await Q(), await _e().catch(() => null);
      });
    });
    const me = () => window.electronAPI?.pyExt;
    let ye = null, he = null;
    const Ne = e.computed(() => o.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function Se(P) {
      if (!P) return;
      const x = [o.value?.recommend.speakerInstallId || "speaker-campplus", Ne.value], ie = x.find((Ee) => P.activeId === Ee) || x.find((Ee) => (P.queue || []).includes(Ee)) || "", ge = !!b.value;
      b.value = ie, ie ? (S.value = P.activeId === ie ? P.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), V.value = "") : ge && (P.error ? (V.value = P.error, S.value = "") : S.value = P.line || t.t("下载完成"));
    }
    async function pe(P, x = !1) {
      b.value = P, S.value = t.t("开始下载…"), V.value = "";
      try {
        const ge = await ne("model.download.start", { ids: [P], ...x ? { force: !0 } : {} });
        Se(ge);
        return;
      } catch (ge) {
        const Ee = se.errorMessage(ge);
        if (!/未知操作|unexpected action/i.test(Ee)) {
          b.value = "", V.value = Ee;
          return;
        }
      }
      const ie = me();
      if (!ie?.install) {
        b.value = "", V.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        x && ie.remove && await ie.remove(P);
        const ge = await ie.install(P);
        ge?.ok ? S.value = t.t("下载完成") : V.value = ge?.error || t.t("下载失败"), await Q();
      } catch (ge) {
        V.value = se.errorMessage(ge);
      } finally {
        b.value = "";
      }
    }
    function we() {
      return T("demo", async () => {
        const P = o.value?.org.source !== "demo" ? await ne("org.sync", { source: "demo" }) : null;
        if (P?.error) throw new Error(P.error);
        _.value = !0, await _e().catch(() => null), P?.needIdentity ? await oe() : await Q();
      });
    }
    function De() {
      return T("import", async () => {
        const P = await ne("org.importFile");
        P && (p.value = P, await _e().catch(() => null), P.needIdentity ? await oe() : await Q());
      });
    }
    function Ve() {
      return T("app", async () => {
        const P = { corpId: v.corpId.trim(), agentId: v.agentId.trim() };
        v.secret && (P.secret = v.secret), await ne("wecom.save", P);
        const x = await ne("org.sync");
        if (x?.error) throw new Error(x.error);
        await _e().catch(() => null), x?.needIdentity ? await oe() : await Q();
      });
    }
    function Te() {
      return T("hook", async () => {
        L.value = null, await ne("wecom.webhook.save", { url: y.value.trim() }), y.value = "", await Q(), await _e().catch(() => null);
      });
    }
    function m() {
      return T("hookTest", async () => {
        const P = await ne("wecom.webhook.test");
        L.value = { ok: !!P?.ok, error: P?.error };
      });
    }
    function B() {
      return T("mobileNo", async () => {
        o.value && (await ne("org.person.contact", { personId: o.value.me.id, mobile: j.value.trim() }), await Q());
      });
    }
    function D() {
      return T("voice", async () => {
        if (!(!C.value || !o.value)) {
          M.value = null;
          try {
            const P = await ne("voiceprint.enrollData", { personId: o.value.me.id, consent: !0, data: C.value.data, ext: C.value.ext });
            M.value = { ok: !0, seconds: P?.seconds };
          } catch (P) {
            M.value = { ok: !1, error: se.errorMessage(P) };
          }
          await Q();
        }
      });
    }
    function de() {
      return T("voice", async () => {
        if (o.value) {
          M.value = null;
          try {
            const P = await ne("voiceprint.import", { personId: o.value.me.id, consent: !0 });
            P && (M.value = { ok: !0, seconds: P.seconds });
          } catch (P) {
            M.value = { ok: !1, error: se.errorMessage(P) };
          }
          await Q();
        }
      });
    }
    function ke() {
      return T("llm", async () => {
        R.value = await ne("setup.llmTest");
      });
    }
    function Ce() {
      return T("finish", async () => {
        await ne("setup.finish"), await _e().catch(() => null), u("done");
      });
    }
    return e.onMounted(() => {
      Q(), he = Re((x) => {
        if (x.type !== "model_download") return;
        const ie = b.value;
        Se(x.status), ie && !b.value && Q();
      });
      const P = me();
      P?.onInstallProgress && (ye = P.onInstallProgress((x) => {
        x?.id && x.id === b.value && x.line && (S.value = String(x.line).slice(0, 200));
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
    }), (P, x) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": P.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", y_, [
        e.createElementVNode("header", f_, [
          e.createElementVNode("div", $_, [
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
              onClick: x[0] || (x[0] = (ie) => u("close"))
            },
            e.toDisplayString(P.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", N_, [
          e.createElementVNode("i", V_, [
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
        e.createElementVNode("div", E_, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": P.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(n, (ie, ge) => e.createElementVNode("button", {
                key: ie.key,
                type: "button",
                class: e.normalizeClass({ on: c.value === ie.key, ok: A(ie.key) === "done", skip: A(ie.key) === "skipped" }),
                "data-test": `mm-setup-step-${ie.key}`,
                onClick: (Ee) => J(ie.key)
              }, [
                e.createElementVNode("span", __, [
                  A(ie.key) === "done" ? (e.openBlock(), e.createElementBlock("i", B_)) : (e.openBlock(), e.createElementBlock(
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
                e.createElementVNode("span", S_, [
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
                    e.toDisplayString($(ie.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, h_)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, b_),
          e.createElementVNode("section", w_, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            E.value ? (e.openBlock(), e.createElementBlock("div", D_, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(P.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                C_,
                e.toDisplayString(P.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: N.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": x[1] || (x[1] = (ie) => H.value = ie),
                class: "mm-sw2__search",
                type: "search",
                placeholder: P.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, T_), [
                [e.vModelText, H.value]
              ]),
              e.createElementVNode("div", I_, [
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
                          disabled: g.value,
                          "data-test": `mm-setup-me-${ge.id}`,
                          onClick: (Ee) => O(ge.id)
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
                        ], 8, M_))),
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
                  z_,
                  e.toDisplayString(P.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              V.value ? (e.openBlock(), e.createElementBlock("p", A_, [
                x[23] || (x[23] = e.createElementVNode(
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
                s.value ? (e.openBlock(), e.createElementBlock("p", j_, [
                  x[24] || (x[24] = e.createElementVNode(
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
                !o.value && !s.value ? (e.openBlock(), e.createElementBlock("p", L_, [
                  x[25] || (x[25] = e.createElementVNode(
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
                o.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 1 电脑配置与语音模型 "),
                    c.value === "models" ? (e.openBlock(), e.createElementBlock("div", F_, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(P.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        P_,
                        e.toDisplayString(P.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", U_, [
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
                            e.toDisplayString(o.value.hardware.cpu || o.value.hardware.arch),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "em",
                            null,
                            e.toDisplayString(P.$t("{n} 核", { n: o.value.hardware.cores })),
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
                            e.toDisplayString(P.$t("{n} GB", { n: o.value.hardware.memGb })),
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
                            e.toDisplayString(o.value.hardware.freeDiskGb === null ? "—" : P.$t("{n} GB", { n: o.value.hardware.freeDiskGb })),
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
                                class: e.normalizeClass(["ss-chip", ce.value])
                              },
                              e.toDisplayString(K.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(Cl, {
                        "data-test": "mm-setup-asr",
                        onChanged: Q
                      }),
                      e.createElementVNode("ul", O_, [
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
                          o.value.models.speaker ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createElementVNode(
                                "span",
                                R_,
                                e.toDisplayString(P.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!b.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: x[2] || (x[2] = (ie) => pe(o.value.recommend.speakerInstallId, !0))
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
                                  e.toDisplayString(P.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, q_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!b.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: x[3] || (x[3] = (ie) => pe(o.value.recommend.speakerInstallId))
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
                              e.toDisplayString(P.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, H_))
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
                          o.value.models.overlap ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createElementVNode(
                                "span",
                                K_,
                                e.toDisplayString(P.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!b.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: x[4] || (x[4] = (ie) => pe(Ne.value, !0))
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
                                  e.toDisplayString(P.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, W_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!b.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: x[5] || (x[5] = (ie) => pe(Ne.value))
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
                              e.toDisplayString(P.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, G_))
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
                              class: e.normalizeClass(["ss-chip", o.value.models.python && o.value.models.ffmpeg ? "ok" : "bad"])
                            },
                            e.toDisplayString(o.value.models.python && o.value.models.ffmpeg ? P.$t("正常") : P.$t("缺失")),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ]),
                      S.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        Y_,
                        e.toDisplayString(S.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      o.value.models.python && o.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", J_, [
                        x[26] || (x[26] = e.createElementVNode(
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
                        e.createElementVNode("div", Q_, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(P.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            X_,
                            e.toDisplayString(P.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", Z_, [
                            x[27] || (x[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(P.$t("现在：{src} · {n} 人 · {d} 个部门", { src: ee.value, n: o.value.org.people, d: o.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", x_, [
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
                                disabled: g.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: we
                              }, e.toDisplayString(o.value.org.source === "demo" ? P.$t("就用演示组织") : P.$t("换回演示组织")), 9, eB)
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
                              e.createElementVNode("div", tB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: g.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: De
                                }, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(k.value === "import" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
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
                                ], 8, lB),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: x[6] || (x[6] = (ie) => e.unref(Ie)(e.unref(Ue).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(P.$t("去企微后台导出")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  x[28] || (x[28] = e.createElementVNode(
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
                              e.createElementVNode("div", nB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: x[7] || (x[7] = (ie) => e.unref(Ie)(e.unref(Ue).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(P.$t("打开企微·我的企业（查 CorpID）")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  x[29] || (x[29] = e.createElementVNode(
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
                                  onClick: x[8] || (x[8] = (ie) => e.unref(Ie)(e.unref(Ue).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(P.$t("打开企微·应用管理")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  x[30] || (x[30] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ])
                              ]),
                              e.createElementVNode("div", aB, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": x[9] || (x[9] = (ie) => v.corpId = ie),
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
                                    "onUpdate:modelValue": x[10] || (x[10] = (ie) => v.agentId = ie),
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
                                e.createElementVNode("span", oB, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": x[11] || (x[11] = (ie) => v.secret = ie),
                                    type: f.value ? "text" : "password",
                                    placeholder: o.value.wecom?.hasSecret ? P.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, sB), [
                                    [e.vModelDynamic, v.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: f.value ? P.$t("隐藏") : P.$t("查看"),
                                    disabled: g.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: q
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
                                  ], 8, rB)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: g.value || !v.corpId.trim() || !v.agentId.trim() || !v.secret && !o.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: Ve
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(k.value === "app" ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, iB),
                              e.createElementVNode("details", cB, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(P.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", dB, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(P.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: x[12] || (x[12] = (ie) => e.unref(Ie)(e.unref(Ue).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(P.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      x[31] || (x[31] = e.createElementVNode(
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
                                      onClick: x[13] || (x[13] = (ie) => e.unref(Ie)(e.unref(Ue).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(P.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      x[32] || (x[32] = e.createElementVNode(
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
                          G.value ? (e.openBlock(), e.createElementBlock("p", mB, [
                            x[34] || (x[34] = e.createElementVNode(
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
                                uB,
                                e.toDisplayString(G.value),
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
                              onClick: x[14] || (x[14] = (ie) => e.unref(Ie)(e.unref(Ue).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(P.$t("去应用管理填写")) + " ",
                                1
                                /* TEXT */
                              ),
                              x[33] || (x[33] = e.createElementVNode(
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
                                  e.toDisplayString(P.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: p.value.people, d: p.value.depts, a: p.value.added.length, c: p.value.changed.length, l: p.value.left.length })),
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
                        e.createElementVNode("div", pB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(P.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            vB,
                            e.toDisplayString(P.$t("发言待确认、新任务、到期提醒这些通知发到哪里。不配也能用，通知只进系统内的消息中心。")),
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
                                " " + e.toDisplayString(o.value.push.channel === "app" ? P.$t("已连接企业微信自建应用：通知按人发卡片") : o.value.push.channel === "webhook" ? P.$t("已连接企微群机器人：通知发到群里") : P.$t("还没配置：通知只进消息中心")),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode("article", kB, [
                            e.createElementVNode("div", gB, [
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
                                onClick: x[15] || (x[15] = (ie) => e.unref(Ie)(e.unref(Ue).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(P.$t("查看企微官方说明")) + " ",
                                  1
                                  /* TEXT */
                                ),
                                x[35] || (x[35] = e.createElementVNode(
                                  "i",
                                  { class: "ri-external-link-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ])
                            ]),
                            e.createElementVNode("ol", yB, [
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
                            e.createElementVNode("div", fB, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": x[16] || (x[16] = (ie) => y.value = ie),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: o.value.push.hasWebhook ? P.$t("已配置 {m}，要换地址再粘贴", { m: o.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, $B), [
                                [e.vModelText, y.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: g.value || !y.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: Te
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(k.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
                              ], 8, NB),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: g.value || !o.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: m
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(k.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
                              ], 8, VB)
                            ]),
                            L.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", L.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(L.value.ok ? P.$t("已发到群里，请到企微群里看一眼") : L.value.error),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", EB, [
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
                              bB,
                              e.toDisplayString(P.$t("现在能提醒到本人的：{a} / {b} 人", { a: o.value.org.mentionable, b: o.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", hB, [
                              e.createElementVNode(
                                "span",
                                _B,
                                e.toDisplayString(o.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": x[17] || (x[17] = (ie) => j.value = ie),
                                type: "tel",
                                placeholder: P.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, BB), [
                                [e.vModelText, j.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: g.value || j.value.trim() === (o.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: B
                              }, e.toDisplayString(P.$t("保存")), 9, SB)
                            ]),
                            e.createElementVNode(
                              "p",
                              wB,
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
                        e.createElementVNode("div", DB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(P.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            CB,
                            e.toDisplayString(P.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(Ml)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : c.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", TB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(P.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            IB,
                            e.toDisplayString(P.$t("采集过声纹的人，上传会议录音后会被自动认出来。先录你自己的；其他同事可以扫码在手机上自己录，或管理员在「系统设置 → 声纹库」代为导入。")),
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
                                " " + e.toDisplayString(o.value.me.voiceprint ? P.$t("{name} 的声纹已采集（重新录会覆盖）", { name: o.value.me.name }) : P.$t("{name} 还没有采集声纹", { name: o.value.me.name })) + " · " + e.toDisplayString(P.$t("全公司已采集 {a} / {b} 人", { a: o.value.voiceprints.collected, b: o.value.voiceprints.total })),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          o.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", MB, [
                            x[36] || (x[36] = e.createElementVNode(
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
                          e.createElementVNode("label", zB, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": x[18] || (x[18] = (ie) => w.value = ie),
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
                          e.createVNode(Dl, {
                            script: X.value,
                            disabled: g.value || !o.value.models.speaker,
                            onRecorded: x[19] || (x[19] = (ie) => C.value = ie),
                            onReset: x[20] || (x[20] = (ie) => C.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", AB, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: g.value || !w.value || !C.value || !o.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: D
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(k.value === "voice" ? "ri-loader-4-line spin" : "ri-upload-2-line")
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
                            ], 8, jB),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: g.value || !w.value || !o.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: de
                            }, e.toDisplayString(P.$t("改用已有的录音文件")), 9, LB)
                          ]),
                          M.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", M.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(M.value.ok ? P.$t("声纹已采集（{s} 秒）", { s: M.value.seconds }) : M.value.error),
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
                        e.createElementVNode("div", FB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(P.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            PB,
                            e.toDisplayString(P.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: g.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: ke
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(k.value === "llm" ? "ri-loader-4-line spin" : "ri-flashlight-line")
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
                          ], 8, UB),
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
                        e.createElementVNode("div", OB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(P.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", RB, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(n, (ie) => e.createElementVNode(
                                "li",
                                {
                                  key: ie.key,
                                  class: e.normalizeClass(A(ie.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(A(ie.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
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
                                    e.toDisplayString($(ie.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  A(ie.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (ge) => J(ie.key)
                                  }, e.toDisplayString(P.$t("去配置")), 9, qB)) : e.createCommentVNode("v-if", !0)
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
                            HB,
                            e.toDisplayString(P.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    V.value ? (e.openBlock(), e.createElementBlock("p", KB, [
                      x[37] || (x[37] = e.createElementVNode(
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
        e.createElementVNode("footer", WB, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: x[21] || (x[21] = (ie) => J(i[a.value - 1]))
          }, e.toDisplayString(P.$t("上一步")), 9, GB),
          x[38] || (x[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          c.value !== "finish" && A(c.value) !== "done" ? (e.openBlock(), e.createElementBlock(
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
              onClick: x[22] || (x[22] = (ie) => J(i[a.value + 1]))
            },
            e.toDisplayString(P.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: g.value,
            "data-test": "mm-setup-done",
            onClick: Ce
          }, e.toDisplayString(P.$t("完成")), 9, YB))
        ])
      ])
    ], 8, g_));
  }
}), QB = /* @__PURE__ */ ue(JB, [["__scopeId", "data-v-e9f14774"]]), XB = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, ZB = { class: "mm-head" }, xB = { class: "mm-head__top" }, eS = { class: "mm-head__sub" }, tS = ["title"], lS = ["aria-expanded", "title"], nS = ["aria-label"], aS = ["disabled", "title"], oS = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, sS = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, rS = { class: "mm-id__tip" }, iS = ["placeholder"], cS = {
  key: 1,
  class: "mm-id__state"
}, dS = {
  key: 2,
  class: "mm-id__state danger"
}, mS = {
  key: 3,
  class: "mm-id__list"
}, uS = ["disabled", "data-test", "onClick"], pS = { class: "mm-id__name" }, vS = {
  key: 0,
  class: "mm-id__tag"
}, kS = {
  key: 0,
  class: "mm-id__state"
}, gS = {
  class: "mm-tabs",
  role: "tablist"
}, yS = ["aria-selected", "data-test", "onClick"], fS = {
  key: 0,
  class: "mm-badge"
}, $S = {
  key: 0,
  class: "ss-note danger"
}, NS = {
  key: 1,
  class: "ss-note"
}, VS = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, ES = ["disabled"], bS = {
  key: 1,
  class: "ss-note warn"
}, il = "totalclaw:meeting-mgmt-tab:v1", hS = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(l) {
    const r = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], n = $e.useNotificationStore(), i = ve, u = e.computed(() => i.value?.me ?? null), o = e.computed(() => Fe.value.tab), c = e.ref(""), a = e.ref(!1), d = e.ref(0), s = e.ref(null), V = e.reactive({}), g = e.ref(!1), k = e.computed(() => !!u.value?.isAdmin || (i.value?.settings.adminIds.length ?? 0) === 0), b = e.computed(() => !!i.value && (i.value.canSwitchIdentity ?? (k.value || !!Ze.value))), S = e.computed(() => r.filter((F) => F.key !== "settings" || !!u.value?.isAdmin)), p = e.computed(() => `${u.value?.person?.id || "none"}:${d.value}`);
    function v(F) {
      const T = i.value?.badges;
      return T ? F === "home" ? T.home : F === "meetings" ? T.meetings : F === "tasks" ? T.tasks : 0 : 0;
    }
    function y(F, T) {
      V[F] = typeof T == "string" ? T : "";
    }
    const L = e.computed(() => {
      if (o.value === "settings") return t.t("管理员");
      const F = V[o.value];
      return F || (u.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), j = e.ref(null), w = e.ref(!1), C = e.ref(""), M = e.ref(!1), R = e.ref(""), _ = e.ref(!1), f = e.ref({ depts: [], people: [] }), E = e.computed(() => vl(f.value, C.value)), N = e.computed(() => f.value.people.find((F) => F.id === Ze.value)?.name || ""), z = (F) => (i.value?.settings.adminIds || []).includes(F);
    async function H() {
      if (b.value) {
        w.value = !0, C.value = "", M.value = !0, R.value = "";
        try {
          f.value = await Je();
        } catch (F) {
          R.value = se.errorMessage(F);
        } finally {
          M.value = !1;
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
    async function G(F) {
      if (!_.value) {
        if (F === u.value?.person?.id) {
          w.value = !1;
          return;
        }
        _.value = !0;
        try {
          await ne("identity.set", { personId: F }), await _e(), w.value = !1;
          const T = u.value?.person?.name || "";
          n.success(t.t("当前身份已切换为 {name}", { name: T }));
        } catch (T) {
          R.value = se.errorMessage(T), n.error(se.errorMessage(T));
        } finally {
          _.value = !1;
        }
      }
    }
    const I = e.ref(null), h = e.ref(!1);
    function Q(F) {
      F.key === "Escape" && h.value && (h.value = !1);
    }
    function oe(F) {
      if (h.value && F.target instanceof Element && !I.value?.contains(F.target) && !F.target.closest(".mm-mob-modal") && (h.value = !1), !w.value) return;
      const T = j.value;
      T && F.target instanceof Node && T.contains(F.target) || (w.value = !1);
    }
    async function O() {
      c.value = "";
      try {
        await _e();
      } catch (F) {
        c.value = se.errorMessage(F);
      }
    }
    async function q() {
      if (!a.value) {
        a.value = !0;
        try {
          await ne("demo.load"), ft(), await _e(), d.value += 1, n.success(t.t("演示数据已载入"));
        } catch (F) {
          n.error(se.errorMessage(F));
        } finally {
          a.value = !1;
        }
      }
    }
    let W = null;
    function A() {
      W || (W = setTimeout(() => {
        W = null, _e().catch(() => {
        });
        try {
          s.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const ae = e.computed(() => !!i.value && !u.value?.person && i.value.org.peopleCount > 0 && !!i.value.canSwitchIdentity);
    e.watch(() => i.value?.setupPending, (F) => {
      F && !Rt.value && (Rt.value = !0, g.value = !0);
    }, { immediate: !0 }), e.watch(ae, (F) => {
      F && (g.value = !0);
    }, { immediate: !0 });
    function $() {
      g.value = !1, ft(), d.value += 1, n.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => u.value, (F) => {
      F?.isAdmin && F.person?.id && Rl(F.person.id);
    }, { immediate: !0 }), e.watch(() => u.value?.person?.id, () => {
      for (const F of Object.keys(V)) delete V[F];
    }), e.watch([o, () => u.value?.isAdmin, i], () => {
      i.value && o.value === "settings" && !u.value?.isAdmin && it("home");
    }), e.watch(o, (F) => {
      try {
        localStorage.setItem(il, F);
      } catch {
      }
    });
    const ee = Nt.useRoute(), K = Nt.useRouter();
    function ce() {
      const F = ee?.query || {}, T = Ll(F.mmOpen);
      if (!T) return;
      Be(T);
      const J = {};
      for (const [re, me] of Object.entries(F)) re !== "mmOpen" && re !== "mmN" && (J[re] = me);
      try {
        Promise.resolve(K?.replace?.({ path: ee.path, query: J })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [ee?.query?.mmOpen, ee?.query?.mmN], ce, { immediate: !0 });
    let X = null;
    return e.onMounted(() => {
      if (Fe.value.seq === 0)
        try {
          const F = localStorage.getItem(il);
          F && r.some((T) => T.key === F) && F !== "home" && it(F);
        } catch {
        }
      O(), X = Re((F) => {
        F && (F.type === "changed" ? ((F.scope === "org" || F.scope === "all") && ft(), A()) : F.type === "mobile" && i.value && (i.value = { ...i.value, mobile: { running: F.running, url: F.url } }));
      }), document.addEventListener("mousedown", oe), document.addEventListener("keydown", Q);
    }), e.onBeforeUnmount(() => {
      X?.(), W && clearTimeout(W), document.removeEventListener("mousedown", oe), document.removeEventListener("keydown", Q);
    }), (F, T) => (e.openBlock(), e.createElementBlock("div", XB, [
      e.createElementVNode("section", ZB, [
        e.createElementVNode("div", xB, [
          e.createVNode(jl),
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
            e.toDisplayString(F.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            eS,
            e.toDisplayString(F.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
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
            title: e.unref(i).wecomConnected ? F.$t("通讯录与消息卡片走企业微信") : e.unref(i).pushChannel === "webhook" ? F.$t("通知发到企微群（群机器人）") : F.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(i).wecomConnected ? F.$t("企微已连接") : e.unref(i).pushChannel === "webhook" ? F.$t("群机器人已连接") : F.$t("未连接企微")), 11, tS)) : e.createCommentVNode("v-if", !0),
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
                class: e.normalizeClass(["ss-btn sm", { on: h.value }]),
                "aria-expanded": h.value,
                title: e.unref(i).mobile?.running ? F.$t("手机页服务运行中，点开扫码") : F.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: T[0] || (T[0] = (J) => h.value = !h.value)
              }, [
                T[9] || (T[9] = e.createElementVNode(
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
              ], 10, lS),
              h.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": F.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(Ml)
              ], 8, nS)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(i) && (u.value?.isAdmin || ae.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: T[1] || (T[1] = (J) => g.value = !0)
          }, [
            T[10] || (T[10] = e.createElementVNode(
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
                b.value ? (e.openBlock(), e.createElementBlock("i", oS)) : e.createCommentVNode("v-if", !0)
              ], 10, aS),
              w.value ? (e.openBlock(), e.createElementBlock("div", sS, [
                e.createElementVNode(
                  "p",
                  rS,
                  e.toDisplayString(F.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(Ze) && e.unref(Ze) !== u.value?.person?.id && N.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: T[2] || (T[2] = (J) => G(e.unref(Ze)))
                }, [
                  T[11] || (T[11] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(F.$t("回到 {name}（管理员）", { name: N.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": T[3] || (T[3] = (J) => C.value = J),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: F.$t("搜索姓名")
                }, null, 8, iS), [
                  [e.vModelText, C.value]
                ]),
                M.value ? (e.openBlock(), e.createElementBlock("p", cS, [
                  T[12] || (T[12] = e.createElementVNode(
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
                ])) : R.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  dS,
                  e.toDisplayString(R.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", mS, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(E.value, (J) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: J.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(J.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(J.people, (re) => (e.openBlock(), e.createElementBlock("button", {
                            key: re.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: re.id === u.value?.person?.id }]),
                            disabled: _.value,
                            "data-test": `mm-identity-${re.id}`,
                            onClick: (me) => G(re.id)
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
                              pS,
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
                            z(re.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              vS,
                              e.toDisplayString(F.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, uS))),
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
                  E.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                    "p",
                    kS,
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
        e.createElementVNode("nav", gS, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(S.value, (J) => (e.openBlock(), e.createElementBlock("button", {
              key: J.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: o.value === J.key }]),
              "aria-selected": o.value === J.key,
              "data-test": `mm-tab-${J.key}`,
              onClick: (re) => e.unref(it)(J.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(J.title),
                1
                /* TEXT */
              ),
              v(J.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                fS,
                e.toDisplayString(v(J.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, yS))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      c.value && !e.unref(i) ? (e.openBlock(), e.createElementBlock("p", $S, [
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
            onClick: O
          },
          e.toDisplayString(F.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(i) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(i).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", VS, [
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
              e.toDisplayString(k.value ? F.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : F.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            k.value ? (e.openBlock(), e.createElementBlock("button", {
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
                e.toDisplayString(F.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, ES)) : e.createCommentVNode("v-if", !0)
          ])) : u.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", bS, [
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
                  bo,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: s,
                    onRole: T[4] || (T[4] = (J) => y("home", J))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "meetings" ? (e.openBlock(), e.createBlock(
                  vp,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: s,
                    onRole: T[5] || (T[5] = (J) => y("meetings", J))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "tasks" ? (e.openBlock(), e.createBlock(
                  sg,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: s,
                    onRole: T[6] || (T[6] = (J) => y("tasks", J))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "projects" ? (e.openBlock(), e.createBlock(
                  p1,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: s,
                    onRole: T[7] || (T[7] = (J) => y("projects", J))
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
              Dh,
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
      )) : (e.openBlock(), e.createElementBlock("p", NS, [
        T[16] || (T[16] = e.createElementVNode(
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
      g.value ? (e.openBlock(), e.createBlock(QB, {
        key: 3,
        onClose: T[8] || (T[8] = (J) => g.value = !1),
        onDone: $
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), BS = /* @__PURE__ */ ue(hS, [["__scopeId", "data-v-af0caf2f"]]), Ot = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Ot) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Ot.default;
const _S = /* @__PURE__ */ Al({
  __proto__: null
}, [Ot]);
export {
  BS as default
};
