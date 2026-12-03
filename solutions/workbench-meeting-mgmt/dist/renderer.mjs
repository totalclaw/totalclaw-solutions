function Ml(l, r) {
  for (var n = 0; n < r.length; n++) {
    const s = r[n];
    if (typeof s != "string" && !Array.isArray(s)) {
      for (const u in s)
        if (u !== "default" && !(u in l)) {
          const o = Object.getOwnPropertyDescriptor(s, u);
          o && Object.defineProperty(l, u, o.get ? o : {
            enumerable: !0,
            get: () => s[u]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(l, Symbol.toStringTag, { value: "Module" }));
}
const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const $t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!$t) throw new Error("宿主模块未就绪：npm:vue-router");
$t.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const be = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!be) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
be.default;
const rl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!rl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const Al = rl.default, Lt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Lt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Lt.default;
const ce = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!ce) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
ce.default;
async function re(l, r) {
  const n = window.electronAPI?.workbenches?.meetingMgmt;
  if (!n?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return n.invoke(l, Lt.toPlain(r ?? {}));
}
function qe(l) {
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
function Te(l) {
  if (!l) return;
  const r = window.electronAPI;
  typeof r?.openExternal == "function" ? r.openExternal(l) : typeof r?.shell?.openExternal == "function" ? r.shell.openExternal(l) : window.open(l, "_blank", "noopener");
}
const ye = e.ref(null), Ot = e.ref(!1);
async function we() {
  const l = await re("boot");
  return ye.value = l, l;
}
const Nt = e.ref(""), ze = e.ref({ tab: "home", seq: 0 });
function rt(l) {
  ze.value = { tab: l, seq: ze.value.seq + 1 };
}
const Rt = e.ref("");
function Ce(l) {
  const r = l.kind === "task" ? "tasks" : l.kind === "meeting" || l.kind === "meeting_plan" ? "meetings" : "projects";
  ze.value = { tab: r, link: l, seq: ze.value.seq + 1 };
}
function jl(l) {
  const r = Array.isArray(l) ? l[0] : l;
  if (typeof r != "string") return null;
  const n = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(r.trim());
  return n ? { kind: n[1], id: n[2] } : null;
}
const Dt = {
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
}, il = [
  { key: "upload", label: t.t("上传"), statuses: ["pending_upload"] },
  { key: "process", label: t.t("处理"), statuses: ["processing", "failed", "pending_assign"] },
  { key: "confirm", label: t.t("发言确认"), statuses: ["pending_confirm"] },
  { key: "review", label: t.t("终审"), statuses: ["pending_review"] },
  { key: "final", label: t.t("定稿"), statuses: ["finalized", "ended"] },
  { key: "plan", label: t.t("方案"), statuses: ["pending_owner", "plan_confirm"] },
  { key: "dispatched", label: t.t("已派发"), statuses: ["dispatched"] }
];
function zl(l) {
  const r = il.findIndex((n) => n.statuses.includes(l));
  return r < 0 ? 0 : r;
}
const Mt = {
  offline: t.t("线下"),
  tencent: t.t("腾讯会议"),
  zoom: t.t("Zoom")
}, nt = {
  to_accept: t.t("待接收"),
  not_started: t.t("未开始"),
  in_progress: t.t("进行中"),
  done: t.t("已完成"),
  cancelled: t.t("已取消")
};
function cl(l) {
  return l ? l.stage === "review" ? t.t("异议处理中 · 待复核") : l.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : l.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const At = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, it = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
}, Ll = {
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
}, Fl = {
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
const qt = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function Ee(l) {
  const r = String(l || "?");
  let n = 0;
  for (const s of r) n = n * 31 + s.charCodeAt(0) >>> 0;
  return { text: r.slice(0, 1), color: qt[n % qt.length] };
}
const Ft = (l) => l && /^\d{4}-\d{2}-\d{2}$/.test(l) ? l.slice(5) : l || "-";
function jt(l) {
  if (!l) return "-";
  const r = new Date(l), n = (s) => String(s).padStart(2, "0");
  return `${r.getFullYear()}-${n(r.getMonth() + 1)}-${n(r.getDate())}`;
}
function Me(l) {
  const r = Math.max(0, Math.floor(l || 0)), n = Math.floor(r / 3600), s = Math.floor(r % 3600 / 60), u = r % 60, o = (i) => String(i).padStart(2, "0");
  return n ? `${n}:${o(s)}:${o(u)}` : `${o(s)}:${o(u)}`;
}
function dl(l, r = Date.now()) {
  if (!l) return "";
  const n = r - l;
  if (n < 6e4) return t.t("刚刚");
  if (n < 36e5) return t.t("{n} 分钟前", { n: Math.floor(n / 6e4) });
  const s = new Date(l), u = (m) => String(m).padStart(2, "0"), o = new Date(r), i = new Date(r - 864e5), a = `${u(s.getHours())}:${u(s.getMinutes())}`;
  return s.toDateString() === o.toDateString() ? t.t("今天 {t}", { t: a }) : s.toDateString() === i.toDateString() ? t.t("昨天 {t}", { t: a }) : `${u(s.getMonth() + 1)}-${u(s.getDate())} ${a}`;
}
const Kt = e.ref(!1), It = e.ref(""), ml = "totalclaw:meeting-mgmt-operator:v1";
function Pl() {
  try {
    return localStorage.getItem(ml) || "";
  } catch {
    return "";
  }
}
const Xe = e.ref(Pl());
function Ul(l) {
  Xe.value = l;
  try {
    localStorage.setItem(ml, l);
  } catch {
  }
}
let Ze = null;
function Ye(l = !1) {
  if (!l && Ze && Date.now() - Ze.at < 3e4) return Ze.data;
  const r = re("people.list").then((n) => ({ depts: n?.depts ?? [], people: n?.people ?? [] }));
  return Ze = { at: Date.now(), data: r }, r.catch(() => {
    Ze = null;
  }), r;
}
function yt() {
  Ze = null;
}
function ul(l, r = "", n) {
  const s = r.trim().toLowerCase(), u = l.people.filter((m) => !m.left && !0 && (!s || m.name.toLowerCase().includes(s) || (m.title || "").toLowerCase().includes(s))), o = [], i = /* @__PURE__ */ new Set();
  for (const m of l.depts) {
    const d = u.filter((y) => y.deptId === m.id);
    i.add(m.id), d.length && o.push({ id: m.id, name: m.name, people: d });
  }
  const a = u.filter((m) => !i.has(m.deptId));
  return a.length && o.push({ id: "", name: t.t("其他"), people: a }), o;
}
const je = (l) => String(l).padStart(2, "0");
function Pe(l) {
  if (!l) return "-";
  const r = new Date(l);
  return `${r.getFullYear()}-${je(r.getMonth() + 1)}-${je(r.getDate())} ${je(r.getHours())}:${je(r.getMinutes())}`;
}
function ft(l) {
  if (!l) return "-";
  const r = new Date(l);
  return `${je(r.getMonth() + 1)}-${je(r.getDate())}`;
}
function Vt(l) {
  const r = new Date(l);
  return `${r.getFullYear()}-${je(r.getMonth() + 1)}-${je(r.getDate())}`;
}
function Ol(l) {
  const r = new Date(l);
  return `${Vt(l)}T${je(r.getHours())}:${je(r.getMinutes())}`;
}
function Rl(l) {
  const r = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(l || "");
  return r ? new Date(+r[1], +r[2] - 1, +r[3], +r[4], +r[5]).getTime() : NaN;
}
function ql(l) {
  const r = Number(l) || 0;
  return r >= 1024 ** 3 ? `${(r / 1024 ** 3).toFixed(2)} GB` : r >= 1024 ** 2 ? `${(r / 1024 ** 2).toFixed(1)} MB` : r >= 1024 ? `${Math.round(r / 1024)} KB` : `${r} B`;
}
function Kl(l) {
  const r = Math.round(Number(l) || 0);
  if (!r) return "";
  const n = Math.max(1, Math.round(r / 60));
  return n < 60 ? t.t("{n} 分钟", { n }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: je(n % 60) });
}
function Hl(l) {
  const r = Math.max(0, Math.floor(l / 1e3));
  if (r < 60) return t.t("{n} 秒", { n: r });
  const n = Math.floor(r / 60);
  return n < 60 ? t.t("{m} 分 {s} 秒", { m: n, s: r % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: je(n % 60) });
}
const Wl = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function Gl(l, r = Date.now()) {
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(l || "");
  if (!n) return { day: "", md: l || "-" };
  const s = `${n[2]}-${n[3]}`;
  if (l === Vt(r)) return { day: t.t("今天"), md: s };
  if (l === Vt(r + 864e5)) return { day: t.t("明天"), md: s };
  const u = new Date(+n[1], +n[2] - 1, +n[3]).getDay();
  return { day: Wl()[u], md: s };
}
const ot = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function Yl(l) {
  const r = l + 1;
  let n = !1;
  try {
    n = String(t.i18n.global.locale.value || "zh-CN") === "zh-CN";
  } catch {
    n = !0;
  }
  if (!n) return String(r);
  const s = ot[10];
  return r <= 10 ? ot[r] : r < 20 ? s + ot[r - 10] : r < 100 ? ot[Math.floor(r / 10)] + s + (r % 10 ? ot[r % 10] : "") : String(r);
}
const Et = {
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
}, tt = {
  extract: t.t("提取音轨"),
  transcribe: t.t("转写"),
  diarize: t.t("识别发言人"),
  parse: t.t("解析文字记录"),
  organize: t.t("AI 整理纪要"),
  done: t.t("处理完成")
}, Ht = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function Wt(l, r) {
  const n = Array.isArray(l) ? l : [], s = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
  for (const a of n) {
    if (a.projectId) {
      const m = s.get(a.projectId) ?? { id: a.projectId, label: a.projectName || a.projectId, count: 0 };
      m.count += 1, s.set(a.projectId, m);
    }
    if (a.meetingId && (!r || a.projectId === r)) {
      const m = u.get(a.meetingId) ?? { id: a.meetingId, label: "", title: a.meetingTitle || a.meetingId, projectName: a.projectName || "", count: 0 };
      m.count += 1, u.set(a.meetingId, m);
    }
  }
  const o = [...u.values()].map((a) => ({ ...a, label: r || !a.projectName ? a.title : `${a.title} · ${a.projectName}` })), i = /* @__PURE__ */ new Map();
  for (const a of o) {
    const m = (i.get(a.label) ?? 0) + 1;
    i.set(a.label, m), m > 1 && (a.label = `${a.label} (${m})`);
  }
  return {
    projects: [...s.values()],
    meetings: o.map(({ id: a, label: m, count: d }) => ({ id: a, label: m, count: d }))
  };
}
function Gt(l, r) {
  return (Array.isArray(l) ? l : []).filter((s) => (!r.projectId || s.projectId === r.projectId) && (!r.meetingId || s.meetingId === r.meetingId));
}
const Yt = [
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
], bt = { urgent: 0, today: 1, week: 2 };
function Jl(l) {
  const r = Array.isArray(l) ? l : [], n = /* @__PURE__ */ new Map();
  for (const o of r) {
    const i = o.type === "update_progress" && o.urgency === "urgent" ? "overdue_task" : o.type;
    n.has(i) || n.set(i, []), n.get(i).push(o);
  }
  const s = (o) => {
    const i = Yt.indexOf(o);
    return i < 0 ? Yt.length : i;
  }, u = [...n.entries()].map(([o, i]) => ({
    key: o,
    title: o === "overdue_task" ? t.t("任务逾期") : Ll[o] || o,
    urgent: i.some((a) => a.urgency === "urgent"),
    items: [...i].sort((a, m) => bt[a.urgency] - bt[m.urgency] || (a.at || 0) - (m.at || 0))
  }));
  return u.sort((o, i) => Number(i.urgent) - Number(o.urgent) || s(o.key) - s(i.key)), u;
}
const Ql = {
  speech_confirm: t.t("等确认发言"),
  plan_confirm: t.t("等确认方案"),
  accept_task: t.t("等接收任务"),
  dept_reply: t.t("等回应驳回"),
  task_overdue: t.t("任务逾期"),
  task_progress: t.t("等更新进度")
}, Jt = ["speech_confirm", "plan_confirm", "accept_task", "dept_reply", "task_overdue", "task_progress"];
function Xl(l) {
  const r = /* @__PURE__ */ new Map();
  for (const s of Array.isArray(l) ? l : [])
    r.has(s.type) || r.set(s.type, []), r.get(s.type).push(s);
  const n = (s) => {
    const u = Jt.indexOf(s);
    return u < 0 ? Jt.length : u;
  };
  return [...r.entries()].map(([s, u]) => ({
    key: s,
    title: Ql[s] || s,
    urgent: u.some((o) => o.urgency === "urgent"),
    items: [...u].sort((o, i) => bt[o.urgency] - bt[i.urgency] || (o.since || 0) - (i.since || 0))
  })).sort((s, u) => Number(u.urgent) - Number(s.urgent) || n(s.key) - n(u.key));
}
function Zl(l) {
  if (!l) return "";
  const r = l.me?.person?.name;
  if (r && (l.projects || []).some((s) => s.ownerName === r)) return t.t("项目负责人");
  const n = new Set((l.todos || []).map((s) => s.type));
  return n.has("arbitrate") || n.has("review_report") ? t.t("项目负责人") : n.has("review_minutes") || n.has("assign_speaker") || n.has("decide_tasks") || n.has("assign_owner") || n.has("retry_process") || n.has("resolve_dispute") || n.has("proxy_confirm") ? t.t("主持人") : n.has("confirm_plan") || n.has("review_objection") ? t.t("任务负责人") : n.has("accept_task") || n.has("update_progress") || n.has("dept_reply") ? t.t("部门负责人") : n.has("confirm_speech") ? t.t("发言人") : l.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function xl(l, r) {
  if (!l) return "";
  const n = l.meeting.status;
  return l.my.isPlanOwner && (n === "plan_confirm" || n === "dispatched") ? t.t("任务负责人") : l.my.isHost ? t.t("主持人") : l.my.isPlanOwner ? t.t("任务负责人") : l.my.isSpeaker ? t.t("发言人") : r && l.meeting.attendeeIds.includes(r) ? t.t("参会人") : t.t("项目成员");
}
function lt(l, r) {
  return l.speakers.find((n) => n.label === r)?.personId;
}
function Ct(l, r) {
  return l.speakers.find((n) => n.label === r);
}
function en(l, r) {
  return Ct(l, r)?.kind === "ignored";
}
function ct(l, r) {
  const n = Ct(l.meeting, r);
  if (n?.kind === "external") return n.externalName || r;
  if (n?.kind === "ignored") return t.t("无效 / 杂音");
  const s = n?.personId;
  return s && l.names[s] ? l.names[s].name : t.t("未识别 {label}", { label: r });
}
function tn(l, r) {
  const n = Ct(l.meeting, r);
  return n?.kind === "external" ? t.t("外部") : n?.personId && l.names[n.personId]?.left ? t.t("已离职") : "";
}
function dt(l, r, n) {
  if (Ct(l.meeting, r)?.kind) return !1;
  if (l.my.myLabels.includes(r)) return !0;
  const s = lt(l.meeting, r);
  return !!n && s === n;
}
function ln(l, r) {
  const n = l.meeting;
  return n.status !== "pending_confirm" || !n.segments.some((u) => dt(l, u.speakerLabel, r)) ? !1 : l.my.isHost ? (r ? n.confirmations.find((u) => u.personId === r) : void 0)?.status === "pending" : !0;
}
function nn(l, r, n = 2) {
  const s = l.meeting.segments.map((o, i) => ({ s: o, idx: i })).sort((o, i) => o.s.start - i.s.start || o.idx - i.idx).map((o) => o.s), u = /* @__PURE__ */ new Map();
  for (let o = 0; o < s.length; o++) {
    const i = s[o];
    if (!dt(l, i.speakerLabel, r)) continue;
    const a = [];
    for (let m = o - 1; m >= 0 && a.length < n; m--) {
      const d = s[m];
      if (dt(l, d.speakerLabel, r)) break;
      a.unshift(d);
    }
    a.length && u.set(i.id, a);
  }
  return u;
}
function an(l) {
  const r = l.meeting, n = new Map(r.segments.map((a) => [a.id, a])), s = /* @__PURE__ */ new Set(), u = [], o = (a) => {
    const m = [];
    for (const d of a) {
      const y = n.get(d);
      if (!y) continue;
      const k = ct(l, y.speakerLabel);
      m.includes(k) || m.push(k);
    }
    return m;
  };
  for (const a of r.topics || []) {
    const m = (a.segmentIds || []).filter((d) => n.has(d) && !s.has(d));
    m.forEach((d) => s.add(d)), u.push({ id: a.id, title: a.title, segmentIds: m, speakers: o(m) });
  }
  const i = r.segments.filter((a) => !s.has(a.id)).sort((a, m) => a.start - m.start).map((a) => a.id);
  return i.length && u.push({ id: "__rest", title: u.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: i, speakers: o(i) }), u;
}
function on(l, r) {
  const n = l?.log?.length ? l.log[l.log.length - 1].at : void 0;
  return Math.max(r || 0, n || 0, l?.startedAt || 0) || void 0;
}
const sn = 10 * 6e4, rn = {
  class: "mm-pcols",
  "data-test": "mm-pcols"
}, cn = {
  key: 0,
  class: "mm-pcols__empty"
}, dn = {
  class: "mm-pcol",
  "data-test": "mm-pcol-projects"
}, mn = { class: "mm-pcol__head" }, un = { class: "mm-pcol__n" }, pn = ["aria-label"], vn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], kn = { class: "mm-item__main" }, gn = ["title"], yn = ["title"], fn = { class: "mm-item__foot" }, $n = ["title"], Nn = { class: "mm-bar" }, Vn = {
  class: "mm-pcol",
  "data-test": "mm-pcol-meetings"
}, En = { class: "mm-pcol__head" }, bn = { class: "mm-pcol__n" }, hn = {
  key: 0,
  class: "mm-pcol__ctx",
  "data-test": "mm-pcol-project-ctx"
}, _n = ["title"], Bn = ["aria-label"], Sn = {
  key: 0,
  class: "mm-pcol__none",
  "data-test": "mm-pcol-meetings-empty"
}, wn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], Dn = { class: "mm-item__main" }, Cn = ["title"], Tn = ["title"], In = { class: "mm-item__foot" }, Mn = ["title"], An = { class: "mm-bar" }, jn = {
  class: "mm-pcol prog",
  "data-test": "mm-pcol-progress"
}, zn = { class: "mm-pcol__head" }, Ln = ["title"], Fn = { class: "mm-prog__head" }, Pn = ["aria-label"], Un = ["aria-current"], On = { class: "mm-steps__dot" }, Rn = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, qn = { class: "mm-steps__label" }, Kn = { class: "mm-facts" }, Hn = {
  key: 0,
  class: "mm-bar wide"
}, Wn = {
  key: 1,
  class: "mm-prog__note",
  "data-test": "mm-prog-note"
}, Gn = { class: "mm-facts" }, Yn = {
  key: 0,
  class: "mm-bar wide"
}, Jn = {
  key: 3,
  class: "mm-ptasks",
  "data-test": "mm-prog-tasks"
}, Qn = {
  key: 0,
  class: "mm-pcol__none inline"
}, Xn = { key: 1 }, Zn = ["data-test"], xn = ["aria-expanded", "data-test", "onClick"], ea = {
  class: "mm-ptask__ico",
  "aria-hidden": "true"
}, ta = { class: "mm-item__main" }, la = ["title"], na = ["title"], aa = { class: "mm-item__foot" }, oa = ["title"], sa = { class: "mm-bar" }, ra = ["data-test"], ia = ["aria-label", "data-test"], ca = ["aria-current"], da = { class: "mm-steps__dot" }, ma = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, ua = { class: "mm-steps__label" }, pa = { class: "mm-facts" }, va = {
  key: 0,
  class: "mm-bar wide"
}, ka = { class: "mm-ptask__act" }, ga = ["data-test", "onClick"], ya = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectColumns",
  props: {
    tree: {}
  },
  setup(l) {
    const r = l, n = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, s = ($) => $.replace(/["\\]/g, "\\$&"), u = ($, Z) => Z ? Math.max(0, Math.min(100, Math.round($ / Z * 100))) : 0, o = ($) => Math.max(0, Math.min(100, Math.round(Number($) || 0))), i = ($, Z, K) => Z ? { pct: u($, Z), text: `${$}/${Z}`, title: t.t("任务完成 {a}/{b}", { a: $, b: Z }), bad: K > 0 } : void 0, a = e.computed(() => r.tree.map(($) => ({
      key: `p:${$.id}`,
      id: $.id,
      kind: "project",
      title: $.name,
      note: $.note,
      icon: "ri-folder-3-line",
      tone: $.overdue ? "bad" : $.status === "closing" ? "warn" : "brand",
      tags: [
        { text: it[$.status] || $.status, tone: $.status === "active" ? "brand" : "warn" },
        ...$.isOwner ? [{ text: t.t("我负责"), tone: "" }] : []
      ],
      progress: i($.done, $.total, $.overdue),
      late: $.overdue > 0
    })));
    function m($) {
      return $.overdue ? "bad" : Et[$.status] || "";
    }
    function d($) {
      return [
        { text: Dt[$.status] || $.status, tone: Et[$.status] || "" },
        ...$.isHost ? [{ text: t.t("我主持"), tone: "" }] : []
      ];
    }
    const y = e.ref(""), k = e.ref(""), p = /* @__PURE__ */ new Map(), V = e.computed(() => r.tree.find(($) => $.id === y.value)), _ = e.computed(() => {
      const $ = V.value;
      if (!$) return [];
      const Z = $.meetings.map((K) => ({
        key: `m:${K.id}`,
        id: K.id,
        kind: "meeting",
        title: K.title,
        note: `${ft(K.time)} · ${K.note}`,
        icon: "ri-vidicon-line",
        tone: m(K),
        tags: d(K),
        progress: i(K.done, K.total, K.overdue),
        late: K.overdue > 0
      }));
      if ($.otherTasks.length) {
        const K = $.otherTasks.filter((me) => me.overdue).length;
        Z.push({
          key: `o:${$.id}`,
          id: $.id,
          kind: "other",
          title: t.t("其他任务"),
          note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: $.otherTasks.length }),
          icon: "ri-stack-line",
          tone: K ? "bad" : "muted",
          tags: [],
          progress: i($.otherTasks.filter((me) => me.status === "done").length, $.otherTasks.length, K),
          late: K > 0
        });
      }
      return Z;
    }), v = e.computed(() => k.value.startsWith("m:") ? V.value?.meetings.find(($) => `m:${$.id}` === k.value) : void 0), c = e.computed(() => !!V.value && k.value === `o:${V.value.id}`), b = e.computed(() => v.value?.tasks ?? (c.value ? V.value.otherTasks : [])), R = e.computed(() => {
      const $ = v.value;
      return $ ? $.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : $.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务") : "";
    }), A = e.computed(() => v.value?.title ?? (c.value ? t.t("其他任务") : V.value?.name ?? ""));
    function M() {
      const $ = _.value.map((K) => K.key);
      if ($.includes(k.value)) return;
      const Z = p.get(y.value);
      k.value = Z && $.includes(Z) ? Z : $[0] ?? "";
    }
    e.watch(() => r.tree, ($) => {
      $.some((Z) => Z.id === y.value) || (y.value = $[0]?.id ?? ""), M();
    }, { immediate: !0 });
    const B = e.ref(null), D = e.ref(null), U = e.ref(null);
    function E($) {
      $ !== y.value && (y.value = $, k.value = "", M(), e.nextTick(() => {
        D.value?.scrollTo?.({ top: 0 }), U.value?.scrollTo?.({ top: 0 });
      }));
    }
    function g($) {
      $ !== k.value && (k.value = $, p.set(y.value, $), e.nextTick(() => U.value?.scrollTo?.({ top: 0 })));
    }
    const N = e.ref(/* @__PURE__ */ new Set());
    function f($) {
      const Z = new Set(N.value);
      Z.has($) ? Z.delete($) : Z.add($), N.value = Z;
    }
    function T($) {
      return $.status === "done" ? "ok" : $.overdue ? "bad" : $.objectionStage || $.status === "to_accept" ? "warn" : $.status === "in_progress" ? "brand" : "muted";
    }
    function q($) {
      return $.status === "done" ? "ri-checkbox-circle-fill" : $.overdue ? "ri-error-warning-fill" : $.objectionStage ? "ri-question-answer-line" : "ri-checkbox-blank-circle-line";
    }
    function W($) {
      const Z = [];
      return $.objectionStage ? Z.push({ text: t.t("异议中"), tone: "warn" }) : Z.push({ text: nt[$.status] || $.status, tone: $.status === "done" ? "ok" : $.status === "to_accept" ? "warn" : $.status === "in_progress" ? "brand" : "" }), $.overdue && Z.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, $.overdueDays) }), tone: "bad" }), $.mine ? Z.push({ text: t.t("我的"), tone: "brand" }) : $.byMe && Z.push({ text: t.t("我派发"), tone: "" }), Z;
    }
    const X = [
      { label: t.t("录音处理"), statuses: ["pending_upload", "processing", "failed"] },
      { label: t.t("发言确认"), statuses: ["pending_assign", "pending_confirm"] },
      { label: t.t("纪要定稿"), statuses: ["pending_review", "finalized", "ended"] },
      { label: t.t("执行方案"), statuses: ["pending_owner", "plan_confirm"] },
      { label: t.t("任务派发"), statuses: ["dispatched"] }
    ], w = [
      { label: t.t("待接收"), status: "to_accept" },
      { label: t.t("未开始"), status: "not_started" },
      { label: t.t("进行中"), status: "in_progress" },
      { label: t.t("已完成"), status: "done" }
    ];
    function h($) {
      const Z = $.status, K = X.findIndex((me) => me.statuses.includes(Z));
      return X.map((me, J) => ({
        label: me.label,
        state: Z === "dispatched" ? "done" : Z === "ended" ? J <= K ? "done" : "skip" : J < K ? "done" : J === K ? Z === "failed" ? "bad" : "cur" : "todo"
      }));
    }
    function G($) {
      const Z = w.findIndex((K) => K.status === $.status);
      return w.map((K, me) => ({
        label: K.label,
        state: $.status === "done" || me < Z ? "done" : me === Z ? $.overdue || $.objectionStage ? "bad" : "cur" : "todo"
      }));
    }
    function ie($) {
      return [
        { label: t.t("时间"), value: ft($.time) },
        { label: t.t("主持人"), value: $.isHost ? t.t("{p0}（我）", { p0: $.hostName }) : $.hostName },
        ...$.total ? [
          { label: t.t("任务完成"), value: `${$.done}/${$.total}`, pct: u($.done, $.total), tone: $.overdue ? "bad" : void 0 },
          { label: t.t("逾期任务"), value: $.overdue ? t.t("{n} 项", { n: $.overdue }) : t.t("没有"), tone: $.overdue ? "bad" : "ok" }
        ] : []
      ];
    }
    function P($) {
      return [
        { label: t.t("项目负责人"), value: $.isOwner ? t.t("{p0}（我）", { p0: $.ownerName }) : $.ownerName },
        { label: t.t("状态"), value: it[$.status] || $.status },
        { label: t.t("任务完成"), value: $.total ? `${$.done}/${$.total}` : t.t("还没有派发任务"), pct: $.total ? u($.done, $.total) : void 0, tone: $.overdue ? "bad" : void 0 },
        { label: t.t("逾期任务"), value: $.overdue ? t.t("{n} 项", { n: $.overdue }) : t.t("没有"), tone: $.overdue ? "bad" : "ok" }
      ];
    }
    function O($) {
      const Z = $.due ? Gl($.due).md : "—";
      return [
        { label: t.t("接收人"), value: $.mine ? t.t("{p0}（我）", { p0: $.assigneeName }) : $.assigneeName },
        ...$.deptName ? [{ label: t.t("部门"), value: $.deptName }] : [],
        { label: t.t("任务负责人"), value: $.byMe ? t.t("{p0}（我）", { p0: $.ownerNames }) : $.ownerNames },
        { label: t.t("截止"), value: $.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: Z, n: Math.max(1, $.overdueDays) }) : Z, tone: $.overdue ? "bad" : void 0 },
        $.status === "done" ? { label: t.t("完成时间"), value: $.doneAt ? ft($.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${o($.percent)}%`, pct: o($.percent), tone: $.overdue ? "bad" : void 0 },
        ...$.status !== "done" && $.status !== "to_accept" ? [{ label: t.t("最近更新"), value: dl($.lastProgressAt) }] : []
      ];
    }
    function H($, Z) {
      e.nextTick(() => {
        const K = $?.querySelector(`[data-key="${s(Z)}"]`);
        K?.focus(), K?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function C($, Z) {
      const K = Z === 0 ? a.value : _.value, me = Z === 0 ? `p:${y.value}` : k.value, J = K.findIndex((Q) => Q.key === me), I = (Q) => {
        Q && (Z === 0 ? E(Q.id) : g(Q.key), H(Z === 0 ? B.value : D.value, Q.key));
      };
      let S = !0;
      if ($.key === "ArrowDown") I(K[Math.min(K.length - 1, J + 1)]);
      else if ($.key === "ArrowUp") I(K[Math.max(0, J - 1)]);
      else if ($.key === "Home") I(K[0]);
      else if ($.key === "End") I(K[K.length - 1]);
      else if ($.key === "ArrowRight")
        Z === 0 && k.value ? H(D.value, k.value) : Z === 1 && e.nextTick(() => U.value?.querySelector("button")?.focus());
      else if ($.key === "ArrowLeft")
        Z === 1 && H(B.value, `p:${y.value}`);
      else if ($.key === "Enter") {
        const Q = K[J];
        Q?.kind === "project" ? Ce({ kind: "project", id: Q.id }) : Q?.kind === "meeting" && Ce({ kind: "meeting", id: Q.id });
      } else S = !1;
      S && $.preventDefault();
    }
    function se($) {
      $.key !== "ArrowLeft" || !k.value || ($.preventDefault(), H(D.value, k.value));
    }
    return ($, Z) => (e.openBlock(), e.createElementBlock("div", rn, [
      l.tree.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" ① 项目 "),
          e.createElementVNode("section", dn, [
            e.createElementVNode("header", mn, [
              Z[5] || (Z[5] = e.createElementVNode(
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
                un,
                e.toDisplayString(l.tree.length),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("div", {
              ref_key: "col1",
              ref: B,
              class: "mm-pcol__body",
              role: "listbox",
              "aria-label": $.$t("项目"),
              onKeydown: Z[0] || (Z[0] = (K) => C(K, 0))
            }, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(a.value, (K) => (e.openBlock(), e.createElementBlock("div", {
                  key: K.key,
                  class: e.normalizeClass(["mm-item", { on: K.id === y.value, late: K.late }]),
                  role: "option",
                  "aria-selected": K.id === y.value,
                  tabindex: K.id === y.value ? 0 : -1,
                  "data-key": K.key,
                  "data-test": `mm-pcol-p-${K.id}`,
                  title: $.$t("双击打开项目"),
                  onClick: (me) => E(K.id),
                  onDblclick: (me) => e.unref(Ce)({ kind: "project", id: K.id })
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
                  e.createElementVNode("span", kn, [
                    e.createElementVNode("strong", {
                      title: K.title
                    }, e.toDisplayString(K.title), 9, gn),
                    e.createElementVNode("small", {
                      title: K.note
                    }, e.toDisplayString(K.note), 9, yn),
                    e.createElementVNode("span", fn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(K.tags, (me) => (e.openBlock(), e.createElementBlock(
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
                      K.progress ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "mm-item__prog",
                        title: K.progress.title
                      }, [
                        e.createElementVNode("span", Nn, [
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
                      ], 8, $n)) : e.createCommentVNode("v-if", !0)
                    ])
                  ]),
                  Z[6] || (Z[6] = e.createElementVNode(
                    "i",
                    {
                      class: "ri-arrow-right-s-line mm-item__go",
                      "aria-hidden": "true"
                    },
                    null,
                    -1
                    /* CACHED */
                  ))
                ], 42, vn))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 40, pn)
          ]),
          e.createCommentVNode(" ② 会议（选中项目的） "),
          e.createElementVNode("section", Vn, [
            e.createElementVNode("header", En, [
              Z[8] || (Z[8] = e.createElementVNode(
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
                bn,
                e.toDisplayString(V.value?.meetings.length ?? 0),
                1
                /* TEXT */
              ),
              Z[9] || (Z[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              V.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-link mm-pcol__link",
                "data-test": "mm-pcol-open-project",
                onClick: Z[1] || (Z[1] = (K) => e.unref(Ce)({ kind: "project", id: V.value.id }))
              }, [
                e.createTextVNode(
                  e.toDisplayString($.$t("打开项目")),
                  1
                  /* TEXT */
                ),
                Z[7] || (Z[7] = e.createElementVNode(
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
            V.value ? (e.openBlock(), e.createElementBlock("p", hn, [
              Z[10] || (Z[10] = e.createElementVNode(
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
                title: V.value.name
              }, e.toDisplayString(V.value.name), 9, _n),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString($.$t("负责人 {p0}", { p0: V.value.isOwner ? $.$t("{p0}（我）", { p0: V.value.ownerName }) : V.value.ownerName })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("div", {
              ref_key: "col2",
              ref: D,
              class: "mm-pcol__body",
              role: "listbox",
              "aria-label": $.$t("会议"),
              onKeydown: Z[2] || (Z[2] = (K) => C(K, 1))
            }, [
              _.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "p",
                Sn,
                e.toDisplayString($.$t("这个项目还没有和你有关的会议")),
                1
                /* TEXT */
              )),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(_.value, (K) => (e.openBlock(), e.createElementBlock("div", {
                  key: K.key,
                  class: e.normalizeClass(["mm-item", [K.kind, { on: K.key === k.value, late: K.late }]]),
                  role: "option",
                  "aria-selected": K.key === k.value,
                  tabindex: K.key === k.value ? 0 : -1,
                  "data-key": K.key,
                  "data-test": K.kind === "other" ? `mm-pcol-o-${y.value}` : `mm-pcol-m-${K.id}`,
                  title: K.kind === "meeting" ? $.$t("双击打开会议") : void 0,
                  onClick: (me) => g(K.key),
                  onDblclick: (me) => K.kind === "meeting" && e.unref(Ce)({ kind: "meeting", id: K.id })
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
                  e.createElementVNode("span", Dn, [
                    e.createElementVNode("strong", {
                      title: K.title
                    }, e.toDisplayString(K.title), 9, Cn),
                    e.createElementVNode("small", {
                      title: K.note
                    }, e.toDisplayString(K.note), 9, Tn),
                    e.createElementVNode("span", In, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(K.tags, (me) => (e.openBlock(), e.createElementBlock(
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
                      K.progress ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "mm-item__prog",
                        title: K.progress.title
                      }, [
                        e.createElementVNode("span", An, [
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
                      ], 8, Mn)) : e.createCommentVNode("v-if", !0)
                    ])
                  ]),
                  Z[11] || (Z[11] = e.createElementVNode(
                    "i",
                    {
                      class: "ri-arrow-right-s-line mm-item__go",
                      "aria-hidden": "true"
                    },
                    null,
                    -1
                    /* CACHED */
                  ))
                ], 42, wn))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 40, Bn)
          ]),
          e.createCommentVNode(" ③ 进展（选中会议的；项目还没有会议时是项目概况） "),
          e.createElementVNode("section", jn, [
            e.createElementVNode("header", zn, [
              Z[12] || (Z[12] = e.createElementVNode(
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
                title: A.value
              }, e.toDisplayString(A.value), 9, Ln)
            ]),
            e.createElementVNode(
              "div",
              {
                ref_key: "col3",
                ref: U,
                class: "mm-pcol__body prog",
                onKeydown: se
              },
              [
                v.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("div", Fn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(d(v.value), (K) => (e.openBlock(), e.createElementBlock(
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
                      Z[14] || (Z[14] = e.createElementVNode(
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
                        onClick: Z[3] || (Z[3] = (K) => e.unref(Ce)({ kind: "meeting", id: v.value.id }))
                      }, [
                        e.createTextVNode(
                          e.toDisplayString($.$t("打开会议")),
                          1
                          /* TEXT */
                        ),
                        Z[13] || (Z[13] = e.createElementVNode(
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
                        e.renderList(h(v.value), (K, me) => (e.openBlock(), e.createElementBlock("li", {
                          key: K.label,
                          class: e.normalizeClass(K.state),
                          "aria-current": K.state === "cur" ? "step" : void 0
                        }, [
                          e.createElementVNode("span", On, [
                            K.state === "done" ? (e.openBlock(), e.createElementBlock("i", Rn)) : (e.openBlock(), e.createElementBlock(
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
                            qn,
                            e.toDisplayString(K.label),
                            1
                            /* TEXT */
                          )
                        ], 10, Un))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ], 8, Pn),
                    e.createElementVNode(
                      "p",
                      {
                        class: e.normalizeClass(["mm-prog__note", m(v.value)]),
                        "data-test": "mm-prog-note"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(n[m(v.value)] || "ri-information-line"),
                            "aria-hidden": "true"
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(v.value.note),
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
                        e.renderList(ie(v.value), (K) => (e.openBlock(), e.createElementBlock(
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
                                K.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Hn, [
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
                )) : c.value && V.value ? (e.openBlock(), e.createElementBlock("p", Wn, [
                  Z[15] || (Z[15] = e.createElementVNode(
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
                ])) : V.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createElementVNode(
                      "p",
                      {
                        class: e.normalizeClass(["mm-prog__note", V.value.overdue ? "bad" : ""]),
                        "data-test": "mm-prog-note"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(V.value.overdue ? n.bad : "ri-information-line"),
                            "aria-hidden": "true"
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(V.value.note),
                          1
                          /* TEXT */
                        )
                      ],
                      2
                      /* CLASS */
                    ),
                    e.createElementVNode("dl", Gn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(P(V.value), (K) => (e.openBlock(), e.createElementBlock(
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
                                K.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Yn, [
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
                v.value || c.value ? (e.openBlock(), e.createElementBlock("section", Jn, [
                  e.createElementVNode("h5", null, [
                    e.createTextVNode(
                      e.toDisplayString(v.value ? $.$t("派发的任务") : $.$t("任务")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(b.value.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  b.value.length ? (e.openBlock(), e.createElementBlock("ul", Xn, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(b.value, (K) => (e.openBlock(), e.createElementBlock("li", {
                        key: K.id,
                        class: e.normalizeClass(["mm-ptask", [T(K), { open: N.value.has(K.id) }]]),
                        "data-test": `mm-prog-t-${K.id}`
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "mm-ptask__row",
                          "aria-expanded": N.value.has(K.id),
                          "data-test": `mm-prog-ttoggle-${K.id}`,
                          onClick: (me) => f(K.id)
                        }, [
                          e.createElementVNode("span", ea, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(q(K))
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ]),
                          e.createElementVNode("span", ta, [
                            e.createElementVNode("strong", {
                              title: K.title
                            }, e.toDisplayString(K.title), 9, la),
                            e.createElementVNode("small", {
                              title: K.note
                            }, e.toDisplayString(K.note), 9, na),
                            e.createElementVNode("span", aa, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(W(K), (me) => (e.openBlock(), e.createElementBlock(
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
                              K.status !== "done" ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "mm-item__prog",
                                title: $.$t("进度 {n}%", { n: o(K.percent) })
                              }, [
                                e.createElementVNode("span", sa, [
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
                              ], 8, oa)) : e.createCommentVNode("v-if", !0)
                            ])
                          ]),
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(["mm-ptask__caret", N.value.has(K.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"]),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, xn),
                        N.value.has(K.id) ? (e.openBlock(), e.createElementBlock("div", {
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
                              e.renderList(G(K), (me, J) => (e.openBlock(), e.createElementBlock("li", {
                                key: me.label,
                                class: e.normalizeClass(me.state),
                                "aria-current": me.state === "cur" ? "step" : void 0
                              }, [
                                e.createElementVNode("span", da, [
                                  me.state === "done" ? (e.openBlock(), e.createElementBlock("i", ma)) : (e.openBlock(), e.createElementBlock(
                                    e.Fragment,
                                    { key: 1 },
                                    [
                                      e.createTextVNode(
                                        e.toDisplayString(J + 1),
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
                                  ua,
                                  e.toDisplayString(me.label),
                                  1
                                  /* TEXT */
                                )
                              ], 10, ca))),
                              128
                              /* KEYED_FRAGMENT */
                            ))
                          ], 8, ia),
                          e.createElementVNode("dl", pa, [
                            (e.openBlock(!0), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(O(K), (me) => (e.openBlock(), e.createElementBlock(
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
                                      me.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", va, [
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
                          e.createElementVNode("div", ka, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-btn sm soft",
                              "data-test": `mm-prog-topen-${K.id}`,
                              onClick: (me) => e.unref(Ce)({ kind: "task", id: K.id })
                            }, [
                              e.createTextVNode(
                                e.toDisplayString($.$t("打开任务")),
                                1
                                /* TEXT */
                              ),
                              Z[16] || (Z[16] = e.createElementVNode(
                                "i",
                                {
                                  class: "ri-arrow-right-up-line",
                                  "aria-hidden": "true"
                                },
                                null,
                                -1
                                /* CACHED */
                              ))
                            ], 8, ga)
                          ])
                        ], 8, ra)) : e.createCommentVNode("v-if", !0)
                      ], 10, Zn))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Qn,
                    e.toDisplayString(R.value),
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
      )) : (e.openBlock(), e.createElementBlock("p", cn, [
        Z[4] || (Z[4] = e.createElementVNode(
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
}), ke = (l, r) => {
  const n = l.__vccOpts || l;
  for (const [s, u] of r)
    n[s] = u;
  return n;
}, fa = /* @__PURE__ */ ke(ya, [["__scopeId", "data-v-7aa68608"]]), $a = ["data-test"], Na = { class: "mm-select" }, Va = ["value", "data-test"], Ea = { value: "" }, ba = ["value"], ha = { class: "mm-select" }, _a = ["value", "disabled", "data-test"], Ba = { value: "" }, Sa = ["value"], wa = ["data-test"], Da = /* @__PURE__ */ e.defineComponent({
  __name: "ScopeSelect",
  props: {
    items: {},
    modelValue: {},
    testId: {}
  },
  emits: ["update:modelValue"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = e.computed(() => Wt(n.items, n.modelValue.projectId));
    function o(a) {
      const m = !!n.modelValue.meetingId && Wt(n.items, a).meetings.some((d) => d.id === n.modelValue.meetingId);
      s("update:modelValue", { projectId: a, meetingId: m ? n.modelValue.meetingId : "" });
    }
    function i(a) {
      s("update:modelValue", { ...n.modelValue, meetingId: a });
    }
    return e.watch(u, (a) => {
      const { projectId: m, meetingId: d } = n.modelValue, y = !!m && !a.projects.some((p) => p.id === m), k = !!d && !a.meetings.some((p) => p.id === d);
      (y || k) && s("update:modelValue", { projectId: y ? "" : m, meetingId: y || k ? "" : d });
    }), (a, m) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-scope",
      "data-test": l.testId
    }, [
      e.createElementVNode("label", Na, [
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
          onChange: m[0] || (m[0] = (d) => o(d.target.value))
        }, [
          e.createElementVNode(
            "option",
            Ea,
            e.toDisplayString(a.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(u.value.projects, (d) => (e.openBlock(), e.createElementBlock("option", {
              key: d.id,
              value: d.id
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: d.label, p1: d.count })), 9, ba))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, Va),
        m[3] || (m[3] = e.createElementVNode(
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
      e.createElementVNode("label", ha, [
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
          onChange: m[1] || (m[1] = (d) => i(d.target.value))
        }, [
          e.createElementVNode(
            "option",
            Ba,
            e.toDisplayString(a.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(u.value.meetings, (d) => (e.openBlock(), e.createElementBlock("option", {
              key: d.id,
              value: d.id
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: d.label, p1: d.count })), 9, Sa))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, _a),
        m[4] || (m[4] = e.createElementVNode(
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
        onClick: m[2] || (m[2] = (d) => s("update:modelValue", { projectId: "", meetingId: "" }))
      }, e.toDisplayString(a.$t("清除")), 9, wa)) : e.createCommentVNode("v-if", !0)
    ], 8, $a));
  }
}), Qt = /* @__PURE__ */ ke(Da, [["__scopeId", "data-v-0ef27d05"]]), Ca = {
  class: "mm-home",
  "data-test": "mm-home"
}, Ta = {
  key: 0,
  class: "ss-note danger"
}, Ia = {
  key: 1,
  class: "ss-note"
}, Ma = {
  class: "mm-card",
  "data-test": "mm-home-todos"
}, Aa = { class: "mm-card__head" }, ja = {
  class: "mm-card__n",
  "data-test": "mm-todo-count"
}, za = { class: "mm-card__sub" }, La = {
  key: 0,
  class: "mm-empty",
  "data-test": "mm-todo-empty"
}, Fa = {
  key: 1,
  class: "mm-cats"
}, Pa = ["data-test"], Ua = { class: "mm-cat__head" }, Oa = { class: "mm-cat__n" }, Ra = ["data-test", "onClick"], qa = { class: "mm-todo__main" }, Ka = ["title"], Ha = ["title"], Wa = { class: "mm-todo__side" }, Ga = ["onClick"], Ya = ["data-test", "onClick"], Ja = {
  class: "mm-card",
  "data-test": "mm-home-followups"
}, Qa = { class: "mm-card__head" }, Xa = {
  class: "mm-card__n",
  "data-test": "mm-follow-count"
}, Za = { class: "mm-card__sub" }, xa = {
  key: 0,
  class: "ss-note danger",
  "data-test": "mm-follow-error"
}, eo = {
  key: 1,
  class: "ss-note",
  "data-test": "mm-follow-done"
}, to = {
  key: 2,
  class: "mm-empty",
  "data-test": "mm-follow-empty"
}, lo = {
  key: 3,
  class: "mm-cats"
}, no = ["data-test"], ao = { class: "mm-cat__head" }, oo = { class: "mm-cat__n" }, so = ["data-test", "onClick"], ro = { class: "mm-todo__main" }, io = ["title"], co = ["title"], mo = ["data-test"], uo = { class: "mm-todo__side" }, po = ["disabled", "title", "data-test", "onClick"], vo = ["data-test", "onClick"], ko = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, go = { class: "mm-card__head" }, yo = { class: "mm-card__n" }, fo = { class: "mm-card__sub" }, $o = ["aria-label"], st = 3, No = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(l, { expose: r, emit: n }) {
    const s = n, u = e.ref(null), o = e.ref(""), i = e.reactive({}), a = e.ref({ projectId: "", meetingId: "" }), m = e.ref({ projectId: "", meetingId: "" }), d = e.computed(() => u.value?.todos ?? []), y = e.computed(() => u.value?.followups ?? []), k = e.computed(() => u.value?.projectTree ?? []), p = e.computed(() => Gt(d.value, a.value)), V = e.computed(() => Gt(y.value, m.value)), _ = e.computed(() => Jl(p.value)), v = e.computed(() => Xl(V.value));
    function c(q, W) {
      return i[q] ? W : W.slice(0, st);
    }
    function b(q) {
      i[q] = !i[q];
    }
    async function R() {
      try {
        u.value = await re("home.get"), o.value = "";
      } catch (q) {
        o.value = ce.errorMessage(q);
      }
    }
    const A = e.ref(Date.now());
    let M = null;
    const B = e.reactive({}), D = e.ref(""), U = e.ref("");
    let E = null;
    const g = (q) => q.targets.map((W) => W.name).join(t.t("、"));
    function N(q) {
      return !!q.nextNudgeAt && q.nextNudgeAt > A.value;
    }
    function f(q) {
      return N(q) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((q.nextNudgeAt - A.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: g(q) });
    }
    async function T(q) {
      if (!(N(q) || B[q.id])) {
        B[q.id] = !0, D.value = "";
        try {
          await re("followup.nudge", { id: q.id }), U.value = t.t("已催办 {p0}：{p1}", { p0: g(q), p1: q.title }), E && clearTimeout(E), E = setTimeout(() => {
            U.value = "";
          }, 5e3), A.value = Date.now(), await R();
        } catch (W) {
          U.value = "", D.value = ce.errorMessage(W);
        } finally {
          B[q.id] = !1;
        }
      }
    }
    return e.watch(() => Zl(u.value), (q) => {
      q && s("role", q);
    }, { immediate: !0 }), e.onMounted(() => {
      R(), M = setInterval(() => {
        A.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      M && clearInterval(M), E && clearTimeout(E);
    }), r({ refresh: R }), (q, W) => (e.openBlock(), e.createElementBlock("div", Ca, [
      o.value ? (e.openBlock(), e.createElementBlock("p", Ta, [
        W[3] || (W[3] = e.createElementVNode(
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
            onClick: R
          },
          e.toDisplayString(q.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !u.value && !o.value ? (e.openBlock(), e.createElementBlock("p", Ia, [
        W[4] || (W[4] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(q.$t("正在加载首页…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      u.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 1. 待处理：轮到我做的事，按类型拆开；可按具体项目 / 会议筛选 "),
          e.createElementVNode("section", Ma, [
            e.createElementVNode("header", Aa, [
              W[5] || (W[5] = e.createElementVNode(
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
                e.toDisplayString(q.$t("待处理")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                ja,
                e.toDisplayString(p.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                za,
                e.toDisplayString(q.$t("轮到我做的事")),
                1
                /* TEXT */
              ),
              W[6] || (W[6] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(Qt, {
                modelValue: a.value,
                "onUpdate:modelValue": W[0] || (W[0] = (X) => a.value = X),
                items: d.value,
                "test-id": "mm-todo-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            _.value.length ? (e.openBlock(), e.createElementBlock("div", Fa, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(_.value, (X) => (e.openBlock(), e.createElementBlock("section", {
                  key: X.key,
                  class: e.normalizeClass(["mm-cat", { urgent: X.urgent }]),
                  "data-test": `mm-todo-cat-${X.key}`
                }, [
                  e.createElementVNode("header", Ua, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(X.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      Oa,
                      e.toDisplayString(X.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c(`t:${X.key}`, X.items), (w) => (e.openBlock(), e.createElementBlock("article", {
                      key: w.id,
                      class: e.normalizeClass(["mm-todo", { urgent: w.urgency === "urgent" }]),
                      "data-test": `mm-todo-${w.id}`,
                      onClick: (h) => e.unref(Ce)(w.link)
                    }, [
                      e.createElementVNode("div", qa, [
                        e.createElementVNode("strong", {
                          title: w.title
                        }, e.toDisplayString(w.title), 9, Ka),
                        w.subtitle ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          title: w.subtitle
                        }, e.toDisplayString(w.subtitle), 9, Ha)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Wa, [
                        w.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", w.urgency])
                          },
                          e.toDisplayString(w.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", w.urgency === "urgent" ? "primary" : "soft"]),
                          onClick: e.withModifiers((h) => e.unref(Ce)(w.link), ["stop"])
                        }, e.toDisplayString(e.unref(Fl)[w.type]), 11, Ga)
                      ])
                    ], 10, Ra))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  X.items.length > st ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${X.key}`,
                    onClick: (w) => b(`t:${X.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(i[`t:${X.key}`] ? q.$t("收起") : q.$t("展开其余 {n} 项", { n: X.items.length - st })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(i[`t:${X.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, Ya)) : e.createCommentVNode("v-if", !0)
                ], 10, Pa))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", La, [
              W[7] || (W[7] = e.createElementVNode(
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
                e.toDisplayString(d.value.length ? q.$t("这个项目 / 会议下没有待处理的事") : q.$t("暂无待办")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 2. 待跟进：我派发出去、等别人处理的事（主持人 → 发言人 / 任务负责人；任务负责人 → 部门负责人），可以催办 "),
          e.createElementVNode("section", Ja, [
            e.createElementVNode("header", Qa, [
              W[8] || (W[8] = e.createElementVNode(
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
                e.toDisplayString(q.$t("待跟进")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Xa,
                e.toDisplayString(V.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Za,
                e.toDisplayString(q.$t("我派发出去、等别人处理的事")),
                1
                /* TEXT */
              ),
              W[9] || (W[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(Qt, {
                modelValue: m.value,
                "onUpdate:modelValue": W[1] || (W[1] = (X) => m.value = X),
                items: y.value,
                "test-id": "mm-follow-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            D.value ? (e.openBlock(), e.createElementBlock("p", xa, [
              W[10] || (W[10] = e.createElementVNode(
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
            ])) : U.value ? (e.openBlock(), e.createElementBlock("p", eo, [
              W[11] || (W[11] = e.createElementVNode(
                "i",
                { class: "ri-check-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(U.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            v.value.length ? (e.openBlock(), e.createElementBlock("div", lo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(v.value, (X) => (e.openBlock(), e.createElementBlock("section", {
                  key: X.key,
                  class: e.normalizeClass(["mm-cat", { urgent: X.urgent }]),
                  "data-test": `mm-follow-cat-${X.key}`
                }, [
                  e.createElementVNode("header", ao, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(X.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      oo,
                      e.toDisplayString(X.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c(`f:${X.key}`, X.items), (w) => (e.openBlock(), e.createElementBlock("article", {
                      key: w.id,
                      class: e.normalizeClass(["mm-todo", { urgent: w.urgency === "urgent" }]),
                      "data-test": `mm-follow-${w.id}`,
                      onClick: (h) => e.unref(Ce)(w.link)
                    }, [
                      e.createElementVNode("div", ro, [
                        e.createElementVNode("strong", {
                          title: w.title
                        }, e.toDisplayString(w.title), 9, io),
                        e.createElementVNode("small", {
                          title: w.subtitle
                        }, e.toDisplayString(w.subtitle), 9, co),
                        w.nudge ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          class: "mm-nudged",
                          "data-test": `mm-follow-nudged-${w.id}`
                        }, [
                          W[13] || (W[13] = e.createElementVNode(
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
                            e.toDisplayString(q.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: w.nudge.count, p0: e.unref(dl)(w.nudge.at), p1: w.nudge.byName })),
                            1
                            /* TEXT */
                          )
                        ], 8, mo)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", uo, [
                        w.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", w.urgency])
                          },
                          e.toDisplayString(w.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", N(w) ? "" : w.urgency === "urgent" ? "primary" : "soft"]),
                          disabled: N(w) || !!B[w.id],
                          title: f(w),
                          "data-test": `mm-follow-nudge-${w.id}`,
                          onClick: e.withModifiers((h) => T(w), ["stop"])
                        }, e.toDisplayString(N(w) ? q.$t("已催办") : q.$t("催办")), 11, po)
                      ])
                    ], 10, so))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  X.items.length > st ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-follow-cat-more-${X.key}`,
                    onClick: (w) => b(`f:${X.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(i[`f:${X.key}`] ? q.$t("收起") : q.$t("展开其余 {n} 项", { n: X.items.length - st })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(i[`f:${X.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, vo)) : e.createCommentVNode("v-if", !0)
                ], 10, no))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", to, [
              W[12] || (W[12] = e.createElementVNode(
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
                e.toDisplayString(y.value.length ? q.$t("这个项目 / 会议下没有要跟进的事") : q.$t("没有要跟进的事：你派发出去的都已处理，或还不到该催的时候")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 3. 我的项目：项目 / 会议 / 进展 三栏联动 "),
          e.createElementVNode("section", ko, [
            e.createElementVNode("header", go, [
              W[19] || (W[19] = e.createElementVNode(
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
                e.toDisplayString(q.$t("我的项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                yo,
                e.toDisplayString(k.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                fo,
                e.toDisplayString(q.$t("选项目看它的会议，选会议看进展：走到哪一步、在等谁、任务完成得怎样")),
                1
                /* TEXT */
              ),
              W[20] || (W[20] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ul", {
                class: "mm-legend",
                "aria-label": q.$t("颜色说明"),
                "data-test": "mm-tree-legend"
              }, [
                e.createElementVNode("li", null, [
                  W[14] || (W[14] = e.createElementVNode(
                    "i",
                    { class: "ok" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(q.$t("已完成")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  W[15] || (W[15] = e.createElementVNode(
                    "i",
                    { class: "brand" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(q.$t("进行中")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  W[16] || (W[16] = e.createElementVNode(
                    "i",
                    { class: "warn" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(q.$t("等人处理")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  W[17] || (W[17] = e.createElementVNode(
                    "i",
                    { class: "bad" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(q.$t("逾期 / 失败")),
                    1
                    /* TEXT */
                  )
                ])
              ], 8, $o),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                onClick: W[2] || (W[2] = (X) => e.unref(rt)("projects"))
              }, [
                e.createTextVNode(
                  e.toDisplayString(q.$t("全部项目")),
                  1
                  /* TEXT */
                ),
                W[18] || (W[18] = e.createElementVNode(
                  "i",
                  { class: "ri-arrow-right-s-line" },
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createVNode(fa, { tree: k.value }, null, 8, ["tree"])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Vo = /* @__PURE__ */ ke(No, [["__scopeId", "data-v-3408c213"]]);
function Xt(l) {
  for (let r = l.parentElement; r; r = r.parentElement) {
    const n = getComputedStyle(r).overflowY;
    if (n === "auto" || n === "scroll") return r;
  }
  return null;
}
function pl(l, r = {}) {
  const n = r.minHeight ?? 480, s = r.bottomGap ?? 20, u = e.ref(0), o = e.ref(0);
  function i() {
    const y = l.value;
    if (!y) return;
    const k = Xt(y), p = y.getBoundingClientRect(), V = k ? p.top - k.getBoundingClientRect().top + k.scrollTop : p.top + window.scrollY, _ = k ? k.clientHeight : window.innerHeight, v = k && parseFloat(getComputedStyle(k).paddingBottom) || 0, c = window.devicePixelRatio || 1, b = p.top * c, R = (Math.ceil(b - 1e-3) - b) / c;
    o.value = R > 0.01 ? Math.round(R * 1e3) / 1e3 : 0, u.value = Math.max(n, Math.floor(_ - V - o.value - v - s));
  }
  let a = null;
  function m() {
    a?.disconnect(), a = null;
    const y = l.value;
    if (!y || (i(), typeof ResizeObserver > "u")) return;
    const k = Xt(y);
    a = new ResizeObserver(() => i()), k && a.observe(k), y.parentElement && a.observe(y.parentElement);
  }
  e.onMounted(() => {
    m(), window.addEventListener("resize", i);
  }), e.watch(l, () => {
    e.nextTick(m);
  }), e.onBeforeUnmount(() => {
    a?.disconnect(), a = null, window.removeEventListener("resize", i);
  });
  const d = e.computed(() => u.value ? { "--mm-pane-h": `${u.value}px`, paddingTop: o.value ? `${o.value}px` : void 0 } : void 0);
  return { paneH: u, paneNudge: o, paneStyle: d, fit: i };
}
const Le = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!Le) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
Le.default;
const Eo = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, bo = {
  key: 0,
  class: "mm-up__zone"
}, ho = ["disabled"], _o = { class: "mm-up__formats" }, Bo = { class: "ss-muted" }, So = {
  key: 1,
  class: "ss-note"
}, wo = {
  key: 0,
  class: "mm-up__proc",
  "data-test": "mm-process-queued"
}, Do = { class: "mm-up__line" }, Co = ["disabled"], To = { class: "ss-muted" }, Io = {
  key: 1,
  class: "mm-up__proc"
}, Mo = { class: "mm-up__stages" }, Ao = { class: "mm-up__bar" }, jo = { class: "mm-up__line" }, zo = {
  key: 0,
  class: "ss-muted"
}, Lo = {
  key: 1,
  class: "ss-muted"
}, Fo = ["disabled"], Po = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, Uo = {
  key: 1,
  class: "ss-muted"
}, Oo = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, Ro = { key: 0 }, qo = { key: 1 }, Ko = { class: "ss-actions" }, Ho = ["disabled"], Wo = ["disabled"], Go = {
  key: 2,
  class: "ss-muted"
}, Yo = {
  key: 3,
  class: "ss-note danger"
}, Jo = /* @__PURE__ */ e.defineComponent({
  __name: "UploadPanel",
  props: {
    detail: {},
    live: {},
    now: {},
    waitFrom: {}
  },
  emits: ["changed", "log", "wait"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = be.useNotificationStore(), o = e.ref(!1), i = e.ref(""), a = e.computed(() => n.detail.meeting), m = e.computed(() => n.detail.names[a.value.hostId]?.name || ""), d = e.computed(() => {
      const D = a.value.process;
      return n.live ? { stage: n.live.stage, progress: n.live.progress, text: n.live.text } : { stage: D?.stage || "extract", progress: D?.progress || 0, text: D?.log?.length ? D.log[D.log.length - 1].text : "" };
    }), y = e.computed(() => Math.max(0, Math.min(100, Math.round(d.value.progress || 0)))), k = e.computed(() => {
      const D = a.value.files || [];
      if (D.length && D.every((E) => E.kind === "transcript")) return ["parse", "organize"];
      const U = D.some((E) => E.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return U.includes(d.value.stage) ? U : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), p = e.computed(() => Math.max(0, k.value.indexOf(d.value.stage))), V = e.computed(() => a.value.process?.startedAt || 0), _ = e.computed(() => Math.max(on(a.value.process, n.live?.at) || 0, n.waitFrom || 0)), v = e.computed(() => !!_.value && n.now - _.value > sn), c = e.computed(() => Math.floor((n.now - _.value) / 6e4)), b = e.computed(() => !!a.value.process?.queued), R = e.computed(() => !!n.detail.my.isHost && !!n.detail.can?.cancel);
    async function A() {
      if (!o.value && window.confirm(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        o.value = !0, i.value = "";
        try {
          await re("meeting.process.cancel", { id: a.value.id }), u.success(t.t("已取消处理")), s("changed");
        } catch (D) {
          i.value = ce.errorMessage(D);
        } finally {
          o.value = !1;
        }
      }
    }
    async function M() {
      if (!o.value) {
        o.value = !0, i.value = "";
        try {
          await re("meeting.pickFiles", { id: a.value.id }) && u.success(t.t("文件已上传，开始处理")), s("changed");
        } catch (D) {
          i.value = ce.errorMessage(D);
        } finally {
          o.value = !1;
        }
      }
    }
    async function B() {
      if (!o.value) {
        o.value = !0, i.value = "";
        try {
          await re("meeting.retry", { id: a.value.id }), s("changed");
        } catch (D) {
          i.value = ce.errorMessage(D);
        } finally {
          o.value = !1;
        }
      }
    }
    return (D, U) => (e.openBlock(), e.createElementBlock("section", Eo, [
      e.createCommentVNode(" 待上传 "),
      a.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", bo, [
            U[3] || (U[3] = e.createElementVNode(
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
            ], 8, ho),
            e.createElementVNode("ul", _o, [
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
              Bo,
              e.toDisplayString(D.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", So, [
            U[4] || (U[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(D.$t("等待主持人 {name} 上传会议文件", { name: m.value })),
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
          b.value ? (e.openBlock(), e.createElementBlock("div", wo, [
            e.createElementVNode("p", Do, [
              e.createElementVNode("b", null, [
                U[5] || (U[5] = e.createElementVNode(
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
              U[7] || (U[7] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              R.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: o.value,
                "data-test": "mm-process-cancel",
                onClick: A
              }, [
                U[6] || (U[6] = e.createElementVNode(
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
              ], 8, Co)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              To,
              e.toDisplayString(D.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", Io, [
            e.createElementVNode("ol", Mo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(k.value, (E, g) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: E,
                    class: e.normalizeClass({ done: g < p.value, cur: g === p.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(g < p.value ? "ri-checkbox-circle-fill" : g === p.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(tt)[E]),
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
            e.createElementVNode("div", Ao, [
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
            e.createElementVNode("p", jo, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(tt)[d.value.stage]) + " · " + e.toDisplayString(y.value) + "%",
                1
                /* TEXT */
              ),
              d.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                zo,
                e.toDisplayString(d.value.text),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              U[9] || (U[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              V.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Lo,
                e.toDisplayString(D.$t("已用时 {t}", { t: e.unref(Hl)(l.now - V.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              R.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: o.value,
                "data-test": "mm-process-cancel",
                onClick: A
              }, [
                U[8] || (U[8] = e.createElementVNode(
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
              ], 8, Fo)) : e.createCommentVNode("v-if", !0)
            ]),
            v.value ? (e.openBlock(), e.createElementBlock("p", Po, [
              U[10] || (U[10] = e.createElementVNode(
                "i",
                { class: "ri-hourglass-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(D.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: c.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: U[0] || (U[0] = (E) => s("wait"))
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
                  onClick: U[1] || (U[1] = (E) => s("log"))
                },
                e.toDisplayString(D.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              Uo,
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
          e.createElementVNode("p", Oo, [
            U[11] || (U[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            a.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              Ro,
              e.toDisplayString(D.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              qo,
              e.toDisplayString(D.$t("处理失败（{stage}）：{error}", { stage: e.unref(tt)[a.value.process?.stage || "extract"], error: a.value.process?.error || D.$t("未知原因") })),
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
              onClick: B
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
            ], 8, Ho)) : e.createCommentVNode("v-if", !0),
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: o.value,
              onClick: M
            }, [
              U[12] || (U[12] = e.createElementVNode(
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
            ], 8, Wo)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: U[2] || (U[2] = (E) => s("log"))
            }, [
              U[13] || (U[13] = e.createElementVNode(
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
              Go,
              e.toDisplayString(D.$t("等待主持人 {name} 重试", { name: m.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("p", Yo, [
        U[14] || (U[14] = e.createElementVNode(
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
}), Qo = /* @__PURE__ */ ke(Jo, [["__scopeId", "data-v-0f0fa138"]]), Xo = ["data-test"], Zo = ["aria-label", "data-test", "onClick"], xo = ["data-test"], es = { class: "mm-pss__name" }, ts = { key: 0 }, ls = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], ns = ["aria-label", "data-test"], as = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, os = ["aria-multiselectable", "data-test"], ss = { class: "mm-pss-pop__group" }, rs = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], is = { class: "mm-pss-pop__name" }, cs = { key: 0 }, ds = { key: 1 }, ms = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, us = {
  key: 0,
  class: "mm-pss-pop__empty"
}, ps = /* @__PURE__ */ e.defineComponent({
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
    const n = l, s = r, u = e.ref(null), o = e.ref(null), i = e.ref(null), a = e.ref(!1), m = e.ref(""), d = e.ref(0), y = e.ref(null), k = e.ref(!1), p = e.ref({}), V = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, _ = `${V}-list`, v = e.computed(() => n.placeholder || t.t("搜索姓名、拼音或部门")), c = e.computed(() => n.people ?? y.value ?? { depts: [], people: [] }), b = (S) => c.value.depts.find((Q) => Q.id === S)?.name || "";
    let R = null;
    const A = e.ref(!1);
    function M() {
      R || A.value || Promise.resolve().then(() => cS).then((S) => {
        R = S.pinyin, A.value = !0;
      }).catch(() => {
      });
    }
    const B = /* @__PURE__ */ new Map();
    function D(S) {
      if (A.value, !R || !/[㐀-鿿]/.test(S)) return "";
      const Q = B.get(S);
      if (Q !== void 0) return Q;
      let de = "";
      try {
        const pe = R(S, { toneType: "none", type: "array" }).map((Ne) => String(Ne).toLowerCase());
        de = `${pe.join("")} ${pe.map((Ne) => Ne[0] || "").join("")}`;
      } catch {
        de = "";
      }
      return B.set(S, de), de;
    }
    function U(S, Q, de, pe, Ne = "") {
      const Be = b(de) || Ne, he = Ee(Q), Se = n.hint?.(S) || "";
      return A.value, {
        value: S,
        label: Q,
        sub: [Be, pe].filter(Boolean).join(" · "),
        hint: Se,
        initial: he.text,
        color: he.color,
        deptId: de,
        search: `${Q} ${Be} ${pe || ""} ${D(Q)}`.toLowerCase()
      };
    }
    const E = e.computed(() => {
      const S = n.only ? new Set(n.only) : null, Q = new Set(n.exclude ?? []);
      return c.value.people.filter((de) => !de.left && (!S || S.has(de.id)) && !Q.has(de.id)).map((de) => U(de.id, de.name, de.deptId, de.title));
    }), g = e.computed(() => (n.extras ?? []).map((S) => {
      const Q = Ee(S.label);
      return { value: S.value, label: S.label, sub: S.sub || "", hint: "", initial: Q.text, color: Q.color, deptId: "", search: `${S.label} ${S.sub || ""} ${D(S.label)}`.toLowerCase() };
    })), N = e.computed(() => {
      const S = new Set(n.exclude ?? []);
      return (n.pinned ?? []).filter((Q) => !S.has(Q)).map((Q) => {
        const de = c.value.people.find((Ne) => Ne.id === Q);
        if (de) return U(de.id, de.name, de.deptId, de.title);
        const pe = n.names?.[Q];
        return U(Q, pe?.name || Q, "", void 0, pe?.deptName || "");
      });
    });
    function f(S, Q) {
      return Q ? Q.split(/\s+/).filter(Boolean).every((de) => S.search.includes(de)) : !0;
    }
    const T = e.computed(() => {
      const S = m.value.trim().toLowerCase(), Q = [], de = g.value.filter((fe) => f(fe, S));
      de.length && Q.push({ key: "__extras", label: n.extrasLabel || t.t("本场发言人"), options: de });
      const pe = N.value.filter((fe) => f(fe, S));
      pe.length && Q.push({ key: "__pinned", label: n.pinnedLabel || t.t("本场参会人"), options: pe });
      const Ne = new Set(n.pinned ?? []), Be = E.value.filter((fe) => !Ne.has(fe.value) && f(fe, S)), he = /* @__PURE__ */ new Set();
      for (const fe of c.value.depts) {
        he.add(fe.id);
        const j = Be.filter((ne) => ne.deptId === fe.id);
        j.length && Q.push({ key: fe.id, label: fe.name, options: j });
      }
      const Se = Be.filter((fe) => !he.has(fe.deptId));
      return Se.length && Q.push({ key: "__other", label: t.t("其他"), options: Se }), Q;
    }), q = e.computed(() => T.value.flatMap((S) => S.options)), W = e.computed(() => n.multiple ? n.values.filter(Boolean) : n.modelValue ? [n.modelValue] : []), X = (S) => W.value.includes(S), w = e.computed(() => n.multiple ? null : G(n.modelValue)), h = e.computed(() => W.value.map(G).filter((S) => !!S));
    function G(S) {
      return S ? g.value.find((Q) => Q.value === S) ?? N.value.find((Q) => Q.value === S) ?? E.value.find((Q) => Q.value === S) ?? (() => {
        const Q = c.value.people.find((pe) => pe.id === S), de = n.names?.[S];
        return Q || de ? U(S, Q?.name || de.name, Q?.deptId || "", Q?.title, de?.deptName || "") : null;
      })() : null;
    }
    const ie = (S) => `${V}-${S.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function P() {
      const S = u.value;
      if (!S) return;
      const Q = S.getBoundingClientRect(), de = window.innerHeight || 800, pe = de - Q.bottom - 12, Ne = Q.top - 12, Be = pe < 220 && Ne > pe, he = Math.max(160, Math.min(340, Be ? Ne : pe));
      p.value = {
        position: "fixed",
        left: `${Math.round(Q.left)}px`,
        width: `${Math.round(Math.max(Q.width, 260))}px`,
        maxHeight: `${Math.round(he)}px`,
        ...Be ? { bottom: `${Math.round(de - Q.top + 4)}px` } : { top: `${Math.round(Q.bottom + 4)}px` }
      };
    }
    function O() {
      a.value && P();
    }
    function H() {
      if (n.disabled || a.value) return;
      M(), !n.people && !y.value && !k.value && (k.value = !0, Ye().then((Q) => {
        y.value = Q;
      }).catch(() => {
      }).finally(() => {
        k.value = !1;
      })), m.value = "", a.value = !0;
      const S = q.value.findIndex((Q) => X(Q.value));
      d.value = S >= 0 ? S : 0, P(), window.addEventListener("scroll", O, !0), window.addEventListener("resize", O), e.nextTick(J);
    }
    function C() {
      a.value && (a.value = !1, m.value = "", window.removeEventListener("scroll", O, !0), window.removeEventListener("resize", O));
    }
    function se(S) {
      if (!n.disabled) {
        if (S.target !== o.value && S.preventDefault(), a.value && S.target !== o.value) {
          C();
          return;
        }
        o.value?.focus(), H();
      }
    }
    function $() {
      C();
    }
    function Z(S) {
      if (!S) return;
      const Q = W.value;
      Q.includes(S) ? s("update:values", Q.filter((de) => de !== S)) : (!n.max || Q.length < n.max) && s("update:values", [...Q, S]), m.value = "";
    }
    function K() {
      if (n.multiple) {
        s("update:values", []);
        return;
      }
      me("");
    }
    function me(S) {
      if (n.multiple) {
        Z(S);
        return;
      }
      S !== n.modelValue && (s("update:modelValue", S), s("change", S)), C(), o.value?.blur();
    }
    function J() {
      const S = q.value[d.value];
      if (!S || !i.value) return;
      i.value.querySelector(`#${CSS.escape(ie(S))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function I(S) {
      if (n.multiple && S.key === "Backspace" && !m.value && W.value.length) {
        Z(W.value[W.value.length - 1]);
        return;
      }
      if (!a.value && (S.key === "ArrowDown" || S.key === "Enter")) {
        S.preventDefault(), H();
        return;
      }
      if (!a.value) return;
      const Q = q.value.length;
      if (S.key === "ArrowDown")
        S.preventDefault(), Q && (d.value = (d.value + 1) % Q), e.nextTick(J);
      else if (S.key === "ArrowUp")
        S.preventDefault(), Q && (d.value = (d.value - 1 + Q) % Q), e.nextTick(J);
      else if (S.key === "Enter") {
        S.preventDefault();
        const de = q.value[d.value];
        de && me(de.value);
      } else S.key === "Escape" ? (S.preventDefault(), S.stopPropagation(), C()) : S.key === "Tab" && C();
    }
    return e.watch(() => q.value.length, (S) => {
      d.value >= S && (d.value = Math.max(0, S - 1));
    }), e.watch(() => n.disabled, (S) => {
      S && C();
    }), e.onMounted(() => {
      !n.people && W.value.length && (k.value = !0, Ye().then((S) => {
        y.value = S;
      }).catch(() => {
      }).finally(() => {
        k.value = !1;
      }));
    }), e.onBeforeUnmount(C), (S, Q) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: u,
        class: e.normalizeClass(["mm-pss", { open: a.value, disabled: l.disabled, multi: l.multiple }]),
        onMousedown: se
      },
      [
        Q[7] || (Q[7] = e.createElementVNode(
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
          e.renderList(h.value, (de) => (e.openBlock(), e.createElementBlock("span", {
            key: de.value,
            class: "mm-pss__chip",
            "data-test": l.dataTest ? `${l.dataTest}-chip-${de.value}` : void 0
          }, [
            e.createElementVNode(
              "span",
              {
                class: "mm-pss__av",
                style: e.normalizeStyle({ background: de.color })
              },
              e.toDisplayString(de.initial),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(de.label) + " ",
              1
              /* TEXT */
            ),
            l.disabled ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mm-pss__chip-x",
              "aria-label": S.$t("移除 {name}", { name: de.label }),
              "data-test": l.dataTest ? `${l.dataTest}-chip-x-${de.value}` : void 0,
              onMousedown: Q[0] || (Q[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (pe) => Z(de.value)
            }, [...Q[5] || (Q[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, Zo))
          ], 8, Xo))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !l.multiple && !a.value && w.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": l.dataTest ? `${l.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: w.value.color })
            },
            e.toDisplayString(w.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            es,
            e.toDisplayString(w.value.label),
            1
            /* TEXT */
          ),
          w.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            ts,
            e.toDisplayString(w.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, xo)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: o,
          "onUpdate:modelValue": Q[1] || (Q[1] = (de) => m.value = de),
          class: e.normalizeClass(["mm-pss__input", { ghost: !l.multiple && !a.value && !!w.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": l.ariaLabel || v.value,
          "aria-expanded": a.value,
          "aria-autocomplete": "list",
          "aria-controls": _,
          "aria-activedescendant": a.value && q.value[d.value] ? ie(q.value[d.value]) : void 0,
          placeholder: l.multiple ? W.value.length ? "" : v.value : !a.value && w.value ? "" : v.value,
          disabled: l.disabled,
          "data-test": l.dataTest,
          onFocus: H,
          onInput: Q[2] || (Q[2] = (de) => d.value = 0),
          onKeydown: I,
          onBlur: $
        }, null, 42, ls), [
          [e.vModelText, m.value]
        ]),
        l.clearable && W.value.length && !l.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": S.$t("清除"),
          "data-test": l.dataTest ? `${l.dataTest}-clear` : void 0,
          onMousedown: Q[3] || (Q[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: K
        }, [...Q[6] || (Q[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, ns)) : (e.openBlock(), e.createElementBlock("i", as)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          a.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: _,
            ref_key: "popEl",
            ref: i,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": l.multiple || void 0,
            style: e.normalizeStyle(p.value),
            "data-test": l.dataTest ? `${l.dataTest}-list` : void 0,
            onMousedown: Q[4] || (Q[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(T.value, (de) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: de.key
                },
                [
                  e.createElementVNode(
                    "div",
                    ss,
                    e.toDisplayString(de.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(de.options, (pe) => (e.openBlock(), e.createElementBlock("div", {
                      id: ie(pe),
                      key: pe.value,
                      role: "option",
                      "aria-selected": X(pe.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: q.value[d.value]?.value === pe.value, sel: X(pe.value) }]),
                      "data-test": l.dataTest ? `${l.dataTest}-opt-${pe.value}` : void 0,
                      onMouseenter: (Ne) => d.value = q.value.indexOf(pe),
                      onClick: (Ne) => me(pe.value)
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-pss__av",
                          style: e.normalizeStyle({ background: pe.color })
                        },
                        e.toDisplayString(pe.initial),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode(
                        "span",
                        is,
                        e.toDisplayString(pe.label),
                        1
                        /* TEXT */
                      ),
                      pe.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        cs,
                        e.toDisplayString(pe.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      pe.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        ds,
                        e.toDisplayString(pe.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      X(pe.value) ? (e.openBlock(), e.createElementBlock("i", ms)) : e.createCommentVNode("v-if", !0)
                    ], 42, rs))),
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
              us,
              e.toDisplayString(k.value ? S.$t("正在加载人员…") : m.value.trim() ? S.$t("没有找到「{q}」", { q: m.value.trim() }) : S.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, os)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), mt = /* @__PURE__ */ ke(ps, [["__scopeId", "data-v-93b193b5"]]), vs = { class: "mm-sa__head" }, ks = { key: 0 }, gs = { class: "ss-muted" }, ys = ["aria-expanded"], fs = {
  key: 0,
  class: "ss-note"
}, $s = ["data-test"], Ns = { class: "mm-sa__who" }, Vs = { class: "mm-sa__label" }, Es = { class: "mm-sa__sample" }, bs = ["src"], hs = { class: "mm-sa__ops" }, _s = ["disabled", "data-test", "onClick"], Bs = ["disabled", "title", "data-test", "onClick"], Ss = ["data-test"], ws = ["data-test"], Ds = {
  key: 2,
  class: "ss-chip ok"
}, Cs = {
  key: 3,
  class: "ss-chip warn"
}, Ts = ["data-test", "onClick"], Is = ["aria-label"], Ms = ["aria-checked", "data-test", "onClick"], As = ["disabled", "data-test", "onClick"], js = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], zs = ["disabled", "data-test", "onClick"], Ls = { class: "ss-muted mm-sa__hint" }, Fs = ["disabled", "data-test", "onClick"], Ps = {
  key: 2,
  class: "ss-chip warn"
}, Us = {
  key: 0,
  class: "ss-note ok",
  "data-test": "mm-speaker-export-result"
}, Os = {
  key: 0,
  class: "ss-muted"
}, Rs = {
  key: 1,
  class: "ss-note danger"
}, qs = { class: "ss-muted" }, Ks = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignPanel",
  props: {
    detail: {},
    inDialog: { type: Boolean }
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = e.ref(null), o = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], i = e.reactive({}), a = e.reactive({}), m = e.reactive({}), d = e.reactive({}), y = e.reactive({}), k = e.reactive({}), p = e.ref(""), V = e.ref(""), _ = e.ref(null), v = be.useNotificationStore(), c = e.ref(""), b = e.ref("");
    let R = !1;
    const A = e.computed(() => n.detail.meeting), M = e.computed(() => A.value.status !== "pending_assign"), B = e.ref(!M.value || !!n.inDialog), D = e.computed(() => n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(A.value.status)), U = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        U.value = await Ye();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      R = !0, G();
    }), e.watch(() => A.value.id, () => {
      G();
      for (const C of [i, a, m, k, d, y]) Object.keys(C).forEach((se) => {
        delete C[se];
      });
      c.value = "", b.value = "";
    });
    function E(C) {
      return A.value.segments.filter((se) => se.speakerLabel === C).map((se) => se.id).join(",");
    }
    e.watch(() => A.value.speakers.map((C) => `${C.label}:${E(C.label)}`).join("|"), () => {
      for (const C of Object.keys(i)) a[C] !== E(C) && (delete i[C], delete a[C]);
    });
    const g = e.computed(() => A.value.files.some((C) => (C.kind === "audio" || C.kind === "video") && !!C.path)), N = e.computed(() => n.detail.names[A.value.hostId]?.name || ""), f = (C) => n.detail.names[C]?.name || C;
    function T(C) {
      return !!C.personId || C.kind === "external" || C.kind === "ignored";
    }
    function q(C) {
      return d[C] || "person";
    }
    const W = e.computed(() => {
      const C = A.value.speakers.map((se) => {
        const $ = A.value.segments.filter((me) => me.speakerLabel === se.label).sort((me, J) => me.start - J.start), Z = $.filter((me) => me.text.trim()).slice(0, 2).map((me) => me.text.length > 60 ? `${me.text.slice(0, 60)}…` : me.text), K = $.reduce((me, J) => me + Math.max(0, J.end - J.start), 0);
        return { ...se, count: $.length, seconds: K, samples: Z };
      });
      return [...C.filter((se) => !T(se)), ...C.filter((se) => T(se))];
    }), X = e.computed(() => W.value.filter((C) => !T(C)));
    function w(C, se) {
      return A.value.speakers.find(($) => $.personId === C && $.label !== se)?.label || "";
    }
    function h(C) {
      c.value = C.label, m[C.label] = C.personId || "", d[C.label] = C.kind === "external" ? "external" : C.kind === "ignored" ? "ignored" : "person", y[C.label] = C.externalName || "";
    }
    e.watch(() => A.value.speakers.map((C) => C.label).join("|"), () => {
      for (const C of A.value.speakers) y[C.label] === void 0 && !/^S\d+$/.test(C.label) && (y[C.label] = C.externalName || C.label);
    }, { immediate: !0 });
    function G(C) {
      u.value?.querySelectorAll("audio").forEach((se) => {
        se !== C && se.pause();
      });
    }
    async function ie(C) {
      if (k[C]) return;
      G();
      const se = A.value.id;
      if (i[C] && a[C] !== E(C) && (delete i[C], delete a[C]), i[C]) {
        const $ = i[C];
        i[C] = "", setTimeout(() => {
          !R && A.value.id === se && (i[C] = $);
        }, 0);
        return;
      }
      k[C] = !0, b.value = "";
      try {
        const $ = await re("meeting.speaker.clip", { id: se, label: C });
        if (R || A.value.id !== se) return;
        if (!$?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        G(), i[C] = $.dataUrl, a[C] = E(C);
      } catch ($) {
        !R && A.value.id === se && (b.value = ce.errorMessage($));
      } finally {
        delete k[C];
      }
    }
    async function P(C) {
      if (!g.value || V.value) return;
      const se = A.value.segments.filter(($) => $.speakerLabel === C).sort(($, Z) => $.start - Z.start).map(($) => $.id);
      if (se.length) {
        V.value = C, b.value = "";
        try {
          const $ = await re("meeting.exportClips", { id: A.value.id, segmentIds: se, withText: !1 });
          if (!$) return;
          _.value = $, v.success(t.t("已导出：{name}", { name: $.name }));
        } catch ($) {
          b.value = ce.errorMessage($);
        } finally {
          V.value = "";
        }
      }
    }
    async function O(C, se) {
      const $ = (y[C] || "").trim();
      if (!(se === "external" && !$)) {
        p.value = C, b.value = "";
        try {
          await re("meeting.speaker.mark", { id: A.value.id, label: C, kind: se, ...se === "external" ? { name: $ } : {} }), c.value = "", s("changed");
        } catch (Z) {
          b.value = ce.errorMessage(Z);
        } finally {
          p.value = "";
        }
      }
    }
    async function H(C) {
      const se = m[C];
      if (se) {
        p.value = C, b.value = "";
        try {
          await re("meeting.speaker.assign", { id: A.value.id, label: C, personId: se }), c.value = "", s("changed");
        } catch ($) {
          b.value = ce.errorMessage($);
        } finally {
          p.value = "";
        }
      }
    }
    return (C, se) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: u,
        class: e.normalizeClass(["mm-sa", { quiet: M.value, flat: l.inDialog }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", vs, [
          l.inDialog ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "h4",
            ks,
            e.toDisplayString(M.value ? C.$t("更正发言人") : C.$t("指认发言人")),
            1
            /* TEXT */
          )),
          e.createElementVNode(
            "span",
            gs,
            e.toDisplayString(M.value ? C.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : X.value.length ? C.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: X.value.length }) : C.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          se[3] || (se[3] = e.createElementVNode(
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
            "aria-expanded": B.value,
            "data-test": "mm-speaker-toggle",
            onClick: se[0] || (se[0] = ($) => B.value = !B.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(B.value ? C.$t("收起") : C.$t("展开")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(B.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
              },
              null,
              2
              /* CLASS */
            )
          ], 8, ys)) : e.createCommentVNode("v-if", !0)
        ]),
        !l.detail.my.isHost && !M.value ? (e.openBlock(), e.createElementBlock("p", fs, [
          se[4] || (se[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(C.$t("等待主持人 {name} 指认发言人", { name: N.value })),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0),
        B.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(W.value, ($) => (e.openBlock(), e.createElementBlock("article", {
                key: $.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !T($), ignored: $.kind === "ignored" }]),
                "data-test": `mm-speaker-${$.label}`
              }, [
                e.createElementVNode("div", Ns, [
                  e.createElementVNode(
                    "span",
                    Vs,
                    e.toDisplayString($.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(C.$t("{n} 段 · 约 {t}", { n: $.count, t: e.unref(Me)($.seconds) })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("div", Es, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList($.samples, (Z, K) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: K },
                      e.toDisplayString(Z),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  i[$.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 0,
                    src: i[$.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: se[1] || (se[1] = (Z) => G(Z.target))
                  }, null, 40, bs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", hs, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!k[$.label],
                    "data-test": `mm-speaker-clip-${$.label}`,
                    onClick: (Z) => ie($.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(k[$.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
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
                  ], 8, _s),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !g.value || !!V.value || !$.count,
                    title: g.value ? C.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: $.count }) : C.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${$.label}`,
                    onClick: (Z) => P($.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(V.value === $.label ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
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
                  ], 8, Bs),
                  T($) && c.value !== $.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      $.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${$.label}`
                      }, e.toDisplayString(C.$t("外部人员 · {name}", { name: $.externalName || $.label })), 9, Ss)) : $.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${$.label}`
                      }, e.toDisplayString(C.$t("无效 / 杂音")), 9, ws)) : (e.openBlock(), e.createElementBlock("span", Ds, [
                        e.createTextVNode(
                          e.toDisplayString(f($.personId)),
                          1
                          /* TEXT */
                        ),
                        $.matchedBy === "voiceprint" && $.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(C.$t("声纹 {p}", { p: $.score.toFixed(2) })),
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
                              " · " + e.toDisplayString(C.$t("昵称匹配")),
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
                        Cs,
                        e.toDisplayString(C.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      l.detail.my.isHost && D.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${$.label}`,
                        onClick: (Z) => h($)
                      }, e.toDisplayString(C.$t("更正")), 9, Ts)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : l.detail.my.isHost && D.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createElementVNode("div", {
                        class: "mm-sa__modes",
                        role: "radiogroup",
                        "aria-label": C.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(o, (Z) => e.createElementVNode("button", {
                            key: Z.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": q($.label) === Z.key,
                            class: e.normalizeClass({ on: q($.label) === Z.key }),
                            "data-test": `mm-speaker-mode-${Z.key}-${$.label}`,
                            onClick: (K) => d[$.label] = Z.key
                          }, e.toDisplayString(Z.title), 11, Ms)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, Is),
                      q($.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(mt, {
                            "model-value": m[$.label] || "",
                            "onUpdate:modelValue": (Z) => m[$.label] = Z,
                            class: "mm-sa__select",
                            people: U.value,
                            pinned: A.value.attendeeIds,
                            "pinned-label": C.$t("本场参会人"),
                            names: l.detail.names,
                            hint: (Z) => w(Z, $.label) ? C.$t("（已指认给 {l}）", { l: w(Z, $.label) }) : "",
                            "aria-label": C.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${$.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !m[$.label] || p.value === $.label,
                            "data-test": `mm-speaker-save-${$.label}`,
                            onClick: (Z) => H($.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(p.value === $.label ? "ri-loader-4-line spin" : "ri-check-line")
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
                          ], 8, As)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : q($.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (Z) => y[$.label] = Z,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: C.$t("称呼，例如「客户 王总」"),
                            "aria-label": C.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${$.label}`,
                            onKeydown: e.withKeys((Z) => O($.label, "external"), ["enter"])
                          }, null, 40, js), [
                            [e.vModelText, y[$.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(y[$.label] || "").trim() || p.value === $.label,
                            "data-test": `mm-speaker-ext-save-${$.label}`,
                            onClick: (Z) => O($.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(p.value === $.label ? "ri-loader-4-line spin" : "ri-check-line")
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
                          ], 8, zs)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            Ls,
                            e.toDisplayString(C.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: p.value === $.label,
                            "data-test": `mm-speaker-ign-save-${$.label}`,
                            onClick: (Z) => O($.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(p.value === $.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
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
                          ], 8, Fs)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      c.value === $.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: se[2] || (se[2] = (Z) => c.value = "")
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
                    Ps,
                    e.toDisplayString(C.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, $s))),
              128
              /* KEYED_FRAGMENT */
            )),
            _.value ? (e.openBlock(), e.createElementBlock("p", Us, [
              se[5] || (se[5] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(C.$t("已导出 {name}（{n} 段，时长 {t}）", { name: _.value.name, n: _.value.segments, t: e.unref(Me)(_.value.durationSec) })),
                1
                /* TEXT */
              ),
              _.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Os,
                e.toDisplayString(_.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            b.value ? (e.openBlock(), e.createElementBlock("p", Rs, [
              se[6] || (se[6] = e.createElementVNode(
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
              qs,
              e.toDisplayString(M.value ? C.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : C.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}), Hs = /* @__PURE__ */ ke(Ks, [["__scopeId", "data-v-9a9f2528"]]), Ws = ["aria-label"], Gs = { class: "mm-sad" }, Ys = { class: "mm-sad__head" }, Js = { class: "mm-sad__title" }, Qs = ["title"], Xs = ["title", "aria-label"], Zs = { class: "mm-sad__body" }, xs = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignDialog",
  props: {
    detail: {}
  },
  emits: ["close", "changed"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = e.computed(() => n.detail.meeting.status !== "pending_assign"), o = e.computed(() => u.value ? t.t("更正发言人") : t.t("指认发言人"));
    function i(a) {
      a.key === "Escape" && !a.defaultPrevented && s("close");
    }
    return e.onMounted(() => document.addEventListener("keydown", i)), e.onBeforeUnmount(() => document.removeEventListener("keydown", i)), (a, m) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-sad-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": o.value,
        "data-test": "mm-speaker-dialog",
        onClick: m[2] || (m[2] = e.withModifiers((d) => s("close"), ["self"]))
      }, [
        e.createElementVNode("section", Gs, [
          e.createElementVNode("header", Ys, [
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
            e.createElementVNode("div", Js, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(o.value),
                1
                /* TEXT */
              ),
              e.createElementVNode("small", {
                title: l.detail.meeting.title
              }, e.toDisplayString(l.detail.meeting.title), 9, Qs)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-sad__x",
              title: a.$t("关闭"),
              "aria-label": a.$t("关闭"),
              "data-test": "mm-speaker-dialog-close",
              onClick: m[0] || (m[0] = (d) => s("close"))
            }, [...m[3] || (m[3] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Xs)
          ]),
          e.createElementVNode("div", Zs, [
            (e.openBlock(), e.createBlock(Hs, {
              key: u.value ? "correct" : "assign",
              detail: l.detail,
              "in-dialog": "",
              onChanged: m[1] || (m[1] = (d) => s("changed"))
            }, null, 8, ["detail"]))
          ])
        ])
      ], 8, Ws)
    ]));
  }
}), er = /* @__PURE__ */ ke(xs, [["__scopeId", "data-v-a9932f8e"]]), tr = ["disabled"], lr = ["disabled"], nr = {
  key: 0,
  class: "ss-note warn mm-stale",
  "data-test": "mm-minutes-stale"
}, ar = ["disabled"], or = { class: "mm-side__cols" }, sr = { class: "mm-side__col" }, rr = {
  key: 0,
  class: "ss-muted"
}, ir = {
  key: 1,
  class: "mm-decisions"
}, cr = {
  key: 0,
  class: "mm-side__col",
  "data-test": "mm-summary"
}, dr = { class: "mm-summary" }, mr = {
  key: 0,
  class: "ss-muted"
}, ur = {
  key: 1,
  class: "ss-muted"
}, pr = {
  key: 2,
  class: "ss-muted"
}, vr = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, kr = { class: "mm-mde__no" }, gr = ["onUpdate:modelValue", "aria-label", "data-test"], yr = ["aria-label", "onClick"], fr = ["onUpdate:modelValue", "aria-label", "data-test"], $r = { class: "ss-actions" }, Nr = ["disabled"], Vr = ["disabled"], Er = {
  key: 3,
  class: "ss-note"
}, br = {
  key: 4,
  class: "ss-note danger"
}, hr = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {},
    wide: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = e.computed(() => n.detail.meeting), o = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(u.value.status)), i = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(u.value.status)), a = e.computed(() => n.detail.my.isHost && !o.value && n.detail.projectStatus === "active"), m = e.ref(!1), d = e.ref(""), y = e.ref(""), k = e.ref("");
    let p = 0;
    const V = e.reactive({ decisions: [], summary: ["", "", ""] });
    function _() {
      V.decisions = u.value.decisions.map((R) => ({ key: ++p, id: R.id, text: R.text })), V.summary = [0, 1, 2].map((R) => u.value.summaryLines[R] || ""), y.value = "", k.value = "", m.value = !0;
    }
    function v() {
      V.decisions.push({ key: ++p, text: "" });
    }
    async function c() {
      d.value = "save", y.value = "";
      try {
        await re("meeting.minutes.save", {
          id: u.value.id,
          decisions: V.decisions.map((R) => ({ ...R.id ? { id: R.id } : {}, text: R.text })),
          summaryLines: V.summary.map((R) => R.trim()).filter(Boolean)
        }), m.value = !1, s("changed");
      } catch (R) {
        y.value = ce.errorMessage(R);
      } finally {
        d.value = "";
      }
    }
    async function b() {
      if (window.confirm(t.t("按现在的发言人和文字重新整理议题、决议和摘要？会覆盖现在的内容（包括你手改过的）。"))) {
        d.value = "ai", y.value = "", k.value = "";
        try {
          const R = await re("meeting.minutes.reorganize", { id: u.value.id });
          k.value = R?.note || t.t("已重新整理"), s("changed");
        } catch (R) {
          y.value = ce.errorMessage(R);
        } finally {
          d.value = "";
        }
      }
    }
    return (R, A) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-side", { wide: l.wide }]),
        "data-test": "mm-decisions"
      },
      [
        e.createElementVNode("h5", null, [
          e.createTextVNode(
            e.toDisplayString(R.$t("AI 识别的决议事项")) + " ",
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
          A[2] || (A[2] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          (i.value || a.value) && !m.value ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                disabled: !!d.value,
                "data-test": "mm-minutes-edit",
                onClick: _
              }, [
                A[1] || (A[1] = e.createElementVNode(
                  "i",
                  { class: "ri-pencil-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(R.$t("编辑")),
                  1
                  /* TEXT */
                )
              ], 8, tr),
              i.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-link",
                disabled: !!d.value || !u.value.segments.length,
                "data-test": "mm-minutes-reorganize",
                onClick: b
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(d.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(R.$t("AI 重新整理")),
                  1
                  /* TEXT */
                )
              ], 8, lr)) : e.createCommentVNode("v-if", !0)
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        i.value && u.value.minutesStale && !m.value ? (e.openBlock(), e.createElementBlock("p", nr, [
          A[3] || (A[3] = e.createElementVNode(
            "i",
            { class: "ri-refresh-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(R.$t("发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!d.value || !u.value.segments.length,
            "data-test": "mm-minutes-stale-reorganize",
            onClick: b
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(R.$t("AI 重新整理")),
              1
              /* TEXT */
            )
          ], 8, ar)
        ])) : e.createCommentVNode("v-if", !0),
        m.value ? (e.openBlock(), e.createElementBlock("div", vr, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(V.decisions, (M, B) => (e.openBlock(), e.createElementBlock("div", {
              key: M.key,
              class: "mm-mde__row"
            }, [
              e.createElementVNode(
                "span",
                kr,
                e.toDisplayString(B + 1),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": (D) => M.text = D,
                rows: "2",
                "aria-label": R.$t("决议 {n}", { n: B + 1 }),
                "data-test": `mm-decision-input-${B}`
              }, null, 8, gr), [
                [e.vModelText, M.text]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-mde__del",
                "aria-label": R.$t("删除这条决议"),
                onClick: (D) => V.decisions.splice(B, 1)
              }, [...A[4] || (A[4] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, yr)
            ]))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-decision-add",
            onClick: v
          }, [
            A[5] || (A[5] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(R.$t("加一条决议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "h6",
            null,
            e.toDisplayString(R.$t("纪要摘要（最多 3 行）")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(V.summary, (M, B) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
              key: B,
              "onUpdate:modelValue": (D) => V.summary[B] = D,
              type: "text",
              maxlength: "200",
              "aria-label": R.$t("摘要第 {n} 行", { n: B + 1 }),
              "data-test": `mm-summary-input-${B}`
            }, null, 8, fr)), [
              [e.vModelText, V.summary[B]]
            ])),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("div", $r, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !!d.value,
              "data-test": "mm-minutes-save",
              onClick: c
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(d.value === "save" ? "ri-loader-4-line spin" : "ri-check-line")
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
            ], 8, Nr),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!d.value,
              onClick: A[0] || (A[0] = (M) => m.value = !1)
            }, e.toDisplayString(R.$t("取消")), 9, Vr)
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" 纪要内容页签里铺满宽度：决议在左、摘要在右（窄了上下排） "),
            e.createElementVNode("div", or, [
              e.createElementVNode("div", sr, [
                u.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", ir, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u.value.decisions, (M, B) => (e.openBlock(), e.createElementBlock("li", {
                      key: M.id
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(B + 1),
                        1
                        /* TEXT */
                      ),
                      e.createTextVNode(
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
                  rr,
                  e.toDisplayString(o.value ? R.$t("处理完成后在这里列出会上形成的决议") : R.$t("没有识别到决议事项")),
                  1
                  /* TEXT */
                ))
              ]),
              u.value.summaryLines.length && (!o.value || i.value) ? (e.openBlock(), e.createElementBlock("div", cr, [
                e.createElementVNode(
                  "h6",
                  null,
                  e.toDisplayString(o.value ? R.$t("纪要摘要（草稿）") : R.$t("纪要摘要")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", dr, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u.value.summaryLines, (M, B) => (e.openBlock(), e.createElementBlock(
                      "li",
                      { key: B },
                      e.toDisplayString(M),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])) : e.createCommentVNode("v-if", !0)
            ]),
            i.value ? (e.openBlock(), e.createElementBlock(
              "small",
              mr,
              e.toDisplayString(R.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
              1
              /* TEXT */
            )) : o.value ? (e.openBlock(), e.createElementBlock(
              "small",
              ur,
              e.toDisplayString(R.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
              1
              /* TEXT */
            )) : a.value ? (e.openBlock(), e.createElementBlock(
              "small",
              pr,
              e.toDisplayString(R.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        k.value ? (e.openBlock(), e.createElementBlock("p", Er, [
          A[6] || (A[6] = e.createElementVNode(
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
        y.value ? (e.openBlock(), e.createElementBlock("p", br, [
          A[7] || (A[7] = e.createElementVNode(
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
      2
      /* CLASS */
    ));
  }
}), _r = /* @__PURE__ */ ke(hr, [["__scopeId", "data-v-64fa87e0"]]), Br = ["data-test"], Sr = ["placeholder", "aria-label", "data-test"], wr = ["disabled", "data-test"], Dr = {
  key: 1,
  class: "ss-note danger"
}, Cr = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = e.computed(() => n.detail.meeting), o = e.computed(() => u.value.segments.find((c) => c.id === n.segmentId)?.speakerLabel || ""), i = e.ref(`label:${o.value}`), a = e.ref(""), m = e.ref(!1), d = e.ref(""), y = e.ref({ depts: [], people: [] }), k = e.computed(() => {
      const c = u.value.speakers.map((b) => ({
        value: `label:${b.label}`,
        label: b.kind === "external" ? t.t("{name}（外部人员）", { name: b.externalName || b.label }) : b.kind === "ignored" ? t.t("无效 / 杂音") : b.personId ? `${ct(n.detail, b.label)}（${b.label}）` : b.label,
        sub: b.personId && n.detail.names[b.personId]?.deptName || ""
      }));
      return c.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), u.value.speakers.some((b) => b.kind === "ignored") || c.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), c;
    }), p = e.computed(() => u.value.speakers.filter((c) => !c.kind).map((c) => c.personId).filter(Boolean)), V = e.computed({
      get: () => i.value.startsWith("person:") ? i.value.slice(7) : i.value,
      set: (c) => {
        i.value = c ? /^(label|external|ignored):/.test(c) ? c : `person:${c}` : "";
      }
    }), _ = e.computed(() => !i.value || i.value === `label:${o.value}` ? !1 : i.value === "external:" ? !!a.value.trim() : !0);
    async function v() {
      if (!_.value || m.value) return;
      const c = i.value.indexOf(":"), [b, R] = [i.value.slice(0, c), i.value.slice(c + 1)], A = b === "label" ? { label: R } : b === "external" ? { external: a.value.trim() } : b === "ignored" ? { ignored: !0 } : { personId: R };
      m.value = !0, d.value = "";
      try {
        await re("meeting.segment.speaker", { id: u.value.id, segmentId: n.segmentId, ...A }), s("done", !0);
      } catch (M) {
        d.value = ce.errorMessage(M);
      } finally {
        m.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        y.value = await Ye();
      } catch (c) {
        d.value = ce.errorMessage(c);
      }
    }), (c, b) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${l.segmentId}`
    }, [
      e.createVNode(mt, {
        modelValue: V.value,
        "onUpdate:modelValue": b[0] || (b[0] = (R) => V.value = R),
        class: "mm-ssp__select",
        people: y.value,
        extras: k.value,
        "extras-label": c.$t("本场发言人 / 非员工"),
        exclude: p.value,
        "aria-label": c.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${l.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      i.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": b[1] || (b[1] = (R) => a.value = R),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: c.$t("称呼，例如「客户 王总」"),
        "aria-label": c.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${l.segmentId}`,
        onKeydown: e.withKeys(v, ["enter"])
      }, null, 40, Sr)), [
        [e.vModelText, a.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: m.value || !_.value,
        "data-test": `mm-seg-speaker-save-${l.segmentId}`,
        onClick: v
      }, [
        e.createElementVNode(
          "i",
          {
            class: e.normalizeClass(m.value ? "ri-loader-4-line spin" : "ri-check-line")
          },
          null,
          2
          /* CLASS */
        ),
        e.createTextVNode(
          e.toDisplayString(c.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, wr),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: b[2] || (b[2] = (R) => s("done", !1))
        },
        e.toDisplayString(c.$t("取消")),
        1
        /* TEXT */
      ),
      d.value ? (e.openBlock(), e.createElementBlock("p", Dr, [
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
    ], 8, Br));
  }
}), Zt = /* @__PURE__ */ ke(Cr, [["__scopeId", "data-v-1a940a35"]]);
function Ke(l) {
  return !!l.objection && l.objection.stage !== "resolved";
}
function ht(l) {
  if (Ke(l)) {
    const r = l.objection.stage;
    if (r === "review") return t.t("待复核");
    if (r === "dept_reply") return t.t("待部门回应");
    if (r === "arbitration") return t.t("待裁决");
  }
  return nt[l.status] ?? l.status;
}
function Tr(l) {
  return Ke(l) ? cl(l.objection) : nt[l.status] ?? l.status;
}
function vl(l) {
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
function Ir(l) {
  return l.status === "done" || l.status === "cancelled" ? "done" : l.status === "to_accept" || Ke(l) ? "action" : "doing";
}
function Mr(l) {
  const r = (n) => n.status === "done" || n.status === "cancelled" ? 1 : 0;
  return [...l].sort((n, s) => r(n) - r(s) || +!!s.overdue - +!!n.overdue || String(n.due || "9999").localeCompare(String(s.due || "9999")) || String(n.title).localeCompare(String(s.title)));
}
function Ar(l) {
  return ["action", "doing", "done"].flatMap((n) => Mr(l.filter((s) => Ir(s) === n)));
}
const xt = (l) => String(l || "").toLowerCase().replace(/\s+/g, "");
function kl(l, r) {
  const n = xt(l), s = xt(r);
  if (!s || n.includes(s)) return !0;
  const u = String(r).toLowerCase().split(/\s+/).filter(Boolean);
  if (u.length > 1 && u.every((i) => n.includes(i))) return !0;
  let o = 0;
  for (const i of n) if (i === s[o] && ++o === s.length) return !0;
  return !1;
}
function gl(l) {
  return l.ownerIds?.length ? l.ownerIds : l.ownerId ? [l.ownerId] : [];
}
function jr(l, r = Date.now()) {
  const n = new Date(r), s = (u) => $l(new Date(n.getFullYear(), n.getMonth(), n.getDate() + u).getTime());
  return l >= 0 ? { dueFrom: s(-(l - 1)), dueTo: s(0) } : { dueFrom: s(0), dueTo: s(-l - 1) };
}
function yl(l) {
  return Ke(l) ? `objection_${l.objection.stage}` : l.status;
}
const el = ["to_accept", "objection_review", "objection_dept_reply", "objection_arbitration", "not_started", "in_progress", "done", "cancelled"];
function _t(l, r, n = []) {
  const s = (u) => !n.includes(u);
  return l.filter((u) => {
    if (s("project") && r.projectId && u.projectId !== r.projectId || s("meeting") && r.meetingId && u.meetingId !== r.meetingId || s("name") && r.name.trim() && !kl(u.title, r.name) || s("assignee") && r.assigneeId && u.assigneeId !== r.assigneeId || s("owner") && r.ownerId && !gl(u).includes(r.ownerId) || s("status") && r.status && yl(u) !== r.status) return !1;
    if (s("due") && (r.dueFrom || r.dueTo)) {
      if (!u.due) return !1;
      const o = String(u.due).slice(0, 10);
      if (r.dueFrom && o < r.dueFrom || r.dueTo && o > r.dueTo) return !1;
    }
    return !0;
  });
}
function pt(l, r) {
  const n = /* @__PURE__ */ new Map();
  for (const s of l)
    for (const u of r(s)) {
      if (!u.id) continue;
      const o = n.get(u.id) ?? { id: u.id, label: u.label || u.id, count: 0 };
      o.count += 1, n.set(u.id, o);
    }
  return [...n.values()];
}
function zr(l, r) {
  const n = _t(l, { ...r, meetingId: "" }, ["name", "assignee", "owner", "due", "status"]), s = _t(l, r, ["name", "assignee", "owner", "due", "status"]), u = (o) => {
    const i = el.indexOf(o);
    return i < 0 ? el.length : i;
  };
  return {
    statuses: pt(s, (o) => [{ id: yl(o), label: ht(o) }]).sort((o, i) => u(o.id) - u(i.id)),
    meetings: pt(n, (o) => [{ id: o.meetingId, label: o.meetingTitle }]),
    assignees: pt(s, (o) => [{ id: o.assigneeId, label: o.deptName ? `${o.assigneeName} · ${o.deptName}` : o.assigneeName }]),
    owners: pt(s, (o) => {
      if (o.owners?.length) return o.owners.map((a) => ({ id: a.id, label: a.name }));
      const i = gl(o);
      return i.map((a) => ({ id: a, label: i.length === 1 ? o.ownerName : a }));
    })
  };
}
function Oe(l) {
  const r = Number(l);
  return Number.isFinite(r) ? Math.max(0, Math.min(100, Math.round(r))) : 0;
}
function fl(l, r) {
  return r > 0 ? Oe(l / r * 100) : 0;
}
const Ie = (l) => String(l).padStart(2, "0");
function Re(l, r = !1) {
  if (!l) return "—";
  const n = new Date(l), s = `${n.getFullYear()}-${Ie(n.getMonth() + 1)}-${Ie(n.getDate())} ${Ie(n.getHours())}:${Ie(n.getMinutes())}`;
  return r ? `${s}:${Ie(n.getSeconds())}` : s;
}
function xe(l) {
  if (!l) return "";
  const r = new Date(l);
  return `${Ie(r.getMonth() + 1)}-${Ie(r.getDate())} ${Ie(r.getHours())}:${Ie(r.getMinutes())}`;
}
function Ge(l) {
  if (!l) return "";
  const r = new Date(l);
  return `${Ie(r.getMonth() + 1)}-${Ie(r.getDate())}`;
}
function $l(l = Date.now()) {
  const r = new Date(l);
  return `${r.getFullYear()}-${Ie(r.getMonth() + 1)}-${Ie(r.getDate())}`;
}
function zt(l, r, n = "") {
  if (!r) return n;
  const s = l?.[r];
  return s ? typeof s == "string" ? s : s.name || n || r : n || r;
}
const Lr = /* @__PURE__ */ new Set([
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
function Fr(l) {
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
function Pr(l) {
  return (l ?? []).filter((r) => Lr.has(r.action)).sort((r, n) => n.at - r.at);
}
function Ur(l) {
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
function Or(l, r) {
  const n = {}, s = l.title.trim(), u = l.standard.trim(), o = l.due.trim();
  return s && s !== r.title && (n.title = s), u && u !== r.standard && (n.standard = u), o && o !== r.due && (n.due = o), Object.keys(n).length ? n : void 0;
}
function Rr(l) {
  return { title: l.title, standard: l.standard, due: l.objection?.suggestedDue || l.due };
}
function qr(l, r) {
  return r?.review || r?.reply || r?.escalate || r?.arbitrate || Ke(l) ? "objection" : "detail";
}
function Kr(l, r, n, s = {}) {
  return r ? s.arbitrate ? t.t("项目负责人") : s.review ? t.t("任务负责人") : s.accept || s.object || s.progress || s.complete || s.change || s.reply || s.escalate || l.assigneeId === r ? t.t("部门负责人") : (l.ownerIds?.length ? l.ownerIds : [l.ownerId]).includes(r) ? t.t("任务负责人") : n && n === r ? t.t("项目负责人") : t.t("项目成员") : "";
}
function Hr(l, r) {
  return !l || !r ? "" : l.ownerId === r ? t.t("项目负责人") : l.memberIds.includes(r) ? t.t("项目成员") : "";
}
const Nl = ["active", "closing", "archived"];
function Wr(l) {
  const r = Nl.indexOf(l);
  return r < 0 ? 0 : r;
}
function Gr(l) {
  return l === "active" ? "brand" : l === "closing" ? "warn" : "muted";
}
function vt(l, r = [], n = {}) {
  if (l.kind === "objection") {
    const o = r.find((i) => i.id === l.id)?.objection?.stage === "arbitration" && n.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: o, link: { kind: "task", id: l.id } };
  }
  if (l.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: l.id } };
  const s = r.find((u) => u.id === l.id)?.overdue;
  return { chip: s ? t.t("逾期") : t.t("未完成"), tone: s ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: l.id } };
}
function Yr(l) {
  const r = l ?? [], n = new Set(r.filter((s) => s.kind === "objection").map((s) => s.id));
  return r.filter((s) => !(s.kind === "task" && n.has(s.id)));
}
function Jr(l) {
  return l ? l.kind === "project" ? { projectId: l.id, tab: "gantt" } : l.kind === "project_summary" ? { projectId: l.id, tab: "summary" } : l.kind === "report" ? l.anchor ? { projectId: l.id, reportId: l.anchor, tab: "reports" } : { projectId: l.id, reportId: l.id, tab: "reports" } : null : null;
}
function Vl(l, r, n) {
  const s = Math.max(1, Math.ceil(l.length / n)), u = Math.min(Math.max(1, r), s);
  return { rows: l.slice((u - 1) * n, u * n), page: u, pages: s };
}
function Bt(l) {
  if (typeof l == "string") return l;
  if (l && typeof l == "object") {
    const r = l;
    for (const n of ["url", "link", "href"]) if (typeof r[n] == "string") return r[n];
  }
  return "";
}
function Pt(l, r, n) {
  const s = n.trim().toLowerCase();
  return s ? [l.name, l.title, r].some((u) => String(u || "").toLowerCase().includes(s)) : !0;
}
function El(l, r) {
  if (!r.length) return "none";
  const n = r.filter((s) => l.has(s)).length;
  return n === 0 ? "none" : n === r.length ? "all" : "some";
}
function Qr(l, r) {
  const n = new Set(l);
  if (El(l, r) === "all") for (const s of r) n.delete(s);
  else for (const s of r) n.add(s);
  return n;
}
function tl(l, r, n = {}) {
  const s = l.filter((o) => !o.left);
  if (r.size) {
    const o = s.filter((i) => r.has(i.person.id));
    return { mode: "picked", rows: o, collected: o.filter((i) => i.status === "collected").length };
  }
  const u = s.filter((o) => o.status === "missing");
  return !u.length && n.fallbackAll ? { mode: "all", rows: s, collected: s.length } : { mode: "missing", rows: u, collected: 0 };
}
function Xr(l, r) {
  const n = [];
  for (const s of l) {
    const u = r(s.speakerLabel), o = n.find((i) => i.name === u);
    o ? o.count += 1 : n.push({ name: u, count: 1 });
  }
  return n;
}
function Zr(l, r, n) {
  return n ? l.filter((s) => r(s.speakerLabel) === n) : l;
}
function xr(l) {
  return l.reduce((r, n) => r + Math.max(0, n.end - n.start), 0);
}
async function St(l) {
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
function ei(l) {
  if (!l) return "";
  const r = window.electronAPI?.getPathForFile;
  try {
    return (r ? r(l) : l.path) || "";
  } catch {
    return "";
  }
}
function ti(l, r) {
  const n = be.useNotificationStore(), s = t.t("这场会议是文字记录导入的，没有录音可以导出"), u = e.ref(!1), o = e.ref(/* @__PURE__ */ new Set()), i = e.ref(""), a = e.ref(!1), m = e.ref(""), d = e.ref(""), y = e.ref(null), k = e.computed(() => [...l().meeting.segments].sort((U, E) => U.start - E.start)), p = (U) => ct(l(), U), V = e.computed(() => Xr(k.value, p)), _ = e.computed(() => k.value.filter((U) => o.value.has(U.id))), v = e.computed(() => xr(_.value));
  e.watch(() => l().meeting.segments.map((U) => U.id).join(","), () => {
    const U = new Set(l().meeting.segments.map((g) => g.id)), E = new Set([...o.value].filter((g) => U.has(g)));
    E.size !== o.value.size && (o.value = E);
  }), e.watch(() => l().meeting.id, () => {
    o.value = /* @__PURE__ */ new Set(), i.value = "", u.value = !1, y.value = null, d.value = "";
  });
  function c() {
    u.value = !u.value, u.value || (i.value = "");
  }
  function b(U) {
    const E = new Set(o.value);
    E.has(U) ? E.delete(U) : E.add(U), o.value = E;
  }
  function R(U) {
    const E = new Set(o.value);
    for (const g of U) E.add(g);
    o.value = E;
  }
  function A() {
    o.value = /* @__PURE__ */ new Set();
  }
  async function M(U, E) {
    if (!(!r() || m.value || !U.length)) {
      m.value = E, d.value = "";
      try {
        const g = await re("meeting.exportClips", { id: l().meeting.id, segmentIds: U, withText: a.value });
        if (!g) return;
        y.value = g, n.success(t.t("已导出：{name}", { name: g.name }));
      } catch (g) {
        d.value = ce.errorMessage(g), n.error(d.value);
      } finally {
        m.value = "";
      }
    }
  }
  return {
    noAudioText: s,
    picking: u,
    picked: o,
    speakerFilter: i,
    withText: a,
    busy: m,
    error: d,
    result: y,
    transcript: k,
    nameOf: p,
    speakers: V,
    selectedList: _,
    selectedSec: v,
    togglePicking: c,
    togglePick: b,
    selectAll: R,
    clearSelection: A,
    exportOne: (U) => M([U], U),
    exportSelected: () => M(_.value.map((U) => U.id), "many")
  };
}
const li = ["data-view"], ni = { class: "mm-min__bar" }, ai = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, oi = ["aria-selected"], si = ["aria-selected"], ri = { class: "ss-muted" }, ii = ["title"], ci = ["disabled"], di = ["disabled", "title"], mi = ["disabled"], ui = {
  key: 0,
  class: "mm-min__note",
  "data-test": "mm-clip-no-audio"
}, pi = {
  key: 1,
  class: "mm-min__clipbar",
  "data-test": "mm-clip-bar"
}, vi = ["aria-label"], ki = { value: "" }, gi = ["value"], yi = ["disabled"], fi = {
  class: "mm-min__count",
  "data-test": "mm-clip-count"
}, $i = ["disabled"], Ni = {
  key: 0,
  class: "mm-min__why",
  "data-test": "mm-clip-note"
}, Vi = {
  key: 3,
  class: "ss-note danger",
  "data-test": "mm-clip-error"
}, Ei = {
  key: 1,
  class: "mm-min__empty"
}, bi = ["data-test"], hi = ["aria-expanded", "onClick"], _i = {
  key: 0,
  class: "mm-topic__body"
}, Bi = { class: "mm-seg__body" }, Si = { class: "mm-seg__who" }, wi = { class: "mm-seg__name" }, Di = {
  key: 0,
  class: "mm-mini"
}, Ci = ["title", "data-test", "onClick"], Ti = { key: 2 }, Ii = {
  key: 3,
  class: "mm-mini brand"
}, Mi = ["title"], Ai = ["title"], ji = ["title", "data-test"], zi = ["data-test"], Li = { class: "ss-actions" }, Fi = ["disabled", "data-test", "onClick"], Pi = {
  key: 2,
  class: "mm-seg__text"
}, Ui = {
  key: 3,
  class: "mm-seg__return"
}, Oi = ["placeholder", "data-test"], Ri = ["disabled", "data-test", "onClick"], qi = {
  key: 0,
  class: "mm-seg__ops"
}, Ki = ["data-test", "onClick"], Hi = ["data-test", "onClick"], Wi = ["data-test", "onClick"], Gi = ["data-test", "onClick"], Yi = ["data-test", "onClick"], Ji = {
  class: "mm-min__empty",
  "data-test": "mm-speeches-empty"
}, Qi = {
  key: 4,
  class: "mm-timeline"
}, Xi = ["data-test"], Zi = ["aria-expanded", "data-test", "onClick"], xi = ["data-test"], ec = ["data-test"], tc = { class: "mm-ctx__body" }, lc = { class: "mm-seg__who" }, nc = { class: "mm-seg__name" }, ac = ["title", "data-test", "onClick"], oc = { key: 1 }, sc = { class: "mm-ctx__text" }, rc = ["checked", "aria-label", "data-test", "onChange"], ic = { class: "mm-seg__body" }, cc = { class: "mm-seg__who" }, dc = { class: "mm-seg__name" }, mc = {
  key: 0,
  class: "mm-mini"
}, uc = ["title", "data-test", "onClick"], pc = { key: 2 }, vc = {
  key: 3,
  class: "mm-mini brand"
}, kc = ["title"], gc = ["title"], yc = ["title", "data-test"], fc = ["disabled", "title", "data-test", "onClick"], $c = ["data-test"], Nc = { class: "ss-actions" }, Vc = ["disabled", "data-test", "onClick"], Ec = {
  key: 2,
  class: "mm-seg__text"
}, bc = ["data-test"], hc = {
  key: 4,
  class: "mm-seg__return"
}, _c = ["placeholder", "data-test"], Bc = ["disabled", "data-test", "onClick"], Sc = {
  key: 1,
  class: "mm-seg__ops"
}, wc = ["data-test", "onClick"], Dc = ["data-test", "onClick"], Cc = ["data-test", "onClick"], Tc = ["data-test", "onClick"], Ic = ["data-test", "onClick"], Mc = {
  key: 5,
  class: "ss-note danger"
}, Ac = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: { default: "" },
    anchorSeq: { default: 0 },
    view: { default: "topics" }
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = be.useNotificationStore(), o = Le.useDialog(), i = e.ref("all"), a = e.ref(/* @__PURE__ */ new Set()), m = e.ref(/* @__PURE__ */ new Set()), d = e.ref(""), y = e.ref(""), k = e.ref(""), p = e.ref(""), V = e.ref(""), _ = e.ref(!1), v = e.ref(!1), c = e.ref(""), b = e.computed(() => n.detail.meeting), R = e.computed(() => ye.value?.me?.person?.id), A = e.computed(() => new Map(b.value.segments.map((z) => [z.id, z]))), M = e.computed(() => an(n.detail)), B = e.computed(() => [...b.value.segments].sort((z, ae) => z.start - ae.start)), D = e.computed(() => b.value.confirmations.find((z) => z.personId === R.value)), U = e.computed(() => b.value.segments.filter((z) => dt(n.detail, z.speakerLabel, R.value)).length), E = e.computed(() => nn(n.detail, R.value, 2)), g = e.computed(() => {
      const z = M.value.map((ae, x) => ({ ...ae, origIndex: x }));
      return i.value !== "mine" ? z : z.map((ae) => {
        const x = ae.segmentIds.filter((oe) => I(oe));
        return { ...ae, segmentIds: x, speakers: x.length ? [C(x[0])] : [] };
      }).filter((ae) => ae.segmentIds.length > 0);
    }), N = e.computed(() => i.value === "mine" ? B.value.filter((z) => I(z.id)) : B.value), f = e.computed(() => P.picking && P.speakerFilter && i.value === "all" ? Zr(N.value, (z) => ct(n.detail, z), P.speakerFilter) : N.value), T = e.computed(() => b.value.segments.filter((z) => z.originalText !== void 0 && z.originalText !== z.text).length), q = e.ref(!1), W = e.computed(() => b.value.status === "pending_review" && n.detail.my.isHost && n.detail.projectStatus === "active"), X = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(b.value.status)), w = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], h = e.computed(() => w.includes(b.value.status)), G = e.computed(() => h.value && n.detail.my.isHost && n.detail.projectStatus === "active"), ie = e.computed(() => b.value.files.some((z) => (z.kind === "audio" || z.kind === "video") && !!z.path)), P = e.reactive(ti(() => n.detail, () => ie.value)), O = e.computed(() => {
      if (i.value === "mine")
        return b.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: U.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: U.value });
      const z = (b.value.topics || []).length, ae = n.view === "speeches" ? t.t("按时间顺序 · 共 {n} 段", { n: b.value.segments.length }) : z ? t.t("AI 整理 · {n} 个议题", { n: z }) : t.t("AI 整理");
      return W.value ? `${ae} · ${t.t("悬停段落可修改、退回或改发言人")}` : b.value.status === "pending_confirm" && n.detail.my.isHost ? `${ae} · ${t.t("悬停段落可补全文字或改发言人")}` : b.value.status === "pending_confirm" && D.value ? `${ae} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : X.value ? `${ae} · ${t.t("发言人认错了：悬停段落可改发言人")}` : G.value ? `${ae} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : h.value ? `${ae} · ${t.t("纪要已定稿")}` : ae;
    });
    function H(z) {
      return A.value.get(z)?.speakerLabel || "";
    }
    function C(z) {
      return ct(n.detail, H(z));
    }
    function se(z) {
      return tn(n.detail, H(z));
    }
    const $ = e.computed(() => n.detail.projectStatus === "active");
    function Z(z) {
      return $.value && b.value.status === "pending_confirm" && !!D.value && I(z);
    }
    function K(z) {
      const ae = A.value.get(z)?.disputed;
      return !!ae && ae.by === R.value;
    }
    function me(z) {
      return X.value && !!A.value.get(z)?.disputed;
    }
    function J(z) {
      return pe(z) || Ne(z) || X.value || Z(z) || me(z);
    }
    function I(z) {
      return dt(n.detail, H(z), R.value);
    }
    function S(z) {
      return E.value.get(z) || [];
    }
    function Q(z) {
      return m.value.has(z);
    }
    function de(z) {
      const ae = new Set(m.value);
      ae.has(z) ? ae.delete(z) : ae.add(z), m.value = ae;
    }
    function pe(z) {
      return W.value || G.value ? !0 : b.value.status !== "pending_confirm" || n.detail.projectStatus !== "active" ? !1 : n.detail.my.isHost || I(z);
    }
    function Ne(z) {
      if (!W.value) return !1;
      const ae = lt(b.value, H(z));
      return !!ae && b.value.confirmations.some((x) => x.personId === ae);
    }
    function Be(z) {
      return {
        class: ["mm-seg", {
          own: I(z),
          hoverable: J(z),
          hl: n.anchor === z,
          picking: n.view === "speeches" && P.picking,
          picked: n.view === "speeches" && P.picked.has(z),
          editing: d.value === z || k.value === z || V.value === z,
          ignored: en(b.value, H(z)),
          disputed: !!A.value.get(z)?.disputed
        }],
        "data-seg": z,
        "data-test": `mm-seg-${z}`
      };
    }
    function he(z) {
      return a.value.has(z);
    }
    function Se(z) {
      const ae = new Set(a.value);
      ae.has(z) ? ae.delete(z) : ae.add(z), a.value = ae;
    }
    const fe = e.ref(""), j = e.ref(""), ne = /* @__PURE__ */ new Map();
    let ee = null, ge = 0, L = !1;
    function Y() {
      ge++, ee?.pause(), fe.value = "", j.value = "";
    }
    function te(z) {
      return j.value === z ? "ri-loader-4-line spin" : fe.value === z ? "ri-pause-fill" : "ri-play-fill";
    }
    async function ve(z) {
      if (fe.value === z && ee) {
        Y();
        return;
      }
      Y();
      const ae = ge;
      j.value = z, c.value = "";
      try {
        const x = A.value.get(z), oe = `${b.value.id}:${z}:${x ? `${x.start}:${x.end}` : ""}`;
        let _e = ne.get(oe);
        if (!_e) {
          const Il = await re("meeting.segment.audio", { id: b.value.id, segmentId: z });
          if (L || ae !== ge) return;
          if (_e = Il?.dataUrl || "", !_e) throw new Error(t.t("这段没有可播放的原声"));
          ne.size >= 30 && ne.delete(ne.keys().next().value), ne.set(oe, _e);
        }
        if (L || ae !== ge) return;
        if (ee || (ee = new Audio(), ee.onended = () => {
          fe.value = "";
        }), ee.src = _e, await ee.play(), L || ae !== ge) {
          ee.pause();
          return;
        }
        fe.value = z;
      } catch (x) {
        !L && ae === ge && (c.value = ce.errorMessage(x));
      } finally {
        !L && ae === ge && (j.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      L = !0, Y(), ee = null;
    }), e.watch(
      [() => b.value.id, () => b.value.status, () => R.value || "", () => n.detail.my.isHost, () => D.value?.status || "", () => U.value > 0],
      ([z, ae, x], oe) => {
        i.value = n.view === "speeches" && ln(n.detail, R.value) ? "mine" : "all", !oe || oe[0] !== z || oe[2] !== x ? (m.value = /* @__PURE__ */ new Set(), d.value = "", k.value = "", V.value = "", oe && oe[0] !== z && Y()) : oe[1] !== ae && (d.value = "", k.value = "", V.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => g.value.map((z) => z.id).join("|"), i], () => {
      if (i.value === "mine") {
        a.value = new Set(g.value.map((x) => x.id));
        return;
      }
      const z = g.value[0]?.id, ae = new Set([...a.value].filter((x) => g.value.some((oe) => oe.id === x)));
      !ae.size && z && ae.add(z), a.value = ae;
    }, { immediate: !0 }), e.watch([() => n.anchor, () => n.anchorSeq], async () => {
      const z = n.anchor;
      if (!z || !A.value.has(z)) return;
      i.value === "mine" && !I(z) && (i.value = "all");
      const ae = g.value.find((_e) => _e.segmentIds.includes(z));
      ae && !a.value.has(ae.id) && (a.value = /* @__PURE__ */ new Set([...a.value, ae.id])), await e.nextTick();
      const x = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(z) : z.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${x}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function $e() {
      if (!v.value) {
        v.value = !0, c.value = "";
        try {
          const z = await re("meeting.exportAudio", { id: b.value.id });
          z && u.success(t.t("已导出：{name}", { name: z.name }));
        } catch (z) {
          c.value = ce.errorMessage(z), u.error(ce.errorMessage(z));
        } finally {
          v.value = !1;
        }
      }
    }
    function Fe(z) {
      d.value = "", k.value = "", V.value = z;
    }
    function F(z) {
      V.value = "", z && s("changed");
    }
    function le(z) {
      V.value = "", k.value = "", d.value = z, y.value = A.value.get(z)?.text || "";
    }
    function ue(z) {
      d.value = "", V.value = "", k.value = z, p.value = "";
    }
    async function Ve(z) {
      const ae = y.value.trim();
      if (!(!ae || _.value)) {
        _.value = !0, c.value = "";
        try {
          await re("meeting.segment.edit", { id: b.value.id, segmentId: z, text: ae }), d.value = "", s("changed");
        } catch (x) {
          c.value = ce.errorMessage(x);
        } finally {
          _.value = !1;
        }
      }
    }
    async function De(z) {
      if (_.value) return;
      const ae = K(z);
      let x = "";
      if (!ae) {
        const oe = await o.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (oe === null) return;
        x = oe.trim();
      }
      _.value = !0, c.value = "";
      try {
        await re("meeting.segment.dispute", { id: b.value.id, segmentId: z, ...ae ? { withdraw: !0 } : { note: x } }), u.success(ae ? t.t("已撤回") : t.t("已退回主持人处理")), s("changed");
      } catch (oe) {
        c.value = ce.errorMessage(oe);
      } finally {
        _.value = !1;
      }
    }
    async function He(z) {
      if (_.value) return;
      const ae = lt(b.value, H(z)), x = ae && n.detail.names[ae]?.name || "";
      if (window.confirm(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: x }))) {
        _.value = !0, c.value = "";
        try {
          await re("meeting.segment.dispute.keep", { id: b.value.id, segmentId: z }), s("changed");
        } catch (oe) {
          c.value = ce.errorMessage(oe);
        } finally {
          _.value = !1;
        }
      }
    }
    async function ut(z) {
      const ae = lt(b.value, H(z));
      if (!ae || _.value) return;
      const x = n.detail.names[ae]?.name || "";
      if (window.confirm(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: x }))) {
        _.value = !0, c.value = "";
        try {
          await re("meeting.review.return", { id: b.value.id, personId: ae, note: p.value.trim() }), k.value = "", s("changed");
        } catch (oe) {
          c.value = ce.errorMessage(oe);
        } finally {
          _.value = !1;
        }
      }
    }
    return (z, ae) => (e.openBlock(), e.createElementBlock("section", {
      class: e.normalizeClass(["mm-min", `is-${l.view}`]),
      "data-test": "mm-minutes",
      "data-view": l.view
    }, [
      e.createElementVNode("div", ni, [
        l.view === "speeches" && U.value > 0 ? (e.openBlock(), e.createElementBlock("div", ai, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: i.value === "mine" }),
            "aria-selected": i.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: ae[0] || (ae[0] = (x) => i.value = "mine")
          }, e.toDisplayString(z.$t("我的发言 {n}", { n: U.value })), 11, oi),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: i.value === "all" }),
            "aria-selected": i.value === "all",
            "data-test": "mm-minutes-all",
            onClick: ae[1] || (ae[1] = (x) => i.value = "all")
          }, e.toDisplayString(z.$t("全部发言")), 11, si)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          ri,
          e.toDisplayString(O.value),
          1
          /* TEXT */
        ),
        ae[18] || (ae[18] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createCommentVNode(" 发言确认：对照转写原文 + 按发言导出录音（原「转写原文」页签的功能） "),
        l.view === "speeches" && b.value.segments.length ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            T.value ? (e.openBlock(), e.createElementBlock("label", {
              key: 0,
              class: "mm-min__check",
              title: z.$t("改过的段下面显示转写时的原文")
            }, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": ae[2] || (ae[2] = (x) => q.value = x),
                  type: "checkbox",
                  "data-test": "mm-show-original"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, q.value]
              ]),
              e.createTextVNode(
                e.toDisplayString(z.$t("对照转写原文（{n} 段改过）", { n: T.value })),
                1
                /* TEXT */
              )
            ], 8, ii)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "label",
              {
                class: e.normalizeClass(["mm-min__check", { off: !ie.value }])
              },
              [
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": ae[3] || (ae[3] = (x) => P.withText = x),
                  type: "checkbox",
                  disabled: !ie.value,
                  "data-test": "mm-clip-with-text"
                }, null, 8, ci), [
                  [e.vModelCheckbox, P.withText]
                ]),
                e.createTextVNode(
                  e.toDisplayString(z.$t("同时导出文字")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: e.normalizeClass(["ss-btn sm", { on: P.picking }]),
              disabled: !ie.value,
              title: ie.value ? "" : P.noAudioText,
              "data-test": "mm-clip-select-toggle",
              onClick: ae[4] || (ae[4] = (x) => P.togglePicking())
            }, [
              ae[17] || (ae[17] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-multiple-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(P.picking ? z.$t("退出选择") : z.$t("选择发言导出")),
                1
                /* TEXT */
              )
            ], 10, di),
            ie.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn sm",
              disabled: v.value,
              "data-test": "mm-minutes-export-audio",
              onClick: $e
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
            ], 8, mi)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      l.view === "speeches" && b.value.segments.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          ie.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", ui, [
            ae[19] || (ae[19] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(P.noAudioText),
              1
              /* TEXT */
            )
          ])),
          P.picking ? (e.openBlock(), e.createElementBlock("div", pi, [
            i.value === "all" ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
              key: 0,
              "onUpdate:modelValue": ae[5] || (ae[5] = (x) => P.speakerFilter = x),
              class: "mm-min__sel",
              "aria-label": z.$t("按发言人筛选"),
              "data-test": "mm-clip-speaker"
            }, [
              e.createElementVNode(
                "option",
                ki,
                e.toDisplayString(z.$t("全部发言人（{n} 段）", { n: P.transcript.length })),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(P.speakers, (x) => (e.openBlock(), e.createElementBlock("option", {
                  key: x.name,
                  value: x.name
                }, e.toDisplayString(z.$t("{name}（{n} 段）", { name: x.name, n: x.count })), 9, gi))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, vi)), [
              [e.vModelSelect, P.speakerFilter]
            ]) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              disabled: !f.value.length,
              "data-test": "mm-clip-all",
              onClick: ae[6] || (ae[6] = (x) => P.selectAll(f.value.map((oe) => oe.id)))
            }, e.toDisplayString(P.speakerFilter && i.value === "all" ? z.$t("全选 {name} 的 {n} 段", { name: P.speakerFilter, n: f.value.length }) : z.$t("全选 {n} 段", { n: f.value.length })), 9, yi),
            e.createElementVNode(
              "span",
              fi,
              e.toDisplayString(z.$t("已选 {n} 段 · 共 {t}", { n: P.selectedList.length, t: e.unref(Me)(P.selectedSec) })),
              1
              /* TEXT */
            ),
            P.selectedList.length ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 1,
                type: "button",
                class: "ss-link",
                "data-test": "mm-clip-clear",
                onClick: ae[7] || (ae[7] = (x) => P.clearSelection())
              },
              e.toDisplayString(z.$t("清空选择")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0),
            ae[20] || (ae[20] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !P.selectedList.length || !!P.busy || !ie.value,
              "data-test": "mm-clip-export",
              onClick: ae[8] || (ae[8] = (x) => P.exportSelected())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(P.busy === "many" ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(z.$t("导出所选 {n} 段", { n: P.selectedList.length })),
                1
                /* TEXT */
              )
            ], 8, $i)
          ])) : e.createCommentVNode("v-if", !0),
          P.result ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 2,
              class: e.normalizeClass(["ss-note", P.result.note ? "warn" : "ok"]),
              "data-test": "mm-clip-result"
            },
            [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(P.result.note ? "ri-alert-line" : "ri-checkbox-circle-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(z.$t("已导出 {name}（{n} 段，时长 {t}）", { name: P.result.name, n: P.result.segments, t: e.unref(Me)(P.result.durationSec) })),
                  1
                  /* TEXT */
                ),
                P.result.textName ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(z.$t("，文字：{name}", { name: P.result.textName })),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              P.result.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Ni,
                e.toDisplayString(P.result.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          P.error ? (e.openBlock(), e.createElementBlock("p", Vi, [
            ae[21] || (ae[21] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(P.error),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      b.value.segments.length ? l.view === "topics" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 纪要内容：按议题（全部发言） "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(g.value, (x) => (e.openBlock(), e.createElementBlock("div", {
              key: x.id,
              class: e.normalizeClass(["mm-topic", { open: he(x.id) }]),
              "data-test": `mm-topic-${x.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": he(x.id),
                onClick: (oe) => Se(x.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(he(x.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(x.id === "__rest" ? x.title : z.$t("议题{n} · {title}", { n: e.unref(Yl)(x.origIndex), title: x.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(z.$t("{n} 段", { n: x.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !he(x.id) && x.speakers.length ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(x.speakers.join(e.unref(t.listSeparator)())),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ], 8, hi),
              he(x.id) ? (e.openBlock(), e.createElementBlock("div", _i, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(x.segmentIds, (oe) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: oe },
                    [
                      A.value.get(oe) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 0,
                          ref_for: !0
                        }, Be(oe)),
                        [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(Ee)(C(oe)).color })
                            },
                            e.toDisplayString(e.unref(Ee)(C(oe)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", Bi, [
                            e.createElementVNode("div", Si, [
                              e.createElementVNode(
                                "span",
                                wi,
                                e.toDisplayString(C(oe)),
                                1
                                /* TEXT */
                              ),
                              se(oe) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Di,
                                e.toDisplayString(se(oe)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              ie.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: fe.value === oe }]),
                                title: fe.value === oe ? z.$t("暂停") : z.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${oe}`,
                                onClick: (_e) => ve(oe)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(te(oe))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(Me)(A.value.get(oe).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Ci)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Ti,
                                e.toDisplayString(e.unref(Me)(A.value.get(oe).start)),
                                1
                                /* TEXT */
                              )),
                              I(oe) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Ii,
                                e.toDisplayString(z.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              A.value.get(oe).originalText !== void 0 && A.value.get(oe).originalText !== A.value.get(oe).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: z.$t("原文：{t}", { t: A.value.get(oe).originalText || "" })
                              }, e.toDisplayString(z.$t("已修改")), 9, Mi)) : e.createCommentVNode("v-if", !0),
                              A.value.get(oe).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: z.$t("识别时是 {l}", { l: A.value.get(oe).originalSpeakerLabel })
                              }, e.toDisplayString(z.$t("已改发言人")), 9, Ai)) : e.createCommentVNode("v-if", !0),
                              A.value.get(oe).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: A.value.get(oe).disputed.note || "",
                                "data-test": `mm-seg-disputed-${oe}`
                              }, e.toDisplayString(z.$t("发言人说不是本人")), 9, ji)) : e.createCommentVNode("v-if", !0)
                            ]),
                            V.value === oe && X.value ? (e.openBlock(), e.createBlock(Zt, {
                              key: 0,
                              detail: l.detail,
                              "segment-id": oe,
                              onDone: F
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            d.value === oe && pe(oe) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": ae[9] || (ae[9] = (_e) => y.value = _e),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${oe}`
                                }, null, 8, zi), [
                                  [e.vModelText, y.value]
                                ]),
                                e.createElementVNode("div", Li, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: _.value || !y.value.trim(),
                                    "data-test": `mm-seg-save-${oe}`,
                                    onClick: (_e) => Ve(oe)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(_.value ? "ri-loader-4-line spin" : "ri-check-line")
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
                                  ], 8, Fi),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: ae[10] || (ae[10] = (_e) => d.value = "")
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
                              Pi,
                              e.toDisplayString(A.value.get(oe).text),
                              1
                              /* TEXT */
                            )),
                            k.value === oe && Ne(oe) ? (e.openBlock(), e.createElementBlock("div", Ui, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": ae[11] || (ae[11] = (_e) => p.value = _e),
                                type: "text",
                                placeholder: z.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${oe}`
                              }, null, 8, Oi), [
                                [e.vModelText, p.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: _.value,
                                "data-test": `mm-seg-return-ok-${oe}`,
                                onClick: (_e) => ut(oe)
                              }, e.toDisplayString(z.$t("确认退回")), 9, Ri),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: ae[12] || (ae[12] = (_e) => k.value = "")
                                },
                                e.toDisplayString(z.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          d.value !== oe && k.value !== oe && V.value !== oe && J(oe) ? (e.openBlock(), e.createElementBlock("div", qi, [
                            me(oe) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${oe}`,
                              onClick: (_e) => He(oe)
                            }, [
                              ae[22] || (ae[22] = e.createElementVNode(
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
                            ], 8, Ki)) : e.createCommentVNode("v-if", !0),
                            X.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${oe}`,
                              onClick: (_e) => Fe(oe)
                            }, [
                              ae[23] || (ae[23] = e.createElementVNode(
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
                            ], 8, Hi)) : e.createCommentVNode("v-if", !0),
                            pe(oe) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${oe}`,
                              onClick: (_e) => le(oe)
                            }, [
                              ae[24] || (ae[24] = e.createElementVNode(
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
                            ], 8, Wi)) : e.createCommentVNode("v-if", !0),
                            Z(oe) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${oe}`,
                              onClick: (_e) => De(oe)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(K(oe) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(K(oe) ? z.$t("撤回「不是我」") : z.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, Gi)) : e.createCommentVNode("v-if", !0),
                            Ne(oe) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${oe}`,
                              onClick: (_e) => ue(oe)
                            }, e.toDisplayString(z.$t("退回给发言人")), 9, Yi)) : e.createCommentVNode("v-if", !0)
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
            ], 10, bi))),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : f.value.length ? (e.openBlock(), e.createElementBlock("div", Qi, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(f.value, (x) => (e.openBlock(), e.createElementBlock(
            e.Fragment,
            {
              key: x.id
            },
            [
              i.value === "mine" && S(x.id).length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-ctx",
                "data-test": `mm-ctx-${x.id}`
              }, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-ctx__btn",
                  "aria-expanded": Q(x.id),
                  "data-test": `mm-ctx-toggle-${x.id}`,
                  onClick: (oe) => de(x.id)
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(Q(x.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(Q(x.id) ? z.$t("收起前情（{n} 条上文）", { n: S(x.id).length }) : z.$t("展开前情（{n} 条上文）", { n: S(x.id).length })),
                    1
                    /* TEXT */
                  )
                ], 8, Zi),
                Q(x.id) ? (e.openBlock(), e.createElementBlock("div", {
                  key: 0,
                  class: "mm-ctx__list",
                  "data-test": `mm-ctx-list-${x.id}`
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(S(x.id), (oe) => (e.openBlock(), e.createElementBlock("div", {
                      key: oe.id,
                      class: "mm-ctx__item",
                      "data-test": `mm-ctx-seg-${oe.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av xs",
                          style: e.normalizeStyle({ background: e.unref(Ee)(C(oe.id)).color })
                        },
                        e.toDisplayString(e.unref(Ee)(C(oe.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", tc, [
                        e.createElementVNode("div", lc, [
                          e.createElementVNode(
                            "span",
                            nc,
                            e.toDisplayString(C(oe.id)),
                            1
                            /* TEXT */
                          ),
                          ie.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: fe.value === oe.id }]),
                            title: fe.value === oe.id ? z.$t("暂停") : z.$t("播放这段原声"),
                            "data-test": `mm-ctx-play-${oe.id}`,
                            onClick: (_e) => ve(oe.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(te(oe.id))
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createElementVNode(
                              "time",
                              null,
                              e.toDisplayString(e.unref(Me)(oe.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, ac)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            oc,
                            e.toDisplayString(e.unref(Me)(oe.start)),
                            1
                            /* TEXT */
                          ))
                        ]),
                        e.createElementVNode(
                          "p",
                          sc,
                          e.toDisplayString(oe.text),
                          1
                          /* TEXT */
                        )
                      ])
                    ], 8, ec))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, xi)) : e.createCommentVNode("v-if", !0)
              ], 8, Xi)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "div",
                e.mergeProps({ ref_for: !0 }, Be(x.id)),
                [
                  P.picking ? (e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    type: "checkbox",
                    class: "mm-seg__pick",
                    checked: P.picked.has(x.id),
                    "aria-label": z.$t("选择这段发言"),
                    "data-test": `mm-clip-pick-${x.id}`,
                    onChange: (oe) => P.togglePick(x.id)
                  }, null, 40, rc)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    {
                      class: "mm-av",
                      style: e.normalizeStyle({ background: e.unref(Ee)(C(x.id)).color })
                    },
                    e.toDisplayString(e.unref(Ee)(C(x.id)).text),
                    5
                    /* TEXT, STYLE */
                  ),
                  e.createElementVNode("div", ic, [
                    e.createElementVNode("div", cc, [
                      e.createElementVNode(
                        "span",
                        dc,
                        e.toDisplayString(C(x.id)),
                        1
                        /* TEXT */
                      ),
                      se(x.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        mc,
                        e.toDisplayString(se(x.id)),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      ie.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["mm-play", { on: fe.value === x.id }]),
                        title: fe.value === x.id ? z.$t("暂停") : z.$t("播放这段原声"),
                        "data-test": `mm-seg-play-${x.id}`,
                        onClick: (oe) => ve(x.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(te(x.id))
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Me)(x.start)),
                          1
                          /* TEXT */
                        )
                      ], 10, uc)) : (e.openBlock(), e.createElementBlock(
                        "time",
                        pc,
                        e.toDisplayString(e.unref(Me)(x.start)),
                        1
                        /* TEXT */
                      )),
                      I(x.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        vc,
                        e.toDisplayString(z.$t("本人")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      x.originalText !== void 0 && x.originalText !== x.text ? (e.openBlock(), e.createElementBlock("span", {
                        key: 4,
                        class: "mm-mini",
                        title: z.$t("原文：{t}", { t: x.originalText || "" })
                      }, e.toDisplayString(z.$t("已修改")), 9, kc)) : e.createCommentVNode("v-if", !0),
                      x.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                        key: 5,
                        class: "mm-mini",
                        title: z.$t("识别时是 {l}", { l: x.originalSpeakerLabel })
                      }, e.toDisplayString(z.$t("已改发言人")), 9, gc)) : e.createCommentVNode("v-if", !0),
                      x.disputed ? (e.openBlock(), e.createElementBlock("span", {
                        key: 6,
                        class: "mm-mini warn",
                        title: x.disputed.note || "",
                        "data-test": `mm-seg-disputed-${x.id}`
                      }, e.toDisplayString(z.$t("发言人说不是本人")), 9, yc)) : e.createCommentVNode("v-if", !0),
                      ie.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 7,
                        type: "button",
                        class: "mm-clipone",
                        disabled: !!P.busy,
                        title: z.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(Me)(x.start), b: e.unref(Me)(x.end) }),
                        "data-test": `mm-clip-one-${x.id}`,
                        onClick: (oe) => P.exportOne(x.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(P.busy === x.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(z.$t("导出这段")),
                          1
                          /* TEXT */
                        )
                      ], 8, fc)) : e.createCommentVNode("v-if", !0)
                    ]),
                    V.value === x.id && X.value ? (e.openBlock(), e.createBlock(Zt, {
                      key: 0,
                      detail: l.detail,
                      "segment-id": x.id,
                      onDone: F
                    }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                    d.value === x.id && pe(x.id) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.withDirectives(e.createElementVNode("textarea", {
                          "onUpdate:modelValue": ae[13] || (ae[13] = (oe) => y.value = oe),
                          class: "mm-seg__edit",
                          rows: "3",
                          "data-test": `mm-seg-edit-${x.id}`
                        }, null, 8, $c), [
                          [e.vModelText, y.value]
                        ]),
                        e.createElementVNode("div", Nc, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: _.value || !y.value.trim(),
                            "data-test": `mm-seg-save-${x.id}`,
                            onClick: (oe) => Ve(x.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(_.value ? "ri-loader-4-line spin" : "ri-check-line")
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
                          ], 8, Vc),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: ae[14] || (ae[14] = (oe) => d.value = "")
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
                      Ec,
                      e.toDisplayString(x.text),
                      1
                      /* TEXT */
                    )),
                    q.value && x.originalText !== void 0 && x.originalText !== x.text ? (e.openBlock(), e.createElementBlock("p", {
                      key: 3,
                      class: "mm-seg__orig",
                      "data-test": `mm-seg-orig-${x.id}`
                    }, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(z.$t("转写原文")),
                        1
                        /* TEXT */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(x.originalText || z.$t("（空）")),
                        1
                        /* TEXT */
                      )
                    ], 8, bc)) : e.createCommentVNode("v-if", !0),
                    k.value === x.id && Ne(x.id) ? (e.openBlock(), e.createElementBlock("div", hc, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": ae[15] || (ae[15] = (oe) => p.value = oe),
                        type: "text",
                        placeholder: z.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                        "data-test": `mm-seg-return-note-${x.id}`
                      }, null, 8, _c), [
                        [e.vModelText, p.value]
                      ]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm danger",
                        disabled: _.value,
                        "data-test": `mm-seg-return-ok-${x.id}`,
                        onClick: (oe) => ut(x.id)
                      }, e.toDisplayString(z.$t("确认退回")), 9, Bc),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: ae[16] || (ae[16] = (oe) => k.value = "")
                        },
                        e.toDisplayString(z.$t("取消")),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0)
                  ]),
                  d.value !== x.id && k.value !== x.id && V.value !== x.id && J(x.id) ? (e.openBlock(), e.createElementBlock("div", Sc, [
                    me(x.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-keep-${x.id}`,
                      onClick: (oe) => He(x.id)
                    }, [
                      ae[25] || (ae[25] = e.createElementVNode(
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
                    ], 8, wc)) : e.createCommentVNode("v-if", !0),
                    X.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-move-${x.id}`,
                      onClick: (oe) => Fe(x.id)
                    }, [
                      ae[26] || (ae[26] = e.createElementVNode(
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
                    ], 8, Dc)) : e.createCommentVNode("v-if", !0),
                    pe(x.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-modify-${x.id}`,
                      onClick: (oe) => le(x.id)
                    }, [
                      ae[27] || (ae[27] = e.createElementVNode(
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
                    ], 8, Cc)) : e.createCommentVNode("v-if", !0),
                    Z(x.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 3,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-dispute-${x.id}`,
                      onClick: (oe) => De(x.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(K(x.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(K(x.id) ? z.$t("撤回「不是我」") : z.$t("这段不是我")),
                        1
                        /* TEXT */
                      )
                    ], 8, Tc)) : e.createCommentVNode("v-if", !0),
                    Ne(x.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 4,
                      type: "button",
                      class: "mm-op danger",
                      "data-test": `mm-seg-return-${x.id}`,
                      onClick: (oe) => ue(x.id)
                    }, e.toDisplayString(z.$t("退回给发言人")), 9, Ic)) : e.createCommentVNode("v-if", !0)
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
            Ji,
            e.toDisplayString(z.$t("{name} 没有发言", { name: P.speakerFilter })),
            1
            /* TEXT */
          )
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Ei,
        e.toDisplayString(z.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      c.value ? (e.openBlock(), e.createElementBlock("p", Mc, [
        ae[28] || (ae[28] = e.createElementVNode(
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
    ], 10, li));
  }
}), ll = /* @__PURE__ */ ke(Ac, [["__scopeId", "data-v-2c3dc013"]]), Tt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!Tt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
Tt.default;
const jc = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, zc = {
  key: 0,
  class: "mm-plan__empty"
}, Lc = { class: "mm-plan__head" }, Fc = { class: "ss-muted" }, Pc = {
  key: 0,
  class: "ss-chip ok"
}, Uc = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, Oc = ["disabled"], Rc = {
  key: 1,
  class: "ss-note"
}, qc = {
  key: 2,
  class: "ss-note"
}, Kc = { class: "mm-plan__summary" }, Hc = { class: "mm-plan__sumhead" }, Wc = ["innerHTML"], Gc = {
  key: 2,
  class: "ss-muted"
}, Yc = { class: "mm-plan__sumhead" }, Jc = { class: "ss-muted" }, Qc = { class: "ss-table-wrap" }, Xc = {
  key: 0,
  class: "c-del"
}, Zc = { key: 0 }, xc = ["data-test"], ed = { class: "num" }, td = ["onUpdate:modelValue"], ld = { value: "" }, nd = ["value"], ad = { key: 1 }, od = { class: "wrap" }, sd = ["onUpdate:modelValue", "placeholder"], rd = { key: 1 }, id = {
  key: 2,
  class: "mm-plan__from"
}, cd = { class: "wrap" }, dd = ["onUpdate:modelValue", "placeholder"], md = { key: 1 }, ud = ["onUpdate:modelValue", "data-test"], pd = { key: 1 }, vd = {
  key: 2,
  class: "mm-plan__warn"
}, kd = { class: "mm-plan__to" }, gd = {
  key: 0,
  class: "mm-plan__warn"
}, yd = { key: 0 }, fd = ["title"], $d = { key: 2 }, Nd = { key: 0 }, Vd = ["title", "onClick"], Ed = { key: 0 }, bd = ["colspan"], hd = {
  key: 3,
  class: "mm-plan__problems"
}, _d = {
  key: 4,
  class: "ss-actions"
}, Bd = ["disabled"], Sd = ["disabled"], wd = ["disabled"], Dd = {
  key: 2,
  class: "ss-note danger"
}, Cd = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = be.useNotificationStore(), o = e.ref({ depts: [], people: [] }), i = e.ref([]), a = e.ref(""), m = e.ref(!1), d = e.ref(!1), y = e.ref(!1), k = e.ref([]), p = e.ref(""), V = e.ref(""), _ = Vt(Date.now()), v = e.computed(() => n.detail.meeting), c = e.computed(() => v.value.plan), b = e.computed(() => v.value.status === "plan_confirm" && n.detail.my.isPlanOwner), R = e.computed(() => n.detail.my.isHost && (v.value.status === "pending_owner" || v.value.status === "plan_confirm"));
    function A(P) {
      return n.detail.names[P]?.name || o.value.people.find((O) => O.id === P)?.name || P;
    }
    function M(P) {
      return o.value.depts.find((O) => O.id === P)?.name || P || "-";
    }
    function B(P) {
      const O = o.value.depts.find((C) => C.id === P)?.leaderIds?.[0], H = O ? o.value.people.find((C) => C.id === O) : void 0;
      return H && !H.left ? H.name : "";
    }
    function D(P) {
      return P ? o.value.people.filter((O) => O.deptId === P && !O.left).map((O) => O.id) : [];
    }
    function U(P) {
      return P.assigneeId ? A(P.assigneeId) : B(P.deptId);
    }
    function E(P, O) {
      O ? P.assigneeId = O : delete P.assigneeId, m.value = !0;
    }
    function g(P) {
      return P ? v.value.decisions.findIndex((O) => O.id === P) + 1 : 0;
    }
    function N() {
      i.value = (c.value?.items || []).map((P) => ({ ...P })), a.value = c.value?.summary || "", m.value = !1, d.value = !1, y.value = !1;
    }
    e.watch(c, () => {
      m.value || N();
    }, { immediate: !0, deep: !0 });
    const f = e.computed(() => {
      const P = c.value;
      return P ? P.ownerIds?.length ? P.ownerIds : P.ownerId ? [P.ownerId] : [] : [];
    }), T = e.computed(() => f.value.map((P) => A(P)).filter(Boolean).join(t.t("、"))), q = e.computed(() => k.value.length === f.value.length && k.value.every((P) => f.value.includes(P)));
    e.watch(() => f.value.join(","), () => {
      k.value = [...f.value];
    }, { immediate: !0 });
    const W = e.computed(() => {
      const P = [];
      return i.value.length || P.push(t.t("至少保留一项任务")), i.value.forEach((O, H) => {
        const C = H + 1;
        O.deptId || P.push(t.t("第 {n} 项没有选责任部门", { n: C })), O.title.trim() || P.push(t.t("第 {n} 项没有填执行事项", { n: C })), /^\d{4}-\d{2}-\d{2}$/.test(O.due || "") || P.push(t.t("第 {n} 项没有设完成时间", { n: C })), O.deptId && !O.assigneeId && o.value.depts.length && !B(O.deptId) && P.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: C }));
      }), P;
    });
    function X() {
      i.value.push({ id: `new-${Date.now().toString(36)}-${i.value.length}`, deptId: "", title: "", standard: "", due: "" }), m.value = !0;
    }
    function w(P) {
      i.value.splice(P, 1), m.value = !0;
    }
    async function h() {
      if (!(!k.value.length || p.value)) {
        p.value = "owner", V.value = "";
        try {
          const P = [...k.value];
          await re("meeting.plan.owner", { id: v.value.id, ownerIds: P }), u.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: P.map((O) => A(O)).join(t.t("、")) })), s("changed");
        } catch (P) {
          V.value = ce.errorMessage(P);
        } finally {
          p.value = "";
        }
      }
    }
    async function G(P = !1) {
      if (y.value = !0, W.value.length)
        return V.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      p.value = "save", V.value = "";
      try {
        return await re("meeting.plan.save", { id: v.value.id, items: i.value.map((O) => ({ ...O, title: O.title.trim(), standard: O.standard.trim() })), summary: a.value }), m.value = !1, d.value = !1, P || u.success(t.t("方案已保存")), s("changed"), !0;
      } catch (O) {
        return V.value = ce.errorMessage(O), !1;
      } finally {
        p.value = "";
      }
    }
    async function ie() {
      if (y.value = !0, W.value.length) {
        V.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (window.confirm(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: i.value.length })) && !(m.value && !await G(!0))) {
        p.value = "confirm", V.value = "";
        try {
          await re("meeting.plan.confirm", { id: v.value.id }), u.success(t.t("方案已确认，任务已下发")), s("changed");
        } catch (P) {
          V.value = ce.errorMessage(P);
        } finally {
          p.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        o.value = await Ye();
      } catch (P) {
        V.value = ce.errorMessage(P);
      }
    }), (P, O) => (e.openBlock(), e.createElementBlock("section", jc, [
      c.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", Lc, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(P.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Fc,
              e.toDisplayString(P.$t("生成于 {t}", { t: e.unref(Pe)(c.value.generatedAt) })),
              1
              /* TEXT */
            ),
            O[9] || (O[9] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["ss-chip", f.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(f.value.length ? P.$t("任务负责人：{name}", { name: T.value }) : P.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            c.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              Pc,
              e.toDisplayString(P.$t("{t} 已确认", { t: e.unref(Pe)(c.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          R.value ? (e.openBlock(), e.createElementBlock("div", Uc, [
            O[10] || (O[10] = e.createElementVNode(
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
              e.toDisplayString(v.value.status === "pending_owner" ? P.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : P.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(mt, {
              values: k.value,
              "onUpdate:values": O[0] || (O[0] = (H) => k.value = H),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: o.value,
              "aria-label": P.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !k.value.length || q.value || !!p.value,
              "data-test": "mm-plan-owner-save",
              onClick: h
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(p.value === "owner" ? "ri-loader-4-line spin" : "ri-check-line")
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
            ], 8, Oc)
          ])) : v.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", Rc, [
            O[11] || (O[11] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(P.$t("等待主持人 {name} 指定任务负责人", { name: A(v.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : v.value.status === "plan_confirm" && !l.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", qc, [
            O[12] || (O[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(P.$t("等待任务负责人 {name} 确认方案", { name: T.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 方案概述 "),
          e.createElementVNode("div", Kc, [
            e.createElementVNode("div", Hc, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(P.$t("方案概述")),
                1
                /* TEXT */
              ),
              b.value && !d.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: O[1] || (O[1] = (H) => d.value = !0)
                },
                e.toDisplayString(P.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            d.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": O[2] || (O[2] = (H) => a.value = H),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: O[3] || (O[3] = (H) => m.value = !0)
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
                  innerHTML: e.unref(Tt.renderMarkdown)(a.value)
                }, null, 8, Wc)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              Gc,
              e.toDisplayString(P.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", Yc, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(P.$t("任务清单 · {n} 项", { n: i.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Jc,
              e.toDisplayString(P.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Qc, [
            e.createElementVNode(
              "table",
              {
                class: e.normalizeClass(["ss-table mm-plan__table", { edit: b.value }])
              },
              [
                e.createElementVNode("colgroup", null, [
                  O[13] || (O[13] = e.createElementVNode(
                    "col",
                    { class: "c-no" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  O[14] || (O[14] = e.createElementVNode(
                    "col",
                    { class: "c-dept" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  O[15] || (O[15] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  O[16] || (O[16] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  O[17] || (O[17] = e.createElementVNode(
                    "col",
                    { class: "c-due" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  O[18] || (O[18] = e.createElementVNode(
                    "col",
                    { class: "c-to" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  b.value ? (e.openBlock(), e.createElementBlock("col", Xc)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    O[19] || (O[19] = e.createElementVNode(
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
                    b.value ? (e.openBlock(), e.createElementBlock("th", Zc)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value, (H, C) => (e.openBlock(), e.createElementBlock("tr", {
                      key: H.id,
                      "data-test": `mm-plan-item-${C}`
                    }, [
                      e.createElementVNode(
                        "td",
                        ed,
                        e.toDisplayString(C + 1),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        b.value ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
                          key: 0,
                          "onUpdate:modelValue": (se) => H.deptId = se,
                          onChange: O[4] || (O[4] = (se) => m.value = !0)
                        }, [
                          e.createElementVNode(
                            "option",
                            ld,
                            e.toDisplayString(P.$t("选择部门")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(o.value.depts, (se) => (e.openBlock(), e.createElementBlock("option", {
                              key: se.id,
                              value: se.id
                            }, e.toDisplayString(se.name), 9, nd))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 40, td)), [
                          [e.vModelSelect, H.deptId]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          ad,
                          e.toDisplayString(M(H.deptId)),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", od, [
                        b.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (se) => H.title = se,
                          type: "text",
                          class: "wide",
                          placeholder: P.$t("执行事项"),
                          onInput: O[5] || (O[5] = (se) => m.value = !0)
                        }, null, 40, sd)), [
                          [e.vModelText, H.title]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          rd,
                          e.toDisplayString(H.title),
                          1
                          /* TEXT */
                        )),
                        g(H.decisionId) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          id,
                          e.toDisplayString(P.$t("来自决议 {n}", { n: g(H.decisionId) })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", cd, [
                        b.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (se) => H.standard = se,
                          type: "text",
                          class: "wide",
                          placeholder: P.$t("交付标准"),
                          onInput: O[6] || (O[6] = (se) => m.value = !0)
                        }, null, 40, dd)), [
                          [e.vModelText, H.standard]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          md,
                          e.toDisplayString(H.standard || "-"),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", null, [
                        b.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (se) => H.due = se,
                          type: "date",
                          "data-test": `mm-plan-due-${C}`,
                          onChange: O[7] || (O[7] = (se) => m.value = !0)
                        }, null, 40, ud)), [
                          [e.vModelText, H.due]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          pd,
                          e.toDisplayString(H.due || "-"),
                          1
                          /* TEXT */
                        )),
                        H.due && H.due < e.unref(_) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          vd,
                          e.toDisplayString(P.$t("早于今天")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", kd, [
                        b.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createCommentVNode(" 不选 = 部门第一负责人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                            e.createVNode(mt, {
                              "model-value": H.assigneeId || "",
                              people: o.value,
                              pinned: D(H.deptId),
                              "pinned-label": P.$t("本部门"),
                              placeholder: B(H.deptId) ? P.$t("默认：{name}", { name: B(H.deptId) }) : P.$t("选择下发给谁"),
                              "aria-label": P.$t("下发给"),
                              clearable: "",
                              "data-test": `mm-plan-to-${C}`,
                              "onUpdate:modelValue": (se) => E(H, se)
                            }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                            H.deptId && !H.assigneeId && !B(H.deptId) && o.value.depts.length ? (e.openBlock(), e.createElementBlock(
                              "small",
                              gd,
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
                            U(H) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              yd,
                              e.toDisplayString(U(H)),
                              1
                              /* TEXT */
                            )) : H.deptId ? (e.openBlock(), e.createElementBlock("span", {
                              key: 1,
                              class: "mm-plan__warn",
                              title: P.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                            }, e.toDisplayString(P.$t("部门没有负责人")), 9, fd)) : (e.openBlock(), e.createElementBlock("span", $d, "-"))
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]),
                      b.value ? (e.openBlock(), e.createElementBlock("td", Nd, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link mm-plan__del",
                          title: P.$t("删除这项任务"),
                          onClick: (se) => w(C)
                        }, [...O[20] || (O[20] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, Vd)
                      ])) : e.createCommentVNode("v-if", !0)
                    ], 8, xc))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  i.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Ed, [
                    e.createElementVNode("td", {
                      colspan: b.value ? 7 : 6,
                      class: "mm-plan__none"
                    }, e.toDisplayString(P.$t("AI 没有从决议里拆出任务")), 9, bd)
                  ]))
                ])
              ],
              2
              /* CLASS */
            )
          ]),
          b.value && W.value.length && y.value ? (e.openBlock(), e.createElementBlock("ul", hd, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(W.value, (H) => (e.openBlock(), e.createElementBlock(
                "li",
                { key: H },
                e.toDisplayString(H),
                1
                /* TEXT */
              ))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : e.createCommentVNode("v-if", !0),
          b.value ? (e.openBlock(), e.createElementBlock("div", _d, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: X
            }, [
              O[21] || (O[21] = e.createElementVNode(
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
            O[22] || (O[22] = e.createElementVNode(
              "span",
              { class: "grow" },
              null,
              -1
              /* CACHED */
            )),
            m.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm",
              disabled: !!p.value,
              "data-test": "mm-plan-save",
              onClick: O[8] || (O[8] = (H) => G())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(p.value === "save" ? "ri-loader-4-line spin" : "ri-save-3-line")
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
            ], 8, Bd)) : e.createCommentVNode("v-if", !0),
            m.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!p.value,
              onClick: N
            }, e.toDisplayString(P.$t("放弃修改")), 9, Sd)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!p.value,
              "data-test": "mm-plan-confirm",
              onClick: ie
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(p.value === "confirm" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
            ], 8, wd)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        zc,
        e.toDisplayString(P.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      V.value ? (e.openBlock(), e.createElementBlock("p", Dd, [
        O[23] || (O[23] = e.createElementVNode(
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
}), Td = /* @__PURE__ */ ke(Cd, [["__scopeId", "data-v-63ed3326"]]), Id = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, Md = {
  key: 0,
  class: "ss-note danger"
}, Ad = {
  key: 1,
  class: "ss-note"
}, jd = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, zd = { class: "mm-dt__titlerow" }, Ld = { class: "mm-steps" }, Fd = ["data-test"], Pd = {
  key: 0,
  class: "mm-dt__procline"
}, Ud = { class: "mm-dt__procbar" }, Od = { class: "mm-dt__inforow" }, Rd = { class: "mm-dt__info" }, qd = { key: 0 }, Kd = {
  class: "mm-dt__people",
  "data-test": "mm-meeting-attendees"
}, Hd = { class: "mm-dt__plabel" }, Wd = { key: 0 }, Gd = ["aria-label"], Yd = ["title"], Jd = ["title"], Qd = {
  key: 0,
  class: "ss-note warn"
}, Xd = { class: "mm-banner__icon" }, Zd = { class: "mm-banner__text" }, xd = { key: 0 }, em = {
  key: 0,
  class: "mm-banner__ops"
}, tm = ["disabled", "data-test", "onClick"], lm = {
  key: 0,
  class: "ri-loader-4-line spin"
}, nm = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, am = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, om = {
  key: 5,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, sm = {
  key: 6,
  class: "ss-note danger"
}, rm = {
  class: "mm-dt__tabs",
  role: "tablist"
}, im = ["aria-selected", "data-test", "onClick"], cm = {
  key: 0,
  class: "mm-dt__extra"
}, dm = { class: "mm-dt__grid" }, mm = { class: "mm-dt__main" }, um = { class: "mm-dt__sub" }, pm = {
  key: 0,
  class: "ss-muted"
}, vm = {
  key: 0,
  class: "mm-dt__empty"
}, km = {
  key: 1,
  class: "ss-table-wrap"
}, gm = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, ym = { class: "num" }, fm = ["data-test"], $m = { class: "mm-person" }, Nm = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, Vm = { class: "num" }, Em = ["title"], bm = {
  key: 1,
  class: "ss-chip ok"
}, hm = ["title"], _m = {
  key: 3,
  class: "ss-chip warn"
}, Bm = {
  key: 4,
  class: "mm-dt__note"
}, Sm = {
  key: 5,
  class: "mm-dt__note"
}, wm = {
  key: 6,
  class: "mm-dt__proxy"
}, Dm = ["disabled", "data-test", "onClick"], Cm = ["disabled", "data-test", "onClick"], Tm = {
  key: 2,
  class: "ss-muted"
}, Im = { class: "mm-dt__sub mm-dt__sub--gap" }, Mm = {
  key: 3,
  class: "mm-dt__empty"
}, Am = { class: "mm-dt__sub" }, jm = ["disabled"], zm = ["disabled"], Lm = ["disabled", "title"], Fm = {
  key: 0,
  class: "mm-dt__empty"
}, Pm = {
  key: 1,
  class: "ss-table-wrap"
}, Um = { class: "ss-table" }, Om = { class: "num" }, Rm = { class: "num" }, qm = ["disabled", "data-test", "onClick"], Km = {
  key: 1,
  class: "ss-muted"
}, Hm = { class: "mm-dt__sub" }, Wm = {
  key: 0,
  class: "ss-muted"
}, Gm = ["disabled"], Ym = {
  key: 2,
  class: "ss-note danger"
}, Jm = {
  key: 3,
  class: "mm-dt__empty"
}, Qm = {
  key: 4,
  class: "mm-log"
}, Xm = {
  key: 0,
  class: "mm-dt__empty"
}, Zm = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, xm = ["onClick"], eu = { class: "mm-tasks__main" }, tu = { class: "mm-tasks__bar" }, lu = { class: "mm-tasks__pct" }, nu = {
  key: 0,
  class: "ss-chip bad"
}, nl = 12, au = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role"],
  setup(l, { expose: r, emit: n }) {
    const s = l, u = n, o = be.useNotificationStore(), i = Le.useDialog(), a = e.ref(null), m = e.ref(""), d = e.ref(""), y = e.ref("minutes"), k = e.ref(""), p = e.ref(0), V = e.ref(null), _ = e.ref(Date.now()), v = e.ref(0), c = e.computed(() => a.value?.meeting), b = e.computed(() => ye.value?.me?.person?.id), R = e.computed(() => ye.value?.settings?.confirmTimeoutHours ?? 24), A = e.computed(() => zl(c.value.status)), M = e.computed(() => Et[c.value.status] || "muted"), B = e.computed(() => {
      const j = c.value.status;
      return j === "pending_confirm" && a.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: a.value.confirm.done, b: a.value.confirm.total }) : Dt[j];
    }), D = e.computed(() => V.value?.stage || c.value.process?.stage || "extract"), U = e.computed(() => Math.max(0, Math.min(100, Math.round(V.value?.progress ?? c.value.process?.progress ?? 0)))), E = e.computed(() => c.value.confirmations.find((j) => j.personId === b.value)), g = e.computed(() => c.value.files.some((j) => (j.kind === "audio" || j.kind === "video") && !!j.path)), N = e.computed(() => !!a.value?.my.isHost && a.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(c.value.status) && g.value), f = (j) => j && a.value?.names[j]?.name || "", T = e.computed(() => {
      const j = [...new Set(c.value.files.map((ne) => ne.kind))].map((ne) => Ht[ne]).join(" / ");
      return j ? `${Mt[c.value.source]} ${j}` : Mt[c.value.source];
    }), q = e.computed(() => {
      const j = c.value.attendeeIds;
      return [...j.filter((ne) => ne === c.value.hostId), ...j.filter((ne) => ne !== c.value.hostId)];
    }), W = e.computed(() => q.value.length > nl ? q.value.slice(0, nl - 1) : q.value), X = e.computed(() => q.value.slice(W.value.length)), w = e.computed(() => {
      const j = a.value?.confirm;
      return j?.total ? j.done >= j.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: j.done, b: j.total }) : "";
    });
    function h(j) {
      return !!a.value?.my.isHost && a.value.projectStatus === "active" && c.value.status === "pending_confirm" && j.status === "pending" && !!a.value.names[j.personId]?.left;
    }
    const G = e.computed(() => {
      const j = a.value;
      if (!j?.my.isHost || j.projectStatus !== "active" || j.meeting.status !== "pending_confirm") return "";
      const ne = j.meeting.confirmations.filter((ee) => ee.status === "pending" && j.names[ee.personId]?.left).map((ee) => f(ee.personId));
      return ne.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: ne.join(t.t("、")) }) : "";
    }), ie = e.computed(() => {
      const j = a.value, ne = j?.disputes || 0;
      return !ne || !j ? "" : j.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: ne }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: ne });
    }), P = e.computed(() => {
      const j = a.value?.meeting.process;
      return !j?.restoredAt || a.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: j.error || t.t("未知原因") });
    });
    function O(j) {
      return c.value.segments.filter((ne) => lt(c.value, ne.speakerLabel) === j).length;
    }
    function H(j) {
      return j.objection ? "warn" : j.status === "done" ? "ok" : j.status === "cancelled" ? "muted" : j.status === "to_accept" ? "brand" : "muted";
    }
    const C = e.computed(() => {
      if (!a.value) return [];
      const j = a.value.confirm, ne = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: j?.total ? `${j.done}/${j.total}` : "" },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (c.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(c.value.status)) && ne.push({ key: "plan", title: t.t("执行方案") }), (c.value.status === "dispatched" || a.value?.tasks.length) && ne.push({ key: "tasks", title: t.t("关联任务"), extra: a.value?.tasks.length ? String(a.value.tasks.length) : "" }), ne;
    });
    e.watch(C, (j) => {
      j.length && !j.some((ne) => ne.key === y.value) && (y.value = "minutes");
    });
    const se = e.ref(!1), $ = e.computed(() => !!a.value && a.value.my.isHost && a.value.projectStatus === "active" && (a.value.meeting.status === "pending_confirm" || a.value.meeting.status === "pending_review"));
    e.watch(() => a.value?.meeting.status, (j, ne) => {
      !se.value || !ne || j === ne || (ne === "pending_assign" || !(j === "pending_confirm" || j === "pending_review")) && (se.value = !1);
    }), e.watch(() => s.meetingId, () => {
      se.value = !1;
    });
    const Z = e.computed(() => {
      const j = K.value;
      return !j || !$.value ? j : { ...j, actions: [...j.actions, { key: "openSpeakers", label: t.t("更正发言人"), kind: "plain" }] };
    }), K = e.computed(() => {
      const j = a.value;
      if (!j) return null;
      const ne = j.meeting, ee = j.my, ge = f(ne.hostId), L = j.projectStatus !== "active", Y = (ve, $e, Fe = "primary") => L ? [] : [{ key: ve, label: $e, kind: Fe }], te = (ve, $e) => ({ tone: "muted", icon: "ri-time-line", title: ve, desc: $e, actions: [] });
      switch (ne.status) {
        case "pending_upload":
          return ee.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: Y("pick", t.t("选择文件")) } : te(t.t("等待主持人 {name} 上传会议文件", { name: ge }));
        case "processing": {
          const ve = j.queue?.ahead || 0, $e = ee.isHost && j.can?.cancel ? Y("cancel", t.t("取消处理"), "plain") : [];
          return ne.process?.queued || ve > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, ve) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: $e } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: tt[D.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: $e };
        }
        case "failed":
          return ee.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: ne.process?.error || "", actions: Y("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: ge }), desc: ne.process?.error || "", actions: [] };
        case "pending_assign": {
          const ve = ne.speakers.filter(($e) => !$e.personId && !$e.kind).length;
          return ee.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ve }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: Y("openSpeakers", t.t("指认发言人")) } : te(t.t("等待主持人 {name} 指认发言人", { name: ge }));
        }
        case "pending_confirm": {
          const ve = j.confirm;
          if (E.value?.status === "pending") {
            const $e = ne.segments.filter((F) => ee.myLabels.includes(F.speakerLabel) || lt(ne, F.speakerLabel) === b.value).length, Fe = E.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: E.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: Fe ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: $e }), desc: Fe || t.t("在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」"), actions: Y("confirm", t.t("确认我的发言")) };
          }
          return E.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ve.done, b: ve.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ve.done, b: ve.total }), desc: ee.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: y.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return ee.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: j.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: Y("approve", t.t("审核通过")) } : te(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: ge }));
        case "finalized":
          return ee.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: ne.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: ne.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: L ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : te(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: ge }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: ne.finalizedAt ? t.t("纪要于 {t} 定稿", { t: Pe(ne.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return ee.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: y.value === "plan" ? [] : Y("goPlan", t.t("去指定")) } : te(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: ge }));
        case "plan_confirm":
          return ee.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: y.value === "plan" ? [] : Y("goPlan", t.t("去确认方案")) } : te(t.t("等待任务负责人 {name} 确认方案", { name: (ne.plan?.ownerIds?.length ? ne.plan.ownerIds : ne.plan?.ownerId ? [ne.plan.ownerId] : []).map((ve) => f(ve)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: j.tasks.length || ne.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: y.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function me() {
      const j = s.meetingId;
      try {
        const ne = await re("meeting.get", { id: j });
        if (j !== s.meetingId) return;
        a.value = ne, m.value = "", ne?.meeting?.status !== "processing" && (V.value = null);
      } catch (ne) {
        m.value = ce.errorMessage(ne);
      }
    }
    function J() {
      me(), u("changed");
    }
    let I = null;
    function S() {
      I && clearTimeout(I), I = setTimeout(() => {
        I = null, me();
      }, 300);
    }
    async function Q(j) {
      if (!(!a.value || d.value)) {
        d.value = "exportAudio", m.value = "";
        try {
          const ne = await re("meeting.exportAudio", { id: a.value.meeting.id, ...j ? { fileId: j } : {} });
          ne && o.success(t.t("已导出：{name}", { name: ne.name }));
        } catch (ne) {
          m.value = ce.errorMessage(ne), o.error(ce.errorMessage(ne));
        } finally {
          d.value = "";
        }
      }
    }
    async function de(j) {
      if (j === "goPlan") {
        y.value = "plan";
        return;
      }
      if (j === "goTasks") {
        y.value = "tasks";
        return;
      }
      if (j === "openSpeakers") {
        se.value = !0;
        return;
      }
      if (j === "goConfirm") {
        he("confirm");
        return;
      }
      if (!a.value || d.value) return;
      const ne = a.value.meeting.id, ee = a.value.my.confirmRev;
      if (!(j === "approve" && !window.confirm(a.value.meeting.minutesStale ? t.t("发言人改过后还没有重新整理纪要，决议和摘要里可能还写着原来的人。仍然审核通过？通过后纪要锁定、不能再改，并通知全部参会人。") : t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) && !(j === "none" && !window.confirm(t.t("确定无需生成任务？会议将直接结束。"))) && !(j === "reprocess" && !window.confirm(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(j === "cancel" && !window.confirm(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        d.value = j, m.value = "";
        try {
          j === "pick" ? await re("meeting.pickFiles", { id: ne }) && o.success(t.t("文件已上传，开始处理")) : j === "retry" ? await re("meeting.retry", { id: ne }) : j === "reprocess" ? (await re("meeting.reprocess", { id: ne }), o.success(t.t("已开始重新转写"))) : j === "cancel" ? (await re("meeting.process.cancel", { id: ne }), o.success(t.t("已取消处理"))) : j === "confirm" ? (await re("meeting.confirm", { id: ne, ...typeof ee == "number" ? { rev: ee } : {} }), o.success(t.t("已确认你的发言"))) : j === "approve" ? (await re("meeting.review.approve", { id: ne }), o.success(t.t("纪要已定稿，已通知参会人"))) : j === "generate" ? (await re("meeting.decide", { id: ne, decision: "generate" }), o.success(t.t("执行方案已生成，下一步指定任务负责人")), y.value = "plan") : j === "none" && await re("meeting.decide", { id: ne, decision: "none" }), await me(), u("changed");
        } catch (ge) {
          if (m.value = ce.errorMessage(ge), o.error(ce.errorMessage(ge)), j === "confirm") {
            const L = ce.errorMessage(ge);
            me().then(() => {
              m.value = L;
            });
          }
        } finally {
          d.value = "";
        }
      }
    }
    async function pe(j, ne) {
      if (!a.value || d.value) return;
      const ee = f(j), ge = await i.prompt({
        title: ne === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: ne === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: ee }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: ee }),
        confirmLabel: ne === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (ge !== null) {
        d.value = "proxy", m.value = "";
        try {
          await re("meeting.confirm.proxy", { id: a.value.meeting.id, personId: j, mode: ne, note: ge.trim() }), o.success(ne === "skip" ? t.t("已跳过 {name}", { name: ee }) : t.t("已代 {name} 确认", { name: ee })), await me(), u("changed");
        } catch (L) {
          m.value = ce.errorMessage(L);
        } finally {
          d.value = "";
        }
      }
    }
    let Ne = !1, Be = !1;
    e.watch(() => s.focus?.seq, () => {
      const j = s.focus;
      if (!j) return;
      const ne = ["minutes", "confirm", "files", "plan", "tasks"], ee = (L) => L === "transcript" ? "confirm" : L && ne.includes(L) ? L : null, ge = ee(j.tab) ?? ee(j.anchor);
      ge && (y.value = ge, Ne = !0), j.anchor && !ee(j.anchor) && (y.value = "confirm", Ne = !0, k.value = j.anchor, p.value = j.seq);
    }, { immediate: !0 }), e.watch(a, (j) => {
      !j || Be || (Be = !0, !Ne && (y.value = j.meeting.status === "pending_confirm" && E.value?.status === "pending" ? "confirm" : "minutes"));
    }), e.watch(() => s.meetingId, () => {
      Be = !1, Ne = !1;
    });
    function he(j) {
      y.value = j, Ne = !0;
    }
    e.watch(() => xl(a.value, b.value), (j) => {
      j && u("role", j);
    }, { immediate: !0 });
    let Se = null;
    e.watch(() => a.value?.meeting.status === "processing", (j) => {
      j && !Se && (Se = setInterval(() => {
        _.value = Date.now();
      }, 1e3)), !j && Se && (clearInterval(Se), Se = null);
    }, { immediate: !0 });
    let fe = null;
    return e.onMounted(() => {
      me(), fe = qe((j) => {
        if (j?.type === "changed") {
          (j.scope === "all" || j.scope === "meeting" && (!j.id || j.id === s.meetingId)) && S();
          return;
        }
        j?.type !== "process" || j.meetingId !== s.meetingId || (V.value = { stage: j.stage, progress: j.progress, text: j.text, at: Date.now() }, _.value = Date.now(), (j.stage === "done" || a.value && a.value.meeting.status !== "processing") && me());
      });
    }), e.onBeforeUnmount(() => {
      fe?.(), I && clearTimeout(I), Se && clearInterval(Se);
    }), r({ refresh: me }), (j, ne) => (e.openBlock(), e.createElementBlock("section", Id, [
      m.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Md, [
        ne[8] || (ne[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(m.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: me
          },
          e.toDisplayString(j.$t("重试")),
          1
          /* TEXT */
        )
      ])) : a.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Ad, [
        ne[9] || (ne[9] = e.createElementVNode(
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
          e.createElementVNode("div", jd, [
            e.createElementVNode("div", zd, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(c.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", M.value]),
                  "data-test": "mm-meeting-status"
                },
                e.toDisplayString(B.value),
                3
                /* TEXT, CLASS */
              ),
              ne[11] || (ne[11] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", Ld, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(il), (ee, ge) => (e.openBlock(), e.createElementBlock("li", {
                    key: ee.key,
                    class: e.normalizeClass({ done: ge < A.value || c.value.status === "dispatched" && ge === A.value, cur: ge === A.value && c.value.status !== "dispatched", bad: ge === A.value && c.value.status === "failed" }),
                    "data-test": `mm-step-${ee.key}`
                  }, [
                    ne[10] || (ne[10] = e.createElementVNode(
                      "i",
                      { class: "mm-steps__dot" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(ee.label),
                      1
                      /* TEXT */
                    )
                  ], 10, Fd))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            c.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", Pd, [
              e.createElementVNode("span", Ud, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ width: `${U.value}%` })
                  },
                  null,
                  4
                  /* STYLE */
                )
              ]),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(j.$t("处理中 · {stage} {p}%", { stage: e.unref(tt)[D.value], p: U.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("div", Od, [
            e.createElementVNode("p", Rd, [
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
                e.toDisplayString(e.unref(Pe)(c.value.time)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(j.$t("主持人 {name}", { name: f(c.value.hostId) })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(T.value),
                1
                /* TEXT */
              ),
              c.value.durationSec ? (e.openBlock(), e.createElementBlock(
                "span",
                qd,
                e.toDisplayString(e.unref(Kl)(c.value.durationSec)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 参会人（2026-12-02 从右栏挪到基本信息这一行）：主持人排第一、带圈；多了收成「+N」 "),
            e.createElementVNode("div", Kd, [
              e.createElementVNode("span", Hd, [
                e.createTextVNode(
                  e.toDisplayString(j.$t("参会人 {n}", { n: c.value.attendeeIds.length })),
                  1
                  /* TEXT */
                ),
                w.value ? (e.openBlock(), e.createElementBlock(
                  "small",
                  Wd,
                  " · " + e.toDisplayString(w.value),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", {
                class: "mm-avatars",
                role: "list",
                "aria-label": j.$t("参会人")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(W.value, (ee) => (e.openBlock(), e.createElementBlock("span", {
                    key: ee,
                    role: "listitem",
                    class: e.normalizeClass(["mm-av sm", { host: ee === c.value.hostId }]),
                    style: e.normalizeStyle({ background: e.unref(Ee)(f(ee)).color }),
                    title: ee === c.value.hostId ? j.$t("{name}（主持人）", { name: f(ee) }) : f(ee)
                  }, e.toDisplayString(e.unref(Ee)(f(ee)).text), 15, Yd))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                X.value.length ? (e.openBlock(), e.createElementBlock("span", {
                  key: 0,
                  role: "listitem",
                  class: "mm-av sm more",
                  title: X.value.map((ee) => f(ee)).join(e.unref(t.t)("、")),
                  "data-test": "mm-meeting-attendees-more"
                }, "+" + e.toDisplayString(X.value.length), 9, Jd)) : e.createCommentVNode("v-if", !0)
              ], 8, Gd)
            ])
          ]),
          a.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", Qd, [
            ne[12] || (ne[12] = e.createElementVNode(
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
          Z.value ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              class: e.normalizeClass(["mm-banner", Z.value.tone]),
              "data-test": "mm-meeting-banner"
            },
            [
              e.createElementVNode("span", Xd, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(Z.value.icon)
                  },
                  null,
                  2
                  /* CLASS */
                )
              ]),
              e.createElementVNode("div", Zd, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(Z.value.title),
                  1
                  /* TEXT */
                ),
                Z.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  xd,
                  e.toDisplayString(Z.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              Z.value.actions.length ? (e.openBlock(), e.createElementBlock("div", em, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Z.value.actions, (ee) => (e.openBlock(), e.createElementBlock("button", {
                    key: ee.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", ee.kind]),
                    disabled: !!d.value,
                    "data-test": `mm-action-${ee.key}`,
                    onClick: (ge) => de(ee.key)
                  }, [
                    d.value === ee.key ? (e.openBlock(), e.createElementBlock("i", lm)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(ee.label),
                      1
                      /* TEXT */
                    )
                  ], 10, tm))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 指认 / 更正发言人：从提示条右侧按钮打开的弹窗（不再内嵌在纪要内容里） "),
          se.value ? (e.openBlock(), e.createBlock(er, {
            key: 2,
            detail: a.value,
            onChanged: J,
            onClose: ne[0] || (ne[0] = (ee) => se.value = !1)
          }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
          P.value ? (e.openBlock(), e.createElementBlock("p", nm, [
            ne[13] || (ne[13] = e.createElementVNode(
              "i",
              { class: "ri-history-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(P.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          ie.value ? (e.openBlock(), e.createElementBlock("p", am, [
            ne[14] || (ne[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(ie.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          G.value ? (e.openBlock(), e.createElementBlock("p", om, [
            ne[15] || (ne[15] = e.createElementVNode(
              "i",
              { class: "ri-user-shared-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(G.value),
              1
              /* TEXT */
            ),
            y.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: ne[1] || (ne[1] = (ee) => he("confirm"))
              },
              e.toDisplayString(j.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          m.value ? (e.openBlock(), e.createElementBlock("p", sm, [
            ne[16] || (ne[16] = e.createElementVNode(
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
          e.createCommentVNode(" 内容页签 "),
          e.createElementVNode("nav", rm, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(C.value, (ee) => (e.openBlock(), e.createElementBlock("button", {
                key: ee.key,
                type: "button",
                role: "tab",
                class: e.normalizeClass({ on: y.value === ee.key }),
                "aria-selected": y.value === ee.key,
                "data-test": `mm-dtab-${ee.key}`,
                onClick: (ge) => he(ee.key)
              }, [
                e.createTextVNode(
                  e.toDisplayString(ee.title),
                  1
                  /* TEXT */
                ),
                ee.extra ? (e.openBlock(), e.createElementBlock(
                  "span",
                  cm,
                  e.toDisplayString(ee.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, im))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", dm, [
            e.createElementVNode("div", mm, [
              e.createCommentVNode(" 纪要内容 "),
              y.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  c.value.status === "pending_upload" || c.value.status === "processing" || c.value.status === "failed" ? (e.openBlock(), e.createBlock(Qo, {
                    key: 0,
                    detail: a.value,
                    live: V.value,
                    now: _.value,
                    "wait-from": v.value,
                    onChanged: J,
                    onLog: ne[2] || (ne[2] = (ee) => y.value = "files"),
                    onWait: ne[3] || (ne[3] = (ee) => v.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  e.createCommentVNode(" 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） "),
                  c.value.segments.length || !["pending_upload", "processing", "failed"].includes(c.value.status) ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createVNode(_r, {
                        detail: a.value,
                        wide: "",
                        onChanged: J
                      }, null, 8, ["detail"]),
                      e.createVNode(ll, {
                        view: "topics",
                        detail: a.value,
                        onChanged: J
                      }, null, 8, ["detail"])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                64
                /* STABLE_FRAGMENT */
              )) : y.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createCommentVNode(" 发言确认 "),
                  e.createCommentVNode(" 发言确认 = 确认进度 + 发言（我的 / 全部、对照转写原文、按发言导出录音）——2026-12-02 合并了原「转写原文」页签 "),
                  e.createElementVNode("div", um, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(j.$t("确认进度")),
                      1
                      /* TEXT */
                    ),
                    w.value ? (e.openBlock(), e.createElementBlock(
                      "span",
                      pm,
                      e.toDisplayString(w.value),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  c.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", km, [
                    e.createElementVNode("table", gm, [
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
                            ym,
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
                          e.renderList(c.value.confirmations, (ee) => (e.openBlock(), e.createElementBlock("tr", {
                            key: ee.personId,
                            "data-test": `mm-confirm-${ee.personId}`
                          }, [
                            e.createElementVNode("td", null, [
                              e.createElementVNode("span", $m, [
                                e.createElementVNode(
                                  "span",
                                  {
                                    class: "mm-av sm",
                                    style: e.normalizeStyle({ background: e.unref(Ee)(f(ee.personId)).color })
                                  },
                                  e.toDisplayString(e.unref(Ee)(f(ee.personId)).text),
                                  5
                                  /* TEXT, STYLE */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(f(ee.personId)),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              a.value.names[ee.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Nm,
                                e.toDisplayString(j.$t("已离职")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(a.value.names[ee.personId]?.deptName || "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Vm,
                              e.toDisplayString(O(ee.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              ee.status === "confirmed" && ee.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: j.$t("{name} 于 {t} 操作", { name: f(ee.proxy.by), t: e.unref(Pe)(ee.proxy.at) })
                              }, e.toDisplayString(ee.proxy.mode === "skip" ? j.$t("已跳过（离职）") : j.$t("主持人代确认")), 9, Em)) : ee.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                bm,
                                e.toDisplayString(j.$t("已确认")),
                                1
                                /* TEXT */
                              )) : ee.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: ee.returnNote || ""
                              }, e.toDisplayString(j.$t("被退回")), 9, hm)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                _m,
                                e.toDisplayString(j.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              ee.returnedAt && ee.returnNote && ee.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Bm,
                                e.toDisplayString(ee.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              ee.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Sm,
                                e.toDisplayString(ee.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              h(ee) ? (e.openBlock(), e.createElementBlock("span", wm, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!d.value,
                                  "data-test": `mm-proxy-confirm-${ee.personId}`,
                                  onClick: (ge) => pe(ee.personId, "confirm")
                                }, e.toDisplayString(j.$t("代为确认")), 9, Dm),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!d.value,
                                  "data-test": `mm-proxy-skip-${ee.personId}`,
                                  onClick: (ge) => pe(ee.personId, "skip")
                                }, e.toDisplayString(j.$t("跳过")), 9, Cm)
                              ])) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(ee.confirmedAt ? e.unref(Pe)(ee.confirmedAt) : "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(ee.remindedAt ? j.$t("已催办 {t}", { t: e.unref(Pe)(ee.remindedAt) }) : "-"),
                              1
                              /* TEXT */
                            )
                          ], 8, fm))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    vm,
                    e.toDisplayString(j.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  c.value.confirmations.length ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Tm,
                    e.toDisplayString(j.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: R.value })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("div", Im, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(j.$t("发言")),
                      1
                      /* TEXT */
                    )
                  ]),
                  c.value.segments.length ? (e.openBlock(), e.createBlock(ll, {
                    key: 4,
                    view: "speeches",
                    detail: a.value,
                    anchor: k.value,
                    "anchor-seq": p.value,
                    onChanged: J
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Mm,
                    e.toDisplayString(j.$t("还没有转写内容")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : y.value === "files" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 2 },
                [
                  e.createCommentVNode(" 文件与处理记录 "),
                  e.createElementVNode("div", Am, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(j.$t("上传的文件")),
                      1
                      /* TEXT */
                    ),
                    ne[17] || (ne[17] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    a.value.my.isHost && a.value.projectStatus === "active" && (c.value.status === "pending_upload" || c.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!d.value,
                      onClick: ne[4] || (ne[4] = (ee) => de("pick"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(d.value === "pick" ? "ri-loader-4-line spin" : "ri-upload-2-line")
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
                    ], 8, jm)) : e.createCommentVNode("v-if", !0),
                    g.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!d.value,
                      "data-test": "mm-files-export-audio",
                      onClick: ne[5] || (ne[5] = (ee) => Q())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(d.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                    ], 8, zm)) : e.createCommentVNode("v-if", !0),
                    N.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!d.value,
                      "data-test": "mm-reprocess",
                      title: j.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: ne[6] || (ne[6] = (ee) => de("reprocess"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(d.value === "reprocess" ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                    ], 8, Lm)) : e.createCommentVNode("v-if", !0)
                  ]),
                  c.value.files.length ? (e.openBlock(), e.createElementBlock("div", Pm, [
                    e.createElementVNode("table", Um, [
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
                            Om,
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
                          e.renderList(c.value.files, (ee) => (e.openBlock(), e.createElementBlock("tr", {
                            key: ee.id
                          }, [
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(ee.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Ht)[ee.kind] || ee.kind),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Rm,
                              e.toDisplayString(e.unref(ql)(ee.size)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Pe)(ee.uploadedAt)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              ee.path ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "ss-link",
                                disabled: !!d.value,
                                "data-test": `mm-file-export-${ee.id}`,
                                onClick: (ge) => Q(ee.id)
                              }, e.toDisplayString(j.$t("导出")), 9, qm)) : (e.openBlock(), e.createElementBlock("span", Km, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Fm,
                    e.toDisplayString(j.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", Hm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(j.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    c.value.process ? (e.openBlock(), e.createElementBlock("span", Wm, [
                      e.createTextVNode(
                        e.toDisplayString(j.$t("{stage} · {p}%", { stage: e.unref(tt)[c.value.process.stage], p: Math.round(c.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      c.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(j.$t("完成于 {t}", { t: e.unref(Pe)(c.value.process.finishedAt) })),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0),
                    ne[18] || (ne[18] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    a.value.my.isHost && a.value.projectStatus === "active" && c.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm primary",
                      disabled: !!d.value,
                      "data-test": "mm-files-retry",
                      onClick: ne[7] || (ne[7] = (ee) => de("retry"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(d.value === "retry" ? "ri-loader-4-line spin" : "ri-restart-line")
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
                    ], 8, Gm)) : e.createCommentVNode("v-if", !0)
                  ]),
                  c.value.process?.error ? (e.openBlock(), e.createElementBlock("p", Ym, [
                    ne[19] || (ne[19] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(c.value.process.error),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  c.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", Qm, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(c.value.process.log, (ee, ge) => (e.openBlock(), e.createElementBlock("li", { key: ge }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Pe)(ee.at)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(ee.text),
                          1
                          /* TEXT */
                        )
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Jm,
                    e.toDisplayString(j.$t("还没有处理记录")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : y.value === "plan" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                [
                  e.createCommentVNode(" 执行方案 "),
                  e.createVNode(Td, {
                    detail: a.value,
                    onChanged: J
                  }, null, 8, ["detail"])
                ],
                2112
                /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
              )) : y.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 4 },
                [
                  e.createCommentVNode(" 关联任务 "),
                  a.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", Zm, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(a.value.tasks, (ee) => (e.openBlock(), e.createElementBlock("li", {
                        key: ee.id,
                        onClick: (ge) => e.unref(Ce)({ kind: "task", id: ee.id })
                      }, [
                        e.createElementVNode("div", eu, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(ee.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(ee.deptName) + " · " + e.toDisplayString(ee.assigneeName) + " · " + e.toDisplayString(j.$t("截止 {d}", { d: ee.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", tu, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: ee.overdue }),
                              style: e.normalizeStyle({ width: `${Math.max(0, Math.min(100, ee.percent || 0))}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "small",
                          lu,
                          e.toDisplayString(Math.round(ee.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        ee.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          nu,
                          e.toDisplayString(j.$t("逾期 {n} 天", { n: ee.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", H(ee)])
                          },
                          e.toDisplayString(e.unref(cl)(ee.objection) || e.unref(nt)[ee.status]),
                          3
                          /* TEXT, CLASS */
                        ),
                        ne[20] || (ne[20] = e.createElementVNode(
                          "i",
                          {
                            class: "ri-arrow-right-s-line",
                            "aria-hidden": "true"
                          },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, xm))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Xm,
                    e.toDisplayString(j.$t("这场会议还没有派发任务")),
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
}), ou = /* @__PURE__ */ ke(au, [["__scopeId", "data-v-c973db4e"]]), su = ["aria-label"], ru = { class: "mm-cd" }, iu = { class: "mm-cd__head" }, cu = ["title"], du = { class: "mm-cd__body" }, mu = {
  key: 0,
  class: "ss-note danger"
}, uu = {
  key: 1,
  class: "ss-note warn"
}, pu = { class: "ss-field" }, vu = { value: "" }, ku = ["value"], gu = { class: "ss-field" }, yu = ["placeholder"], fu = { class: "mm-cd__row" }, $u = { class: "ss-field" }, Nu = { class: "ss-field" }, Vu = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, Eu = ["aria-checked", "data-test", "onClick"], bu = { class: "ss-field" }, hu = { class: "ss-muted" }, _u = { class: "ss-field" }, Bu = { class: "ss-muted" }, Su = {
  key: 0,
  class: "mm-cd__chips"
}, wu = ["title", "onClick"], Du = { class: "mm-cd__picker" }, Cu = { class: "mm-cd__search" }, Tu = ["placeholder"], Iu = { class: "mm-cd__groups" }, Mu = { class: "mm-cd__ghead" }, Au = ["onClick"], ju = ["data-test"], zu = ["checked", "disabled", "onChange"], Lu = {
  key: 0,
  class: "mm-cd__none"
}, Fu = { class: "ss-muted" }, Pu = {
  key: 2,
  class: "ss-note danger"
}, Uu = { class: "mm-cd__foot" }, Ou = { class: "ss-muted" }, Ru = ["disabled"], qu = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = ["offline", "tencent", "zoom"], o = be.useNotificationStore(), i = e.ref([]), a = e.ref({ depts: [], people: [] }), m = e.ref(!1), d = e.ref(""), y = e.ref(""), k = e.ref(!1), p = e.ref(""), V = e.ref(/* @__PURE__ */ new Set());
    function _() {
      const E = /* @__PURE__ */ new Date();
      return E.setMinutes(0, 0, 0), E.setHours(E.getHours() + 1), E.getTime();
    }
    const v = e.reactive({
      projectId: n.projectId || "",
      title: "",
      time: Ol(_()),
      source: "offline",
      hostId: ye.value?.me?.person?.id || ""
    }), c = e.computed(() => ul(a.value, p.value)), b = e.computed(() => {
      const E = new Set(V.value);
      return v.hostId && E.add(v.hostId), a.value.people.filter((g) => E.has(g.id));
    }), R = e.computed(() => b.value.length);
    function A(E) {
      if (E === v.hostId) return;
      const g = new Set(V.value);
      g.has(E) ? g.delete(E) : g.add(E), V.value = g;
    }
    function M(E) {
      const g = new Set(V.value), N = E.every((f) => g.has(f.id));
      for (const f of E)
        f.id !== v.hostId && (N ? g.delete(f.id) : g.add(f.id));
      V.value = g;
    }
    function B() {
      k.value || s("close");
    }
    function D(E) {
      E.key === "Escape" && B();
    }
    async function U() {
      if (k.value) return;
      y.value = "";
      const E = Rl(v.time);
      if (!v.projectId) {
        y.value = t.t("请选择所属项目");
        return;
      }
      if (!v.title.trim()) {
        y.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(E)) {
        y.value = t.t("请填写会议时间");
        return;
      }
      if (!v.hostId) {
        y.value = t.t("请选择主持人");
        return;
      }
      const g = [.../* @__PURE__ */ new Set([v.hostId, ...V.value])];
      if (g.length < 2) {
        y.value = t.t("请至少再选一位参会人");
        return;
      }
      k.value = !0;
      try {
        const N = await re("meeting.create", {
          projectId: v.projectId,
          title: v.title.trim(),
          time: E,
          source: v.source,
          hostId: v.hostId,
          attendeeIds: g
        });
        o.success(t.t("会议已创建，下一步上传会议文件")), s("created", N.id);
      } catch (N) {
        y.value = ce.errorMessage(N);
      } finally {
        k.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", D);
      try {
        const [E, g] = await Promise.all([
          re("project.list", { status: "active" }),
          Ye()
        ]);
        i.value = (Array.isArray(E) ? E : []).filter((N) => !N.status || N.status === "active"), a.value = g, !v.projectId && i.value.length === 1 && (v.projectId = i.value[0].id);
      } catch (E) {
        d.value = ce.errorMessage(E);
      } finally {
        m.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", D)), (E, g) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": E.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(B, ["self"])
      }, [
        e.createElementVNode("section", ru, [
          e.createElementVNode("header", iu, [
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(E.$t("创建会议")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-cd__x",
              title: E.$t("关闭"),
              onClick: B
            }, [...g[5] || (g[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, cu)
          ]),
          e.createElementVNode("div", du, [
            d.value ? (e.openBlock(), e.createElementBlock("p", mu, [
              g[6] || (g[6] = e.createElementVNode(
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
            ])) : m.value && !i.value.length ? (e.openBlock(), e.createElementBlock("p", uu, [
              g[7] || (g[7] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(E.$t("没有进行中的项目：先在「项目」里新建项目（结项中、已归档的项目不能新建会议）。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", pu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(E.$t("所属项目")) + " ",
                  1
                  /* TEXT */
                ),
                g[8] || (g[8] = e.createElementVNode(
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
                  "onUpdate:modelValue": g[0] || (g[0] = (N) => v.projectId = N),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    vu,
                    e.toDisplayString(E.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value, (N) => (e.openBlock(), e.createElementBlock("option", {
                      key: N.id,
                      value: N.id
                    }, e.toDisplayString(N.name), 9, ku))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                512
                /* NEED_PATCH */
              ), [
                [e.vModelSelect, v.projectId]
              ])
            ]),
            e.createElementVNode("label", gu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(E.$t("会议主题")) + " ",
                  1
                  /* TEXT */
                ),
                g[9] || (g[9] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                ))
              ]),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": g[1] || (g[1] = (N) => v.title = N),
                type: "text",
                maxlength: "80",
                placeholder: E.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, yu), [
                [e.vModelText, v.title]
              ])
            ]),
            e.createElementVNode("div", fu, [
              e.createElementVNode("label", $u, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(E.$t("会议时间")) + " ",
                    1
                    /* TEXT */
                  ),
                  g[10] || (g[10] = e.createElementVNode(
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
                    "onUpdate:modelValue": g[2] || (g[2] = (N) => v.time = N),
                    type: "datetime-local",
                    "data-test": "mm-create-time"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelText, v.time]
                ])
              ]),
              e.createElementVNode("div", Nu, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(E.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Vu, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u, (N) => e.createElementVNode("button", {
                      key: N,
                      type: "button",
                      role: "radio",
                      "aria-checked": v.source === N,
                      class: e.normalizeClass({ on: v.source === N }),
                      "data-test": `mm-create-source-${N}`,
                      onClick: (f) => v.source = N
                    }, e.toDisplayString(e.unref(Mt)[N]), 11, Eu)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", bu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(E.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  hu,
                  e.toDisplayString(E.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(mt, {
                modelValue: v.hostId,
                "onUpdate:modelValue": g[3] || (g[3] = (N) => v.hostId = N),
                people: a.value,
                "aria-label": E.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", _u, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(E.$t("参会人")) + " ",
                  1
                  /* TEXT */
                ),
                g[11] || (g[11] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "small",
                  Bu,
                  e.toDisplayString(E.$t("已选 {n} 人（主持人自动参会）", { n: R.value })),
                  1
                  /* TEXT */
                )
              ]),
              b.value.length ? (e.openBlock(), e.createElementBlock("div", Su, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(b.value, (N) => (e.openBlock(), e.createElementBlock("span", {
                    key: N.id,
                    class: "mm-cd__chip"
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(N.name) + " ",
                      1
                      /* TEXT */
                    ),
                    N.id !== v.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: E.$t("移除"),
                      onClick: (f) => A(N.id)
                    }, [...g[12] || (g[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, wu)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Du, [
                e.createElementVNode("label", Cu, [
                  g[13] || (g[13] = e.createElementVNode(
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
                    "onUpdate:modelValue": g[4] || (g[4] = (N) => p.value = N),
                    type: "search",
                    placeholder: E.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Tu), [
                    [e.vModelText, p.value]
                  ])
                ]),
                e.createElementVNode("div", Iu, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (N) => (e.openBlock(), e.createElementBlock("div", {
                      key: N.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", Mu, [
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(N.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(N.people.length),
                          1
                          /* TEXT */
                        ),
                        g[14] || (g[14] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          onClick: (f) => M(N.people)
                        }, e.toDisplayString(N.people.every((f) => V.value.has(f.id)) ? E.$t("取消全选") : E.$t("全选")), 9, Au)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(N.people, (f) => (e.openBlock(), e.createElementBlock("label", {
                          key: f.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${f.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: V.value.has(f.id) || f.id === v.hostId,
                            disabled: f.id === v.hostId,
                            onChange: (T) => A(f.id)
                          }, null, 40, zu),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(Ee)(f.name).color })
                            },
                            e.toDisplayString(e.unref(Ee)(f.name).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(f.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(f.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, ju))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  m.value && !c.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Lu,
                    e.toDisplayString(p.value.trim() ? E.$t("没有找到这个人") : E.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Fu, [
                g[15] || (g[15] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(E.$t("找不到人员请联系管理员同步通讯录")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            y.value ? (e.openBlock(), e.createElementBlock("p", Pu, [
              g[16] || (g[16] = e.createElementVNode(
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
          e.createElementVNode("footer", Uu, [
            e.createElementVNode(
              "span",
              Ou,
              e.toDisplayString(E.$t("创建后在会议详情里上传录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            g[17] || (g[17] = e.createElementVNode(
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
                onClick: B
              },
              e.toDisplayString(E.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: k.value,
              "data-test": "mm-create-submit",
              onClick: U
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
                e.toDisplayString(E.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, Ru)
          ])
        ])
      ], 8, su)
    ]));
  }
}), Ku = /* @__PURE__ */ ke(qu, [["__scopeId", "data-v-020d76f8"]]), Hu = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, Wu = { class: "mm-meetings__head" }, Gu = { class: "mm-search" }, Yu = ["placeholder"], Ju = {
  key: 0,
  class: "ss-note danger"
}, Qu = {
  class: "mm-mlist",
  "data-test": "mm-meeting-list-pane"
}, Xu = { class: "mm-chips" }, Zu = ["data-test", "onClick"], xu = {
  key: 0,
  class: "mm-mlist__state"
}, ep = {
  key: 1,
  class: "mm-mlist__empty"
}, tp = {
  key: 0,
  class: "mm-mlist__group"
}, lp = ["data-test", "onClick", "onKeydown"], np = { class: "mm-mcard__title" }, ap = { class: "mm-mcard__name" }, op = ["title"], sp = ["disabled", "title", "aria-label", "data-test", "onClick"], rp = { class: "mm-mcard__meta" }, ip = {
  key: 1,
  class: "mm-placeholder"
}, cp = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(l, { expose: r, emit: n }) {
    const s = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], u = n, o = be.useNotificationStore(), i = e.ref("all"), a = e.ref(""), m = e.ref(!1), d = e.ref(""), y = e.ref(""), k = e.ref(!1), p = e.ref(It.value), V = e.ref(null), _ = e.ref(null), v = e.reactive({ all: [], todo: [], processing: [], final: [] }), c = e.ref(null), { paneStyle: b } = pl(c), R = e.computed(() => ({ all: v.all.length, todo: v.todo.length, processing: v.processing.length, final: v.final.length })), A = e.computed(() => v[i.value]), M = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: A.value.filter((W) => W.needsMe) },
      { key: "other", title: t.t("其他"), items: A.value.filter((W) => !W.needsMe) }
    ]);
    let B = 0, D = "";
    async function U() {
      const W = ++B;
      m.value = !0;
      try {
        const X = a.value.trim(), w = await Promise.all(s.map((G) => re("meeting.list", { filter: G.key, ...X ? { q: X } : {} })));
        if (W !== B) return;
        s.forEach((G, ie) => {
          v[G.key] = Array.isArray(w[ie]) ? w[ie] : [];
        }), y.value = "";
        const h = !v.all.some((G) => G.id === p.value) && !X && p.value !== D;
        if (!p.value || h) {
          const G = v.all.find((ie) => ie.needsMe) || v.all[0];
          G ? g(G.id) : p.value = "";
        }
      } catch (X) {
        W === B && (y.value = ce.errorMessage(X));
      } finally {
        W === B && (m.value = !1);
      }
    }
    async function E() {
      await Promise.all([U(), _.value?.refresh?.()]);
    }
    function g(W) {
      W !== p.value && (V.value = null), p.value = W, It.value = W;
    }
    e.watch(p, (W) => {
      W || u("role", "");
    });
    function N(W) {
      k.value = !1, i.value = "all", a.value = "", g(W), U();
    }
    async function f(W) {
      if (d.value) return;
      const X = W.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: W.title, n: W.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: W.title });
      if (window.confirm(X)) {
        d.value = W.id;
        try {
          await re("meeting.delete", { id: W.id }), p.value === W.id && (p.value = "", It.value = ""), D === W.id && (D = ""), o.success(t.t("已删除会议")), await Promise.all([U(), we().catch(() => {
          })]);
        } catch (w) {
          const h = ce.errorMessage(w);
          y.value = h, o.error(h);
        } finally {
          d.value = "";
        }
      }
    }
    function T() {
      const W = ze.value;
      W.tab !== "meetings" || !W.link || W.link.kind !== "meeting" && W.link.kind !== "meeting_plan" || (v.all.some((X) => X.id === W.link.id) || (i.value = "all", a.value = ""), D = W.link.id, g(W.link.id), V.value = { tab: W.link.kind === "meeting_plan" ? "plan" : void 0, anchor: W.link.anchor, seq: W.seq });
    }
    e.watch(() => ze.value.seq, T);
    let q = null;
    return e.watch(a, () => {
      q && clearTimeout(q), q = setTimeout(() => {
        q = null, U();
      }, 250);
    }), e.onMounted(() => {
      T(), Kt.value && (Kt.value = !1, k.value = !0), U();
    }), e.onBeforeUnmount(() => {
      q && clearTimeout(q);
    }), r({ refresh: E }), (W, X) => (e.openBlock(), e.createElementBlock("div", Hu, [
      e.createElementVNode("header", Wu, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(W.$t("会议")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(W.$t("上传会议文件后自动转写、识别发言人、整理纪要")),
          1
          /* TEXT */
        ),
        X[7] || (X[7] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Gu, [
          X[5] || (X[5] = e.createElementVNode(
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
            "onUpdate:modelValue": X[0] || (X[0] = (w) => a.value = w),
            type: "search",
            placeholder: W.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, Yu), [
            [e.vModelText, a.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: X[1] || (X[1] = (w) => k.value = !0)
        }, [
          X[6] || (X[6] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(W.$t("创建会议")),
            1
            /* TEXT */
          )
        ])
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", Ju, [
        X[8] || (X[8] = e.createElementVNode(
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
            onClick: E
          },
          e.toDisplayString(W.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode(
        "div",
        {
          ref_key: "gridEl",
          ref: c,
          class: "mm-meetings__grid",
          style: e.normalizeStyle(e.unref(b))
        },
        [
          e.createElementVNode("aside", Qu, [
            e.createElementVNode("div", Xu, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(s, (w) => e.createElementVNode("button", {
                  key: w.key,
                  type: "button",
                  class: e.normalizeClass(["mm-chip", { on: i.value === w.key }]),
                  "data-test": `mm-meeting-filter-${w.key}`,
                  onClick: (h) => i.value = w.key
                }, [
                  e.createTextVNode(
                    e.toDisplayString(w.title) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(R.value[w.key]),
                    1
                    /* TEXT */
                  )
                ], 10, Zu)),
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            m.value && !v.all.length ? (e.openBlock(), e.createElementBlock("p", xu, [
              X[9] || (X[9] = e.createElementVNode(
                "i",
                { class: "ri-loader-4-line spin" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(W.$t("正在加载会议…")),
                1
                /* TEXT */
              )
            ])) : A.value.length ? (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 2 },
              e.renderList(M.value, (w) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: w.key
                },
                [
                  w.items.length ? (e.openBlock(), e.createElementBlock("div", tp, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(w.title),
                      1
                      /* TEXT */
                    ),
                    X[10] || (X[10] = e.createElementVNode(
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
                    e.renderList(w.items, (h) => (e.openBlock(), e.createElementBlock("div", {
                      key: h.id,
                      role: "button",
                      tabindex: "0",
                      class: e.normalizeClass(["mm-mcard", { on: h.id === p.value }]),
                      "data-test": `mm-meeting-${h.id}`,
                      onClick: (G) => g(h.id),
                      onKeydown: [
                        e.withKeys(e.withModifiers((G) => g(h.id), ["self"]), ["enter"]),
                        e.withKeys(e.withModifiers((G) => g(h.id), ["self", "prevent"]), ["space"])
                      ]
                    }, [
                      e.createElementVNode("span", np, [
                        e.createElementVNode(
                          "span",
                          ap,
                          e.toDisplayString(h.title),
                          1
                          /* TEXT */
                        ),
                        h.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "mm-mcard__dot",
                          title: W.$t("需要我处理")
                        }, null, 8, op)) : e.createCommentVNode("v-if", !0),
                        h.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-mcard__del",
                          disabled: d.value === h.id,
                          title: W.$t("删除会议"),
                          "aria-label": W.$t("删除会议"),
                          "data-test": `mm-meeting-delete-${h.id}`,
                          onClick: e.withModifiers((G) => f(h), ["stop"])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(d.value === h.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, sp)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("span", rp, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(h.projectName) + " · " + e.toDisplayString(e.unref(ft)(h.time)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["mm-tag", e.unref(Et)[h.status]])
                          },
                          e.toDisplayString(h.confirmText || e.unref(Dt)[h.status]),
                          3
                          /* TEXT, CLASS */
                        )
                      ])
                    ], 42, lp))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              ))),
              128
              /* KEYED_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock("div", ep, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(a.value.trim() ? W.$t("没有找到匹配的会议") : i.value === "all" ? W.$t("还没有参加过会议") : W.$t("这个筛选下没有会议")),
                1
                /* TEXT */
              ),
              i.value === "all" && !a.value.trim() ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: X[2] || (X[2] = (w) => k.value = !0)
                },
                e.toDisplayString(W.$t("新建会议")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]))
          ]),
          p.value ? (e.openBlock(), e.createBlock(ou, {
            key: p.value,
            ref_key: "detailRef",
            ref: _,
            class: "mm-meetings__detail",
            "meeting-id": p.value,
            focus: V.value,
            onChanged: U,
            onRole: X[3] || (X[3] = (w) => u("role", w))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", ip, [
            X[11] || (X[11] = e.createElementVNode(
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
              e.toDisplayString(v.all.length ? W.$t("选择左侧的会议查看详情") : W.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
              1
              /* TEXT */
            )
          ]))
        ],
        4
        /* STYLE */
      ),
      k.value ? (e.openBlock(), e.createBlock(Ku, {
        key: 1,
        onClose: X[4] || (X[4] = (w) => k.value = !1),
        onCreated: N
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), dp = /* @__PURE__ */ ke(cp, [["__scopeId", "data-v-41015002"]]), mp = ["title"], up = { class: "mm-pc__name" }, pp = { class: "mm-pc__dept" }, vp = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(l) {
    const r = l, n = e.computed(() => Ee(r.name));
    return (s, u) => (e.openBlock(), e.createElementBlock("span", {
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
        up,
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
            pp,
            e.toDisplayString(l.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, mp));
  }
}), at = /* @__PURE__ */ ke(vp, [["__scopeId", "data-v-4f4c03f2"]]), kp = {
  class: "mm-tt__head",
  "data-test": "mm-tt-head"
}, gp = { key: 0 }, yp = {
  key: 0,
  class: "mm-tt__empty"
}, fp = { class: "mm-tt__title" }, $p = { key: 0 }, Np = { class: "mm-tt__prog" }, Vp = {
  key: 0,
  class: "mm-tt__ops"
}, Ep = ["data-test", "onClick"], bp = /* @__PURE__ */ e.defineComponent({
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
    const n = l, s = r, u = e.computed(() => Ar(n.tasks));
    return (o, i) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        class: e.normalizeClass(["mm-tt", { ops: l.actions }])
      },
      [
        e.createCommentVNode(" 表头：各列可由调用方放筛选（任务页：任务名称 / 部门负责人 / 截止 / 状态） "),
        e.createElementVNode("div", kp, [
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
            gp,
            e.toDisplayString(o.$t("操作")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        u.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "p",
          yp,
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
            onClick: (m) => s("select", a)
          }, {
            default: e.withCtx(() => [
              e.createElementVNode("span", fp, [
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
                e.createVNode(at, {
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
                    e.toDisplayString(e.unref(Ft)(a.due)) + " ",
                    1
                    /* TEXT */
                  ),
                  a.overdue && a.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    "small",
                    $p,
                    e.toDisplayString(o.$t("逾期 {n} 天", { n: a.overdueDays })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              ),
              e.createElementVNode("span", Np, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: a.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Oe)(a.percent)}%` })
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
                  e.toDisplayString(e.unref(Oe)(a.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("span", null, [
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["mm-tag", e.unref(vl)(a)])
                  },
                  e.toDisplayString(e.unref(ht)(a)),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              l.actions ? (e.openBlock(), e.createElementBlock("span", Vp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  "data-test": `mm-task-view-${a.id}`,
                  onClick: e.withModifiers((m) => s("view", a), ["stop"])
                }, [
                  i[0] || (i[0] = e.createElementVNode(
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
                ], 8, Ep)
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
}), hp = /* @__PURE__ */ ke(bp, [["__scopeId", "data-v-ad92261a"]]), _p = ["disabled", "aria-expanded", "aria-label", "title", "data-test"], Bp = { class: "mm-fm__k" }, Sp = { class: "mm-fm__v" }, wp = { class: "mm-fm__k" }, Dp = ["data-test"], Cp = ["aria-label", "dir", "data-test"], Tp = {
  key: 0,
  class: "mm-fm-pop__search"
}, Ip = ["placeholder", "aria-label", "data-test"], Mp = ["aria-label"], Ap = { key: 0 }, jp = ["aria-selected", "data-test"], zp = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Lp = ["aria-selected", "title", "data-test", "onClick"], Fp = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Pp = {
  key: 1,
  class: "mm-fm-pop__none"
}, Up = 8, kt = 6, Qe = 8, Op = /* @__PURE__ */ e.defineComponent({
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
    const s = l, u = n, o = e.ref(!1), i = e.ref(""), a = e.ref(null), m = e.ref(null), d = e.ref(null), y = e.ref("ltr"), k = e.computed(() => s.options ? s.options.find((f) => f.id === s.modelValue) : void 0), p = e.computed(() => s.active !== void 0 ? s.active : !!s.modelValue), V = e.computed(() => s.options ? s.modelValue ? k.value?.label ?? s.modelValue : s.allText || t.t("全部") : s.value || s.allText || t.t("全部")), _ = e.computed(() => p.value ? t.t("{label}：{value}", { label: s.label, value: V.value }) : s.label), v = e.computed(() => {
      const f = s.options ?? [], T = i.value.trim();
      return T ? f.filter((q) => kl(q.label, T)) : f;
    }), c = e.computed(() => d.value ? { top: `${d.value.top}px`, left: `${d.value.left}px`, maxHeight: `${d.value.maxH}px` } : { visibility: "hidden", top: "0px", left: "0px" });
    function b() {
      const f = a.value, T = m.value;
      if (!f || !T) return;
      const q = f.getBoundingClientRect(), W = window.innerWidth, X = window.innerHeight, w = T.offsetWidth, h = T.scrollHeight;
      let ie = y.value === "rtl" ? q.right - w : q.left;
      ie = Math.min(Math.max(Qe, ie), Math.max(Qe, W - w - Qe));
      const P = X - q.bottom - kt - Qe, O = q.top - kt - Qe, H = h > P && O > P, C = Math.max(120, H ? O : P), se = H ? Math.max(Qe, q.top - kt - Math.min(h, C)) : q.bottom + kt;
      d.value = { top: Math.round(se), left: Math.round(ie), maxH: Math.floor(C) };
    }
    function R() {
      const f = m.value;
      if (!f) return;
      f.querySelector('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: !0 });
    }
    async function A() {
      o.value || s.disabled || (y.value = a.value?.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(a.value ?? document.body).direction === "rtl" ? "rtl" : "ltr", i.value = "", d.value = null, o.value = !0, u("open"), await e.nextTick(), b(), await e.nextTick(), R(), document.addEventListener("mousedown", D, !0), document.addEventListener("keydown", U, !0), window.addEventListener("resize", b), window.addEventListener("scroll", E, !0));
    }
    function M(f = !0) {
      o.value && (o.value = !1, d.value = null, document.removeEventListener("mousedown", D, !0), document.removeEventListener("keydown", U, !0), window.removeEventListener("resize", b), window.removeEventListener("scroll", E, !0), u("close"), f && a.value?.focus({ preventScroll: !0 }));
    }
    function B() {
      o.value ? M() : A();
    }
    function D(f) {
      const T = f.target;
      T && (m.value?.contains(T) || a.value?.contains(T)) || M(!1);
    }
    function U(f) {
      f.key !== "Escape" || !o.value || (f.preventDefault(), f.stopPropagation(), M());
    }
    function E(f) {
      const T = f.target;
      T && m.value?.contains(T) || b();
    }
    function g(f) {
      u("update:modelValue", f), M();
    }
    function N(f) {
      if (f.key === "Escape") {
        f.preventDefault(), f.stopPropagation(), M();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(f.key)) return;
      const T = [...m.value?.querySelectorAll('[role="option"]') ?? []];
      if (!T.length || f.target?.tagName === "INPUT" && (f.key === "Home" || f.key === "End")) return;
      f.preventDefault();
      const W = T.indexOf(document.activeElement), X = f.key === "Home" ? 0 : f.key === "End" ? T.length - 1 : f.key === "ArrowDown" ? W < 0 ? 0 : Math.min(T.length - 1, W + 1) : W <= 0 ? 0 : W - 1;
      T[X]?.focus();
    }
    return e.watch([v, () => s.value], () => {
      o.value && e.nextTick(b);
    }), e.watch(() => s.disabled, (f) => {
      f && M(!1);
    }), e.onBeforeUnmount(() => M(!1)), r({ close: M, show: A }), (f, T) => (e.openBlock(), e.createElementBlock(
      "span",
      {
        class: e.normalizeClass(["mm-fm", [l.variant, { on: p.value, open: o.value }]])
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
          "aria-label": _.value,
          title: l.hint ? p.value ? `${l.hint}
${_.value}` : l.hint : _.value,
          "data-test": l.dataTest,
          onClick: B
        }, [
          l.variant === "chip" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode(
                "span",
                Bp,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Sp,
                e.toDisplayString(V.value),
                1
                /* TEXT */
              ),
              T[2] || (T[2] = e.createElementVNode(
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
                wp,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              p.value ? (e.openBlock(), e.createElementBlock("span", {
                key: 0,
                class: "mm-fm__badge",
                "data-test": `${l.dataTest}-value`
              }, e.toDisplayString(V.value), 9, Dp)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(p.value ? "ri-filter-3-fill" : "ri-filter-3-line"),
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
        ], 8, _p),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            ref_key: "popEl",
            ref: m,
            class: "mm-fm-pop",
            role: "dialog",
            "aria-label": l.label,
            style: e.normalizeStyle(c.value),
            dir: y.value,
            "data-test": `${l.dataTest}-pop`,
            onKeydown: N
          }, [
            l.options ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                l.options.length > Up ? (e.openBlock(), e.createElementBlock("label", Tp, [
                  T[3] || (T[3] = e.createElementVNode(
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
                    "onUpdate:modelValue": T[0] || (T[0] = (q) => i.value = q),
                    type: "search",
                    placeholder: f.$t("搜索"),
                    "aria-label": f.$t("搜索"),
                    "data-test": `${l.dataTest}-search`
                  }, null, 8, Ip), [
                    [e.vModelText, i.value]
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  class: "mm-fm-pop__list",
                  role: "listbox",
                  "aria-label": l.label
                }, [
                  i.value.trim() ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("li", Ap, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "option",
                      class: e.normalizeClass(["mm-fm-pop__opt", { on: !l.modelValue }]),
                      "aria-selected": !l.modelValue,
                      "data-test": `${l.dataTest}-opt-all`,
                      onClick: T[1] || (T[1] = (q) => g(""))
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.allText || f.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      l.modelValue ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", zp))
                    ], 10, jp)
                  ])),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v.value, (q) => (e.openBlock(), e.createElementBlock("li", {
                      key: q.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        class: e.normalizeClass(["mm-fm-pop__opt", { on: l.modelValue === q.id }]),
                        "aria-selected": l.modelValue === q.id,
                        title: q.label,
                        "data-test": `${l.dataTest}-opt-${q.id}`,
                        onClick: (W) => g(q.id)
                      }, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(q.label),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(q.count),
                          1
                          /* TEXT */
                        ),
                        l.modelValue === q.id ? (e.openBlock(), e.createElementBlock("i", Fp)) : e.createCommentVNode("v-if", !0)
                      ], 10, Lp)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, Mp),
                i.value.trim() && !v.value.length ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Pp,
                  e.toDisplayString(f.$t("没有匹配的选项")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.renderSlot(f.$slots, "default", {
              key: 1,
              close: M
            }, void 0, !0)
          ], 44, Cp)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), We = /* @__PURE__ */ ke(Op, [["__scopeId", "data-v-76f85d7e"]]), Rp = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, qp = {
  key: 0,
  class: "ss-note danger"
}, Kp = { class: "mm-ob__title" }, Hp = { class: "ss-chip" }, Wp = { class: "mm-ob__sides" }, Gp = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, Yp = {
  key: 0,
  class: "strong"
}, Jp = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, Qp = {
  key: 0,
  class: "strong"
}, Xp = {
  key: 1,
  class: "muted"
}, Zp = { key: 2 }, xp = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, ev = { class: "sub" }, tv = { class: "mm-ob__btns" }, lv = ["disabled"], nv = ["disabled"], av = ["disabled"], ov = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, sv = { class: "sub" }, rv = { class: "mm-ob__btns" }, iv = ["disabled"], cv = ["disabled"], dv = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, mv = { class: "sub" }, uv = { class: "mm-ob__btns" }, pv = ["disabled"], vv = ["disabled"], kv = ["disabled"], gv = {
  key: 3,
  class: "ss-note info"
}, yv = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, fv = { class: "ss-muted" }, $v = { class: "ss-field" }, Nv = { class: "ss-field" }, Vv = { class: "ss-field" }, Ev = { class: "ss-field" }, bv = ["placeholder"], hv = { class: "ss-actions" }, _v = ["disabled"], Bv = {
  key: 2,
  class: "ss-empty"
}, Sv = {
  key: 3,
  class: "mm-ob__hist"
}, wv = { class: "ss-chip" }, Dv = { class: "mm-ob__log" }, Cv = {
  key: 0,
  class: "ss-muted"
}, Tv = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, Iv = /* @__PURE__ */ e.defineComponent({
  __name: "ObjectionPanel",
  props: {
    task: {},
    can: {},
    names: {}
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, o = Le.useDialog(), i = be.useNotificationStore(), a = e.ref(!1), m = e.ref(""), d = e.ref(""), y = e.ref(""), k = e.reactive({ title: "", standard: "", due: "" }), p = e.computed(() => Ke(n.task) ? n.task.objection : null), V = e.computed(() => zt(n.names, p.value?.raisedBy, n.task.assigneeName)), _ = e.computed(() => {
      const E = p.value?.review;
      return E ? E.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), v = e.computed(() => !!(n.can.review || n.can.reply || n.can.escalate || n.can.arbitrate)), c = e.computed(() => {
      const E = p.value?.stage;
      return E === "review" ? t.t("等待任务负责人 {name} 复核", { name: n.task.ownerName }) : E === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: V.value }) : E === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), b = e.computed(() => [...n.task.objectionHistory ?? []].sort((E, g) => (g.resolvedAt || g.raisedAt) - (E.resolvedAt || E.raisedAt))), R = e.computed(() => Pr(n.task.events));
    e.watch(() => [n.task.id, p.value?.stage], () => {
      d.value = "", m.value = "";
    });
    function A(E) {
      Object.assign(k, Rr(n.task)), y.value = "", d.value = E;
    }
    async function M(E, g, N) {
      a.value = !0, m.value = "";
      try {
        return await re(E, g), i.success(N), d.value = "", s("changed"), !0;
      } catch (f) {
        return m.value = ce.errorMessage(f), !1;
      } finally {
        a.value = !1;
      }
    }
    async function B() {
      const E = n.task.id, g = y.value.trim(), N = Or(k, n.task);
      switch (d.value) {
        case "review_adopt":
          await M("task.objection.review", { id: E, decision: "adopt", note: g, changes: N }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await M("task.objection.review", { id: E, decision: "reject", note: g }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await M("task.objection.arbitrate", { id: E, decision: "keep", note: g }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await M("task.objection.arbitrate", { id: E, decision: "adjust", note: g, changes: N }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function D(E) {
      await o.confirm(E === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await M("task.objection.reply", { id: n.task.id, decision: E }, E === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function U(E) {
      const g = await o.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (g === null) return;
      const N = g.trim() || t.t("删除该任务");
      E === "review" ? await M("task.objection.review", { id: n.task.id, decision: "adopt", note: N, changes: { cancel: !0 } }, t.t("任务已删除")) : await M("task.objection.arbitrate", { id: n.task.id, decision: "adjust", note: N, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (E, g) => (e.openBlock(), e.createElementBlock("div", Rp, [
      m.value ? (e.openBlock(), e.createElementBlock("p", qp, [
        g[13] || (g[13] = e.createElementVNode(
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
      p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", Kp, [
            e.createTextVNode(
              e.toDisplayString(E.$t("当前分歧：{t}", { t: e.unref(At)[p.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Hp,
              e.toDisplayString(p.value.kind === "change" ? E.$t("执行中申请变更") : E.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Wp, [
            e.createElementVNode("article", Gp, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(Ee)(V.value).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(Ee)(V.value).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(V.value),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(E.$t("部门负责人")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(p.value.reason),
                1
                /* TEXT */
              ),
              p.value.suggestion || p.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", Yp, [
                e.createTextVNode(
                  e.toDisplayString(p.value.suggestion),
                  1
                  /* TEXT */
                ),
                p.value.suggestedDue ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(p.value.suggestion ? E.$t("，") : "") + e.toDisplayString(E.$t("建议截止调整为 {d}", { d: e.unref(Ft)(p.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(xe)(p.value.raisedAt)),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("article", Jp, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(Ee)(l.task.ownerName).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(Ee)(l.task.ownerName).text),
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
                  e.toDisplayString(_.value),
                  1
                  /* TEXT */
                )
              ]),
              p.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                Qp,
                e.toDisplayString(p.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                Xp,
                e.toDisplayString(E.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              p.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                Zp,
                e.toDisplayString(e.unref(xe)(p.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          l.can.review ? (e.openBlock(), e.createElementBlock("section", xp, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(E.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              ev,
              e.toDisplayString(E.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", tv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-reject",
                onClick: g[0] || (g[0] = (N) => A("review_reject"))
              }, e.toDisplayString(E.$t("驳回并说明")), 9, lv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adopt",
                onClick: g[1] || (g[1] = (N) => A("review_adopt"))
              }, e.toDisplayString(E.$t("采纳并调整")), 9, nv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-review",
              onClick: g[2] || (g[2] = (N) => U("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(E.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              g[14] || (g[14] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, av)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          l.can.reply || l.can.escalate ? (e.openBlock(), e.createElementBlock("section", ov, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(E.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              sv,
              e.toDisplayString(E.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", rv, [
              l.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-accept-reject",
                onClick: g[3] || (g[3] = (N) => D("accept"))
              }, e.toDisplayString(E.$t("接受驳回")), 9, iv)) : e.createCommentVNode("v-if", !0),
              l.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-escalate",
                onClick: g[4] || (g[4] = (N) => D("escalate"))
              }, e.toDisplayString(E.$t("提交裁决")), 9, cv)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          l.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", dv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(E.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              mv,
              e.toDisplayString(E.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", uv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-keep",
                onClick: g[5] || (g[5] = (N) => A("arb_keep"))
              }, e.toDisplayString(E.$t("维持原方案")), 9, pv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adjust",
                onClick: g[6] || (g[6] = (N) => A("arb_adjust"))
              }, e.toDisplayString(E.$t("按异议调整")), 9, vv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: g[7] || (g[7] = (N) => U("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(E.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              g[15] || (g[15] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, kv)
          ])) : e.createCommentVNode("v-if", !0),
          v.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", gv, [
            g[16] || (g[16] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(c.value),
              1
              /* TEXT */
            )
          ])),
          e.createCommentVNode(" 复核 / 裁决的说明与调整内容 "),
          d.value ? (e.openBlock(), e.createElementBlock("section", yv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(u[d.value]),
              1
              /* TEXT */
            ),
            d.value === "review_adopt" || d.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  fv,
                  e.toDisplayString(E.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", $v, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(E.$t("任务标题")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": g[8] || (g[8] = (N) => k.title = N),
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
                e.createElementVNode("label", Nv, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(E.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": g[9] || (g[9] = (N) => k.standard = N),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, k.standard]
                  ])
                ]),
                e.createElementVNode("label", Vv, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(E.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": g[10] || (g[10] = (N) => k.due = N),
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
            e.createElementVNode("label", Ev, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(d.value === "review_reject" ? E.$t("驳回理由") : E.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": g[11] || (g[11] = (N) => y.value = N),
                rows: "3",
                placeholder: d.value === "review_reject" ? E.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, bv), [
                [e.vModelText, y.value]
              ])
            ]),
            e.createElementVNode("div", hv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: a.value || d.value === "review_reject" && !y.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: B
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
                  e.toDisplayString(E.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, _v),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: g[12] || (g[12] = (N) => d.value = "")
                },
                e.toDisplayString(E.$t("取消")),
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
        Bv,
        e.toDisplayString(E.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      b.value.length ? (e.openBlock(), e.createElementBlock("section", Sv, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(E.$t("以往的异议")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.value, (N) => (e.openBlock(), e.createElementBlock("li", {
              key: N.id
            }, [
              e.createElementVNode(
                "span",
                wv,
                e.toDisplayString(N.kind === "change" ? E.$t("变更申请") : E.$t("异议")) + " · " + e.toDisplayString(e.unref(At)[N.target]),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(N.reason),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", N.outcome === "adopted" || N.outcome === "adjusted" ? "ok" : N.outcome === "cancelled" ? "bad" : ""])
                },
                e.toDisplayString(e.unref(Ur)(N.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(xe)(N.resolvedAt || N.raisedAt)),
                1
                /* TEXT */
              )
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", Dv, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(E.$t("变更记录")),
          1
          /* TEXT */
        ),
        R.value.length ? (e.openBlock(), e.createElementBlock("ol", Tv, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(R.value, (N, f) => (e.openBlock(), e.createElementBlock("li", { key: f }, [
              g[17] || (g[17] = e.createElementVNode(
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
                    e.toDisplayString(e.unref(zt)(l.names, N.by, N.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Fr)(N)),
                    1
                    /* TEXT */
                  ),
                  N.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(E.$t("：")) + e.toDisplayString(N.note),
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
                  e.toDisplayString(e.unref(xe)(N.at)),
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
          Cv,
          e.toDisplayString(E.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Mv = /* @__PURE__ */ ke(Iv, [["__scopeId", "data-v-16692f6c"]]), Av = ["aria-label"], jv = ["aria-label"], zv = {
  key: 0,
  class: "mm-td__loading"
}, Lv = {
  key: 1,
  class: "ss-note danger"
}, Fv = { class: "mm-td__head" }, Pv = { class: "mm-td__meta" }, Uv = {
  class: "mm-td__tabs",
  role: "tablist"
}, Ov = ["aria-selected", "data-test", "onClick"], Rv = ["aria-label"], qv = { class: "mm-td__body" }, Kv = {
  key: 0,
  class: "mm-td__dl"
}, Hv = { class: "pre" }, Wv = { class: "pre" }, Gv = { class: "mm-td__prog" }, Yv = { class: "mm-td__log" }, Jv = {
  key: 0,
  class: "ss-empty"
}, Qv = {
  key: 1,
  class: "mm-tl"
}, Xv = {
  key: 0,
  class: "mm-tl__note"
}, Zv = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, xv = { class: "mm-td__range" }, ek = { class: "mm-td__status" }, tk = { class: "mm-tag brand" }, lk = { class: "ss-field" }, nk = ["placeholder"], ak = { class: "ss-actions" }, ok = ["disabled"], sk = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, rk = { class: "ss-muted" }, ik = { class: "ss-field" }, ck = ["placeholder"], dk = { class: "ss-actions" }, mk = ["disabled"], uk = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, pk = { class: "ss-muted" }, vk = ["aria-label"], kk = ["value"], gk = { class: "ss-field" }, yk = ["placeholder"], fk = { class: "ss-field" }, $k = ["placeholder"], Nk = {
  key: 0,
  class: "ss-field"
}, Vk = ["min"], Ek = { class: "ss-actions" }, bk = ["disabled"], hk = {
  key: 0,
  class: "mm-td__foot"
}, _k = ["disabled"], Bk = ["disabled"], Sk = ["disabled"], wk = ["disabled"], Dk = ["disabled"], Ck = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailPanel",
  props: {
    taskId: {},
    refreshSeq: { default: 0 },
    inDialog: { type: Boolean, default: !1 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], o = be.useNotificationStore(), i = e.ref(null), a = e.ref(!1), m = e.ref(!1), d = e.ref(""), y = e.ref("detail"), k = e.ref(""), p = e.reactive({ percent: 0, note: "" }), V = e.ref(""), _ = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), v = e.computed(() => i.value?.task ?? null), c = e.computed(() => i.value?.can ?? {}), b = e.computed(() => !!v.value && Ke(v.value)), R = e.computed(() => !!(c.value.accept || c.value.object || c.value.progress || c.value.complete || c.value.change)), A = e.computed(() => [...v.value?.progressLog ?? []].sort((w, h) => h.at - w.at)), M = e.computed(() => c.value.object ? t.t("提出异议") : t.t("申请变更")), B = (w) => w === "done" ? "ok" : w === "in_progress" ? "brand" : w === "to_accept" ? "warn" : "";
    let D = 0, U = !1;
    e.onBeforeUnmount(() => {
      U = !0;
    });
    async function E(w) {
      const h = n.taskId;
      if (!h) return;
      const G = ++D;
      a.value = !0, d.value = "";
      try {
        const ie = await re("task.get", { id: h });
        if (U || G !== D || h !== n.taskId) return;
        i.value = ie, s("role", Kr(ie.task, ye.value?.me.person?.id, ie.project?.ownerId, ie.can)), w && (y.value = qr(ie.task, ie.can), k.value = "");
      } catch (ie) {
        if (U || G !== D) return;
        d.value = ce.errorMessage(ie), w && (i.value = null);
      } finally {
        !U && G === D && (a.value = !1);
      }
    }
    e.watch(() => n.taskId, () => {
      i.value = null, k.value = "", d.value = "", E(!0);
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      E(!1);
    });
    function g(w) {
      const h = v.value;
      h && (w === "progress" && Object.assign(p, { percent: Oe(h.percent), note: "" }), w === "complete" && (V.value = ""), w === "raise" && Object.assign(_, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), k.value = w);
    }
    async function N(w, h, G) {
      if (m.value) return;
      const ie = n.taskId;
      m.value = !0, d.value = "";
      try {
        if (await re(w, h), U) return;
        o.success(G), k.value = "", n.taskId === ie ? await f() : s("changed");
      } catch (P) {
        !U && n.taskId === ie && (d.value = ce.errorMessage(P));
      } finally {
        U || (m.value = !1);
      }
    }
    async function f() {
      await E(!1), s("changed");
    }
    function T() {
      return N("task.accept", { id: n.taskId }, t.t("已接收任务"));
    }
    function q() {
      const w = Math.max(0, Math.min(100, Math.round(Number(p.percent) || 0)));
      return N("task.progress", { id: n.taskId, percent: w, note: p.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function W() {
      return N("task.complete", { id: n.taskId, note: V.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function X() {
      const w = {
        id: n.taskId,
        target: _.target,
        reason: _.reason.trim(),
        suggestion: _.suggestion.trim()
      };
      return _.target === "time" && _.suggestedDue && (w.suggestedDue = _.suggestedDue), N("task.objection.raise", w, t.t("已提交，等待任务负责人复核")).then(() => {
        d.value || (y.value = "objection");
      });
    }
    return (w, h) => (e.openBlock(), e.createElementBlock("aside", {
      class: e.normalizeClass(["mm-td", { flat: l.inDialog }]),
      "aria-label": w.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": w.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: h[0] || (h[0] = (G) => s("close"))
      }, [...h[18] || (h[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, jv),
      a.value && !i.value ? (e.openBlock(), e.createElementBlock("p", zv, [
        h[19] || (h[19] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(w.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      d.value ? (e.openBlock(), e.createElementBlock("p", Lv, [
        h[20] || (h[20] = e.createElementVNode(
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
      i.value && v.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", Fv, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(vl)(v.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(Tr)(v.value)),
              3
              /* TEXT, CLASS */
            ),
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(v.value.title),
              1
              /* TEXT */
            ),
            e.createElementVNode("p", Pv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(v.value.deptName) + " · " + e.toDisplayString(v.value.assigneeName),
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
                e.toDisplayString(w.$t("任务负责人 {name}", { name: v.value.ownerName })),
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
                  class: e.normalizeClass({ bad: v.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(w.$t("截止 {d}", { d: e.unref(Ft)(v.value.due) })),
                    1
                    /* TEXT */
                  ),
                  b.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(w.$t("（处理期间照常计时）")),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0),
                  v.value.overdue && v.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(w.$t("逾期 {n} 天", { n: v.value.overdueDays })),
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
          e.createElementVNode("nav", Uv, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(u, (G) => e.createElementVNode("button", {
                key: G.key,
                type: "button",
                role: "tab",
                "aria-selected": y.value === G.key,
                class: e.normalizeClass({ on: y.value === G.key }),
                "data-test": `mm-td-tab-${G.key}`,
                onClick: (ie) => y.value = G.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(G.title),
                  1
                  /* TEXT */
                ),
                G.key === "objection" && b.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": w.$t("有处理中的异议")
                }, null, 8, Rv)) : e.createCommentVNode("v-if", !0)
              ], 10, Ov)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", qv, [
            e.createCommentVNode(" 详情 "),
            y.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", Kv, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(w.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: h[1] || (h[1] = (G) => e.unref(Ce)({ kind: "meeting", id: v.value.meetingId }))
                  },
                  e.toDisplayString(v.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(w.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: h[2] || (h[2] = (G) => e.unref(Ce)({ kind: "project", id: v.value.projectId }))
                  },
                  e.toDisplayString(v.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(w.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(at, {
                  name: v.value.assigneeName,
                  dept: v.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(w.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(at, {
                  name: v.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(w.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Hv,
                e.toDisplayString(v.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(w.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Wv,
                e.toDisplayString(v.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(w.$t("完成时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                {
                  class: e.normalizeClass({ bad: v.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(v.value.due || "—"),
                    1
                    /* TEXT */
                  ),
                  v.value.overdue && v.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(w.$t("（逾期 {n} 天）", { n: v.value.overdueDays })),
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
                e.toDisplayString(w.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", Gv, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: v.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Oe)(v.value.percent)}%` })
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
                  e.toDisplayString(e.unref(Oe)(v.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(w.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(Re)(v.value.createdAt)),
                1
                /* TEXT */
              ),
              v.value.acceptedAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(w.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Re)(v.value.acceptedAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0),
              v.value.doneAt ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createElementVNode(
                    "dt",
                    null,
                    e.toDisplayString(w.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Re)(v.value.doneAt)),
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
                e.createElementVNode("div", Yv, [
                  A.value.length ? (e.openBlock(), e.createElementBlock("ol", Qv, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(A.value, (G, ie) => (e.openBlock(), e.createElementBlock("li", { key: ie }, [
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
                              e.toDisplayString(e.unref(zt)(i.value.names, G.by, G.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(w.$t("更新进度到 {n}%", { n: e.unref(Oe)(G.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", B(G.status)])
                              },
                              e.toDisplayString(e.unref(nt)[G.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          G.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            Xv,
                            e.toDisplayString(G.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(xe)(G.at)),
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
                    Jv,
                    e.toDisplayString(w.$t("还没有进度记录")),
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
                e.createVNode(Mv, {
                  task: v.value,
                  can: i.value.can,
                  names: i.value.names,
                  onChanged: f
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            k.value === "progress" ? (e.openBlock(), e.createElementBlock("section", Zv, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(w.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", xv, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(w.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": h[3] || (h[3] = (G) => p.percent = G),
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
                    p.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": h[4] || (h[4] = (G) => p.percent = G),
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
                    p.percent,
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
              e.createElementVNode("p", ek, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(w.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  tk,
                  e.toDisplayString(e.unref(nt).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(v.value.status === "not_started" ? w.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : w.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", lk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(w.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": h[5] || (h[5] = (G) => p.note = G),
                  rows: "3",
                  placeholder: w.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, nk), [
                  [e.vModelText, p.note]
                ])
              ]),
              e.createElementVNode("div", ak, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: m.value,
                  "data-test": "mm-progress-submit",
                  onClick: q
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(m.value ? "ri-loader-4-line spin" : "ri-check-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(w.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, ok),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: h[6] || (h[6] = (G) => k.value = "")
                  },
                  e.toDisplayString(w.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            k.value === "complete" ? (e.openBlock(), e.createElementBlock("section", sk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(w.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                rk,
                e.toDisplayString(w.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: v.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", ik, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(w.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": h[7] || (h[7] = (G) => V.value = G),
                  rows: "3",
                  placeholder: w.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, ck), [
                  [e.vModelText, V.value]
                ])
              ]),
              e.createElementVNode("div", dk, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: m.value,
                  "data-test": "mm-complete-submit",
                  onClick: W
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(m.value ? "ri-loader-4-line spin" : "ri-check-double-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(w.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, mk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: h[8] || (h[8] = (G) => k.value = "")
                  },
                  e.toDisplayString(w.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            k.value === "raise" ? (e.openBlock(), e.createElementBlock("section", uk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(M.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                pk,
                e.toDisplayString(w.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: v.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": w.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(At), (G, ie) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: ie,
                      class: e.normalizeClass({ on: _.target === ie })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": h[9] || (h[9] = (P) => _.target = P),
                        type: "radio",
                        value: ie
                      }, null, 8, kk), [
                        [e.vModelRadio, _.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString(G),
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
              ], 8, vk),
              e.createElementVNode("label", gk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(w.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": h[10] || (h[10] = (G) => _.reason = G),
                  rows: "3",
                  placeholder: w.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, yk), [
                  [e.vModelText, _.reason]
                ])
              ]),
              e.createElementVNode("label", fk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(w.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": h[11] || (h[11] = (G) => _.suggestion = G),
                  rows: "2",
                  placeholder: w.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, $k), [
                  [e.vModelText, _.suggestion]
                ])
              ]),
              _.target === "time" ? (e.openBlock(), e.createElementBlock("label", Nk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(w.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": h[12] || (h[12] = (G) => _.suggestedDue = G),
                  type: "date",
                  min: e.unref($l)(),
                  "data-test": "mm-raise-due"
                }, null, 8, Vk), [
                  [e.vModelText, _.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Ek, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: m.value || !_.reason.trim() || !_.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: X
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(m.value ? "ri-loader-4-line spin" : "ri-send-plane-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(w.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, bk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: h[13] || (h[13] = (G) => k.value = "")
                  },
                  e.toDisplayString(w.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          R.value && !k.value ? (e.openBlock(), e.createElementBlock("footer", hk, [
            c.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: m.value,
              "data-test": "mm-task-accept",
              onClick: T
            }, [
              h[25] || (h[25] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(w.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, _k)) : e.createCommentVNode("v-if", !0),
            c.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: m.value,
              "data-test": "mm-task-object",
              onClick: h[14] || (h[14] = (G) => g("raise"))
            }, [
              h[26] || (h[26] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(w.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, Bk)) : e.createCommentVNode("v-if", !0),
            c.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: m.value,
              "data-test": "mm-task-progress",
              onClick: h[15] || (h[15] = (G) => g("progress"))
            }, [
              h[27] || (h[27] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(w.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, Sk)) : e.createCommentVNode("v-if", !0),
            c.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: m.value,
              "data-test": "mm-task-complete",
              onClick: h[16] || (h[16] = (G) => g("complete"))
            }, [
              h[28] || (h[28] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(w.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, wk)) : e.createCommentVNode("v-if", !0),
            c.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: m.value,
              "data-test": "mm-task-change",
              onClick: h[17] || (h[17] = (G) => g("raise"))
            }, [
              h[29] || (h[29] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(w.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, Dk)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Av));
  }
}), Tk = /* @__PURE__ */ ke(Ck, [["__scopeId", "data-v-65cdd2a9"]]), Ik = ["aria-label"], Mk = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailDialog",
  props: {
    taskId: {},
    refreshSeq: { default: 0 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: r }) {
    const n = r, s = e.ref(null), u = e.ref(!1);
    let o = null;
    function i() {
      u.value && n("close"), u.value = !1;
    }
    function a(m) {
      m.key === "Escape" && !m.defaultPrevented && n("close");
    }
    return e.onMounted(() => {
      o = document.activeElement instanceof HTMLElement ? document.activeElement : null, document.addEventListener("keydown", a), e.nextTick(() => s.value?.focus({ preventScroll: !0 }));
    }), e.onBeforeUnmount(() => {
      document.removeEventListener("keydown", a), o?.isConnected && o.focus({ preventScroll: !0 });
    }), (m, d) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode(
        "div",
        {
          class: "mm-tdd-overlay",
          "data-test": "mm-task-dialog",
          onMousedown: d[3] || (d[3] = e.withModifiers((y) => u.value = !0, ["self"])),
          onMouseup: e.withModifiers(i, ["self"])
        },
        [
          e.createElementVNode("section", {
            ref_key: "box",
            ref: s,
            class: "mm-tdd",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": m.$t("任务详情"),
            tabindex: "-1"
          }, [
            e.createVNode(Tk, {
              "task-id": l.taskId,
              "refresh-seq": l.refreshSeq,
              "in-dialog": "",
              onClose: d[0] || (d[0] = (y) => n("close")),
              onChanged: d[1] || (d[1] = (y) => n("changed")),
              onRole: d[2] || (d[2] = (y) => n("role", y))
            }, null, 8, ["task-id", "refresh-seq"])
          ], 8, Ik)
        ],
        32
        /* NEED_HYDRATION */
      )
    ]));
  }
}), Ak = /* @__PURE__ */ ke(Mk, [["__scopeId", "data-v-669c4a70"]]), jk = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, zk = { class: "mm-pagehead" }, Lk = {
  key: 0,
  class: "ss-note danger"
}, Fk = { class: "mm-tasks__card" }, Pk = { class: "mm-tasks__main" }, Uk = {
  class: "mm-tasks__bar",
  "data-test": "mm-tasks-filters"
}, Ok = ["aria-label"], Rk = ["aria-selected", "title", "data-test", "onClick"], qk = ["disabled", "aria-label", "title"], Kk = {
  key: 0,
  class: "mm-tasks__hint",
  "data-test": "mm-tasks-due-hidden"
}, Hk = { class: "mm-fm-pop__field" }, Wk = ["placeholder", "aria-label"], Gk = { class: "mm-fm-pop__foot" }, Yk = ["aria-label"], Jk = ["aria-selected", "data-test", "onClick"], Qk = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Xk = { class: "mm-fm-pop__cap" }, Zk = ["aria-label"], xk = ["max", "aria-label"], eg = ["min", "aria-label"], tg = /* @__PURE__ */ e.defineComponent({
  __name: "TasksTab",
  emits: ["role"],
  setup(l, { expose: r, emit: n }) {
    const s = [
      { key: "received", title: t.t("我接收的"), hint: t.t("下发给我的部门、由我接收和执行的任务") },
      { key: "assigned", title: t.t("我分派的"), hint: t.t("我作为任务负责人确认下发的任务") },
      { key: "all", title: t.t("全部任务"), hint: t.t("我参与的项目里的全部任务") }
    ], u = {
      received: t.t("没有下发给你的任务"),
      all: t.t("你参与的项目里还没有任务"),
      assigned: t.t("你还没有下发过任务")
    }, o = [
      { key: "last7", label: t.t("近 7 天"), days: 7 },
      { key: "last30", label: t.t("近 30 天"), days: 30 },
      { key: "next7", label: t.t("未来 7 天"), days: -7 },
      { key: "next30", label: t.t("未来 30 天"), days: -30 },
      { key: "any", label: t.t("不限"), days: 0 }
    ];
    function i(O) {
      const H = o.find((C) => C.key === O);
      return H ? H.key === "any" ? { dueFrom: "", dueTo: "" } : jr(H.days) : null;
    }
    function a() {
      return { projectId: "", meetingId: "", name: "", assigneeId: "", ownerId: "", status: "", ...i("last7") };
    }
    const m = e.ref("all"), d = e.reactive(a()), y = e.ref([]), k = e.ref(""), p = e.ref(0), V = e.ref(!1), _ = e.ref(!1), v = e.ref(""), c = n, b = e.computed(() => ({ projects: R.value, ...zr(y.value, d) })), R = e.computed(() => {
      const O = /* @__PURE__ */ new Map();
      for (const H of y.value) {
        const C = O.get(H.projectId) ?? { id: H.projectId, label: H.projectName || H.projectId, count: 0 };
        C.count += 1, O.set(H.projectId, C);
      }
      return [...O.values()];
    }), A = e.computed(() => _t(y.value, d)), M = e.computed(() => !d.dueFrom && !d.dueTo ? 0 : _t(y.value, d, ["due"]).length - A.value.length), B = e.computed({
      get() {
        const O = o.find((H) => {
          const C = i(H.key);
          return C.dueFrom === d.dueFrom && C.dueTo === d.dueTo;
        });
        return O ? O.key : "custom";
      },
      set(O) {
        const H = i(O);
        H && Object.assign(d, H);
      }
    }), D = e.computed(() => {
      const O = o.find((se) => se.key === B.value);
      if (O) return O.label;
      const H = `${(/* @__PURE__ */ new Date()).getFullYear()}-`, C = (se) => se.startsWith(H) ? se.slice(H.length) : se;
      return `${d.dueFrom ? C(d.dueFrom) : "…"} ~ ${d.dueTo ? C(d.dueTo) : "…"}`;
    }), U = e.computed(() => JSON.stringify(d) !== JSON.stringify(a())), E = e.computed(() => V.value && !_.value ? t.t("加载中…") : y.value.length ? t.t("没有符合筛选条件的任务") : u[m.value]);
    function g() {
      Object.assign(d, a());
    }
    e.watch(b, (O) => {
      d.projectId && !O.projects.some((H) => H.id === d.projectId) && (d.projectId = ""), d.meetingId && !O.meetings.some((H) => H.id === d.meetingId) && (d.meetingId = ""), d.assigneeId && !O.assignees.some((H) => H.id === d.assigneeId) && (d.assigneeId = ""), d.ownerId && !O.owners.some((H) => H.id === d.ownerId) && (d.ownerId = ""), d.status && !O.statuses.some((H) => H.id === d.status) && (d.status = "");
    });
    let N = 0;
    async function f() {
      const O = ++N;
      V.value = !0;
      try {
        const H = await re("task.list", { view: m.value });
        if (O !== N) return;
        y.value = Array.isArray(H) ? H : [], _.value = !0, v.value = "";
      } catch (H) {
        O === N && (v.value = ce.errorMessage(H));
      } finally {
        O === N && (V.value = !1);
      }
    }
    async function T() {
      p.value += 1, await f();
    }
    e.watch(m, () => {
      f();
    });
    function q(O) {
      Nt.value = O, c("role", O);
    }
    e.watch(k, (O) => {
      O || q("");
    });
    function W() {
      const O = ze.value;
      O.tab !== "tasks" || O.link?.kind !== "task" || (k.value = O.link.id);
    }
    e.watch(() => ze.value.seq, W);
    let X = null, w = null, h = 0;
    function G() {
      X && clearTimeout(X), X = setTimeout(() => {
        X = null, h = Date.now(), T();
      }, 250);
    }
    function ie() {
      X || Date.now() - h < 800 || G();
    }
    r({ refresh: ie });
    let P = !1;
    return e.onMounted(async () => {
      W(), h = Date.now(), await T(), !P && (w = qe((O) => {
        O.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(O.scope) || G();
      }));
    }), e.onBeforeUnmount(() => {
      P = !0, w?.(), w = null, X && clearTimeout(X), Nt.value = "";
    }), (O, H) => (e.openBlock(), e.createElementBlock("div", jk, [
      e.createElementVNode("header", zk, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(O.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(O.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        )
      ]),
      v.value ? (e.openBlock(), e.createElementBlock("p", Lk, [
        H[13] || (H[13] = e.createElementVNode(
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
      e.createElementVNode("section", Fk, [
        e.createElementVNode("div", Pk, [
          e.createCommentVNode(`
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        `),
          e.createElementVNode("div", Uk, [
            e.createElementVNode("div", {
              class: "mm-seg",
              role: "tablist",
              "aria-label": O.$t("任务视图")
            }, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(s, (C) => e.createElementVNode("button", {
                  key: C.key,
                  type: "button",
                  role: "tab",
                  "aria-selected": m.value === C.key,
                  class: e.normalizeClass({ on: m.value === C.key }),
                  title: C.hint,
                  "data-test": `mm-tasks-view-${C.key}`,
                  onClick: (se) => m.value = C.key
                }, e.toDisplayString(C.title), 11, Rk)),
                64
                /* STABLE_FRAGMENT */
              ))
            ], 8, Ok),
            e.createVNode(We, {
              modelValue: d.projectId,
              "onUpdate:modelValue": H[0] || (H[0] = (C) => d.projectId = C),
              label: O.$t("项目"),
              options: b.value.projects,
              "data-test": "mm-tasks-project"
            }, null, 8, ["modelValue", "label", "options"]),
            e.createVNode(We, {
              modelValue: d.meetingId,
              "onUpdate:modelValue": H[1] || (H[1] = (C) => d.meetingId = C),
              label: O.$t("会议"),
              options: b.value.meetings,
              disabled: !b.value.meetings.length,
              "data-test": "mm-tasks-meeting"
            }, null, 8, ["modelValue", "label", "options", "disabled"]),
            e.createVNode(We, {
              modelValue: d.ownerId,
              "onUpdate:modelValue": H[2] || (H[2] = (C) => d.ownerId = C),
              label: O.$t("派发人"),
              options: b.value.owners,
              disabled: !b.value.owners.length,
              hint: O.$t("任务负责人（确认方案、把任务派发出去的人）"),
              "data-test": "mm-tasks-owner"
            }, null, 8, ["modelValue", "label", "options", "disabled", "hint"]),
            U.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link mm-tasks__reset",
              "data-test": "mm-tasks-reset",
              onClick: g
            }, [
              H[14] || (H[14] = e.createElementVNode(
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
                e.toDisplayString(O.$t("重置")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            H[15] || (H[15] = e.createElementVNode(
              "span",
              { class: "grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-icon-btn",
              disabled: V.value,
              "aria-label": O.$t("刷新"),
              title: O.$t("刷新"),
              onClick: T
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(V.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, qk)
          ]),
          M.value ? (e.openBlock(), e.createElementBlock("p", Kk, [
            H[16] || (H[16] = e.createElementVNode(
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
              e.toDisplayString(O.$t("另有 {n} 项任务的截止日期不在所选范围", { n: M.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                "data-test": "mm-tasks-due-clear",
                onClick: H[3] || (H[3] = (C) => B.value = "any")
              },
              e.toDisplayString(O.$t("不限日期")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createVNode(hp, {
            tasks: A.value,
            "selected-id": k.value,
            actions: "",
            "empty-text": E.value,
            onSelect: H[10] || (H[10] = (C) => k.value = C.id),
            onView: H[11] || (H[11] = (C) => k.value = C.id)
          }, {
            "head-title": e.withCtx(() => [
              e.createVNode(We, {
                variant: "head",
                label: O.$t("任务"),
                active: !!d.name.trim(),
                value: d.name.trim(),
                "data-test": "mm-tasks-name-filter"
              }, {
                default: e.withCtx(() => [
                  e.createElementVNode("label", Hk, [
                    H[17] || (H[17] = e.createElementVNode(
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
                      "onUpdate:modelValue": H[4] || (H[4] = (C) => d.name = C),
                      type: "search",
                      placeholder: O.$t("任务名称（支持模糊匹配）"),
                      "aria-label": O.$t("任务名称"),
                      "data-test": "mm-tasks-name"
                    }, null, 8, Wk), [
                      [e.vModelText, d.name]
                    ])
                  ]),
                  e.createElementVNode("p", Gk, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(O.$t("连续片段、空格分开的几个词、按顺序出现的字都能找到")),
                      1
                      /* TEXT */
                    ),
                    d.name ? (e.openBlock(), e.createElementBlock(
                      "button",
                      {
                        key: 0,
                        type: "button",
                        class: "ss-link",
                        "data-test": "mm-tasks-name-clear",
                        onClick: H[5] || (H[5] = (C) => d.name = "")
                      },
                      e.toDisplayString(O.$t("清除")),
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
                modelValue: d.assigneeId,
                "onUpdate:modelValue": H[6] || (H[6] = (C) => d.assigneeId = C),
                variant: "head",
                label: O.$t("部门负责人"),
                options: b.value.assignees,
                hint: O.$t("部门负责人（接收并执行任务的人）"),
                "data-test": "mm-tasks-assignee"
              }, null, 8, ["modelValue", "label", "options", "hint"])
            ]),
            "head-due": e.withCtx(() => [
              e.createVNode(We, {
                variant: "head",
                label: O.$t("截止"),
                active: !!(d.dueFrom || d.dueTo),
                value: D.value,
                "data-test": "mm-tasks-due"
              }, {
                default: e.withCtx(({ close: C }) => [
                  e.createElementVNode("ul", {
                    class: "mm-fm-pop__list",
                    role: "listbox",
                    "aria-label": O.$t("截止日期范围")
                  }, [
                    (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o, (se) => e.createElementVNode("li", {
                        key: se.key
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          role: "option",
                          class: e.normalizeClass(["mm-fm-pop__opt", { on: B.value === se.key }]),
                          "aria-selected": B.value === se.key,
                          "data-test": `mm-tasks-due-preset-${se.key}`,
                          onClick: ($) => {
                            B.value = se.key, C();
                          }
                        }, [
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(se.label),
                            1
                            /* TEXT */
                          ),
                          B.value === se.key ? (e.openBlock(), e.createElementBlock("i", Qk)) : e.createCommentVNode("v-if", !0)
                        ], 10, Jk)
                      ])),
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ], 8, Yk),
                  H[18] || (H[18] = e.createElementVNode(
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
                    Xk,
                    e.toDisplayString(B.value === "custom" ? O.$t("自定义（已选）") : O.$t("自定义")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("div", {
                    class: "mm-fm-pop__range",
                    role: "group",
                    "aria-label": O.$t("截止日期范围")
                  }, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": H[7] || (H[7] = (se) => d.dueFrom = se),
                      type: "date",
                      max: d.dueTo || void 0,
                      "aria-label": O.$t("开始日期"),
                      "data-test": "mm-tasks-due-from"
                    }, null, 8, xk), [
                      [e.vModelText, d.dueFrom]
                    ]),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(O.$t("至")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": H[8] || (H[8] = (se) => d.dueTo = se),
                      type: "date",
                      min: d.dueFrom || void 0,
                      "aria-label": O.$t("结束日期"),
                      "data-test": "mm-tasks-due-to"
                    }, null, 8, eg), [
                      [e.vModelText, d.dueTo]
                    ])
                  ], 8, Zk)
                ]),
                _: 1
                /* STABLE */
              }, 8, ["label", "active", "value"])
            ]),
            "head-status": e.withCtx(() => [
              e.createVNode(We, {
                modelValue: d.status,
                "onUpdate:modelValue": H[9] || (H[9] = (C) => d.status = C),
                variant: "head",
                label: O.$t("状态"),
                options: b.value.statuses,
                "data-test": "mm-tasks-status"
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            _: 1
            /* STABLE */
          }, 8, ["tasks", "selected-id", "empty-text"])
        ])
      ]),
      k.value ? (e.openBlock(), e.createBlock(Ak, {
        key: k.value,
        "task-id": k.value,
        "refresh-seq": p.value,
        onClose: H[12] || (H[12] = (C) => k.value = ""),
        onChanged: T,
        onRole: q
      }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), lg = /* @__PURE__ */ ke(tg, [["__scopeId", "data-v-85404b27"]]), ng = { day: 30, week: 12, month: 4 }, ag = 864e5;
function et(l) {
  const r = new Date(l);
  return new Date(r.getFullYear(), r.getMonth(), r.getDate()).getTime();
}
function og(l) {
  const r = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(l || ""));
  if (!r) return null;
  const n = new Date(Number(r[1]), Number(r[2]) - 1, Number(r[3])).getTime();
  return Number.isFinite(n) ? n : null;
}
function Ae(l, r) {
  const n = new Date(l);
  return new Date(n.getFullYear(), n.getMonth(), n.getDate() + r).getTime();
}
function bl(l, r) {
  return Math.round((r - l) / ag);
}
function sg(l) {
  return l.status === "done" ? "ok" : l.objection && l.objection.stage !== "resolved" ? "warn" : l.overdue ? "bad" : l.status === "to_accept" ? "muted" : "brand";
}
function rg(l, r) {
  const n = new Date(l);
  if (r === "month") return new Date(n.getFullYear(), n.getMonth(), 1).getTime();
  const s = (n.getDay() + 6) % 7;
  return Ae(et(l), -s);
}
function ig(l, r) {
  const n = new Date(l);
  if (r === "month") return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime();
  const s = (7 - (n.getDay() + 6) % 7) % 7;
  return Ae(et(l), s);
}
function hl(l, r, n, s) {
  const u = et(n), o = r.filter((v) => v.status !== "cancelled"), i = (v) => {
    const c = et(v.createdAt || n), b = og(v.due);
    let R = b !== null ? Ae(b, 1) : Math.max(Ae(u, 1), Ae(c, 1));
    R <= c && (R = Ae(c, 1));
    const A = v.status === "done" && v.doneAt ? et(v.doneAt) : void 0, M = v.overdue && b !== null && v.status !== "done" && u >= R ? Ae(u, 1) : void 0;
    return { id: v.id, title: v.title, start: c, end: R, noDue: b === null, doneDay: A, lateUntil: M, percent: Math.max(0, Math.min(100, Math.round(v.percent || 0))), tone: sg(v), task: v };
  }, a = (v, c) => v.start - c.start || v.end - c.end || v.title.localeCompare(c.title), m = (v, c) => {
    const b = c.map(i).sort(a), R = [
      ...b.flatMap((A) => [A.start, A.end, ...A.lateUntil ? [A.lateUntil] : []]),
      ...v ? [v.day, Ae(v.day, 1)] : []
    ];
    return {
      meeting: v,
      tasks: b,
      span: b.length ? { start: Math.min(...R), end: Math.max(...R) } : null,
      done: c.filter((A) => A.status === "done").length,
      overdue: c.filter((A) => A.overdue && A.status !== "done").length
    };
  }, d = new Set(l.map((v) => v.id)), y = [...l].sort((v, c) => v.time - c.time || v.title.localeCompare(c.title)).map((v) => m({ ...v, day: et(v.time) }, o.filter((c) => c.meetingId === v.id))), k = o.filter((v) => !d.has(v.meetingId));
  k.length && y.push(m(null, k));
  const p = [u, Ae(u, 1), ...y.flatMap((v) => [...v.span ? [v.span.start, v.span.end] : [], ...v.meeting ? [v.meeting.day] : []])], V = rg(Ae(Math.min(...p), -2), s), _ = ig(Ae(Math.max(...p), 3), s);
  return { from: V, to: _, days: bl(V, _), today: u, groups: y };
}
function cg(l, r, n) {
  const s = hl(l, r, n, "day");
  return s.days <= 50 ? "day" : s.days <= 220 ? "week" : "month";
}
function dg(l, r) {
  const n = [];
  let s = l;
  for (; s < r; ) {
    const u = new Date(s), o = Math.min(new Date(u.getFullYear(), u.getMonth() + 1, 1).getTime(), r);
    n.push({ start: s, end: o, label: `${u.getFullYear()}-${String(u.getMonth() + 1).padStart(2, "0")}` }), s = o;
  }
  return n;
}
function mg(l, r, n) {
  if (n === "month") return [];
  const s = [];
  for (let u = l; u < r; u = Ae(u, n === "day" ? 1 : 7)) {
    const o = new Date(u);
    s.push(n === "day" ? { at: u, label: String(o.getDate()), weekend: o.getDay() === 0 || o.getDay() === 6 } : { at: u, label: `${o.getMonth() + 1}/${o.getDate()}` });
  }
  return s;
}
const ug = {
  class: "mm-gantt",
  "data-test": "mm-gantt"
}, pg = { class: "mm-gantt__bar" }, vg = {
  class: "ss-muted",
  "data-test": "mm-gantt-summary"
}, kg = ["aria-label"], gg = ["aria-label"], yg = ["aria-selected", "data-test", "onClick"], fg = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-gantt-empty"
}, $g = { class: "mm-gantt__row head" }, Ng = { class: "mm-gantt__label head" }, Vg = { class: "mm-gantt__track head" }, Eg = { class: "mm-gantt__months" }, bg = {
  key: 0,
  class: "mm-gantt__ticks"
}, hg = { class: "mm-gantt__body" }, _g = ["title"], Bg = ["data-test"], Sg = { class: "mm-gantt__label" }, wg = ["aria-expanded", "aria-label", "disabled", "onClick"], Dg = ["title", "onClick"], Cg = {
  key: 1,
  class: "mm-gantt__name static"
}, Tg = { class: "mm-gantt__track" }, Ig = ["title", "aria-label"], Mg = ["data-test"], Ag = { class: "mm-gantt__label" }, jg = ["title", "onClick"], zg = { class: "mm-gantt__track" }, Lg = ["title", "aria-label", "data-test", "onClick"], Fg = ["title", "data-test"], Pg = ["title"], gt = 260, Ug = /* @__PURE__ */ e.defineComponent({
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
    ], s = () => r.now ?? Date.now(), u = e.ref(cg(r.meetings, r.tasks, s())), o = e.computed(() => hl(r.meetings, r.tasks, s(), u.value)), i = e.computed(() => ng[u.value]), a = e.computed(() => o.value.days * i.value), m = e.computed(() => dg(o.value.from, o.value.to)), d = e.computed(() => mg(o.value.from, o.value.to, u.value)), y = (g) => bl(o.value.from, g) * i.value, k = e.computed(() => r.tasks.filter((g) => g.status !== "cancelled")), p = e.computed(() => k.value.length), V = e.computed(() => k.value.filter((g) => g.status === "done").length), _ = e.computed(() => k.value.filter((g) => g.overdue && g.status !== "done").length), v = e.reactive(/* @__PURE__ */ new Set()), c = (g) => g.meeting?.id || "__other", b = (g) => g.tasks.length > 0 && !v.has(c(g));
    function R(g) {
      const N = c(g);
      v.has(N) ? v.delete(N) : v.add(N);
    }
    function A(g) {
      return g === "failed" ? "bad" : g === "dispatched" || g === "ended" ? "ok" : "brand";
    }
    function M(g) {
      return g.task.status === "done" ? ht(g.task) : `${g.percent}% · ${ht(g.task)}`;
    }
    function B(g) {
      const N = [
        g.title,
        t.t("负责人 {name}", { name: [g.task.assigneeName, g.task.deptName].filter(Boolean).join(" · ") }),
        t.t("下发 {d}", { d: Ge(g.task.createdAt) }) + " · " + (g.noDue ? t.t("没有截止日") : t.t("截止 {d}", { d: g.task.due })),
        `${M(g)}${g.task.overdue && g.task.status !== "done" ? ` · ${t.t("逾期 {n} 天", { n: g.task.overdueDays })}` : ""}`
      ];
      return g.doneDay !== void 0 && N.push(t.t("完成于 {d}", { d: Ge(g.task.doneAt) })), N.join(`
`);
    }
    const D = e.ref(null);
    function U(g = !1) {
      const N = D.value;
      if (!N) return;
      const f = typeof getComputedStyle == "function" && getComputedStyle(N).direction === "rtl", T = Math.max(0, y(o.value.today) - (N.clientWidth - gt) / 3) * (f ? -1 : 1);
      g && typeof N.scrollTo == "function" ? N.scrollTo({ left: T, behavior: "smooth" }) : N.scrollLeft = T;
    }
    function E(g) {
      u.value = g, e.nextTick(() => U());
    }
    return e.onMounted(() => {
      e.nextTick(() => U());
    }), e.watch(D, (g) => {
      g && e.nextTick(() => U());
    }), (g, N) => (e.openBlock(), e.createElementBlock("div", ug, [
      e.createElementVNode("div", pg, [
        e.createElementVNode(
          "span",
          vg,
          e.toDisplayString(g.$t("{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）", { m: l.meetings.length, t: p.value, d: V.value, o: _.value })),
          1
          /* TEXT */
        ),
        N[9] || (N[9] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("ul", {
          class: "mm-gantt__legend",
          "aria-label": g.$t("图例")
        }, [
          e.createElementVNode("li", null, [
            N[1] || (N[1] = e.createElementVNode(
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
              e.toDisplayString(g.$t("会议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            N[2] || (N[2] = e.createElementVNode(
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
              e.toDisplayString(g.$t("进行中")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            N[3] || (N[3] = e.createElementVNode(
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
              e.toDisplayString(g.$t("待接收")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            N[4] || (N[4] = e.createElementVNode(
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
              e.toDisplayString(g.$t("已完成")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            N[5] || (N[5] = e.createElementVNode(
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
              e.toDisplayString(g.$t("异议处理中")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            N[6] || (N[6] = e.createElementVNode(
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
              e.toDisplayString(g.$t("逾期")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            N[7] || (N[7] = e.createElementVNode(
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
              e.toDisplayString(g.$t("今天")),
              1
              /* TEXT */
            )
          ])
        ], 8, kg),
        e.createElementVNode("div", {
          class: "mm-gantt__scale",
          role: "tablist",
          "aria-label": g.$t("时间刻度")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n, (f) => e.createElementVNode("button", {
              key: f.key,
              type: "button",
              role: "tab",
              "aria-selected": u.value === f.key,
              class: e.normalizeClass({ on: u.value === f.key }),
              "data-test": `mm-gantt-scale-${f.key}`,
              onClick: (T) => E(f.key)
            }, e.toDisplayString(f.label), 11, yg)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, gg),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-gantt-today",
          onClick: N[0] || (N[0] = (f) => U(!0))
        }, [
          N[8] || (N[8] = e.createElementVNode(
            "i",
            { class: "ri-focus-3-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(g.$t("回到今天")),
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
          style: e.normalizeStyle({ "--lw": `${gt}px`, "--cw": `${a.value}px`, "--px": `${i.value}px` })
        },
        [
          e.createElementVNode(
            "div",
            {
              class: "mm-gantt__inner",
              style: e.normalizeStyle({ width: `${gt + a.value}px` })
            },
            [
              e.createCommentVNode(" 表头：月份 + 刻度（滚动时贴顶） "),
              e.createElementVNode("div", $g, [
                e.createElementVNode(
                  "div",
                  Ng,
                  e.toDisplayString(g.$t("会议 / 任务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Vg, [
                  e.createElementVNode("div", Eg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(m.value, (f) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: f.start,
                          style: e.normalizeStyle({ insetInlineStart: `${y(f.start)}px`, width: `${y(f.end) - y(f.start)}px` })
                        },
                        e.toDisplayString(f.label),
                        5
                        /* TEXT, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ]),
                  d.value.length ? (e.openBlock(), e.createElementBlock("div", bg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(d.value, (f) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: f.at,
                          class: e.normalizeClass({ we: f.weekend, today: f.at === o.value.today }),
                          style: e.normalizeStyle({ insetInlineStart: `${y(f.at)}px`, width: `${u.value === "day" ? i.value : i.value * 7}px` })
                        },
                        e.toDisplayString(f.label),
                        7
                        /* TEXT, CLASS, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("div", hg, [
                e.createElementVNode("div", {
                  class: "mm-gantt__today",
                  style: e.normalizeStyle({ insetInlineStart: `${gt + y(o.value.today) + i.value / 2}px` }),
                  title: g.$t("今天"),
                  "aria-hidden": "true"
                }, null, 12, _g),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(o.value.groups, (f) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: f.meeting?.id || "__other"
                    },
                    [
                      e.createCommentVNode(" 会议行：菱形 = 开会那天；浅色条 = 这场会派出去的任务从头到尾的时间段 "),
                      e.createElementVNode("div", {
                        class: "mm-gantt__row meeting",
                        "data-test": `mm-gantt-m-${f.meeting?.id || "other"}`
                      }, [
                        e.createElementVNode("div", Sg, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-gantt__fold",
                            "aria-expanded": b(f),
                            "aria-label": b(f) ? g.$t("收起") : g.$t("展开"),
                            disabled: !f.tasks.length,
                            onClick: (T) => R(f)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(b(f) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, wg),
                          f.meeting ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "mm-gantt__name",
                            title: g.$t("打开会议：{t}", { t: f.meeting.title }),
                            onClick: (T) => e.unref(Ce)({ kind: "meeting", id: f.meeting.id })
                          }, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(f.meeting.title),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("small", null, [
                              e.createTextVNode(
                                e.toDisplayString(e.unref(Ge)(f.meeting.time)) + " · " + e.toDisplayString(e.unref(Dt)[f.meeting.status] || f.meeting.status),
                                1
                                /* TEXT */
                              ),
                              f.tasks.length ? (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 0 },
                                [
                                  e.createTextVNode(
                                    " · " + e.toDisplayString(g.$t("{d}/{n} 项完成", { d: f.done, n: f.tasks.length })),
                                    1
                                    /* TEXT */
                                  )
                                ],
                                64
                                /* STABLE_FRAGMENT */
                              )) : e.createCommentVNode("v-if", !0)
                            ])
                          ], 8, Dg)) : (e.openBlock(), e.createElementBlock("span", Cg, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(g.$t("其他任务")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(g.$t("不属于上面任何一场会议")) + " · " + e.toDisplayString(g.$t("{d}/{n} 项完成", { d: f.done, n: f.tasks.length })),
                              1
                              /* TEXT */
                            )
                          ]))
                        ]),
                        e.createElementVNode("div", Tg, [
                          f.span ? (e.openBlock(), e.createElementBlock(
                            "i",
                            {
                              key: 0,
                              class: "mm-gantt__span",
                              style: e.normalizeStyle({ insetInlineStart: `${y(f.span.start)}px`, width: `${y(f.span.end) - y(f.span.start)}px` }),
                              "aria-hidden": "true"
                            },
                            null,
                            4
                            /* STYLE */
                          )) : e.createCommentVNode("v-if", !0),
                          f.meeting ? (e.openBlock(), e.createElementBlock("i", {
                            key: 1,
                            class: e.normalizeClass(["mm-gantt__dia", A(f.meeting.status)]),
                            style: e.normalizeStyle({ insetInlineStart: `${y(f.meeting.day) + i.value / 2}px` }),
                            title: `${f.meeting.title} · ${e.unref(xe)(f.meeting.time)}`,
                            role: "img",
                            "aria-label": g.$t("{t}，{d} 开会", { t: f.meeting.title, d: e.unref(Ge)(f.meeting.time) })
                          }, null, 14, Ig)) : e.createCommentVNode("v-if", !0)
                        ])
                      ], 8, Bg),
                      e.createCommentVNode(" 任务行 "),
                      b(f) ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        e.renderList(f.tasks, (T) => (e.openBlock(), e.createElementBlock("div", {
                          key: T.id,
                          class: "mm-gantt__row task",
                          "data-test": `mm-gantt-t-${T.id}`
                        }, [
                          e.createElementVNode("div", Ag, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-gantt__name task",
                              title: g.$t("打开任务：{t}", { t: T.title }),
                              onClick: (q) => e.unref(Ce)({ kind: "task", id: T.id })
                            }, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(T.title),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("small", null, [
                                e.createTextVNode(
                                  e.toDisplayString(T.task.assigneeName),
                                  1
                                  /* TEXT */
                                ),
                                T.task.deptName ? (e.openBlock(), e.createElementBlock(
                                  e.Fragment,
                                  { key: 0 },
                                  [
                                    e.createTextVNode(
                                      " · " + e.toDisplayString(T.task.deptName),
                                      1
                                      /* TEXT */
                                    )
                                  ],
                                  64
                                  /* STABLE_FRAGMENT */
                                )) : e.createCommentVNode("v-if", !0)
                              ])
                            ], 8, jg)
                          ]),
                          e.createElementVNode("div", zg, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: e.normalizeClass(["mm-gantt__task", [T.tone, { nodue: T.noDue }]]),
                              style: e.normalizeStyle({ insetInlineStart: `${y(T.start)}px`, width: `${Math.max(i.value, y(T.end) - y(T.start))}px` }),
                              title: B(T),
                              "aria-label": B(T),
                              "data-test": `mm-gantt-bar-${T.id}`,
                              onClick: (q) => e.unref(Ce)({ kind: "task", id: T.id })
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: "fill",
                                  style: e.normalizeStyle({ width: `${T.percent}%` }),
                                  "aria-hidden": "true"
                                },
                                null,
                                4
                                /* STYLE */
                              )
                            ], 14, Lg),
                            T.lateUntil ? (e.openBlock(), e.createElementBlock("i", {
                              key: 0,
                              class: "mm-gantt__late",
                              style: e.normalizeStyle({ insetInlineStart: `${y(T.end)}px`, width: `${y(T.lateUntil) - y(T.end)}px` }),
                              title: g.$t("逾期 {n} 天", { n: T.task.overdueDays }),
                              "data-test": `mm-gantt-late-${T.id}`
                            }, null, 12, Fg)) : e.createCommentVNode("v-if", !0),
                            T.doneDay !== void 0 ? (e.openBlock(), e.createElementBlock("i", {
                              key: 1,
                              class: "mm-gantt__done",
                              style: e.normalizeStyle({ insetInlineStart: `${y(T.doneDay) + i.value / 2}px` }),
                              title: g.$t("完成于 {d}", { d: e.unref(Ge)(T.task.doneAt) }),
                              "aria-hidden": "true"
                            }, null, 12, Pg)) : e.createCommentVNode("v-if", !0),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-gantt__pct", T.tone]),
                                style: e.normalizeStyle({ insetInlineStart: `${Math.max(y(T.end), T.lateUntil ? y(T.lateUntil) : 0) + 6}px` })
                              },
                              e.toDisplayString(M(T)),
                              7
                              /* TEXT, CLASS, STYLE */
                            )
                          ])
                        ], 8, Mg))),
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
        fg,
        e.toDisplayString(g.$t("这个项目还没有会议和任务")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Og = /* @__PURE__ */ ke(Ug, [["__scopeId", "data-v-48979b6d"]]), Rg = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, qg = { class: "mm-rv__head" }, Kg = { class: "mm-rv__meta" }, Hg = { key: 0 }, Wg = { key: 1 }, Gg = {
  key: 2,
  class: "ok"
}, Yg = ["aria-label"], Jg = { key: 0 }, Qg = { class: "mm-rv__hint" }, Xg = ["innerHTML"], Zg = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(l) {
    const r = l, n = e.computed(() => r.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), s = e.computed(() => Tt.renderMarkdown(r.report.markdown || ""));
    return (u, o) => (e.openBlock(), e.createElementBlock("article", Rg, [
      e.createElementVNode("header", qg, [
        e.createElementVNode("div", Kg, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(l.report.kind === "summary" ? u.$t("项目总结报告") : u.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          l.report.periodFrom && l.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            Hg,
            e.toDisplayString(u.$t("统计区间 {a} ~ {b}", { a: e.unref(jt)(l.report.periodFrom), b: e.unref(jt)(l.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("生成于 {t}", { t: e.unref(Re)(l.report.generatedAt) })),
            1
            /* TEXT */
          ),
          l.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Wg,
            e.toDisplayString(u.$t("修改于 {t}", { t: e.unref(Re)(l.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          l.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Gg,
            e.toDisplayString(u.$t("{who} 于 {t} 审核通过", { who: l.approverName || "—", t: e.unref(Re)(l.report.approvedAt) })),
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
              e.toDisplayString(e.unref(Oe)(n.value.completionRate)) + "%",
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
          n.value.cancelled ? (e.openBlock(), e.createElementBlock("li", Jg, [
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
        ], 8, Yg),
        e.createElementVNode("p", Qg, [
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
        innerHTML: s.value
      }, null, 8, Xg)
    ]));
  }
}), _l = /* @__PURE__ */ ke(Zg, [["__scopeId", "data-v-776da457"]]), xg = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, ey = { class: "mm-prp__bar" }, ty = { class: "ss-muted" }, ly = ["disabled"], ny = {
  key: 0,
  class: "ss-note warn"
}, ay = {
  key: 1,
  class: "ss-note danger"
}, oy = {
  key: 2,
  class: "ss-empty"
}, sy = { class: "mm-prp__stack" }, ry = ["disabled", "aria-label"], iy = ["aria-label"], cy = ["tabindex", "aria-selected", "data-id", "data-test", "onClick"], dy = ["disabled", "aria-label"], my = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = be.useNotificationStore(), o = e.ref(!1), i = e.ref(""), a = e.ref(0), m = e.ref(""), d = e.ref(null);
    let y = null;
    const k = e.computed(() => {
      const E = [...n.project.weeklyReports ?? []];
      return d.value && !E.some((g) => g.id === d.value.id) && E.push(d.value), E.sort((g, N) => N.generatedAt - g.generatedAt);
    }), p = e.computed(() => k.value.find((E) => E.id === m.value) ?? k.value[0] ?? null), V = e.computed(() => ye.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [n.project.id, n.focusReportId], () => {
      m.value = n.focusReportId && k.value.some((E) => E.id === n.focusReportId) ? n.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => n.project.id, () => {
      d.value = null, i.value = "";
    });
    const _ = e.ref(null), v = e.reactive({ left: !1, right: !1 });
    function c() {
      const E = _.value;
      if (!E) {
        v.left = !1, v.right = !1;
        return;
      }
      const g = E.scrollWidth - E.clientWidth, N = Math.abs(E.scrollLeft), f = getComputedStyle(E).direction === "rtl", T = N <= 1, q = N >= g - 1;
      v.left = g > 1 && (f ? !q : !T), v.right = g > 1 && (f ? !T : !q);
    }
    function b(E) {
      const g = _.value;
      g && g.scrollBy({ left: E * Math.max(160, g.clientWidth * 0.8), behavior: "smooth" });
    }
    function R(E) {
      const g = _.value;
      !g || g.scrollWidth <= g.clientWidth || Math.abs(E.deltaY) <= Math.abs(E.deltaX) || (g.scrollLeft += E.deltaY, E.preventDefault());
    }
    function A(E) {
      e.nextTick(() => {
        _.value?.querySelector(`[data-id="${CSS.escape(E)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    }
    function M(E) {
      m.value = E, A(E);
    }
    function B(E) {
      const g = k.value;
      if (!g.length) return;
      const N = _.value ? getComputedStyle(_.value).direction === "rtl" : !1, f = Math.max(0, g.findIndex((q) => q.id === p.value?.id));
      let T = f;
      if (E.key === "ArrowRight") T = N ? f - 1 : f + 1;
      else if (E.key === "ArrowLeft") T = N ? f + 1 : f - 1;
      else if (E.key === "Home") T = 0;
      else if (E.key === "End") T = g.length - 1;
      else return;
      E.preventDefault(), T = Math.max(0, Math.min(g.length - 1, T)), M(g[T].id), e.nextTick(() => _.value?.querySelector(`[data-id="${CSS.escape(g[T].id)}"]`)?.focus());
    }
    const D = typeof ResizeObserver < "u" ? new ResizeObserver(() => c()) : null;
    e.watch(_, (E, g) => {
      g && D?.unobserve(g), E && D?.observe(E), c();
    }), e.onMounted(c), e.watch(() => k.value.length, () => {
      e.nextTick(c);
    }), e.watch(() => p.value?.id, (E) => {
      E && A(E);
    });
    async function U() {
      o.value = !0, i.value = "", a.value = 0;
      const E = Date.now();
      y = setInterval(() => {
        a.value = Math.floor((Date.now() - E) / 1e3);
      }, 1e3);
      try {
        const g = await re("project.report.generate", { id: n.project.id });
        g?.id && (d.value = g, m.value = g.id), u.success(t.t("进度报告已生成")), s("changed");
      } catch (g) {
        i.value = ce.errorMessage(g);
      } finally {
        o.value = !1, y && clearInterval(y), y = null;
      }
    }
    return e.onBeforeUnmount(() => {
      y && clearInterval(y), D?.disconnect();
    }), (E, g) => (e.openBlock(), e.createElementBlock("div", xg, [
      e.createElementVNode("div", ey, [
        e.createElementVNode(
          "p",
          ty,
          e.toDisplayString(l.canGenerate ? E.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: V.value }) : E.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: V.value })),
          1
          /* TEXT */
        ),
        g[2] || (g[2] = e.createElementVNode(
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
          onClick: U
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
            e.toDisplayString(o.value ? E.$t("生成中… {s} 秒", { s: a.value }) : E.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, ly)) : e.createCommentVNode("v-if", !0)
      ]),
      o.value && a.value > 60 ? (e.openBlock(), e.createElementBlock("p", ny, [
        g[3] || (g[3] = e.createElementVNode(
          "i",
          { class: "ri-time-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(E.$t("比平时慢，模型还在写叙述；数字已由系统算好，模型不可用时会用模板兜底。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("p", ay, [
        g[4] || (g[4] = e.createElementVNode(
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
      k.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          e.createCommentVNode(" 上下结构（2026-12-02）：上面一行日期卡片，超出一行左右滚动选择；下面是选中的报告 "),
          e.createElementVNode("div", sy, [
            e.createElementVNode(
              "div",
              {
                class: e.normalizeClass(["mm-prp__strip", { overflow: v.left || v.right }])
              },
              [
                v.left || v.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !v.left,
                  "aria-label": E.$t("向左滚动"),
                  "data-test": "mm-report-prev",
                  onClick: g[0] || (g[0] = (N) => b(-1))
                }, [...g[5] || (g[5] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-left-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, ry)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  ref_key: "listEl",
                  ref: _,
                  class: "mm-prp__list",
                  role: "listbox",
                  "aria-orientation": "horizontal",
                  "aria-label": E.$t("进度报告列表"),
                  onScrollPassive: c,
                  onWheel: R,
                  onKeydown: B
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(k.value, (N) => (e.openBlock(), e.createElementBlock("li", {
                      key: N.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        tabindex: N.id === p.value?.id ? 0 : -1,
                        "aria-selected": N.id === p.value?.id,
                        class: e.normalizeClass({ on: N.id === p.value?.id }),
                        "data-id": N.id,
                        "data-test": `mm-report-${N.id}`,
                        onClick: (f) => M(N.id)
                      }, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(N.periodFrom && N.periodTo ? `${e.unref(Ge)(N.periodFrom)} ~ ${e.unref(Ge)(N.periodTo)}` : e.unref(Re)(N.generatedAt)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(E.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Oe)(N.stats?.completionRate), n: N.stats?.overdue ?? 0 })),
                          1
                          /* TEXT */
                        )
                      ], 10, cy)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, iy),
                v.left || v.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !v.right,
                  "aria-label": E.$t("向右滚动"),
                  "data-test": "mm-report-next",
                  onClick: g[1] || (g[1] = (N) => b(1))
                }, [...g[6] || (g[6] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, dy)) : e.createCommentVNode("v-if", !0)
              ],
              2
              /* CLASS */
            ),
            p.value ? (e.openBlock(), e.createBlock(_l, {
              key: 0,
              report: p.value
            }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
          ])
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        oy,
        e.toDisplayString(E.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), uy = /* @__PURE__ */ ke(my, [["__scopeId", "data-v-04251c77"]]), py = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, vy = {
  key: 0,
  class: "ss-note danger"
}, ky = {
  key: 1,
  class: "ss-empty"
}, gy = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, yy = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, fy = ["disabled"], $y = {
  key: 0,
  class: "ss-note info"
}, Ny = {
  key: 1,
  class: "mm-psm__bar"
}, Vy = { class: "ss-muted" }, Ey = ["disabled"], by = ["disabled"], hy = ["disabled"], _y = { class: "ss-muted" }, By = ["disabled"], Sy = ["disabled"], wy = {
  key: 2,
  class: "ss-note info"
}, Dy = {
  key: 3,
  class: "ss-note ok"
}, Cy = ["aria-label"], Ty = /* @__PURE__ */ e.defineComponent({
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
    const n = l, s = r, u = Le.useDialog(), o = be.useNotificationStore(), i = e.ref(!1), a = e.ref(""), m = e.ref(""), d = e.ref(!1), y = e.ref(""), k = e.ref(Date.now());
    let p = null;
    const V = e.computed(() => n.project.summary ?? null), _ = e.computed(() => n.members?.find((B) => B.id === V.value?.approvedBy)?.name || ""), v = e.computed(() => {
      const B = n.project.closeCheck?.at, D = B ? Math.max(0, Math.floor((k.value - B) / 1e3)) : 0;
      return B ? D > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(D / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: D }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => n.project.id, () => {
      d.value = !1, m.value = "";
    }), e.onMounted(() => {
      p = setInterval(() => {
        k.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      p && clearInterval(p);
    });
    async function c(B, D, U, E) {
      i.value = !0, a.value = B, m.value = "";
      try {
        return await re(D, U), o.success(E), s("changed"), !0;
      } catch (g) {
        return m.value = ce.errorMessage(g), !1;
      } finally {
        i.value = !1, a.value = "";
      }
    }
    function b() {
      y.value = V.value?.markdown ?? "", d.value = !0;
    }
    async function R() {
      await c("save", "project.summary.save", { id: n.project.id, markdown: y.value }, t.t("总结报告已保存")) && (d.value = !1);
    }
    async function A(B) {
      B && !await u.confirm({
        title: t.t("重新生成总结报告"),
        message: V.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!V.value?.editedAt
      }) || await c("regen", "project.summary.regenerate", { id: n.project.id }, t.t("总结报告已重新生成"));
    }
    async function M() {
      await u.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await c("approve", "project.summary.approve", { id: n.project.id }, t.t("项目已归档"));
    }
    return (B, D) => (e.openBlock(), e.createElementBlock("div", py, [
      m.value ? (e.openBlock(), e.createElementBlock("p", vy, [
        D[4] || (D[4] = e.createElementVNode(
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
      l.project.status === "active" ? (e.openBlock(), e.createElementBlock(
        "p",
        ky,
        e.toDisplayString(B.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : V.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          l.generating ? (e.openBlock(), e.createElementBlock("p", $y, [
            D[8] || (D[8] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(B.$t("AI 正在重新生成总结报告，生成完会自动刷新")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          l.project.status === "closing" && l.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", Ny, [
            d.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  _y,
                  e.toDisplayString(B.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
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
                  disabled: i.value,
                  onClick: D[2] || (D[2] = (U) => d.value = !1)
                }, e.toDisplayString(B.$t("取消")), 9, By),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: i.value || !y.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: R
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
                    e.toDisplayString(B.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, Sy)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Vy,
                  e.toDisplayString(B.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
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
                  disabled: i.value || l.generating,
                  "data-test": "mm-summary-edit",
                  onClick: b
                }, [
                  D[9] || (D[9] = e.createElementVNode(
                    "i",
                    { class: "ri-edit-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(B.$t("在线修改")),
                    1
                    /* TEXT */
                  )
                ], 8, Ey),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: i.value || l.generating,
                  "data-test": "mm-summary-regen",
                  onClick: D[1] || (D[1] = (U) => A(!0))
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
                    e.toDisplayString(B.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, by),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: i.value || l.generating,
                  "data-test": "mm-summary-approve",
                  onClick: M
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
                    e.toDisplayString(B.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, hy)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : l.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", wy, [
            D[12] || (D[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(B.$t("总结报告待项目负责人审核，审核通过后项目归档。")),
              1
              /* TEXT */
            )
          ])) : l.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", Dy, [
            D[13] || (D[13] = e.createElementVNode(
              "i",
              { class: "ri-archive-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(B.$t("项目已归档，全部内容只读。")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          d.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": D[3] || (D[3] = (U) => y.value = U),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": B.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, Cy)), [
            [e.vModelText, y.value]
          ]) : (e.openBlock(), e.createBlock(_l, {
            key: 5,
            report: V.value,
            "approver-name": _.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          l.generating || i.value && a.value === "regen" ? (e.openBlock(), e.createElementBlock("div", gy, [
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
                e.toDisplayString(B.$t("AI 正在生成项目总结报告…")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(v.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", yy, [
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
                e.toDisplayString(B.$t("总结报告还没有生成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(l.isOwner ? B.$t("上次生成可能没成功，点「重新生成」再试一次") : B.$t("等项目负责人重新生成")),
                1
                /* TEXT */
              )
            ]),
            l.isOwner ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: i.value,
              "data-test": "mm-summary-regen-empty",
              onClick: D[0] || (D[0] = (U) => A(!1))
            }, [
              D[6] || (D[6] = e.createElementVNode(
                "i",
                { class: "ri-refresh-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(B.$t("重新生成")),
                1
                /* TEXT */
              )
            ], 8, fy)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), Iy = /* @__PURE__ */ ke(Ty, [["__scopeId", "data-v-a7ff6e93"]]), Bl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!Bl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const wt = Bl.default, My = { class: "mm-pp" }, Ay = {
  key: 0,
  class: "mm-pp__chosen"
}, jy = ["aria-label", "onClick"], zy = { key: 1 }, Ly = { class: "mm-pp__search" }, Fy = ["placeholder"], Py = ["aria-multiselectable"], Uy = { class: "mm-pp__dept" }, Oy = ["aria-selected", "disabled", "data-test", "onClick"], Ry = { key: 0 }, qy = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Ky = {
  key: 0,
  class: "mm-pp__empty"
}, Hy = /* @__PURE__ */ e.defineComponent({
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
    const n = l, s = r, u = e.ref(""), o = e.computed(() => {
      const p = n.modelValue;
      return Array.isArray(p) ? p : p ? [p] : [];
    }), i = (p) => o.value.includes(p), a = (p) => n.depts.find((V) => V.id === p)?.name || "", m = e.computed(() => n.people.filter((p) => !p.left)), d = e.computed(() => o.value.map((p) => n.people.find((V) => V.id === p)).filter((p) => !!p)), y = e.computed(() => {
      const p = [], V = /* @__PURE__ */ new Map();
      for (const _ of m.value) {
        if (!Pt(_, a(_.deptId), u.value)) continue;
        const v = V.get(_.deptId) ?? [];
        v.push(_), V.set(_.deptId, v);
      }
      for (const _ of n.depts) {
        const v = V.get(_.id);
        v?.length && p.push({ id: _.id, name: _.name, people: v }), V.delete(_.id);
      }
      for (const [_, v] of V) p.push({ id: _, name: a(_) || "—", people: v });
      return p;
    });
    function k(p) {
      if (!n.multiple) {
        s("update:modelValue", p);
        return;
      }
      if (i(p)) {
        if (n.locked?.includes(p)) return;
        s("update:modelValue", o.value.filter((V) => V !== p));
      } else
        s("update:modelValue", [...o.value, p]);
    }
    return (p, V) => (e.openBlock(), e.createElementBlock("div", My, [
      l.multiple && d.value.length ? (e.openBlock(), e.createElementBlock("div", Ay, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(d.value, (_) => (e.openBlock(), e.createElementBlock("span", {
            key: _.id,
            class: "mm-pp__chip"
          }, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ background: e.unref(Ee)(_.name).color }),
                "aria-hidden": "true"
              },
              e.toDisplayString(e.unref(Ee)(_.name).text),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(_.name) + " ",
              1
              /* TEXT */
            ),
            l.locked?.includes(_.id) ? (e.openBlock(), e.createElementBlock(
              "em",
              zy,
              e.toDisplayString(l.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": p.$t("移除 {name}", { name: _.name }),
              onClick: (v) => k(_.id)
            }, [...V[1] || (V[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, jy))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Ly, [
        V[2] || (V[2] = e.createElementVNode(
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
          "onUpdate:modelValue": V[0] || (V[0] = (_) => u.value = _),
          type: "search",
          placeholder: p.$t("搜索姓名、部门")
        }, null, 8, Fy), [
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
          e.renderList(y.value, (_) => (e.openBlock(), e.createElementBlock("li", {
            key: _.id
          }, [
            e.createElementVNode(
              "p",
              Uy,
              e.toDisplayString(_.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(_.people, (v) => (e.openBlock(), e.createElementBlock("button", {
                key: v.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: i(v.id) }]),
                "aria-selected": i(v.id),
                disabled: l.locked?.includes(v.id) && i(v.id),
                "data-test": `mm-pp-${v.id}`,
                onClick: (c) => k(v.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(Ee)(v.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(Ee)(v.name).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(v.name),
                  1
                  /* TEXT */
                ),
                v.title ? (e.openBlock(), e.createElementBlock(
                  "small",
                  Ry,
                  e.toDisplayString(v.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                i(v.id) ? (e.openBlock(), e.createElementBlock("b", qy)) : e.createCommentVNode("v-if", !0)
              ], 10, Oy))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        y.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          Ky,
          e.toDisplayString(p.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, Py)
    ]));
  }
}), Je = /* @__PURE__ */ ke(Hy, [["__scopeId", "data-v-60f28bb6"]]), Wy = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, Gy = { class: "ss-muted" }, Yy = {
  key: 0,
  class: "ss-muted"
}, Jy = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, Qy = ["disabled"], Xy = /* @__PURE__ */ e.defineComponent({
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
    const n = l, s = r, u = e.ref([]), o = e.ref([]), i = e.ref([]), a = e.ref(!1), m = e.ref(""), d = e.computed(() => i.value.length !== n.memberIds.length || i.value.some((p) => !n.memberIds.includes(p))), y = e.computed(() => n.memberIds.filter((p) => !i.value.includes(p)).map((p) => u.value.find((V) => V.id === p)?.name || n.members?.find((V) => V.id === p)?.name || p));
    e.watch(() => n.open, async (p) => {
      if (p) {
        i.value = [...n.memberIds], m.value = "";
        try {
          const V = await re("people.list"), _ = (n.members ?? []).filter((v) => !(V?.people ?? []).some((c) => c.id === v.id)).map((v) => ({ ...v, left: !1 }));
          u.value = [...V?.people ?? [], ..._], o.value = V?.depts ?? [];
        } catch (V) {
          m.value = ce.errorMessage(V);
        }
      }
    }, { immediate: !0 });
    async function k() {
      a.value = !0, m.value = "";
      try {
        const p = [.../* @__PURE__ */ new Set([n.ownerId, ...i.value])], V = await re("project.members", { id: n.projectId, memberIds: p });
        s("saved", V);
      } catch (p) {
        m.value = ce.errorMessage(p);
      } finally {
        a.value = !1;
      }
    }
    return (p, V) => (e.openBlock(), e.createBlock(wt, {
      open: l.open,
      title: p.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: V[2] || (V[2] = (_) => s("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: V[1] || (V[1] = (_) => s("close"))
          },
          e.toDisplayString(p.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !d.value,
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
            e.toDisplayString(p.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, Qy)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Wy, [
          e.createElementVNode(
            "p",
            Gy,
            e.toDisplayString(p.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(Je, {
            modelValue: i.value,
            "onUpdate:modelValue": V[0] || (V[0] = (_) => i.value = _),
            people: u.value,
            depts: o.value,
            locked: [l.ownerId],
            "locked-hint": p.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          y.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            Yy,
            e.toDisplayString(p.$t("将移除：{names}", { names: y.value.join(p.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          m.value ? (e.openBlock(), e.createElementBlock("p", Jy, [
            V[3] || (V[3] = e.createElementVNode(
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
    }, 8, ["open", "title"]));
  }
}), Zy = /* @__PURE__ */ ke(Xy, [["__scopeId", "data-v-a1802897"]]), xy = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, ef = {
  key: 0,
  class: "mm-pd__loading"
}, tf = {
  key: 1,
  class: "ss-note danger"
}, lf = { class: "mm-pd__head" }, nf = { class: "mm-pd__titlerow" }, af = ["title"], of = ["aria-label"], sf = ["aria-current"], rf = ["aria-label", "aria-expanded"], cf = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, df = ["disabled"], mf = ["disabled"], uf = { class: "mm-pd__metarow" }, pf = { class: "mm-pd__meta" }, vf = ["aria-label"], kf = ["title", "aria-label"], gf = ["title"], yf = {
  key: 0,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, ff = ["aria-label"], $f = { class: "ss-muted" }, Nf = { class: "mm-block-list" }, Vf = { class: "t" }, Ef = ["onClick"], bf = {
  class: "mm-pd__tabs",
  role: "tablist"
}, hf = ["aria-selected", "data-test", "onClick"], _f = { key: 0 }, al = 10, Bf = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = Le.useDialog(), o = be.useNotificationStore(), i = e.ref(null), a = e.ref(!1), m = e.ref(!1), d = e.ref(""), y = e.ref("gantt"), k = e.ref(""), p = e.ref(null), V = e.ref(!1), _ = e.ref(!1), v = e.ref(null), c = e.computed(() => i.value?.project ?? null), b = e.computed(() => c.value ? Wr(c.value.status) : 0), R = e.computed(() => !!c.value && c.value.ownerId === ye.value?.me.person?.id), A = e.computed(() => [
      { key: "gantt", title: t.t("甘特图"), count: void 0 },
      { key: "reports", title: t.t("进度报告"), count: c.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]), M = t.listSeparator(), B = e.computed(() => {
      const X = i.value?.members ?? [], w = c.value?.ownerId;
      return [...X.filter((h) => h.id === w), ...X.filter((h) => h.id !== w)];
    }), D = e.computed(() => B.value.length > al ? B.value.slice(0, al - 1) : B.value), U = e.computed(() => B.value.slice(D.value.length));
    let E = 0, g = !1;
    async function N() {
      const X = n.projectId;
      if (!X) return;
      const w = ++E;
      a.value = !0;
      try {
        const h = await re("project.get", { id: X });
        if (g || w !== E || X !== n.projectId) return;
        i.value = h, s("role", Hr(h.project, ye.value?.me.person?.id)), d.value = "";
      } catch (h) {
        !g && w === E && (d.value = ce.errorMessage(h));
      } finally {
        !g && w === E && (a.value = !1);
      }
    }
    e.watch(() => n.projectId, () => {
      i.value = null, p.value = null, V.value = !1, _.value = !1, k.value = "", y.value = "gantt", N();
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      N();
    }), e.watch(() => n.focus?.seq, () => {
      n.focus && (y.value = n.focus.tab, k.value = n.focus.reportId || "");
    }, { immediate: !0 });
    async function f() {
      if (!c.value || m.value) return;
      const X = c.value.id;
      if (!(!await u.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || g || n.projectId !== X)) {
        m.value = !0, d.value = "";
        try {
          const h = await re("project.close", { id: X });
          if (g) return;
          if (n.projectId !== X) {
            s("changed");
            return;
          }
          h?.ok ? (p.value = null, o.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), y.value = "summary") : p.value = Yr(h?.items), await N(), s("changed");
        } catch (h) {
          !g && n.projectId === X && (d.value = ce.errorMessage(h));
        } finally {
          g || (m.value = !1);
        }
      }
    }
    async function T() {
      await N(), s("changed");
    }
    async function q() {
      _.value = !1, o.success(t.t("成员已更新")), await N(), s("changed");
    }
    function W(X) {
      V.value && v.value && !v.value.contains(X.target) && (V.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", W)), e.onBeforeUnmount(() => {
      g = !0, document.removeEventListener("click", W);
    }), (X, w) => (e.openBlock(), e.createElementBlock("section", xy, [
      a.value && !i.value ? (e.openBlock(), e.createElementBlock("p", ef, [
        w[5] || (w[5] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(X.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      d.value ? (e.openBlock(), e.createElementBlock("p", tf, [
        w[6] || (w[6] = e.createElementVNode(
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
      i.value && c.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", lf, [
            e.createElementVNode("div", nf, [
              e.createElementVNode("h3", {
                title: c.value.desc || void 0
              }, e.toDisplayString(c.value.name), 9, af),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(Gr)(c.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(it)[c.value.status]),
                3
                /* TEXT, CLASS */
              ),
              w[11] || (w[11] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", {
                class: "mm-steps",
                "aria-label": X.$t("项目状态")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Nl), (h, G) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: h },
                    [
                      G > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: G <= b.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: G < b.value, on: G === b.value }]),
                        "aria-current": G === b.value ? "step" : void 0
                      }, [
                        w[7] || (w[7] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(it)[h]),
                          1
                          /* TEXT */
                        )
                      ], 10, sf)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, of),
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
                    "aria-label": X.$t("更多"),
                    "aria-expanded": V.value,
                    "data-test": "mm-project-more",
                    onClick: w[0] || (w[0] = e.withModifiers((h) => V.value = !V.value, ["stop"]))
                  }, [...w[8] || (w[8] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, rf),
                  V.value ? (e.openBlock(), e.createElementBlock("div", cf, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !i.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: w[1] || (w[1] = (h) => {
                        V.value = !1, _.value = !0;
                      })
                    }, [
                      w[9] || (w[9] = e.createElementVNode(
                        "i",
                        { class: "ri-team-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(X.$t("编辑成员")),
                        1
                        /* TEXT */
                      )
                    ], 8, df),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: w[2] || (w[2] = (h) => {
                        V.value = !1, N();
                      })
                    }, [
                      w[10] || (w[10] = e.createElementVNode(
                        "i",
                        { class: "ri-refresh-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(X.$t("刷新")),
                        1
                        /* TEXT */
                      )
                    ])
                  ])) : e.createCommentVNode("v-if", !0)
                ],
                512
                /* NEED_PATCH */
              ),
              i.value.can.close && c.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn primary",
                disabled: m.value,
                "data-test": "mm-project-close",
                onClick: f
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(m.value ? "ri-loader-4-line spin" : "ri-flag-2-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(X.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, mf)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 负责人 / 成员数 / 创建时间 + 成员头像（2026-12-02 从概览挪上来） "),
            e.createElementVNode("div", uf, [
              e.createElementVNode(
                "p",
                pf,
                e.toDisplayString(X.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: i.value.ownerName, n: i.value.members.length, date: e.unref(jt)(c.value.createdAt) })),
                1
                /* TEXT */
              ),
              i.value.members.length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-avs",
                role: "list",
                "aria-label": X.$t("成员"),
                "data-test": "mm-project-members"
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(D.value, (h) => (e.openBlock(), e.createElementBlock("i", {
                    key: h.id,
                    role: "listitem",
                    class: e.normalizeClass({ owner: h.id === c.value.ownerId }),
                    style: e.normalizeStyle({ background: e.unref(Ee)(h.name).color }),
                    title: h.id === c.value.ownerId ? X.$t("{name}（负责人）", { name: h.name }) : h.name,
                    "aria-label": h.name
                  }, e.toDisplayString(e.unref(Ee)(h.name).text), 15, kf))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                U.value.length ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  role: "listitem",
                  class: "more",
                  title: U.value.map((h) => h.name).join(e.unref(M)),
                  "data-test": "mm-project-members-more"
                }, "+" + e.toDisplayString(U.value.length), 9, gf)) : e.createCommentVNode("v-if", !0)
              ], 8, vf)) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          p.value ? (e.openBlock(), e.createElementBlock("section", yf, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(X.$t("结项检查未通过，还有 {n} 项未完成", { n: p.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": X.$t("关闭"),
                onClick: w[3] || (w[3] = (h) => p.value = null)
              }, [...w[12] || (w[12] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, ff)
            ]),
            e.createElementVNode(
              "p",
              $f,
              e.toDisplayString(X.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", Nf, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(p.value, (h) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${h.kind}-${h.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(vt)(h, i.value.tasks, { canArbitrate: !!i.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(vt)(h, i.value.tasks, { canArbitrate: !!i.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", Vf, [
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
                    onClick: (G) => e.unref(Ce)(e.unref(vt)(h, i.value.tasks, { canArbitrate: !!i.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(vt)(h, i.value.tasks, { canArbitrate: !!i.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    w[13] || (w[13] = e.createElementVNode(
                      "i",
                      { class: "ri-arrow-right-s-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, Ef)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("nav", bf, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(A.value, (h) => (e.openBlock(), e.createElementBlock("button", {
                key: h.key,
                type: "button",
                role: "tab",
                "aria-selected": y.value === h.key,
                class: e.normalizeClass({ on: y.value === h.key }),
                "data-test": `mm-pd-tab-${h.key}`,
                onClick: (G) => y.value = h.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(h.title),
                  1
                  /* TEXT */
                ),
                h.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  _f,
                  e.toDisplayString(h.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, hf))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          y.value === "gantt" ? (e.openBlock(), e.createBlock(Og, {
            key: 1,
            meetings: i.value.meetings,
            tasks: i.value.tasks
          }, null, 8, ["meetings", "tasks"])) : y.value === "reports" ? (e.openBlock(), e.createBlock(uy, {
            key: 2,
            project: c.value,
            "focus-report-id": k.value,
            "can-generate": i.value.can.generateReport ?? c.value.status !== "archived",
            onChanged: T
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(Iy, {
            key: 3,
            project: c.value,
            can: i.value.can,
            members: i.value.members,
            generating: !!i.value.summaryGenerating,
            "is-owner": R.value,
            onChanged: T
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      i.value && c.value ? (e.openBlock(), e.createBlock(Zy, {
        key: 3,
        open: _.value,
        "project-id": c.value.id,
        "owner-id": c.value.ownerId,
        "member-ids": c.value.memberIds,
        members: i.value.members,
        onClose: w[4] || (w[4] = (h) => _.value = !1),
        onSaved: q
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Sf = /* @__PURE__ */ ke(Bf, [["__scopeId", "data-v-eaf6aae5"]]), wf = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, Df = { class: "ss-field" }, Cf = ["placeholder"], Tf = { class: "ss-field" }, If = ["placeholder"], Mf = { class: "mm-pcd__cols" }, Af = { class: "mm-pcd__f" }, jf = { class: "mm-pcd__f" }, zf = { class: "ss-muted" }, Lf = {
  key: 0,
  class: "ss-note danger"
}, Ff = ["disabled"], Pf = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = e.ref([]), o = e.ref([]), i = e.ref(!1), a = e.ref(""), m = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), d = e.computed(() => [.../* @__PURE__ */ new Set([...m.ownerId ? [m.ownerId] : [], ...m.memberIds])]);
    e.watch(() => n.open, async (k) => {
      if (!k) return;
      const p = ye.value?.me.person?.id || "";
      Object.assign(m, { name: "", desc: "", ownerId: p, memberIds: p ? [p] : [] }), a.value = "";
      try {
        const V = await re("people.list");
        u.value = V?.people ?? [], o.value = V?.depts ?? [];
      } catch (V) {
        a.value = ce.errorMessage(V);
      }
    }, { immediate: !0 }), e.watch(() => m.ownerId, (k) => {
      k && !m.memberIds.includes(k) && (m.memberIds = [k, ...m.memberIds]);
    });
    async function y() {
      i.value = !0, a.value = "";
      try {
        const k = await re("project.create", { name: m.name.trim(), desc: m.desc.trim(), ownerId: m.ownerId, memberIds: d.value });
        s("created", k);
      } catch (k) {
        a.value = ce.errorMessage(k);
      } finally {
        i.value = !1;
      }
    }
    return (k, p) => (e.openBlock(), e.createBlock(wt, {
      open: l.open,
      title: k.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: p[5] || (p[5] = (V) => s("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: p[4] || (p[4] = (V) => s("close"))
          },
          e.toDisplayString(k.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: i.value || !m.name.trim() || !m.ownerId,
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
        ], 8, Ff)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", wf, [
          e.createElementVNode("label", Df, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(k.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": p[0] || (p[0] = (V) => m.name = V),
              type: "text",
              maxlength: "60",
              placeholder: k.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, Cf), [
              [e.vModelText, m.name]
            ])
          ]),
          e.createElementVNode("label", Tf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(k.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": p[1] || (p[1] = (V) => m.desc = V),
              rows: "3",
              placeholder: k.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, If), [
              [e.vModelText, m.desc]
            ])
          ]),
          e.createElementVNode("div", Mf, [
            e.createElementVNode("div", Af, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(Je, {
                modelValue: m.ownerId,
                "onUpdate:modelValue": p[2] || (p[2] = (V) => m.ownerId = V),
                people: u.value,
                depts: o.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", jf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.$t("项目成员（{n} 人）", { n: d.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(Je, {
                modelValue: m.memberIds,
                "onUpdate:modelValue": p[3] || (p[3] = (V) => m.memberIds = V),
                people: u.value,
                depts: o.value,
                locked: m.ownerId ? [m.ownerId] : [],
                "locked-hint": k.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            zf,
            e.toDisplayString(k.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          a.value ? (e.openBlock(), e.createElementBlock("p", Lf, [
            p[6] || (p[6] = e.createElementVNode(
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
}), Uf = /* @__PURE__ */ ke(Pf, [["__scopeId", "data-v-ed67c1d7"]]), Of = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, Rf = { class: "mm-pagehead" }, qf = { class: "mm-search" }, Kf = ["placeholder", "aria-label"], Hf = { class: "mm-pagehead__right" }, Wf = ["aria-label"], Gf = ["aria-selected", "data-test", "onClick"], Yf = {
  key: 0,
  class: "ss-note danger"
}, Jf = { class: "mm-projects__grid" }, Qf = { class: "mm-plist" }, Xf = {
  key: 0,
  class: "mm-plist__empty"
}, Zf = {
  key: 1,
  class: "mm-plist__empty"
}, xf = ["data-test", "onClick"], e1 = { class: "mm-pcard__top" }, t1 = {
  key: 0,
  class: "mm-pcard__over"
}, l1 = { class: "mm-pcard__bot" }, n1 = { class: "mm-bar" }, a1 = { class: "owner" }, o1 = { class: "mm-plist__foot" }, s1 = { class: "mm-projects__detail" }, r1 = {
  key: 1,
  class: "mm-projects__none"
}, i1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(l, { expose: r, emit: n }) {
    const s = ["active", "closing", "archived"], u = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, o = be.useNotificationStore(), i = e.ref([]), a = e.ref("active"), m = e.ref(""), d = e.ref(""), y = e.ref(0), k = e.ref(null), p = e.ref(!1), V = e.ref(!1), _ = e.ref(""), v = n;
    function c(h) {
      Nt.value = h, v("role", h);
    }
    e.watch(d, (h) => {
      h || c("");
    });
    const b = e.computed(() => Object.fromEntries(s.map((h) => [h, i.value.filter((G) => G.status === h).length]))), R = e.computed(() => {
      const h = m.value.trim().toLowerCase();
      return i.value.filter((G) => G.status === a.value && (!h || `${G.name} ${G.ownerName}`.toLowerCase().includes(h)));
    }), A = (h) => typeof h.rate == "number" && Number.isFinite(h.rate) ? Oe(h.rate) : fl(h.done, h.total);
    async function M() {
      V.value = !0;
      try {
        const h = await re("project.list", {});
        i.value = Array.isArray(h) ? h : [], _.value = "", D();
      } catch (h) {
        _.value = ce.errorMessage(h);
      } finally {
        V.value = !1;
      }
    }
    let B = !0;
    function D() {
      const h = i.value.find((G) => G.id === d.value);
      if (h) {
        h.status !== a.value && (a.value = h.status);
        return;
      }
      if (!(d.value && k.value)) {
        if (B && !b.value[a.value]) {
          const G = s.find((ie) => b.value[ie] > 0);
          G && (a.value = G);
        }
        B = !1, d.value = R.value[0]?.id ?? "";
      }
    }
    e.watch(a, () => {
      R.value.some((h) => h.id === d.value) || (d.value = R.value[0]?.id ?? "");
    });
    function U(h) {
      d.value = h, k.value = null;
    }
    async function E(h) {
      if (i.value.some((G) => G.id === h)) return h;
      for (const G of i.value)
        try {
          const ie = await re("project.get", { id: G.id });
          if (ie?.project?.weeklyReports?.some((P) => P.id === h) || ie?.project?.summary?.id === h) return G.id;
        } catch {
        }
      return "";
    }
    async function g() {
      const h = ze.value;
      if (h.tab !== "projects") return;
      const G = Jr(h.link);
      if (!G) return;
      let ie = G.projectId || "", P = G.reportId;
      if (h.link?.kind === "report" && !h.link.anchor && (ie = await E(h.link.id), ie === h.link.id && (P = void 0)), !ie) {
        o.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const O = i.value.find((H) => H.id === ie);
      O && (a.value = O.status), m.value = "", d.value = ie, k.value = { tab: G.tab, reportId: P, seq: h.seq };
    }
    e.watch(() => ze.value.seq, () => {
      g();
    });
    async function N(h) {
      p.value = !1, o.success(t.t("项目已创建")), a.value = "active", m.value = "", await M(), h?.id && U(h.id);
    }
    let f = null, T = null, q = 0;
    function W() {
      f && clearTimeout(f), f = setTimeout(() => {
        f = null, q = Date.now(), M(), y.value += 1;
      }, 250);
    }
    function X() {
      f || Date.now() - q < 800 || W();
    }
    r({ refresh: X });
    let w = !1;
    return e.onMounted(async () => {
      q = Date.now(), await M(), !w && (await g(), !w && (T = qe((h) => {
        h.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(h.scope) || W();
      })));
    }), e.onBeforeUnmount(() => {
      w = !0, T?.(), T = null, f && clearTimeout(f), Nt.value = "";
    }), (h, G) => (e.openBlock(), e.createElementBlock("div", Of, [
      e.createCommentVNode(" 顶栏（2026-12-02）：去掉「项目」标题；搜索对齐左侧项目列表，状态筛选对齐右侧详情 "),
      e.createElementVNode("header", Rf, [
        e.createElementVNode("label", qf, [
          G[4] || (G[4] = e.createElementVNode(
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
            "onUpdate:modelValue": G[0] || (G[0] = (ie) => m.value = ie),
            type: "search",
            placeholder: h.$t("搜索项目"),
            "aria-label": h.$t("搜索项目"),
            "data-test": "mm-projects-search"
          }, null, 8, Kf), [
            [e.vModelText, m.value]
          ])
        ]),
        e.createElementVNode("div", Hf, [
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": h.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(s, (ie) => e.createElementVNode("button", {
                key: ie,
                type: "button",
                role: "tab",
                "aria-selected": a.value === ie,
                class: e.normalizeClass({ on: a.value === ie }),
                "data-test": `mm-projects-filter-${ie}`,
                onClick: (P) => a.value = ie
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(it)[ie]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(b.value[ie]),
                  1
                  /* TEXT */
                )
              ], 10, Gf)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, Wf),
          G[6] || (G[6] = e.createElementVNode(
            "span",
            { class: "grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(ye)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            "data-test": "mm-project-new",
            onClick: G[1] || (G[1] = (ie) => p.value = !0)
          }, [
            G[5] || (G[5] = e.createElementVNode(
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
      _.value ? (e.openBlock(), e.createElementBlock("p", Yf, [
        G[7] || (G[7] = e.createElementVNode(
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
      e.createElementVNode("div", Jf, [
        e.createElementVNode("aside", Qf, [
          V.value && !i.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            Xf,
            e.toDisplayString(h.$t("加载中…")),
            1
            /* TEXT */
          )) : R.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            Zf,
            e.toDisplayString(m.value ? h.$t("没有匹配的项目") : u[a.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(R.value, (ie) => (e.openBlock(), e.createElementBlock("button", {
              key: ie.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: ie.id === d.value }]),
              "data-test": `mm-project-card-${ie.id}`,
              onClick: (P) => U(ie.id)
            }, [
              e.createElementVNode("span", e1, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(ie.name),
                  1
                  /* TEXT */
                ),
                ie.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  t1,
                  e.toDisplayString(h.$t("逾期 {n}", { n: ie.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", l1, [
                e.createElementVNode("i", n1, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${A(ie)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(A(ie)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  a1,
                  e.toDisplayString(ie.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, xf))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            o1,
            e.toDisplayString(h.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", s1, [
          d.value ? (e.openBlock(), e.createBlock(Sf, {
            key: 0,
            "project-id": d.value,
            "refresh-seq": y.value,
            focus: k.value,
            onChanged: M,
            onRole: c
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", r1, [
            G[9] || (G[9] = e.createElementVNode(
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
              e.toDisplayString(i.value.length ? h.$t("选择左侧的一个项目查看详情") : h.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !i.value.length && e.unref(ye)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: G[2] || (G[2] = (ie) => p.value = !0)
            }, [
              G[8] || (G[8] = e.createElementVNode(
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
      e.createVNode(Uf, {
        open: p.value,
        onClose: G[3] || (G[3] = (ie) => p.value = !1),
        onCreated: N
      }, null, 8, ["open"])
    ]));
  }
}), c1 = /* @__PURE__ */ ke(i1, [["__scopeId", "data-v-952ccf24"]]), d1 = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, m1 = { class: "mm-rec__tip" }, u1 = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, p1 = { class: "mm-rec__bar" }, v1 = ["disabled"], k1 = {
  key: 0,
  class: "mm-rec__dot"
}, g1 = { class: "mm-rec__meter" }, y1 = {
  key: 0,
  class: "ss-note warn"
}, f1 = ["src"], $1 = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, ol = 10, N1 = 15, V1 = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(l, { emit: r }) {
    const n = r, s = e.ref("idle"), u = e.ref(0), o = e.ref(0), i = e.ref(""), a = e.ref("");
    let m = null, d = null, y = [], k = null, p = 0, V = null, _ = 0;
    function v() {
      k && (clearInterval(k), k = null), p && (cancelAnimationFrame(p), p = 0);
      try {
        m?.getTracks().forEach((M) => M.stop());
      } catch {
      }
      m = null;
      try {
        V?.close();
      } catch {
      }
      V = null, o.value = 0;
    }
    function c() {
      for (const M of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(M)) return M;
        } catch {
        }
      return "";
    }
    async function b() {
      i.value = "", a.value && (URL.revokeObjectURL(a.value), a.value = ""), n("reset");
      try {
        m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (B) {
        i.value = B?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: B?.message || "-" }), v();
        return;
      }
      const M = c();
      try {
        d = M ? new MediaRecorder(m, { mimeType: M }) : new MediaRecorder(m);
      } catch (B) {
        i.value = t.t("这台电脑不支持录音：{p0}", { p0: B?.message || "-" }), v();
        return;
      }
      y = [], d.ondataavailable = (B) => {
        B.data && B.data.size && y.push(B.data);
      }, d.onstop = () => void A(d?.mimeType || M);
      try {
        V = new AudioContext();
        const B = V.createAnalyser();
        B.fftSize = 1024, V.createMediaStreamSource(m).connect(B);
        const D = new Uint8Array(B.fftSize), U = () => {
          B.getByteTimeDomainData(D);
          let E = 0;
          for (const g of D) E = Math.max(E, Math.abs(g - 128));
          o.value = Math.min(100, Math.round(E / 128 * 140)), p = requestAnimationFrame(U);
        };
        U();
      } catch {
      }
      _ = Date.now(), u.value = 0, s.value = "recording", d.start(250), k = setInterval(() => {
        u.value = Math.floor((Date.now() - _) / 1e3), u.value >= N1 && R();
      }, 200);
    }
    function R() {
      d && d.state !== "inactive" && d.stop(), k && (clearInterval(k), k = null);
    }
    async function A(M) {
      const B = Math.round((Date.now() - _) / 100) / 10;
      v(), s.value = "done", u.value = Math.round(B);
      const D = new Blob(y, { type: M || "audio/webm" });
      if (!D.size) {
        i.value = t.t("没有录到声音，请重录");
        return;
      }
      a.value = URL.createObjectURL(D);
      const U = new Uint8Array(await D.arrayBuffer());
      let E = "";
      for (let N = 0; N < U.length; N += 32768) E += String.fromCharCode(...U.subarray(N, N + 32768));
      const g = /ogg/.test(M) ? "ogg" : /mp4/.test(M) ? "m4a" : "webm";
      n("recorded", { data: btoa(E), ext: g, seconds: B });
    }
    return e.onBeforeUnmount(() => {
      try {
        d && d.state !== "inactive" && d.stop();
      } catch {
      }
      v(), a.value && URL.revokeObjectURL(a.value);
    }), (M, B) => (e.openBlock(), e.createElementBlock("div", d1, [
      e.createElementVNode(
        "p",
        m1,
        e.toDisplayString(M.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        u1,
        e.toDisplayString(l.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", p1, [
        s.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", s.value === "idle" ? "primary" : ""]),
          disabled: l.disabled,
          "data-test": "mm-rec-start",
          onClick: b
        }, [
          B[0] || (B[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(s.value === "idle" ? M.$t("开始录音") : M.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, v1)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: R
        }, [
          B[1] || (B[1] = e.createElementVNode(
            "i",
            { class: "ri-stop-circle-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(M.$t("停止录音")),
            1
            /* TEXT */
          )
        ])),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["mm-rec__time", { live: s.value === "recording", short: u.value > 0 && u.value < ol && s.value !== "recording" }])
          },
          [
            s.value === "recording" ? (e.openBlock(), e.createElementBlock("i", k1)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(M.$t("{s} 秒", { s: u.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", g1, [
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
      s.value === "done" && u.value < ol ? (e.openBlock(), e.createElementBlock("p", y1, [
        B[2] || (B[2] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(M.$t("录音不足 10 秒，建议重录")),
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
      }, null, 8, f1)) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("p", $1, [
        B[3] || (B[3] = e.createElementVNode(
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
}), Sl = /* @__PURE__ */ ke(V1, [["__scopeId", "data-v-f9d93abd"]]), E1 = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, b1 = { class: "mm-sp__head" }, h1 = { class: "ss-actions" }, _1 = ["disabled"], B1 = ["disabled", "title"], S1 = {
  key: 0,
  class: "ss-note warn"
}, w1 = { class: "ss-muted mm-sv__tip" }, D1 = {
  key: 2,
  class: "ss-note danger"
}, C1 = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, T1 = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, I1 = { class: "mm-sv__num" }, M1 = { class: "mm-sv__bar" }, A1 = { class: "mm-bar" }, j1 = { class: "mm-sv__tools" }, z1 = {
  class: "mm-subtabs",
  role: "tablist"
}, L1 = ["aria-selected", "data-test", "onClick"], F1 = { class: "mm-search" }, P1 = ["placeholder", "aria-label"], U1 = { class: "ss-table-wrap" }, O1 = { class: "ss-table mm-sv__table" }, R1 = { class: "mm-sv__ck" }, q1 = ["checked", "disabled", "aria-label", "title"], K1 = { class: "num" }, H1 = { key: 0 }, W1 = {
  colspan: "7",
  class: "mm-sv__empty"
}, G1 = ["data-test"], Y1 = { class: "mm-sv__ck" }, J1 = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], Q1 = ["data-test"], X1 = { class: "mm-sv__st" }, Z1 = ["title"], x1 = ["title", "data-test"], e$ = ["title", "data-test"], t$ = { class: "mono" }, l$ = ["data-test"], n$ = { class: "mono" }, a$ = { class: "num" }, o$ = ["disabled", "data-test", "onClick"], s$ = ["disabled", "onClick"], r$ = ["disabled", "data-test", "onClick"], i$ = ["disabled", "data-test", "title", "onClick"], c$ = ["disabled", "data-test", "onClick"], d$ = ["disabled", "data-test", "onClick"], m$ = ["disabled", "data-test", "onClick"], u$ = ["disabled", "data-test", "onClick"], p$ = ["disabled", "data-test", "onClick"], v$ = ["onClick"], k$ = { class: "mm-sv__foot" }, g$ = ["aria-label"], y$ = ["disabled", "aria-label"], f$ = ["aria-current", "onClick"], $$ = ["disabled", "aria-label"], N$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, V$ = { class: "mm-sv__f" }, E$ = { class: "mm-sv__f" }, b$ = {
  key: 0,
  class: "ss-muted"
}, h$ = { class: "mm-sv__consent" }, _$ = {
  key: 0,
  class: "ss-note danger"
}, B$ = ["disabled"], S$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, w$ = { class: "mm-sv__f" }, D$ = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, C$ = { class: "mm-sv__consent" }, T$ = ["disabled"], I$ = { key: 0 }, M$ = { key: 1 }, A$ = {
  key: 1,
  class: "ss-note danger"
}, j$ = ["disabled"], z$ = 8, L$ = /* @__PURE__ */ e.defineComponent({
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
    ], n = l, s = Le.useDialog(), u = be.useNotificationStore(), o = e.ref([]), i = e.ref(!1), a = e.ref(!1), m = e.ref(""), d = e.ref({}), y = e.ref(null), k = e.ref("all"), p = e.ref(""), V = e.ref(1), _ = e.ref(!1), v = e.reactive({ personId: "", path: "", consent: !1 }), c = e.ref(""), b = e.ref(null), R = e.ref(!1), A = e.reactive({ personId: "", consent: !1, recorded: null }), M = e.ref(""), B = e.computed(() => !!ye.value?.pushChannel || !!ye.value?.wecomConnected), D = e.computed(() => ye.value?.me.person?.id || ""), U = e.computed(() => !!ye.value?.me.isAdmin);
    function E(L) {
      const Y = L.collectedBy && L.collectedBy !== L.person.id ? t.t("{name} 代为采集", { name: L.collectedByName || L.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: L.consentBy && L.consentBy !== L.person.id ? L.consentByName || L.consentBy : t.t("本人"), by: Y });
    }
    function g(L) {
      const Y = L.quality;
      return Y ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: Y.speechSec, snr: Y.snrDb, lv: Y.levelDb }) : "";
    }
    function N(L) {
      return (L.samples || []).map((Y) => t.t("{title}（{s} 秒）", { title: Y.meetingTitle || Y.meetingId, s: Y.seconds })).join(`
`);
    }
    const f = e.computed(() => ye.value?.pushChannel === "webhook"), T = e.computed(() => o.value.filter((L) => L.status === "collected").length), q = e.computed(() => fl(T.value, o.value.length)), W = (L) => L === "all" ? o.value.length : o.value.filter((Y) => Y.status === L).length, X = e.computed(() => o.value.filter((L) => k.value === "all" || L.status === k.value).filter((L) => Pt(L.person, L.deptName, p.value)).sort((L, Y) => L.status === Y.status ? (Y.enrolledAt || 0) - (L.enrolledAt || 0) : L.status === "missing" ? -1 : 1)), w = e.computed(() => Vl(X.value, V.value, z$)), h = e.ref(/* @__PURE__ */ new Set()), G = e.ref(null), ie = e.computed(() => h.value.size > 0), P = e.computed(() => X.value.filter((L) => !L.left).map((L) => L.person.id)), O = e.computed(() => El(h.value, P.value));
    e.watch([O, G], ([L, Y]) => {
      Y && (Y.indeterminate = L === "some");
    }, { immediate: !0 });
    const H = e.computed(() => tl(o.value, h.value)), C = e.computed(() => o.value.filter((L) => !L.left && L.status === "missing").length), se = e.computed(() => ie.value ? t.t("复制所选 {n} 人的链接", { n: H.value.rows.length }) : C.value ? t.t("复制采集链接（未采集 {n} 人）", { n: C.value }) : t.t("复制采集链接")), $ = e.computed(() => ie.value ? f.value ? t.t("发到企微群（所选 {n} 人）", { n: H.value.rows.length }) : t.t("推送给所选 {n} 人", { n: H.value.rows.length }) : f.value ? t.t("发送到企微群（未采集 {n} 人）", { n: C.value }) : t.t("推送到企微（未采集 {n} 人）", { n: C.value }));
    function Z(L) {
      if (L.left) return;
      const Y = new Set(h.value);
      Y.has(L.person.id) ? Y.delete(L.person.id) : Y.add(L.person.id), h.value = Y;
    }
    function K() {
      h.value = Qr(h.value, P.value);
    }
    function me() {
      h.value = /* @__PURE__ */ new Set();
    }
    async function J() {
      i.value = !0;
      try {
        const L = await re("voiceprint.list");
        if (o.value = Array.isArray(L) ? L : [], h.value.size) {
          const Y = new Set(o.value.filter((ve) => !ve.left).map((ve) => ve.person.id)), te = new Set([...h.value].filter((ve) => Y.has(ve)));
          te.size !== h.value.size && (h.value = te);
        }
        m.value = "";
      } catch (L) {
        m.value = ce.errorMessage(L);
      } finally {
        i.value = !1;
      }
    }
    e.watch(() => n.refreshSeq, () => {
      J();
    }, { immediate: !0 }), e.watch(() => A.personId, () => {
      A.consent = !1;
    });
    const I = (L) => o.value.find((Y) => Y.person.id === L)?.person.name || n.people.find((Y) => Y.id === L)?.name || L, S = e.computed(() => {
      const L = o.value.find((ve) => ve.person.id === A.personId), Y = L?.person || n.people.find((ve) => ve.id === A.personId), te = L?.deptName || n.depts.find((ve) => ve.id === Y?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: te,
        name: Y?.name || ""
      });
    });
    async function Q() {
      const L = await re("voiceprint.link"), Y = {};
      if (L && typeof L == "object" && Array.isArray(L.links))
        for (const $e of L.links) $e?.personId && $e.url && (Y[$e.personId] = $e.url);
      const te = ye.value?.me.person?.id, ve = Bt(L);
      if (te && ve && !Y[te] && (Y[te] = ve), !Object.keys(Y).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return d.value = Y, Y;
    }
    async function de() {
      a.value = !0, m.value = "";
      try {
        const L = await Q(), Y = tl(o.value, h.value, { fallbackAll: !0 }), te = Y.rows.filter(($e) => L[$e.person.id]);
        if (!te.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const ve = te.map(($e) => `${$e.person.name}${$e.deptName ? ` · ${$e.deptName}` : ""}${t.t("：")}${L[$e.person.id]}`).join(`
`);
        await St(ve) ? u.success(Y.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: te.length }) : Y.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: te.length }) : t.t("已复制 {n} 人的采集链接", { n: te.length })) : m.value = t.t("复制失败，请重试");
      } catch (L) {
        m.value = ce.errorMessage(L);
      } finally {
        a.value = !1;
      }
    }
    async function pe(L) {
      a.value = !0, m.value = "";
      try {
        const te = (d.value[L.person.id] ? d.value : await Q())[L.person.id];
        if (!te) throw new Error(t.t("没拿到 {name} 的采集链接", { name: L.person.name }));
        await St(te) && u.success(t.t("已复制 {name} 的采集链接", { name: L.person.name }));
      } catch (Y) {
        m.value = ce.errorMessage(Y);
      } finally {
        a.value = !1;
      }
    }
    async function Ne() {
      const L = H.value, Y = L.mode === "picked", te = Y && L.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: L.collected }) : "";
      if (await s.confirm({
        title: f.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: Y ? (f.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: L.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: L.rows.length })) + te : f.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        a.value = !0, m.value = "", y.value = null;
        try {
          const $e = await re(
            "voiceprint.send",
            Y ? { personIds: L.rows.map((Fe) => Fe.person.id) } : void 0
          );
          y.value = { sent: Number($e?.sent) || 0, failed: Array.isArray($e?.failed) ? $e.failed : [] }, $e?.skipped ? u.success(t.t("所有人都已采集过声纹，不用再发")) : y.value.failed.length || u.success($e?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch ($e) {
          m.value = ce.errorMessage($e);
        } finally {
          a.value = !1;
        }
      }
    }
    async function Be(L) {
      if (await s.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: L.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        a.value = !0, m.value = "";
        try {
          await re("voiceprint.delete", { personId: L.person.id }), u.success(t.t("已删除并撤回授权")), await J();
        } catch (te) {
          m.value = ce.errorMessage(te);
        } finally {
          a.value = !1;
        }
      }
    }
    async function he(L) {
      if (await s.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: L.person.name, n: L.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        a.value = !0, m.value = "";
        try {
          await re("voiceprint.samples.clear", { personId: L.person.id }), u.success(t.t("已删除补充样本")), await J();
        } catch (te) {
          m.value = ce.errorMessage(te);
        } finally {
          a.value = !1;
        }
      }
    }
    async function Se(L) {
      const Y = !L.autoLearn;
      if (!(!Y && !await s.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: L.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        a.value = !0, m.value = "";
        try {
          await re("voiceprint.autoLearn.set", { enabled: Y, ...L.person.id !== D.value ? { personId: L.person.id } : {} }), u.success(Y ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await J();
        } catch (te) {
          m.value = ce.errorMessage(te);
        } finally {
          a.value = !1;
        }
      }
    }
    function fe(L) {
      Object.assign(v, { personId: L, path: "", consent: !1 }), c.value = "", b.value && (b.value.value = ""), _.value = !0;
    }
    function j(L) {
      const Y = L.target.files?.[0];
      v.path = ei(Y), c.value = Y && !v.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function ne() {
      a.value = !0, c.value = "";
      try {
        await re("voiceprint.enroll", { personId: v.personId, path: v.path, consent: !0 }), _.value = !1, u.success(t.t("声纹已采集")), await J();
      } catch (L) {
        c.value = ce.errorMessage(L);
      } finally {
        a.value = !1;
      }
    }
    function ee(L) {
      Object.assign(A, { personId: L, consent: !1, recorded: null }), M.value = "", R.value = !0;
    }
    async function ge() {
      if (!(!A.recorded || !A.personId)) {
        a.value = !0, M.value = "";
        try {
          const L = await re("voiceprint.enrollData", {
            personId: A.personId,
            consent: !0,
            data: A.recorded.data,
            ext: A.recorded.ext
          });
          R.value = !1, u.success(L?.seconds ? t.t("声纹已采集（{s} 秒）", { s: L.seconds }) : t.t("声纹已采集")), await J();
        } catch (L) {
          M.value = ce.errorMessage(L);
        } finally {
          a.value = !1;
        }
      }
    }
    return (L, Y) => (e.openBlock(), e.createElementBlock("div", E1, [
      e.createElementVNode("header", b1, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(L.$t("声纹库")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(L.$t("员工在企微里打开采集链接，授权同意后录 10～15 秒，用于会议发言人识别（只在本场参会人中比对）")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", h1, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value || ie.value && !H.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: de
          }, [
            Y[16] || (Y[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(se.value),
              1
              /* TEXT */
            )
          ], 8, _1),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !B.value || ie.value && !H.value.rows.length,
            title: B.value ? "" : L.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: Ne
          }, [
            Y[17] || (Y[17] = e.createElementVNode(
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
          ], 8, B1)
        ])
      ]),
      B.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", S1, [
        Y[18] || (Y[18] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(L.$t("未连接企微：先在「消息推送」里配置企微自建应用或群机器人才能推送；也可以复制采集链接自己发。采集链接要先在「手机端」开启手机页服务。")),
          1
          /* TEXT */
        )
      ])),
      e.createElementVNode(
        "p",
        w1,
        e.toDisplayString(L.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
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
            " " + e.toDisplayString(L.$t("已推送 {a} 人", { a: y.value.sent })),
            1
            /* TEXT */
          ),
          y.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(L.$t("，{b} 人失败：{names}", { b: y.value.failed.length, names: y.value.failed.slice(0, 6).map((te) => L.$t("{p0}（{p1}）", { p0: I(te.personId), p1: te.error })).join(L.$t("；")) })),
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
      m.value ? (e.openBlock(), e.createElementBlock("p", D1, [
        Y[19] || (Y[19] = e.createElementVNode(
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
      ie.value ? (e.openBlock(), e.createElementBlock("div", C1, [
        Y[20] || (Y[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(L.$t("已选 {n} 人", { n: H.value.rows.length })),
            1
            /* TEXT */
          ),
          H.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(L.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: H.value.collected })),
                1
                /* TEXT */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        Y[21] || (Y[21] = e.createElementVNode(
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
          e.toDisplayString(L.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", T1, [
        e.createElementVNode("div", I1, [
          e.createElementVNode(
            "b",
            null,
            e.toDisplayString(T.value),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            "/ " + e.toDisplayString(L.$t("{n} 人", { n: o.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(L.$t("已采集")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", M1, [
          e.createElementVNode("i", A1, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${q.value}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(L.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: q.value, n: o.value.length - T.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", j1, [
        e.createElementVNode("nav", z1, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(r, (te) => e.createElementVNode("button", {
              key: te.key,
              type: "button",
              role: "tab",
              "aria-selected": k.value === te.key,
              class: e.normalizeClass({ on: k.value === te.key }),
              "data-test": `mm-vp-filter-${te.key}`,
              onClick: (ve) => {
                k.value = te.key, V.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(te.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(W(te.key)),
                1
                /* TEXT */
              )
            ], 10, L1)),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        Y[25] || (Y[25] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", F1, [
          Y[22] || (Y[22] = e.createElementVNode(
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
            "onUpdate:modelValue": Y[0] || (Y[0] = (te) => p.value = te),
            type: "search",
            placeholder: L.$t("搜索员工"),
            "aria-label": L.$t("搜索员工"),
            onInput: Y[1] || (Y[1] = (te) => V.value = 1)
          }, null, 40, P1), [
            [e.vModelText, p.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: Y[2] || (Y[2] = (te) => ee(""))
        }, [
          Y[23] || (Y[23] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(L.$t("现场录音")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-import",
          onClick: Y[3] || (Y[3] = (te) => fe(""))
        }, [
          Y[24] || (Y[24] = e.createElementVNode(
            "i",
            { class: "ri-upload-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(L.$t("导入录音代为采集")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", U1, [
        e.createElementVNode("table", O1, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", R1, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: G,
                  type: "checkbox",
                  checked: O.value === "all",
                  disabled: !P.value.length,
                  "aria-label": L.$t("全选当前筛选结果"),
                  title: L.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: P.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: K
                }, null, 40, q1)
              ]),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(L.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(L.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(L.$t("状态")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(L.$t("授权时间（个保法单独同意）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(L.$t("采集时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                K1,
                e.toDisplayString(L.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            w.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", H1, [
              e.createElementVNode(
                "td",
                W1,
                e.toDisplayString(i.value ? L.$t("加载中…") : L.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(w.value.rows, (te) => (e.openBlock(), e.createElementBlock("tr", {
                key: te.person.id,
                class: e.normalizeClass({ picked: h.value.has(te.person.id) }),
                "data-test": `mm-vp-row-${te.person.id}`
              }, [
                e.createElementVNode("td", Y1, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: h.value.has(te.person.id),
                    disabled: !!te.left,
                    "aria-label": L.$t("选择 {name}", { name: te.person.name }),
                    title: te.left ? L.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${te.person.id}`,
                    onChange: (ve) => Z(te)
                  }, null, 40, J1)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(at, {
                    name: te.person.name
                  }, null, 8, ["name"]),
                  te.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${te.person.id}`
                  }, e.toDisplayString(L.$t("已离职")), 9, Q1)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(te.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", X1, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", te.status === "collected" ? "ok" : "warn"]),
                      title: g(te)
                    }, e.toDisplayString(te.status === "collected" ? L.$t("已采集") : L.$t("未采集")), 11, Z1),
                    te.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: L.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${te.person.id}`
                    }, e.toDisplayString(L.$t("建议重录")), 9, x1)) : e.createCommentVNode("v-if", !0),
                    te.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: L.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${te.person.id}`
                    }, [
                      Y[26] || (Y[26] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(te.extraCount ? L.$t("会议补充 {n} 条", { n: te.extraCount }) : L.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, e$)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", t$, [
                  e.createTextVNode(
                    e.toDisplayString(te.consentAt ? e.unref(Re)(te.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  te.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${te.person.id}`
                  }, e.toDisplayString(E(te)), 9, l$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  n$,
                  e.toDisplayString(te.enrolledAt ? e.unref(Re)(te.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", a$, [
                  te.status === "collected" && te.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: a.value,
                    "data-test": `mm-vp-del-${te.person.id}`,
                    onClick: (ve) => Be(te)
                  }, e.toDisplayString(L.$t("删除（已离职）")), 9, o$)) : te.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      te.person.id === D.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (ve) => Se(te)
                          }, e.toDisplayString(te.autoLearn ? L.$t("关闭会议补充") : L.$t("开启会议补充")), 9, s$),
                          Y[27] || (Y[27] = e.createElementVNode(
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
                      )) : U.value && te.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-learn-off-${te.person.id}`,
                            onClick: (ve) => Se(te)
                          }, e.toDisplayString(L.$t("关闭会议补充")), 9, r$),
                          Y[28] || (Y[28] = e.createElementVNode(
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
                      te.extraCount && (te.person.id === D.value || U.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-samples-clear-${te.person.id}`,
                            title: N(te),
                            onClick: (ve) => he(te)
                          }, e.toDisplayString(L.$t("删除补充样本")), 9, i$),
                          Y[29] || (Y[29] = e.createElementVNode(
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
                      te.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 3 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-copy-${te.person.id}`,
                            onClick: (ve) => pe(te)
                          }, e.toDisplayString(L.$t("复制重录链接")), 9, c$),
                          Y[30] || (Y[30] = e.createElementVNode(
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
                        "data-test": `mm-vp-rec-${te.person.id}`,
                        onClick: (ve) => ee(te.person.id)
                      }, e.toDisplayString(L.$t("现场重录")), 9, d$),
                      Y[31] || (Y[31] = e.createElementVNode(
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
                        "data-test": `mm-vp-del-${te.person.id}`,
                        onClick: (ve) => Be(te)
                      }, e.toDisplayString(L.$t("删除（撤回授权）")), 9, m$)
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
                        "data-test": `mm-vp-rec-${te.person.id}`,
                        onClick: (ve) => ee(te.person.id)
                      }, e.toDisplayString(L.$t("现场录音")), 9, u$),
                      Y[32] || (Y[32] = e.createElementVNode(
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
                        "data-test": `mm-vp-copy-${te.person.id}`,
                        onClick: (ve) => pe(te)
                      }, e.toDisplayString(L.$t("复制链接")), 9, p$),
                      Y[33] || (Y[33] = e.createElementVNode(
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
                        onClick: (ve) => fe(te.person.id)
                      }, e.toDisplayString(L.$t("代为采集")), 9, v$)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, G1))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", k$, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(L.$t("共 {n} 人", { n: X.value.length })),
          1
          /* TEXT */
        ),
        Y[36] || (Y[36] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        w.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": L.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: w.value.page <= 1,
            "aria-label": L.$t("上一页"),
            onClick: Y[4] || (Y[4] = (te) => V.value = w.value.page - 1)
          }, [...Y[34] || (Y[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, y$),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(w.value.pages, (te) => (e.openBlock(), e.createElementBlock("button", {
              key: te,
              type: "button",
              class: e.normalizeClass({ on: te === w.value.page }),
              "aria-current": te === w.value.page ? "page" : void 0,
              onClick: (ve) => V.value = te
            }, e.toDisplayString(te), 11, f$))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: w.value.page >= w.value.pages,
            "aria-label": L.$t("下一页"),
            onClick: Y[5] || (Y[5] = (te) => V.value = w.value.page + 1)
          }, [...Y[35] || (Y[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, $$)
        ], 8, g$)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(wt, {
        open: _.value,
        title: L.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: L.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: Y[9] || (Y[9] = (te) => _.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: Y[8] || (Y[8] = (te) => _.value = !1)
            },
            e.toDisplayString(L.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !v.personId || !v.path || !v.consent,
            "data-test": "mm-vp-import-submit",
            onClick: ne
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
              e.toDisplayString(L.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, B$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", N$, [
            e.createElementVNode("div", V$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(L.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Je, {
                modelValue: v.personId,
                "onUpdate:modelValue": Y[6] || (Y[6] = (te) => v.personId = te),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", E$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(L.$t("录音文件")),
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
                  onChange: j
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              v.path ? (e.openBlock(), e.createElementBlock(
                "small",
                b$,
                e.toDisplayString(v.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", h$, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": Y[7] || (Y[7] = (te) => v.consent = te),
                  type: "checkbox",
                  "data-test": "mm-vp-consent"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, v.consent]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(L.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            c.value ? (e.openBlock(), e.createElementBlock("p", _$, [
              Y[37] || (Y[37] = e.createElementVNode(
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
      }, 8, ["open", "title", "description"]),
      e.createVNode(wt, {
        open: R.value,
        title: L.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: L.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: Y[15] || (Y[15] = (te) => R.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: Y[14] || (Y[14] = (te) => R.value = !1)
            },
            e.toDisplayString(L.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !A.personId || !A.recorded || !A.consent,
            "data-test": "mm-vp-rec-submit",
            onClick: ge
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
              e.toDisplayString(L.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, j$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", S$, [
            e.createElementVNode("div", w$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(L.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Je, {
                modelValue: A.personId,
                "onUpdate:modelValue": Y[10] || (Y[10] = (te) => A.personId = te),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              A.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                D$,
                e.toDisplayString(L.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            R.value ? (e.openBlock(), e.createBlock(Sl, {
              key: 0,
              script: S.value,
              disabled: a.value,
              onRecorded: Y[11] || (Y[11] = (te) => A.recorded = te),
              onReset: Y[12] || (Y[12] = (te) => A.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", C$, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": Y[13] || (Y[13] = (te) => A.consent = te),
                type: "checkbox",
                disabled: !A.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, T$), [
                [e.vModelCheckbox, A.consent]
              ]),
              A.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                M$,
                e.toDisplayString(A.personId === D.value ? L.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : L.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                I$,
                e.toDisplayString(L.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            M.value ? (e.openBlock(), e.createElementBlock("p", A$, [
              Y[38] || (Y[38] = e.createElementVNode(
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
}), F$ = /* @__PURE__ */ ke(L$, [["__scopeId", "data-v-de34ed81"]]), P$ = {
  class: "mm-so",
  "data-test": "mm-org"
}, U$ = { class: "mm-sp__head" }, O$ = { class: "ss-actions" }, R$ = ["disabled"], q$ = ["disabled"], K$ = {
  key: 0,
  class: "ss-note warn"
}, H$ = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, W$ = {
  key: 2,
  class: "ss-note danger"
}, G$ = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, Y$ = { class: "mm-so__lasthead" }, J$ = {
  key: 0,
  class: "ss-chip bad"
}, Q$ = {
  key: 0,
  class: "ss-note danger"
}, X$ = { class: "mm-so__diff" }, Z$ = ["disabled", "aria-expanded", "onClick"], x$ = {
  key: 1,
  class: "mm-so__names"
}, eN = {
  key: 4,
  class: "ss-muted"
}, tN = { class: "mm-so__cols" }, lN = ["aria-label"], nN = { class: "mm-so__cap" }, aN = ["data-test", "onClick"], oN = {
  key: 0,
  class: "ss-muted"
}, sN = { class: "ss-table-wrap" }, rN = { class: "ss-table" }, iN = { key: 0 }, cN = {
  colspan: "7",
  class: "mm-so__empty"
}, dN = ["data-test"], mN = ["placeholder"], uN = ["placeholder"], pN = { class: "mm-so__ops" }, vN = ["disabled", "onClick"], kN = ["title"], gN = { class: "mono" }, yN = { class: "mm-so__ops" }, fN = ["data-test", "onClick"], $N = /* @__PURE__ */ e.defineComponent({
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
    ], s = l, u = r, o = be.useNotificationStore(), i = e.ref(!1), a = e.ref(""), m = e.ref(null), d = e.ref(""), y = e.ref(""), k = e.computed(() => !!ye.value?.wecomConnected), p = (N) => ye.value?.org.source !== "demo" || !!N.wecomIdManual, V = (N) => N.mobile || N.wecomUserId && p(N) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), _ = e.ref(""), v = e.reactive({ mobile: "", wecomUserId: "" });
    function c(N) {
      _.value = N.id, v.mobile = N.mobile || "", v.wecomUserId = N.wecomUserId && p(N) ? N.wecomUserId : "";
    }
    async function b(N) {
      i.value = !0, a.value = "";
      try {
        const f = { personId: N.id, mobile: v.mobile.trim() };
        (v.wecomUserId.trim() || p(N)) && (f.wecomUserId = v.wecomUserId.trim()), await re("org.person.contact", f), _.value = "", o.success(t.t("已保存")), u("changed");
      } catch (f) {
        a.value = ce.errorMessage(f);
      } finally {
        i.value = !1;
      }
    }
    async function R() {
      i.value = !0, a.value = "";
      try {
        const N = await re("org.importFile");
        if (!N) return;
        m.value = N, o.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: N.added.length, b: N.changed.length, c: N.left.length })), u("changed");
      } catch (N) {
        a.value = ce.errorMessage(N);
      } finally {
        i.value = !1;
      }
    }
    const A = e.computed(() => m.value ?? ye.value?.org.lastSync ?? null), M = e.computed(() => s.people.filter((N) => N.deptId === y.value && !N.left)), B = (N) => s.people.find((f) => f.id === N)?.name || N, D = (N) => s.people.filter((f) => f.deptId === N && !f.left).length, U = (N) => N.leaderIds.map(B).join(t.t("、")), E = (N) => {
      const f = s.depts.find((T) => T.id === y.value);
      return f ? f.leaderIds.indexOf(N) + 1 : 0;
    };
    e.watch(() => s.depts, (N) => {
      N.some((f) => f.id === y.value) || (y.value = N[0]?.id ?? "");
    }, { immediate: !0 });
    async function g() {
      i.value = !0, a.value = "";
      try {
        const N = await re("org.sync");
        m.value = N, N?.error ? a.value = N.error : o.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: N?.added?.length ?? 0, b: N?.changed?.length ?? 0, c: N?.left?.length ?? 0 })), u("changed");
      } catch (N) {
        a.value = ce.errorMessage(N);
      } finally {
        i.value = !1;
      }
    }
    return (N, f) => (e.openBlock(), e.createElementBlock("div", P$, [
      e.createElementVNode("header", U$, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(N.$t("通讯录同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(N.$t("人员只来自企微通讯录：部门、部门负责人（任务下发给第一位）、成员、职务、直属上级。系统内不维护人员信息；离职人员保留历史数据，不能再被选。")),
            1
            /* TEXT */
          ),
          e.createElementVNode("p", null, [
            e.createTextVNode(
              e.toDisplayString(N.$t("没有企微自建应用时，可以导入企微管理后台导出的通讯录表格（通讯录 → 批量导入/导出 → 导出成员）。群消息按手机号或企微账号提醒本人，表里没有的可以在下面逐个填。")) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              "data-test": "mm-org-link-contacts",
              onClick: f[0] || (f[0] = (T) => e.unref(Te)(e.unref(Ue).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(N.$t("去企微后台导出")) + " ",
                1
                /* TEXT */
              ),
              f[4] || (f[4] = e.createElementVNode(
                "i",
                { class: "ri-external-link-line" },
                null,
                -1
                /* CACHED */
              ))
            ])
          ])
        ]),
        e.createElementVNode("div", O$, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: i.value,
            "data-test": "mm-org-import",
            onClick: R
          }, [
            f[5] || (f[5] = e.createElementVNode(
              "i",
              { class: "ri-file-excel-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(N.$t("导入通讯录表格")),
              1
              /* TEXT */
            )
          ], 8, R$),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: i.value,
            "data-test": "mm-org-sync",
            onClick: g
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
              e.toDisplayString(N.$t("立即同步")),
              1
              /* TEXT */
            )
          ], 8, q$)
        ])
      ]),
      k.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", K$, [
        f[6] || (f[6] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(N.$t("未连接企微：「立即同步」会载入演示组织。到「消息推送」里填好 CorpID / AgentID / Secret 后再同步，就是真实通讯录。")),
          1
          /* TEXT */
        )
      ])),
      A.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", H$, [
        f[7] || (f[7] = e.createElementVNode(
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
            e.renderList(A.value.warnings, (T, q) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: q },
              e.toDisplayString(T),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", W$, [
        f[8] || (f[8] = e.createElementVNode(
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
      A.value ? (e.openBlock(), e.createElementBlock("section", G$, [
        e.createElementVNode("div", Y$, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(N.$t("上次同步")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(e.unref(Re)(A.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(N.$t("操作人 {name}", { name: B(A.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", A.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(A.value.source === "wecom" ? N.$t("企微通讯录") : A.value.source === "import" ? N.$t("导入的通讯录") : N.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          A.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            J$,
            e.toDisplayString(N.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        A.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          Q$,
          e.toDisplayString(A.value.error),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", X$, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n, (T) => e.createElementVNode(
              "li",
              {
                key: T.key,
                class: e.normalizeClass(T.key)
              },
              [
                e.createElementVNode("button", {
                  type: "button",
                  disabled: !A.value[T.key].length,
                  "aria-expanded": d.value === T.key,
                  onClick: (q) => d.value = d.value === T.key ? "" : T.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(A.value[T.key].length),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(T.title),
                    1
                    /* TEXT */
                  )
                ], 8, Z$)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        d.value && A.value[d.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          x$,
          e.toDisplayString(A.value[d.value].map(B).join(N.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        eN,
        e.toDisplayString(N.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", tN, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": N.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            nN,
            e.toDisplayString(N.$t("部门（{n}）", { n: l.depts.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l.depts, (T) => (e.openBlock(), e.createElementBlock("button", {
              key: T.id,
              type: "button",
              class: e.normalizeClass({ on: y.value === T.id }),
              "data-test": `mm-org-dept-${T.id}`,
              onClick: (q) => y.value = T.id
            }, [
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
                e.toDisplayString(N.$t("{n} 人", { n: D(T.id) })) + " · " + e.toDisplayString(N.$t("负责人 {names}", { names: U(T) || "—" })),
                1
                /* TEXT */
              )
            ], 10, aN))),
            128
            /* KEYED_FRAGMENT */
          )),
          l.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            oN,
            e.toDisplayString(N.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, lN),
        e.createElementVNode("div", sN, [
          e.createElementVNode("table", rN, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(N.$t("姓名")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(N.$t("职务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(N.$t("直属上级")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(N.$t("部门负责人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(N.$t("企微账号")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(N.$t("手机号")),
                  1
                  /* TEXT */
                ),
                f[9] || (f[9] = e.createElementVNode(
                  "th",
                  null,
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createElementVNode("tbody", null, [
              M.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", iN, [
                e.createElementVNode(
                  "td",
                  cN,
                  e.toDisplayString(N.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(M.value, (T) => (e.openBlock(), e.createElementBlock("tr", {
                  key: T.id,
                  "data-test": `mm-org-row-${T.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(at, {
                      name: T.name
                    }, null, 8, ["name"])
                  ]),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(T.title || "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(T.leaderId ? B(T.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    E(T.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", E(T.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(E(T.id) === 1 ? N.$t("第一负责人") : N.$t("负责人 {n}", { n: E(T.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  _.value === T.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": f[1] || (f[1] = (q) => v.wecomUserId = q),
                          class: "mm-so__in mono",
                          placeholder: N.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, mN), [
                          [e.vModelText, v.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": f[2] || (f[2] = (q) => v.mobile = q),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: N.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, uN), [
                          [e.vModelText, v.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", pN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: i.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (q) => b(T)
                        }, e.toDisplayString(N.$t("保存")), 9, vN),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: f[3] || (f[3] = (q) => _.value = "")
                          },
                          e.toDisplayString(N.$t("取消")),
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
                        title: V(T)
                      }, e.toDisplayString(T.wecomUserId && p(T) ? T.wecomUserId : "—"), 9, kN),
                      e.createElementVNode(
                        "td",
                        gN,
                        e.toDisplayString(T.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", yN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${T.id}`,
                          onClick: (q) => c(T)
                        }, e.toDisplayString(N.$t("编辑")), 9, fN)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, dN))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), NN = /* @__PURE__ */ ke($N, [["__scopeId", "data-v-8cd11796"]]), VN = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, EN = { class: "mm-sp__head" }, bN = {
  key: 0,
  class: "ss-note danger"
}, hN = { class: "mm-sr__cols" }, _N = { class: "mm-sr__card" }, BN = { class: "ss-muted" }, SN = { class: "mm-sr__card" }, wN = { class: "ss-muted" }, DN = {
  key: 1,
  class: "ss-note warn"
}, CN = { class: "ss-actions" }, TN = ["disabled"], IN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = Le.useDialog(), o = be.useNotificationStore(), i = e.ref(!1), a = e.ref(""), m = e.reactive({ adminIds: [], projectCreatorIds: [] }), d = (v, c) => v.length === c.length && v.every((b) => c.includes(b)), y = e.computed(() => !d(m.adminIds, n.settings.adminIds) || !d(m.projectCreatorIds, n.settings.projectCreatorIds)), k = e.computed(() => ye.value?.me.person?.id || ""), p = e.computed(() => !!k.value && n.settings.adminIds.includes(k.value) && !m.adminIds.includes(k.value));
    function V() {
      m.adminIds = [...n.settings.adminIds], m.projectCreatorIds = [...n.settings.projectCreatorIds];
    }
    e.watch(() => n.settings, V, { immediate: !0 });
    async function _() {
      if (!(p.value && !await u.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        i.value = !0, a.value = "";
        try {
          const v = await re("settings.save", { patch: { adminIds: m.adminIds, projectCreatorIds: m.projectCreatorIds } });
          o.success(t.t("角色权限已保存")), s("saved", v);
        } catch (v) {
          a.value = ce.errorMessage(v);
        } finally {
          i.value = !1;
        }
      }
    }
    return (v, c) => (e.openBlock(), e.createElementBlock("div", VN, [
      e.createElementVNode("header", EN, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(v.$t("角色权限")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(v.$t("菜单对所有人相同，按钮按角色显示。系统级角色只有两类：管理员（系统设置、切换当前身份）和可新建项目的人；项目负责人、主持人、发言人、任务负责人、部门负责人都按项目 / 会议自动产生。")),
            1
            /* TEXT */
          )
        ])
      ]),
      a.value ? (e.openBlock(), e.createElementBlock("p", bN, [
        c[2] || (c[2] = e.createElementVNode(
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
      e.createElementVNode("div", hN, [
        e.createElementVNode("section", _N, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(v.$t("管理员（{n}）", { n: m.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            BN,
            e.toDisplayString(v.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(Je, {
            modelValue: m.adminIds,
            "onUpdate:modelValue": c[0] || (c[0] = (b) => m.adminIds = b),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", SN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(v.$t("可新建项目的人（{n}）", { n: m.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            wN,
            e.toDisplayString(v.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(Je, {
            modelValue: m.projectCreatorIds,
            "onUpdate:modelValue": c[1] || (c[1] = (b) => m.projectCreatorIds = b),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      p.value ? (e.openBlock(), e.createElementBlock("p", DN, [
        c[3] || (c[3] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(v.$t("你把自己从管理员里去掉了：保存后将无法再进入系统设置。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", CN, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: i.value || !y.value || !m.adminIds.length,
          "data-test": "mm-roles-save",
          onClick: _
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
            e.toDisplayString(v.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, TN),
        y.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: V
          },
          e.toDisplayString(v.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), MN = /* @__PURE__ */ ke(IN, [["__scopeId", "data-v-cae13c9f"]]), AN = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, jN = ["aria-label"], zN = ["aria-checked"], LN = ["aria-checked"], FN = {
  key: 0,
  class: "ss-muted"
}, PN = { class: "mm-asr__tag" }, UN = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, ON = { class: "mm-asr__facts" }, RN = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, qN = { class: "mm-asr__act" }, KN = ["disabled"], HN = { key: 0 }, WN = ["disabled"], GN = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, YN = { class: "ss-table-wrap" }, JN = { class: "ss-table mm-asr__table" }, QN = { class: "num" }, XN = { class: "num" }, ZN = { class: "num" }, xN = { class: "num" }, eV = { class: "num" }, tV = ["data-test"], lV = { class: "num" }, nV = { class: "num" }, aV = { class: "num" }, oV = { class: "num" }, sV = { class: "num" }, rV = { class: "mm-asr__cell-act" }, iV = { class: "ss-chip ok" }, cV = ["disabled", "data-test", "onClick"], dV = ["disabled", "data-test", "onClick"], mV = {
  key: 2,
  class: "ss-muted"
}, uV = { class: "ss-muted mm-asr__src" }, pV = { class: "ss-field mm-asr__pref" }, vV = { value: "auto" }, kV = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, gV = { class: "ss-field" }, yV = { value: "dashscope" }, fV = { value: "siliconflow" }, $V = { value: "custom" }, NV = { class: "ss-field" }, VV = { class: "ss-field" }, EV = { id: "mm-asr-models" }, bV = ["value"], hV = { class: "ss-field" }, _V = {
  key: 0,
  class: "mm-asr__set"
}, BV = { class: "mm-asr__secret" }, SV = ["type", "placeholder"], wV = ["title"], DV = { class: "ss-note info" }, CV = { class: "mm-asr__act" }, TV = ["disabled"], IV = ["disabled"], MV = ["disabled"], AV = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, jV = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, zV = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, LV = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(l, { expose: r, emit: n }) {
    const s = n, u = be.useNotificationStore(), o = e.ref(null), i = e.ref(!1), a = e.ref(!1), m = e.ref(""), d = e.ref(""), y = e.ref(""), k = e.ref(""), p = e.ref(null), V = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), _ = e.ref("local"), v = e.ref("auto"), c = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), b = e.ref(!1), R = e.ref(""), A = e.ref(!1), M = e.computed(() => o.value?.asr.presets ?? []), B = e.computed(() => M.value.find((J) => J.id === c.provider)), D = e.computed(() => B.value?.models ?? []), U = e.computed(() => B.value?.keyUrl || ""), E = e.computed(() => !!o.value?.models.asrReady), g = e.computed(() => o.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), N = e.computed(() => {
      const J = o.value?.recommend, I = o.value?.hardware;
      if (!J?.downgradeReason || !I) return "";
      const S = J.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: I.memGb }) : J.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: I.cores }) : t.t("磁盘只剩 {n} GB", { n: I.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: S });
    }), f = e.computed(() => {
      const J = o.value;
      if (!J) return [];
      const I = J.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: I ? t.t("约 {n} 分钟", { n: I.firered }) : "—", size: "1.2 GB", ready: !!J.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: I ? t.t("约 {n} 分钟", { n: I.sensevoice }) : "—", size: "228 MB", ready: !!J.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: J.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function T(J) {
      _.value = J.asr.mode, v.value = J.asr.localModel;
      const I = J.asr.cloud, S = I?.provider ?? "dashscope", Q = J.asr.presets.find((de) => de.id === S);
      Object.assign(c, { provider: S, baseUrl: I?.baseUrl ?? Q?.baseUrl ?? "", model: I?.model ?? Q?.models[0] ?? "", apiKey: "" });
    }
    function q(J) {
      if (!J) return;
      const I = J.activeId && V.has(J.activeId) ? J.activeId : (J.queue || []).find((Q) => V.has(Q)) || "", S = !!y.value;
      y.value = I, I ? (k.value = J.line || t.t("正在下载…"), p.value = typeof J.percent == "number" ? J.percent : null, d.value = "") : (p.value = null, J.error ? (d.value = J.error, k.value = "") : S && (k.value = J.line || t.t("下载完成")));
    }
    async function W() {
      i.value = !0;
      try {
        const J = await re("setup.status");
        o.value = J, J && (T(J), q(J.modelDownload)), J?.modelDownload?.error || (d.value = "");
      } catch (J) {
        d.value = ce.errorMessage(J);
      } finally {
        i.value = !1;
      }
    }
    async function X(J, I) {
      a.value = !0, m.value = J, d.value = "";
      try {
        await I();
      } catch (S) {
        d.value = ce.errorMessage(S);
      } finally {
        a.value = !1, m.value = "";
      }
    }
    function w(J) {
      if (R.value = "", J === "cloud") {
        _.value = "cloud";
        return;
      }
      _.value = "local", o.value?.asr.mode !== "local" && h();
    }
    function h() {
      return X("mode", async () => {
        const J = await re("asr.mode.save", { mode: _.value === "cloud" ? "cloud" : "local", localModel: v.value });
        o.value && J && (o.value.asr = J), s("changed");
      });
    }
    function G() {
      const J = B.value;
      c.baseUrl = J?.baseUrl ?? "", c.model = J?.models[0] ?? "", R.value = "";
    }
    function ie() {
      return { provider: c.provider, baseUrl: c.baseUrl.trim(), model: c.model.trim(), apiKey: c.apiKey.trim() };
    }
    function P() {
      return R.value = "", X("test", async () => {
        const J = await re("asr.cloud.test", ie());
        A.value = !!J?.ok, R.value = J?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: J.ms ?? 0 }) : J?.error || t.t("连接失败");
      });
    }
    function O() {
      return X("save", async () => {
        await re("asr.cloud.save", ie());
        const J = await re("asr.mode.save", { mode: "cloud", localModel: v.value });
        o.value && J && (o.value.asr = J), c.apiKey = "", b.value = !1, u.success(t.t("已改为在线接口转写")), s("changed");
      });
    }
    function H() {
      return window.confirm(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。")) ? X("clear", async () => {
        const J = await re("asr.cloud.save", { clear: !0 });
        o.value && J && (o.value.asr = J, T(o.value)), s("changed");
      }) : Promise.resolve();
    }
    async function C() {
      if (b.value) {
        b.value = !1;
        return;
      }
      if (!c.apiKey && o.value?.asr.cloud?.hasKey)
        try {
          c.apiKey = (await re("asr.cloud.reveal"))?.apiKey || "";
        } catch (J) {
          d.value = ce.errorMessage(J);
          return;
        }
      b.value = !0;
    }
    function se() {
      Te(U.value);
    }
    const $ = () => window.electronAPI?.pyExt;
    async function Z(J, I = !1) {
      const S = I ? [...J] : J.filter((de) => !(de === "asr-meeting-firered2" && o.value?.models.fireRed) && !(de === "asr-meeting-sensevoice" && o.value?.models.senseVoice));
      if (!S.length) {
        k.value = t.t("下载完成"), s("changed");
        return;
      }
      d.value = "", y.value = S[0], p.value = 0, k.value = t.t("开始下载…");
      try {
        const de = await re("model.download.start", { ids: S, ...I ? { force: !0 } : {} });
        q(de);
        return;
      } catch (de) {
        const pe = ce.errorMessage(de);
        if (!/未知操作|unexpected action/i.test(pe)) {
          y.value = "", p.value = null, d.value = pe;
          return;
        }
      }
      const Q = $();
      if (!Q?.install) {
        y.value = "", p.value = null, d.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const de of S) {
          y.value = de, k.value = t.t("开始下载…"), I && Q.remove && await Q.remove(de);
          const pe = await Q.install(de);
          if (!pe?.ok) {
            d.value = pe?.error || t.t("下载失败");
            break;
          }
          await W();
        }
        d.value || (k.value = t.t("下载完成")), s("changed");
      } catch (de) {
        d.value = ce.errorMessage(de);
      } finally {
        y.value = "", p.value = null;
      }
    }
    let K = null, me = null;
    return e.onMounted(() => {
      W(), me = qe((I) => {
        if (I.type !== "model_download") return;
        const S = y.value;
        q(I.status), S && !y.value && W().then(() => s("changed"));
      });
      const J = $();
      J?.onInstallProgress && (K = J.onInstallProgress((I) => {
        I?.id && I.id === y.value && I.line && (k.value = String(I.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        K?.();
      } catch {
      }
      try {
        me?.();
      } catch {
      }
    }), r({ reload: W }), (J, I) => (e.openBlock(), e.createElementBlock("section", AN, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": J.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": _.value !== "cloud",
          class: e.normalizeClass({ on: _.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: I[0] || (I[0] = (S) => w("local"))
        }, [
          I[10] || (I[10] = e.createElementVNode(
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
              e.toDisplayString(J.$t("本机模型")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(J.$t("推荐 · 录音不出这台电脑")),
              1
              /* TEXT */
            )
          ])
        ], 10, zN),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": _.value === "cloud",
          class: e.normalizeClass({ on: _.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: I[1] || (I[1] = (S) => w("cloud"))
        }, [
          I[11] || (I[11] = e.createElementVNode(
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
              e.toDisplayString(J.$t("在线接口")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(J.$t("填自己的语音识别 API")),
              1
              /* TEXT */
            )
          ])
        ], 10, LN)
      ], 8, jN),
      i.value && !o.value ? (e.openBlock(), e.createElementBlock("p", FN, [
        I[12] || (I[12] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          " " + e.toDisplayString(J.$t("正在检测这台电脑…")),
          1
          /* TEXT */
        )
      ])) : o.value && _.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode(
            "article",
            {
              class: e.normalizeClass(["mm-asr__best", { ready: E.value }]),
              "data-test": "mm-asr-best"
            },
            [
              e.createElementVNode("header", null, [
                e.createElementVNode("span", PN, [
                  I[13] || (I[13] = e.createElementVNode(
                    "i",
                    { class: "ri-medal-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(J.$t("为这台电脑推荐")),
                    1
                    /* TEXT */
                  )
                ]),
                E.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  UN,
                  e.toDisplayString(J.$t("已就绪")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(g.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(g.value.desc),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", ON, [
                e.createElementVNode("li", null, [
                  I[14] || (I[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(J.$t("约 {n} MB", { n: o.value.recommend.sizeMb })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  I[15] || (I[15] = e.createElementVNode(
                    "i",
                    { class: "ri-timer-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(J.$t("1 小时录音约 {n} 分钟", { n: o.value.recommend.estMinPerHour })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  I[16] || (I[16] = e.createElementVNode(
                    "i",
                    { class: "ri-shield-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(J.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              o.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", RN, [
                I[17] || (I[17] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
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
              e.createElementVNode("div", qN, [
                E.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!y.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: I[3] || (I[3] = (S) => Z(o.value.recommend.installIds, !0))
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
                    e.toDisplayString(J.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, WN)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!y.value,
                      "data-test": "mm-asr-best-install",
                      onClick: I[2] || (I[2] = (S) => Z(o.value.recommend.installIds))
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
                        e.toDisplayString(J.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, KN),
                    o.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      HN,
                      e.toDisplayString(J.$t("会依次下载 SenseVoice（嘈杂片段的兜底）和 FireRedASR2")),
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
          e.createElementVNode("details", GN, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(J.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", YN, [
              e.createElementVNode("table", JN, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(J.$t("模型")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      QN,
                      e.toDisplayString(J.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      XN,
                      e.toDisplayString(J.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      ZN,
                      e.toDisplayString(J.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      xN,
                      e.toDisplayString(J.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      eV,
                      e.toDisplayString(J.$t("体积")),
                      1
                      /* TEXT */
                    ),
                    I[18] || (I[18] = e.createElementVNode(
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
                    e.renderList(f.value, (S) => (e.openBlock(), e.createElementBlock("tr", {
                      key: S.key,
                      "data-test": `mm-asr-row-${S.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(S.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(S.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        lV,
                        e.toDisplayString(S.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        nV,
                        e.toDisplayString(S.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        aV,
                        e.toDisplayString(S.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        oV,
                        e.toDisplayString(S.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        sV,
                        e.toDisplayString(S.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", rV, [
                        S.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              iV,
                              e.toDisplayString(J.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            S.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!y.value,
                              "data-test": `mm-asr-reinstall-${S.key}`,
                              onClick: (Q) => Z([S.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(y.value === S.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(J.$t("重新下载")),
                                1
                                /* TEXT */
                              )
                            ], 8, cV)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : S.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!y.value,
                          "data-test": `mm-asr-install-${S.key}`,
                          onClick: (Q) => Z([S.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(y.value === S.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(J.$t("下载")),
                            1
                            /* TEXT */
                          )
                        ], 8, dV)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          mV,
                          e.toDisplayString(J.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, tV))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              uV,
              e.toDisplayString(J.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", pV, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(J.$t("转写时用")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": I[4] || (I[4] = (S) => v.value = S),
                  "data-test": "mm-asr-pref",
                  onChange: I[5] || (I[5] = (S) => h())
                },
                [
                  e.createElementVNode(
                    "option",
                    vV,
                    e.toDisplayString(J.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
                    1
                    /* TEXT */
                  ),
                  I[19] || (I[19] = e.createElementVNode(
                    "option",
                    { value: "firered" },
                    "FireRedASR2",
                    -1
                    /* CACHED */
                  )),
                  I[20] || (I[20] = e.createElementVNode(
                    "option",
                    { value: "sensevoice" },
                    "SenseVoice",
                    -1
                    /* CACHED */
                  )),
                  I[21] || (I[21] = e.createElementVNode(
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
                [e.vModelSelect, v.value]
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : o.value && _.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", kV, [
        e.createElementVNode("label", gV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(J.$t("服务商")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": I[6] || (I[6] = (S) => c.provider = S),
              "data-test": "mm-asr-cloud-provider",
              onChange: G
            },
            [
              e.createElementVNode(
                "option",
                yV,
                e.toDisplayString(J.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                fV,
                e.toDisplayString(J.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
                1
                /* TEXT */
              ),
              I[22] || (I[22] = e.createElementVNode(
                "option",
                { value: "openai" },
                "OpenAI",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "option",
                $V,
                e.toDisplayString(J.$t("其他（OpenAI 兼容接口）")),
                1
                /* TEXT */
              )
            ],
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [e.vModelSelect, c.provider]
          ])
        ]),
        e.createElementVNode("label", NV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(J.$t("接口地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": I[7] || (I[7] = (S) => c.baseUrl = S),
              type: "url",
              spellcheck: "false",
              placeholder: "https://…/v1",
              "data-test": "mm-asr-cloud-url"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, c.baseUrl]
          ])
        ]),
        e.createElementVNode("label", VV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(J.$t("模型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": I[8] || (I[8] = (S) => c.model = S),
              type: "text",
              spellcheck: "false",
              list: "mm-asr-models",
              "data-test": "mm-asr-cloud-model"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, c.model]
          ]),
          e.createElementVNode("datalist", EV, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(D.value, (S) => (e.openBlock(), e.createElementBlock("option", {
                key: S,
                value: S
              }, null, 8, bV))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", hV, [
          e.createElementVNode("span", null, [
            I[23] || (I[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            o.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              _V,
              e.toDisplayString(J.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", BV, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": I[9] || (I[9] = (S) => c.apiKey = S),
              type: b.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: o.value.asr.cloud?.hasKey ? J.$t("已保存，点右边的眼睛查看") : J.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, SV), [
              [e.vModelDynamic, c.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: b.value ? J.$t("隐藏") : J.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: C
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
            ], 8, wV)
          ]),
          U.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(se, ["prevent"])
            },
            e.toDisplayString(J.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", DV, [
          I[24] || (I[24] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(J.$t("选在线接口后，会议录音会按片段（每段不超过 20 秒）上传到这个服务转写，按服务商的价格计费；认人（声纹）仍在本机。API Key 只加密保存在这台电脑。")),
            1
            /* TEXT */
          )
        ]),
        R.value ? (e.openBlock(), e.createElementBlock(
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
              e.toDisplayString(R.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", CV, [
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
                class: e.normalizeClass(m.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(J.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, TV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !c.model.trim() || !(c.apiKey.trim() || o.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: O
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(m.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(J.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, IV),
          o.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: a.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: H
          }, e.toDisplayString(J.$t("清除在线接口")), 9, MV)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      y.value && p.value !== null ? (e.openBlock(), e.createElementBlock("div", AV, [
        e.createElementVNode(
          "i",
          {
            style: e.normalizeStyle({ width: `${p.value}%` })
          },
          null,
          4
          /* STYLE */
        )
      ])) : e.createCommentVNode("v-if", !0),
      k.value ? (e.openBlock(), e.createElementBlock(
        "p",
        jV,
        e.toDisplayString(k.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      d.value ? (e.openBlock(), e.createElementBlock("p", zV, [
        I[25] || (I[25] = e.createElementVNode(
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
    ]));
  }
}), wl = /* @__PURE__ */ ke(LV, [["__scopeId", "data-v-aa00b6e5"]]), FV = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, PV = { class: "mm-sp__head" }, UV = {
  key: 0,
  class: "ss-note danger"
}, OV = { class: "mm-sa__block" }, RV = { class: "ss-muted" }, qV = { class: "mm-sa__block" }, KV = { class: "mm-sa__range" }, HV = { class: "ss-muted" }, WV = { class: "mm-sa__block" }, GV = { class: "ss-field" }, YV = ["placeholder"], JV = { class: "ss-field" }, QV = ["placeholder"], XV = { class: "ss-field" }, ZV = ["placeholder"], xV = { class: "ss-actions" }, eE = ["disabled"], tE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = be.useNotificationStore(), o = e.ref(!1), i = e.ref(""), a = e.reactive({ voiceprintThreshold: 0.55, planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function m(p) {
      const V = p.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(V.voiceprintThreshold) ? V.voiceprintThreshold : 0.55,
        planPrompt: V.planPrompt ?? "",
        summaryPrompt: V.summaryPrompt ?? "",
        organizePrompt: V.organizePrompt ?? ""
      };
    }
    const d = e.computed(() => JSON.stringify(m(n.settings)) !== JSON.stringify({ ...a, voiceprintThreshold: Number(a.voiceprintThreshold) }));
    function y() {
      Object.assign(a, m(n.settings));
    }
    e.watch(() => n.settings, y, { immediate: !0 });
    async function k() {
      o.value = !0, i.value = "";
      try {
        const p = Math.max(0, Math.min(1, Number(a.voiceprintThreshold) || 0.55)), V = {
          voiceprintThreshold: Math.round(p * 100) / 100,
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: a.planPrompt.trim(),
          summaryPrompt: a.summaryPrompt.trim(),
          organizePrompt: a.organizePrompt.trim()
        }, _ = await re("settings.save", { patch: { ai: V } });
        u.success(t.t("AI 能力配置已保存")), s("saved", _);
      } catch (p) {
        i.value = ce.errorMessage(p);
      } finally {
        o.value = !1;
      }
    }
    return (p, V) => (e.openBlock(), e.createElementBlock("div", FV, [
      e.createElementVNode("header", PV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(p.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(p.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      i.value ? (e.openBlock(), e.createElementBlock("p", UV, [
        V[4] || (V[4] = e.createElementVNode(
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
      e.createElementVNode("section", OV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(p.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(wl),
        e.createElementVNode(
          "p",
          RV,
          e.toDisplayString(p.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", qV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(p.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", KV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(p.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": V[0] || (V[0] = (_) => a.voiceprintThreshold = _),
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
          HV,
          e.toDisplayString(p.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", WV, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(p.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(p.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", GV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(p.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": V[1] || (V[1] = (_) => a.organizePrompt = _),
            rows: "4",
            placeholder: p.$t("留空使用内置")
          }, null, 8, YV), [
            [e.vModelText, a.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", JV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(p.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": V[2] || (V[2] = (_) => a.planPrompt = _),
            rows: "4",
            placeholder: p.$t("留空使用内置")
          }, null, 8, QV), [
            [e.vModelText, a.planPrompt]
          ])
        ]),
        e.createElementVNode("label", XV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(p.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": V[3] || (V[3] = (_) => a.summaryPrompt = _),
            rows: "4",
            placeholder: p.$t("留空使用内置")
          }, null, 8, ZV), [
            [e.vModelText, a.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", xV, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: o.value || !d.value,
          "data-test": "mm-ai-save",
          onClick: k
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
            e.toDisplayString(p.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, eE),
        d.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: y
          },
          e.toDisplayString(p.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), lE = /* @__PURE__ */ ke(tE, [["__scopeId", "data-v-4bd27b96"]]), nE = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, aE = { class: "mm-pf__head" }, oE = ["disabled", "title"], sE = { class: "ss-muted" }, rE = {
  key: 1,
  class: "ss-note danger"
}, iE = {
  key: 2,
  class: "mm-pf__empty"
}, cE = {
  key: 3,
  class: "ss-table-wrap"
}, dE = { class: "ss-table" }, mE = { class: "num" }, uE = ["data-test"], pE = { class: "nowrap" }, vE = { class: "nowrap" }, kE = { class: "mm-pf__err" }, gE = { class: "num" }, yE = ["disabled", "data-test", "onClick"], fE = {
  key: 4,
  class: "ss-muted"
}, $E = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(l) {
    const r = e.ref([]), n = e.ref(0), s = e.ref(!1), u = e.ref(""), o = e.ref(""), i = e.ref(null), a = e.computed(() => !!ye.value?.pushChannel || !!ye.value?.wecomConnected);
    async function m() {
      try {
        const k = await re("notice.push.failed");
        r.value = k?.items ?? [], n.value = k?.total ?? 0, o.value = "";
      } catch (k) {
        o.value = ce.errorMessage(k);
      } finally {
        s.value = !0;
      }
    }
    async function d(k) {
      u.value = k || "all", o.value = "", i.value = null;
      try {
        i.value = await re("notice.push.retry", k ? { ids: [k] } : { all: !0 }), await Promise.all([m(), we().catch(() => null)]);
      } catch (p) {
        o.value = ce.errorMessage(p);
      } finally {
        u.value = "";
      }
    }
    let y = null;
    return e.onMounted(() => {
      m(), y = qe((k) => {
        k.type === "changed" && k.scope === "notice" && !u.value && m();
      });
    }), e.onBeforeUnmount(() => y?.()), (k, p) => (e.openBlock(), e.createElementBlock("section", nE, [
      e.createElementVNode("div", aE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(k.$t("推送失败记录")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(k.$t("{n} 条", { n: n.value })),
            1
            /* TEXT */
          )
        ]),
        p[1] || (p[1] = e.createElementVNode(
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
          title: a.value ? "" : k.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: p[0] || (p[0] = (V) => d())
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
            e.toDisplayString(k.$t("全部重发")),
            1
            /* TEXT */
          )
        ], 8, oE)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        sE,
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
      o.value ? (e.openBlock(), e.createElementBlock("p", rE, [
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
      !r.value.length && s.value ? (e.openBlock(), e.createElementBlock(
        "p",
        iE,
        e.toDisplayString(k.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : r.value.length ? (e.openBlock(), e.createElementBlock("div", cE, [
        e.createElementVNode("table", dE, [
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
                mE,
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
              e.renderList(r.value, (V) => (e.openBlock(), e.createElementBlock("tr", {
                key: V.id,
                "data-test": `mm-push-row-${V.id}`
              }, [
                e.createElementVNode(
                  "td",
                  pE,
                  e.toDisplayString(e.unref(Pe)(V.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  vE,
                  e.toDisplayString(V.toName),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(V.title),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  kE,
                  e.toDisplayString(V.error),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", gE, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!u.value || !a.value,
                    "data-test": `mm-push-retry-${V.id}`,
                    onClick: (_) => d(V.id)
                  }, e.toDisplayString(u.value === V.id ? k.$t("发送中…") : k.$t("重发")), 9, yE)
                ])
              ], 8, uE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      n.value > r.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        fE,
        e.toDisplayString(k.$t("只列出最近 {n} 条", { n: r.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), NE = /* @__PURE__ */ ke($E, [["__scopeId", "data-v-f0a4a0e3"]]), VE = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, EE = { class: "mm-sp__head" }, bE = {
  key: 0,
  class: "ss-note danger"
}, hE = { class: "mm-sw__form" }, _E = { class: "ss-grid" }, BE = { class: "ss-field" }, SE = { class: "ss-field" }, wE = { class: "ss-field" }, DE = {
  key: 0,
  class: "mm-sw__set"
}, CE = { class: "mm-sw__secret" }, TE = ["type", "placeholder"], IE = ["title", "disabled"], ME = { class: "ss-field" }, AE = ["placeholder"], jE = { class: "ss-muted" }, zE = { class: "ss-actions" }, LE = ["disabled"], FE = ["disabled"], PE = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, UE = { class: "mm-sw__h" }, OE = { class: "mm-sw__steps" }, RE = { class: "ss-field" }, qE = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, KE = ["placeholder"], HE = { class: "ss-muted" }, WE = { class: "ss-actions" }, GE = ["disabled"], YE = ["disabled"], JE = ["disabled"], QE = { class: "mm-sw__events" }, XE = { class: "ss-table-wrap" }, ZE = { class: "ss-table" }, xE = { class: "num" }, eb = { class: "wrap" }, tb = { class: "wrap" }, lb = { class: "ss-muted" }, nb = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: r }) {
    const n = l, s = r, u = t.t("标题 + 摘要 + 按钮"), o = [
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
    ], i = Le.useDialog(), a = be.useNotificationStore(), m = e.ref(!1), d = e.ref(""), y = e.ref(""), k = e.ref(null), p = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), V = e.computed(() => !!ye.value?.wecomConnected), _ = e.computed(() => ye.value?.pushChannel ?? (V.value ? "app" : null)), v = e.ref(""), c = e.ref(!1);
    async function b() {
      if (!c.value && !p.secret && n.settings.wecom.hasSecret)
        try {
          const f = await re("wecom.secret.reveal");
          p.secret = f?.secret || "";
        } catch (f) {
          y.value = ce.errorMessage(f);
          return;
        }
      c.value = !c.value;
    }
    const R = e.ref(null), A = e.computed(() => !p.corpId.trim() && !p.agentId.trim()), M = e.computed(() => A.value ? !!(n.settings.wecom.corpId || n.settings.wecom.agentId || n.settings.wecom.hasSecret) : !!p.corpId.trim() && !!p.agentId.trim() && (n.settings.wecom.hasSecret || !!p.secret));
    e.watch(() => n.settings.wecom, (f) => {
      Object.assign(p, { corpId: f?.corpId ?? "", agentId: f?.agentId ?? "", secret: p.secret, cardBaseUrl: f?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function B() {
      if (!(A.value && !await i.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        m.value = !0, d.value = "save", y.value = "", k.value = null;
        try {
          const f = { corpId: p.corpId.trim(), agentId: p.agentId.trim(), cardBaseUrl: p.cardBaseUrl.trim() };
          p.secret && (f.secret = p.secret), await re("wecom.save", f), A.value && (p.secret = "", c.value = !1), a.success(A.value ? t.t("已断开企微") : t.t("企微配置已保存")), s("saved"), await we().catch(() => null);
        } catch (f) {
          y.value = ce.errorMessage(f);
        } finally {
          m.value = !1, d.value = "";
        }
      }
    }
    async function D(f, T) {
      m.value = !0, d.value = f, y.value = "", R.value = null;
      try {
        await T();
      } catch (q) {
        R.value = { ok: !1, error: ce.errorMessage(q) };
      } finally {
        m.value = !1, d.value = "";
      }
    }
    function U() {
      return D("hook", async () => {
        await re("wecom.webhook.save", { url: v.value.trim() }), v.value = "", a.success(t.t("群机器人已保存")), s("saved"), await we().catch(() => null);
      });
    }
    function E() {
      return D("hookTest", async () => {
        const f = await re("wecom.webhook.test");
        R.value = { ok: !!f?.ok, error: f?.error };
      });
    }
    async function g() {
      await i.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await D("hook", async () => {
        await re("wecom.webhook.save", { url: "" }), a.success(t.t("已移除群机器人")), s("saved"), await we().catch(() => null);
      });
    }
    async function N() {
      m.value = !0, d.value = "test", y.value = "", k.value = null;
      try {
        const f = await re("wecom.test");
        k.value = { ok: !!f?.ok, error: f?.error }, await we().catch(() => null);
      } catch (f) {
        k.value = { ok: !1, error: ce.errorMessage(f) };
      } finally {
        m.value = !1, d.value = "";
      }
    }
    return (f, T) => (e.openBlock(), e.createElementBlock("div", VE, [
      e.createElementVNode("header", EE, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(f.$t("消息推送")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(f.$t("配置企业微信自建应用后，通讯录真实同步、14 类通知以卡片推到企微；没配置时用演示组织，通知只进系统内消息中心。卡片只放标题、摘要和按钮，长文在系统内看。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(f.$t("配不了自建应用（要 CorpID、Secret 和企业可信 IP）时，可以只配一个「企微群机器人」：通知发到一个企微群里并点名提醒相关的人，见下方。")),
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
          e.toDisplayString(_.value === "app" ? f.$t("企微已连接") : _.value === "webhook" ? f.$t("群机器人已连接") : f.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", bE, [
        T[8] || (T[8] = e.createElementVNode(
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
            e.toDisplayString(k.value.ok ? f.$t("连接正常") : k.value.error || f.$t("连接失败")),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", hE, [
        e.createElementVNode("div", _E, [
          e.createElementVNode("label", BE, [
            T[9] || (T[9] = e.createElementVNode(
              "span",
              null,
              "CorpID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": T[0] || (T[0] = (q) => p.corpId = q),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-corp"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, p.corpId]
            ])
          ]),
          e.createElementVNode("label", SE, [
            T[10] || (T[10] = e.createElementVNode(
              "span",
              null,
              "AgentID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": T[1] || (T[1] = (q) => p.agentId = q),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-agent"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, p.agentId]
            ])
          ]),
          e.createElementVNode("label", wE, [
            e.createElementVNode("span", null, [
              T[11] || (T[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              l.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                DE,
                e.toDisplayString(f.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", CE, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": T[2] || (T[2] = (q) => p.secret = q),
                type: c.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: l.settings.wecom.hasSecret ? f.$t("已保存，点右边的眼睛查看") : f.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, TE), [
                [e.vModelDynamic, p.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: c.value ? f.$t("隐藏") : f.$t("查看"),
                disabled: m.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: b
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(c.value ? "ri-eye-off-line" : "ri-eye-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, IE)
            ])
          ])
        ]),
        e.createElementVNode("label", ME, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(f.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": T[3] || (T[3] = (q) => p.cardBaseUrl = q),
            type: "url",
            placeholder: f.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, AE), [
            [e.vModelText, p.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          jE,
          e.toDisplayString(f.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", zE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: m.value || !M.value,
            "data-test": "mm-wecom-save",
            onClick: B
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(m.value && d.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, LE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: m.value || !l.settings.wecom.hasSecret && !V.value,
            "data-test": "mm-wecom-test",
            onClick: N
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(m.value && d.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(f.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, FE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: T[4] || (T[4] = (q) => e.unref(Te)(e.unref(Ue).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(f.$t("打开企微·我的企业")) + " ",
              1
              /* TEXT */
            ),
            T[12] || (T[12] = e.createElementVNode(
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
            onClick: T[5] || (T[5] = (q) => e.unref(Te)(e.unref(Ue).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(f.$t("打开企微·应用管理")) + " ",
              1
              /* TEXT */
            ),
            T[13] || (T[13] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ])
      ]),
      e.createElementVNode("section", PE, [
        e.createElementVNode("h4", UE, [
          e.createTextVNode(
            e.toDisplayString(f.$t("企微群机器人")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(f.$t("没有自建应用时用：通知发到一个企微群里，并点名提醒要处理的人")),
            1
            /* TEXT */
          ),
          T[15] || (T[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: T[6] || (T[6] = (q) => e.unref(Te)(e.unref(Ue).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(f.$t("查看企微官方说明")) + " ",
              1
              /* TEXT */
            ),
            T[14] || (T[14] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ]),
        e.createElementVNode("ol", OE, [
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(f.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(f.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(f.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", RE, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(f.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              qE,
              e.toDisplayString(f.$t("已配置")) + " " + e.toDisplayString(l.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": T[7] || (T[7] = (q) => v.value = q),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: l.settings.wecom.hasWebhook ? f.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, KE), [
            [e.vModelText, v.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          HE,
          e.toDisplayString(f.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
          1
          /* TEXT */
        ),
        R.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", R.value.ok ? "ok" : "danger"]),
            "data-test": "mm-webhook-result"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(R.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(R.value.ok ? f.$t("已发到群里，请到企微群里看一眼") : R.value.error || f.$t("发送失败")),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", WE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: m.value || !v.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: U
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(m.value && d.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, GE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: m.value || !l.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: E
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(m.value && d.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(f.$t("测试发送")),
              1
              /* TEXT */
            )
          ], 8, YE),
          l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: m.value,
            "data-test": "mm-webhook-remove",
            onClick: g
          }, [
            T[16] || (T[16] = e.createElementVNode(
              "i",
              { class: "ri-delete-bin-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(f.$t("移除")),
              1
              /* TEXT */
            )
          ], 8, JE)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(NE),
      e.createElementVNode("section", QE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(f.$t("14 类通知")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(f.$t("只发提醒，不改任何状态")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", XE, [
          e.createElementVNode("table", ZE, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                T[17] || (T[17] = e.createElementVNode(
                  "th",
                  null,
                  "#",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(f.$t("事件")),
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
                  e.toDisplayString(f.$t("卡片内容")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("tbody", null, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(o, (q, W) => e.createElementVNode("tr", { key: W }, [
                  e.createElementVNode(
                    "td",
                    xE,
                    e.toDisplayString(W + 1),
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
                    eb,
                    e.toDisplayString(q.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    tb,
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
          lb,
          e.toDisplayString(f.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), ab = /* @__PURE__ */ ke(nb, [["__scopeId", "data-v-c940056b"]]), ob = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, sb = {
  class: "mm-spa",
  "data-test": "mm-params"
}, rb = { class: "mm-sp__head" }, ib = {
  key: 0,
  class: "ss-note danger"
}, cb = { class: "mm-spa__list" }, db = { class: "mm-spa__num" }, mb = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], ub = {
  key: 1,
  class: "ss-note warn"
}, pb = { class: "ss-actions" }, vb = ["disabled"], kb = /* @__PURE__ */ e.defineComponent({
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
    ], s = l, u = r, o = be.useNotificationStore(), i = e.ref(!1), a = e.ref(""), m = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), d = e.computed(() => n.some((_) => Number(m[_.key]) !== s.settings[_.key])), y = e.computed(() => {
      for (const _ of n) {
        const v = Number(m[_.key]);
        if (!Number.isInteger(v) || v < _.min || v > _.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: _.title, a: _.min, b: _.max });
      }
      return "";
    });
    function k() {
      for (const _ of n) m[_.key] = s.settings[_.key];
    }
    function p() {
      for (const _ of n) m[_.key] = ob[_.key];
    }
    e.watch(() => s.settings, k, { immediate: !0 });
    async function V() {
      i.value = !0, a.value = "";
      try {
        const _ = Object.fromEntries(n.map((c) => [c.key, Number(m[c.key])])), v = await re("settings.save", { patch: _ });
        o.success(t.t("参数已保存")), u("saved", v);
      } catch (_) {
        a.value = ce.errorMessage(_);
      } finally {
        i.value = !1;
      }
    }
    return (_, v) => (e.openBlock(), e.createElementBlock("div", sb, [
      e.createElementVNode("header", rb, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", ib, [
        v[0] || (v[0] = e.createElementVNode(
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
      e.createElementVNode("ul", cb, [
        (e.openBlock(), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(n, (c) => e.createElementVNode("li", {
            key: c.key
          }, [
            e.createElementVNode("div", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(c.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(c.hint),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("label", db, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (b) => m[c.key] = b,
                type: "number",
                min: c.min,
                max: c.max,
                step: "1",
                "aria-label": c.title,
                "data-test": `mm-param-${c.key}`
              }, null, 8, mb), [
                [
                  e.vModelText,
                  m[c.key],
                  void 0,
                  { number: !0 }
                ]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(c.unit),
                1
                /* TEXT */
              )
            ])
          ])),
          64
          /* STABLE_FRAGMENT */
        ))
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", ub, [
        v[1] || (v[1] = e.createElementVNode(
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
      e.createElementVNode("div", pb, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: i.value || !d.value || !!y.value,
          "data-test": "mm-params-save",
          onClick: V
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
            e.toDisplayString(_.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, vb),
        d.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: k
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
            onClick: p
          },
          e.toDisplayString(_.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), gb = /* @__PURE__ */ ke(kb, [["__scopeId", "data-v-ae3507ae"]]), Dl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Dl) throw new Error("宿主模块未就绪：npm:qrcode");
const Cl = Dl.default, yb = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, fb = { class: "mm-sp__head" }, $b = {
  key: 0,
  class: "ss-note danger"
}, Nb = { class: "mm-sm__svc" }, Vb = { class: "mm-sm__addr" }, Eb = {
  key: 0,
  class: "mono"
}, bb = {
  key: 1,
  class: "muted"
}, hb = { class: "ss-muted" }, _b = { class: "mm-sm__tools" }, Bb = { class: "mm-sm__qr" }, Sb = { class: "mm-search" }, wb = ["placeholder", "aria-label"], Db = { class: "ss-table-wrap" }, Cb = { class: "ss-table" }, Tb = { class: "num" }, Ib = { key: 0 }, Mb = {
  colspan: "4",
  class: "mm-sm__empty"
}, Ab = { class: "mm-sm__link" }, jb = { class: "mono" }, zb = ["src", "alt"], Lb = {
  key: 1,
  class: "ss-muted"
}, Fb = { class: "num" }, Pb = ["disabled", "title", "data-test", "onClick"], Ub = ["disabled", "data-test", "onClick"], Ob = { class: "mm-sm__foot" }, Rb = ["aria-label"], qb = ["disabled", "aria-label"], Kb = ["onClick"], Hb = ["disabled", "aria-label"], Wb = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(l) {
    const r = l, n = Le.useDialog(), s = be.useNotificationStore(), u = e.ref({ running: !!ye.value?.mobile.running, url: ye.value?.mobile.url }), o = e.ref(""), i = e.ref(""), a = e.ref(""), m = e.ref(1), d = e.ref(!1), y = e.reactive({}), k = e.reactive({}), p = (M) => r.depts.find((B) => B.id === M)?.name || "", V = e.computed(() => r.people.filter((M) => !M.left && Pt(M, p(M.deptId), a.value))), _ = e.computed(() => Vl(V.value, m.value, 10));
    e.watch(a, () => {
      m.value = 1;
    });
    async function v() {
      try {
        const M = await re("mobile.status");
        M && (u.value = { running: !!M.running, url: M.url });
      } catch (M) {
        i.value = ce.errorMessage(M);
      }
    }
    async function c(M) {
      !y[M] || k[M] || (k[M] = await Cl.toDataURL(y[M], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function b(M) {
      o.value = M.id, i.value = "";
      try {
        if (!y[M.id]) {
          const B = Bt(await re("mobile.link", { personId: M.id }));
          if (!B) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          y[M.id] = B;
        }
        d.value && await c(M.id), await St(y[M.id]) && s.success(t.t("已复制 {name} 的专属链接", { name: M.name }));
      } catch (B) {
        i.value = ce.errorMessage(B);
      } finally {
        o.value = "";
      }
    }
    async function R(M) {
      if (await n.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: M.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        o.value = M.id, i.value = "";
        try {
          const D = Bt(await re("mobile.link", { personId: M.id, reset: !0 }));
          if (!D) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          y[M.id] = D, delete k[M.id], d.value && await c(M.id), s.success(t.t("已重置 {name} 的专属链接", { name: M.name }));
        } catch (D) {
          i.value = ce.errorMessage(D);
        } finally {
          o.value = "";
        }
      }
    }
    e.watch(d, (M) => {
      M && Object.keys(y).forEach((B) => {
        c(B);
      });
    });
    let A = null;
    return e.onMounted(() => {
      v(), A = qe((M) => {
        M.type === "mobile" && (u.value = { running: M.running, url: M.url }, M.running || (Object.keys(y).forEach((B) => delete y[B]), Object.keys(k).forEach((B) => delete k[B])));
      });
    }), e.onBeforeUnmount(() => A?.()), (M, B) => (e.openBlock(), e.createElementBlock("div", yb, [
      e.createElementVNode("header", fb, [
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
      i.value ? (e.openBlock(), e.createElementBlock("p", $b, [
        B[5] || (B[5] = e.createElementVNode(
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
      e.createElementVNode("section", Nb, [
        e.createElementVNode("div", Vb, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(M.$t("局域网地址")),
            1
            /* TEXT */
          ),
          u.value.running && u.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            Eb,
            e.toDisplayString(u.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            bb,
            e.toDisplayString(M.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: B[0] || (B[0] = (D) => e.unref(rt)("home"))
        }, [
          B[6] || (B[6] = e.createElementVNode(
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
        hb,
        e.toDisplayString(M.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", _b, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(M.$t("每人专属链接")),
          1
          /* TEXT */
        ),
        B[8] || (B[8] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Bb, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": B[1] || (B[1] = (D) => d.value = D),
              type: "checkbox",
              "data-test": "mm-mobile-qr"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelCheckbox, d.value]
          ]),
          e.createTextVNode(
            e.toDisplayString(M.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", Sb, [
          B[7] || (B[7] = e.createElementVNode(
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
            "onUpdate:modelValue": B[2] || (B[2] = (D) => a.value = D),
            type: "search",
            placeholder: M.$t("搜索员工"),
            "aria-label": M.$t("搜索员工")
          }, null, 8, wb), [
            [e.vModelText, a.value]
          ])
        ])
      ]),
      e.createElementVNode("div", Db, [
        e.createElementVNode("table", Cb, [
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
                Tb,
                e.toDisplayString(M.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            _.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Ib, [
              e.createElementVNode(
                "td",
                Mb,
                e.toDisplayString(M.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(_.value.rows, (D) => (e.openBlock(), e.createElementBlock("tr", {
                key: D.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(at, {
                    name: D.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(p(D.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", Ab, [
                  y[D.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        jb,
                        e.toDisplayString(y[D.id]),
                        1
                        /* TEXT */
                      ),
                      d.value && k[D.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: k[D.id],
                        alt: M.$t("{name} 的专属链接二维码", { name: D.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, zb)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", Lb, "—"))
                ]),
                e.createElementVNode("td", Fb, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !u.value.running || o.value === D.id,
                    title: u.value.running ? "" : M.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${D.id}`,
                    onClick: (U) => b(D)
                  }, e.toDisplayString(y[D.id] ? M.$t("复制链接") : M.$t("生成并复制")), 9, Pb),
                  y[D.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      B[9] || (B[9] = e.createElementVNode(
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
                        onClick: (U) => R(D)
                      }, e.toDisplayString(M.$t("重置")), 9, Ub)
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
      e.createElementVNode("footer", Ob, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(M.$t("共 {n} 人", { n: V.value.length })),
          1
          /* TEXT */
        ),
        B[12] || (B[12] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        _.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": M.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: _.value.page <= 1,
            "aria-label": M.$t("上一页"),
            onClick: B[3] || (B[3] = (D) => m.value = _.value.page - 1)
          }, [...B[10] || (B[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, qb),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(_.value.pages, (D) => (e.openBlock(), e.createElementBlock("button", {
              key: D,
              type: "button",
              class: e.normalizeClass({ on: D === _.value.page }),
              onClick: (U) => m.value = D
            }, e.toDisplayString(D), 11, Kb))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: _.value.page >= _.value.pages,
            "aria-label": M.$t("下一页"),
            onClick: B[4] || (B[4] = (D) => m.value = _.value.page + 1)
          }, [...B[11] || (B[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Hb)
        ], 8, Rb)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), Gb = /* @__PURE__ */ ke(Wb, [["__scopeId", "data-v-cee4d1a1"]]), Yb = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, Jb = { class: "mm-sp__head" }, Qb = {
  key: 0,
  class: "ss-note danger"
}, Xb = { class: "ss-note warn" }, Zb = { class: "mm-sd__cards" }, xb = { class: "mm-sd__card" }, eh = ["disabled"], th = { class: "mm-sd__card" }, lh = ["disabled"], nh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(l, { emit: r }) {
    const n = r, s = Le.useDialog(), u = be.useNotificationStore(), o = e.ref(!1), i = e.ref(""), a = e.ref("");
    async function m(k, p) {
      o.value = !0, i.value = k, a.value = "";
      try {
        await re(k === "load" ? "demo.load" : "demo.clear"), await we().catch(() => null), u.success(p), n("changed");
      } catch (V) {
        a.value = ce.errorMessage(V);
      } finally {
        o.value = !1, i.value = "";
      }
    }
    async function d() {
      await s.confirm({
        title: t.t("载入演示数据"),
        message: t.t("载入演示组织和示例项目？工作台里已有正式数据时，请先确认不会和演示数据混在一起。"),
        confirmLabel: t.t("载入")
      }) && await m("load", t.t("演示数据已载入"));
    }
    async function y() {
      await s.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await m("clear", t.t("数据已清空"));
    }
    return (k, p) => (e.openBlock(), e.createElementBlock("div", Yb, [
      e.createElementVNode("header", Jb, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", Qb, [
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
      e.createElementVNode("p", Xb, [
        p[1] || (p[1] = e.createElementVNode(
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
      e.createElementVNode("div", Zb, [
        e.createElementVNode("section", xb, [
          p[2] || (p[2] = e.createElementVNode(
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
            disabled: o.value,
            "data-test": "mm-demo-load",
            onClick: d
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(o.value && i.value === "load" ? "ri-loader-4-line spin" : "ri-download-2-line")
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
          ], 8, eh)
        ]),
        e.createElementVNode("section", th, [
          p[3] || (p[3] = e.createElementVNode(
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
            disabled: o.value,
            "data-test": "mm-demo-clear",
            onClick: y
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(o.value && i.value === "clear" ? "ri-loader-4-line spin" : "ri-delete-bin-line")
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
          ], 8, lh)
        ])
      ])
    ]));
  }
}), ah = /* @__PURE__ */ ke(nh, [["__scopeId", "data-v-2c906f2d"]]), oh = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, sh = { class: "mm-pagehead" }, rh = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, ih = ["aria-label"], ch = ["aria-current", "data-test", "onClick"], dh = {
  key: 0,
  class: "ss-note danger"
}, mh = {
  key: 1,
  class: "ss-muted"
}, uh = /* @__PURE__ */ e.defineComponent({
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
    ], s = e.ref("voiceprint"), u = e.ref(null), o = e.ref(null), { paneStyle: i } = pl(u);
    e.watch(s, () => {
      o.value && (o.value.scrollTop = 0);
    }), e.watch(Rt, (B) => {
      B && n.some((D) => D.key === B) && (s.value = B), B && (Rt.value = "");
    }, { immediate: !0 });
    const a = e.ref(null), m = e.ref([]), d = e.ref([]), y = e.ref(0), k = e.ref(""), p = e.computed(() => !!ye.value?.me.isAdmin);
    async function V() {
      try {
        a.value = await re("settings.get"), k.value = "";
      } catch (B) {
        k.value = ce.errorMessage(B);
      }
    }
    async function _() {
      try {
        const B = await re("people.list");
        m.value = B?.people ?? [], d.value = B?.depts ?? [];
      } catch (B) {
        k.value = ce.errorMessage(B);
      }
    }
    let v = 0;
    async function c() {
      v = Date.now(), y.value += 1, await Promise.all([V(), _(), we().catch(() => null)]);
    }
    async function b(B) {
      B && typeof B == "object" && "adminIds" in B ? a.value = B : await V(), await we().catch(() => null);
    }
    let R = null, A = null;
    e.onMounted(() => {
      p.value && c(), A = qe((B) => {
        B.type !== "changed" || !["all", "org", "settings"].includes(B.scope) || (R && clearTimeout(R), R = setTimeout(() => {
          R = null, p.value && c();
        }, 300));
      });
    }), e.watch(p, (B) => {
      B && !a.value && c();
    });
    function M() {
      R || !p.value || Date.now() - v < 800 || (R = setTimeout(() => {
        R = null, c();
      }, 300));
    }
    return r({ refresh: M }), e.onBeforeUnmount(() => {
      A?.(), R && clearTimeout(R);
    }), (B, D) => (e.openBlock(), e.createElementBlock("div", oh, [
      e.createElementVNode("header", sh, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(B.$t("系统设置")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(B.$t("仅管理员可见")),
          1
          /* TEXT */
        )
      ]),
      p.value ? (e.openBlock(), e.createElementBlock(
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
              style: e.normalizeStyle(e.unref(i)),
              "data-test": "mm-settings-grid"
            },
            [
              e.createElementVNode("nav", {
                class: "mm-smenu",
                "aria-label": B.$t("设置项")
              }, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(n, (U) => e.createElementVNode("button", {
                    key: U.key,
                    type: "button",
                    class: e.normalizeClass({ on: s.value === U.key }),
                    "aria-current": s.value === U.key ? "page" : void 0,
                    "data-test": `mm-settings-menu-${U.key}`,
                    onClick: (E) => s.value = U.key
                  }, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(U.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(U.sub),
                      1
                      /* TEXT */
                    )
                  ], 10, ch)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, ih),
              e.createElementVNode(
                "section",
                {
                  ref_key: "panelEl",
                  ref: o,
                  class: "mm-settings__panel",
                  "data-test": "mm-settings-panel"
                },
                [
                  k.value ? (e.openBlock(), e.createElementBlock("p", dh, [
                    D[0] || (D[0] = e.createElementVNode(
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
                  !a.value && !k.value ? (e.openBlock(), e.createElementBlock(
                    "p",
                    mh,
                    e.toDisplayString(B.$t("加载中…")),
                    1
                    /* TEXT */
                  )) : a.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      s.value === "voiceprint" ? (e.openBlock(), e.createBlock(F$, {
                        key: 0,
                        people: m.value,
                        depts: d.value,
                        "refresh-seq": y.value
                      }, null, 8, ["people", "depts", "refresh-seq"])) : s.value === "org" ? (e.openBlock(), e.createBlock(NN, {
                        key: 1,
                        people: m.value,
                        depts: d.value,
                        onChanged: c
                      }, null, 8, ["people", "depts"])) : s.value === "roles" ? (e.openBlock(), e.createBlock(MN, {
                        key: 2,
                        settings: a.value,
                        people: m.value,
                        depts: d.value,
                        onSaved: b
                      }, null, 8, ["settings", "people", "depts"])) : s.value === "ai" ? (e.openBlock(), e.createBlock(lE, {
                        key: 3,
                        settings: a.value,
                        onSaved: b
                      }, null, 8, ["settings"])) : s.value === "wecom" ? (e.openBlock(), e.createBlock(ab, {
                        key: 4,
                        settings: a.value,
                        onSaved: b
                      }, null, 8, ["settings"])) : s.value === "params" ? (e.openBlock(), e.createBlock(gb, {
                        key: 5,
                        settings: a.value,
                        onSaved: b
                      }, null, 8, ["settings"])) : s.value === "mobile" ? (e.openBlock(), e.createBlock(Gb, {
                        key: 6,
                        people: m.value,
                        depts: d.value
                      }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(ah, {
                        key: 7,
                        onChanged: c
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
        rh,
        e.toDisplayString(B.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), ph = /* @__PURE__ */ ke(uh, [["__scopeId", "data-v-bdf827d5"]]), vh = { class: "mm-mob__bar" }, kh = { class: "mm-mob__visual" }, gh = ["title"], yh = ["src", "alt"], fh = {
  key: 1,
  class: "mm-mob__qr-ph"
}, $h = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, Nh = { class: "mm-mob__info" }, Vh = { class: "mm-mob__top" }, Eh = { class: "mm-mob__title" }, bh = { class: "mm-mob__pill" }, hh = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, _h = {
  key: 1,
  class: "muted"
}, Bh = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, Sh = {
  key: 0,
  class: "mm-mob__desc"
}, wh = { class: "mm-mob__note" }, Dh = { class: "mm-mob__ops" }, Ch = ["disabled"], Th = ["disabled"], Ih = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, Mh = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, Ah = { class: "mm-card__head" }, jh = ["disabled"], zh = ["disabled"], Lh = {
  key: 0,
  class: "ss-note danger"
}, Fh = { class: "mm-mob__addr" }, Ph = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, Uh = {
  key: 1,
  class: "muted"
}, Oh = {
  key: 1,
  class: "mm-mob__qr"
}, Rh = ["src", "alt"], qh = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Kh = { class: "mm-mob__qr-text" }, Hh = { class: "mm-mob__qr-acts" }, Wh = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, Gh = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, Yh = { class: "mm-mob__note" }, Jh = { class: "mm-mob-modal__box" }, Qh = { class: "mm-mob-modal__head" }, Xh = ["src", "alt"], Zh = {
  key: 0,
  class: "mono"
}, xh = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(l) {
    const r = be.useNotificationStore(), n = e.ref({ ...ye.value?.mobile ?? {}, running: !!ye.value?.mobile.running }), s = e.ref(!1), u = e.ref(""), o = e.ref(""), i = e.ref(""), a = e.ref(!1), m = e.computed(() => ye.value?.me?.person ?? null), d = e.computed(() => !!ye.value?.me?.isAdmin);
    async function y() {
      if (o.value = "", i.value = "", a.value = !1, !(!n.value.running || !m.value))
        try {
          const c = Bt(await re("mobile.link", {}));
          if (!c) return;
          o.value = c, i.value = await Cl.toDataURL(c, { margin: 1, width: 264 }).catch(() => "");
        } catch (c) {
          u.value = ce.errorMessage(c);
        }
    }
    async function k() {
      try {
        const c = await re("mobile.status");
        c && (n.value = { ...c, running: !!c.running });
      } catch (c) {
        u.value = ce.errorMessage(c);
      }
    }
    async function p(c) {
      s.value = !0, u.value = "";
      try {
        const b = await re(c ? "mobile.start" : "mobile.stop");
        b && typeof b == "object" && "running" in b ? n.value = { ...b, running: !!b.running } : await k(), r.success(c ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (b) {
        u.value = ce.errorMessage(b);
      } finally {
        s.value = !1;
      }
    }
    async function V() {
      o.value && await St(o.value) && r.success(t.t("已复制专属链接"));
    }
    function _(c) {
      c.key === "Escape" && a.value && (a.value = !1);
    }
    e.watch(() => [n.value.running, n.value.url, m.value?.id], () => {
      y();
    });
    let v = null;
    return e.onMounted(() => {
      k().then(y), v = qe((c) => {
        c.type === "mobile" && (n.value = { ...n.value, running: c.running, url: c.url }, ye.value && (ye.value.mobile = { ...ye.value.mobile, running: c.running, url: c.url }), k());
      }), document.addEventListener("keydown", _);
    }), e.onBeforeUnmount(() => {
      v?.(), document.removeEventListener("keydown", _);
    }), (c, b) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", vh, [
              e.createElementVNode("div", kh, [
                n.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    i.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: c.$t("用手机扫码打开"),
                      onClick: b[0] || (b[0] = (R) => a.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: i.value,
                        alt: c.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, yh),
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
                    ], 8, gh)) : (e.openBlock(), e.createElementBlock("span", fh, [...b[10] || (b[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", $h, [...b[11] || (b[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", Nh, [
                e.createElementVNode("div", Vh, [
                  e.createElementVNode("span", Eh, [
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
                      e.toDisplayString(c.$t("手机端")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                        "data-test": "mm-mobile-state"
                      },
                      e.toDisplayString(n.value.running ? c.$t("运行中") : c.$t("未开启")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("span", bh, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(c.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      hh,
                      e.toDisplayString(n.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      _h,
                      e.toDisplayString(d.value ? c.$t("服务未开启") : c.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  n.value.publicBase && !(n.value.running && n.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", Bh, [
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
                      e.toDisplayString(c.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                n.value.running ? (e.openBlock(), e.createElementBlock("p", Sh, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(c.$t("用手机扫码打开")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(m.value ? c.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: m.value.name }) : c.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  wh,
                  e.toDisplayString(c.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", Dh, [
                n.value.running && o.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-copy",
                      onClick: V
                    }, [
                      b[14] || (b[14] = e.createElementVNode(
                        "i",
                        { class: "ri-file-copy-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(c.$t("复制链接")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-open",
                      onClick: b[1] || (b[1] = (R) => e.unref(Te)(o.value))
                    }, [
                      b[15] || (b[15] = e.createElementVNode(
                        "i",
                        { class: "ri-external-link-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(c.$t("在浏览器打开")),
                        1
                        /* TEXT */
                      )
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0),
                d.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    n.value.running ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: s.value,
                      "data-test": "mm-mobile-stop",
                      onClick: b[3] || (b[3] = (R) => p(!1))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(s.value ? "ri-loader-4-line spin" : "ri-stop-circle-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(c.$t("停止服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, Th)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: s.value,
                      "data-test": "mm-mobile-start",
                      onClick: b[2] || (b[2] = (R) => p(!0))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(s.value ? "ri-loader-4-line spin" : "ri-play-circle-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(c.$t("开启手机页服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ch))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", Ih, [
              b[16] || (b[16] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", Mh, [
              b[17] || (b[17] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(c.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                d.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(c.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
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
            e.createElementVNode("header", Ah, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(c.$t("手机端")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                  "data-test": "mm-mobile-state"
                },
                e.toDisplayString(n.value.running ? c.$t("运行中") : c.$t("未开启")),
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
              d.value ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  n.value.running ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: s.value,
                    "data-test": "mm-mobile-stop",
                    onClick: b[5] || (b[5] = (R) => p(!1))
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(s.value ? "ri-loader-4-line spin" : "ri-stop-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(c.$t("停止服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, zh)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: s.value,
                    "data-test": "mm-mobile-start",
                    onClick: b[4] || (b[4] = (R) => p(!0))
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(s.value ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(c.$t("开启手机页服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, jh))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", Lh, [
              b[19] || (b[19] = e.createElementVNode(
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
            e.createElementVNode("div", Fh, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(c.$t("局域网地址")),
                1
                /* TEXT */
              ),
              n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                Ph,
                e.toDisplayString(n.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                Uh,
                e.toDisplayString(d.value ? c.$t("服务未开启") : c.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            n.value.running ? (e.openBlock(), e.createElementBlock("div", Oh, [
              i.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: i.value,
                alt: c.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, Rh)) : (e.openBlock(), e.createElementBlock("span", qh, [...b[20] || (b[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", Kh, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(c.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(m.value ? c.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: m.value.name }) : c.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Hh, [
                  o.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: V
                    },
                    e.toDisplayString(c.$t("复制链接")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  o.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: b[6] || (b[6] = (R) => e.unref(Te)(o.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c.$t("在浏览器打开")) + " ",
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", Wh, [
              b[22] || (b[22] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(c.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                d.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(c.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : n.value.publicBase ? (e.openBlock(), e.createElementBlock("p", Gh, [
              b[23] || (b[23] = e.createElementVNode(
                "i",
                { class: "ri-global-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(c.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              Yh,
              e.toDisplayString(c.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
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
            onClick: b[8] || (b[8] = e.withModifiers((R) => a.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", Jh, [
              e.createElementVNode("div", Qh, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(c.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-mob-modal__close",
                  onClick: b[7] || (b[7] = (R) => a.value = !1)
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
                src: i.value,
                alt: c.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, Xh),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(m.value ? c.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: m.value.name }) : ""),
                1
                /* TEXT */
              ),
              n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                Zh,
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
}), Tl = /* @__PURE__ */ ke(xh, [["__scopeId", "data-v-4b081dd9"]]), e_ = ["aria-label"], t_ = { class: "mm-sw2" }, l_ = { class: "mm-sw2__head" }, n_ = { class: "mm-sw2__title" }, a_ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, o_ = { class: "mm-bar" }, s_ = { class: "mm-sw2__body" }, r_ = ["aria-label"], i_ = ["data-test", "onClick"], c_ = { class: "mm-sw2__num" }, d_ = {
  key: 0,
  class: "ri-check-line"
}, m_ = { class: "mm-sw2__stxt" }, u_ = { class: "mm-sw2__panel" }, p_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, v_ = { class: "ss-muted" }, k_ = ["placeholder"], g_ = { class: "mm-sw2__people" }, y_ = ["disabled", "data-test", "onClick"], f_ = {
  key: 0,
  class: "ss-muted"
}, $_ = {
  key: 0,
  class: "ss-note danger"
}, N_ = {
  key: 0,
  class: "ss-note danger"
}, V_ = {
  key: 1,
  class: "ss-note"
}, E_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, b_ = { class: "ss-muted" }, h_ = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, __ = { class: "mm-sw2__items" }, B_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, S_ = ["disabled"], w_ = ["disabled"], D_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, C_ = ["disabled"], T_ = ["disabled"], I_ = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, M_ = {
  key: 1,
  class: "ss-note danger"
}, A_ = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, j_ = { class: "ss-muted" }, z_ = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, L_ = { class: "mm-sw2__opts" }, F_ = ["disabled"], P_ = { class: "mm-sw2__row" }, U_ = ["disabled"], O_ = { class: "mm-sw2__links" }, R_ = { class: "mm-sw2__form" }, q_ = { class: "mm-sw2__secret" }, K_ = ["type", "placeholder"], H_ = ["title", "disabled"], W_ = ["disabled"], G_ = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, Y_ = { class: "mm-sw2__ol" }, J_ = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, Q_ = { class: "mono" }, X_ = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, Z_ = { class: "ss-muted" }, x_ = { class: "mm-sw2__box" }, eB = { class: "mm-sw2__boxhead" }, tB = { class: "mm-sw2__ol" }, lB = { class: "mm-sw2__row" }, nB = ["placeholder"], aB = ["disabled"], oB = ["disabled"], sB = { class: "mm-sw2__box" }, rB = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, iB = { class: "mm-sw2__row" }, cB = { class: "mm-sw2__who" }, dB = ["placeholder"], mB = ["disabled"], uB = { class: "ss-muted" }, pB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, vB = { class: "ss-muted" }, kB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, gB = { class: "ss-muted" }, yB = {
  key: 0,
  class: "ss-note warn"
}, fB = { class: "mm-sw2__consent" }, $B = { class: "mm-sw2__row" }, NB = ["disabled"], VB = ["disabled"], EB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, bB = { class: "ss-muted" }, hB = ["disabled"], _B = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, BB = { class: "mm-sw2__sum" }, SB = ["onClick"], wB = { class: "ss-muted" }, DB = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, CB = { class: "mm-sw2__foot" }, TB = ["disabled"], IB = ["disabled"], MB = /* @__PURE__ */ e.defineComponent({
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
    ], s = [...n.map((F) => F.key), "finish"], u = r, o = e.ref(null), i = e.ref("models"), a = e.computed(() => s.indexOf(i.value)), m = e.reactive(/* @__PURE__ */ new Set()), d = e.ref(""), y = e.ref(""), k = e.ref(!1), p = e.ref(""), V = e.ref(""), _ = e.ref(""), v = e.ref(null), c = e.reactive({ corpId: "", agentId: "", secret: "" }), b = e.ref(""), R = e.ref(null), A = e.ref(""), M = e.ref(!1), B = e.ref(null), D = e.ref(null), U = e.ref(null), E = e.ref(!1), g = e.ref(!1), N = e.ref(!1), f = e.ref([]), T = e.ref([]), q = e.ref(""), W = e.computed(() => {
      const F = q.value.trim(), le = F ? f.value.filter((De) => De.name.includes(F)) : f.value, ue = [];
      for (const De of T.value) {
        const He = le.filter((ut) => ut.deptId === De.id);
        He.length && ue.push({ id: De.id, name: De.name, people: He });
      }
      const Ve = le.filter((De) => !T.value.some((He) => He.id === De.deptId));
      return Ve.length && ue.push({ id: "_", name: t.t("其他"), people: Ve }), ue;
    }), X = e.computed(() => /60020|可信 IP|trusted IP/i.test(y.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(y.value)?.[1] ?? "" : "");
    async function w() {
      try {
        await navigator.clipboard.writeText(X.value);
      } catch {
      }
    }
    const h = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function G() {
      try {
        o.value = await re("setup.status"), d.value = "", N.value = !1, A.value = o.value.me.mobile || "", !c.corpId && o.value.wecom?.corpId && (c.corpId = o.value.wecom.corpId), !c.agentId && o.value.wecom?.agentId && (c.agentId = o.value.wecom.agentId), Se(o.value.modelDownload);
      } catch (F) {
        const le = ce.errorMessage(F);
        h.test(le) ? await ie() : d.value = le;
      }
    }
    async function ie() {
      try {
        const F = await re("people.list");
        T.value = F?.depts ?? [], f.value = F?.people ?? [];
      } catch {
      }
      q.value = "", N.value = !0;
    }
    function P(F) {
      return S("identity", async () => {
        await re("identity.set", { personId: F }), yt(), await we().catch(() => null), N.value = !1, await G();
      });
    }
    async function O() {
      if (!g.value && !c.secret && o.value?.wecom?.hasSecret)
        try {
          const F = await re("wecom.secret.reveal");
          c.secret = F?.secret || "";
        } catch (F) {
          y.value = ce.errorMessage(F);
          return;
        }
      g.value = !g.value;
    }
    function H(F) {
      const le = o.value;
      if (!le) return !1;
      switch (F) {
        case "models":
          return (le.models.asrReady || le.asr?.mode === "cloud" && !!le.asr.cloud?.hasKey) && le.models.speaker && le.models.python && le.models.ffmpeg;
        case "org":
          return le.org.people > 0 && (le.org.source !== "demo" || E.value);
        case "push":
          return !!le.push.channel;
        case "mobile":
          return le.mobile.running;
        case "voice":
          return le.me.voiceprint;
        case "ai":
          return !!U.value?.ok;
      }
    }
    function C(F) {
      return F === "finish" ? "todo" : H(F) ? "done" : m.has(F) ? "skipped" : "todo";
    }
    const se = e.computed(() => n.filter((F) => H(F.key)).length);
    function $(F) {
      const le = o.value;
      if (!le) return "";
      switch (F) {
        case "models": {
          const ue = le.asr?.mode === "cloud" ? t.t("在线接口") : le.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return H(F) ? t.t("{m} 和声纹模型已就绪", { m: ue }) : t.t("推荐 {m}", { m: ue });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: Z.value, n: le.org.people });
        case "push":
          return le.push.channel === "app" ? t.t("企微自建应用") : le.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return le.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return le.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return U.value ? U.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const Z = e.computed(() => {
      const F = o.value?.org.source;
      return F === "wecom" ? t.t("企微通讯录") : F === "import" ? t.t("导入的通讯录") : F === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), K = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[o.value?.recommend.tier || "ok"]), me = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[o.value?.recommend.tier || "ok"]), J = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: o.value?.me.deptName || "",
      name: o.value?.me.name || ""
    }));
    let I = 0;
    async function S(F, le) {
      I++, k.value = !0, p.value = F, y.value = "";
      try {
        await le();
      } catch (ue) {
        y.value = ce.errorMessage(ue);
      } finally {
        I = Math.max(0, I - 1), k.value = I > 0, I || (p.value = "");
      }
    }
    function Q(F) {
      F && (i.value = F, y.value = "");
    }
    function de() {
      i.value !== "finish" && m.add(i.value), Q(s[a.value + 1]);
    }
    e.watch(i, (F) => {
      F === "mobile" && o.value && !o.value.mobile.running && S("mobile", async () => {
        await re("mobile.start"), await G(), await we().catch(() => null);
      });
    });
    const pe = () => window.electronAPI?.pyExt;
    let Ne = null, Be = null;
    const he = e.computed(() => o.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function Se(F) {
      if (!F) return;
      const le = [o.value?.recommend.speakerInstallId || "speaker-campplus", he.value], ue = le.find((De) => F.activeId === De) || le.find((De) => (F.queue || []).includes(De)) || "", Ve = !!V.value;
      V.value = ue, ue ? (_.value = F.activeId === ue ? F.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), y.value = "") : Ve && (F.error ? (y.value = F.error, _.value = "") : _.value = F.line || t.t("下载完成"));
    }
    async function fe(F, le = !1) {
      V.value = F, _.value = t.t("开始下载…"), y.value = "";
      try {
        const Ve = await re("model.download.start", { ids: [F], ...le ? { force: !0 } : {} });
        Se(Ve);
        return;
      } catch (Ve) {
        const De = ce.errorMessage(Ve);
        if (!/未知操作|unexpected action/i.test(De)) {
          V.value = "", y.value = De;
          return;
        }
      }
      const ue = pe();
      if (!ue?.install) {
        V.value = "", y.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        le && ue.remove && await ue.remove(F);
        const Ve = await ue.install(F);
        Ve?.ok ? _.value = t.t("下载完成") : y.value = Ve?.error || t.t("下载失败"), await G();
      } catch (Ve) {
        y.value = ce.errorMessage(Ve);
      } finally {
        V.value = "";
      }
    }
    function j() {
      return S("demo", async () => {
        const F = o.value?.org.source !== "demo" ? await re("org.sync", { source: "demo" }) : null;
        if (F?.error) throw new Error(F.error);
        E.value = !0, await we().catch(() => null), F?.needIdentity ? await ie() : await G();
      });
    }
    function ne() {
      return S("import", async () => {
        const F = await re("org.importFile");
        F && (v.value = F, await we().catch(() => null), F.needIdentity ? await ie() : await G());
      });
    }
    function ee() {
      return S("app", async () => {
        const F = { corpId: c.corpId.trim(), agentId: c.agentId.trim() };
        c.secret && (F.secret = c.secret), await re("wecom.save", F);
        const le = await re("org.sync");
        if (le?.error) throw new Error(le.error);
        await we().catch(() => null), le?.needIdentity ? await ie() : await G();
      });
    }
    function ge() {
      return S("hook", async () => {
        R.value = null, await re("wecom.webhook.save", { url: b.value.trim() }), b.value = "", await G(), await we().catch(() => null);
      });
    }
    function L() {
      return S("hookTest", async () => {
        const F = await re("wecom.webhook.test");
        R.value = { ok: !!F?.ok, error: F?.error };
      });
    }
    function Y() {
      return S("mobileNo", async () => {
        o.value && (await re("org.person.contact", { personId: o.value.me.id, mobile: A.value.trim() }), await G());
      });
    }
    function te() {
      return S("voice", async () => {
        if (!(!B.value || !o.value)) {
          D.value = null;
          try {
            const F = await re("voiceprint.enrollData", { personId: o.value.me.id, consent: !0, data: B.value.data, ext: B.value.ext });
            D.value = { ok: !0, seconds: F?.seconds };
          } catch (F) {
            D.value = { ok: !1, error: ce.errorMessage(F) };
          }
          await G();
        }
      });
    }
    function ve() {
      return S("voice", async () => {
        if (o.value) {
          D.value = null;
          try {
            const F = await re("voiceprint.import", { personId: o.value.me.id, consent: !0 });
            F && (D.value = { ok: !0, seconds: F.seconds });
          } catch (F) {
            D.value = { ok: !1, error: ce.errorMessage(F) };
          }
          await G();
        }
      });
    }
    function $e() {
      return S("llm", async () => {
        U.value = await re("setup.llmTest");
      });
    }
    function Fe() {
      return S("finish", async () => {
        await re("setup.finish"), await we().catch(() => null), u("done");
      });
    }
    return e.onMounted(() => {
      G(), Be = qe((le) => {
        if (le.type !== "model_download") return;
        const ue = V.value;
        Se(le.status), ue && !V.value && G();
      });
      const F = pe();
      F?.onInstallProgress && (Ne = F.onInstallProgress((le) => {
        le?.id && le.id === V.value && le.line && (_.value = String(le.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        Ne?.();
      } catch {
      }
      try {
        Be?.();
      } catch {
      }
    }), (F, le) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": F.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", t_, [
        e.createElementVNode("header", l_, [
          e.createElementVNode("div", n_, [
            e.createElementVNode(
              "h2",
              null,
              e.toDisplayString(F.$t("配置引导")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(F.$t("把泰途会议智能管理要用到的配置一步步配好。每一步都可以先跳过，之后点右上角「配置引导」继续。")),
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
              onClick: le[0] || (le[0] = (ue) => u("close"))
            },
            e.toDisplayString(F.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", a_, [
          e.createElementVNode("i", o_, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(se.value / n.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(F.$t("已完成 {a} / {b}", { a: se.value, b: n.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", s_, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": F.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(n, (ue, Ve) => e.createElementVNode("button", {
                key: ue.key,
                type: "button",
                class: e.normalizeClass({ on: i.value === ue.key, ok: C(ue.key) === "done", skip: C(ue.key) === "skipped" }),
                "data-test": `mm-setup-step-${ue.key}`,
                onClick: (De) => Q(ue.key)
              }, [
                e.createElementVNode("span", c_, [
                  C(ue.key) === "done" ? (e.openBlock(), e.createElementBlock("i", d_)) : (e.openBlock(), e.createElementBlock(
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
                e.createElementVNode("span", m_, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(ue.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString($(ue.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, i_)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, r_),
          e.createElementVNode("section", u_, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            N.value ? (e.openBlock(), e.createElementBlock("div", p_, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(F.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                v_,
                e.toDisplayString(F.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: f.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": le[1] || (le[1] = (ue) => q.value = ue),
                class: "mm-sw2__search",
                type: "search",
                placeholder: F.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, k_), [
                [e.vModelText, q.value]
              ]),
              e.createElementVNode("div", g_, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(W.value, (ue) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: ue.id
                    },
                    [
                      e.createElementVNode(
                        "h5",
                        null,
                        e.toDisplayString(ue.name),
                        1
                        /* TEXT */
                      ),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(ue.people, (Ve) => (e.openBlock(), e.createElementBlock("button", {
                          key: Ve.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: k.value,
                          "data-test": `mm-setup-me-${Ve.id}`,
                          onClick: (De) => P(Ve.id)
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
                        ], 8, y_))),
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
                W.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  f_,
                  e.toDisplayString(F.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              y.value ? (e.openBlock(), e.createElementBlock("p", $_, [
                le[23] || (le[23] = e.createElementVNode(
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
                d.value ? (e.openBlock(), e.createElementBlock("p", N_, [
                  le[24] || (le[24] = e.createElementVNode(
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
                !o.value && !d.value ? (e.openBlock(), e.createElementBlock("p", V_, [
                  le[25] || (le[25] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(F.$t("正在检测…")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                o.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 1 电脑配置与语音模型 "),
                    i.value === "models" ? (e.openBlock(), e.createElementBlock("div", E_, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(F.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        b_,
                        e.toDisplayString(F.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", h_, [
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(F.$t("处理器")),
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
                            e.toDisplayString(F.$t("{n} 核", { n: o.value.hardware.cores })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(F.$t("内存")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(F.$t("{n} GB", { n: o.value.hardware.memGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(F.$t("模型所在磁盘剩余")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(o.value.hardware.freeDiskGb === null ? "—" : F.$t("{n} GB", { n: o.value.hardware.freeDiskGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(F.$t("评级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("b", null, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", me.value])
                              },
                              e.toDisplayString(K.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(wl, {
                        "data-test": "mm-setup-asr",
                        onChanged: G
                      }),
                      e.createElementVNode("ul", __, [
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(F.$t("声纹模型 CAM++")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(F.$t("用来按声音认出是谁在发言")),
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
                                B_,
                                e.toDisplayString(F.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!V.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: le[2] || (le[2] = (ue) => fe(o.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(V.value === o.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(F.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, S_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!V.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: le[3] || (le[3] = (ue) => fe(o.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(V.value === o.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(F.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, w_))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(F.$t("重叠说话检测模型")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(F.$t("可选，1.5 MB：两人同时说话时分开认人；不装也能正常处理")),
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
                                D_,
                                e.toDisplayString(F.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!V.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: le[4] || (le[4] = (ue) => fe(he.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(V.value === he.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(F.$t("重新下载")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, C_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!V.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: le[5] || (le[5] = (ue) => fe(he.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(V.value === he.value ? "ri-loader-4-line spin" : "ri-download-2-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(F.$t("下载")),
                              1
                              /* TEXT */
                            )
                          ], 8, T_))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(F.$t("本机语音运行组件")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(F.$t("随应用自带的 Python 和 ffmpeg")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", o.value.models.python && o.value.models.ffmpeg ? "ok" : "bad"])
                            },
                            e.toDisplayString(o.value.models.python && o.value.models.ffmpeg ? F.$t("正常") : F.$t("缺失")),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ]),
                      _.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        I_,
                        e.toDisplayString(_.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      o.value.models.python && o.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", M_, [
                        le[26] || (le[26] = e.createElementVNode(
                          "i",
                          { class: "ri-error-warning-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(F.$t("本机语音运行组件不完整，录音没法处理。请重新安装应用，或到应用的 设置 → 语音 里修复。")),
                          1
                          /* TEXT */
                        )
                      ]))
                    ])) : i.value === "org" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createCommentVNode(" 2 组织架构 "),
                        e.createElementVNode("div", A_, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(F.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            j_,
                            e.toDisplayString(F.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", z_, [
                            le[27] || (le[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(F.$t("现在：{src} · {n} 人 · {d} 个部门", { src: Z.value, n: o.value.org.people, d: o.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", L_, [
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(F.$t("先用演示组织")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(F.$t("20 人、6 个部门，和原型同名，适合演示和培训。右上角「当前身份」能切到任意人推进流程。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: k.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: j
                              }, e.toDisplayString(o.value.org.source === "demo" ? F.$t("就用演示组织") : F.$t("换回演示组织")), 9, F_)
                            ]),
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(F.$t("导入通讯录表格（推荐）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(F.$t("企业微信管理后台 → 通讯录 → 批量导入/导出 → 导出成员，把导出的表格直接导进来。自己整理的表格也行：至少要有「姓名」「部门」，「手机」「账号」「是否部门负责人」「直属上级」有就更好。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", P_, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: k.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: ne
                                }, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(p.value === "import" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createTextVNode(
                                    e.toDisplayString(F.$t("选择表格导入")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, U_),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: le[6] || (le[6] = (ue) => e.unref(Te)(e.unref(Ue).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(F.$t("去企微后台导出")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  le[28] || (le[28] = e.createElementVNode(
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
                                e.toDisplayString(F.$t("企业微信自建应用")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(F.$t("有自建应用（CorpID、AgentID、Secret，且本机出口 IP 在企业可信 IP 里）时，直接从企微同步通讯录，通知按人发卡片。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", O_, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: le[7] || (le[7] = (ue) => e.unref(Te)(e.unref(Ue).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(F.$t("打开企微·我的企业（查 CorpID）")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  le[29] || (le[29] = e.createElementVNode(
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
                                  onClick: le[8] || (le[8] = (ue) => e.unref(Te)(e.unref(Ue).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(F.$t("打开企微·应用管理")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  le[30] || (le[30] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ])
                              ]),
                              e.createElementVNode("div", R_, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": le[9] || (le[9] = (ue) => c.corpId = ue),
                                    type: "text",
                                    placeholder: "CorpID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-corp"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, c.corpId]
                                ]),
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": le[10] || (le[10] = (ue) => c.agentId = ue),
                                    type: "text",
                                    placeholder: "AgentID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-agent"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, c.agentId]
                                ]),
                                e.createElementVNode("span", q_, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": le[11] || (le[11] = (ue) => c.secret = ue),
                                    type: g.value ? "text" : "password",
                                    placeholder: o.value.wecom?.hasSecret ? F.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, K_), [
                                    [e.vModelDynamic, c.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: g.value ? F.$t("隐藏") : F.$t("查看"),
                                    disabled: k.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: O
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
                                  ], 8, H_)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: k.value || !c.corpId.trim() || !c.agentId.trim() || !c.secret && !o.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: ee
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(p.value === "app" ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(F.$t("保存并同步通讯录")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, W_),
                              e.createElementVNode("details", G_, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(F.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", Y_, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(F.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: le[12] || (le[12] = (ue) => e.unref(Te)(e.unref(Ue).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(F.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      le[31] || (le[31] = e.createElementVNode(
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
                                    e.toDisplayString(F.$t("应用详情 → 开发者接口 → 网页授权及 JS-SDK → 设置可信域名：填公司备案的域名，下载 WW_verify 开头的验证文件，放到网站根目录后点验证")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "li",
                                    null,
                                    e.toDisplayString(F.$t("同一页「企业可信 IP」：填这台电脑所在网络的公网出口 IP。不知道就先点上面的「保存并同步通讯录」，失败时这里会显示要填的 IP")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(F.$t("「我的企业」页面底部复制企业 ID（CorpID），应用详情里复制 AgentId 和 Secret，填到上面，再点「保存并同步通讯录」")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: le[13] || (le[13] = (ue) => e.unref(Te)(e.unref(Ue).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(F.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      le[32] || (le[32] = e.createElementVNode(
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
                          X.value ? (e.openBlock(), e.createElementBlock("p", J_, [
                            le[34] || (le[34] = e.createElementVNode(
                              "i",
                              { class: "ri-global-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createElementVNode("span", null, [
                              e.createTextVNode(
                                e.toDisplayString(F.$t("企业微信要求把这个 IP 加进应用的「企业可信 IP」：")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "b",
                                Q_,
                                e.toDisplayString(X.value),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-btn sm",
                                onClick: w
                              },
                              e.toDisplayString(F.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: le[14] || (le[14] = (ue) => e.unref(Te)(e.unref(Ue).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(F.$t("去应用管理填写")) + " ",
                                1
                                /* TEXT */
                              ),
                              le[33] || (le[33] = e.createElementVNode(
                                "i",
                                { class: "ri-external-link-line" },
                                null,
                                -1
                                /* CACHED */
                              ))
                            ])
                          ])) : e.createCommentVNode("v-if", !0),
                          v.value ? (e.openBlock(), e.createElementBlock(
                            "div",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", v.value.warnings?.length ? "warn" : "ok"]),
                              "data-test": "mm-setup-import-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(v.value.warnings?.length ? "ri-alert-line" : "ri-checkbox-circle-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createElementVNode("div", null, [
                                e.createElementVNode(
                                  "p",
                                  null,
                                  e.toDisplayString(F.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: v.value.people, d: v.value.depts, a: v.value.added.length, c: v.value.changed.length, l: v.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(v.value.warnings || [], (ue, Ve) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: Ve },
                                    e.toDisplayString(ue),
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
                        e.createElementVNode("div", X_, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(F.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Z_,
                            e.toDisplayString(F.$t("发言待确认、新任务、到期提醒这些通知发到哪里。不配也能用，通知只进系统内的消息中心。")),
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
                                " " + e.toDisplayString(o.value.push.channel === "app" ? F.$t("已连接企业微信自建应用：通知按人发卡片") : o.value.push.channel === "webhook" ? F.$t("已连接企微群机器人：通知发到群里") : F.$t("还没配置：通知只进消息中心")),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode("article", x_, [
                            e.createElementVNode("div", eB, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(F.$t("企微群机器人（推荐，最省事）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-link",
                                "data-test": "mm-setup-link-webhook-doc",
                                onClick: le[15] || (le[15] = (ue) => e.unref(Te)(e.unref(Ue).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(F.$t("查看企微官方说明")) + " ",
                                  1
                                  /* TEXT */
                                ),
                                le[35] || (le[35] = e.createElementVNode(
                                  "i",
                                  { class: "ri-external-link-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ])
                            ]),
                            e.createElementVNode("ol", tB, [
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(F.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(F.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(F.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode("div", lB, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": le[16] || (le[16] = (ue) => b.value = ue),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: o.value.push.hasWebhook ? F.$t("已配置 {m}，要换地址再粘贴", { m: o.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, nB), [
                                [e.vModelText, b.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: k.value || !b.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: ge
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(p.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(F.$t("保存")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, aB),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: k.value || !o.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: L
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(p.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(F.$t("测试发送")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, oB)
                            ]),
                            R.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", R.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(R.value.ok ? F.$t("已发到群里，请到企微群里看一眼") : R.value.error),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", sB, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(F.$t("让群消息真正提醒到人")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(F.$t("群机器人按手机号或企微账号提醒本人（对方企微里会有提醒）。导入的通讯录里带了就不用管；演示时可以把你自己的手机号填上，群里就会提醒到你。")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "p",
                              rB,
                              e.toDisplayString(F.$t("现在能提醒到本人的：{a} / {b} 人", { a: o.value.org.mentionable, b: o.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", iB, [
                              e.createElementVNode(
                                "span",
                                cB,
                                e.toDisplayString(o.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": le[17] || (le[17] = (ue) => A.value = ue),
                                type: "tel",
                                placeholder: F.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, dB), [
                                [e.vModelText, A.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: k.value || A.value.trim() === (o.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: Y
                              }, e.toDisplayString(F.$t("保存")), 9, mB)
                            ]),
                            e.createElementVNode(
                              "p",
                              uB,
                              e.toDisplayString(F.$t("其他人的手机号、企微账号在「系统设置 → 通讯录」里逐个填。")),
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
                        e.createElementVNode("div", pB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(F.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            vB,
                            e.toDisplayString(F.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(Tl)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : i.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", kB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(F.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            gB,
                            e.toDisplayString(F.$t("采集过声纹的人，上传会议录音后会被自动认出来。先录你自己的；其他同事可以扫码在手机上自己录，或管理员在「系统设置 → 声纹库」代为导入。")),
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
                                " " + e.toDisplayString(o.value.me.voiceprint ? F.$t("{name} 的声纹已采集（重新录会覆盖）", { name: o.value.me.name }) : F.$t("{name} 还没有采集声纹", { name: o.value.me.name })) + " · " + e.toDisplayString(F.$t("全公司已采集 {a} / {b} 人", { a: o.value.voiceprints.collected, b: o.value.voiceprints.total })),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          o.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", yB, [
                            le[36] || (le[36] = e.createElementVNode(
                              "i",
                              { class: "ri-alert-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(F.$t("还没有下载声纹模型：请先在第 1 步下载。")),
                              1
                              /* TEXT */
                            )
                          ])),
                          e.createElementVNode("label", fB, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": le[18] || (le[18] = (ue) => M.value = ue),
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
                              e.toDisplayString(F.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(Sl, {
                            script: J.value,
                            disabled: k.value || !o.value.models.speaker,
                            onRecorded: le[19] || (le[19] = (ue) => B.value = ue),
                            onReset: le[20] || (le[20] = (ue) => B.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", $B, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: k.value || !M.value || !B.value || !o.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: te
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(p.value === "voice" ? "ri-loader-4-line spin" : "ri-upload-2-line")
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
                            ], 8, NB),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: k.value || !M.value || !o.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: ve
                            }, e.toDisplayString(F.$t("改用已有的录音文件")), 9, VB)
                          ]),
                          D.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", D.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(D.value.ok ? F.$t("声纹已采集（{s} 秒）", { s: D.value.seconds }) : D.value.error),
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
                        e.createElementVNode("div", EB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(F.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            bB,
                            e.toDisplayString(F.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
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
                                class: e.normalizeClass(p.value === "llm" ? "ri-loader-4-line spin" : "ri-flashlight-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(F.$t("测试连接")),
                              1
                              /* TEXT */
                            )
                          ], 8, hB),
                          U.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 0,
                              class: e.normalizeClass(["ss-note", U.value.ok ? "ok" : "warn"]),
                              "data-test": "mm-setup-llm-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(U.value.ok ? "ri-checkbox-circle-line" : "ri-alert-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(U.value.ok ? F.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: U.value.reply, s: ((U.value.ms || 0) / 1e3).toFixed(1) }) : F.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                        e.createElementVNode("div", _B, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(F.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", BB, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(n, (ue) => e.createElementVNode(
                                "li",
                                {
                                  key: ue.key,
                                  class: e.normalizeClass(C(ue.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(C(ue.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createElementVNode(
                                    "strong",
                                    null,
                                    e.toDisplayString(ue.title),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "span",
                                    null,
                                    e.toDisplayString($(ue.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  C(ue.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (Ve) => Q(ue.key)
                                  }, e.toDisplayString(F.$t("去配置")), 9, SB)) : e.createCommentVNode("v-if", !0)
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
                            wB,
                            e.toDisplayString(F.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    y.value ? (e.openBlock(), e.createElementBlock("p", DB, [
                      le[37] || (le[37] = e.createElementVNode(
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
        e.createElementVNode("footer", CB, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: le[21] || (le[21] = (ue) => Q(s[a.value - 1]))
          }, e.toDisplayString(F.$t("上一步")), 9, TB),
          le[38] || (le[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          i.value !== "finish" && C(i.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: de
            },
            e.toDisplayString(F.$t("先跳过")),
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
              onClick: le[22] || (le[22] = (ue) => Q(s[a.value + 1]))
            },
            e.toDisplayString(F.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: k.value,
            "data-test": "mm-setup-done",
            onClick: Fe
          }, e.toDisplayString(F.$t("完成")), 9, IB))
        ])
      ])
    ], 8, e_));
  }
}), AB = /* @__PURE__ */ ke(MB, [["__scopeId", "data-v-e9f14774"]]), jB = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, zB = { class: "mm-head" }, LB = { class: "mm-head__top" }, FB = { class: "mm-head__sub" }, PB = ["title"], UB = ["aria-expanded", "title"], OB = ["aria-label"], RB = ["disabled", "title"], qB = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, KB = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, HB = { class: "mm-id__tip" }, WB = ["placeholder"], GB = {
  key: 1,
  class: "mm-id__state"
}, YB = {
  key: 2,
  class: "mm-id__state danger"
}, JB = {
  key: 3,
  class: "mm-id__list"
}, QB = ["disabled", "data-test", "onClick"], XB = { class: "mm-id__name" }, ZB = {
  key: 0,
  class: "mm-id__tag"
}, xB = {
  key: 0,
  class: "mm-id__state"
}, eS = {
  class: "mm-tabs",
  role: "tablist"
}, tS = ["aria-selected", "data-test", "onClick"], lS = {
  key: 0,
  class: "mm-badge"
}, nS = {
  key: 0,
  class: "ss-note danger"
}, aS = {
  key: 1,
  class: "ss-note"
}, oS = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, sS = ["disabled"], rS = {
  key: 1,
  class: "ss-note warn"
}, sl = "totalclaw:meeting-mgmt-tab:v1", iS = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(l) {
    const r = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], n = be.useNotificationStore(), s = ye, u = e.computed(() => s.value?.me ?? null), o = e.computed(() => ze.value.tab), i = e.ref(""), a = e.ref(!1), m = e.ref(0), d = e.ref(null), y = e.reactive({}), k = e.ref(!1), p = e.computed(() => !!u.value?.isAdmin || (s.value?.settings.adminIds.length ?? 0) === 0), V = e.computed(() => !!s.value && (s.value.canSwitchIdentity ?? (p.value || !!Xe.value))), _ = e.computed(() => r.filter((I) => I.key !== "settings" || !!u.value?.isAdmin)), v = e.computed(() => `${u.value?.person?.id || "none"}:${m.value}`);
    function c(I) {
      const S = s.value?.badges;
      return S ? I === "home" ? S.home : I === "meetings" ? S.meetings : I === "tasks" ? S.tasks : 0 : 0;
    }
    function b(I, S) {
      y[I] = typeof S == "string" ? S : "";
    }
    const R = e.computed(() => {
      if (o.value === "settings") return t.t("管理员");
      const I = y[o.value];
      return I || (u.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), A = e.ref(null), M = e.ref(!1), B = e.ref(""), D = e.ref(!1), U = e.ref(""), E = e.ref(!1), g = e.ref({ depts: [], people: [] }), N = e.computed(() => ul(g.value, B.value)), f = e.computed(() => g.value.people.find((I) => I.id === Xe.value)?.name || ""), T = (I) => (s.value?.settings.adminIds || []).includes(I);
    async function q() {
      if (V.value) {
        M.value = !0, B.value = "", D.value = !0, U.value = "";
        try {
          g.value = await Ye();
        } catch (I) {
          U.value = ce.errorMessage(I);
        } finally {
          D.value = !1;
        }
      }
    }
    function W() {
      if (M.value) {
        M.value = !1;
        return;
      }
      q();
    }
    async function X(I) {
      if (!E.value) {
        if (I === u.value?.person?.id) {
          M.value = !1;
          return;
        }
        E.value = !0;
        try {
          await re("identity.set", { personId: I }), await we(), M.value = !1;
          const S = u.value?.person?.name || "";
          n.success(t.t("当前身份已切换为 {name}", { name: S }));
        } catch (S) {
          U.value = ce.errorMessage(S), n.error(ce.errorMessage(S));
        } finally {
          E.value = !1;
        }
      }
    }
    const w = e.ref(null), h = e.ref(!1);
    function G(I) {
      I.key === "Escape" && h.value && (h.value = !1);
    }
    function ie(I) {
      if (h.value && I.target instanceof Element && !w.value?.contains(I.target) && !I.target.closest(".mm-mob-modal") && (h.value = !1), !M.value) return;
      const S = A.value;
      S && I.target instanceof Node && S.contains(I.target) || (M.value = !1);
    }
    async function P() {
      i.value = "";
      try {
        await we();
      } catch (I) {
        i.value = ce.errorMessage(I);
      }
    }
    async function O() {
      if (!a.value) {
        a.value = !0;
        try {
          await re("demo.load"), yt(), await we(), m.value += 1, n.success(t.t("演示数据已载入"));
        } catch (I) {
          n.error(ce.errorMessage(I));
        } finally {
          a.value = !1;
        }
      }
    }
    let H = null;
    function C() {
      H || (H = setTimeout(() => {
        H = null, we().catch(() => {
        });
        try {
          d.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const se = e.computed(() => !!s.value && !u.value?.person && s.value.org.peopleCount > 0 && !!s.value.canSwitchIdentity);
    e.watch(() => s.value?.setupPending, (I) => {
      I && !Ot.value && (Ot.value = !0, k.value = !0);
    }, { immediate: !0 }), e.watch(se, (I) => {
      I && (k.value = !0);
    }, { immediate: !0 });
    function $() {
      k.value = !1, yt(), m.value += 1, n.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => u.value, (I) => {
      I?.isAdmin && I.person?.id && Ul(I.person.id);
    }, { immediate: !0 }), e.watch(() => u.value?.person?.id, () => {
      for (const I of Object.keys(y)) delete y[I];
    }), e.watch([o, () => u.value?.isAdmin, s], () => {
      s.value && o.value === "settings" && !u.value?.isAdmin && rt("home");
    }), e.watch(o, (I) => {
      try {
        localStorage.setItem(sl, I);
      } catch {
      }
    });
    const Z = $t.useRoute(), K = $t.useRouter();
    function me() {
      const I = Z?.query || {}, S = jl(I.mmOpen);
      if (!S) return;
      Ce(S);
      const Q = {};
      for (const [de, pe] of Object.entries(I)) de !== "mmOpen" && de !== "mmN" && (Q[de] = pe);
      try {
        Promise.resolve(K?.replace?.({ path: Z.path, query: Q })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [Z?.query?.mmOpen, Z?.query?.mmN], me, { immediate: !0 });
    let J = null;
    return e.onMounted(() => {
      if (ze.value.seq === 0)
        try {
          const I = localStorage.getItem(sl);
          I && r.some((S) => S.key === I) && I !== "home" && rt(I);
        } catch {
        }
      P(), J = qe((I) => {
        I && (I.type === "changed" ? ((I.scope === "org" || I.scope === "all") && yt(), C()) : I.type === "mobile" && s.value && (s.value = { ...s.value, mobile: { running: I.running, url: I.url } }));
      }), document.addEventListener("mousedown", ie), document.addEventListener("keydown", G);
    }), e.onBeforeUnmount(() => {
      J?.(), H && clearTimeout(H), document.removeEventListener("mousedown", ie), document.removeEventListener("keydown", G);
    }), (I, S) => (e.openBlock(), e.createElementBlock("div", jB, [
      e.createElementVNode("section", zB, [
        e.createElementVNode("div", LB, [
          e.createVNode(Al),
          S[13] || (S[13] = e.createElementVNode(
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
            e.toDisplayString(I.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            FB,
            e.toDisplayString(I.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
            1
            /* TEXT */
          ),
          S[14] || (S[14] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(s) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(s).wecomConnected || e.unref(s).pushChannel === "webhook" }]),
            title: e.unref(s).wecomConnected ? I.$t("通讯录与消息卡片走企业微信") : e.unref(s).pushChannel === "webhook" ? I.$t("通知发到企微群（群机器人）") : I.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(s).wecomConnected ? I.$t("企微已连接") : e.unref(s).pushChannel === "webhook" ? I.$t("群机器人已连接") : I.$t("未连接企微")), 11, PB)) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 手机端：原来在首页底部的横条，收进这个按钮（点开是同一张卡：服务开关、地址、本人专属二维码） "),
          e.unref(s) ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              ref_key: "mobRoot",
              ref: w,
              class: "mm-mobbtn"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", { on: h.value }]),
                "aria-expanded": h.value,
                title: e.unref(s).mobile?.running ? I.$t("手机页服务运行中，点开扫码") : I.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: S[0] || (S[0] = (Q) => h.value = !h.value)
              }, [
                S[9] || (S[9] = e.createElementVNode(
                  "i",
                  { class: "ri-smartphone-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(I.$t("手机端")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-mobbtn__dot", { on: e.unref(s).mobile?.running }]),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 10, UB),
              h.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": I.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(Tl)
              ], 8, OB)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(s) && (u.value?.isAdmin || se.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: S[1] || (S[1] = (Q) => k.value = !0)
          }, [
            S[10] || (S[10] = e.createElementVNode(
              "i",
              { class: "ri-settings-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(I.$t("配置引导")),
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
                class: e.normalizeClass(["mm-id__pill", { switchable: V.value }]),
                disabled: !e.unref(s),
                title: V.value ? I.$t("切换当前身份") : I.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: W
              }, [
                u.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(R.value) + " · " + e.toDisplayString(u.value.person.name),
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
                      e.toDisplayString(I.$t("选择身份")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )),
                V.value ? (e.openBlock(), e.createElementBlock("i", qB)) : e.createCommentVNode("v-if", !0)
              ], 10, RB),
              M.value ? (e.openBlock(), e.createElementBlock("div", KB, [
                e.createElementVNode(
                  "p",
                  HB,
                  e.toDisplayString(I.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(Xe) && e.unref(Xe) !== u.value?.person?.id && f.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: S[2] || (S[2] = (Q) => X(e.unref(Xe)))
                }, [
                  S[11] || (S[11] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(I.$t("回到 {name}（管理员）", { name: f.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": S[3] || (S[3] = (Q) => B.value = Q),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: I.$t("搜索姓名")
                }, null, 8, WB), [
                  [e.vModelText, B.value]
                ]),
                D.value ? (e.openBlock(), e.createElementBlock("p", GB, [
                  S[12] || (S[12] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(I.$t("正在加载人员…")),
                    1
                    /* TEXT */
                  )
                ])) : U.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  YB,
                  e.toDisplayString(U.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", JB, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(N.value, (Q) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: Q.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(Q.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(Q.people, (de) => (e.openBlock(), e.createElementBlock("button", {
                            key: de.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: de.id === u.value?.person?.id }]),
                            disabled: E.value,
                            "data-test": `mm-identity-${de.id}`,
                            onClick: (pe) => X(de.id)
                          }, [
                            e.createElementVNode(
                              "span",
                              {
                                class: "mm-av",
                                style: e.normalizeStyle({ background: e.unref(Ee)(de.name).color })
                              },
                              e.toDisplayString(e.unref(Ee)(de.name).text),
                              5
                              /* TEXT, STYLE */
                            ),
                            e.createElementVNode(
                              "span",
                              XB,
                              e.toDisplayString(de.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(de.title || ""),
                              1
                              /* TEXT */
                            ),
                            T(de.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              ZB,
                              e.toDisplayString(I.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, QB))),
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
                  N.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                    "p",
                    xB,
                    e.toDisplayString(I.$t("找不到人员请联系管理员同步通讯录")),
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
        e.createElementVNode("nav", eS, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(_.value, (Q) => (e.openBlock(), e.createElementBlock("button", {
              key: Q.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: o.value === Q.key }]),
              "aria-selected": o.value === Q.key,
              "data-test": `mm-tab-${Q.key}`,
              onClick: (de) => e.unref(rt)(Q.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(Q.title),
                1
                /* TEXT */
              ),
              c(Q.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                lS,
                e.toDisplayString(c(Q.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, tS))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      i.value && !e.unref(s) ? (e.openBlock(), e.createElementBlock("p", nS, [
        S[15] || (S[15] = e.createElementVNode(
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
          e.toDisplayString(I.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(s) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(s).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", oS, [
            S[17] || (S[17] = e.createElementVNode(
              "i",
              { class: "ri-team-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(p.value ? I.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : I.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            p.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: a.value,
              "data-test": "mm-demo-load",
              onClick: O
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
                e.toDisplayString(I.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, sS)) : e.createCommentVNode("v-if", !0)
          ])) : u.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", rS, [
            S[18] || (S[18] = e.createElementVNode(
              "i",
              { class: "ri-user-search-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(I.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
              1
              /* TEXT */
            ),
            V.value ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                onClick: q
              },
              e.toDisplayString(I.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: v.value,
            class: "mm-body"
          }, [
            u.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                o.value === "home" ? (e.openBlock(), e.createBlock(
                  Vo,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: d,
                    onRole: S[4] || (S[4] = (Q) => b("home", Q))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "meetings" ? (e.openBlock(), e.createBlock(
                  dp,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: d,
                    onRole: S[5] || (S[5] = (Q) => b("meetings", Q))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "tasks" ? (e.openBlock(), e.createBlock(
                  lg,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: d,
                    onRole: S[6] || (S[6] = (Q) => b("tasks", Q))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "projects" ? (e.openBlock(), e.createBlock(
                  c1,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: d,
                    onRole: S[7] || (S[7] = (Q) => b("projects", Q))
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
              ph,
              {
                key: 1,
                ref_key: "tabRef",
                ref: d
              },
              null,
              512
              /* NEED_PATCH */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock("p", aS, [
        S[16] || (S[16] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(I.$t("正在加载工作台…")),
          1
          /* TEXT */
        )
      ])),
      k.value ? (e.openBlock(), e.createBlock(AB, {
        key: 3,
        onClose: S[8] || (S[8] = (Q) => k.value = !1),
        onDone: $
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), dS = /* @__PURE__ */ ke(iS, [["__scopeId", "data-v-af0caf2f"]]), Ut = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Ut) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Ut.default;
const cS = /* @__PURE__ */ Ml({
  __proto__: null
}, [Ut]);
export {
  dS as default
};
