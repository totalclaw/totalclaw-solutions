function xl(l, s) {
  for (var n = 0; n < s.length; n++) {
    const r = s[n];
    if (typeof r != "string" && !Array.isArray(r)) {
      for (const m in r)
        if (m !== "default" && !(m in l)) {
          const o = Object.getOwnPropertyDescriptor(r, m);
          o && Object.defineProperty(l, m, o.get ? o : {
            enumerable: !0,
            get: () => r[m]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(l, Symbol.toStringTag, { value: "Module" }));
}
const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const _t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!_t) throw new Error("宿主模块未就绪：npm:vue-router");
_t.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const Be = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!Be) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
Be.default;
const hl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!hl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const Yl = hl.default, Wt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Wt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Wt.default;
const Gt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/humanize.ts"];
if (!Gt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/humanize.ts");
Gt.default;
const de = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!de) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
de.default;
function Te(l, s) {
  return l == null || l === "" ? s || "" : Gt.humanizeErrorMessage(l, s || t.t("操作失败，请稍后重试"));
}
const tl = "⟪totalclaw-ipc-meta⟫";
function Pt(l) {
  const s = l, n = [typeof l == "string" ? l : s?.message, s?.sourceMessage, s?.stack].filter((m) => typeof m == "string" && !!m), r = [];
  for (const m of n) {
    const o = m.indexOf(tl);
    if (r.push(o >= 0 ? m.slice(0, o) : m), !(o < 0))
      try {
        const c = JSON.parse(m.slice(o + tl.length).split(/\r?\n/, 1)[0] || "")?.sourceMessage;
        typeof c == "string" && c && r.push(c);
      } catch {
      }
  }
  return r.join(`
`);
}
async function ae(l, s) {
  const n = window.electronAPI?.workbenches?.meetingMgmt;
  if (!n?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return n.invoke(l, Wt.toPlain(s ?? {}));
}
function We(l) {
  const s = window.electronAPI?.workbenches?.meetingMgmt;
  return s?.onEvent ? s.onEvent(l) : () => {
  };
}
const Ke = {
  contacts: "https://work.weixin.qq.com/wework_admin/frame#contacts",
  apps: "https://work.weixin.qq.com/wework_admin/frame#apps",
  profile: "https://work.weixin.qq.com/wework_admin/frame#profile",
  webhookDoc: "https://developer.work.weixin.qq.com/document/path/91770"
};
function Fe(l) {
  if (!l) return;
  const s = window.electronAPI;
  typeof s?.openExternal == "function" ? s.openExternal(l) : typeof s?.shell?.openExternal == "function" ? s.shell.openExternal(l) : window.open(l, "_blank", "noopener");
}
const ye = e.ref(null), ll = e.ref(!1);
async function Ie() {
  const l = await ae("boot");
  return ye.value = l, l;
}
const Bt = e.ref(""), qe = e.ref({ tab: "home", seq: 0 });
function pt(l) {
  qe.value = { tab: l, seq: qe.value.seq + 1 };
}
const nl = e.ref("");
function Me(l) {
  const s = l.kind === "task" ? "tasks" : l.kind === "meeting" || l.kind === "meeting_plan" ? "meetings" : "projects";
  qe.value = { tab: s, link: l, seq: qe.value.seq + 1 };
}
function Jl(l) {
  const s = Array.isArray(l) ? l[0] : l;
  if (typeof s != "string") return null;
  const n = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(s.trim());
  return n ? { kind: n[1], id: n[2] } : null;
}
const At = {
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
t.t("待指认"), t.t("发言确认"), t.t("纪要终审"), t.t("定稿待选择"), t.t("指定负责人"), t.t("方案确认"), t.t("待接收"), t.t("更新进度"), t.t("我接收的任务"), t.t("异议复核"), t.t("异议回应"), t.t("待裁决"), t.t("报告审核"), t.t("处理失败"), t.t("发言人说不是本人"), t.t("离职人员待确认");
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
  proxy_confirm: t.t("去代确认")
};
t.t("发言待确认"), t.t("发言确认催办"), t.t("纪要待终审"), t.t("正式纪要已生成"), t.t("方案待确认"), t.t("新任务待接收"), t.t("进度更新提醒"), t.t("到期提醒"), t.t("逾期提醒"), t.t("异议待复核"), t.t("调整后方案待确认"), t.t("待裁决"), t.t("裁决结果"), t.t("进度汇总报告"), t.t("总结报告待审核"), t.t("项目已归档"), t.t("任务已完成"), t.t("进度更新"), t.t("发言人说不是本人"), t.t("转写完成"), t.t("转写失败"), t.t("催办");
const al = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function _e(l) {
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
function Ue(l) {
  const s = Math.max(0, Math.floor(l || 0)), n = Math.floor(s / 3600), r = Math.floor(s % 3600 / 60), m = s % 60, o = (c) => String(c).padStart(2, "0");
  return n ? `${n}:${o(r)}:${o(m)}` : `${o(r)}:${o(m)}`;
}
function Bl(l, s = Date.now()) {
  if (!l) return "";
  const n = s - l;
  if (n < 6e4) return t.t("刚刚");
  if (n < 36e5) return t.t("{n} 分钟前", { n: Math.floor(n / 6e4) });
  const r = new Date(l), m = (d) => String(d).padStart(2, "0"), o = new Date(s), c = new Date(s - 864e5), a = `${m(r.getHours())}:${m(r.getMinutes())}`;
  return r.toDateString() === o.toDateString() ? t.t("今天 {t}", { t: a }) : r.toDateString() === c.toDateString() ? t.t("昨天 {t}", { t: a }) : `${m(r.getMonth() + 1)}-${m(r.getDate())} ${a}`;
}
const ol = e.ref(!1), Ft = e.ref(""), wl = "totalclaw:meeting-mgmt-operator:v1";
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
  const s = ae("people.list").then((n) => ({ depts: n?.depts ?? [], people: n?.people ?? [] }));
  return ot = { at: Date.now(), data: s }, s.catch(() => {
    ot = null;
  }), s;
}
function ht() {
  ot = null;
}
function Sl(l, s = "", n) {
  const r = s.trim().toLowerCase(), m = l.people.filter((d) => !d.left && !0 && (!r || d.name.toLowerCase().includes(r) || (d.title || "").toLowerCase().includes(r))), o = [], c = /* @__PURE__ */ new Set();
  for (const d of l.depts) {
    const i = m.filter((h) => h.deptId === d.id);
    c.add(d.id), i.length && o.push({ id: d.id, name: d.name, people: i });
  }
  const a = m.filter((d) => !c.has(d.deptId));
  return a.length && o.push({ id: "", name: t.t("其他"), people: a }), o;
}
const Re = (l) => String(l).padStart(2, "0");
function He(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${s.getFullYear()}-${Re(s.getMonth() + 1)}-${Re(s.getDate())} ${Re(s.getHours())}:${Re(s.getMinutes())}`;
}
function bt(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${Re(s.getMonth() + 1)}-${Re(s.getDate())}`;
}
function wt(l) {
  const s = new Date(l);
  return `${s.getFullYear()}-${Re(s.getMonth() + 1)}-${Re(s.getDate())}`;
}
function tn(l) {
  const s = new Date(l);
  return `${wt(l)}T${Re(s.getHours())}:${Re(s.getMinutes())}`;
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
  return n < 60 ? t.t("{n} 分钟", { n }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Re(n % 60) });
}
function on(l) {
  const s = Math.max(0, Math.floor(l / 1e3));
  if (s < 60) return t.t("{n} 秒", { n: s });
  const n = Math.floor(s / 60);
  return n < 60 ? t.t("{m} 分 {s} 秒", { m: n, s: s % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Re(n % 60) });
}
const sn = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function rn(l, s = Date.now()) {
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(l || "");
  if (!n) return { day: "", md: l || "-" };
  const r = `${n[2]}-${n[3]}`;
  if (l === wt(s)) return { day: t.t("今天"), md: r };
  if (l === wt(s + 864e5)) return { day: t.t("明天"), md: r };
  const m = new Date(+n[1], +n[2] - 1, +n[3]).getDay();
  return { day: sn()[m], md: r };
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
  const n = Array.isArray(l) ? l : [], r = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map();
  for (const a of n) {
    if (a.projectId) {
      const d = r.get(a.projectId) ?? { id: a.projectId, label: a.projectName || a.projectId, count: 0 };
      d.count += 1, r.set(a.projectId, d);
    }
    if (a.meetingId && (!s || a.projectId === s)) {
      const d = m.get(a.meetingId) ?? { id: a.meetingId, label: "", title: a.meetingTitle || a.meetingId, projectName: a.projectName || "", count: 0 };
      d.count += 1, m.set(a.meetingId, d);
    }
  }
  const o = [...m.values()].map((a) => ({ ...a, label: s || !a.projectName ? a.title : `${a.title} · ${a.projectName}` })), c = /* @__PURE__ */ new Map();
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
    const r = s.filter((m) => (m.urgency || "week") === n).sort((m, o) => (m.at || 0) - (o.at || 0));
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
    const m = ml.indexOf(r);
    return m < 0 ? ml.length : m;
  };
  return [...s.entries()].map(([r, m]) => ({
    key: r,
    title: pn[r] || r,
    urgent: m.some((o) => o.urgency === "urgent"),
    items: [...m].sort((o, c) => cl[o.urgency] - cl[c.urgency] || (o.since || 0) - (c.since || 0))
  })).sort((r, m) => Number(m.urgent) - Number(r.urgent) || n(r.key) - n(m.key));
}
function kn(l) {
  if (!l) return "";
  const s = l.me?.person?.name;
  if (s && (l.projects || []).some((r) => r.ownerName === s)) return t.t("项目负责人");
  const n = new Set((l.todos || []).map((r) => r.type));
  return n.has("arbitrate") || n.has("review_report") ? t.t("项目负责人") : n.has("review_minutes") || n.has("assign_speaker") || n.has("decide_tasks") || n.has("assign_owner") || n.has("retry_process") || n.has("resolve_dispute") || n.has("proxy_confirm") ? t.t("主持人") : n.has("confirm_plan") || n.has("review_objection") ? t.t("任务负责人") : n.has("accept_task") || n.has("update_progress") || n.has("do_task") || n.has("dept_reply") ? t.t("部门负责人") : n.has("confirm_speech") ? t.t("发言人") : l.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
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
function $n(l, s) {
  const n = l.meeting;
  return n.status !== "pending_confirm" || !n.segments.some((m) => ft(l, m.speakerLabel, s)) ? !1 : l.my.isHost ? (s ? n.confirmations.find((m) => m.personId === s) : void 0)?.status === "pending" : !0;
}
function En(l, s, n = 2) {
  const r = l.meeting.segments.map((o, c) => ({ s: o, idx: c })).sort((o, c) => o.s.start - c.s.start || o.idx - c.idx).map((o) => o.s), m = /* @__PURE__ */ new Map();
  for (let o = 0; o < r.length; o++) {
    const c = r[o];
    if (!ft(l, c.speakerLabel, s)) continue;
    const a = [];
    for (let d = o - 1; d >= 0 && a.length < n; d--) {
      const i = r[d];
      if (ft(l, i.speakerLabel, s)) break;
      a.unshift(i);
    }
    a.length && m.set(c.id, a);
  }
  return m;
}
function Nn(l) {
  const s = l.meeting, n = new Map(s.segments.map((a) => [a.id, a])), r = /* @__PURE__ */ new Set(), m = [], o = (a) => {
    const d = [];
    for (const i of a) {
      const h = n.get(i);
      if (!h) continue;
      const g = gt(l, h.speakerLabel);
      d.includes(g) || d.push(g);
    }
    return d;
  };
  for (const a of s.topics || []) {
    const d = (a.segmentIds || []).filter((i) => n.has(i) && !r.has(i));
    d.forEach((i) => r.add(i)), m.push({ id: a.id, title: a.title, segmentIds: d, speakers: o(d) });
  }
  const c = s.segments.filter((a) => !r.has(a.id)).sort((a, d) => a.start - d.start).map((a) => a.id);
  return c.length && m.push({ id: "__rest", title: m.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: c, speakers: o(c) }), m;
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
}, Bn = { class: "mm-pcol__head" }, wn = { class: "mm-pcol__n" }, Sn = ["aria-label"], Dn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], Cn = { class: "mm-item__main" }, Tn = ["title"], In = ["title"], Mn = { class: "mm-item__foot" }, zn = ["title"], An = { class: "mm-bar" }, Ln = {
  class: "mm-pcol c2",
  "data-test": "mm-pcol-meetings"
}, jn = { class: "mm-pcol__head" }, Fn = { class: "mm-pcol__n" }, On = {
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
}, ga = { class: "mm-item__main" }, fa = ["title"], ya = ["title"], $a = { class: "mm-item__foot" }, Ea = ["title"], Na = { class: "mm-bar" }, Va = ["data-test"], ha = ["aria-label", "data-test"], ba = ["aria-current"], _a = { class: "mm-steps__dot" }, Ba = {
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
    const s = l, n = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, r = (N) => N.replace(/["\\]/g, "\\$&"), m = (N, Q) => Q ? Math.max(0, Math.min(100, Math.round(N / Q * 100))) : 0, o = (N) => Math.max(0, Math.min(100, Math.round(Number(N) || 0))), c = (N, Q, K) => Q ? { pct: m(N, Q), text: `${N}/${Q}`, title: t.t("任务完成 {a}/{b}", { a: N, b: Q }), bad: K > 0 } : void 0, a = e.computed(() => s.tree.map((N) => ({
      key: `p:${N.id}`,
      id: N.id,
      kind: "project",
      title: N.name,
      note: N.note,
      icon: "ri-folder-3-line",
      tone: N.overdue ? "bad" : N.status === "closing" ? "warn" : "brand",
      tags: [
        { text: kt[N.status] || N.status, tone: N.status === "active" ? "brand" : "warn" },
        ...N.isOwner ? [{ text: t.t("我负责"), tone: "" }] : []
      ],
      progress: c(N.done, N.total, N.overdue),
      late: N.overdue > 0
    })));
    function d(N) {
      return N.overdue ? "bad" : St[N.status] || "";
    }
    function i(N) {
      return [
        { text: At[N.status] || N.status, tone: St[N.status] || "" },
        ...N.isHost ? [{ text: t.t("我主持"), tone: "" }] : []
      ];
    }
    const h = e.ref(""), g = e.ref(""), k = /* @__PURE__ */ new Map(), S = e.computed(() => s.tree.find((N) => N.id === h.value)), D = e.computed(() => {
      const N = S.value;
      if (!N) return [];
      const Q = N.meetings.map((K) => ({
        key: `m:${K.id}`,
        id: K.id,
        kind: "meeting",
        title: K.title,
        note: `${bt(K.time)} · ${K.note}`,
        icon: "ri-vidicon-line",
        tone: d(K),
        tags: i(K),
        progress: c(K.done, K.total, K.overdue),
        late: K.overdue > 0
      }));
      if (N.otherTasks.length) {
        const K = N.otherTasks.filter((me) => me.overdue).length;
        Q.push({
          key: `o:${N.id}`,
          id: N.id,
          kind: "other",
          title: t.t("其他任务"),
          note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: N.otherTasks.length }),
          icon: "ri-stack-line",
          tone: K ? "bad" : "muted",
          tags: [],
          progress: c(N.otherTasks.filter((me) => me.status === "done").length, N.otherTasks.length, K),
          late: K > 0
        });
      }
      return Q;
    }), p = e.computed(() => g.value.startsWith("m:") ? S.value?.meetings.find((N) => `m:${N.id}` === g.value) : void 0), u = e.computed(() => !!S.value && g.value === `o:${S.value.id}`), v = e.computed(() => p.value?.tasks ?? (u.value ? S.value.otherTasks : [])), H = e.computed(() => {
      const N = p.value;
      return N ? N.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : N.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务") : "";
    }), L = e.computed(() => p.value?.title ?? (u.value ? t.t("其他任务") : S.value?.name ?? ""));
    function C() {
      const N = D.value.map((K) => K.key);
      if (N.includes(g.value)) return;
      const Q = k.get(h.value);
      g.value = Q && N.includes(Q) ? Q : N[0] ?? "";
    }
    e.watch(() => s.tree, (N) => {
      N.some((Q) => Q.id === h.value) || (h.value = N[0]?.id ?? ""), C();
    }, { immediate: !0 });
    const w = e.ref(null), T = e.ref(null), z = e.ref(null);
    function B(N) {
      N !== h.value && (h.value = N, g.value = "", C(), e.nextTick(() => {
        T.value?.scrollTo?.({ top: 0 }), z.value?.scrollTo?.({ top: 0 });
      }));
    }
    function f(N) {
      N !== g.value && (g.value = N, k.set(h.value, N), e.nextTick(() => z.value?.scrollTo?.({ top: 0 })));
    }
    const V = e.ref(/* @__PURE__ */ new Set());
    function $(N) {
      const Q = new Set(V.value);
      Q.has(N) ? Q.delete(N) : Q.add(N), V.value = Q;
    }
    function M(N) {
      return N.status === "done" ? "ok" : N.overdue ? "bad" : N.objectionStage || N.status === "to_accept" ? "warn" : N.status === "in_progress" ? "brand" : "muted";
    }
    function W(N) {
      return N.status === "done" ? "ri-checkbox-circle-fill" : N.overdue ? "ri-error-warning-fill" : N.objectionStage ? "ri-question-answer-line" : "ri-checkbox-blank-circle-line";
    }
    function oe(N) {
      const Q = [];
      return N.objectionStage ? Q.push({ text: t.t("异议中"), tone: "warn" }) : Q.push({ text: ct[N.status] || N.status, tone: N.status === "done" ? "ok" : N.status === "to_accept" ? "warn" : N.status === "in_progress" ? "brand" : "" }), N.overdue && Q.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, N.overdueDays) }), tone: "bad" }), N.mine ? Q.push({ text: t.t("我的"), tone: "brand" }) : N.byMe && Q.push({ text: t.t("我派发"), tone: "" }), Q;
    }
    const ee = [
      { label: t.t("录音处理"), statuses: ["pending_upload", "processing", "failed"] },
      { label: t.t("发言确认"), statuses: ["pending_assign", "pending_confirm"] },
      { label: t.t("纪要定稿"), statuses: ["pending_review", "finalized", "ended"] },
      { label: t.t("执行方案"), statuses: ["pending_owner", "plan_confirm"] },
      { label: t.t("任务派发"), statuses: ["dispatched"] }
    ], A = [
      { label: t.t("待接收"), status: "to_accept" },
      { label: t.t("未开始"), status: "not_started" },
      { label: t.t("进行中"), status: "in_progress" },
      { label: t.t("已完成"), status: "done" }
    ];
    function b(N) {
      const Q = N.status, K = ee.findIndex((me) => me.statuses.includes(Q));
      return ee.map((me, J) => ({
        label: me.label,
        state: Q === "dispatched" ? "done" : Q === "ended" ? J <= K ? "done" : "skip" : J < K ? "done" : J === K ? Q === "failed" ? "bad" : "cur" : "todo"
      }));
    }
    function P(N) {
      const Q = A.findIndex((K) => K.status === N.status);
      return A.map((K, me) => ({
        label: K.label,
        state: N.status === "done" || me < Q ? "done" : me === Q ? N.overdue || N.objectionStage ? "bad" : "cur" : "todo"
      }));
    }
    function te(N) {
      return [
        { label: t.t("时间"), value: bt(N.time) },
        { label: t.t("主持人"), value: N.isHost ? t.t("{p0}（我）", { p0: N.hostName }) : N.hostName },
        ...N.total ? [
          { label: t.t("任务完成"), value: `${N.done}/${N.total}`, pct: m(N.done, N.total), tone: N.overdue ? "bad" : void 0 },
          { label: t.t("逾期任务"), value: N.overdue ? t.t("{n} 项", { n: N.overdue }) : t.t("没有"), tone: N.overdue ? "bad" : "ok" }
        ] : []
      ];
    }
    function ne(N) {
      return [
        { label: t.t("项目负责人"), value: N.isOwner ? t.t("{p0}（我）", { p0: N.ownerName }) : N.ownerName },
        { label: t.t("状态"), value: kt[N.status] || N.status },
        { label: t.t("任务完成"), value: N.total ? `${N.done}/${N.total}` : t.t("还没有派发任务"), pct: N.total ? m(N.done, N.total) : void 0, tone: N.overdue ? "bad" : void 0 },
        { label: t.t("逾期任务"), value: N.overdue ? t.t("{n} 项", { n: N.overdue }) : t.t("没有"), tone: N.overdue ? "bad" : "ok" }
      ];
    }
    function se(N) {
      const Q = N.due ? rn(N.due).md : "—";
      return [
        { label: t.t("接收人"), value: N.mine ? t.t("{p0}（我）", { p0: N.assigneeName }) : N.assigneeName },
        ...N.deptName ? [{ label: t.t("部门"), value: N.deptName }] : [],
        { label: t.t("任务负责人"), value: N.byMe ? t.t("{p0}（我）", { p0: N.ownerNames }) : N.ownerNames },
        { label: t.t("截止"), value: N.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: Q, n: Math.max(1, N.overdueDays) }) : Q, tone: N.overdue ? "bad" : void 0 },
        N.status === "done" ? { label: t.t("完成时间"), value: N.doneAt ? bt(N.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${o(N.percent)}%`, pct: o(N.percent), tone: N.overdue ? "bad" : void 0 },
        ...N.status !== "done" && N.status !== "to_accept" ? [{ label: t.t("最近更新"), value: Bl(N.lastProgressAt) }] : []
      ];
    }
    function le(N, Q) {
      e.nextTick(() => {
        const K = N?.querySelector(`[data-key="${r(Q)}"]`);
        K?.focus(), K?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function O(N, Q) {
      const K = Q === 0 ? a.value : D.value, me = Q === 0 ? `p:${h.value}` : g.value, J = K.findIndex((x) => x.key === me), j = (x) => {
        x && (Q === 0 ? B(x.id) : f(x.key), le(Q === 0 ? w.value : T.value, x.key));
      };
      let I = !0;
      if (N.key === "ArrowDown") j(K[Math.min(K.length - 1, J + 1)]);
      else if (N.key === "ArrowUp") j(K[Math.max(0, J - 1)]);
      else if (N.key === "Home") j(K[0]);
      else if (N.key === "End") j(K[K.length - 1]);
      else if (N.key === "ArrowRight")
        Q === 0 && g.value ? le(T.value, g.value) : Q === 1 && e.nextTick(() => z.value?.querySelector("button")?.focus());
      else if (N.key === "ArrowLeft")
        Q === 1 && le(w.value, `p:${h.value}`);
      else if (N.key === "Enter") {
        const x = K[J];
        x?.kind === "project" ? Me({ kind: "project", id: x.id }) : x?.kind === "meeting" && Me({ kind: "meeting", id: x.id });
      } else I = !1;
      I && N.preventDefault();
    }
    function ce(N) {
      N.key !== "ArrowLeft" || !g.value || (N.preventDefault(), le(T.value, g.value));
    }
    return (N, Q) => (e.openBlock(), e.createElementBlock(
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
                Q[5] || (Q[5] = e.createElementVNode(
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
                  e.toDisplayString(N.$t("项目")),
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
                ref: w,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": N.$t("项目"),
                onKeydown: Q[0] || (Q[0] = (K) => O(K, 0))
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value, (K) => (e.openBlock(), e.createElementBlock("div", {
                    key: K.key,
                    class: e.normalizeClass(["mm-item", { on: K.id === h.value, late: K.late }]),
                    role: "option",
                    "aria-selected": K.id === h.value,
                    tabindex: K.id === h.value ? 0 : -1,
                    "data-key": K.key,
                    "data-test": `mm-pcol-p-${K.id}`,
                    title: N.$t("双击打开项目"),
                    onClick: (me) => B(K.id),
                    onDblclick: (me) => e.unref(Me)({ kind: "project", id: K.id })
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
                        ], 8, zn)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    Q[6] || (Q[6] = e.createElementVNode(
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
            e.createElementVNode("section", Ln, [
              e.createElementVNode("header", jn, [
                Q[8] || (Q[8] = e.createElementVNode(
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
                  e.toDisplayString(N.$t("会议")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Fn,
                  e.toDisplayString(S.value?.meetings.length ?? 0),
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
                S.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "ss-link mm-pcol__link",
                  "data-test": "mm-pcol-open-project",
                  onClick: Q[1] || (Q[1] = (K) => e.unref(Me)({ kind: "project", id: S.value.id }))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(N.$t("打开项目")),
                    1
                    /* TEXT */
                  ),
                  Q[7] || (Q[7] = e.createElementVNode(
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
              S.value ? (e.openBlock(), e.createElementBlock("p", On, [
                Q[10] || (Q[10] = e.createElementVNode(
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
                  title: S.value.name
                }, e.toDisplayString(S.value.name), 9, Un),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(N.$t("负责人 {p0}", { p0: S.value.isOwner ? N.$t("{p0}（我）", { p0: S.value.ownerName }) : S.value.ownerName })),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", {
                ref_key: "col2",
                ref: T,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": N.$t("会议"),
                onKeydown: Q[2] || (Q[2] = (K) => O(K, 1))
              }, [
                D.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  Rn,
                  e.toDisplayString(N.$t("这个项目还没有和你有关的会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(D.value, (K) => (e.openBlock(), e.createElementBlock("div", {
                    key: K.key,
                    class: e.normalizeClass(["mm-item", [K.kind, { on: K.key === g.value, late: K.late }]]),
                    role: "option",
                    "aria-selected": K.key === g.value,
                    tabindex: K.key === g.value ? 0 : -1,
                    "data-key": K.key,
                    "data-test": K.kind === "other" ? `mm-pcol-o-${h.value}` : `mm-pcol-m-${K.id}`,
                    title: K.kind === "meeting" ? N.$t("双击打开会议") : void 0,
                    onClick: (me) => f(K.key),
                    onDblclick: (me) => K.kind === "meeting" && e.unref(Me)({ kind: "meeting", id: K.id })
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
                    e.createElementVNode("span", Hn, [
                      e.createElementVNode("strong", {
                        title: K.title
                      }, e.toDisplayString(K.title), 9, Kn),
                      e.createElementVNode("small", {
                        title: K.note
                      }, e.toDisplayString(K.note), 9, Wn),
                      e.createElementVNode("span", Gn, [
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
                          e.createElementVNode("span", Yn, [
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
                        ], 8, xn)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    Q[11] || (Q[11] = e.createElementVNode(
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
                Q[12] || (Q[12] = e.createElementVNode(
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
                  e.toDisplayString(N.$t("进展")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", {
                  class: "mm-pcol__sub",
                  title: L.value
                }, e.toDisplayString(L.value), 9, Xn)
              ]),
              e.createElementVNode(
                "div",
                {
                  ref_key: "col3",
                  ref: z,
                  class: "mm-pcol__body prog",
                  onKeydown: ce
                },
                [
                  p.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("div", Zn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(i(p.value), (K) => (e.openBlock(), e.createElementBlock(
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
                        Q[14] || (Q[14] = e.createElementVNode(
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
                          onClick: Q[3] || (Q[3] = (K) => e.unref(Me)({ kind: "meeting", id: p.value.id }))
                        }, [
                          e.createTextVNode(
                            e.toDisplayString(N.$t("打开会议")),
                            1
                            /* TEXT */
                          ),
                          Q[13] || (Q[13] = e.createElementVNode(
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
                        "aria-label": N.$t("进度阶段"),
                        "data-test": "mm-prog-steps"
                      }, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(b(p.value), (K, me) => (e.openBlock(), e.createElementBlock("li", {
                            key: K.label,
                            class: e.normalizeClass(K.state),
                            "aria-current": K.state === "cur" ? "step" : void 0
                          }, [
                            e.createElementVNode("span", la, [
                              K.state === "done" ? (e.openBlock(), e.createElementBlock("i", na)) : (e.openBlock(), e.createElementBlock(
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
                              e.toDisplayString(K.label),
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
                      e.createElementVNode("dl", oa, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(te(p.value), (K) => (e.openBlock(), e.createElementBlock(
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
                                  K.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", sa, [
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
                  )) : u.value && S.value ? (e.openBlock(), e.createElementBlock("p", ra, [
                    Q[15] || (Q[15] = e.createElementVNode(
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
                      e.toDisplayString(N.$t("这些任务由你接收或由你派发，但所属会议你不在参会人里，所以只列任务本身")),
                      1
                      /* TEXT */
                    )
                  ])) : S.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode(
                        "p",
                        {
                          class: e.normalizeClass(["mm-prog__note", S.value.overdue ? "bad" : ""]),
                          "data-test": "mm-prog-note"
                        },
                        [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(S.value.overdue ? n.bad : "ri-information-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(S.value.note),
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
                          e.renderList(ne(S.value), (K) => (e.openBlock(), e.createElementBlock(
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
                                  K.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", ca, [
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
                  p.value || u.value ? (e.openBlock(), e.createElementBlock("section", da, [
                    e.createElementVNode("h5", null, [
                      e.createTextVNode(
                        e.toDisplayString(p.value ? N.$t("派发的任务") : N.$t("任务")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(v.value.length),
                        1
                        /* TEXT */
                      )
                    ]),
                    v.value.length ? (e.openBlock(), e.createElementBlock("ul", ua, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(v.value, (K) => (e.openBlock(), e.createElementBlock("li", {
                          key: K.id,
                          class: e.normalizeClass(["mm-ptask", [M(K), { open: V.value.has(K.id) }]]),
                          "data-test": `mm-prog-t-${K.id}`
                        }, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-ptask__row",
                            "aria-expanded": V.value.has(K.id),
                            "data-test": `mm-prog-ttoggle-${K.id}`,
                            onClick: (me) => $(K.id)
                          }, [
                            e.createElementVNode("span", ka, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(W(K))
                                },
                                null,
                                2
                                /* CLASS */
                              )
                            ]),
                            e.createElementVNode("span", ga, [
                              e.createElementVNode("strong", {
                                title: K.title
                              }, e.toDisplayString(K.title), 9, fa),
                              e.createElementVNode("small", {
                                title: K.note
                              }, e.toDisplayString(K.note), 9, ya),
                              e.createElementVNode("span", $a, [
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(oe(K), (me) => (e.openBlock(), e.createElementBlock(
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
                                  title: N.$t("进度 {n}%", { n: o(K.percent) })
                                }, [
                                  e.createElementVNode("span", Na, [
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
                                ], 8, Ea)) : e.createCommentVNode("v-if", !0)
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
                          ], 8, va),
                          V.value.has(K.id) ? (e.openBlock(), e.createElementBlock("div", {
                            key: 0,
                            class: "mm-ptask__det",
                            "data-test": `mm-prog-tdet-${K.id}`
                          }, [
                            e.createElementVNode("ol", {
                              class: "mm-steps sm",
                              "aria-label": N.$t("进度阶段"),
                              "data-test": `mm-prog-tsteps-${K.id}`
                            }, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(P(K), (me, J) => (e.openBlock(), e.createElementBlock("li", {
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
                                e.renderList(se(K), (me) => (e.openBlock(), e.createElementBlock(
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
                                "data-test": `mm-prog-topen-${K.id}`,
                                onClick: (me) => e.unref(Me)({ kind: "task", id: K.id })
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(N.$t("打开任务")),
                                  1
                                  /* TEXT */
                                ),
                                Q[16] || (Q[16] = e.createElementVNode(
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
                      e.toDisplayString(H.value),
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
          Q[4] || (Q[4] = e.createElementVNode(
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
            e.toDisplayString(N.$t("还没有参与的项目")),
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
  for (const [r, m] of s)
    n[r] = m;
  return n;
}, Ma = /* @__PURE__ */ ge(Ia, [["__scopeId", "data-v-685f0188"]]), za = ["data-test"], Aa = { class: "mm-select" }, La = ["value", "data-test"], ja = { value: "" }, Fa = ["value"], Oa = { class: "mm-select" }, Ua = ["value", "disabled", "data-test"], Pa = { value: "" }, Ra = ["value"], qa = ["data-test"], Ha = /* @__PURE__ */ e.defineComponent({
  __name: "ScopeSelect",
  props: {
    items: {},
    modelValue: {},
    testId: {}
  },
  emits: ["update:modelValue"],
  setup(l, { emit: s }) {
    const n = l, r = s, m = e.computed(() => rl(n.items, n.modelValue.projectId));
    function o(a) {
      const d = !!n.modelValue.meetingId && rl(n.items, a).meetings.some((i) => i.id === n.modelValue.meetingId);
      r("update:modelValue", { projectId: a, meetingId: d ? n.modelValue.meetingId : "" });
    }
    function c(a) {
      r("update:modelValue", { ...n.modelValue, meetingId: a });
    }
    return e.watch(m, (a) => {
      const { projectId: d, meetingId: i } = n.modelValue, h = !!d && !a.projects.some((k) => k.id === d), g = !!i && !a.meetings.some((k) => k.id === i);
      (h || g) && r("update:modelValue", { projectId: h ? "" : d, meetingId: h || g ? "" : i });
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
            ja,
            e.toDisplayString(a.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(m.value.projects, (i) => (e.openBlock(), e.createElementBlock("option", {
              key: i.id,
              value: i.id
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: i.label, p1: i.count })), 9, Fa))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, La),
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
          disabled: !m.value.meetings.length,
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
            e.renderList(m.value.meetings, (i) => (e.openBlock(), e.createElementBlock("option", {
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
}, $o = {
  key: 2,
  class: "mm-empty",
  "data-test": "mm-follow-empty"
}, Eo = {
  key: 3,
  class: "mm-cats"
}, No = ["data-test"], Vo = { class: "mm-cat__head" }, ho = { class: "mm-cat__n" }, bo = ["data-test", "onClick"], _o = { class: "mm-todo__main" }, Bo = ["title"], wo = ["title"], So = ["data-test"], Do = { class: "mm-todo__side" }, Co = ["disabled", "title", "data-test", "onClick"], To = ["data-test", "onClick"], Io = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, Mo = { class: "mm-card__head" }, zo = { class: "mm-card__n" }, Ao = { class: "mm-card__sub" }, Lo = ["aria-label"], ut = 3, jo = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const r = n, m = e.ref(null), o = e.ref(""), c = e.reactive({}), a = e.ref({ projectId: "", meetingId: "" }), d = e.ref({ projectId: "", meetingId: "" }), i = e.computed(() => m.value?.todos ?? []), h = e.computed(() => m.value?.followups ?? []), g = e.computed(() => m.value?.projectTree ?? []), k = e.computed(() => il(i.value, a.value)), S = e.computed(() => il(h.value, d.value)), D = e.computed(() => un(k.value)), p = e.computed(() => vn(S.value));
    function u(W, oe) {
      return c[W] ? oe : oe.slice(0, ut);
    }
    function v(W) {
      c[W] = !c[W];
    }
    async function H() {
      try {
        m.value = await ae("home.get"), o.value = "";
      } catch (W) {
        o.value = de.errorMessage(W);
      }
    }
    const L = e.ref(Date.now());
    let C = null;
    const w = e.reactive({}), T = e.ref(""), z = e.ref("");
    let B = null;
    const f = (W) => W.targets.map((oe) => oe.name).join(t.t("、"));
    function V(W) {
      return !!W.nextNudgeAt && W.nextNudgeAt > L.value;
    }
    function $(W) {
      return V(W) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((W.nextNudgeAt - L.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: f(W) });
    }
    async function M(W) {
      if (!(V(W) || w[W.id])) {
        w[W.id] = !0, T.value = "";
        try {
          await ae("followup.nudge", { id: W.id }), z.value = t.t("已催办 {p0}：{p1}", { p0: f(W), p1: W.title }), B && clearTimeout(B), B = setTimeout(() => {
            z.value = "";
          }, 5e3), L.value = Date.now(), await H();
        } catch (oe) {
          z.value = "", T.value = de.errorMessage(oe);
        } finally {
          w[W.id] = !1;
        }
      }
    }
    return e.watch(() => kn(m.value), (W) => {
      W && r("role", W);
    }, { immediate: !0 }), e.onMounted(() => {
      H(), C = setInterval(() => {
        L.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      C && clearInterval(C), B && clearTimeout(B);
    }), s({ refresh: H }), (W, oe) => (e.openBlock(), e.createElementBlock("div", Ka, [
      o.value ? (e.openBlock(), e.createElementBlock("p", Wa, [
        oe[3] || (oe[3] = e.createElementVNode(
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
            onClick: H
          },
          e.toDisplayString(W.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !m.value && !o.value ? (e.openBlock(), e.createElementBlock("p", Ga, [
        oe[4] || (oe[4] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(W.$t("正在加载首页…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      m.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 1. 待处理：轮到我做的事，按类型拆开；可按具体项目 / 会议筛选 "),
          e.createElementVNode("section", xa, [
            e.createElementVNode("header", Ya, [
              oe[5] || (oe[5] = e.createElementVNode(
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
                e.toDisplayString(W.$t("待处理")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Ja,
                e.toDisplayString(k.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Qa,
                e.toDisplayString(W.$t("轮到我做的事")),
                1
                /* TEXT */
              ),
              oe[6] || (oe[6] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(ul, {
                modelValue: a.value,
                "onUpdate:modelValue": oe[0] || (oe[0] = (ee) => a.value = ee),
                items: i.value,
                "test-id": "mm-todo-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            D.value.length ? (e.openBlock(), e.createElementBlock("div", Za, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(D.value, (ee) => (e.openBlock(), e.createElementBlock("section", {
                  key: ee.key,
                  class: e.normalizeClass(["mm-cat", { urgent: ee.urgent }]),
                  "data-test": `mm-todo-cat-${ee.key}`
                }, [
                  e.createElementVNode("header", to, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(ee.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      lo,
                      e.toDisplayString(ee.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u(`t:${ee.key}`, ee.items), (A) => (e.openBlock(), e.createElementBlock("article", {
                      key: A.id,
                      class: e.normalizeClass(["mm-todo", { urgent: A.urgency === "urgent" }]),
                      "data-test": `mm-todo-${A.id}`,
                      onClick: (b) => e.unref(Me)(A.link)
                    }, [
                      e.createElementVNode("div", ao, [
                        e.createElementVNode("span", oo, [
                          e.createElementVNode("span", {
                            class: "mm-todo__type",
                            "data-test": `mm-todo-module-${A.id}`
                          }, e.toDisplayString(e.unref(dl)[A.group] || e.unref(dl).task), 9, so),
                          e.createElementVNode("strong", {
                            title: A.title
                          }, e.toDisplayString(A.title), 9, ro)
                        ]),
                        A.subtitle ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          title: A.subtitle
                        }, e.toDisplayString(A.subtitle), 9, io)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", co, [
                        A.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", A.urgency])
                          },
                          e.toDisplayString(A.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", A.urgency === "urgent" ? "primary" : "soft"]),
                          onClick: e.withModifiers((b) => e.unref(Me)(A.link), ["stop"])
                        }, e.toDisplayString(e.unref(Xl)[A.type]), 11, mo)
                      ])
                    ], 10, no))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  ee.items.length > ut ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${ee.key}`,
                    onClick: (A) => v(`t:${ee.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`t:${ee.key}`] ? W.$t("收起") : W.$t("展开其余 {n} 项", { n: ee.items.length - ut })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[`t:${ee.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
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
              oe[7] || (oe[7] = e.createElementVNode(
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
                e.toDisplayString(i.value.length ? W.$t("这个项目 / 会议下没有待处理的事") : W.$t("暂无待办")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 2. 待跟进：我派发出去、等别人处理的事（主持人 → 发言人 / 任务负责人；任务负责人 → 部门负责人），可以催办 "),
          e.createElementVNode("section", po, [
            e.createElementVNode("header", vo, [
              oe[8] || (oe[8] = e.createElementVNode(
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
                e.toDisplayString(W.$t("待跟进")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                ko,
                e.toDisplayString(S.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                go,
                e.toDisplayString(W.$t("我派发出去、等别人处理的事")),
                1
                /* TEXT */
              ),
              oe[9] || (oe[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(ul, {
                modelValue: d.value,
                "onUpdate:modelValue": oe[1] || (oe[1] = (ee) => d.value = ee),
                items: h.value,
                "test-id": "mm-follow-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            T.value ? (e.openBlock(), e.createElementBlock("p", fo, [
              oe[10] || (oe[10] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(T.value),
                1
                /* TEXT */
              )
            ])) : z.value ? (e.openBlock(), e.createElementBlock("p", yo, [
              oe[11] || (oe[11] = e.createElementVNode(
                "i",
                { class: "ri-check-line" },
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
            ])) : e.createCommentVNode("v-if", !0),
            p.value.length ? (e.openBlock(), e.createElementBlock("div", Eo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(p.value, (ee) => (e.openBlock(), e.createElementBlock("section", {
                  key: ee.key,
                  class: e.normalizeClass(["mm-cat", { urgent: ee.urgent }]),
                  "data-test": `mm-follow-cat-${ee.key}`
                }, [
                  e.createElementVNode("header", Vo, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(ee.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      ho,
                      e.toDisplayString(ee.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u(`f:${ee.key}`, ee.items), (A) => (e.openBlock(), e.createElementBlock("article", {
                      key: A.id,
                      class: e.normalizeClass(["mm-todo", { urgent: A.urgency === "urgent" }]),
                      "data-test": `mm-follow-${A.id}`,
                      onClick: (b) => e.unref(Me)(A.link)
                    }, [
                      e.createElementVNode("div", _o, [
                        e.createElementVNode("strong", {
                          title: A.title
                        }, e.toDisplayString(A.title), 9, Bo),
                        e.createElementVNode("small", {
                          title: A.subtitle
                        }, e.toDisplayString(A.subtitle), 9, wo),
                        A.nudge ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          class: "mm-nudged",
                          "data-test": `mm-follow-nudged-${A.id}`
                        }, [
                          oe[13] || (oe[13] = e.createElementVNode(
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
                            e.toDisplayString(W.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: A.nudge.count, p0: e.unref(Bl)(A.nudge.at), p1: A.nudge.byName })),
                            1
                            /* TEXT */
                          )
                        ], 8, So)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Do, [
                        A.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", A.urgency])
                          },
                          e.toDisplayString(A.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", V(A) ? "" : A.urgency === "urgent" ? "primary" : "soft"]),
                          disabled: V(A) || !!w[A.id],
                          title: $(A),
                          "data-test": `mm-follow-nudge-${A.id}`,
                          onClick: e.withModifiers((b) => M(A), ["stop"])
                        }, e.toDisplayString(V(A) ? W.$t("已催办") : W.$t("催办")), 11, Co)
                      ])
                    ], 10, bo))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  ee.items.length > ut ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-follow-cat-more-${ee.key}`,
                    onClick: (A) => v(`f:${ee.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`f:${ee.key}`] ? W.$t("收起") : W.$t("展开其余 {n} 项", { n: ee.items.length - ut })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(c[`f:${ee.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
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
            ])) : (e.openBlock(), e.createElementBlock("p", $o, [
              oe[12] || (oe[12] = e.createElementVNode(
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
                e.toDisplayString(h.value.length ? W.$t("这个项目 / 会议下没有要跟进的事") : W.$t("没有要跟进的事：你派发出去的都已处理，或还不到该催的时候")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 3. 我的项目：项目 / 会议 / 进展 三栏联动 "),
          e.createElementVNode("section", Io, [
            e.createElementVNode("header", Mo, [
              oe[19] || (oe[19] = e.createElementVNode(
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
                e.toDisplayString(W.$t("我的项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                zo,
                e.toDisplayString(g.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Ao,
                e.toDisplayString(W.$t("选项目看它的会议，选会议看进展：走到哪一步、在等谁、任务完成得怎样")),
                1
                /* TEXT */
              ),
              oe[20] || (oe[20] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ul", {
                class: "mm-legend",
                "aria-label": W.$t("颜色说明"),
                "data-test": "mm-tree-legend"
              }, [
                e.createElementVNode("li", null, [
                  oe[14] || (oe[14] = e.createElementVNode(
                    "i",
                    { class: "ok" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(W.$t("已完成")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  oe[15] || (oe[15] = e.createElementVNode(
                    "i",
                    { class: "brand" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(W.$t("进行中")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  oe[16] || (oe[16] = e.createElementVNode(
                    "i",
                    { class: "warn" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(W.$t("等人处理")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  oe[17] || (oe[17] = e.createElementVNode(
                    "i",
                    { class: "bad" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(W.$t("逾期 / 失败")),
                    1
                    /* TEXT */
                  )
                ])
              ], 8, Lo),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                onClick: oe[2] || (oe[2] = (ee) => e.unref(pt)("projects"))
              }, [
                e.createTextVNode(
                  e.toDisplayString(W.$t("全部项目")),
                  1
                  /* TEXT */
                ),
                oe[18] || (oe[18] = e.createElementVNode(
                  "i",
                  { class: "ri-arrow-right-s-line" },
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createVNode(Ma, { tree: g.value }, null, 8, ["tree"])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Fo = /* @__PURE__ */ ge(jo, [["__scopeId", "data-v-df21f1ec"]]);
function Dt(l) {
  for (let s = l.parentElement; s; s = s.parentElement) {
    const n = getComputedStyle(s).overflowY;
    if (n === "auto" || n === "scroll") return s;
  }
  return null;
}
function Dl(l, s = {}) {
  const n = s.minHeight ?? 480, r = s.bottomGap ?? 20, m = e.ref(0), o = e.ref(0);
  function c() {
    const h = l.value;
    if (!h) return;
    const g = Dt(h), k = h.getBoundingClientRect(), S = g ? k.top - g.getBoundingClientRect().top + g.scrollTop : k.top + window.scrollY, D = g ? g.clientHeight : window.innerHeight, p = g && parseFloat(getComputedStyle(g).paddingBottom) || 0, u = window.devicePixelRatio || 1, v = k.top * u, H = (Math.ceil(v - 1e-3) - v) / u;
    o.value = H > 0.01 ? Math.round(H * 1e3) / 1e3 : 0, m.value = Math.max(n, Math.floor(D - S - o.value - p - r));
  }
  let a = null;
  function d() {
    a?.disconnect(), a = null;
    const h = l.value;
    if (!h || (c(), typeof ResizeObserver > "u")) return;
    const g = Dt(h);
    a = new ResizeObserver(() => c()), g && a.observe(g), h.parentElement && a.observe(h.parentElement);
  }
  e.onMounted(() => {
    d(), window.addEventListener("resize", c);
  }), e.watch(l, () => {
    e.nextTick(d);
  }), e.onBeforeUnmount(() => {
    a?.disconnect(), a = null, window.removeEventListener("resize", c);
  });
  const i = e.computed(() => m.value ? { "--mm-pane-h": `${m.value}px`, paddingTop: o.value ? `${o.value}px` : void 0 } : void 0);
  return { paneH: m, paneNudge: o, paneStyle: i, fit: c };
}
const je = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!je) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
je.default;
function Ge(l, s = {}) {
  return je.useDialog().confirm({
    message: l,
    ...s.title ? { title: s.title } : {},
    ...s.okText ? { confirmLabel: s.okText } : {},
    ...s.cancelText ? { cancelLabel: s.cancelText } : {},
    ...s.danger ? { danger: !0 } : {}
  });
}
function Yt(l, s, n) {
  if (!s || s === n || l.status !== "pending_confirm" && l.status !== "pending_review") return null;
  const r = l.confirmations.find((m) => m.personId === s);
  return r ? r.status === "confirmed" ? "confirmed" : null : l.status === "pending_review" ? "new" : null;
}
async function Jt(l, s, n, r) {
  const m = s === "new" ? t.t("其他发言人都已确认，{name} 不在确认名单里。这次把发言改到他名下，要请他确认吗？", { name: l }) : n === "text" ? t.t("{name} 已经确认过自己的发言。这次改了他的发言内容，要请他重新确认吗？", { name: l }) : t.t("{name} 已经确认过自己的发言。这次把发言改到他名下，要请他重新确认吗？", { name: l }), o = await je.useDialog().choice({
    title: t.t("要不要重新确认"),
    message: m,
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
  return je.useDialog().choice({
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
    const n = l, r = s, m = Be.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.computed(() => n.detail.meeting), d = e.computed(() => n.detail.names[a.value.hostId]?.name || ""), i = e.computed(() => {
      const T = a.value.process;
      return n.live ? { stage: n.live.stage, progress: n.live.progress, text: n.live.text } : { stage: T?.stage || "extract", progress: T?.progress || 0, text: T?.log?.length ? T.log[T.log.length - 1].text : "" };
    }), h = e.computed(() => Math.max(0, Math.min(100, Math.round(i.value.progress || 0)))), g = e.computed(() => {
      const T = a.value.files || [];
      if (T.length && T.every((B) => B.kind === "transcript")) return ["parse", "organize"];
      const z = T.some((B) => B.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return z.includes(i.value.stage) ? z : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), k = e.computed(() => Math.max(0, g.value.indexOf(i.value.stage))), S = e.computed(() => a.value.process?.startedAt || 0), D = e.computed(() => Math.max(Vn(a.value.process, n.live?.at) || 0, n.waitFrom || 0)), p = e.computed(() => !!D.value && n.now - D.value > hn), u = e.computed(() => Math.floor((n.now - D.value) / 6e4)), v = e.computed(() => !!a.value.process?.queued), H = e.computed(() => !!n.detail.my.isHost && !!n.detail.can?.cancel);
    async function L() {
      if (!o.value && await Ge(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        o.value = !0, c.value = "";
        try {
          await ae("meeting.process.cancel", { id: a.value.id }), m.success(t.t("已取消处理")), r("changed");
        } catch (T) {
          c.value = de.errorMessage(T);
        } finally {
          o.value = !1;
        }
      }
    }
    async function C() {
      if (!o.value) {
        o.value = !0, c.value = "";
        try {
          await ae("meeting.pickFiles", { id: a.value.id }) && m.success(t.t("文件已上传，开始处理")), r("changed");
        } catch (T) {
          c.value = de.errorMessage(T);
        } finally {
          o.value = !1;
        }
      }
    }
    async function w() {
      if (!o.value) {
        o.value = !0, c.value = "";
        try {
          await ae("meeting.retry", { id: a.value.id }), r("changed");
        } catch (T) {
          c.value = de.errorMessage(T);
        } finally {
          o.value = !1;
        }
      }
    }
    return (T, z) => (e.openBlock(), e.createElementBlock("section", Uo, [
      e.createCommentVNode(" 待上传 "),
      a.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", Po, [
            z[3] || (z[3] = e.createElementVNode(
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
              e.toDisplayString(T.$t("上传会议录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(T.$t("优先上传录音或录屏：系统按停顿切段转写，再和本场参会人的声纹比对，自动认出谁在说话。只有文字记录时，没有发言人标注的段落要你手动分配。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: o.value,
              "data-test": "mm-pick-files",
              onClick: C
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
                e.toDisplayString(o.value ? T.$t("正在拷入文件…") : T.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, Ro),
            e.createElementVNode("ul", qo, [
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(T.$t("录音")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(T.$t("mp3、m4a、wav、aac、amr、flac、ogg、opus、wma 等")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(T.$t("录屏")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(T.$t("mp4、mov、mkv、avi、flv、wmv、webm 等，自动提取音轨")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("li", null, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(T.$t("文字记录")),
                  1
                  /* TEXT */
                ),
                e.createTextVNode(
                  e.toDisplayString(T.$t("txt、md、docx、srt、vtt、json，跳过转写，按参会昵称匹配员工")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode(
              "small",
              Ho,
              e.toDisplayString(T.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", Ko, [
            z[4] || (z[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(T.$t("等待主持人 {name} 上传会议文件", { name: d.value })),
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
          v.value ? (e.openBlock(), e.createElementBlock("div", Wo, [
            e.createElementVNode("p", Go, [
              e.createElementVNode("b", null, [
                z[5] || (z[5] = e.createElementVNode(
                  "i",
                  { class: "ri-time-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(T.$t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, l.detail.queue?.ahead || 0) })),
                  1
                  /* TEXT */
                )
              ]),
              z[7] || (z[7] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              H.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: o.value,
                "data-test": "mm-process-cancel",
                onClick: L
              }, [
                z[6] || (z[6] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(T.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, xo)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              Yo,
              e.toDisplayString(T.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", Jo, [
            e.createElementVNode("ol", Qo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(g.value, (B, f) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: B,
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
                      e.toDisplayString(e.unref(it)[B]),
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
                  style: e.normalizeStyle({ width: `${h.value}%` })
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
                e.toDisplayString(e.unref(it)[i.value.stage]) + " · " + e.toDisplayString(h.value) + "%",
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
              z[9] || (z[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              S.value ? (e.openBlock(), e.createElementBlock(
                "span",
                ts,
                e.toDisplayString(T.$t("已用时 {t}", { t: e.unref(on)(l.now - S.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              H.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: o.value,
                "data-test": "mm-process-cancel",
                onClick: L
              }, [
                z[8] || (z[8] = e.createElementVNode(
                  "i",
                  { class: "ri-close-circle-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(T.$t("取消处理")),
                  1
                  /* TEXT */
                )
              ], 8, ls)) : e.createCommentVNode("v-if", !0)
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", ns, [
              z[10] || (z[10] = e.createElementVNode(
                "i",
                { class: "ri-hourglass-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(T.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: u.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: z[0] || (z[0] = (B) => r("wait"))
                },
                e.toDisplayString(T.$t("继续等待")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: z[1] || (z[1] = (B) => r("log"))
                },
                e.toDisplayString(T.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              as,
              e.toDisplayString(T.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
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
            z[11] || (z[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            a.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              ss,
              e.toDisplayString(T.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              rs,
              e.toDisplayString(T.$t("处理失败（{stage}）：{error}", { stage: e.unref(it)[a.value.process?.stage || "extract"], error: e.unref(Te)(a.value.process?.error, T.$t("未知原因")) })),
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
              onClick: w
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
                e.toDisplayString(T.$t("重试")),
                1
                /* TEXT */
              )
            ], 8, cs)) : e.createCommentVNode("v-if", !0),
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: o.value,
              onClick: C
            }, [
              z[12] || (z[12] = e.createElementVNode(
                "i",
                { class: "ri-folder-open-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(T.$t("换文件重新上传")),
                1
                /* TEXT */
              )
            ], 8, ds)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: z[2] || (z[2] = (B) => r("log"))
            }, [
              z[13] || (z[13] = e.createElementVNode(
                "i",
                { class: "ri-file-list-3-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(T.$t("查看处理日志")),
                1
                /* TEXT */
              )
            ]),
            l.detail.my.isHost ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "span",
              ms,
              e.toDisplayString(T.$t("等待主持人 {name} 重试", { name: d.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", us, [
        z[14] || (z[14] = e.createElementVNode(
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
}), vs = /* @__PURE__ */ ge(ps, [["__scopeId", "data-v-c3cdec41"]]), ks = ["data-test"], gs = ["aria-label", "data-test", "onClick"], fs = ["data-test"], ys = { class: "mm-pss__name" }, $s = { key: 0 }, Es = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], Ns = ["aria-label", "data-test"], Vs = {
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
    const n = l, r = s, m = e.ref(null), o = e.ref(null), c = e.ref(null), a = e.ref(!1), d = e.ref(""), i = e.ref(0), h = e.ref(null), g = e.ref(!1), k = e.ref({}), S = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, D = `${S}-list`, p = e.computed(() => n.placeholder || t.t("搜索姓名、拼音或部门")), u = e.computed(() => n.people ?? h.value ?? { depts: [], people: [] }), v = (I) => u.value.depts.find((x) => x.id === I)?.name || "";
    let H = null;
    const L = e.ref(!1);
    function C() {
      H || L.value || Promise.resolve().then(() => fS).then((I) => {
        H = I.pinyin, L.value = !0;
      }).catch(() => {
      });
    }
    const w = /* @__PURE__ */ new Map();
    function T(I) {
      if (L.value, !H || !/[㐀-鿿]/.test(I)) return "";
      const x = w.get(I);
      if (x !== void 0) return x;
      let ie = "";
      try {
        const ve = H(I, { toneType: "none", type: "array" }).map((Ne) => String(Ne).toLowerCase());
        ie = `${ve.join("")} ${ve.map((Ne) => Ne[0] || "").join("")}`;
      } catch {
        ie = "";
      }
      return w.set(I, ie), ie;
    }
    function z(I, x, ie, ve, Ne = "") {
      const we = v(ie) || Ne, he = _e(x), De = n.hint?.(I) || "";
      return L.value, {
        value: I,
        label: x,
        sub: [we, ve].filter(Boolean).join(" · "),
        hint: De,
        initial: he.text,
        color: he.color,
        deptId: ie,
        search: `${x} ${we} ${ve || ""} ${T(x)}`.toLowerCase()
      };
    }
    const B = e.computed(() => {
      const I = n.only ? new Set(n.only) : null, x = new Set(n.exclude ?? []);
      return u.value.people.filter((ie) => !ie.left && (!I || I.has(ie.id)) && !x.has(ie.id)).map((ie) => z(ie.id, ie.name, ie.deptId, ie.title));
    }), f = e.computed(() => (n.extras ?? []).map((I) => {
      const x = _e(I.label);
      return { value: I.value, label: I.label, sub: I.sub || "", hint: "", initial: x.text, color: x.color, deptId: "", search: `${I.label} ${I.sub || ""} ${T(I.label)}`.toLowerCase() };
    })), V = e.computed(() => {
      const I = new Set(n.exclude ?? []);
      return (n.pinned ?? []).filter((x) => !I.has(x)).map((x) => {
        const ie = u.value.people.find((Ne) => Ne.id === x);
        if (ie) return z(ie.id, ie.name, ie.deptId, ie.title);
        const ve = n.names?.[x];
        return z(x, ve?.name || x, "", void 0, ve?.deptName || "");
      });
    });
    function $(I, x) {
      return x ? x.split(/\s+/).filter(Boolean).every((ie) => I.search.includes(ie)) : !0;
    }
    const M = e.computed(() => {
      const I = d.value.trim().toLowerCase(), x = [], ie = f.value.filter((fe) => $(fe, I));
      ie.length && x.push({ key: "__extras", label: n.extrasLabel || t.t("本场发言人"), options: ie });
      const ve = V.value.filter((fe) => $(fe, I));
      ve.length && x.push({ key: "__pinned", label: n.pinnedLabel || t.t("本场参会人"), options: ve });
      const Ne = new Set(n.pinned ?? []), we = B.value.filter((fe) => !Ne.has(fe.value) && $(fe, I)), he = /* @__PURE__ */ new Set();
      for (const fe of u.value.depts) {
        he.add(fe.id);
        const be = we.filter((ze) => ze.deptId === fe.id);
        be.length && x.push({ key: fe.id, label: fe.name, options: be });
      }
      const De = we.filter((fe) => !he.has(fe.deptId));
      return De.length && x.push({ key: "__other", label: t.t("其他"), options: De }), x;
    }), W = e.computed(() => M.value.flatMap((I) => I.options)), oe = e.computed(() => n.multiple ? n.values.filter(Boolean) : n.modelValue ? [n.modelValue] : []), ee = (I) => oe.value.includes(I), A = e.computed(() => n.multiple ? null : P(n.modelValue)), b = e.computed(() => oe.value.map(P).filter((I) => !!I));
    function P(I) {
      return I ? f.value.find((x) => x.value === I) ?? V.value.find((x) => x.value === I) ?? B.value.find((x) => x.value === I) ?? (() => {
        const x = u.value.people.find((ve) => ve.id === I), ie = n.names?.[I];
        return x || ie ? z(I, x?.name || ie.name, x?.deptId || "", x?.title, ie?.deptName || "") : null;
      })() : null;
    }
    const te = (I) => `${S}-${I.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function ne() {
      const I = m.value;
      if (!I) return;
      const x = I.getBoundingClientRect(), ie = window.innerHeight || 800, ve = ie - x.bottom - 12, Ne = x.top - 12, we = ve < 220 && Ne > ve, he = Math.max(160, Math.min(340, we ? Ne : ve));
      k.value = {
        position: "fixed",
        left: `${Math.round(x.left)}px`,
        width: `${Math.round(Math.max(x.width, 260))}px`,
        maxHeight: `${Math.round(he)}px`,
        ...we ? { bottom: `${Math.round(ie - x.top + 4)}px` } : { top: `${Math.round(x.bottom + 4)}px` }
      };
    }
    function se() {
      a.value && ne();
    }
    function le() {
      if (n.disabled || a.value) return;
      C(), !n.people && !h.value && !g.value && (g.value = !0, et().then((x) => {
        h.value = x;
      }).catch(() => {
      }).finally(() => {
        g.value = !1;
      })), d.value = "", a.value = !0;
      const I = W.value.findIndex((x) => ee(x.value));
      i.value = I >= 0 ? I : 0, ne(), window.addEventListener("scroll", se, !0), window.addEventListener("resize", se), e.nextTick(J);
    }
    function O() {
      a.value && (a.value = !1, d.value = "", window.removeEventListener("scroll", se, !0), window.removeEventListener("resize", se));
    }
    function ce(I) {
      if (!n.disabled) {
        if (I.target !== o.value && I.preventDefault(), a.value && I.target !== o.value) {
          O();
          return;
        }
        o.value?.focus(), le();
      }
    }
    function N() {
      O();
    }
    function Q(I) {
      if (!I) return;
      const x = oe.value;
      x.includes(I) ? r("update:values", x.filter((ie) => ie !== I)) : (!n.max || x.length < n.max) && r("update:values", [...x, I]), d.value = "";
    }
    function K() {
      if (n.multiple) {
        r("update:values", []);
        return;
      }
      me("");
    }
    function me(I) {
      if (n.multiple) {
        Q(I);
        return;
      }
      I !== n.modelValue && (r("update:modelValue", I), r("change", I)), O(), o.value?.blur();
    }
    function J() {
      const I = W.value[i.value];
      if (!I || !c.value) return;
      c.value.querySelector(`#${CSS.escape(te(I))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function j(I) {
      if (n.multiple && I.key === "Backspace" && !d.value && oe.value.length) {
        Q(oe.value[oe.value.length - 1]);
        return;
      }
      if (!a.value && (I.key === "ArrowDown" || I.key === "Enter")) {
        I.preventDefault(), le();
        return;
      }
      if (!a.value) return;
      const x = W.value.length;
      if (I.key === "ArrowDown")
        I.preventDefault(), x && (i.value = (i.value + 1) % x), e.nextTick(J);
      else if (I.key === "ArrowUp")
        I.preventDefault(), x && (i.value = (i.value - 1 + x) % x), e.nextTick(J);
      else if (I.key === "Enter") {
        I.preventDefault();
        const ie = W.value[i.value];
        ie && me(ie.value);
      } else I.key === "Escape" ? (I.preventDefault(), I.stopPropagation(), O()) : I.key === "Tab" && O();
    }
    return e.watch(() => W.value.length, (I) => {
      i.value >= I && (i.value = Math.max(0, I - 1));
    }), e.watch(() => n.disabled, (I) => {
      I && O();
    }), e.onMounted(() => {
      !n.people && oe.value.length && (g.value = !0, et().then((I) => {
        h.value = I;
      }).catch(() => {
      }).finally(() => {
        g.value = !1;
      }));
    }), e.onBeforeUnmount(O), (I, x) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: m,
        class: e.normalizeClass(["mm-pss", { open: a.value, disabled: l.disabled, multi: l.multiple }]),
        onMousedown: ce
      },
      [
        x[7] || (x[7] = e.createElementVNode(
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
          e.renderList(b.value, (ie) => (e.openBlock(), e.createElementBlock("span", {
            key: ie.value,
            class: "mm-pss__chip",
            "data-test": l.dataTest ? `${l.dataTest}-chip-${ie.value}` : void 0
          }, [
            e.createElementVNode(
              "span",
              {
                class: "mm-pss__av",
                style: e.normalizeStyle({ background: ie.color })
              },
              e.toDisplayString(ie.initial),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(ie.label) + " ",
              1
              /* TEXT */
            ),
            l.disabled ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mm-pss__chip-x",
              "aria-label": I.$t("移除 {name}", { name: ie.label }),
              "data-test": l.dataTest ? `${l.dataTest}-chip-x-${ie.value}` : void 0,
              onMousedown: x[0] || (x[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (ve) => Q(ie.value)
            }, [...x[5] || (x[5] = [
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
        !l.multiple && !a.value && A.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": l.dataTest ? `${l.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: A.value.color })
            },
            e.toDisplayString(A.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            ys,
            e.toDisplayString(A.value.label),
            1
            /* TEXT */
          ),
          A.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            $s,
            e.toDisplayString(A.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, fs)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: o,
          "onUpdate:modelValue": x[1] || (x[1] = (ie) => d.value = ie),
          class: e.normalizeClass(["mm-pss__input", { ghost: !l.multiple && !a.value && !!A.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": l.ariaLabel || p.value,
          "aria-expanded": a.value,
          "aria-autocomplete": "list",
          "aria-controls": D,
          "aria-activedescendant": a.value && W.value[i.value] ? te(W.value[i.value]) : void 0,
          placeholder: l.multiple ? oe.value.length ? "" : p.value : !a.value && A.value ? "" : p.value,
          disabled: l.disabled,
          "data-test": l.dataTest,
          onFocus: le,
          onInput: x[2] || (x[2] = (ie) => i.value = 0),
          onKeydown: j,
          onBlur: N
        }, null, 42, Es), [
          [e.vModelText, d.value]
        ]),
        l.clearable && oe.value.length && !l.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": I.$t("清除"),
          "data-test": l.dataTest ? `${l.dataTest}-clear` : void 0,
          onMousedown: x[3] || (x[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: K
        }, [...x[6] || (x[6] = [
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
            id: D,
            ref_key: "popEl",
            ref: c,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": l.multiple || void 0,
            style: e.normalizeStyle(k.value),
            "data-test": l.dataTest ? `${l.dataTest}-list` : void 0,
            onMousedown: x[4] || (x[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(M.value, (ie) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: ie.key
                },
                [
                  e.createElementVNode(
                    "div",
                    bs,
                    e.toDisplayString(ie.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(ie.options, (ve) => (e.openBlock(), e.createElementBlock("div", {
                      id: te(ve),
                      key: ve.value,
                      role: "option",
                      "aria-selected": ee(ve.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: W.value[i.value]?.value === ve.value, sel: ee(ve.value) }]),
                      "data-test": l.dataTest ? `${l.dataTest}-opt-${ve.value}` : void 0,
                      onMouseenter: (Ne) => i.value = W.value.indexOf(ve),
                      onClick: (Ne) => me(ve.value)
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-pss__av",
                          style: e.normalizeStyle({ background: ve.color })
                        },
                        e.toDisplayString(ve.initial),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode(
                        "span",
                        Bs,
                        e.toDisplayString(ve.label),
                        1
                        /* TEXT */
                      ),
                      ve.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        ws,
                        e.toDisplayString(ve.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      ve.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        Ss,
                        e.toDisplayString(ve.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      ee(ve.value) ? (e.openBlock(), e.createElementBlock("i", Ds)) : e.createCommentVNode("v-if", !0)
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
            W.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "div",
              Cs,
              e.toDisplayString(g.value ? I.$t("正在加载人员…") : d.value.trim() ? I.$t("没有找到「{q}」", { q: d.value.trim() }) : I.$t("没有可选的人员")),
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
}), yt = /* @__PURE__ */ ge(Ts, [["__scopeId", "data-v-93b193b5"]]), Is = { class: "mm-sa__head" }, Ms = { key: 0 }, zs = { class: "ss-muted" }, As = ["aria-expanded"], Ls = {
  key: 0,
  class: "ss-note"
}, js = ["data-test"], Fs = { class: "mm-sa__who" }, Os = { class: "mm-sa__label" }, Us = ["data-test"], Ps = { class: "mm-sa__sample" }, Rs = ["data-test"], qs = ["src"], Hs = { class: "mm-sa__ops" }, Ks = ["disabled", "data-test", "onClick"], Ws = ["disabled", "title", "data-test", "onClick"], Gs = ["data-test"], xs = ["data-test"], Ys = {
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
    const n = l, r = s, m = e.ref(null), o = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], c = e.reactive({}), a = e.reactive({}), d = e.reactive({}), i = e.reactive({}), h = e.reactive({}), g = e.reactive({}), k = e.ref(""), S = e.ref(""), D = e.ref(null), p = Be.useNotificationStore(), u = e.ref(""), v = e.ref("");
    let H = !1;
    const L = e.computed(() => n.detail.meeting), C = e.computed(() => L.value.status !== "pending_assign"), w = e.ref(!C.value || !!n.inDialog), T = e.computed(() => n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(L.value.status)), z = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        z.value = await et();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      H = !0, P();
    }), e.watch(() => L.value.id, () => {
      P();
      for (const O of [c, a, d, g, i, h]) Object.keys(O).forEach((ce) => {
        delete O[ce];
      });
      u.value = "", v.value = "";
    });
    function B(O) {
      return L.value.segments.filter((ce) => ce.speakerLabel === O).map((ce) => ce.id).join(",");
    }
    e.watch(() => L.value.speakers.map((O) => `${O.label}:${B(O.label)}`).join("|"), () => {
      for (const O of Object.keys(c)) a[O] !== B(O) && (delete c[O], delete a[O]);
    });
    const f = e.computed(() => L.value.files.some((O) => (O.kind === "audio" || O.kind === "video") && !!O.path)), V = e.computed(() => n.detail.names[L.value.hostId]?.name || ""), $ = (O) => n.detail.names[O]?.name || O;
    function M(O) {
      return !!O.personId || O.kind === "external" || O.kind === "ignored";
    }
    function W(O) {
      return i[O] || "person";
    }
    const oe = e.computed(() => {
      const O = L.value.speakers.map((ce) => {
        const N = L.value.segments.filter((me) => me.speakerLabel === ce.label).sort((me, J) => me.start - J.start), Q = N.filter((me) => me.text.trim()).slice(0, 2).map((me) => me.text.length > 60 ? `${me.text.slice(0, 60)}…` : me.text), K = N.reduce((me, J) => me + Math.max(0, J.end - J.start), 0);
        return { ...ce, count: N.length, seconds: K, samples: Q };
      });
      return [...O.filter((ce) => !M(ce)), ...O.filter((ce) => M(ce))];
    }), ee = e.computed(() => oe.value.filter((O) => !M(O)));
    function A(O, ce) {
      return L.value.speakers.find((N) => N.personId === O && N.label !== ce)?.label || "";
    }
    function b(O) {
      u.value = O.label, d[O.label] = O.personId || "", i[O.label] = O.kind === "external" ? "external" : O.kind === "ignored" ? "ignored" : "person", h[O.label] = O.externalName || "";
    }
    e.watch(() => L.value.speakers.map((O) => O.label).join("|"), () => {
      for (const O of L.value.speakers) h[O.label] === void 0 && !/^S\d+$/.test(O.label) && (h[O.label] = O.externalName || O.label);
    }, { immediate: !0 });
    function P(O) {
      m.value?.querySelectorAll("audio").forEach((ce) => {
        ce !== O && ce.pause();
      });
    }
    async function te(O) {
      if (g[O]) return;
      P();
      const ce = L.value.id;
      if (c[O] && a[O] !== B(O) && (delete c[O], delete a[O]), c[O]) {
        const N = c[O];
        c[O] = "", setTimeout(() => {
          !H && L.value.id === ce && (c[O] = N);
        }, 0);
        return;
      }
      g[O] = !0, v.value = "";
      try {
        const N = await ae("meeting.speaker.clip", { id: ce, label: O });
        if (H || L.value.id !== ce) return;
        if (!N?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        P(), c[O] = N.dataUrl, a[O] = B(O);
      } catch (N) {
        !H && L.value.id === ce && (v.value = de.errorMessage(N));
      } finally {
        delete g[O];
      }
    }
    async function ne(O) {
      if (!f.value || S.value) return;
      const ce = L.value.segments.filter((N) => N.speakerLabel === O).sort((N, Q) => N.start - Q.start).map((N) => N.id);
      if (ce.length) {
        S.value = O, v.value = "";
        try {
          const N = await ae("meeting.exportClips", { id: L.value.id, segmentIds: ce, withText: !1 });
          if (!N) return;
          D.value = N, p.success(t.t("已导出：{name}", { name: N.name }));
        } catch (N) {
          v.value = de.errorMessage(N);
        } finally {
          S.value = "";
        }
      }
    }
    async function se(O, ce) {
      const N = (h[O] || "").trim();
      if (!(ce === "external" && !N)) {
        k.value = O, v.value = "";
        try {
          await ae("meeting.speaker.mark", { id: L.value.id, label: O, kind: ce, ...ce === "external" ? { name: N } : {} }), u.value = "", r("changed");
        } catch (Q) {
          v.value = de.errorMessage(Q);
        } finally {
          k.value = "";
        }
      }
    }
    async function le(O) {
      const ce = d[O];
      if (!ce) return;
      let N;
      const Q = Yt(L.value, ce, ye.value?.me?.person?.id);
      if (Q) {
        const K = n.detail.names[ce]?.name || z.value.people.find((J) => J.id === ce)?.name || ce, me = await Jt(K, Q, "speaker", L.value.status === "pending_review");
        if (me === null) return;
        N = me;
      }
      k.value = O, v.value = "";
      try {
        await ae("meeting.speaker.assign", { id: L.value.id, label: O, personId: ce, ...N === void 0 ? {} : { reconfirm: N } }), u.value = "", r("changed");
      } catch (K) {
        v.value = de.errorMessage(K);
      } finally {
        k.value = "";
      }
    }
    return (O, ce) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: m,
        class: e.normalizeClass(["mm-sa", { quiet: C.value, flat: l.inDialog }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", Is, [
          l.inDialog ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "h4",
            Ms,
            e.toDisplayString(C.value ? O.$t("更正发言人") : O.$t("指认发言人")),
            1
            /* TEXT */
          )),
          e.createElementVNode(
            "span",
            zs,
            e.toDisplayString(C.value ? O.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : ee.value.length ? O.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: ee.value.length }) : O.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          ce[3] || (ce[3] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          C.value && !l.inDialog ? (e.openBlock(), e.createElementBlock("button", {
            key: 1,
            type: "button",
            class: "ss-link",
            "aria-expanded": w.value,
            "data-test": "mm-speaker-toggle",
            onClick: ce[0] || (ce[0] = (N) => w.value = !w.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(w.value ? O.$t("收起") : O.$t("展开")),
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
          ], 8, As)) : e.createCommentVNode("v-if", !0)
        ]),
        !l.detail.my.isHost && !C.value ? (e.openBlock(), e.createElementBlock("p", Ls, [
          ce[4] || (ce[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(O.$t("等待主持人 {name} 指认发言人", { name: V.value })),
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
              e.renderList(oe.value, (N) => (e.openBlock(), e.createElementBlock("article", {
                key: N.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !M(N), ignored: N.kind === "ignored" }]),
                "data-test": `mm-speaker-${N.label}`
              }, [
                e.createElementVNode("div", Fs, [
                  e.createElementVNode(
                    "span",
                    Os,
                    e.toDisplayString(N.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(O.$t("{n} 段 · 约 {t}", { n: N.count, t: e.unref(Ue)(N.seconds) })),
                    1
                    /* TEXT */
                  ),
                  N.uncertain ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sa__unsure-chip",
                    "data-test": `mm-speaker-uncertain-${N.label}`
                  }, e.toDisplayString(O.$t("零散短句")), 9, Us)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Ps, [
                  N.uncertain && !M(N) ? (e.openBlock(), e.createElementBlock("p", {
                    key: 0,
                    class: "ss-note warn mm-sa__unsure",
                    "data-test": `mm-speaker-uncertain-hint-${N.label}`
                  }, [
                    ce[5] || (ce[5] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(O.$t("这些是声音太短、和本场谁都不像的零散短句，系统分不清是谁，可能来自不同的人。请逐段试听，在下面的纪要里逐段改发言人；都是杂音就整组标「无效」。")),
                      1
                      /* TEXT */
                    )
                  ], 8, Rs)) : e.createCommentVNode("v-if", !0),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(N.samples, (Q, K) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: K },
                      e.toDisplayString(Q),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c[N.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 1,
                    src: c[N.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: ce[1] || (ce[1] = (Q) => P(Q.target))
                  }, null, 40, qs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Hs, [
                  e.createCommentVNode(" 文字记录导入的会议没有录音，不给「试听」（B-105） "),
                  f.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!g[N.label],
                    "data-test": `mm-speaker-clip-${N.label}`,
                    onClick: (Q) => te(N.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(g[N.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(O.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ks)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !f.value || !!S.value || !N.count,
                    title: f.value ? O.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: N.count }) : O.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${N.label}`,
                    onClick: (Q) => ne(N.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(S.value === N.label ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(O.$t("导出")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ws),
                  M(N) && u.value !== N.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      N.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${N.label}`
                      }, e.toDisplayString(O.$t("外部人员 · {name}", { name: N.externalName || N.label })), 9, Gs)) : N.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${N.label}`
                      }, e.toDisplayString(O.$t("无效 / 杂音")), 9, xs)) : (e.openBlock(), e.createElementBlock("span", Ys, [
                        e.createTextVNode(
                          e.toDisplayString($(N.personId)),
                          1
                          /* TEXT */
                        ),
                        N.matchedBy === "voiceprint" && N.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(O.$t("声纹 {p}", { p: N.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : N.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(O.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])),
                      N.personId && l.detail.names[N.personId]?.left ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Js,
                        e.toDisplayString(O.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      l.detail.my.isHost && T.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${N.label}`,
                        onClick: (Q) => b(N)
                      }, e.toDisplayString(O.$t("更正")), 9, Qs)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : l.detail.my.isHost && T.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode("div", {
                        class: "mm-sa__modes",
                        role: "radiogroup",
                        "aria-label": O.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(o, (Q) => e.createElementVNode("button", {
                            key: Q.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": W(N.label) === Q.key,
                            class: e.normalizeClass({ on: W(N.label) === Q.key }),
                            "data-test": `mm-speaker-mode-${Q.key}-${N.label}`,
                            onClick: (K) => i[N.label] = Q.key
                          }, e.toDisplayString(Q.title), 11, Zs)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, Xs),
                      W(N.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(yt, {
                            "model-value": d[N.label] || "",
                            "onUpdate:modelValue": (Q) => d[N.label] = Q,
                            class: "mm-sa__select",
                            people: z.value,
                            pinned: L.value.attendeeIds,
                            "pinned-label": O.$t("本场参会人"),
                            names: l.detail.names,
                            hint: (Q) => A(Q, N.label) ? O.$t("（已指认给 {l}）", { l: A(Q, N.label) }) : "",
                            "aria-label": O.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${N.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !d[N.label] || k.value === N.label,
                            "data-test": `mm-speaker-save-${N.label}`,
                            onClick: (Q) => le(N.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(k.value === N.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(O.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, er)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : W(N.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (Q) => h[N.label] = Q,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: O.$t("称呼，例如「客户 王总」"),
                            "aria-label": O.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${N.label}`,
                            onKeydown: e.withKeys((Q) => se(N.label, "external"), ["enter"])
                          }, null, 40, tr), [
                            [e.vModelText, h[N.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(h[N.label] || "").trim() || k.value === N.label,
                            "data-test": `mm-speaker-ext-save-${N.label}`,
                            onClick: (Q) => se(N.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(k.value === N.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(O.$t("确认")),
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
                            e.toDisplayString(O.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: k.value === N.label,
                            "data-test": `mm-speaker-ign-save-${N.label}`,
                            onClick: (Q) => se(N.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(k.value === N.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(O.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, ar)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      u.value === N.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: ce[2] || (ce[2] = (Q) => u.value = "")
                        },
                        e.toDisplayString(O.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    or,
                    e.toDisplayString(O.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, js))),
              128
              /* KEYED_FRAGMENT */
            )),
            D.value ? (e.openBlock(), e.createElementBlock("p", sr, [
              ce[6] || (ce[6] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(O.$t("已导出 {name}（{n} 段，时长 {t}）", { name: D.value.name, n: D.value.segments, t: e.unref(Ue)(D.value.durationSec) })),
                1
                /* TEXT */
              ),
              D.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                rr,
                e.toDisplayString(D.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            v.value ? (e.openBlock(), e.createElementBlock("p", ir, [
              ce[7] || (ce[7] = e.createElementVNode(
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
            e.createElementVNode(
              "small",
              cr,
              e.toDisplayString(C.value ? O.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : O.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}), mr = /* @__PURE__ */ ge(dr, [["__scopeId", "data-v-eee6fe04"]]), ur = ["aria-label"], pr = { class: "mm-sad" }, vr = { class: "mm-sad__head" }, kr = { class: "mm-sad__title" }, gr = ["title"], fr = ["title", "aria-label"], yr = { class: "mm-sad__body" }, $r = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignDialog",
  props: {
    detail: {}
  },
  emits: ["close", "changed"],
  setup(l, { emit: s }) {
    const n = l, r = s, m = e.computed(() => n.detail.meeting.status !== "pending_assign"), o = e.computed(() => m.value ? t.t("更正发言人") : t.t("指认发言人"));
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
              key: m.value ? "correct" : "assign",
              detail: l.detail,
              "in-dialog": "",
              onChanged: d[1] || (d[1] = (i) => r("changed"))
            }, null, 8, ["detail"]))
          ])
        ])
      ], 8, ur)
    ]));
  }
}), Er = /* @__PURE__ */ ge($r, [["__scopeId", "data-v-a9932f8e"]]), Nr = ["disabled"], Vr = ["disabled"], hr = {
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
}, Ir = ["onUpdate:modelValue", "aria-label", "data-test"], Mr = { class: "ss-actions" }, zr = ["disabled"], Ar = ["disabled"], Lr = {
  key: 3,
  class: "ss-note"
}, jr = {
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
    const n = l, r = s, m = e.computed(() => n.detail.meeting), o = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(m.value.status)), c = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(m.value.status)), a = e.computed(() => n.detail.my.isHost && !o.value && n.detail.projectStatus === "active"), d = e.ref(!1), i = e.ref(""), h = e.ref(""), g = e.ref(""), k = e.reactive({ summary: ["", "", ""] });
    function S() {
      k.summary = [0, 1, 2].map((u) => m.value.summaryLines[u] || ""), h.value = "", g.value = "", d.value = !0;
    }
    async function D() {
      i.value = "save", h.value = "";
      try {
        await ae("meeting.minutes.save", {
          id: m.value.id,
          summaryLines: k.summary.map((u) => u.trim()).filter(Boolean)
        }), d.value = !1, r("changed");
      } catch (u) {
        h.value = de.errorMessage(u);
      } finally {
        i.value = "";
      }
    }
    async function p() {
      i.value = "ai", h.value = "", g.value = "";
      try {
        const u = await ae("meeting.minutes.reorganize", { id: m.value.id });
        g.value = u?.note || t.t("已重新整理"), r("changed");
      } catch (u) {
        h.value = de.errorMessage(u);
      } finally {
        i.value = "";
      }
    }
    return (u, v) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-side", { wide: l.wide }]),
        "data-test": "mm-decisions"
      },
      [
        e.createElementVNode("h5", null, [
          e.createTextVNode(
            e.toDisplayString(o.value ? u.$t("纪要摘要（草稿）") : u.$t("纪要摘要")) + " ",
            1
            /* TEXT */
          ),
          v[2] || (v[2] = e.createElementVNode(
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
                onClick: S
              }, [
                v[1] || (v[1] = e.createElementVNode(
                  "i",
                  { class: "ri-pencil-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(u.$t("编辑")),
                  1
                  /* TEXT */
                )
              ], 8, Nr),
              c.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-link",
                disabled: !!i.value || !m.value.segments.length,
                "data-test": "mm-minutes-reorganize",
                onClick: p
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
                  e.toDisplayString(u.$t("AI 重新整理")),
                  1
                  /* TEXT */
                )
              ], 8, Vr)) : e.createCommentVNode("v-if", !0)
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        c.value && m.value.minutesStale && !d.value ? (e.openBlock(), e.createElementBlock("p", hr, [
          v[3] || (v[3] = e.createElementVNode(
            "i",
            { class: "ri-refresh-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!i.value || !m.value.segments.length,
            "data-test": "mm-minutes-stale-reorganize",
            onClick: p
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
              e.toDisplayString(u.$t("AI 重新整理")),
              1
              /* TEXT */
            )
          ], 8, br)
        ])) : e.createCommentVNode("v-if", !0),
        d.value ? (e.openBlock(), e.createElementBlock("div", Tr, [
          e.createElementVNode(
            "h6",
            null,
            e.toDisplayString(u.$t("纪要摘要（最多 3 行）")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(k.summary, (H, L) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
              key: L,
              "onUpdate:modelValue": (C) => k.summary[L] = C,
              type: "text",
              maxlength: "200",
              "aria-label": u.$t("摘要第 {n} 行", { n: L + 1 }),
              "data-test": `mm-summary-input-${L}`
            }, null, 8, Ir)), [
              [e.vModelText, k.summary[L]]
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
              onClick: D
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
                e.toDisplayString(u.$t("保存")),
                1
                /* TEXT */
              )
            ], 8, zr),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!i.value,
              onClick: v[0] || (v[0] = (H) => d.value = !1)
            }, e.toDisplayString(u.$t("取消")), 9, Ar)
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" 只显示纪要摘要（2026-12-05 用户定：不再列「AI 识别的决议事项」；决议数据还在，生成任务时照常用） "),
            m.value.summaryLines.length && (!o.value || c.value) ? (e.openBlock(), e.createElementBlock("div", _r, [
              e.createElementVNode("ul", Br, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(m.value.summaryLines, (H, L) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: L },
                    e.toDisplayString(H),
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
              e.toDisplayString(o.value ? u.$t("处理完成后在这里生成纪要摘要") : u.$t("没有纪要摘要")),
              1
              /* TEXT */
            )),
            c.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Sr,
              e.toDisplayString(u.$t("AI 初稿，定稿前请核对：摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
              1
              /* TEXT */
            )) : o.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Dr,
              e.toDisplayString(u.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
              1
              /* TEXT */
            )) : a.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Cr,
              e.toDisplayString(u.$t("纪要已定稿：发现错字可以编辑修正。")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        g.value ? (e.openBlock(), e.createElementBlock("p", Lr, [
          v[4] || (v[4] = e.createElementVNode(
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
        h.value ? (e.openBlock(), e.createElementBlock("p", jr, [
          v[5] || (v[5] = e.createElementVNode(
            "i",
            { class: "ri-error-warning-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(h.value),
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
    const n = l, r = s, m = e.computed(() => n.detail.meeting), o = e.computed(() => m.value.segments.find((u) => u.id === n.segmentId)?.speakerLabel || ""), c = e.ref(`label:${o.value}`), a = e.ref(""), d = e.ref(!1), i = e.ref(""), h = e.ref({ depts: [], people: [] }), g = e.computed(() => {
      const u = m.value.speakers.map((v) => ({
        value: `label:${v.label}`,
        label: v.kind === "external" ? t.t("{name}（外部人员）", { name: v.externalName || v.label }) : v.kind === "ignored" ? t.t("无效 / 杂音") : v.personId ? t.t("{p0}（{p1}）", { p0: gt(n.detail, v.label), p1: v.label }) : v.label,
        sub: v.personId && n.detail.names[v.personId]?.deptName || ""
      }));
      return u.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), m.value.speakers.some((v) => v.kind === "ignored") || u.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), u;
    }), k = e.computed(() => m.value.speakers.filter((u) => !u.kind).map((u) => u.personId).filter(Boolean)), S = e.computed({
      get: () => c.value.startsWith("person:") ? c.value.slice(7) : c.value,
      set: (u) => {
        c.value = u ? /^(label|external|ignored):/.test(u) ? u : `person:${u}` : "";
      }
    }), D = e.computed(() => !c.value || c.value === `label:${o.value}` ? !1 : c.value === "external:" ? !!a.value.trim() : !0);
    async function p() {
      if (!D.value || d.value) return;
      const u = c.value.indexOf(":"), [v, H] = [c.value.slice(0, u), c.value.slice(u + 1)], L = v === "label" ? { label: H } : v === "external" ? { external: a.value.trim() } : v === "ignored" ? { ignored: !0 } : { personId: H }, C = v === "person" ? H : v === "label" ? m.value.speakers.find((z) => z.label === H && !z.kind)?.personId : void 0;
      let w;
      const T = Yt(m.value, C, ye.value?.me?.person?.id);
      if (T && C) {
        const z = n.detail.names[C]?.name || h.value.people.find((f) => f.id === C)?.name || C, B = await Jt(z, T, "speaker", m.value.status === "pending_review");
        if (B === null) return;
        w = B;
      }
      d.value = !0, i.value = "";
      try {
        await ae("meeting.segment.speaker", { id: m.value.id, segmentId: n.segmentId, ...L, ...w === void 0 ? {} : { reconfirm: w } }), r("done", !0);
      } catch (z) {
        i.value = de.errorMessage(z);
      } finally {
        d.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        h.value = await et();
      } catch (u) {
        i.value = de.errorMessage(u);
      }
    }), (u, v) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${l.segmentId}`
    }, [
      e.createVNode(yt, {
        modelValue: S.value,
        "onUpdate:modelValue": v[0] || (v[0] = (H) => S.value = H),
        class: "mm-ssp__select",
        people: h.value,
        extras: g.value,
        "extras-label": u.$t("本场发言人 / 非员工"),
        exclude: k.value,
        "aria-label": u.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${l.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      c.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": v[1] || (v[1] = (H) => a.value = H),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: u.$t("称呼，例如「客户 王总」"),
        "aria-label": u.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${l.segmentId}`,
        onKeydown: e.withKeys(p, ["enter"])
      }, null, 40, Pr)), [
        [e.vModelText, a.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: d.value || !D.value,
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
          e.toDisplayString(u.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, Rr),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: v[2] || (v[2] = (H) => r("done", !1))
        },
        e.toDisplayString(u.$t("取消")),
        1
        /* TEXT */
      ),
      i.value ? (e.openBlock(), e.createElementBlock("p", qr, [
        v[3] || (v[3] = e.createElementVNode(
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
}), pl = /* @__PURE__ */ ge(Hr, [["__scopeId", "data-v-5d7b2c4b"]]);
function lt(l) {
  return !!l.objection && l.objection.stage !== "resolved";
}
function Ct(l) {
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
    const m = s(n), o = s(r);
    return !m || !o ? +!m - +!o || (r.createdAt || 0) - (n.createdAt || 0) : o.localeCompare(m) || (r.createdAt || 0) - (n.createdAt || 0) || String(n.title).localeCompare(String(r.title));
  });
}
const vl = (l) => String(l || "").toLowerCase().replace(/\s+/g, "");
function Tl(l, s) {
  const n = vl(l), r = vl(s);
  if (!r || n.includes(r)) return !0;
  const m = String(s).toLowerCase().split(/\s+/).filter(Boolean);
  if (m.length > 1 && m.every((c) => n.includes(c))) return !0;
  let o = 0;
  for (const c of n) if (c === r[o] && ++o === r.length) return !0;
  return !1;
}
function Il(l) {
  return l.ownerIds?.length ? l.ownerIds : l.ownerId ? [l.ownerId] : [];
}
function Gr(l, s = Date.now()) {
  const n = new Date(s), r = (m) => Al(new Date(n.getFullYear(), n.getMonth(), n.getDate() + m).getTime());
  return l >= 0 ? { dueFrom: r(-(l - 1)), dueTo: r(0) } : { dueFrom: r(0), dueTo: r(-l - 1) };
}
function Ml(l) {
  return lt(l) ? `objection_${l.objection.stage}` : l.status;
}
const kl = ["to_accept", "objection_review", "objection_dept_reply", "objection_arbitration", "not_started", "in_progress", "done", "cancelled"];
function Tt(l, s, n = []) {
  const r = (m) => !n.includes(m);
  return l.filter((m) => {
    if (r("project") && s.projectId && m.projectId !== s.projectId || r("meeting") && s.meetingId && m.meetingId !== s.meetingId || r("name") && s.name.trim() && !Tl(m.title, s.name) || r("assignee") && s.assigneeId && m.assigneeId !== s.assigneeId || r("owner") && s.ownerId && !Il(m).includes(s.ownerId) || r("status") && s.status && Ml(m) !== s.status) return !1;
    if (r("due") && (s.dueFrom || s.dueTo)) {
      if (!m.due) return !1;
      const o = String(m.due).slice(0, 10);
      if (s.dueFrom && o < s.dueFrom || s.dueTo && o > s.dueTo) return !1;
    }
    return !0;
  });
}
function $t(l, s) {
  const n = /* @__PURE__ */ new Map();
  for (const r of l)
    for (const m of s(r)) {
      if (!m.id) continue;
      const o = n.get(m.id) ?? { id: m.id, label: m.label || m.id, count: 0 };
      o.count += 1, n.set(m.id, o);
    }
  return [...n.values()];
}
function xr(l, s) {
  const n = Tt(l, { ...s, meetingId: "" }, ["name", "assignee", "owner", "due", "status"]), r = Tt(l, s, ["name", "assignee", "owner", "due", "status"]), m = (o) => {
    const c = kl.indexOf(o);
    return c < 0 ? kl.length : c;
  };
  return {
    statuses: $t(r, (o) => [{ id: Ml(o), label: Ct(o) }]).sort((o, c) => m(o.id) - m(c.id)),
    meetings: $t(n, (o) => [{ id: o.meetingId, label: o.meetingTitle }]),
    assignees: $t(r, (o) => [{ id: o.assigneeId, label: o.deptName ? `${o.assigneeName} · ${o.deptName}` : o.assigneeName }]),
    owners: $t(r, (o) => {
      if (o.owners?.length) return o.owners.map((a) => ({ id: a.id, label: a.name }));
      const c = Il(o);
      return c.map((a) => ({ id: a, label: c.length === 1 ? o.ownerName : a }));
    })
  };
}
function xe(l) {
  const s = Number(l);
  return Number.isFinite(s) ? Math.max(0, Math.min(100, Math.round(s))) : 0;
}
function zl(l, s) {
  return s > 0 ? xe(l / s * 100) : 0;
}
const Oe = (l) => String(l).padStart(2, "0");
function Ye(l, s = !1) {
  if (!l) return "—";
  const n = new Date(l), r = `${n.getFullYear()}-${Oe(n.getMonth() + 1)}-${Oe(n.getDate())} ${Oe(n.getHours())}:${Oe(n.getMinutes())}`;
  return s ? `${r}:${Oe(n.getSeconds())}` : r;
}
function st(l) {
  if (!l) return "";
  const s = new Date(l);
  return `${Oe(s.getMonth() + 1)}-${Oe(s.getDate())} ${Oe(s.getHours())}:${Oe(s.getMinutes())}`;
}
function Xe(l) {
  if (!l) return "";
  const s = new Date(l);
  return `${Oe(s.getMonth() + 1)}-${Oe(s.getDate())}`;
}
function Al(l = Date.now()) {
  const s = new Date(l);
  return `${s.getFullYear()}-${Oe(s.getMonth() + 1)}-${Oe(s.getDate())}`;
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
  const n = {}, r = l.title.trim(), m = l.standard.trim(), o = l.due.trim();
  return r && r !== s.title && (n.title = r), m && m !== s.standard && (n.standard = m), o && o !== s.due && (n.due = o), Object.keys(n).length ? n : void 0;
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
const Ll = ["active", "closing", "archived"];
function ai(l) {
  const s = Ll.indexOf(l);
  return s < 0 ? 0 : s;
}
function oi(l) {
  return l === "active" ? "brand" : l === "closing" ? "warn" : "muted";
}
function Et(l, s = [], n = {}) {
  if (l.kind === "objection") {
    const o = s.find((c) => c.id === l.id)?.objection?.stage === "arbitration" && n.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: o, link: { kind: "task", id: l.id } };
  }
  if (l.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: l.id } };
  const r = s.find((m) => m.id === l.id)?.overdue;
  return { chip: r ? t.t("逾期") : t.t("未完成"), tone: r ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: l.id } };
}
function si(l) {
  const s = l ?? [], n = new Set(s.filter((r) => r.kind === "objection").map((r) => r.id));
  return s.filter((r) => !(r.kind === "task" && n.has(r.id)));
}
function ri(l) {
  return l ? l.kind === "project" ? { projectId: l.id, tab: "gantt" } : l.kind === "project_summary" ? { projectId: l.id, tab: "summary" } : l.kind === "report" ? l.anchor ? { projectId: l.id, reportId: l.anchor, tab: "reports" } : { projectId: l.id, reportId: l.id, tab: "reports" } : null : null;
}
function jl(l, s, n) {
  const r = Math.max(1, Math.ceil(l.length / n)), m = Math.min(Math.max(1, s), r);
  return { rows: l.slice((m - 1) * n, m * n), page: m, pages: r };
}
function It(l) {
  if (typeof l == "string") return l;
  if (l && typeof l == "object") {
    const s = l;
    for (const n of ["url", "link", "href"]) if (typeof s[n] == "string") return s[n];
  }
  return "";
}
function Qt(l, s, n) {
  const r = n.trim().toLowerCase();
  return r ? [l.name, l.title, s].some((m) => String(m || "").toLowerCase().includes(r)) : !0;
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
  const m = r.filter((o) => o.status === "missing");
  return !m.length && n.fallbackAll ? { mode: "all", rows: r, collected: r.length } : { mode: "missing", rows: m, collected: 0 };
}
function ci(l, s) {
  const n = [];
  for (const r of l) {
    const m = s(r.speakerLabel), o = n.find((c) => c.name === m);
    o ? o.count += 1 : n.push({ name: m, count: 1 });
  }
  return n;
}
function di(l, s, n) {
  return n ? l.filter((r) => s(r.speakerLabel) === n) : l;
}
function mi(l) {
  return l.reduce((s, n) => s + Math.max(0, n.end - n.start), 0);
}
async function Mt(l) {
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
  const n = Be.useNotificationStore(), r = t.t("这场会议是文字记录导入的，没有录音可以导出"), m = e.ref(!1), o = e.ref(/* @__PURE__ */ new Set()), c = e.ref(""), a = e.ref(!1), d = e.ref(""), i = e.ref(""), h = e.ref(null), g = e.computed(() => [...l().meeting.segments].sort((z, B) => z.start - B.start)), k = (z) => gt(l(), z), S = e.computed(() => ci(g.value, k)), D = e.computed(() => g.value.filter((z) => o.value.has(z.id))), p = e.computed(() => mi(D.value));
  e.watch(() => l().meeting.segments.map((z) => z.id).join(","), () => {
    const z = new Set(l().meeting.segments.map((f) => f.id)), B = new Set([...o.value].filter((f) => z.has(f)));
    B.size !== o.value.size && (o.value = B);
  }), e.watch(() => l().meeting.id, () => {
    o.value = /* @__PURE__ */ new Set(), c.value = "", m.value = !1, h.value = null, i.value = "";
  });
  function u() {
    m.value = !m.value, m.value || (c.value = "");
  }
  function v(z) {
    const B = new Set(o.value);
    B.has(z) ? B.delete(z) : B.add(z), o.value = B;
  }
  function H(z) {
    const B = new Set(o.value);
    for (const f of z) B.add(f);
    o.value = B;
  }
  function L() {
    o.value = /* @__PURE__ */ new Set();
  }
  async function C(z, B) {
    if (!(!s() || d.value || !z.length)) {
      d.value = B, i.value = "";
      try {
        const f = await ae("meeting.exportClips", { id: l().meeting.id, segmentIds: z, withText: a.value });
        if (!f) return;
        h.value = f, n.success(t.t("已导出：{name}", { name: f.name }));
      } catch (f) {
        i.value = de.errorMessage(f), n.error(i.value);
      } finally {
        d.value = "";
      }
    }
  }
  return {
    noAudioText: r,
    picking: m,
    picked: o,
    speakerFilter: c,
    withText: a,
    busy: d,
    error: i,
    result: h,
    transcript: g,
    nameOf: k,
    speakers: S,
    selectedList: D,
    selectedSec: p,
    togglePicking: u,
    togglePick: v,
    selectAll: H,
    clearSelection: L,
    exportOne: (z) => C([z], z),
    exportSelected: () => C(D.value.map((z) => z.id), "many")
  };
}
const vi = ["data-view"], ki = { class: "mm-min__bar" }, gi = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, fi = ["aria-selected"], yi = ["aria-selected"], $i = { class: "ss-muted" }, Ei = ["title"], Ni = ["disabled"], Vi = ["disabled", "title"], hi = ["disabled"], bi = {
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
}, Ai = ["data-test"], Li = ["aria-expanded", "onClick"], ji = {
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
}, cc = ["data-test"], dc = ["aria-expanded", "data-test", "onClick"], mc = ["data-test"], uc = ["data-test"], pc = { class: "mm-ctx__body" }, vc = { class: "mm-seg__who" }, kc = { class: "mm-seg__name" }, gc = ["title", "data-test", "onClick"], fc = { key: 1 }, yc = { class: "mm-ctx__text" }, $c = ["checked", "aria-label", "data-test", "onChange"], Ec = { class: "mm-seg__body" }, Nc = { class: "mm-seg__who" }, Vc = { class: "mm-seg__name" }, hc = {
  key: 0,
  class: "mm-mini"
}, bc = ["title", "data-test", "onClick"], _c = { key: 2 }, Bc = {
  key: 3,
  class: "mm-mini brand"
}, wc = ["title"], Sc = ["title"], Dc = ["title", "data-test"], Cc = ["disabled", "title", "data-test", "onClick"], Tc = ["data-test"], Ic = { class: "ss-actions" }, Mc = ["disabled", "data-test", "onClick"], zc = {
  key: 2,
  class: "mm-seg__text"
}, Ac = ["data-test"], Lc = {
  key: 4,
  class: "mm-seg__return"
}, jc = ["placeholder", "data-test"], Fc = ["disabled", "data-test", "onClick"], Oc = {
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
    const n = l, r = s, m = Be.useNotificationStore(), o = je.useDialog(), c = e.ref("all"), a = e.ref(/* @__PURE__ */ new Set()), d = e.ref(/* @__PURE__ */ new Set()), i = e.ref(""), h = e.ref(""), g = e.ref(""), k = e.ref(""), S = e.ref(""), D = e.ref(!1), p = e.ref(!1), u = e.ref(""), v = e.computed(() => n.detail.meeting), H = e.computed(() => ye.value?.me?.person?.id), L = e.computed(() => new Map(v.value.segments.map((y) => [y.id, y]))), C = e.computed(() => Nn(n.detail)), w = e.computed(() => [...v.value.segments].sort((y, E) => y.start - E.start)), T = e.computed(() => v.value.confirmations.find((y) => y.personId === H.value)), z = e.computed(() => v.value.segments.filter((y) => ft(n.detail, y.speakerLabel, H.value)).length), B = e.computed(() => En(n.detail, H.value, 2)), f = e.computed(() => {
      const y = C.value.map((E, _) => ({ ...E, origIndex: _ }));
      return c.value !== "mine" ? y : y.map((E) => {
        const _ = E.segmentIds.filter((q) => j(q));
        return { ...E, segmentIds: _, speakers: _.length ? [O(_[0])] : [] };
      }).filter((E) => E.segmentIds.length > 0);
    }), V = e.computed(() => c.value === "mine" ? w.value.filter((y) => j(y.id)) : w.value), $ = e.computed(() => ne.picking && ne.speakerFilter && c.value === "all" ? di(V.value, (y) => gt(n.detail, y), ne.speakerFilter) : V.value), M = e.computed(() => v.value.segments.filter((y) => y.originalText !== void 0 && y.originalText !== y.text).length), W = e.ref(!1), oe = e.computed(() => v.value.status === "pending_review" && n.detail.my.isHost && n.detail.projectStatus === "active"), ee = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(v.value.status)), A = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], b = e.computed(() => A.includes(v.value.status)), P = e.computed(() => b.value && n.detail.my.isHost && n.detail.projectStatus === "active"), te = e.computed(() => v.value.files.some((y) => (y.kind === "audio" || y.kind === "video") && !!y.path)), ne = e.reactive(pi(() => n.detail, () => te.value)), se = e.computed(() => {
      if (c.value === "mine")
        return v.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: z.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: z.value });
      const y = (v.value.topics || []).length, E = n.view === "speeches" ? t.t("按时间顺序 · 共 {n} 段", { n: v.value.segments.length }) : y ? t.t("AI 整理 · {n} 个议题", { n: y }) : t.t("AI 整理");
      return oe.value ? `${E} · ${t.t("悬停段落可修改、退回或改发言人")}` : v.value.status === "pending_confirm" && n.detail.my.isHost ? `${E} · ${t.t("悬停段落可补全文字或改发言人")}` : v.value.status === "pending_confirm" && T.value ? `${E} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : ee.value ? `${E} · ${t.t("发言人认错了：悬停段落可改发言人")}` : P.value ? `${E} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : b.value ? `${E} · ${t.t("纪要已定稿")}` : E;
    });
    function le(y) {
      return L.value.get(y)?.speakerLabel || "";
    }
    function O(y) {
      return gt(n.detail, le(y));
    }
    function ce(y) {
      return yn(n.detail, le(y));
    }
    const N = e.computed(() => n.detail.projectStatus === "active");
    function Q(y) {
      return N.value && v.value.status === "pending_confirm" && !!T.value && j(y);
    }
    function K(y) {
      const E = L.value.get(y)?.disputed;
      return !!E && E.by === H.value;
    }
    function me(y) {
      return ee.value && !!L.value.get(y)?.disputed;
    }
    function J(y) {
      return ve(y) || Ne(y) || ee.value || Q(y) || me(y);
    }
    function j(y) {
      return ft(n.detail, le(y), H.value);
    }
    function I(y) {
      return B.value.get(y) || [];
    }
    function x(y) {
      return d.value.has(y);
    }
    function ie(y) {
      const E = new Set(d.value);
      E.has(y) ? E.delete(y) : E.add(y), d.value = E;
    }
    function ve(y) {
      return oe.value || P.value ? !0 : n.detail.projectStatus !== "active" ? !1 : v.value.status === "pending_assign" ? n.detail.my.isHost : v.value.status !== "pending_confirm" ? !1 : n.detail.my.isHost || j(y);
    }
    function Ne(y) {
      if (!oe.value) return !1;
      const E = Ze(v.value, le(y));
      return !!E && v.value.confirmations.some((_) => _.personId === E);
    }
    function we(y) {
      return {
        class: ["mm-seg", {
          own: j(y),
          hoverable: J(y),
          hl: n.anchor === y,
          picking: n.view === "speeches" && ne.picking,
          picked: n.view === "speeches" && ne.picked.has(y),
          editing: i.value === y || g.value === y || S.value === y,
          ignored: fn(v.value, le(y)),
          disputed: !!L.value.get(y)?.disputed
        }],
        "data-seg": y,
        "data-test": `mm-seg-${y}`
      };
    }
    function he(y) {
      return a.value.has(y);
    }
    function De(y) {
      const E = new Set(a.value);
      E.has(y) ? E.delete(y) : E.add(y), a.value = E;
    }
    const fe = e.ref(""), be = e.ref(""), ze = /* @__PURE__ */ new Map();
    let Se = null, Ae = 0, R = !1;
    function G() {
      Ae++, Se?.pause(), fe.value = "", be.value = "";
    }
    function Z(y) {
      return be.value === y ? "ri-loader-4-line spin" : fe.value === y ? "ri-pause-fill" : "ri-play-fill";
    }
    async function ke(y) {
      if (fe.value === y && Se) {
        G();
        return;
      }
      G();
      const E = Ae;
      be.value = y, u.value = "";
      try {
        const _ = L.value.get(y), q = `${v.value.id}:${y}:${_ ? `${_.start}:${_.end}` : ""}`;
        let re = ze.get(q);
        if (!re) {
          const pe = await ae("meeting.segment.audio", { id: v.value.id, segmentId: y });
          if (R || E !== Ae) return;
          if (re = pe?.dataUrl || "", !re) throw new Error(t.t("这段没有可播放的原声"));
          ze.size >= 30 && ze.delete(ze.keys().next().value), ze.set(q, re);
        }
        if (R || E !== Ae) return;
        if (Se || (Se = new Audio(), Se.onended = () => {
          fe.value = "";
        }), Se.src = re, await Se.play(), R || E !== Ae) {
          Se.pause();
          return;
        }
        fe.value = y;
      } catch (_) {
        !R && E === Ae && (u.value = de.errorMessage(_));
      } finally {
        !R && E === Ae && (be.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      R = !0, G(), Se = null;
    }), e.watch(
      [() => v.value.id, () => v.value.status, () => H.value || "", () => n.detail.my.isHost, () => T.value?.status || "", () => z.value > 0],
      ([y, E, _], q) => {
        c.value = n.view === "speeches" && $n(n.detail, H.value) ? "mine" : "all", !q || q[0] !== y || q[2] !== _ ? (d.value = /* @__PURE__ */ new Set(), i.value = "", g.value = "", S.value = "", q && q[0] !== y && G()) : q[1] !== E && (i.value = "", g.value = "", S.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => f.value.map((y) => y.id).join("|"), c], () => {
      if (c.value === "mine") {
        a.value = new Set(f.value.map((_) => _.id));
        return;
      }
      const y = f.value[0]?.id, E = new Set([...a.value].filter((_) => f.value.some((q) => q.id === _)));
      !E.size && y && E.add(y), a.value = E;
    }, { immediate: !0 }), e.watch([() => n.anchor, () => n.anchorSeq], async () => {
      const y = n.anchor;
      if (!y || !L.value.has(y)) return;
      c.value === "mine" && !j(y) && (c.value = "all");
      const E = f.value.find((re) => re.segmentIds.includes(y));
      E && !a.value.has(E.id) && (a.value = /* @__PURE__ */ new Set([...a.value, E.id])), await e.nextTick();
      const _ = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(y) : y.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${_}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function Ee() {
      if (!p.value) {
        p.value = !0, u.value = "";
        try {
          const y = await ae("meeting.exportAudio", { id: v.value.id });
          y && m.success(t.t("已导出：{name}", { name: y.name }));
        } catch (y) {
          u.value = de.errorMessage(y), m.error(de.errorMessage(y));
        } finally {
          p.value = !1;
        }
      }
    }
    function Le(y) {
      i.value = "", g.value = "", S.value = y;
    }
    function U(y) {
      S.value = "", y && r("changed");
    }
    function Y(y) {
      S.value = "", g.value = "", i.value = y, h.value = L.value.get(y)?.text || "";
    }
    function ue(y) {
      i.value = "", S.value = "", g.value = y, k.value = "";
    }
    async function $e(y) {
      const E = h.value.trim();
      if (!E || D.value) return;
      let _;
      const q = Ze(v.value, le(y)), re = E !== (L.value.get(y)?.text || "") && n.detail.my.isHost ? Yt(v.value, q, H.value) : null;
      if (re && q) {
        const pe = await Jt(n.detail.names[q]?.name || q, re, "text", v.value.status === "pending_review");
        if (pe === null) return;
        _ = pe;
      }
      D.value = !0, u.value = "";
      try {
        await ae("meeting.segment.edit", { id: v.value.id, segmentId: y, text: E, ..._ === void 0 ? {} : { reconfirm: _ } }), i.value = "", r("changed");
      } catch (pe) {
        u.value = de.errorMessage(pe);
      } finally {
        D.value = !1;
      }
    }
    async function Ce(y) {
      if (D.value) return;
      const E = K(y);
      let _ = "";
      if (!E) {
        const q = await o.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (q === null) return;
        _ = q.trim();
      }
      D.value = !0, u.value = "";
      try {
        await ae("meeting.segment.dispute", { id: v.value.id, segmentId: y, ...E ? { withdraw: !0 } : { note: _ } }), m.success(E ? t.t("已撤回") : t.t("已退回主持人处理")), r("changed");
      } catch (q) {
        u.value = de.errorMessage(q);
      } finally {
        D.value = !1;
      }
    }
    async function F(y) {
      if (D.value) return;
      const E = Ze(v.value, le(y)), _ = E && n.detail.names[E]?.name || "";
      if (await Ge(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: _ }))) {
        D.value = !0, u.value = "";
        try {
          await ae("meeting.segment.dispute.keep", { id: v.value.id, segmentId: y }), r("changed");
        } catch (q) {
          u.value = de.errorMessage(q);
        } finally {
          D.value = !1;
        }
      }
    }
    async function X(y) {
      const E = Ze(v.value, le(y));
      if (!E || D.value) return;
      const _ = n.detail.names[E]?.name || "";
      if (await Ge(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: _ }))) {
        D.value = !0, u.value = "";
        try {
          await ae("meeting.review.return", { id: v.value.id, personId: E, note: k.value.trim() }), g.value = "", r("changed");
        } catch (q) {
          u.value = de.errorMessage(q);
        } finally {
          D.value = !1;
        }
      }
    }
    return (y, E) => (e.openBlock(), e.createElementBlock("section", {
      class: e.normalizeClass(["mm-min", `is-${l.view}`]),
      "data-test": "mm-minutes",
      "data-view": l.view
    }, [
      e.createElementVNode("div", ki, [
        l.view === "speeches" && z.value > 0 ? (e.openBlock(), e.createElementBlock("div", gi, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "mine" }),
            "aria-selected": c.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: E[0] || (E[0] = (_) => c.value = "mine")
          }, e.toDisplayString(y.$t("我的发言 {n}", { n: z.value })), 11, fi),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "all" }),
            "aria-selected": c.value === "all",
            "data-test": "mm-minutes-all",
            onClick: E[1] || (E[1] = (_) => c.value = "all")
          }, e.toDisplayString(y.$t("全部发言")), 11, yi)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          $i,
          e.toDisplayString(se.value),
          1
          /* TEXT */
        ),
        E[18] || (E[18] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createCommentVNode(" 发言确认：对照转写原文 + 按发言导出录音（原「转写原文」页签的功能） "),
        l.view === "speeches" && v.value.segments.length ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            M.value ? (e.openBlock(), e.createElementBlock("label", {
              key: 0,
              class: "mm-min__check",
              title: y.$t("改过的段下面显示转写时的原文")
            }, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": E[2] || (E[2] = (_) => W.value = _),
                  type: "checkbox",
                  "data-test": "mm-show-original"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, W.value]
              ]),
              e.createTextVNode(
                e.toDisplayString(y.$t("对照转写原文（{n} 段改过）", { n: M.value })),
                1
                /* TEXT */
              )
            ], 8, Ei)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "label",
              {
                class: e.normalizeClass(["mm-min__check", { off: !te.value }])
              },
              [
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": E[3] || (E[3] = (_) => ne.withText = _),
                  type: "checkbox",
                  disabled: !te.value,
                  "data-test": "mm-clip-with-text"
                }, null, 8, Ni), [
                  [e.vModelCheckbox, ne.withText]
                ]),
                e.createTextVNode(
                  e.toDisplayString(y.$t("同时导出文字")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: e.normalizeClass(["ss-btn sm", { on: ne.picking }]),
              disabled: !te.value,
              title: te.value ? "" : ne.noAudioText,
              "data-test": "mm-clip-select-toggle",
              onClick: E[4] || (E[4] = (_) => ne.togglePicking())
            }, [
              E[17] || (E[17] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-multiple-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(ne.picking ? y.$t("退出选择") : y.$t("选择发言导出")),
                1
                /* TEXT */
              )
            ], 10, Vi),
            te.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn sm",
              disabled: p.value,
              "data-test": "mm-minutes-export-audio",
              onClick: Ee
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
                e.toDisplayString(y.$t("导出录音")),
                1
                /* TEXT */
              )
            ], 8, hi)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      l.view === "speeches" && v.value.segments.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          te.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", bi, [
            E[19] || (E[19] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(ne.noAudioText),
              1
              /* TEXT */
            )
          ])),
          ne.picking ? (e.openBlock(), e.createElementBlock("div", _i, [
            c.value === "all" ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
              key: 0,
              "onUpdate:modelValue": E[5] || (E[5] = (_) => ne.speakerFilter = _),
              class: "mm-min__sel",
              "aria-label": y.$t("按发言人筛选"),
              "data-test": "mm-clip-speaker"
            }, [
              e.createElementVNode(
                "option",
                wi,
                e.toDisplayString(y.$t("全部发言人（{n} 段）", { n: ne.transcript.length })),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(ne.speakers, (_) => (e.openBlock(), e.createElementBlock("option", {
                  key: _.name,
                  value: _.name
                }, e.toDisplayString(y.$t("{name}（{n} 段）", { name: _.name, n: _.count })), 9, Si))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, Bi)), [
              [e.vModelSelect, ne.speakerFilter]
            ]) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              disabled: !$.value.length,
              "data-test": "mm-clip-all",
              onClick: E[6] || (E[6] = (_) => ne.selectAll($.value.map((q) => q.id)))
            }, e.toDisplayString(ne.speakerFilter && c.value === "all" ? y.$t("全选 {name} 的 {n} 段", { name: ne.speakerFilter, n: $.value.length }) : y.$t("全选 {n} 段", { n: $.value.length })), 9, Di),
            e.createElementVNode(
              "span",
              Ci,
              e.toDisplayString(y.$t("已选 {n} 段 · 共 {t}", { n: ne.selectedList.length, t: e.unref(Ue)(ne.selectedSec) })),
              1
              /* TEXT */
            ),
            ne.selectedList.length ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 1,
                type: "button",
                class: "ss-link",
                "data-test": "mm-clip-clear",
                onClick: E[7] || (E[7] = (_) => ne.clearSelection())
              },
              e.toDisplayString(y.$t("清空选择")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0),
            E[20] || (E[20] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !ne.selectedList.length || !!ne.busy || !te.value,
              "data-test": "mm-clip-export",
              onClick: E[8] || (E[8] = (_) => ne.exportSelected())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(ne.busy === "many" ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(y.$t("导出所选 {n} 段", { n: ne.selectedList.length })),
                1
                /* TEXT */
              )
            ], 8, Ti)
          ])) : e.createCommentVNode("v-if", !0),
          ne.result ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 2,
              class: e.normalizeClass(["ss-note", ne.result.note ? "warn" : "ok"]),
              "data-test": "mm-clip-result"
            },
            [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(ne.result.note ? "ri-alert-line" : "ri-checkbox-circle-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(y.$t("已导出 {name}（{n} 段，时长 {t}）", { name: ne.result.name, n: ne.result.segments, t: e.unref(Ue)(ne.result.durationSec) })),
                  1
                  /* TEXT */
                ),
                ne.result.textName ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(y.$t("，文字：{name}", { name: ne.result.textName })),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              ne.result.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Ii,
                e.toDisplayString(ne.result.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          ne.error ? (e.openBlock(), e.createElementBlock("p", Mi, [
            E[21] || (E[21] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(Te)(ne.error)),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      v.value.segments.length ? l.view === "topics" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 纪要内容：按议题（全部发言） "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(f.value, (_) => (e.openBlock(), e.createElementBlock("div", {
              key: _.id,
              class: e.normalizeClass(["mm-topic", { open: he(_.id) }]),
              "data-test": `mm-topic-${_.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": he(_.id),
                onClick: (q) => De(_.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(he(_.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(_.id === "__rest" ? _.title : y.$t("议题{n} · {title}", { n: e.unref(cn)(_.origIndex), title: _.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(y.$t("{n} 段", { n: _.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !he(_.id) && _.speakers.length ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(_.speakers.join(e.unref(t.listSeparator)())),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ], 8, Li),
              he(_.id) ? (e.openBlock(), e.createElementBlock("div", ji, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(_.segmentIds, (q) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: q },
                    [
                      L.value.get(q) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 0,
                          ref_for: !0
                        }, we(q)),
                        [
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(_e)(O(q)).color })
                            },
                            e.toDisplayString(e.unref(_e)(O(q)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", Fi, [
                            e.createElementVNode("div", Oi, [
                              e.createElementVNode(
                                "span",
                                Ui,
                                e.toDisplayString(O(q)),
                                1
                                /* TEXT */
                              ),
                              ce(q) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Pi,
                                e.toDisplayString(ce(q)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              te.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: fe.value === q }]),
                                title: fe.value === q ? y.$t("暂停") : y.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${q}`,
                                onClick: (re) => ke(q)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(Z(q))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(Ue)(L.value.get(q).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Ri)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                qi,
                                e.toDisplayString(e.unref(Ue)(L.value.get(q).start)),
                                1
                                /* TEXT */
                              )),
                              j(q) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Hi,
                                e.toDisplayString(y.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              L.value.get(q).originalText !== void 0 && L.value.get(q).originalText !== L.value.get(q).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: y.$t("原文：{t}", { t: L.value.get(q).originalText || "" })
                              }, e.toDisplayString(y.$t("已修改")), 9, Ki)) : e.createCommentVNode("v-if", !0),
                              L.value.get(q).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: y.$t("识别时是 {l}", { l: L.value.get(q).originalSpeakerLabel })
                              }, e.toDisplayString(y.$t("已改发言人")), 9, Wi)) : e.createCommentVNode("v-if", !0),
                              L.value.get(q).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: L.value.get(q).disputed.note || "",
                                "data-test": `mm-seg-disputed-${q}`
                              }, e.toDisplayString(y.$t("发言人说不是本人")), 9, Gi)) : e.createCommentVNode("v-if", !0)
                            ]),
                            S.value === q && ee.value ? (e.openBlock(), e.createBlock(pl, {
                              key: 0,
                              detail: l.detail,
                              "segment-id": q,
                              onDone: U
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            i.value === q && ve(q) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": E[9] || (E[9] = (re) => h.value = re),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${q}`
                                }, null, 8, xi), [
                                  [e.vModelText, h.value]
                                ]),
                                e.createElementVNode("div", Yi, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: D.value || !h.value.trim(),
                                    "data-test": `mm-seg-save-${q}`,
                                    onClick: (re) => $e(q)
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
                                      e.toDisplayString(y.$t("保存")),
                                      1
                                      /* TEXT */
                                    )
                                  ], 8, Ji),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: E[10] || (E[10] = (re) => i.value = "")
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
                              "p",
                              Qi,
                              e.toDisplayString(L.value.get(q).text),
                              1
                              /* TEXT */
                            )),
                            g.value === q && Ne(q) ? (e.openBlock(), e.createElementBlock("div", Xi, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": E[11] || (E[11] = (re) => k.value = re),
                                type: "text",
                                placeholder: y.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${q}`
                              }, null, 8, Zi), [
                                [e.vModelText, k.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: D.value,
                                "data-test": `mm-seg-return-ok-${q}`,
                                onClick: (re) => X(q)
                              }, e.toDisplayString(y.$t("确认退回")), 9, ec),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: E[12] || (E[12] = (re) => g.value = "")
                                },
                                e.toDisplayString(y.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          i.value !== q && g.value !== q && S.value !== q && J(q) ? (e.openBlock(), e.createElementBlock("div", tc, [
                            me(q) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${q}`,
                              onClick: (re) => F(q)
                            }, [
                              E[22] || (E[22] = e.createElementVNode(
                                "i",
                                { class: "ri-user-follow-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(y.$t("确认就是本人")),
                                1
                                /* TEXT */
                              )
                            ], 8, lc)) : e.createCommentVNode("v-if", !0),
                            ee.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${q}`,
                              onClick: (re) => Le(q)
                            }, [
                              E[23] || (E[23] = e.createElementVNode(
                                "i",
                                { class: "ri-user-shared-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(y.$t("改发言人")),
                                1
                                /* TEXT */
                              )
                            ], 8, nc)) : e.createCommentVNode("v-if", !0),
                            ve(q) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${q}`,
                              onClick: (re) => Y(q)
                            }, [
                              E[24] || (E[24] = e.createElementVNode(
                                "i",
                                { class: "ri-pencil-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(y.$t("修改")),
                                1
                                /* TEXT */
                              )
                            ], 8, ac)) : e.createCommentVNode("v-if", !0),
                            Q(q) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${q}`,
                              onClick: (re) => Ce(q)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(K(q) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(K(q) ? y.$t("撤回「不是我」") : y.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, oc)) : e.createCommentVNode("v-if", !0),
                            Ne(q) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${q}`,
                              onClick: (re) => ue(q)
                            }, e.toDisplayString(y.$t("退回给发言人")), 9, sc)) : e.createCommentVNode("v-if", !0)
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
      )) : $.value.length ? (e.openBlock(), e.createElementBlock("div", ic, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList($.value, (_) => (e.openBlock(), e.createElementBlock(
            e.Fragment,
            {
              key: _.id
            },
            [
              c.value === "mine" && I(_.id).length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-ctx",
                "data-test": `mm-ctx-${_.id}`
              }, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-ctx__btn",
                  "aria-expanded": x(_.id),
                  "data-test": `mm-ctx-toggle-${_.id}`,
                  onClick: (q) => ie(_.id)
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(x(_.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(x(_.id) ? y.$t("收起前情（{n} 条上文）", { n: I(_.id).length }) : y.$t("展开前情（{n} 条上文）", { n: I(_.id).length })),
                    1
                    /* TEXT */
                  )
                ], 8, dc),
                x(_.id) ? (e.openBlock(), e.createElementBlock("div", {
                  key: 0,
                  class: "mm-ctx__list",
                  "data-test": `mm-ctx-list-${_.id}`
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(I(_.id), (q) => (e.openBlock(), e.createElementBlock("div", {
                      key: q.id,
                      class: "mm-ctx__item",
                      "data-test": `mm-ctx-seg-${q.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av xs",
                          style: e.normalizeStyle({ background: e.unref(_e)(O(q.id)).color })
                        },
                        e.toDisplayString(e.unref(_e)(O(q.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", pc, [
                        e.createElementVNode("div", vc, [
                          e.createElementVNode(
                            "span",
                            kc,
                            e.toDisplayString(O(q.id)),
                            1
                            /* TEXT */
                          ),
                          te.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: fe.value === q.id }]),
                            title: fe.value === q.id ? y.$t("暂停") : y.$t("播放这段原声"),
                            "data-test": `mm-ctx-play-${q.id}`,
                            onClick: (re) => ke(q.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(Z(q.id))
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createElementVNode(
                              "time",
                              null,
                              e.toDisplayString(e.unref(Ue)(q.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, gc)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            fc,
                            e.toDisplayString(e.unref(Ue)(q.start)),
                            1
                            /* TEXT */
                          ))
                        ]),
                        e.createElementVNode(
                          "p",
                          yc,
                          e.toDisplayString(q.text),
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
                e.mergeProps({ ref_for: !0 }, we(_.id)),
                [
                  ne.picking ? (e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    type: "checkbox",
                    class: "mm-seg__pick",
                    checked: ne.picked.has(_.id),
                    "aria-label": y.$t("选择这段发言"),
                    "data-test": `mm-clip-pick-${_.id}`,
                    onChange: (q) => ne.togglePick(_.id)
                  }, null, 40, $c)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    {
                      class: "mm-av",
                      style: e.normalizeStyle({ background: e.unref(_e)(O(_.id)).color })
                    },
                    e.toDisplayString(e.unref(_e)(O(_.id)).text),
                    5
                    /* TEXT, STYLE */
                  ),
                  e.createElementVNode("div", Ec, [
                    e.createElementVNode("div", Nc, [
                      e.createElementVNode(
                        "span",
                        Vc,
                        e.toDisplayString(O(_.id)),
                        1
                        /* TEXT */
                      ),
                      ce(_.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        hc,
                        e.toDisplayString(ce(_.id)),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      te.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["mm-play", { on: fe.value === _.id }]),
                        title: fe.value === _.id ? y.$t("暂停") : y.$t("播放这段原声"),
                        "data-test": `mm-seg-play-${_.id}`,
                        onClick: (q) => ke(_.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(Z(_.id))
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Ue)(_.start)),
                          1
                          /* TEXT */
                        )
                      ], 10, bc)) : (e.openBlock(), e.createElementBlock(
                        "time",
                        _c,
                        e.toDisplayString(e.unref(Ue)(_.start)),
                        1
                        /* TEXT */
                      )),
                      j(_.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Bc,
                        e.toDisplayString(y.$t("本人")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      _.originalText !== void 0 && _.originalText !== _.text ? (e.openBlock(), e.createElementBlock("span", {
                        key: 4,
                        class: "mm-mini",
                        title: y.$t("原文：{t}", { t: _.originalText || "" })
                      }, e.toDisplayString(y.$t("已修改")), 9, wc)) : e.createCommentVNode("v-if", !0),
                      _.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                        key: 5,
                        class: "mm-mini",
                        title: y.$t("识别时是 {l}", { l: _.originalSpeakerLabel })
                      }, e.toDisplayString(y.$t("已改发言人")), 9, Sc)) : e.createCommentVNode("v-if", !0),
                      _.disputed ? (e.openBlock(), e.createElementBlock("span", {
                        key: 6,
                        class: "mm-mini warn",
                        title: _.disputed.note || "",
                        "data-test": `mm-seg-disputed-${_.id}`
                      }, e.toDisplayString(y.$t("发言人说不是本人")), 9, Dc)) : e.createCommentVNode("v-if", !0),
                      te.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 7,
                        type: "button",
                        class: "mm-clipone",
                        disabled: !!ne.busy,
                        title: y.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(Ue)(_.start), b: e.unref(Ue)(_.end) }),
                        "data-test": `mm-clip-one-${_.id}`,
                        onClick: (q) => ne.exportOne(_.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(ne.busy === _.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(y.$t("导出这段")),
                          1
                          /* TEXT */
                        )
                      ], 8, Cc)) : e.createCommentVNode("v-if", !0)
                    ]),
                    S.value === _.id && ee.value ? (e.openBlock(), e.createBlock(pl, {
                      key: 0,
                      detail: l.detail,
                      "segment-id": _.id,
                      onDone: U
                    }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                    i.value === _.id && ve(_.id) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.withDirectives(e.createElementVNode("textarea", {
                          "onUpdate:modelValue": E[13] || (E[13] = (q) => h.value = q),
                          class: "mm-seg__edit",
                          rows: "3",
                          "data-test": `mm-seg-edit-${_.id}`
                        }, null, 8, Tc), [
                          [e.vModelText, h.value]
                        ]),
                        e.createElementVNode("div", Ic, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: D.value || !h.value.trim(),
                            "data-test": `mm-seg-save-${_.id}`,
                            onClick: (q) => $e(_.id)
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
                              e.toDisplayString(y.$t("保存")),
                              1
                              /* TEXT */
                            )
                          ], 8, Mc),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: E[14] || (E[14] = (q) => i.value = "")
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
                      "p",
                      zc,
                      e.toDisplayString(_.text),
                      1
                      /* TEXT */
                    )),
                    W.value && _.originalText !== void 0 && _.originalText !== _.text ? (e.openBlock(), e.createElementBlock("p", {
                      key: 3,
                      class: "mm-seg__orig",
                      "data-test": `mm-seg-orig-${_.id}`
                    }, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(y.$t("转写原文")),
                        1
                        /* TEXT */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(_.originalText || y.$t("（空）")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ac)) : e.createCommentVNode("v-if", !0),
                    g.value === _.id && Ne(_.id) ? (e.openBlock(), e.createElementBlock("div", Lc, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": E[15] || (E[15] = (q) => k.value = q),
                        type: "text",
                        placeholder: y.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                        "data-test": `mm-seg-return-note-${_.id}`
                      }, null, 8, jc), [
                        [e.vModelText, k.value]
                      ]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm danger",
                        disabled: D.value,
                        "data-test": `mm-seg-return-ok-${_.id}`,
                        onClick: (q) => X(_.id)
                      }, e.toDisplayString(y.$t("确认退回")), 9, Fc),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: E[16] || (E[16] = (q) => g.value = "")
                        },
                        e.toDisplayString(y.$t("取消")),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0)
                  ]),
                  i.value !== _.id && g.value !== _.id && S.value !== _.id && J(_.id) ? (e.openBlock(), e.createElementBlock("div", Oc, [
                    me(_.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-keep-${_.id}`,
                      onClick: (q) => F(_.id)
                    }, [
                      E[25] || (E[25] = e.createElementVNode(
                        "i",
                        { class: "ri-user-follow-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(y.$t("确认就是本人")),
                        1
                        /* TEXT */
                      )
                    ], 8, Uc)) : e.createCommentVNode("v-if", !0),
                    ee.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-move-${_.id}`,
                      onClick: (q) => Le(_.id)
                    }, [
                      E[26] || (E[26] = e.createElementVNode(
                        "i",
                        { class: "ri-user-shared-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(y.$t("改发言人")),
                        1
                        /* TEXT */
                      )
                    ], 8, Pc)) : e.createCommentVNode("v-if", !0),
                    ve(_.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-modify-${_.id}`,
                      onClick: (q) => Y(_.id)
                    }, [
                      E[27] || (E[27] = e.createElementVNode(
                        "i",
                        { class: "ri-pencil-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(y.$t("修改")),
                        1
                        /* TEXT */
                      )
                    ], 8, Rc)) : e.createCommentVNode("v-if", !0),
                    Q(_.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 3,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-dispute-${_.id}`,
                      onClick: (q) => Ce(_.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(K(_.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(K(_.id) ? y.$t("撤回「不是我」") : y.$t("这段不是我")),
                        1
                        /* TEXT */
                      )
                    ], 8, qc)) : e.createCommentVNode("v-if", !0),
                    Ne(_.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 4,
                      type: "button",
                      class: "mm-op danger",
                      "data-test": `mm-seg-return-${_.id}`,
                      onClick: (q) => ue(_.id)
                    }, e.toDisplayString(y.$t("退回给发言人")), 9, Hc)) : e.createCommentVNode("v-if", !0)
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
            e.toDisplayString(y.$t("{name} 没有发言", { name: ne.speakerFilter })),
            1
            /* TEXT */
          )
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        zi,
        e.toDisplayString(y.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      u.value ? (e.openBlock(), e.createElementBlock("p", Kc, [
        E[28] || (E[28] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0)
    ], 10, vi));
  }
}), fl = /* @__PURE__ */ ge(Wc, [["__scopeId", "data-v-4c6420bf"]]), jt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!jt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
jt.default;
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
function Ot(l) {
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
    const n = l, r = e.computed(() => n.layout === "panel"), m = s, o = e.ref(Yc(n.meetingId)), c = e.ref(""), a = e.ref(!1), d = e.ref(!1), i = e.ref(null);
    let h = !0;
    e.onMounted(() => p()), e.onBeforeUnmount(() => {
      h = !1;
    });
    const g = e.computed(() => {
      const w = o.value.map((T, z) => ({ m: T, k: z }));
      return r.value || d.value ? w : w.slice(-2);
    }), k = e.ref(null);
    e.watch(r, () => {
      const w = !!k.value && document.activeElement === k.value;
      e.nextTick(() => {
        w && k.value?.focus();
      }), p();
    });
    const S = e.computed(() => {
      for (let w = o.value.length - 1; w >= 0; w--) if (o.value[w].applied && !o.value[w].undone) return w;
      return -1;
    }), D = e.computed(() => {
      const w = [t.t("所有任务的完成时间推迟一周")];
      return n.items.length && w.push(t.t("把第 1 项改到下周五完成")), n.items.length >= 2 && w.push(t.t("第 2 项的交付标准写具体一些")), w;
    });
    function p() {
      e.nextTick(() => {
        const w = i.value;
        w && (w.scrollTop = w.scrollHeight);
      });
    }
    function u() {
      d.value = !d.value, p();
    }
    function v(w) {
      w.key !== "Enter" || w.shiftKey || w.isComposing || w.keyCode === 229 || (w.preventDefault(), L(c.value));
    }
    function H(w) {
      return w.slice(-6).map((T) => ({
        role: T.role,
        text: [T.text, ...T.changes || [], ...T.skipped || [], T.ask || "", T.undone ? t.t("（这次修改后来被撤销了）") : ""].filter(Boolean).join(`
`)
      }));
    }
    async function L(w) {
      const T = String(w || "").trim();
      if (!T || a.value) return;
      const z = o.value, B = H(z), f = vt(n.items, n.summary);
      z.push({ role: "user", text: T }), c.value = "", a.value = !0, p();
      let V;
      try {
        const $ = await ae("meeting.plan.revise", { id: n.meetingId, instruction: T, items: n.items, summary: n.summary, history: B });
        $.ok && $.changes.length && !h ? V = { role: "assistant", text: t.t("回复到达时你已经离开了这一页，这次的结果没有套用，请再说一遍。") } : $.ok && $.changes.length && vt(n.items, n.summary) !== f ? V = { role: "assistant", text: t.t("等回复的时候任务清单又改过了，这次的结果没有套用，请再说一遍。") } : $.ok && $.changes.length ? (m("apply", { items: $.items, summary: $.summary, changedIds: $.changedIds || [] }), V = { role: "assistant", text: t.t("已改好，填进了任务清单（还没保存）："), changes: $.changes, skipped: $.skipped, ...$.ask ? { ask: $.ask } : {}, applied: !0 }) : $.ok && $.skipped.length ? V = { role: "assistant", text: t.t("没有改动，这些没照办："), skipped: $.skipped, ...$.ask ? { ask: $.ask } : {} } : $.ok && $.ask ? V = { role: "assistant", text: "", ask: $.ask } : V = { role: "assistant", text: $.reply || t.t("这句话没改到任何内容") };
      } catch ($) {
        V = { role: "assistant", text: de.errorMessage($) };
      }
      z.push(V), a.value = !1, p();
    }
    function C(w) {
      m("undo"), w.undone = !0;
    }
    return (w, T) => (e.openBlock(), e.createElementBlock("section", {
      class: e.normalizeClass(["mm-pchat", [`mm-pchat--${l.layout}`, { expanded: d.value }]]),
      "data-layout": l.layout,
      "data-test": "mm-plan-chat"
    }, [
      r.value || o.value.length || a.value ? (e.openBlock(), e.createElementBlock("div", Qc, [
        e.createElementVNode("div", Xc, [
          T[2] || (T[2] = e.createElementVNode(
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
            e.toDisplayString(w.$t("和 AI 对话改任务")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(w.$t("改动先填进任务清单，不会自动保存")),
            1
            /* TEXT */
          ),
          T[3] || (T[3] = e.createElementVNode(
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
              onClick: u
            },
            e.toDisplayString(d.value ? w.$t("收起") : w.$t("看全部 {n} 条", { n: o.value.length })),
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
                e.toDisplayString(w.$t("可以直接说：「把第 2 项推迟一周」「第 1 项交给张晶晶」「加一项：质控部本周内出处罚公告」「删掉第 3 项」，拆分、合并、调顺序也行。改好后旁边的任务清单会跟着变并高亮，确认无误再保存或确认下发。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(g.value, (z) => (e.openBlock(), e.createElementBlock("div", {
                key: z.k,
                class: e.normalizeClass(["mm-pchat__msg", [z.m.role, { undone: z.m.undone }]]),
                "data-test": `mm-plan-chat-msg-${z.k}`
              }, [
                z.m.text ? (e.openBlock(), e.createElementBlock(
                  "p",
                  td,
                  e.toDisplayString(z.m.text),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                z.m.changes?.length ? (e.openBlock(), e.createElementBlock("ul", ld, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(z.m.changes, (B, f) => (e.openBlock(), e.createElementBlock(
                      "li",
                      { key: f },
                      e.toDisplayString(B),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : e.createCommentVNode("v-if", !0),
                z.m.skipped?.length ? (e.openBlock(), e.createElementBlock("ul", nd, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(z.m.skipped, (B, f) => (e.openBlock(), e.createElementBlock(
                      "li",
                      { key: f },
                      e.toDisplayString(B),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : e.createCommentVNode("v-if", !0),
                z.m.ask ? (e.openBlock(), e.createElementBlock(
                  "p",
                  ad,
                  e.toDisplayString(z.m.ask),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                z.m.applied ? (e.openBlock(), e.createElementBlock("div", od, [
                  z.m.undone ? (e.openBlock(), e.createElementBlock("span", sd, [
                    T[4] || (T[4] = e.createElementVNode(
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
                      e.toDisplayString(w.$t("已撤销")),
                      1
                      /* TEXT */
                    )
                  ])) : z.k === S.value && l.canUndo ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-plan-chat-undo",
                    onClick: (B) => C(z.m)
                  }, [
                    T[5] || (T[5] = e.createElementVNode(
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
                      e.toDisplayString(w.$t("撤销这次修改")),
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
              T[6] || (T[6] = e.createElementVNode(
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
                e.toDisplayString(w.$t("正在改…")),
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
            T[7] || (T[7] = e.createElementVNode(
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
              e.toDisplayString(w.$t("和 AI 对话改任务：改时间、换人、加一项、删一项、拆分、合并、调顺序，直接说就行。改好后填进任务清单，不会自动保存。")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", dd, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(D.value, (z) => (e.openBlock(), e.createElementBlock("button", {
                key: z,
                type: "button",
                class: "mm-pchat__chip",
                onClick: (B) => L(z)
              }, e.toDisplayString(z), 9, md))),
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
          onSubmit: T[1] || (T[1] = e.withModifiers((z) => L(c.value), ["prevent"]))
        },
        [
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": T[0] || (T[0] = (z) => c.value = z),
            rows: "1",
            placeholder: w.$t("说一句话改任务，例如：把第 2 项推迟一周，交给张晶晶"),
            "aria-label": w.$t("和 AI 对话改任务"),
            disabled: a.value,
            ref_key: "inputEl",
            ref: k,
            "data-test": "mm-plan-chat-input",
            onKeydown: v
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
              e.toDisplayString(w.$t("发送")),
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
          e.renderList(D.value, (z) => (e.openBlock(), e.createElementBlock("button", {
            key: z,
            type: "button",
            class: "mm-pchat__chip",
            disabled: a.value,
            onClick: (B) => L(z)
          }, e.toDisplayString(z), 9, kd))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0)
    ], 10, Jc));
  }
}), fd = /* @__PURE__ */ ge(gd, [["__scopeId", "data-v-4f2ddcc5"]]), yd = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, $d = {
  key: 0,
  class: "mm-plan__empty"
}, Ed = { class: "mm-plan__head" }, Nd = { class: "ss-muted" }, Vd = {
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
}, Cd = { class: "mm-plan__sumhead" }, Td = { class: "ss-muted" }, Id = ["aria-label"], Md = ["aria-selected"], zd = { class: "n" }, Ad = ["aria-selected", "data-test", "onClick"], Ld = { class: "n" }, jd = ["title"], Fd = {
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
}, $m = { class: "ss-actions" }, Em = {
  key: 0,
  class: "mm-plan__unsaved",
  "data-test": "mm-plan-unsaved"
}, Nm = ["disabled"], Vm = ["disabled"], hm = ["disabled"], bm = {
  key: 2,
  class: "ss-note danger"
}, _m = 880, Bm = 1e3, Ut = 180, wm = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {},
    stickyTop: { default: 0 }
  },
  emits: ["changed", "split"],
  setup(l, { emit: s }) {
    const n = l, r = s, m = Be.useNotificationStore(), o = e.ref({ depts: [], people: [] }), c = e.ref([]), a = e.ref(""), d = e.ref(!1), i = e.ref(!1), h = e.ref(!1), g = e.ref([]), k = e.ref(""), S = e.ref(""), D = wt(Date.now()), p = e.computed(() => n.detail.meeting), u = e.computed(() => p.value.plan), v = e.computed(() => p.value.status === "plan_confirm" && n.detail.my.isPlanOwner), H = e.computed(() => n.detail.my.isHost && (p.value.status === "pending_owner" || p.value.status === "plan_confirm"));
    function L(E) {
      return n.detail.names[E]?.name || o.value.people.find((_) => _.id === E)?.name || E;
    }
    function C(E) {
      return o.value.depts.find((_) => _.id === E)?.name || E || "-";
    }
    function w(E) {
      const _ = n.detail.deptLeaders;
      if (_ && E in _) {
        const pe = _[E];
        return pe ? { name: pe.name, remembered: !!pe.remembered } : null;
      }
      const q = o.value.depts.find((pe) => pe.id === E)?.leaderIds?.[0], re = q ? o.value.people.find((pe) => pe.id === q) : void 0;
      return re && !re.left ? { name: re.name, remembered: !1 } : null;
    }
    function T(E) {
      return w(E)?.name || "";
    }
    function z(E) {
      return E ? o.value.people.filter((_) => _.deptId === E && !_.left).map((_) => _.id) : [];
    }
    function B(E) {
      return E.assigneeId ? L(E.assigneeId) : T(E.deptId);
    }
    function f(E, _) {
      _ ? E.assigneeId = _ : delete E.assigneeId, d.value = !0;
    }
    function V(E) {
      return E ? p.value.decisions.findIndex((_) => _.id === E) + 1 : 0;
    }
    const $ = e.ref([]), M = e.ref(!1), W = e.computed(() => vt(u.value?.items || [], u.value?.summary || ""));
    let oe = "", ee = 0;
    function A() {
      c.value = (u.value?.items || []).map((E) => ({ ...E })), a.value = u.value?.summary || "", d.value = !1, i.value = !1, h.value = !1, $.value = [], M.value = !1, oe = W.value, Ot(p.value.id);
    }
    function b() {
      const E = Gc(p.value.id);
      A(), !(!E || !v.value) && (c.value = E.items.map((_) => ({ ..._ })), a.value = E.summary, $.value = E.revs, oe = E.base, d.value = !0, M.value = E.base !== W.value);
    }
    b(), e.watch(W, (E) => {
      if (!d.value) {
        A();
        return;
      }
      if (Date.now() < ee) {
        ee = 0, oe = E;
        return;
      }
      E !== oe && (M.value = !0);
    }), e.watch(v, (E) => {
      E || A();
    }), e.watch([c, a, d], () => {
      d.value && v.value && xc(p.value.id, { base: oe, items: c.value.map((E) => ({ ...E })), summary: a.value, revs: $.value });
    }, { deep: !0 });
    const P = e.computed(() => {
      const E = u.value;
      return E ? E.ownerIds?.length ? E.ownerIds : E.ownerId ? [E.ownerId] : [] : [];
    }), te = e.computed(() => P.value.map((E) => L(E)).filter(Boolean).join(t.t("、"))), ne = e.computed(() => g.value.length === P.value.length && g.value.every((E) => P.value.includes(E)));
    e.watch(() => P.value.join(","), () => {
      g.value = [...P.value];
    }, { immediate: !0 });
    const se = e.computed(() => {
      const E = [];
      return c.value.length || E.push(t.t("至少保留一项任务")), c.value.forEach((_, q) => {
        const re = q + 1;
        _.deptId || E.push(t.t("第 {n} 项没有选责任部门", { n: re })), _.title.trim() || E.push(t.t("第 {n} 项没有填执行事项", { n: re })), /^\d{4}-\d{2}-\d{2}$/.test(_.due || "") || E.push(t.t("第 {n} 项没有设完成时间", { n: re })), _.deptId && !_.assigneeId && o.value.depts.length && !T(_.deptId) && E.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: re }));
      }), E;
    }), le = e.ref(/* @__PURE__ */ new Set()), O = e.ref(!1);
    let ce;
    const N = e.getCurrentInstance();
    function Q(E, _) {
      le.value = new Set(E), O.value = _, Y.value && c.value.some((q) => le.value.has(q.id) && (q.deptId || "-") !== Y.value) && (Y.value = ""), ce && clearTimeout(ce), ce = setTimeout(() => {
        le.value = /* @__PURE__ */ new Set(), O.value = !1;
      }, 4e3), e.nextTick(() => {
        const re = N?.proxy?.$el?.querySelector?.(E.length ? "tr.flash" : ".mm-plan__summary.flash");
        re && K(re);
      });
    }
    function K(E) {
      if (!G) {
        E.scrollIntoView?.({ block: "nearest" });
        return;
      }
      const _ = E.getBoundingClientRect(), q = G.getBoundingClientRect(), re = q.top + n.stickyTop + 12, pe = Math.min(q.bottom, window.innerHeight) - (x.value?.getBoundingClientRect().height ?? 0) - 12;
      _.top < re ? G.scrollBy?.({ top: _.top - re, behavior: "smooth" }) : _.bottom > pe && G.scrollBy?.({ top: _.bottom - pe, behavior: "smooth" });
    }
    function me(E) {
      const _ = new Map(c.value.map((Ve) => [Ve.id, JSON.stringify(Ve)])), q = { items: c.value.map((Ve) => ({ ...Ve })), summary: a.value, dirty: d.value, afterKey: "" }, re = E.summary !== a.value;
      c.value = E.items.map((Ve) => ({ ...Ve })), a.value = E.summary, q.afterKey = vt(c.value, a.value), $.value.push(q), d.value = !0, h.value = !1, S.value = "";
      const pe = new Set(E.changedIds || []);
      for (const Ve of c.value) _.get(Ve.id) !== JSON.stringify(Ve) && pe.add(Ve.id);
      Q([...pe], re);
    }
    const J = e.computed(() => {
      const E = $.value[$.value.length - 1];
      return !!E && vt(c.value, a.value) === E.afterKey;
    });
    function j() {
      if (!J.value) return;
      const E = $.value.pop(), _ = new Map(c.value.map((re) => [re.id, JSON.stringify(re)])), q = E.summary !== a.value;
      c.value = E.items.map((re) => ({ ...re })), a.value = E.summary, d.value = E.dirty, h.value = !1, S.value = "", d.value || Ot(p.value.id), Q(c.value.filter((re) => _.get(re.id) !== JSON.stringify(re)).map((re) => re.id), q);
    }
    e.onBeforeUnmount(() => {
      ce && clearTimeout(ce);
    });
    const I = e.ref(null), x = e.ref(null), ie = e.ref(null), ve = e.ref(null), Ne = e.ref(0), we = e.ref(0), he = e.ref(0), De = e.ref(0), fe = e.ref(0), be = e.computed(() => v.value && Ne.value >= _m), ze = e.computed(() => v.value && we.value > 0 && we.value < Bm);
    let Se = -1;
    const Ae = e.computed(() => be.value ? { "--mm-plan-side-top": `${he.value}px`, "--mm-plan-side-h": `${De.value}px`, "--mm-plan-work-min": `${fe.value}px` } : void 0);
    e.watch(be, (E) => {
      r("split", E), E && (Se = -1);
    }, { immediate: !0 });
    let R = null, G = null, Z = null;
    function ke() {
      const E = I.value;
      if (!E || !be.value) return;
      const _ = G ? G.getBoundingClientRect().top : 0, q = Math.min(G ? G.getBoundingClientRect().bottom : window.innerHeight, window.innerHeight) - 14, re = Math.round(n.stickyTop) + 10, pe = Math.max(E.getBoundingClientRect().top, _ + re);
      he.value = re, De.value = Math.max(Ut, Math.floor(Math.min(q, Math.max(E.getBoundingClientRect().bottom, pe + Ut)) - pe)), fe.value = Math.max(Ut, Math.floor(q - (_ + re)));
    }
    function Ee() {
      const E = I.value;
      if (!E || !G || !be.value || Se >= 0 && Math.abs(G.scrollTop - Se) > 1) return;
      const _ = E.getBoundingClientRect().top - (G.getBoundingClientRect().top + he.value);
      Math.abs(_) > 1 && (G.scrollTop += _), Se = G.scrollTop, ke();
    }
    function Le() {
      const E = N?.proxy?.$el;
      Ne.value = E?.clientWidth || 0, we.value = ve.value?.clientWidth || 0, ke();
    }
    e.onMounted(() => {
      const E = N?.proxy?.$el;
      E && (G = Dt(E), !(typeof ResizeObserver > "u") && (R = new ResizeObserver(() => Le()), R.observe(E), G && R.observe(G), Z = G ? Dt(G) : null, G?.addEventListener("scroll", ke, { passive: !0 }), Z?.addEventListener("scroll", ke, { passive: !0 }), window.addEventListener("resize", Le), Le(), e.nextTick(Ee)));
    }), e.watch([be, u, v, () => n.stickyTop], () => {
      e.nextTick(() => {
        ve.value && R && R.observe(ve.value), Le(), e.nextTick(Ee);
      });
    }, { flush: "post" }), e.onBeforeUnmount(() => {
      R?.disconnect(), R = null, G?.removeEventListener("scroll", ke), Z?.removeEventListener("scroll", ke), window.removeEventListener("resize", Le);
    });
    function U(E = "") {
      c.value.push({ id: `new-${Date.now().toString(36)}-${c.value.length}`, deptId: E, title: "", standard: "", due: "" }), d.value = !0;
    }
    const Y = e.ref(""), ue = e.computed(() => {
      const E = /* @__PURE__ */ new Map();
      c.value.forEach((q, re) => {
        const pe = q.deptId || "";
        let Ve = E.get(pe);
        if (!Ve) {
          const Je = pe ? w(pe) : null;
          Ve = {
            key: pe,
            name: pe ? C(pe) : t.t("未选部门"),
            lead: Je ? Je.remembered ? t.t("默认下发：{name}（上次选的）", { name: Je.name }) : t.t("默认下发：{name}", { name: Je.name }) : t.t("没有默认下发人，请逐项选人"),
            warn: !1,
            rows: []
          }, E.set(pe, Ve);
        }
        Ve.rows.push({ x: q, i: re }), (!q.deptId || !q.title.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(q.due || "") || !q.assigneeId && o.value.depts.length && !T(q.deptId)) && (Ve.warn = !0);
      });
      const _ = [...E.values()];
      return [..._.filter((q) => q.key), ..._.filter((q) => !q.key)];
    }), $e = e.computed(() => Y.value ? ue.value.filter((E) => (E.key || "-") === Y.value) : ue.value);
    e.watch(ue, (E) => {
      Y.value && !E.some((_) => (_.key || "-") === Y.value) && (Y.value = "");
    });
    function Ce(E) {
      c.value.splice(E, 1), d.value = !0;
    }
    async function F() {
      if (!(!g.value.length || k.value)) {
        k.value = "owner", S.value = "";
        try {
          const E = [...g.value];
          await ae("meeting.plan.owner", { id: p.value.id, ownerIds: E }), m.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: E.map((_) => L(_)).join(t.t("、")) })), r("changed");
        } catch (E) {
          S.value = de.errorMessage(E);
        } finally {
          k.value = "";
        }
      }
    }
    async function X(E = !1) {
      if (h.value = !0, se.value.length)
        return S.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      k.value = "save", S.value = "";
      try {
        return await ae("meeting.plan.save", { id: p.value.id, items: c.value.map((_) => ({ ..._, title: _.title.trim(), standard: _.standard.trim() })), summary: a.value }), d.value = !1, i.value = !1, $.value = [], M.value = !1, ee = Date.now() + 5e3, Ot(p.value.id), E || m.success(t.t("方案已保存")), r("changed"), !0;
      } catch (_) {
        return S.value = de.errorMessage(_), !1;
      } finally {
        k.value = "";
      }
    }
    async function y() {
      if (h.value = !0, se.value.length) {
        S.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (await Ge(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: c.value.length })) && !(d.value && !await X(!0))) {
        k.value = "confirm", S.value = "";
        try {
          await ae("meeting.plan.confirm", { id: p.value.id }), m.success(t.t("方案已确认，任务已下发")), r("changed");
        } catch (E) {
          S.value = de.errorMessage(E);
        } finally {
          k.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        o.value = await et();
      } catch (E) {
        S.value = de.errorMessage(E);
      }
    }), (E, _) => (e.openBlock(), e.createElementBlock("section", yd, [
      u.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", Ed, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(E.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Nd,
              e.toDisplayString(E.$t("生成于 {t}", { t: e.unref(He)(u.value.generatedAt) })),
              1
              /* TEXT */
            ),
            _[11] || (_[11] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["ss-chip", P.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(P.value.length ? E.$t("任务负责人：{name}", { name: te.value }) : E.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            u.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              Vd,
              e.toDisplayString(E.$t("{t} 已确认", { t: e.unref(He)(u.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          H.value ? (e.openBlock(), e.createElementBlock("div", hd, [
            _[12] || (_[12] = e.createElementVNode(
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
              e.toDisplayString(p.value.status === "pending_owner" ? E.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : E.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(yt, {
              values: g.value,
              "onUpdate:values": _[0] || (_[0] = (q) => g.value = q),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: o.value,
              "aria-label": E.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !g.value.length || ne.value || !!k.value,
              "data-test": "mm-plan-owner-save",
              onClick: F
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
                e.toDisplayString(E.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, bd)
          ])) : p.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", _d, [
            _[13] || (_[13] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(E.$t("等待主持人 {name} 指定任务负责人", { name: L(p.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : p.value.status === "plan_confirm" && !l.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", Bd, [
            _[14] || (_[14] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(E.$t("等待任务负责人 {name} 确认方案", { name: te.value })),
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
              ref: I,
              class: e.normalizeClass(["mm-plan__work", { split: be.value }]),
              style: e.normalizeStyle(Ae.value)
            },
            [
              v.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
                "aside",
                {
                  key: 0,
                  ref_key: "sideEl",
                  ref: ie,
                  class: "mm-plan__side",
                  "data-test": "mm-plan-side"
                },
                null,
                512
                /* NEED_PATCH */
              )), [
                [e.vShow, be.value]
              ]) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "div",
                {
                  ref_key: "mainEl",
                  ref: ve,
                  class: e.normalizeClass(["mm-plan__main", { compact: ze.value }])
                },
                [
                  e.createCommentVNode(" 方案概述 "),
                  e.createElementVNode(
                    "div",
                    {
                      class: e.normalizeClass(["mm-plan__summary", { flash: O.value }]),
                      "data-test": "mm-plan-summary"
                    },
                    [
                      e.createElementVNode("div", wd, [
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(E.$t("方案概述")),
                          1
                          /* TEXT */
                        ),
                        v.value && !i.value ? (e.openBlock(), e.createElementBlock(
                          "button",
                          {
                            key: 0,
                            type: "button",
                            class: "ss-link",
                            onClick: _[1] || (_[1] = (q) => i.value = !0)
                          },
                          e.toDisplayString(E.$t("编辑")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      i.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
                        "textarea",
                        {
                          key: 0,
                          "onUpdate:modelValue": _[2] || (_[2] = (q) => a.value = q),
                          rows: "6",
                          class: "mm-plan__textarea",
                          onInput: _[3] || (_[3] = (q) => d.value = !0)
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
                            innerHTML: e.unref(jt.renderMarkdown)(a.value)
                          }, null, 8, Sd)
                        ],
                        2112
                        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        "p",
                        Dd,
                        e.toDisplayString(E.$t("（没有概述）")),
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
                      e.toDisplayString(E.$t("任务清单 · {n} 项", { n: c.value.length })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      Td,
                      e.toDisplayString(E.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，部门没有负责人时默认是上次给这个部门选的人，可以改成任何人")),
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
                    "aria-label": E.$t("按部门查看"),
                    "data-test": "mm-plan-depts"
                  }, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "tab",
                      class: e.normalizeClass(["mm-plan__dtab", { on: !Y.value }]),
                      "aria-selected": !Y.value,
                      "data-test": "mm-plan-dtab-all",
                      onClick: _[4] || (_[4] = (q) => Y.value = "")
                    }, [
                      e.createTextVNode(
                        e.toDisplayString(E.$t("全部")),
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
                      e.renderList(ue.value, (q) => (e.openBlock(), e.createElementBlock("button", {
                        key: q.key || "-",
                        type: "button",
                        role: "tab",
                        class: e.normalizeClass(["mm-plan__dtab", { on: Y.value === (q.key || "-") }]),
                        "aria-selected": Y.value === (q.key || "-"),
                        "data-test": `mm-plan-dtab-${q.key || "none"}`,
                        onClick: (re) => Y.value = q.key || "-"
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(q.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          Ld,
                          e.toDisplayString(q.rows.length),
                          1
                          /* TEXT */
                        ),
                        v.value && q.warn ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "dot",
                          title: E.$t("这个部门还有没填完的任务")
                        }, null, 8, jd)) : e.createCommentVNode("v-if", !0)
                      ], 10, Ad))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ], 8, Id)) : e.createCommentVNode("v-if", !0),
                  c.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Fd,
                    e.toDisplayString(E.$t("AI 没有从决议里拆出任务")),
                    1
                    /* TEXT */
                  )),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList($e.value, (q) => (e.openBlock(), e.createElementBlock("section", {
                      key: q.key || "-",
                      class: "mm-plan__dcard",
                      "data-test": `mm-plan-dept-${q.key || "none"}`
                    }, [
                      e.createElementVNode("header", Ud, [
                        e.createElementVNode(
                          "span",
                          Pd,
                          e.toDisplayString(q.name.slice(0, 1)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "b",
                          null,
                          e.toDisplayString(q.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          Rd,
                          e.toDisplayString(E.$t("{n} 项", { n: q.rows.length })),
                          1
                          /* TEXT */
                        ),
                        _[16] || (_[16] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        q.key ? (e.openBlock(), e.createElementBlock(
                          "span",
                          qd,
                          e.toDisplayString(q.lead),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        v.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-plan-add-${q.key || "none"}`,
                          onClick: (re) => U(q.key)
                        }, [
                          _[15] || (_[15] = e.createElementVNode(
                            "i",
                            { class: "ri-add-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(E.$t("加一项")),
                            1
                            /* TEXT */
                          )
                        ], 8, Hd)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Kd, [
                        e.createElementVNode(
                          "table",
                          {
                            class: e.normalizeClass(["ss-table mm-plan__table", { edit: v.value }])
                          },
                          [
                            e.createElementVNode("colgroup", null, [
                              _[17] || (_[17] = e.createElementVNode(
                                "col",
                                { class: "c-no" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              _[18] || (_[18] = e.createElementVNode(
                                "col",
                                null,
                                null,
                                -1
                                /* CACHED */
                              )),
                              _[19] || (_[19] = e.createElementVNode(
                                "col",
                                { class: "c-to" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              _[20] || (_[20] = e.createElementVNode(
                                "col",
                                { class: "c-due" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              _[21] || (_[21] = e.createElementVNode(
                                "col",
                                null,
                                null,
                                -1
                                /* CACHED */
                              )),
                              v.value ? (e.openBlock(), e.createElementBlock("col", Wd)) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode("thead", null, [
                              e.createElementVNode("tr", null, [
                                _[22] || (_[22] = e.createElementVNode(
                                  "th",
                                  null,
                                  "#",
                                  -1
                                  /* CACHED */
                                )),
                                e.createElementVNode(
                                  "th",
                                  null,
                                  e.toDisplayString(E.$t("执行事项")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "th",
                                  null,
                                  e.toDisplayString(E.$t("下发给")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "th",
                                  null,
                                  e.toDisplayString(E.$t("完成时间")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode(
                                  "th",
                                  null,
                                  e.toDisplayString(E.$t("交付标准")),
                                  1
                                  /* TEXT */
                                ),
                                v.value ? (e.openBlock(), e.createElementBlock("th", Gd)) : e.createCommentVNode("v-if", !0)
                              ])
                            ]),
                            e.createElementVNode("tbody", null, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(q.rows, (re) => (e.openBlock(), e.createElementBlock("tr", {
                                  key: re.x.id,
                                  class: e.normalizeClass({ flash: le.value.has(re.x.id) }),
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
                                    v.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                                      key: 0,
                                      "onUpdate:modelValue": (pe) => re.x.title = pe,
                                      type: "text",
                                      class: "wide",
                                      placeholder: E.$t("执行事项"),
                                      onInput: _[5] || (_[5] = (pe) => d.value = !0)
                                    }, null, 40, Qd)), [
                                      [e.vModelText, re.x.title]
                                    ]) : (e.openBlock(), e.createElementBlock(
                                      "span",
                                      Xd,
                                      e.toDisplayString(re.x.title),
                                      1
                                      /* TEXT */
                                    )),
                                    V(re.x.decisionId) ? (e.openBlock(), e.createElementBlock(
                                      "small",
                                      Zd,
                                      e.toDisplayString(E.$t("来自决议 {n}", { n: V(re.x.decisionId) })),
                                      1
                                      /* TEXT */
                                    )) : e.createCommentVNode("v-if", !0)
                                  ]),
                                  e.createElementVNode("td", em, [
                                    v.value ? (e.openBlock(), e.createElementBlock(
                                      e.Fragment,
                                      { key: 0 },
                                      [
                                        e.createCommentVNode(" 不选 = 部门默认下发人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                                        e.createVNode(yt, {
                                          "model-value": re.x.assigneeId || "",
                                          people: o.value,
                                          pinned: z(re.x.deptId),
                                          "pinned-label": E.$t("本部门"),
                                          placeholder: w(re.x.deptId) ? w(re.x.deptId).remembered ? E.$t("默认：{name}（上次选的）", { name: w(re.x.deptId).name }) : E.$t("默认：{name}", { name: w(re.x.deptId).name }) : E.$t("选择下发给谁"),
                                          "aria-label": E.$t("下发给"),
                                          clearable: "",
                                          "data-test": `mm-plan-to-${re.i}`,
                                          "onUpdate:modelValue": (pe) => f(re.x, pe)
                                        }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                                        re.x.deptId && !re.x.assigneeId && !T(re.x.deptId) && o.value.depts.length ? (e.openBlock(), e.createElementBlock(
                                          "small",
                                          tm,
                                          e.toDisplayString(E.$t("部门没有负责人，请选人")),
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
                                        B(re.x) ? (e.openBlock(), e.createElementBlock(
                                          "span",
                                          lm,
                                          e.toDisplayString(B(re.x)),
                                          1
                                          /* TEXT */
                                        )) : re.x.deptId ? (e.openBlock(), e.createElementBlock("span", {
                                          key: 1,
                                          class: "mm-plan__warn",
                                          title: E.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                                        }, e.toDisplayString(E.$t("部门没有负责人")), 9, nm)) : (e.openBlock(), e.createElementBlock("span", am, "-"))
                                      ],
                                      64
                                      /* STABLE_FRAGMENT */
                                    ))
                                  ]),
                                  e.createElementVNode("td", om, [
                                    v.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                                      key: 0,
                                      "onUpdate:modelValue": (pe) => re.x.due = pe,
                                      type: "date",
                                      "aria-label": E.$t("完成时间"),
                                      "data-test": `mm-plan-due-${re.i}`,
                                      onChange: _[6] || (_[6] = (pe) => d.value = !0)
                                    }, null, 40, sm)), [
                                      [e.vModelText, re.x.due]
                                    ]) : (e.openBlock(), e.createElementBlock(
                                      "span",
                                      {
                                        key: 1,
                                        class: e.normalizeClass(["mm-plan__due", { late: re.x.due && re.x.due < e.unref(D) }])
                                      },
                                      e.toDisplayString(re.x.due || "-"),
                                      3
                                      /* TEXT, CLASS */
                                    )),
                                    v.value && re.x.due && re.x.due < e.unref(D) ? (e.openBlock(), e.createElementBlock(
                                      "small",
                                      rm,
                                      e.toDisplayString(E.$t("早于今天")),
                                      1
                                      /* TEXT */
                                    )) : e.createCommentVNode("v-if", !0)
                                  ]),
                                  e.createElementVNode("td", im, [
                                    v.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                                      key: 0,
                                      "onUpdate:modelValue": (pe) => re.x.standard = pe,
                                      type: "text",
                                      class: "wide",
                                      placeholder: E.$t("交付标准"),
                                      onInput: _[7] || (_[7] = (pe) => d.value = !0)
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
                                  v.value ? (e.openBlock(), e.createElementBlock("td", mm, [
                                    e.createCommentVNode(" 换部门：这一项会挪到对应部门的卡片里 "),
                                    e.withDirectives(e.createElementVNode("select", {
                                      "onUpdate:modelValue": (pe) => re.x.deptId = pe,
                                      "aria-label": E.$t("责任部门"),
                                      title: E.$t("换部门"),
                                      onChange: _[8] || (_[8] = (pe) => d.value = !0)
                                    }, [
                                      e.createElementVNode(
                                        "option",
                                        pm,
                                        e.toDisplayString(E.$t("选择部门")),
                                        1
                                        /* TEXT */
                                      ),
                                      (e.openBlock(!0), e.createElementBlock(
                                        e.Fragment,
                                        null,
                                        e.renderList(o.value.depts, (pe) => (e.openBlock(), e.createElementBlock("option", {
                                          key: pe.id,
                                          value: pe.id
                                        }, e.toDisplayString(pe.name), 9, vm))),
                                        128
                                        /* KEYED_FRAGMENT */
                                      ))
                                    ], 40, um), [
                                      [e.vModelSelect, re.x.deptId]
                                    ]),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link mm-plan__del",
                                      title: E.$t("删除这项任务"),
                                      onClick: (pe) => Ce(re.i)
                                    }, [..._[23] || (_[23] = [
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
                  v.value ? (e.openBlock(), e.createElementBlock(
                    "div",
                    {
                      key: 2,
                      ref_key: "dockEl",
                      ref: x,
                      class: "mm-plan__dock",
                      "data-test": "mm-plan-dock"
                    },
                    [
                      M.value ? (e.openBlock(), e.createElementBlock("p", gm, [
                        _[24] || (_[24] = e.createElementVNode(
                          "i",
                          { class: "ri-refresh-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(E.$t("方案刚被别的任务负责人改过并保存了。你这里还有没保存的修改，继续保存会盖掉对方的版本。")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            "data-test": "mm-plan-stale-reset",
                            onClick: A
                          },
                          e.toDisplayString(E.$t("放弃我的修改，看最新的")),
                          1
                          /* TEXT */
                        )
                      ])) : e.createCommentVNode("v-if", !0),
                      (e.openBlock(), e.createBlock(e.Teleport, {
                        to: ie.value,
                        disabled: !be.value || !ie.value
                      }, [
                        (e.openBlock(), e.createBlock(fd, {
                          key: p.value.id,
                          layout: be.value ? "panel" : "dock",
                          "meeting-id": p.value.id,
                          items: c.value,
                          summary: a.value,
                          "can-undo": J.value,
                          onApply: me,
                          onUndo: j
                        }, null, 8, ["layout", "meeting-id", "items", "summary", "can-undo"]))
                      ], 8, ["to", "disabled"])),
                      se.value.length && h.value ? (e.openBlock(), e.createElementBlock("ul", fm, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(se.value, (q) => (e.openBlock(), e.createElementBlock(
                            "li",
                            { key: q },
                            e.toDisplayString(q),
                            1
                            /* TEXT */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])) : e.createCommentVNode("v-if", !0),
                      S.value ? (e.openBlock(), e.createElementBlock("p", ym, [
                        _[25] || (_[25] = e.createElementVNode(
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
                      e.createElementVNode("div", $m, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-btn sm",
                          "data-test": "mm-plan-add",
                          onClick: _[9] || (_[9] = (q) => U(Y.value && Y.value !== "-" ? Y.value : ""))
                        }, [
                          _[26] || (_[26] = e.createElementVNode(
                            "i",
                            { class: "ri-add-line" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          e.createTextVNode(
                            e.toDisplayString(E.$t("添加任务")),
                            1
                            /* TEXT */
                          )
                        ]),
                        _[28] || (_[28] = e.createElementVNode(
                          "span",
                          { class: "grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        d.value ? (e.openBlock(), e.createElementBlock("span", Em, [
                          _[27] || (_[27] = e.createElementVNode(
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
                            e.toDisplayString(E.$t("有没保存的修改")),
                            1
                            /* TEXT */
                          )
                        ])) : e.createCommentVNode("v-if", !0),
                        d.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-link",
                          disabled: !!k.value,
                          "data-test": "mm-plan-discard",
                          onClick: A
                        }, e.toDisplayString(E.$t("放弃修改")), 9, Nm)) : e.createCommentVNode("v-if", !0),
                        d.value ? (e.openBlock(), e.createElementBlock("button", {
                          key: 2,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!k.value,
                          "data-test": "mm-plan-save",
                          onClick: _[10] || (_[10] = (q) => X())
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
                            e.toDisplayString(E.$t("保存修改")),
                            1
                            /* TEXT */
                          )
                        ], 8, Vm)) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-btn primary",
                          disabled: !!k.value,
                          "data-test": "mm-plan-confirm",
                          onClick: y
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
                            e.toDisplayString(E.$t("确认方案并下发")),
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
        $d,
        e.toDisplayString(E.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      S.value && !(u.value && v.value) ? (e.openBlock(), e.createElementBlock("p", bm, [
        _[29] || (_[29] = e.createElementVNode(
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
}, Am = { class: "mm-dt__procbar" }, Lm = { class: "mm-dt__inforow" }, jm = { class: "mm-dt__info" }, Fm = { key: 0 }, Om = {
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
}, $u = ["title"], Eu = {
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
}, Au = { class: "ss-table" }, Lu = { class: "num" }, ju = { class: "num" }, Fu = ["disabled", "data-test", "onClick"], Ou = {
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
}, $l = 12, Zu = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role", "wide"],
  setup(l, { expose: s, emit: n }) {
    const r = l, m = n, o = Be.useNotificationStore(), c = je.useDialog(), a = e.ref(null), d = e.ref(""), i = e.ref(""), h = {
      generate: t.t("AI 正在按纪要拆解执行方案，通常要半分钟左右"),
      approve: t.t("正在定稿并通知参会人"),
      pick: t.t("正在上传文件"),
      reprocess: t.t("正在准备重新转写"),
      retry: t.t("正在重新开始处理"),
      exportAudio: t.t("正在导出录音")
    }, g = e.ref(0);
    let k = null;
    e.watch(i, (F) => {
      if (k && clearInterval(k), k = null, g.value = 0, !F) return;
      const X = Date.now();
      k = setInterval(() => {
        g.value = Math.floor((Date.now() - X) / 1e3);
      }, 1e3);
    });
    const S = e.computed(() => {
      const F = i.value ? h[i.value] : "";
      return F && g.value >= 2 ? t.t("{text}…已等 {n} 秒", { text: F, n: g.value }) : "";
    }), D = e.ref("minutes"), p = e.ref(""), u = e.ref(0), v = e.ref(null), H = e.ref(Date.now()), L = e.ref(0), C = e.computed(() => a.value?.meeting), w = e.computed(() => ye.value?.me?.person?.id), T = e.computed(() => ye.value?.settings?.confirmTimeoutHours ?? 24), z = e.computed(() => Ql(C.value.status)), B = e.computed(() => St[C.value.status] || "muted"), f = e.computed(() => {
      const F = C.value.status;
      return F === "pending_confirm" && a.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: a.value.confirm.done, b: a.value.confirm.total }) : At[F];
    }), V = e.computed(() => v.value?.stage || C.value.process?.stage || "extract"), $ = e.computed(() => Math.max(0, Math.min(100, Math.round(v.value?.progress ?? C.value.process?.progress ?? 0)))), M = e.computed(() => C.value.confirmations.find((F) => F.personId === w.value)), W = e.computed(() => C.value.files.some((F) => (F.kind === "audio" || F.kind === "video") && !!F.path)), oe = e.computed(() => !!a.value?.my.isHost && a.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(C.value.status) && W.value), ee = (F) => F && a.value?.names[F]?.name || "", A = e.computed(() => {
      const F = [...new Set(C.value.files.map((X) => X.kind))].map((X) => sl[X]).join(" / ");
      return F ? `${Rt[C.value.source]} ${F}` : Rt[C.value.source];
    }), b = e.computed(() => {
      const F = C.value.attendeeIds;
      return [...F.filter((X) => X === C.value.hostId), ...F.filter((X) => X !== C.value.hostId)];
    }), P = e.computed(() => b.value.length > $l ? b.value.slice(0, $l - 1) : b.value), te = e.computed(() => b.value.slice(P.value.length)), ne = e.computed(() => {
      const F = a.value?.confirm;
      return F?.total ? F.done >= F.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: F.done, b: F.total }) : "";
    });
    function se(F) {
      return !!a.value?.my.isHost && a.value.projectStatus === "active" && C.value.status === "pending_confirm" && F.status === "pending" && !!a.value.names[F.personId]?.left;
    }
    const le = e.computed(() => {
      const F = a.value;
      if (!F?.my.isHost || F.projectStatus !== "active" || F.meeting.status !== "pending_confirm") return "";
      const X = F.meeting.confirmations.filter((y) => y.status === "pending" && F.names[y.personId]?.left).map((y) => ee(y.personId));
      return X.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: X.join(t.t("、")) }) : "";
    }), O = e.computed(() => {
      const F = a.value, X = F?.disputes || 0;
      return !X || !F ? "" : F.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: X }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: X });
    }), ce = e.computed(() => {
      const F = a.value?.meeting.process;
      return !F?.restoredAt || a.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: Te(F.error, t.t("未知原因")) });
    });
    function N(F) {
      return C.value.segments.filter((X) => Ze(C.value, X.speakerLabel) === F).length;
    }
    function Q(F) {
      return F.objection ? "warn" : F.status === "done" ? "ok" : F.status === "cancelled" ? "muted" : F.status === "to_accept" ? "brand" : "muted";
    }
    const K = e.computed(() => {
      if (!a.value) return [];
      const F = a.value.confirm, X = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: F?.total ? `${F.done}/${F.total}` : "" },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (C.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(C.value.status)) && X.push({ key: "plan", title: t.t("执行方案") }), (C.value.status === "dispatched" || a.value?.tasks.length) && X.push({ key: "tasks", title: t.t("关联任务"), extra: a.value?.tasks.length ? String(a.value.tasks.length) : "" }), X;
    });
    e.watch(K, (F) => {
      F.length && !F.some((X) => X.key === D.value) && (D.value = "minutes");
    });
    const me = e.ref(!1), J = e.computed(() => !!a.value && a.value.my.isHost && a.value.projectStatus === "active" && (a.value.meeting.status === "pending_confirm" || a.value.meeting.status === "pending_review"));
    e.watch(() => a.value?.meeting.status, (F, X) => {
      !me.value || !X || F === X || (X === "pending_assign" || !(F === "pending_confirm" || F === "pending_review")) && (me.value = !1);
    }), e.watch(() => r.meetingId, () => {
      me.value = !1;
    });
    const j = e.computed(() => {
      const F = I.value;
      return !F || !J.value ? F : { ...F, actions: [...F.actions, { key: "openSpeakers", label: t.t("更正发言人"), kind: "plain" }] };
    }), I = e.computed(() => {
      const F = a.value;
      if (!F) return null;
      const X = F.meeting, y = F.my, E = ee(X.hostId), _ = F.projectStatus !== "active", q = (pe, Ve, Je = "primary") => _ ? [] : [{ key: pe, label: Ve, kind: Je }], re = (pe, Ve) => ({ tone: "muted", icon: "ri-time-line", title: pe, desc: Ve, actions: [] });
      switch (X.status) {
        case "pending_upload":
          return y.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: q("pick", t.t("选择文件")) } : re(t.t("等待主持人 {name} 上传会议文件", { name: E }));
        case "processing": {
          const pe = F.queue?.ahead || 0, Ve = y.isHost && F.can?.cancel ? q("cancel", t.t("取消处理"), "plain") : [];
          return X.process?.queued || pe > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, pe) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: Ve } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: it[V.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: Ve };
        }
        case "failed":
          return y.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: Te(X.process?.error), actions: q("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: E }), desc: Te(X.process?.error), actions: [] };
        case "pending_assign": {
          const pe = X.speakers.filter((Ve) => !Ve.personId && !Ve.kind).length;
          return y.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: pe }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: q("openSpeakers", t.t("指认发言人")) } : re(t.t("等待主持人 {name} 指认发言人", { name: E }));
        }
        case "pending_confirm": {
          const pe = F.confirm;
          if (M.value?.status === "pending") {
            const Ve = X.segments.filter((el) => y.myLabels.includes(el.speakerLabel) || Ze(X, el.speakerLabel) === w.value).length, Je = M.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: M.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: Je ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: Ve }), desc: Je || t.t("在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」"), actions: q("confirm", t.t("确认我的发言")) };
          }
          return M.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: pe.done, b: pe.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: pe.done, b: pe.total }), desc: y.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: D.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return y.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: F.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: q("approve", t.t("审核通过")) } : re(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: E }));
        case "finalized":
          return y.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: X.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: X.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: _ ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : re(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: E }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: X.finalizedAt ? t.t("纪要于 {t} 定稿", { t: He(X.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return y.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: D.value === "plan" ? [] : q("goPlan", t.t("去指定")) } : re(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: E }));
        case "plan_confirm":
          return y.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: D.value === "plan" ? [] : q("goPlan", t.t("去确认方案")) } : re(t.t("等待任务负责人 {name} 确认方案", { name: (X.plan?.ownerIds?.length ? X.plan.ownerIds : X.plan?.ownerId ? [X.plan.ownerId] : []).map((pe) => ee(pe)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: F.tasks.length || X.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: D.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function x() {
      const F = r.meetingId;
      try {
        const X = await ae("meeting.get", { id: F });
        if (F !== r.meetingId) return;
        a.value = X, d.value = "", X?.meeting?.status !== "processing" && (v.value = null);
      } catch (X) {
        d.value = de.errorMessage(X);
      }
    }
    function ie() {
      x(), m("changed");
    }
    let ve = null;
    function Ne() {
      ve && clearTimeout(ve), ve = setTimeout(() => {
        ve = null, x();
      }, 300);
    }
    async function we(F) {
      if (!(!a.value || i.value)) {
        i.value = "exportAudio", d.value = "";
        try {
          const X = await ae("meeting.exportAudio", { id: a.value.meeting.id, ...F ? { fileId: F } : {} });
          X && o.success(t.t("已导出：{name}", { name: X.name }));
        } catch (X) {
          d.value = de.errorMessage(X), o.error(de.errorMessage(X));
        } finally {
          i.value = "";
        }
      }
    }
    async function he(F) {
      i.value = "approve", d.value = "", D.value = "minutes";
      try {
        const X = await ae("meeting.minutes.reorganize", { id: F });
        o.success(X?.note || t.t("纪要已重新整理，请核对后再审核通过")), await x(), m("changed");
      } catch (X) {
        d.value = de.errorMessage(X), o.error(de.errorMessage(X));
      } finally {
        i.value = "";
      }
    }
    async function De(F) {
      if (F === "goPlan") {
        D.value = "plan";
        return;
      }
      if (F === "goTasks") {
        D.value = "tasks";
        return;
      }
      if (F === "openSpeakers") {
        me.value = !0;
        return;
      }
      if (F === "goConfirm") {
        Se("confirm");
        return;
      }
      if (!a.value || i.value) return;
      const X = a.value.meeting.id, y = a.value.my.confirmRev;
      if (F === "approve") {
        if (a.value.meeting.minutesStale) {
          const E = await Oo();
          if (E === null) return;
          if (E === "reorganize") {
            await he(X);
            return;
          }
        } else if (!await Ge(t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) return;
      }
      if (!(F === "none" && !await Ge(t.t("确定无需生成任务？会议将直接结束。"))) && !(F === "reprocess" && !await Ge(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(F === "cancel" && !await Ge(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        i.value = F, d.value = "";
        try {
          F === "pick" ? await ae("meeting.pickFiles", { id: X }) && o.success(t.t("文件已上传，开始处理")) : F === "retry" ? await ae("meeting.retry", { id: X }) : F === "reprocess" ? (await ae("meeting.reprocess", { id: X }), o.success(t.t("已开始重新转写"))) : F === "cancel" ? (await ae("meeting.process.cancel", { id: X }), o.success(t.t("已取消处理"))) : F === "confirm" ? (await ae("meeting.confirm", { id: X, ...typeof y == "number" ? { rev: y } : {} }), o.success(t.t("已确认你的发言"))) : F === "approve" ? (await ae("meeting.review.approve", { id: X }), o.success(t.t("纪要已定稿，已通知参会人"))) : F === "generate" ? (await ae("meeting.decide", { id: X, decision: "generate" }), o.success(t.t("执行方案已生成，下一步指定任务负责人")), D.value = "plan") : F === "none" && await ae("meeting.decide", { id: X, decision: "none" }), await x(), m("changed");
        } catch (E) {
          if (d.value = de.errorMessage(E), o.error(de.errorMessage(E)), F === "confirm") {
            const _ = de.errorMessage(E);
            x().then(() => {
              d.value = _;
            });
          }
        } finally {
          i.value = "";
        }
      }
    }
    async function fe(F, X) {
      if (!a.value || i.value) return;
      const y = ee(F), E = await c.prompt({
        title: X === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: X === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: y }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: y }),
        confirmLabel: X === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (E !== null) {
        i.value = "proxy", d.value = "";
        try {
          await ae("meeting.confirm.proxy", { id: a.value.meeting.id, personId: F, mode: X, note: E.trim() }), o.success(X === "skip" ? t.t("已跳过 {name}", { name: y }) : t.t("已代 {name} 确认", { name: y })), await x(), m("changed");
        } catch (_) {
          d.value = de.errorMessage(_);
        } finally {
          i.value = "";
        }
      }
    }
    let be = !1, ze = !1;
    e.watch(() => r.focus?.seq, () => {
      const F = r.focus;
      if (!F) return;
      const X = ["minutes", "confirm", "files", "plan", "tasks"], y = (_) => _ === "transcript" ? "confirm" : _ && X.includes(_) ? _ : null, E = y(F.tab) ?? y(F.anchor);
      E && (D.value = E, be = !0), F.anchor && !y(F.anchor) && (D.value = "confirm", be = !0, p.value = F.anchor, u.value = F.seq);
    }, { immediate: !0 }), e.watch(a, (F) => {
      !F || ze || (ze = !0, !be && (D.value = F.meeting.status === "pending_confirm" && M.value?.status === "pending" ? "confirm" : "minutes"));
    }), e.watch(() => r.meetingId, () => {
      ze = !1, be = !1;
    });
    function Se(F) {
      D.value = F, be = !0;
    }
    const Ae = e.computed(() => D.value === "plan" && !!a.value && a.value.meeting.status === "plan_confirm" && !!a.value.my.isPlanOwner);
    e.watch(Ae, (F) => m("wide", F), { immediate: !0 });
    const R = e.ref(!1), G = e.computed(() => Ae.value && R.value), Z = e.ref(null), ke = e.ref(null), Ee = e.ref(0), Le = e.ref(0), U = e.computed(() => Ee.value ? { "--mm-dt-head-h": `${Ee.value}px` } : void 0);
    let Y = null;
    function ue() {
      Ee.value = Math.floor(Z.value?.getBoundingClientRect().height ?? 0), Le.value = Math.ceil(ke.value?.getBoundingClientRect().height ?? 0);
    }
    e.watch([Z, ke], ([F, X]) => {
      Y?.disconnect(), Y = null, ue(), !(typeof ResizeObserver > "u") && (Y = new ResizeObserver(ue), F && Y.observe(F), X && Y.observe(X));
    }, { flush: "post" }), e.onBeforeUnmount(() => {
      Y?.disconnect(), Y = null;
    }), e.watch(() => gn(a.value, w.value), (F) => {
      F && m("role", F);
    }, { immediate: !0 });
    let $e = null;
    e.watch(() => a.value?.meeting.status === "processing", (F) => {
      F && !$e && ($e = setInterval(() => {
        H.value = Date.now();
      }, 1e3)), !F && $e && (clearInterval($e), $e = null);
    }, { immediate: !0 });
    let Ce = null;
    return e.onMounted(() => {
      x(), Ce = We((F) => {
        if (F?.type === "changed") {
          (F.scope === "all" || F.scope === "meeting" && (!F.id || F.id === r.meetingId)) && Ne();
          return;
        }
        F?.type !== "process" || F.meetingId !== r.meetingId || (v.value = { stage: F.stage, progress: F.progress, text: F.text, at: Date.now() }, H.value = Date.now(), (F.stage === "done" || a.value && a.value.meeting.status !== "processing") && x());
      });
    }), e.onBeforeUnmount(() => {
      Ce?.(), ve && clearTimeout(ve), $e && clearInterval($e), k && clearInterval(k);
    }), s({ refresh: x }), (F, X) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-dt", { "mm-dt--tabs-stuck": G.value }]),
        style: e.normalizeStyle(U.value),
        "data-test": "mm-meeting-detail"
      },
      [
        d.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Dm, [
          X[9] || (X[9] = e.createElementVNode(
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
              onClick: x
            },
            e.toDisplayString(F.$t("重试")),
            1
            /* TEXT */
          )
        ])) : a.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Cm, [
          X[10] || (X[10] = e.createElementVNode(
            "i",
            { class: "ri-loader-4-line spin" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(F.$t("正在加载会议…")),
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
                ref: Z,
                class: "mm-dt__sticky",
                "data-test": "mm-meeting-steps"
              },
              [
                e.createElementVNode("div", Tm, [
                  e.createElementVNode(
                    "h3",
                    null,
                    e.toDisplayString(C.value.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["ss-chip", B.value]),
                      "data-test": "mm-meeting-status"
                    },
                    e.toDisplayString(f.value),
                    3
                    /* TEXT, CLASS */
                  ),
                  X[12] || (X[12] = e.createElementVNode(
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
                      e.renderList(e.unref(bl), (y, E) => (e.openBlock(), e.createElementBlock("li", {
                        key: y.key,
                        class: e.normalizeClass({ done: E < z.value || C.value.status === "dispatched" && E === z.value, cur: E === z.value && C.value.status !== "dispatched", bad: E === z.value && C.value.status === "failed" }),
                        "data-test": `mm-step-${y.key}`
                      }, [
                        X[11] || (X[11] = e.createElementVNode(
                          "i",
                          { class: "mm-steps__dot" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(y.label),
                          1
                          /* TEXT */
                        )
                      ], 10, Mm))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])
                ]),
                C.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", zm, [
                  e.createElementVNode("span", Am, [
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
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(F.$t("处理中 · {stage} {p}%", { stage: e.unref(it)[V.value], p: $.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0)
              ],
              512
              /* NEED_PATCH */
            ),
            e.createElementVNode("div", Lm, [
              e.createElementVNode("p", jm, [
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
                  e.toDisplayString(e.unref(He)(C.value.time)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(F.$t("主持人 {name}", { name: ee(C.value.hostId) })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(A.value),
                  1
                  /* TEXT */
                ),
                C.value.durationSec ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Fm,
                  e.toDisplayString(e.unref(an)(C.value.durationSec)),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createCommentVNode(" 参会人（2026-12-02 从右栏挪到基本信息这一行）：主持人排第一、带圈；多了收成「+N」 "),
              e.createElementVNode("div", Om, [
                e.createElementVNode("span", Um, [
                  e.createTextVNode(
                    e.toDisplayString(F.$t("参会人 {n}", { n: C.value.attendeeIds.length })),
                    1
                    /* TEXT */
                  ),
                  ne.value ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Pm,
                    " · " + e.toDisplayString(ne.value),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("span", {
                  class: "mm-avatars",
                  role: "list",
                  "aria-label": F.$t("参会人")
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(P.value, (y) => (e.openBlock(), e.createElementBlock("span", {
                      key: y,
                      role: "listitem",
                      class: e.normalizeClass(["mm-av sm", { host: y === C.value.hostId }]),
                      style: e.normalizeStyle({ background: e.unref(_e)(ee(y)).color }),
                      title: y === C.value.hostId ? F.$t("{name}（主持人）", { name: ee(y) }) : ee(y)
                    }, e.toDisplayString(e.unref(_e)(ee(y)).text), 15, qm))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  te.value.length ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    role: "listitem",
                    class: "mm-av sm more",
                    title: te.value.map((y) => ee(y)).join(e.unref(t.t)("、")),
                    "data-test": "mm-meeting-attendees-more"
                  }, "+" + e.toDisplayString(te.value.length), 9, Hm)) : e.createCommentVNode("v-if", !0)
                ], 8, Rm)
              ])
            ]),
            a.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", Km, [
              X[13] || (X[13] = e.createElementVNode(
                "i",
                { class: "ri-lock-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(a.value.projectStatus === "archived" ? F.$t("项目已归档，会议只读") : F.$t("项目结项中，会议只读")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createCommentVNode(" 当前环节的操作横幅 "),
            j.value ? (e.openBlock(), e.createElementBlock(
              "div",
              {
                key: 1,
                class: e.normalizeClass(["mm-banner", j.value.tone]),
                "data-test": "mm-meeting-banner"
              },
              [
                e.createElementVNode("span", Wm, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(j.value.icon)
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
                    e.toDisplayString(j.value.title),
                    1
                    /* TEXT */
                  ),
                  j.value.desc ? (e.openBlock(), e.createElementBlock(
                    "small",
                    xm,
                    e.toDisplayString(j.value.desc),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                j.value.actions.length ? (e.openBlock(), e.createElementBlock("div", Ym, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(j.value.actions, (y) => (e.openBlock(), e.createElementBlock("button", {
                      key: y.key,
                      type: "button",
                      class: e.normalizeClass(["mm-btn", y.kind]),
                      disabled: !!i.value,
                      "data-test": `mm-action-${y.key}`,
                      onClick: (E) => De(y.key)
                    }, [
                      i.value === y.key ? (e.openBlock(), e.createElementBlock("i", Qm)) : e.createCommentVNode("v-if", !0),
                      e.createTextVNode(
                        e.toDisplayString(y.label),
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
            me.value ? (e.openBlock(), e.createBlock(Er, {
              key: 2,
              detail: a.value,
              onChanged: ie,
              onClose: X[0] || (X[0] = (y) => me.value = !1)
            }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
            ce.value ? (e.openBlock(), e.createElementBlock("p", Xm, [
              X[14] || (X[14] = e.createElementVNode(
                "i",
                { class: "ri-history-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(ce.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            O.value ? (e.openBlock(), e.createElementBlock("p", Zm, [
              X[15] || (X[15] = e.createElementVNode(
                "i",
                { class: "ri-user-unfollow-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(O.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            le.value ? (e.openBlock(), e.createElementBlock("p", eu, [
              X[16] || (X[16] = e.createElementVNode(
                "i",
                { class: "ri-user-shared-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(le.value),
                1
                /* TEXT */
              ),
              D.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: X[1] || (X[1] = (y) => Se("confirm"))
                },
                e.toDisplayString(F.$t("去处理")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            S.value ? (e.openBlock(), e.createElementBlock("p", tu, [
              X[17] || (X[17] = e.createElementVNode(
                "i",
                { class: "ri-loader-4-line spin" },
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
            d.value ? (e.openBlock(), e.createElementBlock("p", lu, [
              X[18] || (X[18] = e.createElementVNode(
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
                  e.renderList(K.value, (y) => (e.openBlock(), e.createElementBlock("button", {
                    key: y.key,
                    type: "button",
                    role: "tab",
                    class: e.normalizeClass({ on: D.value === y.key }),
                    "aria-selected": D.value === y.key,
                    "data-test": `mm-dtab-${y.key}`,
                    onClick: (E) => Se(y.key)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(y.title),
                      1
                      /* TEXT */
                    ),
                    y.extra ? (e.openBlock(), e.createElementBlock(
                      "span",
                      au,
                      e.toDisplayString(y.extra),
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
                D.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    C.value.status === "pending_upload" || C.value.status === "processing" || C.value.status === "failed" ? (e.openBlock(), e.createBlock(vs, {
                      key: 0,
                      detail: a.value,
                      live: v.value,
                      now: H.value,
                      "wait-from": L.value,
                      onChanged: ie,
                      onLog: X[2] || (X[2] = (y) => D.value = "files"),
                      onWait: X[3] || (X[3] = (y) => L.value = Date.now())
                    }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                    e.createCommentVNode(" 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） "),
                    C.value.segments.length || !["pending_upload", "processing", "failed"].includes(C.value.status) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createVNode(Or, {
                          detail: a.value,
                          wide: "",
                          onChanged: ie
                        }, null, 8, ["detail"]),
                        e.createVNode(fl, {
                          view: "topics",
                          detail: a.value,
                          onChanged: ie
                        }, null, 8, ["detail"])
                      ],
                      64
                      /* STABLE_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0)
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : D.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    e.createCommentVNode(" 发言确认 "),
                    e.createCommentVNode(" 发言确认 = 确认进度 + 发言（我的 / 全部、对照转写原文、按发言导出录音）——2026-12-02 合并了原「转写原文」页签 "),
                    e.createElementVNode("div", ru, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(F.$t("确认进度")),
                        1
                        /* TEXT */
                      ),
                      ne.value ? (e.openBlock(), e.createElementBlock(
                        "span",
                        iu,
                        e.toDisplayString(ne.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ]),
                    C.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", du, [
                      e.createElementVNode("table", mu, [
                        e.createElementVNode("thead", null, [
                          e.createElementVNode("tr", null, [
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(F.$t("发言人")),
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
                              uu,
                              e.toDisplayString(F.$t("发言段数")),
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
                              e.toDisplayString(F.$t("确认时间")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(F.$t("催办")),
                              1
                              /* TEXT */
                            )
                          ])
                        ]),
                        e.createElementVNode("tbody", null, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(C.value.confirmations, (y) => (e.openBlock(), e.createElementBlock("tr", {
                              key: y.personId,
                              "data-test": `mm-confirm-${y.personId}`
                            }, [
                              e.createElementVNode("td", null, [
                                e.createElementVNode("span", vu, [
                                  e.createElementVNode(
                                    "span",
                                    {
                                      class: "mm-av sm",
                                      style: e.normalizeStyle({ background: e.unref(_e)(ee(y.personId)).color })
                                    },
                                    e.toDisplayString(e.unref(_e)(ee(y.personId)).text),
                                    5
                                    /* TEXT, STYLE */
                                  ),
                                  e.createTextVNode(
                                    e.toDisplayString(ee(y.personId)),
                                    1
                                    /* TEXT */
                                  )
                                ]),
                                a.value.names[y.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                  "span",
                                  ku,
                                  e.toDisplayString(F.$t("已离职")),
                                  1
                                  /* TEXT */
                                )) : e.createCommentVNode("v-if", !0)
                              ]),
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(a.value.names[y.personId]?.deptName || "-"),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                gu,
                                e.toDisplayString(N(y.personId)),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("td", null, [
                                y.status === "confirmed" && y.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 0,
                                  class: "ss-chip ok",
                                  title: F.$t("{name} 于 {t} 操作", { name: ee(y.proxy.by), t: e.unref(He)(y.proxy.at) })
                                }, e.toDisplayString(y.proxy.mode === "skip" ? F.$t("已跳过（离职）") : F.$t("主持人代确认")), 9, fu)) : y.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                  "span",
                                  yu,
                                  e.toDisplayString(F.$t("已确认")),
                                  1
                                  /* TEXT */
                                )) : y.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 2,
                                  class: "ss-chip bad",
                                  title: y.returnNote || ""
                                }, e.toDisplayString(F.$t("被退回")), 9, $u)) : (e.openBlock(), e.createElementBlock(
                                  "span",
                                  Eu,
                                  e.toDisplayString(F.$t("未确认")),
                                  1
                                  /* TEXT */
                                )),
                                y.returnedAt && y.returnNote && y.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                  "small",
                                  Nu,
                                  e.toDisplayString(y.returnNote),
                                  1
                                  /* TEXT */
                                )) : e.createCommentVNode("v-if", !0),
                                y.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                  "small",
                                  Vu,
                                  e.toDisplayString(y.proxy.note),
                                  1
                                  /* TEXT */
                                )) : e.createCommentVNode("v-if", !0),
                                se(y) ? (e.openBlock(), e.createElementBlock("span", hu, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-link",
                                    disabled: !!i.value,
                                    "data-test": `mm-proxy-confirm-${y.personId}`,
                                    onClick: (E) => fe(y.personId, "confirm")
                                  }, e.toDisplayString(F.$t("代为确认")), 9, bu),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-link",
                                    disabled: !!i.value,
                                    "data-test": `mm-proxy-skip-${y.personId}`,
                                    onClick: (E) => fe(y.personId, "skip")
                                  }, e.toDisplayString(F.$t("跳过")), 9, _u)
                                ])) : e.createCommentVNode("v-if", !0)
                              ]),
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(y.confirmedAt ? e.unref(He)(y.confirmedAt) : "-"),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(y.remindedAt ? F.$t("已催办 {t}", { t: e.unref(He)(y.remindedAt) }) : "-"),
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
                      e.toDisplayString(F.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                      1
                      /* TEXT */
                    )),
                    C.value.confirmations.length ? (e.openBlock(), e.createElementBlock(
                      "small",
                      Bu,
                      e.toDisplayString(F.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: T.value })),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0),
                    e.createElementVNode("div", wu, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(F.$t("发言")),
                        1
                        /* TEXT */
                      )
                    ]),
                    C.value.segments.length ? (e.openBlock(), e.createBlock(fl, {
                      key: 4,
                      view: "speeches",
                      detail: a.value,
                      anchor: p.value,
                      "anchor-seq": u.value,
                      onChanged: ie
                    }, null, 8, ["detail", "anchor", "anchor-seq"])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      Su,
                      e.toDisplayString(F.$t("还没有转写内容")),
                      1
                      /* TEXT */
                    ))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : D.value === "files" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 文件与处理记录 "),
                    e.createElementVNode("div", Du, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(F.$t("上传的文件")),
                        1
                        /* TEXT */
                      ),
                      X[19] || (X[19] = e.createElementVNode(
                        "span",
                        { class: "mm-grow" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      a.value.my.isHost && a.value.projectStatus === "active" && (C.value.status === "pending_upload" || C.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                        key: 0,
                        type: "button",
                        class: "ss-btn sm",
                        disabled: !!i.value,
                        onClick: X[4] || (X[4] = (y) => De("pick"))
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
                          e.toDisplayString(F.$t("上传文件")),
                          1
                          /* TEXT */
                        )
                      ], 8, Cu)) : e.createCommentVNode("v-if", !0),
                      W.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "ss-btn sm",
                        disabled: !!i.value,
                        "data-test": "mm-files-export-audio",
                        onClick: X[5] || (X[5] = (y) => we())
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
                          e.toDisplayString(F.$t("导出录音")),
                          1
                          /* TEXT */
                        )
                      ], 8, Tu)) : e.createCommentVNode("v-if", !0),
                      oe.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 2,
                        type: "button",
                        class: "ss-btn sm",
                        disabled: !!i.value,
                        "data-test": "mm-reprocess",
                        title: F.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                        onClick: X[6] || (X[6] = (y) => De("reprocess"))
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
                          e.toDisplayString(F.$t("用当前模型重新转写")),
                          1
                          /* TEXT */
                        )
                      ], 8, Iu)) : e.createCommentVNode("v-if", !0)
                    ]),
                    C.value.files.length ? (e.openBlock(), e.createElementBlock("div", zu, [
                      e.createElementVNode("table", Au, [
                        e.createElementVNode("thead", null, [
                          e.createElementVNode("tr", null, [
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(F.$t("文件")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(F.$t("类型")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              Lu,
                              e.toDisplayString(F.$t("大小")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(F.$t("上传时间")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(F.$t("操作")),
                              1
                              /* TEXT */
                            )
                          ])
                        ]),
                        e.createElementVNode("tbody", null, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(C.value.files, (y) => (e.openBlock(), e.createElementBlock("tr", {
                              key: y.id
                            }, [
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(y.name),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(e.unref(sl)[y.kind] || y.kind),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                ju,
                                e.toDisplayString(e.unref(nn)(y.size)),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "td",
                                null,
                                e.toDisplayString(e.unref(He)(y.uploadedAt)),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("td", null, [
                                y.path ? (e.openBlock(), e.createElementBlock("button", {
                                  key: 0,
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!i.value,
                                  "data-test": `mm-file-export-${y.id}`,
                                  onClick: (E) => we(y.id)
                                }, e.toDisplayString(F.$t("导出")), 9, Fu)) : (e.openBlock(), e.createElementBlock("span", Ou, "-"))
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
                      e.toDisplayString(F.$t("还没有上传文件")),
                      1
                      /* TEXT */
                    )),
                    e.createElementVNode("div", Uu, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(F.$t("处理记录")),
                        1
                        /* TEXT */
                      ),
                      C.value.process ? (e.openBlock(), e.createElementBlock("span", Pu, [
                        e.createTextVNode(
                          e.toDisplayString(F.$t("{stage} · {p}%", { stage: e.unref(it)[C.value.process.stage], p: Math.round(C.value.process.progress || 0) })),
                          1
                          /* TEXT */
                        ),
                        C.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(F.$t("完成于 {t}", { t: e.unref(He)(C.value.process.finishedAt) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])) : e.createCommentVNode("v-if", !0),
                      X[20] || (X[20] = e.createElementVNode(
                        "span",
                        { class: "mm-grow" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      a.value.my.isHost && a.value.projectStatus === "active" && C.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: "ss-btn sm primary",
                        disabled: !!i.value,
                        "data-test": "mm-files-retry",
                        onClick: X[7] || (X[7] = (y) => De("retry"))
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
                          e.toDisplayString(F.$t("重试")),
                          1
                          /* TEXT */
                        )
                      ], 8, Ru)) : e.createCommentVNode("v-if", !0)
                    ]),
                    C.value.process?.error ? (e.openBlock(), e.createElementBlock("p", qu, [
                      X[21] || (X[21] = e.createElementVNode(
                        "i",
                        { class: "ri-error-warning-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(e.unref(Te)(C.value.process.error, F.$t("处理失败"))),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0),
                    C.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", Ku, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(C.value.process.log, (y, E) => (e.openBlock(), e.createElementBlock("li", { key: E }, [
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(He)(y.at)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(y.text),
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
                      e.toDisplayString(F.$t("还没有处理记录")),
                      1
                      /* TEXT */
                    ))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : D.value === "plan" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 3 },
                  [
                    e.createCommentVNode(" 执行方案 "),
                    e.createVNode(Sm, {
                      detail: a.value,
                      "sticky-top": Ee.value + (G.value ? Le.value : 0),
                      onSplit: X[8] || (X[8] = (y) => R.value = y),
                      onChanged: ie
                    }, null, 8, ["detail", "sticky-top"])
                  ],
                  2112
                  /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                )) : D.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 4 },
                  [
                    e.createCommentVNode(" 关联任务 "),
                    a.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", Gu, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(a.value.tasks, (y) => (e.openBlock(), e.createElementBlock("li", {
                          key: y.id,
                          onClick: (E) => e.unref(Me)({ kind: "task", id: y.id })
                        }, [
                          e.createElementVNode("div", Yu, [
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
                              e.toDisplayString(y.deptName) + " · " + e.toDisplayString(y.assigneeName) + " · " + e.toDisplayString(F.$t("截止 {d}", { d: y.due })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("span", Ju, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: y.overdue }),
                                style: e.normalizeStyle({ width: `${Math.max(0, Math.min(100, y.percent || 0))}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            Qu,
                            e.toDisplayString(Math.round(y.percent || 0)) + "%",
                            1
                            /* TEXT */
                          ),
                          y.overdue ? (e.openBlock(), e.createElementBlock(
                            "span",
                            Xu,
                            e.toDisplayString(F.$t("逾期 {n} 天", { n: y.overdueDays })),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", Q(y)])
                            },
                            e.toDisplayString(e.unref(_l)(y.objection) || e.unref(ct)[y.status]),
                            3
                            /* TEXT, CLASS */
                          ),
                          X[22] || (X[22] = e.createElementVNode(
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
                      e.toDisplayString(F.$t("这场会议还没有派发任务")),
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
}, fp = ["aria-checked", "data-test", "onClick"], yp = { class: "ss-field" }, $p = { class: "ss-muted" }, Ep = { class: "ss-field" }, Np = { class: "ss-muted" }, Vp = {
  key: 0,
  class: "mm-cd__chips"
}, hp = ["title", "onClick"], bp = { class: "mm-cd__picker" }, _p = { class: "mm-cd__search" }, Bp = ["placeholder"], wp = { class: "mm-cd__groups" }, Sp = { class: "mm-cd__ghead" }, Dp = ["onClick"], Cp = ["data-test"], Tp = ["checked", "disabled", "onChange"], Ip = {
  key: 0,
  class: "mm-cd__none"
}, Mp = { class: "ss-muted" }, zp = {
  key: 2,
  class: "ss-note danger"
}, Ap = { class: "mm-cd__foot" }, Lp = { class: "ss-muted" }, jp = ["disabled"], Fp = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, r = s, m = ["offline", "tencent", "zoom"], o = Be.useNotificationStore(), c = e.ref([]), a = e.ref({ depts: [], people: [] }), d = e.ref(!1), i = e.ref(""), h = e.ref(""), g = e.ref(!1), k = e.ref(""), S = e.ref(/* @__PURE__ */ new Set());
    function D() {
      const B = /* @__PURE__ */ new Date();
      return B.setMinutes(0, 0, 0), B.setHours(B.getHours() + 1), B.getTime();
    }
    const p = e.reactive({
      projectId: n.projectId || "",
      title: "",
      time: tn(D()),
      source: "offline",
      hostId: ye.value?.me?.person?.id || ""
    }), u = e.computed(() => Sl(a.value, k.value)), v = e.computed(() => {
      const B = new Set(S.value);
      return p.hostId && B.add(p.hostId), a.value.people.filter((f) => B.has(f.id));
    }), H = e.computed(() => v.value.length);
    function L(B) {
      if (B === p.hostId) return;
      const f = new Set(S.value);
      f.has(B) ? f.delete(B) : f.add(B), S.value = f;
    }
    function C(B) {
      const f = new Set(S.value), V = B.every(($) => f.has($.id));
      for (const $ of B)
        $.id !== p.hostId && (V ? f.delete($.id) : f.add($.id));
      S.value = f;
    }
    function w() {
      g.value || r("close");
    }
    function T(B) {
      B.key === "Escape" && w();
    }
    async function z() {
      if (g.value) return;
      h.value = "";
      const B = ln(p.time);
      if (!p.projectId) {
        h.value = t.t("请选择所属项目");
        return;
      }
      if (!p.title.trim()) {
        h.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(B)) {
        h.value = t.t("请填写会议时间");
        return;
      }
      if (!p.hostId) {
        h.value = t.t("请选择主持人");
        return;
      }
      const f = [.../* @__PURE__ */ new Set([p.hostId, ...S.value])];
      if (f.length < 2) {
        h.value = t.t("请至少再选一位参会人");
        return;
      }
      g.value = !0;
      try {
        const V = await ae("meeting.create", {
          projectId: p.projectId,
          title: p.title.trim(),
          time: B,
          source: p.source,
          hostId: p.hostId,
          attendeeIds: f
        });
        o.success(t.t("会议已创建，下一步上传会议文件")), r("created", V.id);
      } catch (V) {
        h.value = de.errorMessage(V);
      } finally {
        g.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", T);
      try {
        const [B, f] = await Promise.all([
          ae("project.list", { status: "active" }),
          et()
        ]);
        c.value = (Array.isArray(B) ? B : []).filter((V) => !V.status || V.status === "active"), a.value = f, !p.projectId && c.value.length === 1 && (p.projectId = c.value[0].id);
      } catch (B) {
        i.value = de.errorMessage(B);
      } finally {
        d.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", T)), (B, f) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": B.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(w, ["self"])
      }, [
        e.createElementVNode("section", lp, [
          e.createElementVNode("header", np, [
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(B.$t("创建会议")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-cd__x",
              title: B.$t("关闭"),
              onClick: w
            }, [...f[5] || (f[5] = [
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
              f[6] || (f[6] = e.createElementVNode(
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
              f[7] || (f[7] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(B.$t("没有进行中的项目：先在「项目」里新建项目（结项中、已归档的项目不能新建会议）。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", ip, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(B.$t("所属项目")) + " ",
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
                  "onUpdate:modelValue": f[0] || (f[0] = (V) => p.projectId = V),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    cp,
                    e.toDisplayString(B.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (V) => (e.openBlock(), e.createElementBlock("option", {
                      key: V.id,
                      value: V.id
                    }, e.toDisplayString(V.name), 9, dp))),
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
            e.createElementVNode("label", mp, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(B.$t("会议主题")) + " ",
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
                "onUpdate:modelValue": f[1] || (f[1] = (V) => p.title = V),
                type: "text",
                maxlength: "80",
                placeholder: B.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, up), [
                [e.vModelText, p.title]
              ])
            ]),
            e.createElementVNode("div", pp, [
              e.createElementVNode("label", vp, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(B.$t("会议时间")) + " ",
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
                    "onUpdate:modelValue": f[2] || (f[2] = (V) => p.time = V),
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
              e.createElementVNode("div", kp, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(B.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", gp, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(m, (V) => e.createElementVNode("button", {
                      key: V,
                      type: "button",
                      role: "radio",
                      "aria-checked": p.source === V,
                      class: e.normalizeClass({ on: p.source === V }),
                      "data-test": `mm-create-source-${V}`,
                      onClick: ($) => p.source = V
                    }, e.toDisplayString(e.unref(Rt)[V]), 11, fp)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", yp, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(B.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  $p,
                  e.toDisplayString(B.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(yt, {
                modelValue: p.hostId,
                "onUpdate:modelValue": f[3] || (f[3] = (V) => p.hostId = V),
                people: a.value,
                "aria-label": B.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", Ep, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(B.$t("参会人")) + " ",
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
                  Np,
                  e.toDisplayString(B.$t("已选 {n} 人（主持人自动参会）", { n: H.value })),
                  1
                  /* TEXT */
                )
              ]),
              v.value.length ? (e.openBlock(), e.createElementBlock("div", Vp, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(v.value, (V) => (e.openBlock(), e.createElementBlock("span", {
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
                      title: B.$t("移除"),
                      onClick: ($) => L(V.id)
                    }, [...f[12] || (f[12] = [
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
                    "onUpdate:modelValue": f[4] || (f[4] = (V) => k.value = V),
                    type: "search",
                    placeholder: B.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Bp), [
                    [e.vModelText, k.value]
                  ])
                ]),
                e.createElementVNode("div", wp, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u.value, (V) => (e.openBlock(), e.createElementBlock("div", {
                      key: V.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", Sp, [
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
                          onClick: ($) => C(V.people)
                        }, e.toDisplayString(V.people.every(($) => S.value.has($.id)) ? B.$t("取消全选") : B.$t("全选")), 9, Dp)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(V.people, ($) => (e.openBlock(), e.createElementBlock("label", {
                          key: $.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${$.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: S.value.has($.id) || $.id === p.hostId,
                            disabled: $.id === p.hostId,
                            onChange: (M) => L($.id)
                          }, null, 40, Tp),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(_e)($.name).color })
                            },
                            e.toDisplayString(e.unref(_e)($.name).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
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
                          )
                        ], 8, Cp))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  d.value && !u.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Ip,
                    e.toDisplayString(k.value.trim() ? B.$t("没有找到这个人") : B.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Mp, [
                f[15] || (f[15] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(B.$t("找不到人员请联系管理员同步通讯录")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            h.value ? (e.openBlock(), e.createElementBlock("p", zp, [
              f[16] || (f[16] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(h.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("footer", Ap, [
            e.createElementVNode(
              "span",
              Lp,
              e.toDisplayString(B.$t("创建后在会议详情里上传录音、录屏或文字记录")),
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
                onClick: w
              },
              e.toDisplayString(B.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: g.value,
              "data-test": "mm-create-submit",
              onClick: z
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
                e.toDisplayString(B.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, jp)
          ])
        ])
      ], 8, tp)
    ]));
  }
}), Op = /* @__PURE__ */ ge(Fp, [["__scopeId", "data-v-020d76f8"]]), Up = {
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
    ], m = n, o = Be.useNotificationStore(), c = e.ref("all"), a = e.ref(""), d = e.ref(!1), i = e.ref(""), h = e.ref(""), g = e.ref(!1), k = e.ref(Ft.value), S = e.ref(null), D = e.ref(null), p = e.reactive({ all: [], todo: [], processing: [], final: [] }), u = e.ref(null), { paneStyle: v } = Dl(u), H = e.computed(() => ({ all: p.all.length, todo: p.todo.length, processing: p.processing.length, final: p.final.length })), L = e.computed(() => p[c.value]), C = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: L.value.filter((b) => b.needsMe) },
      { key: "other", title: t.t("其他"), items: L.value.filter((b) => !b.needsMe) }
    ]);
    let w = 0, T = "";
    async function z() {
      const b = ++w;
      d.value = !0;
      try {
        const P = a.value.trim(), te = await Promise.all(r.map((se) => ae("meeting.list", { filter: se.key, ...P ? { q: P } : {} })));
        if (b !== w) return;
        r.forEach((se, le) => {
          p[se.key] = Array.isArray(te[le]) ? te[le] : [];
        }), h.value = "";
        const ne = !p.all.some((se) => se.id === k.value) && !P && k.value !== T;
        if (!k.value || ne) {
          const se = p.all.find((le) => le.needsMe) || p.all[0];
          se ? f(se.id) : k.value = "";
        }
      } catch (P) {
        b === w && (h.value = de.errorMessage(P));
      } finally {
        b === w && (d.value = !1);
      }
    }
    async function B() {
      await Promise.all([z(), D.value?.refresh?.()]);
    }
    function f(b) {
      b !== k.value && (S.value = null), k.value = b, Ft.value = b;
    }
    e.watch(k, (b) => {
      b || m("role", "");
    });
    const V = e.ref(!1), $ = e.ref(!1), M = e.computed(() => V.value && !$.value);
    e.watch(k, () => {
      V.value = !1, $.value = !1;
    }, { flush: "sync" });
    function W(b) {
      g.value = !1, c.value = "all", a.value = "", f(b), z();
    }
    async function oe(b) {
      if (i.value) return;
      const P = b.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: b.title, n: b.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: b.title });
      if (await Ge(P, { danger: !0, okText: t.t("删除") })) {
        i.value = b.id;
        try {
          await ae("meeting.delete", { id: b.id }), k.value === b.id && (k.value = "", Ft.value = ""), T === b.id && (T = ""), o.success(t.t("已删除会议")), await Promise.all([z(), Ie().catch(() => {
          })]);
        } catch (te) {
          const ne = de.errorMessage(te);
          h.value = ne, o.error(ne);
        } finally {
          i.value = "";
        }
      }
    }
    function ee() {
      const b = qe.value;
      b.tab !== "meetings" || !b.link || b.link.kind !== "meeting" && b.link.kind !== "meeting_plan" || (p.all.some((P) => P.id === b.link.id) || (c.value = "all", a.value = ""), T = b.link.id, f(b.link.id), S.value = { tab: b.link.kind === "meeting_plan" ? "plan" : void 0, anchor: b.link.anchor, seq: b.seq });
    }
    e.watch(() => qe.value.seq, ee);
    let A = null;
    return e.watch(a, () => {
      A && clearTimeout(A), A = setTimeout(() => {
        A = null, z();
      }, 250);
    }), e.onMounted(() => {
      ee(), ol.value && (ol.value = !1, g.value = !0), z();
    }), e.onBeforeUnmount(() => {
      A && clearTimeout(A);
    }), s({ refresh: B }), (b, P) => (e.openBlock(), e.createElementBlock("div", Up, [
      e.createElementVNode("header", Pp, [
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
        P[10] || (P[10] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", Rp, [
          P[8] || (P[8] = e.createElementVNode(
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
            "onUpdate:modelValue": P[0] || (P[0] = (te) => a.value = te),
            type: "search",
            placeholder: b.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, qp), [
            [e.vModelText, a.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: P[1] || (P[1] = (te) => g.value = !0)
        }, [
          P[9] || (P[9] = e.createElementVNode(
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
      h.value ? (e.openBlock(), e.createElementBlock("p", Hp, [
        P[11] || (P[11] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(h.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: B
          },
          e.toDisplayString(b.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode(
        "div",
        {
          ref_key: "gridEl",
          ref: u,
          class: e.normalizeClass(["mm-meetings__grid", { "mm-meetings__grid--wide": M.value }]),
          style: e.normalizeStyle(e.unref(v))
        },
        [
          e.createCommentVNode(" 正在改执行方案时会议列表收成一条窄栏（给「左对话、右清单」腾宽度），点一下展开 "),
          M.value ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "mm-mrail",
            title: b.$t("展开会议列表"),
            "aria-label": b.$t("展开会议列表"),
            "data-test": "mm-meeting-list-expand",
            onClick: P[2] || (P[2] = (te) => $.value = !0)
          }, [
            P[12] || (P[12] = e.createElementVNode(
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
              e.toDisplayString(b.$t("会议列表")),
              1
              /* TEXT */
            )
          ], 8, Kp)) : e.createCommentVNode("v-if", !0),
          e.withDirectives(e.createElementVNode(
            "aside",
            Wp,
            [
              V.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "mm-mlist__fold",
                "data-test": "mm-meeting-list-fold",
                onClick: P[3] || (P[3] = (te) => $.value = !1)
              }, [
                P[13] || (P[13] = e.createElementVNode(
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
                  e.toDisplayString(b.$t("收起会议列表")),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Gp, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(r, (te) => e.createElementVNode("button", {
                    key: te.key,
                    type: "button",
                    class: e.normalizeClass(["mm-chip", { on: c.value === te.key }]),
                    "data-test": `mm-meeting-filter-${te.key}`,
                    onClick: (ne) => c.value = te.key
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(te.title) + " ",
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(H.value[te.key]),
                      1
                      /* TEXT */
                    )
                  ], 10, xp)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ]),
              d.value && !p.all.length ? (e.openBlock(), e.createElementBlock("p", Yp, [
                P[14] || (P[14] = e.createElementVNode(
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
              ])) : L.value.length ? (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                e.renderList(C.value, (te) => (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  {
                    key: te.key
                  },
                  [
                    te.items.length ? (e.openBlock(), e.createElementBlock("div", Qp, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(te.title),
                        1
                        /* TEXT */
                      ),
                      P[15] || (P[15] = e.createElementVNode(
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
                      e.renderList(te.items, (ne) => (e.openBlock(), e.createElementBlock("div", {
                        key: ne.id,
                        role: "button",
                        tabindex: "0",
                        class: e.normalizeClass(["mm-mcard", { on: ne.id === k.value }]),
                        "data-test": `mm-meeting-${ne.id}`,
                        onClick: (se) => f(ne.id),
                        onKeydown: [
                          e.withKeys(e.withModifiers((se) => f(ne.id), ["self"]), ["enter"]),
                          e.withKeys(e.withModifiers((se) => f(ne.id), ["self", "prevent"]), ["space"])
                        ]
                      }, [
                        e.createElementVNode("span", Zp, [
                          e.createElementVNode(
                            "span",
                            ev,
                            e.toDisplayString(ne.title),
                            1
                            /* TEXT */
                          ),
                          ne.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                            key: 0,
                            class: "mm-mcard__dot",
                            title: b.$t("需要我处理")
                          }, null, 8, tv)) : e.createCommentVNode("v-if", !0),
                          ne.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "mm-mcard__del",
                            disabled: i.value === ne.id,
                            title: b.$t("删除会议"),
                            "aria-label": b.$t("删除会议"),
                            "data-test": `mm-meeting-delete-${ne.id}`,
                            onClick: e.withModifiers((se) => oe(ne), ["stop"])
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(i.value === ne.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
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
                            e.toDisplayString(ne.projectName) + " · " + e.toDisplayString(e.unref(bt)(ne.time)),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["mm-tag", e.unref(St)[ne.status]])
                            },
                            e.toDisplayString(ne.confirmText || e.unref(At)[ne.status]),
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
                  e.toDisplayString(a.value.trim() ? b.$t("没有找到匹配的会议") : c.value === "all" ? b.$t("还没有参加过会议") : b.$t("这个筛选下没有会议")),
                  1
                  /* TEXT */
                ),
                c.value === "all" && !a.value.trim() ? (e.openBlock(), e.createElementBlock(
                  "button",
                  {
                    key: 0,
                    type: "button",
                    class: "ss-link",
                    onClick: P[4] || (P[4] = (te) => g.value = !0)
                  },
                  e.toDisplayString(b.$t("新建会议")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]))
            ],
            512
            /* NEED_PATCH */
          ), [
            [e.vShow, !M.value]
          ]),
          k.value ? (e.openBlock(), e.createBlock(ep, {
            key: k.value,
            ref_key: "detailRef",
            ref: D,
            class: "mm-meetings__detail",
            "meeting-id": k.value,
            focus: S.value,
            onWide: P[5] || (P[5] = (te) => V.value = te),
            onChanged: z,
            onRole: P[6] || (P[6] = (te) => m("role", te))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", av, [
            P[16] || (P[16] = e.createElementVNode(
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
              e.toDisplayString(p.all.length ? b.$t("选择左侧的会议查看详情") : b.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
              1
              /* TEXT */
            )
          ]))
        ],
        6
        /* CLASS, STYLE */
      ),
      g.value ? (e.openBlock(), e.createBlock(Op, {
        key: 1,
        onClose: P[7] || (P[7] = (te) => g.value = !1),
        onCreated: W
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
    const s = l, n = e.computed(() => _e(s.name));
    return (r, m) => (e.openBlock(), e.createElementBlock("span", {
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
}, yv = ["data-test", "onClick"], $v = /* @__PURE__ */ e.defineComponent({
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
    const n = l, r = s, m = e.computed(() => Wr(n.tasks));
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
        m.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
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
          e.renderList(m.value, (a) => (e.openBlock(), e.createBlock(e.resolveDynamicComponent(l.actions ? "div" : "button"), {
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
                        style: e.normalizeStyle({ width: `${e.unref(xe)(a.percent)}%` })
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
                  e.toDisplayString(e.unref(xe)(a.percent)) + "%",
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
                  e.toDisplayString(e.unref(Ct)(a)),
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
}), Ev = /* @__PURE__ */ ge($v, [["__scopeId", "data-v-6cb6c005"]]), Nv = ["disabled", "aria-expanded", "aria-label", "title", "data-test"], Vv = { class: "mm-fm__k" }, hv = { class: "mm-fm__v" }, bv = { class: "mm-fm__k" }, _v = ["data-test"], Bv = ["aria-label", "dir", "data-test"], wv = {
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
}, Lv = 8, Nt = 6, nt = 8, jv = /* @__PURE__ */ e.defineComponent({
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
    const r = l, m = n, o = e.ref(!1), c = e.ref(""), a = e.ref(null), d = e.ref(null), i = e.ref(null), h = e.ref("ltr"), g = e.computed(() => r.options ? r.options.find(($) => $.id === r.modelValue) : void 0), k = e.computed(() => r.active !== void 0 ? r.active : !!r.modelValue), S = e.computed(() => r.options ? r.modelValue ? g.value?.label ?? r.modelValue : r.allText || t.t("全部") : r.value || r.allText || t.t("全部")), D = e.computed(() => k.value ? t.t("{label}：{value}", { label: r.label, value: S.value }) : r.label), p = e.computed(() => {
      const $ = r.options ?? [], M = c.value.trim();
      return M ? $.filter((W) => Tl(W.label, M)) : $;
    }), u = e.computed(() => i.value ? { top: `${i.value.top}px`, left: `${i.value.left}px`, maxHeight: `${i.value.maxH}px` } : { visibility: "hidden", top: "0px", left: "0px" });
    function v() {
      const $ = a.value, M = d.value;
      if (!$ || !M) return;
      const W = $.getBoundingClientRect(), oe = window.innerWidth, ee = window.innerHeight, A = M.offsetWidth, b = M.scrollHeight;
      let te = h.value === "rtl" ? W.right - A : W.left;
      te = Math.min(Math.max(nt, te), Math.max(nt, oe - A - nt));
      const ne = ee - W.bottom - Nt - nt, se = W.top - Nt - nt, le = b > ne && se > ne, O = Math.max(120, le ? se : ne), ce = le ? Math.max(nt, W.top - Nt - Math.min(b, O)) : W.bottom + Nt;
      i.value = { top: Math.round(ce), left: Math.round(te), maxH: Math.floor(O) };
    }
    function H() {
      const $ = d.value;
      if (!$) return;
      $.querySelector('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: !0 });
    }
    async function L() {
      o.value || r.disabled || (h.value = a.value?.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(a.value ?? document.body).direction === "rtl" ? "rtl" : "ltr", c.value = "", i.value = null, o.value = !0, m("open"), await e.nextTick(), v(), await e.nextTick(), H(), document.addEventListener("mousedown", T, !0), document.addEventListener("keydown", z, !0), window.addEventListener("resize", v), window.addEventListener("scroll", B, !0));
    }
    function C($ = !0) {
      o.value && (o.value = !1, i.value = null, document.removeEventListener("mousedown", T, !0), document.removeEventListener("keydown", z, !0), window.removeEventListener("resize", v), window.removeEventListener("scroll", B, !0), m("close"), $ && a.value?.focus({ preventScroll: !0 }));
    }
    function w() {
      o.value ? C() : L();
    }
    function T($) {
      const M = $.target;
      M && (d.value?.contains(M) || a.value?.contains(M)) || C(!1);
    }
    function z($) {
      $.key !== "Escape" || !o.value || ($.preventDefault(), $.stopPropagation(), C());
    }
    function B($) {
      const M = $.target;
      M && d.value?.contains(M) || v();
    }
    function f($) {
      m("update:modelValue", $), C();
    }
    function V($) {
      if ($.key === "Escape") {
        $.preventDefault(), $.stopPropagation(), C();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes($.key)) return;
      const M = [...d.value?.querySelectorAll('[role="option"]') ?? []];
      if (!M.length || $.target?.tagName === "INPUT" && ($.key === "Home" || $.key === "End")) return;
      $.preventDefault();
      const oe = M.indexOf(document.activeElement), ee = $.key === "Home" ? 0 : $.key === "End" ? M.length - 1 : $.key === "ArrowDown" ? oe < 0 ? 0 : Math.min(M.length - 1, oe + 1) : oe <= 0 ? 0 : oe - 1;
      M[ee]?.focus();
    }
    return e.watch([p, () => r.value], () => {
      o.value && e.nextTick(v);
    }), e.watch(() => r.disabled, ($) => {
      $ && C(!1);
    }), e.onBeforeUnmount(() => C(!1)), s({ close: C, show: L }), ($, M) => (e.openBlock(), e.createElementBlock(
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
          "aria-label": D.value,
          title: l.hint ? k.value ? `${l.hint}
${D.value}` : l.hint : D.value,
          "data-test": l.dataTest,
          onClick: w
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
                e.toDisplayString(S.value),
                1
                /* TEXT */
              ),
              M[2] || (M[2] = e.createElementVNode(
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
              k.value ? (e.openBlock(), e.createElementBlock("span", {
                key: 0,
                class: "mm-fm__badge",
                "data-test": `${l.dataTest}-value`
              }, e.toDisplayString(S.value), 9, _v)) : e.createCommentVNode("v-if", !0),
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
        ], 8, Nv),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            ref_key: "popEl",
            ref: d,
            class: "mm-fm-pop",
            role: "dialog",
            "aria-label": l.label,
            style: e.normalizeStyle(u.value),
            dir: h.value,
            "data-test": `${l.dataTest}-pop`,
            onKeydown: V
          }, [
            l.options ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                l.options.length > Lv ? (e.openBlock(), e.createElementBlock("label", wv, [
                  M[3] || (M[3] = e.createElementVNode(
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
                    "onUpdate:modelValue": M[0] || (M[0] = (W) => c.value = W),
                    type: "search",
                    placeholder: $.$t("搜索"),
                    "aria-label": $.$t("搜索"),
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
                      onClick: M[1] || (M[1] = (W) => f(""))
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.allText || $.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      l.modelValue ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", Iv))
                    ], 10, Tv)
                  ])),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p.value, (W) => (e.openBlock(), e.createElementBlock("li", {
                      key: W.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        class: e.normalizeClass(["mm-fm-pop__opt", { on: l.modelValue === W.id }]),
                        "aria-selected": l.modelValue === W.id,
                        title: W.label,
                        "data-test": `${l.dataTest}-opt-${W.id}`,
                        onClick: (oe) => f(W.id)
                      }, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(W.label),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(W.count),
                          1
                          /* TEXT */
                        ),
                        l.modelValue === W.id ? (e.openBlock(), e.createElementBlock("i", zv)) : e.createCommentVNode("v-if", !0)
                      ], 10, Mv)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, Dv),
                c.value.trim() && !p.value.length ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Av,
                  e.toDisplayString($.$t("没有匹配的选项")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.renderSlot($.$slots, "default", {
              key: 1,
              close: C
            }, void 0, !0)
          ], 44, Bv)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), Qe = /* @__PURE__ */ ge(jv, [["__scopeId", "data-v-76f85d7e"]]), Fv = {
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
}, vk = { class: "ss-muted" }, kk = { class: "ss-field" }, gk = { class: "ss-field" }, fk = { class: "ss-field" }, yk = { class: "ss-field" }, $k = ["placeholder"], Ek = { class: "ss-actions" }, Nk = ["disabled"], Vk = {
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
    const n = l, r = s, m = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, o = je.useDialog(), c = Be.useNotificationStore(), a = e.ref(!1), d = e.ref(""), i = e.ref(""), h = e.ref(""), g = e.reactive({ title: "", standard: "", due: "" }), k = e.computed(() => lt(n.task) ? n.task.objection : null), S = e.computed(() => Kt(n.names, k.value?.raisedBy, n.task.assigneeName)), D = e.computed(() => {
      const B = k.value?.review;
      return B ? B.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), p = e.computed(() => !!(n.can.review || n.can.reply || n.can.escalate || n.can.arbitrate)), u = e.computed(() => {
      const B = k.value?.stage;
      return B === "review" ? t.t("等待任务负责人 {name} 复核", { name: n.task.ownerName }) : B === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: S.value }) : B === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), v = e.computed(() => [...n.task.objectionHistory ?? []].sort((B, f) => (f.resolvedAt || f.raisedAt) - (B.resolvedAt || B.raisedAt))), H = e.computed(() => Qr(n.task.events));
    e.watch(() => [n.task.id, k.value?.stage], () => {
      i.value = "", d.value = "";
    });
    function L(B) {
      Object.assign(g, ei(n.task)), h.value = "", i.value = B;
    }
    async function C(B, f, V) {
      a.value = !0, d.value = "";
      try {
        return await ae(B, f), c.success(V), i.value = "", r("changed"), !0;
      } catch ($) {
        return d.value = de.errorMessage($), !1;
      } finally {
        a.value = !1;
      }
    }
    async function w() {
      const B = n.task.id, f = h.value.trim(), V = Zr(g, n.task);
      switch (i.value) {
        case "review_adopt":
          await C("task.objection.review", { id: B, decision: "adopt", note: f, changes: V }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await C("task.objection.review", { id: B, decision: "reject", note: f }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await C("task.objection.arbitrate", { id: B, decision: "keep", note: f }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await C("task.objection.arbitrate", { id: B, decision: "adjust", note: f, changes: V }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function T(B) {
      await o.confirm(B === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await C("task.objection.reply", { id: n.task.id, decision: B }, B === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function z(B) {
      const f = await o.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (f === null) return;
      const V = f.trim() || t.t("删除该任务");
      B === "review" ? await C("task.objection.review", { id: n.task.id, decision: "adopt", note: V, changes: { cancel: !0 } }, t.t("任务已删除")) : await C("task.objection.arbitrate", { id: n.task.id, decision: "adjust", note: V, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (B, f) => (e.openBlock(), e.createElementBlock("div", Fv, [
      d.value ? (e.openBlock(), e.createElementBlock("p", Ov, [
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
          e.createElementVNode("h4", Uv, [
            e.createTextVNode(
              e.toDisplayString(B.$t("当前分歧：{t}", { t: e.unref(qt)[k.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Pv,
              e.toDisplayString(k.value.kind === "change" ? B.$t("执行中申请变更") : B.$t("接收时提出异议")),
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
                    style: e.normalizeStyle({ background: e.unref(_e)(S.value).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(_e)(S.value).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(S.value),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(B.$t("部门负责人")),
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
              k.value.suggestion || k.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", Hv, [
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
                      e.toDisplayString(k.value.suggestion ? B.$t("，") : "") + e.toDisplayString(B.$t("建议截止调整为 {d}", { d: e.unref(xt)(k.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(st)(k.value.raisedAt)),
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
                    style: e.normalizeStyle({ background: e.unref(_e)(l.task.ownerName).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(_e)(l.task.ownerName).text),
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
                  e.toDisplayString(D.value),
                  1
                  /* TEXT */
                )
              ]),
              k.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                Wv,
                e.toDisplayString(k.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                Gv,
                e.toDisplayString(B.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              k.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                xv,
                e.toDisplayString(e.unref(st)(k.value.review.at)),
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
              e.toDisplayString(B.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Jv,
              e.toDisplayString(B.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Qv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-reject",
                onClick: f[0] || (f[0] = (V) => L("review_reject"))
              }, e.toDisplayString(B.$t("驳回并说明")), 9, Xv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adopt",
                onClick: f[1] || (f[1] = (V) => L("review_adopt"))
              }, e.toDisplayString(B.$t("采纳并调整")), 9, Zv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-review",
              onClick: f[2] || (f[2] = (V) => z("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(B.$t("更多：删除该任务")) + " ",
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
            ], 8, ek)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          l.can.reply || l.can.escalate ? (e.openBlock(), e.createElementBlock("section", tk, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(B.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              lk,
              e.toDisplayString(B.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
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
                onClick: f[3] || (f[3] = (V) => T("accept"))
              }, e.toDisplayString(B.$t("接受驳回")), 9, ak)) : e.createCommentVNode("v-if", !0),
              l.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-escalate",
                onClick: f[4] || (f[4] = (V) => T("escalate"))
              }, e.toDisplayString(B.$t("提交裁决")), 9, ok)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          l.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", sk, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(B.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              rk,
              e.toDisplayString(B.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", ik, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-keep",
                onClick: f[5] || (f[5] = (V) => L("arb_keep"))
              }, e.toDisplayString(B.$t("维持原方案")), 9, ck),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adjust",
                onClick: f[6] || (f[6] = (V) => L("arb_adjust"))
              }, e.toDisplayString(B.$t("按异议调整")), 9, dk)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: f[7] || (f[7] = (V) => z("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(B.$t("更多：删除该任务")) + " ",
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
            ], 8, mk)
          ])) : e.createCommentVNode("v-if", !0),
          p.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", uk, [
            f[16] || (f[16] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(u.value),
              1
              /* TEXT */
            )
          ])),
          e.createCommentVNode(" 复核 / 裁决的说明与调整内容 "),
          i.value ? (e.openBlock(), e.createElementBlock("section", pk, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(m[i.value]),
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
                  e.toDisplayString(B.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", kk, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(B.$t("任务标题")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": f[8] || (f[8] = (V) => g.title = V),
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
                e.createElementVNode("label", gk, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(B.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": f[9] || (f[9] = (V) => g.standard = V),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, g.standard]
                  ])
                ]),
                e.createElementVNode("label", fk, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(B.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": f[10] || (f[10] = (V) => g.due = V),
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
            e.createElementVNode("label", yk, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(i.value === "review_reject" ? B.$t("驳回理由") : B.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": f[11] || (f[11] = (V) => h.value = V),
                rows: "3",
                placeholder: i.value === "review_reject" ? B.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, $k), [
                [e.vModelText, h.value]
              ])
            ]),
            e.createElementVNode("div", Ek, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: a.value || i.value === "review_reject" && !h.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: w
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
                  e.toDisplayString(B.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, Nk),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: f[12] || (f[12] = (V) => i.value = "")
                },
                e.toDisplayString(B.$t("取消")),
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
        e.toDisplayString(B.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      v.value.length ? (e.openBlock(), e.createElementBlock("section", hk, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(B.$t("以往的异议")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(v.value, (V) => (e.openBlock(), e.createElementBlock("li", {
              key: V.id
            }, [
              e.createElementVNode(
                "span",
                bk,
                e.toDisplayString(V.kind === "change" ? B.$t("变更申请") : B.$t("异议")) + " · " + e.toDisplayString(e.unref(qt)[V.target]),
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
                e.toDisplayString(e.unref(Xr)(V.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(st)(V.resolvedAt || V.raisedAt)),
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
          e.toDisplayString(B.$t("变更记录")),
          1
          /* TEXT */
        ),
        H.value.length ? (e.openBlock(), e.createElementBlock("ol", wk, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(H.value, (V, $) => (e.openBlock(), e.createElementBlock("li", { key: $ }, [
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
                    e.toDisplayString(e.unref(Kt)(l.names, V.by, V.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Jr)(V)),
                    1
                    /* TEXT */
                  ),
                  V.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(B.$t("：")) + e.toDisplayString(V.note),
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
                  e.toDisplayString(e.unref(st)(V.at)),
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
          e.toDisplayString(B.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Dk = /* @__PURE__ */ ge(Sk, [["__scopeId", "data-v-16692f6c"]]), Ck = ["aria-label"], Tk = ["aria-label"], Ik = {
  key: 0,
  class: "mm-td__loading"
}, Mk = {
  key: 1,
  class: "ss-note danger"
}, zk = { class: "mm-td__head" }, Ak = { class: "mm-td__meta" }, Lk = {
  class: "mm-td__tabs",
  role: "tablist"
}, jk = ["aria-selected", "data-test", "onClick"], Fk = ["aria-label"], Ok = { class: "mm-td__body" }, Uk = {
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
}, fg = ["min"], yg = { class: "ss-actions" }, $g = ["disabled"], Eg = {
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
    const n = l, r = s, m = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], o = Be.useNotificationStore(), c = e.ref(null), a = e.ref(!1), d = e.ref(!1), i = e.ref(""), h = e.ref("detail"), g = e.ref(""), k = e.reactive({ percent: 0, note: "" }), S = e.ref(""), D = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), p = e.computed(() => c.value?.task ?? null), u = e.computed(() => c.value?.can ?? {}), v = e.computed(() => !!p.value && lt(p.value)), H = e.computed(() => !!(u.value.accept || u.value.object || u.value.progress || u.value.complete || u.value.change)), L = e.computed(() => [...p.value?.progressLog ?? []].sort((A, b) => b.at - A.at)), C = e.computed(() => u.value.object ? t.t("提出异议") : t.t("申请变更")), w = (A) => A === "done" ? "ok" : A === "in_progress" ? "brand" : A === "to_accept" ? "warn" : "";
    let T = 0, z = !1;
    e.onBeforeUnmount(() => {
      z = !0;
    });
    async function B(A) {
      const b = n.taskId;
      if (!b) return;
      const P = ++T;
      a.value = !0, i.value = "";
      try {
        const te = await ae("task.get", { id: b });
        if (z || P !== T || b !== n.taskId) return;
        c.value = te, r("role", li(te.task, ye.value?.me.person?.id, te.project?.ownerId, te.can)), A && (h.value = ti(te.task, te.can), g.value = "");
      } catch (te) {
        if (z || P !== T) return;
        i.value = de.errorMessage(te), A && (c.value = null);
      } finally {
        !z && P === T && (a.value = !1);
      }
    }
    e.watch(() => n.taskId, () => {
      c.value = null, g.value = "", i.value = "", B(!0);
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      B(!1);
    });
    function f(A) {
      const b = p.value;
      b && (A === "progress" && Object.assign(k, { percent: xe(b.percent), note: "" }), A === "complete" && (S.value = ""), A === "raise" && Object.assign(D, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), g.value = A);
    }
    async function V(A, b, P) {
      if (d.value) return;
      const te = n.taskId;
      d.value = !0, i.value = "";
      try {
        if (await ae(A, b), z) return;
        o.success(P), g.value = "", n.taskId === te ? await $() : r("changed");
      } catch (ne) {
        !z && n.taskId === te && (i.value = de.errorMessage(ne));
      } finally {
        z || (d.value = !1);
      }
    }
    async function $() {
      await B(!1), r("changed");
    }
    function M() {
      return V("task.accept", { id: n.taskId }, t.t("已接收任务"));
    }
    function W() {
      const A = Math.max(0, Math.min(100, Math.round(Number(k.percent) || 0)));
      return V("task.progress", { id: n.taskId, percent: A, note: k.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function oe() {
      return V("task.complete", { id: n.taskId, note: S.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function ee() {
      const A = {
        id: n.taskId,
        target: D.target,
        reason: D.reason.trim(),
        suggestion: D.suggestion.trim()
      };
      return D.target === "time" && D.suggestedDue && (A.suggestedDue = D.suggestedDue), V("task.objection.raise", A, t.t("已提交，等待任务负责人复核")).then(() => {
        i.value || (h.value = "objection");
      });
    }
    return (A, b) => (e.openBlock(), e.createElementBlock("aside", {
      class: e.normalizeClass(["mm-td", { flat: l.inDialog }]),
      "aria-label": A.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": A.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: b[0] || (b[0] = (P) => r("close"))
      }, [...b[18] || (b[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, Tk),
      a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", Ik, [
        b[19] || (b[19] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(A.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("p", Mk, [
        b[20] || (b[20] = e.createElementVNode(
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
      c.value && p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", zk, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(Cl)(p.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(Kr)(p.value)),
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
            e.createElementVNode("p", Ak, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(p.value.deptName) + " · " + e.toDisplayString(p.value.assigneeName),
                1
                /* TEXT */
              ),
              b[21] || (b[21] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(A.$t("任务负责人 {name}", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              b[22] || (b[22] = e.createElementVNode(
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
                    e.toDisplayString(A.$t("截止 {d}", { d: e.unref(xt)(p.value.due) })),
                    1
                    /* TEXT */
                  ),
                  v.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(A.$t("（处理期间照常计时）")),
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
                        " · " + e.toDisplayString(A.$t("逾期 {n} 天", { n: p.value.overdueDays })),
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
          e.createElementVNode("nav", Lk, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(m, (P) => e.createElementVNode("button", {
                key: P.key,
                type: "button",
                role: "tab",
                "aria-selected": h.value === P.key,
                class: e.normalizeClass({ on: h.value === P.key }),
                "data-test": `mm-td-tab-${P.key}`,
                onClick: (te) => h.value = P.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(P.title),
                  1
                  /* TEXT */
                ),
                P.key === "objection" && v.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": A.$t("有处理中的异议")
                }, null, 8, Fk)) : e.createCommentVNode("v-if", !0)
              ], 10, jk)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Ok, [
            e.createCommentVNode(" 详情 "),
            h.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", Uk, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(A.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[1] || (b[1] = (P) => e.unref(Me)({ kind: "meeting", id: p.value.meetingId }))
                  },
                  e.toDisplayString(p.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(A.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[2] || (b[2] = (P) => e.unref(Me)({ kind: "project", id: p.value.projectId }))
                  },
                  e.toDisplayString(p.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(A.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(dt, {
                  name: p.value.assigneeName,
                  dept: p.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(A.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(dt, {
                  name: p.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(A.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Pk,
                e.toDisplayString(p.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(A.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                Rk,
                e.toDisplayString(p.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(A.$t("完成时间")),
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
                        e.toDisplayString(A.$t("（逾期 {n} 天）", { n: p.value.overdueDays })),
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
                e.toDisplayString(A.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", qk, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: p.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(xe)(p.value.percent)}%` })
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
                  e.toDisplayString(e.unref(xe)(p.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(A.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(Ye)(p.value.createdAt)),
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
                    e.toDisplayString(A.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Ye)(p.value.acceptedAt)),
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
                    e.toDisplayString(A.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(Ye)(p.value.doneAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : h.value === "progress" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createCommentVNode(" 进度记录 "),
                e.createElementVNode("div", Hk, [
                  L.value.length ? (e.openBlock(), e.createElementBlock("ol", Wk, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(L.value, (P, te) => (e.openBlock(), e.createElementBlock("li", { key: te }, [
                        b[23] || (b[23] = e.createElementVNode(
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
                              e.toDisplayString(e.unref(Kt)(c.value.names, P.by, P.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(A.$t("更新进度到 {n}%", { n: e.unref(xe)(P.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", w(P.status)])
                              },
                              e.toDisplayString(e.unref(ct)[P.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          P.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            Gk,
                            e.toDisplayString(P.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(st)(P.at)),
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
                    e.toDisplayString(A.$t("还没有进度记录")),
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
                  task: p.value,
                  can: c.value.can,
                  names: c.value.names,
                  onChanged: $
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            g.value === "progress" ? (e.openBlock(), e.createElementBlock("section", xk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(A.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Yk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(A.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": b[3] || (b[3] = (P) => k.percent = P),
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
                    "onUpdate:modelValue": b[4] || (b[4] = (P) => k.percent = P),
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
                b[24] || (b[24] = e.createElementVNode(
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
                  e.toDisplayString(A.$t("状态")),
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
                  e.toDisplayString(p.value.status === "not_started" ? A.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : A.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", Xk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(A.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": b[5] || (b[5] = (P) => k.note = P),
                  rows: "3",
                  placeholder: A.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, Zk), [
                  [e.vModelText, k.note]
                ])
              ]),
              e.createElementVNode("div", eg, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value,
                  "data-test": "mm-progress-submit",
                  onClick: W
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
                    e.toDisplayString(A.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, tg),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[6] || (b[6] = (P) => g.value = "")
                  },
                  e.toDisplayString(A.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            g.value === "complete" ? (e.openBlock(), e.createElementBlock("section", lg, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(A.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                ng,
                e.toDisplayString(A.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", ag, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(A.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": b[7] || (b[7] = (P) => S.value = P),
                  rows: "3",
                  placeholder: A.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, og), [
                  [e.vModelText, S.value]
                ])
              ]),
              e.createElementVNode("div", sg, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value,
                  "data-test": "mm-complete-submit",
                  onClick: oe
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
                    e.toDisplayString(A.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, rg),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[8] || (b[8] = (P) => g.value = "")
                  },
                  e.toDisplayString(A.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            g.value === "raise" ? (e.openBlock(), e.createElementBlock("section", ig, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(C.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                cg,
                e.toDisplayString(A.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": A.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(qt), (P, te) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: te,
                      class: e.normalizeClass({ on: D.target === te })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": b[9] || (b[9] = (ne) => D.target = ne),
                        type: "radio",
                        value: te
                      }, null, 8, mg), [
                        [e.vModelRadio, D.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString(P),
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
                  e.toDisplayString(A.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": b[10] || (b[10] = (P) => D.reason = P),
                  rows: "3",
                  placeholder: A.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, pg), [
                  [e.vModelText, D.reason]
                ])
              ]),
              e.createElementVNode("label", vg, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(A.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": b[11] || (b[11] = (P) => D.suggestion = P),
                  rows: "2",
                  placeholder: A.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, kg), [
                  [e.vModelText, D.suggestion]
                ])
              ]),
              D.target === "time" ? (e.openBlock(), e.createElementBlock("label", gg, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(A.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": b[12] || (b[12] = (P) => D.suggestedDue = P),
                  type: "date",
                  min: e.unref(Al)(),
                  "data-test": "mm-raise-due"
                }, null, 8, fg), [
                  [e.vModelText, D.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", yg, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value || !D.reason.trim() || !D.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: ee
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
                    e.toDisplayString(A.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, $g),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[13] || (b[13] = (P) => g.value = "")
                  },
                  e.toDisplayString(A.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          H.value && !g.value ? (e.openBlock(), e.createElementBlock("footer", Eg, [
            u.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-accept",
              onClick: M
            }, [
              b[25] || (b[25] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(A.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, Ng)) : e.createCommentVNode("v-if", !0),
            u.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-object",
              onClick: b[14] || (b[14] = (P) => f("raise"))
            }, [
              b[26] || (b[26] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(A.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, Vg)) : e.createCommentVNode("v-if", !0),
            u.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-progress",
              onClick: b[15] || (b[15] = (P) => f("progress"))
            }, [
              b[27] || (b[27] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(A.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, hg)) : e.createCommentVNode("v-if", !0),
            u.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-complete",
              onClick: b[16] || (b[16] = (P) => f("complete"))
            }, [
              b[28] || (b[28] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(A.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, bg)) : e.createCommentVNode("v-if", !0),
            u.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: d.value,
              "data-test": "mm-task-change",
              onClick: b[17] || (b[17] = (P) => f("raise"))
            }, [
              b[29] || (b[29] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(A.$t("申请变更")),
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
    const n = s, r = e.ref(null), m = e.ref(!1);
    let o = null;
    function c() {
      m.value && n("close"), m.value = !1;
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
          onMousedown: i[3] || (i[3] = e.withModifiers((h) => m.value = !0, ["self"])),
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
              onClose: i[0] || (i[0] = (h) => n("close")),
              onChanged: i[1] || (i[1] = (h) => n("changed")),
              onRole: i[2] || (i[2] = (h) => n("role", h))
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
}, zg = { class: "mm-tasks__card" }, Ag = { class: "mm-tasks__main" }, Lg = {
  class: "mm-tasks__bar",
  "data-test": "mm-tasks-filters"
}, jg = ["aria-label"], Fg = ["aria-selected", "title", "data-test", "onClick"], Og = ["disabled", "aria-label", "title"], Ug = {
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
    ], m = {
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
    function c(se) {
      const le = o.find((O) => O.key === se);
      return le ? le.key === "any" ? { dueFrom: "", dueTo: "" } : Gr(le.days) : null;
    }
    function a() {
      return { projectId: "", meetingId: "", name: "", assigneeId: "", ownerId: "", status: "", ...c("any") };
    }
    const d = e.ref("all"), i = e.reactive(a()), h = e.ref([]), g = e.ref(""), k = e.ref(0), S = e.ref(!1), D = e.ref(!1), p = e.ref(""), u = n, v = e.computed(() => ({ projects: H.value, ...xr(h.value, i) })), H = e.computed(() => {
      const se = /* @__PURE__ */ new Map();
      for (const le of h.value) {
        const O = se.get(le.projectId) ?? { id: le.projectId, label: le.projectName || le.projectId, count: 0 };
        O.count += 1, se.set(le.projectId, O);
      }
      return [...se.values()];
    }), L = e.computed(() => Tt(h.value, i)), C = e.computed(() => !i.dueFrom && !i.dueTo ? 0 : Tt(h.value, i, ["due"]).length - L.value.length), w = e.computed({
      get() {
        const se = o.find((le) => {
          const O = c(le.key);
          return O.dueFrom === i.dueFrom && O.dueTo === i.dueTo;
        });
        return se ? se.key : "custom";
      },
      set(se) {
        const le = c(se);
        le && Object.assign(i, le);
      }
    }), T = e.computed(() => {
      const se = o.find((ce) => ce.key === w.value);
      if (se) return se.label;
      const le = `${(/* @__PURE__ */ new Date()).getFullYear()}-`, O = (ce) => ce.startsWith(le) ? ce.slice(le.length) : ce;
      return `${i.dueFrom ? O(i.dueFrom) : "…"} ~ ${i.dueTo ? O(i.dueTo) : "…"}`;
    }), z = e.computed(() => JSON.stringify(i) !== JSON.stringify(a())), B = e.computed(() => S.value && !D.value ? t.t("加载中…") : h.value.length ? t.t("没有符合筛选条件的任务") : m[d.value]);
    function f() {
      Object.assign(i, a());
    }
    e.watch(v, (se) => {
      i.projectId && !se.projects.some((le) => le.id === i.projectId) && (i.projectId = ""), i.meetingId && !se.meetings.some((le) => le.id === i.meetingId) && (i.meetingId = ""), i.assigneeId && !se.assignees.some((le) => le.id === i.assigneeId) && (i.assigneeId = ""), i.ownerId && !se.owners.some((le) => le.id === i.ownerId) && (i.ownerId = ""), i.status && !se.statuses.some((le) => le.id === i.status) && (i.status = "");
    });
    let V = 0;
    async function $() {
      const se = ++V;
      S.value = !0;
      try {
        const le = await ae("task.list", { view: d.value });
        if (se !== V) return;
        h.value = Array.isArray(le) ? le : [], D.value = !0, p.value = "";
      } catch (le) {
        se === V && (p.value = de.errorMessage(le));
      } finally {
        se === V && (S.value = !1);
      }
    }
    async function M() {
      k.value += 1, await $();
    }
    e.watch(d, () => {
      $();
    });
    function W(se) {
      Bt.value = se, u("role", se);
    }
    e.watch(g, (se) => {
      se || W("");
    });
    function oe() {
      const se = qe.value;
      se.tab !== "tasks" || se.link?.kind !== "task" || (g.value = se.link.id);
    }
    e.watch(() => qe.value.seq, oe);
    let ee = null, A = null, b = 0;
    function P() {
      ee && clearTimeout(ee), ee = setTimeout(() => {
        ee = null, b = Date.now(), M();
      }, 250);
    }
    function te() {
      ee || Date.now() - b < 800 || P();
    }
    s({ refresh: te });
    let ne = !1;
    return e.onMounted(async () => {
      oe(), b = Date.now(), await M(), !ne && (A = We((se) => {
        se.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(se.scope) || P();
      }));
    }), e.onBeforeUnmount(() => {
      ne = !0, A?.(), A = null, ee && clearTimeout(ee), Bt.value = "";
    }), (se, le) => (e.openBlock(), e.createElementBlock("div", Tg, [
      e.createElementVNode("header", Ig, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(se.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(se.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        )
      ]),
      p.value ? (e.openBlock(), e.createElementBlock("p", Mg, [
        le[13] || (le[13] = e.createElementVNode(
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
      e.createElementVNode("section", zg, [
        e.createElementVNode("div", Ag, [
          e.createCommentVNode(`
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        `),
          e.createElementVNode("div", Lg, [
            e.createElementVNode("div", {
              class: "mm-seg",
              role: "tablist",
              "aria-label": se.$t("任务视图")
            }, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(r, (O) => e.createElementVNode("button", {
                  key: O.key,
                  type: "button",
                  role: "tab",
                  "aria-selected": d.value === O.key,
                  class: e.normalizeClass({ on: d.value === O.key }),
                  title: O.hint,
                  "data-test": `mm-tasks-view-${O.key}`,
                  onClick: (ce) => d.value = O.key
                }, e.toDisplayString(O.title), 11, Fg)),
                64
                /* STABLE_FRAGMENT */
              ))
            ], 8, jg),
            e.createVNode(Qe, {
              modelValue: i.projectId,
              "onUpdate:modelValue": le[0] || (le[0] = (O) => i.projectId = O),
              label: se.$t("项目"),
              options: v.value.projects,
              "data-test": "mm-tasks-project"
            }, null, 8, ["modelValue", "label", "options"]),
            e.createVNode(Qe, {
              modelValue: i.meetingId,
              "onUpdate:modelValue": le[1] || (le[1] = (O) => i.meetingId = O),
              label: se.$t("会议"),
              options: v.value.meetings,
              disabled: !v.value.meetings.length,
              "data-test": "mm-tasks-meeting"
            }, null, 8, ["modelValue", "label", "options", "disabled"]),
            e.createVNode(Qe, {
              modelValue: i.ownerId,
              "onUpdate:modelValue": le[2] || (le[2] = (O) => i.ownerId = O),
              label: se.$t("派发人"),
              options: v.value.owners,
              disabled: !v.value.owners.length,
              hint: se.$t("任务负责人（确认方案、把任务派发出去的人）"),
              "data-test": "mm-tasks-owner"
            }, null, 8, ["modelValue", "label", "options", "disabled", "hint"]),
            z.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link mm-tasks__reset",
              "data-test": "mm-tasks-reset",
              onClick: f
            }, [
              le[14] || (le[14] = e.createElementVNode(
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
                e.toDisplayString(se.$t("重置")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            le[15] || (le[15] = e.createElementVNode(
              "span",
              { class: "grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-icon-btn",
              disabled: S.value,
              "aria-label": se.$t("刷新"),
              title: se.$t("刷新"),
              onClick: M
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(S.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, Og)
          ]),
          C.value ? (e.openBlock(), e.createElementBlock("p", Ug, [
            le[16] || (le[16] = e.createElementVNode(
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
              e.toDisplayString(se.$t("另有 {n} 项任务的截止日期不在所选范围", { n: C.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                "data-test": "mm-tasks-due-clear",
                onClick: le[3] || (le[3] = (O) => w.value = "any")
              },
              e.toDisplayString(se.$t("不限日期")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createVNode(Ev, {
            tasks: L.value,
            "selected-id": g.value,
            actions: "",
            "empty-text": B.value,
            onSelect: le[10] || (le[10] = (O) => g.value = O.id),
            onView: le[11] || (le[11] = (O) => g.value = O.id)
          }, {
            "head-title": e.withCtx(() => [
              e.createVNode(Qe, {
                variant: "head",
                label: se.$t("任务"),
                active: !!i.name.trim(),
                value: i.name.trim(),
                "data-test": "mm-tasks-name-filter"
              }, {
                default: e.withCtx(() => [
                  e.createElementVNode("label", Pg, [
                    le[17] || (le[17] = e.createElementVNode(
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
                      "onUpdate:modelValue": le[4] || (le[4] = (O) => i.name = O),
                      type: "search",
                      placeholder: se.$t("任务名称（支持模糊匹配）"),
                      "aria-label": se.$t("任务名称"),
                      "data-test": "mm-tasks-name"
                    }, null, 8, Rg), [
                      [e.vModelText, i.name]
                    ])
                  ]),
                  e.createElementVNode("p", qg, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(se.$t("连续片段、空格分开的几个词、按顺序出现的字都能找到")),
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
                        onClick: le[5] || (le[5] = (O) => i.name = "")
                      },
                      e.toDisplayString(se.$t("清除")),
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
                "onUpdate:modelValue": le[6] || (le[6] = (O) => i.assigneeId = O),
                variant: "head",
                label: se.$t("部门负责人"),
                options: v.value.assignees,
                hint: se.$t("部门负责人（接收并执行任务的人）"),
                "data-test": "mm-tasks-assignee"
              }, null, 8, ["modelValue", "label", "options", "hint"])
            ]),
            "head-due": e.withCtx(() => [
              e.createVNode(Qe, {
                variant: "head",
                label: se.$t("截止"),
                active: !!(i.dueFrom || i.dueTo),
                value: T.value,
                "data-test": "mm-tasks-due"
              }, {
                default: e.withCtx(({ close: O }) => [
                  e.createElementVNode("ul", {
                    class: "mm-fm-pop__list",
                    role: "listbox",
                    "aria-label": se.$t("截止日期范围")
                  }, [
                    (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o, (ce) => e.createElementVNode("li", {
                        key: ce.key
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          role: "option",
                          class: e.normalizeClass(["mm-fm-pop__opt", { on: w.value === ce.key }]),
                          "aria-selected": w.value === ce.key,
                          "data-test": `mm-tasks-due-preset-${ce.key}`,
                          onClick: (N) => {
                            w.value = ce.key, O();
                          }
                        }, [
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(ce.label),
                            1
                            /* TEXT */
                          ),
                          w.value === ce.key ? (e.openBlock(), e.createElementBlock("i", Wg)) : e.createCommentVNode("v-if", !0)
                        ], 10, Kg)
                      ])),
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ], 8, Hg),
                  le[18] || (le[18] = e.createElementVNode(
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
                    e.toDisplayString(w.value === "custom" ? se.$t("自定义（已选）") : se.$t("自定义")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("div", {
                    class: "mm-fm-pop__range",
                    role: "group",
                    "aria-label": se.$t("截止日期范围")
                  }, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": le[7] || (le[7] = (ce) => i.dueFrom = ce),
                      type: "date",
                      max: i.dueTo || void 0,
                      "aria-label": se.$t("开始日期"),
                      "data-test": "mm-tasks-due-from"
                    }, null, 8, Yg), [
                      [e.vModelText, i.dueFrom]
                    ]),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(se.$t("至")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": le[8] || (le[8] = (ce) => i.dueTo = ce),
                      type: "date",
                      min: i.dueFrom || void 0,
                      "aria-label": se.$t("结束日期"),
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
                "onUpdate:modelValue": le[9] || (le[9] = (O) => i.status = O),
                variant: "head",
                label: se.$t("状态"),
                options: v.value.statuses,
                "data-test": "mm-tasks-status"
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            _: 1
            /* STABLE */
          }, 8, ["tasks", "selected-id", "empty-text"])
        ])
      ]),
      g.value ? (e.openBlock(), e.createBlock(Cg, {
        key: g.value,
        "task-id": g.value,
        "refresh-seq": k.value,
        onClose: le[12] || (le[12] = (O) => g.value = ""),
        onChanged: M,
        onRole: W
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
function Pe(l, s) {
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
  return Pe(rt(l), -r);
}
function af(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime();
  const r = (7 - (n.getDay() + 6) % 7) % 7;
  return Pe(rt(l), r);
}
function Ul(l, s, n, r) {
  const m = rt(n), o = s.filter((p) => p.status !== "cancelled"), c = (p) => {
    const u = rt(p.createdAt || n), v = tf(p.due);
    let H = v !== null ? Pe(v, 1) : Math.max(Pe(m, 1), Pe(u, 1));
    H <= u && (H = Pe(u, 1));
    const L = p.status === "done" && p.doneAt ? rt(p.doneAt) : void 0, C = p.overdue && v !== null && p.status !== "done" && m >= H ? Pe(m, 1) : void 0;
    return { id: p.id, title: p.title, start: u, end: H, noDue: v === null, doneDay: L, lateUntil: C, percent: Math.max(0, Math.min(100, Math.round(p.percent || 0))), tone: lf(p), task: p };
  }, a = (p, u) => p.start - u.start || p.end - u.end || p.title.localeCompare(u.title), d = (p, u) => {
    const v = u.map(c).sort(a), H = [
      ...v.flatMap((L) => [L.start, L.end, ...L.lateUntil ? [L.lateUntil] : []]),
      ...p ? [p.day, Pe(p.day, 1)] : []
    ];
    return {
      meeting: p,
      tasks: v,
      span: v.length ? { start: Math.min(...H), end: Math.max(...H) } : null,
      done: u.filter((L) => L.status === "done").length,
      overdue: u.filter((L) => L.overdue && L.status !== "done").length
    };
  }, i = new Set(l.map((p) => p.id)), h = [...l].sort((p, u) => p.time - u.time || p.title.localeCompare(u.title)).map((p) => d({ ...p, day: rt(p.time) }, o.filter((u) => u.meetingId === p.id))), g = o.filter((p) => !i.has(p.meetingId));
  g.length && h.push(d(null, g));
  const k = [m, Pe(m, 1), ...h.flatMap((p) => [...p.span ? [p.span.start, p.span.end] : [], ...p.meeting ? [p.meeting.day] : []])], S = nf(Pe(Math.min(...k), -2), r), D = af(Pe(Math.max(...k), 3), r);
  return { from: S, to: D, days: Ol(S, D), today: m, groups: h };
}
function of(l, s, n) {
  const r = Ul(l, s, n, "day");
  return r.days <= 50 ? "day" : r.days <= 220 ? "week" : "month";
}
function sf(l, s) {
  const n = [];
  let r = l;
  for (; r < s; ) {
    const m = new Date(r), o = Math.min(new Date(m.getFullYear(), m.getMonth() + 1, 1).getTime(), s);
    n.push({ start: r, end: o, label: `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}` }), r = o;
  }
  return n;
}
function rf(l, s, n) {
  if (n === "month") return [];
  const r = [];
  for (let m = l; m < s; m = Pe(m, n === "day" ? 1 : 7)) {
    const o = new Date(m);
    r.push(n === "day" ? { at: m, label: String(o.getDate()), weekend: o.getDay() === 0 || o.getDay() === 6 } : { at: m, label: `${o.getMonth() + 1}/${o.getDate()}` });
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
}, gf = { class: "mm-gantt__row head" }, ff = { class: "mm-gantt__label head" }, yf = { class: "mm-gantt__track head" }, $f = { class: "mm-gantt__months" }, Ef = {
  key: 0,
  class: "mm-gantt__ticks"
}, Nf = { class: "mm-gantt__body" }, Vf = ["title"], hf = ["data-test"], bf = { class: "mm-gantt__label" }, _f = ["aria-expanded", "aria-label", "disabled", "onClick"], Bf = ["title", "onClick"], wf = {
  key: 1,
  class: "mm-gantt__name static"
}, Sf = { class: "mm-gantt__track" }, Df = ["title", "aria-label"], Cf = ["data-test"], Tf = { class: "mm-gantt__label" }, If = ["title", "onClick"], Mf = { class: "mm-gantt__track" }, zf = ["title", "aria-label", "data-test", "onClick"], Af = ["title", "data-test"], Lf = ["title"], Vt = 260, jf = /* @__PURE__ */ e.defineComponent({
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
    ], r = () => s.now ?? Date.now(), m = e.ref(of(s.meetings, s.tasks, r())), o = e.computed(() => Ul(s.meetings, s.tasks, r(), m.value)), c = e.computed(() => Zg[m.value]), a = e.computed(() => o.value.days * c.value), d = e.computed(() => sf(o.value.from, o.value.to)), i = e.computed(() => rf(o.value.from, o.value.to, m.value)), h = (f) => Ol(o.value.from, f) * c.value, g = e.computed(() => s.tasks.filter((f) => f.status !== "cancelled")), k = e.computed(() => g.value.length), S = e.computed(() => g.value.filter((f) => f.status === "done").length), D = e.computed(() => g.value.filter((f) => f.overdue && f.status !== "done").length), p = e.reactive(/* @__PURE__ */ new Set()), u = (f) => f.meeting?.id || "__other", v = (f) => f.tasks.length > 0 && !p.has(u(f));
    function H(f) {
      const V = u(f);
      p.has(V) ? p.delete(V) : p.add(V);
    }
    function L(f) {
      return f === "failed" ? "bad" : f === "dispatched" || f === "ended" ? "ok" : "brand";
    }
    function C(f) {
      return f.task.status === "done" ? Ct(f.task) : `${f.percent}% · ${Ct(f.task)}`;
    }
    function w(f) {
      const V = [
        f.title,
        t.t("负责人 {name}", { name: [f.task.assigneeName, f.task.deptName].filter(Boolean).join(" · ") }),
        t.t("下发 {d}", { d: Xe(f.task.createdAt) }) + " · " + (f.noDue ? t.t("没有截止日") : t.t("截止 {d}", { d: f.task.due })),
        `${C(f)}${f.task.overdue && f.task.status !== "done" ? ` · ${t.t("逾期 {n} 天", { n: f.task.overdueDays })}` : ""}`
      ];
      return f.doneDay !== void 0 && V.push(t.t("完成于 {d}", { d: Xe(f.task.doneAt) })), V.join(`
`);
    }
    const T = e.ref(null);
    function z(f = !1) {
      const V = T.value;
      if (!V) return;
      const $ = typeof getComputedStyle == "function" && getComputedStyle(V).direction === "rtl", M = Math.max(0, h(o.value.today) - (V.clientWidth - Vt) / 3) * ($ ? -1 : 1);
      f && typeof V.scrollTo == "function" ? V.scrollTo({ left: M, behavior: "smooth" }) : V.scrollLeft = M;
    }
    function B(f) {
      m.value = f, e.nextTick(() => z());
    }
    return e.onMounted(() => {
      e.nextTick(() => z());
    }), e.watch(T, (f) => {
      f && e.nextTick(() => z());
    }), (f, V) => (e.openBlock(), e.createElementBlock("div", cf, [
      e.createElementVNode("div", df, [
        e.createElementVNode(
          "span",
          mf,
          e.toDisplayString(f.$t("{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）", { m: l.meetings.length, t: k.value, d: S.value, o: D.value })),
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
          "aria-label": f.$t("图例")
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
              e.toDisplayString(f.$t("会议")),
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
              e.toDisplayString(f.$t("进行中")),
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
              e.toDisplayString(f.$t("待接收")),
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
              e.toDisplayString(f.$t("已完成")),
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
              e.toDisplayString(f.$t("异议处理中")),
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
              e.toDisplayString(f.$t("逾期")),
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
              e.toDisplayString(f.$t("今天")),
              1
              /* TEXT */
            )
          ])
        ], 8, uf),
        e.createElementVNode("div", {
          class: "mm-gantt__scale",
          role: "tablist",
          "aria-label": f.$t("时间刻度")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n, ($) => e.createElementVNode("button", {
              key: $.key,
              type: "button",
              role: "tab",
              "aria-selected": m.value === $.key,
              class: e.normalizeClass({ on: m.value === $.key }),
              "data-test": `mm-gantt-scale-${$.key}`,
              onClick: (M) => B($.key)
            }, e.toDisplayString($.label), 11, vf)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, pf),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-gantt-today",
          onClick: V[0] || (V[0] = ($) => z(!0))
        }, [
          V[8] || (V[8] = e.createElementVNode(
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
          ref: T,
          class: e.normalizeClass(["mm-gantt__frame", `scale-${m.value}`]),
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
                  e.toDisplayString(f.$t("会议 / 任务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", yf, [
                  e.createElementVNode("div", $f, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(d.value, ($) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: $.start,
                          style: e.normalizeStyle({ insetInlineStart: `${h($.start)}px`, width: `${h($.end) - h($.start)}px` })
                        },
                        e.toDisplayString($.label),
                        5
                        /* TEXT, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ]),
                  i.value.length ? (e.openBlock(), e.createElementBlock("div", Ef, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(i.value, ($) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: $.at,
                          class: e.normalizeClass({ we: $.weekend, today: $.at === o.value.today }),
                          style: e.normalizeStyle({ insetInlineStart: `${h($.at)}px`, width: `${m.value === "day" ? c.value : c.value * 7}px` })
                        },
                        e.toDisplayString($.label),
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
                  style: e.normalizeStyle({ insetInlineStart: `${Vt + h(o.value.today) + c.value / 2}px` }),
                  title: f.$t("今天"),
                  "aria-hidden": "true"
                }, null, 12, Vf),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(o.value.groups, ($) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: $.meeting?.id || "__other"
                    },
                    [
                      e.createCommentVNode(" 会议行：菱形 = 开会那天；浅色条 = 这场会派出去的任务从头到尾的时间段 "),
                      e.createElementVNode("div", {
                        class: "mm-gantt__row meeting",
                        "data-test": `mm-gantt-m-${$.meeting?.id || "other"}`
                      }, [
                        e.createElementVNode("div", bf, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-gantt__fold",
                            "aria-expanded": v($),
                            "aria-label": v($) ? f.$t("收起") : f.$t("展开"),
                            disabled: !$.tasks.length,
                            onClick: (M) => H($)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(v($) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, _f),
                          $.meeting ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "mm-gantt__name",
                            title: f.$t("打开会议：{t}", { t: $.meeting.title }),
                            onClick: (M) => e.unref(Me)({ kind: "meeting", id: $.meeting.id })
                          }, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString($.meeting.title),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("small", null, [
                              e.createTextVNode(
                                e.toDisplayString(e.unref(Xe)($.meeting.time)) + " · " + e.toDisplayString(e.unref(At)[$.meeting.status] || $.meeting.status),
                                1
                                /* TEXT */
                              ),
                              $.tasks.length ? (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 0 },
                                [
                                  e.createTextVNode(
                                    " · " + e.toDisplayString(f.$t("{d}/{n} 项完成", { d: $.done, n: $.tasks.length })),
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
                              e.toDisplayString(f.$t("其他任务")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(f.$t("不属于上面任何一场会议")) + " · " + e.toDisplayString(f.$t("{d}/{n} 项完成", { d: $.done, n: $.tasks.length })),
                              1
                              /* TEXT */
                            )
                          ]))
                        ]),
                        e.createElementVNode("div", Sf, [
                          $.span ? (e.openBlock(), e.createElementBlock(
                            "i",
                            {
                              key: 0,
                              class: "mm-gantt__span",
                              style: e.normalizeStyle({ insetInlineStart: `${h($.span.start)}px`, width: `${h($.span.end) - h($.span.start)}px` }),
                              "aria-hidden": "true"
                            },
                            null,
                            4
                            /* STYLE */
                          )) : e.createCommentVNode("v-if", !0),
                          $.meeting ? (e.openBlock(), e.createElementBlock("i", {
                            key: 1,
                            class: e.normalizeClass(["mm-gantt__dia", L($.meeting.status)]),
                            style: e.normalizeStyle({ insetInlineStart: `${h($.meeting.day) + c.value / 2}px` }),
                            title: `${$.meeting.title} · ${e.unref(st)($.meeting.time)}`,
                            role: "img",
                            "aria-label": f.$t("{t}，{d} 开会", { t: $.meeting.title, d: e.unref(Xe)($.meeting.time) })
                          }, null, 14, Df)) : e.createCommentVNode("v-if", !0)
                        ])
                      ], 8, hf),
                      e.createCommentVNode(" 任务行 "),
                      v($) ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        e.renderList($.tasks, (M) => (e.openBlock(), e.createElementBlock("div", {
                          key: M.id,
                          class: "mm-gantt__row task",
                          "data-test": `mm-gantt-t-${M.id}`
                        }, [
                          e.createElementVNode("div", Tf, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-gantt__name task",
                              title: f.$t("打开任务：{t}", { t: M.title }),
                              onClick: (W) => e.unref(Me)({ kind: "task", id: M.id })
                            }, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(M.title),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("small", null, [
                                e.createTextVNode(
                                  e.toDisplayString(M.task.assigneeName),
                                  1
                                  /* TEXT */
                                ),
                                M.task.deptName ? (e.openBlock(), e.createElementBlock(
                                  e.Fragment,
                                  { key: 0 },
                                  [
                                    e.createTextVNode(
                                      " · " + e.toDisplayString(M.task.deptName),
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
                              class: e.normalizeClass(["mm-gantt__task", [M.tone, { nodue: M.noDue }]]),
                              style: e.normalizeStyle({ insetInlineStart: `${h(M.start)}px`, width: `${Math.max(c.value, h(M.end) - h(M.start))}px` }),
                              title: w(M),
                              "aria-label": w(M),
                              "data-test": `mm-gantt-bar-${M.id}`,
                              onClick: (W) => e.unref(Me)({ kind: "task", id: M.id })
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: "fill",
                                  style: e.normalizeStyle({ width: `${M.percent}%` }),
                                  "aria-hidden": "true"
                                },
                                null,
                                4
                                /* STYLE */
                              )
                            ], 14, zf),
                            M.lateUntil ? (e.openBlock(), e.createElementBlock("i", {
                              key: 0,
                              class: "mm-gantt__late",
                              style: e.normalizeStyle({ insetInlineStart: `${h(M.end)}px`, width: `${h(M.lateUntil) - h(M.end)}px` }),
                              title: f.$t("逾期 {n} 天", { n: M.task.overdueDays }),
                              "data-test": `mm-gantt-late-${M.id}`
                            }, null, 12, Af)) : e.createCommentVNode("v-if", !0),
                            M.doneDay !== void 0 ? (e.openBlock(), e.createElementBlock("i", {
                              key: 1,
                              class: "mm-gantt__done",
                              style: e.normalizeStyle({ insetInlineStart: `${h(M.doneDay) + c.value / 2}px` }),
                              title: f.$t("完成于 {d}", { d: e.unref(Xe)(M.task.doneAt) }),
                              "aria-hidden": "true"
                            }, null, 12, Lf)) : e.createCommentVNode("v-if", !0),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-gantt__pct", M.tone]),
                                style: e.normalizeStyle({ insetInlineStart: `${Math.max(h(M.end), M.lateUntil ? h(M.lateUntil) : 0) + 6}px` })
                              },
                              e.toDisplayString(C(M)),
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
        e.toDisplayString(f.$t("这个项目还没有会议和任务")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Ff = /* @__PURE__ */ ge(jf, [["__scopeId", "data-v-1efd3c33"]]), Of = {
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
    const s = l, n = e.computed(() => s.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), r = e.computed(() => jt.renderMarkdown(s.report.markdown || ""));
    return (m, o) => (e.openBlock(), e.createElementBlock("article", Of, [
      e.createElementVNode("header", Uf, [
        e.createElementVNode("div", Pf, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(l.report.kind === "summary" ? m.$t("项目总结报告") : m.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          l.report.periodFrom && l.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            Rf,
            e.toDisplayString(m.$t("统计区间 {a} ~ {b}", { a: e.unref(Ht)(l.report.periodFrom), b: e.unref(Ht)(l.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(m.$t("生成于 {t}", { t: e.unref(Ye)(l.report.generatedAt) })),
            1
            /* TEXT */
          ),
          l.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            qf,
            e.toDisplayString(m.$t("修改于 {t}", { t: e.unref(Ye)(l.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          l.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Hf,
            e.toDisplayString(m.$t("{who} 于 {t} 审核通过", { who: l.approverName || "—", t: e.unref(Ye)(l.report.approvedAt) })),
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
              e.toDisplayString(e.unref(xe)(n.value.completionRate)) + "%",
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
              e.toDisplayString(m.$t("已取消")),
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
            e.toDisplayString(m.$t("报告里的数字由系统按任务数据计算，模型只写叙述")),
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
    const n = l, r = s, m = Be.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.ref(0), d = e.ref(""), i = e.ref(null);
    let h = null;
    const g = e.computed(() => {
      const B = [...n.project.weeklyReports ?? []];
      return i.value && !B.some((f) => f.id === i.value.id) && B.push(i.value), B.sort((f, V) => V.generatedAt - f.generatedAt);
    }), k = e.computed(() => g.value.find((B) => B.id === d.value) ?? g.value[0] ?? null), S = e.computed(() => ye.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [n.project.id, n.focusReportId], () => {
      d.value = n.focusReportId && g.value.some((B) => B.id === n.focusReportId) ? n.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => n.project.id, () => {
      i.value = null, c.value = "";
    });
    const D = e.ref(null), p = e.reactive({ left: !1, right: !1 });
    function u() {
      const B = D.value;
      if (!B) {
        p.left = !1, p.right = !1;
        return;
      }
      const f = B.scrollWidth - B.clientWidth, V = Math.abs(B.scrollLeft), $ = getComputedStyle(B).direction === "rtl", M = V <= 1, W = V >= f - 1;
      p.left = f > 1 && ($ ? !W : !M), p.right = f > 1 && ($ ? !M : !W);
    }
    function v(B) {
      const f = D.value;
      f && f.scrollBy({ left: B * Math.max(160, f.clientWidth * 0.8), behavior: "smooth" });
    }
    function H(B) {
      const f = D.value;
      !f || f.scrollWidth <= f.clientWidth || Math.abs(B.deltaY) <= Math.abs(B.deltaX) || (f.scrollLeft += B.deltaY, B.preventDefault());
    }
    function L(B) {
      e.nextTick(() => {
        D.value?.querySelector(`[data-id="${CSS.escape(B)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    }
    function C(B) {
      d.value = B, L(B);
    }
    function w(B) {
      const f = g.value;
      if (!f.length) return;
      const V = D.value ? getComputedStyle(D.value).direction === "rtl" : !1, $ = Math.max(0, f.findIndex((W) => W.id === k.value?.id));
      let M = $;
      if (B.key === "ArrowRight") M = V ? $ - 1 : $ + 1;
      else if (B.key === "ArrowLeft") M = V ? $ + 1 : $ - 1;
      else if (B.key === "Home") M = 0;
      else if (B.key === "End") M = f.length - 1;
      else return;
      B.preventDefault(), M = Math.max(0, Math.min(f.length - 1, M)), C(f[M].id), e.nextTick(() => D.value?.querySelector(`[data-id="${CSS.escape(f[M].id)}"]`)?.focus());
    }
    const T = typeof ResizeObserver < "u" ? new ResizeObserver(() => u()) : null;
    e.watch(D, (B, f) => {
      f && T?.unobserve(f), B && T?.observe(B), u();
    }), e.onMounted(u), e.watch(() => g.value.length, () => {
      e.nextTick(u);
    }), e.watch(() => k.value?.id, (B) => {
      B && L(B);
    });
    async function z() {
      o.value = !0, c.value = "", a.value = 0;
      const B = Date.now();
      h = setInterval(() => {
        a.value = Math.floor((Date.now() - B) / 1e3);
      }, 1e3);
      try {
        const f = await ae("project.report.generate", { id: n.project.id });
        f?.id && (i.value = f, d.value = f.id), m.success(t.t("进度报告已生成")), r("changed");
      } catch (f) {
        c.value = de.errorMessage(f);
      } finally {
        o.value = !1, h && clearInterval(h), h = null;
      }
    }
    return e.onBeforeUnmount(() => {
      h && clearInterval(h), T?.disconnect();
    }), (B, f) => (e.openBlock(), e.createElementBlock("div", Jf, [
      e.createElementVNode("div", Qf, [
        e.createElementVNode(
          "p",
          Xf,
          e.toDisplayString(l.canGenerate ? B.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: S.value }) : B.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: S.value })),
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
          onClick: z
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
            e.toDisplayString(o.value ? B.$t("生成中… {s} 秒", { s: a.value }) : B.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, Zf)) : e.createCommentVNode("v-if", !0)
      ]),
      o.value && a.value > 60 ? (e.openBlock(), e.createElementBlock("p", ey, [
        f[3] || (f[3] = e.createElementVNode(
          "i",
          { class: "ri-time-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(B.$t("比平时慢，模型还在写叙述；数字已由系统算好，模型不可用时会用模板兜底。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", ty, [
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
          e.createElementVNode("div", ny, [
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
                  "aria-label": B.$t("向左滚动"),
                  "data-test": "mm-report-prev",
                  onClick: f[0] || (f[0] = (V) => v(-1))
                }, [...f[5] || (f[5] = [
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
                  ref: D,
                  class: "mm-prp__list",
                  role: "listbox",
                  "aria-orientation": "horizontal",
                  "aria-label": B.$t("进度报告列表"),
                  onScrollPassive: u,
                  onWheel: H,
                  onKeydown: w
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(g.value, (V) => (e.openBlock(), e.createElementBlock("li", {
                      key: V.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        tabindex: V.id === k.value?.id ? 0 : -1,
                        "aria-selected": V.id === k.value?.id,
                        class: e.normalizeClass({ on: V.id === k.value?.id }),
                        "data-id": V.id,
                        "data-test": `mm-report-${V.id}`,
                        onClick: ($) => C(V.id)
                      }, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(V.periodFrom && V.periodTo ? `${e.unref(Xe)(V.periodFrom)} ~ ${e.unref(Xe)(V.periodTo)}` : e.unref(Ye)(V.generatedAt)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(B.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(xe)(V.stats?.completionRate), n: V.stats?.overdue ?? 0 })),
                          1
                          /* TEXT */
                        )
                      ], 10, sy)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, oy),
                p.left || p.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !p.right,
                  "aria-label": B.$t("向右滚动"),
                  "data-test": "mm-report-next",
                  onClick: f[1] || (f[1] = (V) => v(1))
                }, [...f[6] || (f[6] = [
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
            k.value ? (e.openBlock(), e.createBlock(Pl, {
              key: 0,
              report: k.value
            }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
          ])
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        ly,
        e.toDisplayString(B.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), cy = /* @__PURE__ */ ge(iy, [["__scopeId", "data-v-04251c77"]]), dy = {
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
}, yy = { class: "ss-muted" }, $y = ["disabled"], Ey = ["disabled"], Ny = ["disabled"], Vy = { class: "ss-muted" }, hy = ["disabled"], by = ["disabled"], _y = {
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
    const n = l, r = s, m = je.useDialog(), o = Be.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.ref(""), i = e.ref(!1), h = e.ref(""), g = e.ref(Date.now());
    let k = null;
    const S = e.computed(() => n.project.summary ?? null), D = e.computed(() => n.members?.find((w) => w.id === S.value?.approvedBy)?.name || ""), p = e.computed(() => {
      const w = n.project.closeCheck?.at, T = w ? Math.max(0, Math.floor((g.value - w) / 1e3)) : 0;
      return w ? T > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(T / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: T }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => n.project.id, () => {
      i.value = !1, d.value = "";
    }), e.onMounted(() => {
      k = setInterval(() => {
        g.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      k && clearInterval(k);
    });
    async function u(w, T, z, B) {
      c.value = !0, a.value = w, d.value = "";
      try {
        return await ae(T, z), o.success(B), r("changed"), !0;
      } catch (f) {
        return d.value = de.errorMessage(f), !1;
      } finally {
        c.value = !1, a.value = "";
      }
    }
    function v() {
      h.value = S.value?.markdown ?? "", i.value = !0;
    }
    async function H() {
      await u("save", "project.summary.save", { id: n.project.id, markdown: h.value }, t.t("总结报告已保存")) && (i.value = !1);
    }
    async function L(w) {
      w && !await m.confirm({
        title: t.t("重新生成总结报告"),
        message: S.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!S.value?.editedAt
      }) || await u("regen", "project.summary.regenerate", { id: n.project.id }, t.t("总结报告已重新生成"));
    }
    async function C() {
      await m.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await u("approve", "project.summary.approve", { id: n.project.id }, t.t("项目已归档"));
    }
    return (w, T) => (e.openBlock(), e.createElementBlock("div", dy, [
      d.value ? (e.openBlock(), e.createElementBlock("p", my, [
        T[4] || (T[4] = e.createElementVNode(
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
        e.toDisplayString(w.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : S.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          l.generating ? (e.openBlock(), e.createElementBlock("p", gy, [
            T[8] || (T[8] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(w.$t("AI 正在重新生成总结报告，生成完会自动刷新")),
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
                  e.toDisplayString(w.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
                  1
                  /* TEXT */
                ),
                T[11] || (T[11] = e.createElementVNode(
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
                  onClick: T[2] || (T[2] = (z) => i.value = !1)
                }, e.toDisplayString(w.$t("取消")), 9, hy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || !h.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: H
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
                    e.toDisplayString(w.$t("保存修改")),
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
                  e.toDisplayString(w.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
                  1
                  /* TEXT */
                ),
                T[10] || (T[10] = e.createElementVNode(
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
                  onClick: v
                }, [
                  T[9] || (T[9] = e.createElementVNode(
                    "i",
                    { class: "ri-edit-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(w.$t("在线修改")),
                    1
                    /* TEXT */
                  )
                ], 8, $y),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-regen",
                  onClick: T[1] || (T[1] = (z) => L(!0))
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
                    e.toDisplayString(w.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, Ey),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-approve",
                  onClick: C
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
                    e.toDisplayString(w.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, Ny)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : l.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", _y, [
            T[12] || (T[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(w.$t("总结报告待项目负责人审核，审核通过后项目归档。")),
              1
              /* TEXT */
            )
          ])) : l.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", By, [
            T[13] || (T[13] = e.createElementVNode(
              "i",
              { class: "ri-archive-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(w.$t("项目已归档，全部内容只读。")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          i.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": T[3] || (T[3] = (z) => h.value = z),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": w.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, wy)), [
            [e.vModelText, h.value]
          ]) : (e.openBlock(), e.createBlock(Pl, {
            key: 5,
            report: S.value,
            "approver-name": D.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          l.generating || c.value && a.value === "regen" ? (e.openBlock(), e.createElementBlock("div", py, [
            T[5] || (T[5] = e.createElementVNode(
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
                e.toDisplayString(w.$t("AI 正在生成项目总结报告…")),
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
          ])) : (e.openBlock(), e.createElementBlock("div", vy, [
            T[7] || (T[7] = e.createElementVNode(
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
                e.toDisplayString(w.$t("总结报告还没有生成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(l.isOwner ? w.$t("上次生成可能没成功，点「重新生成」再试一次") : w.$t("等项目负责人重新生成")),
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
              onClick: T[0] || (T[0] = (z) => L(!1))
            }, [
              T[6] || (T[6] = e.createElementVNode(
                "i",
                { class: "ri-refresh-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(w.$t("重新生成")),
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
const zt = Rl.default, Cy = { class: "mm-pp" }, Ty = {
  key: 0,
  class: "mm-pp__chosen"
}, Iy = ["aria-label", "onClick"], My = { key: 1 }, zy = { class: "mm-pp__search" }, Ay = ["placeholder"], Ly = ["aria-multiselectable"], jy = { class: "mm-pp__dept" }, Fy = ["aria-selected", "disabled", "data-test", "onClick"], Oy = { key: 0 }, Uy = {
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
    const n = l, r = s, m = e.ref(""), o = e.computed(() => {
      const k = n.modelValue;
      return Array.isArray(k) ? k : k ? [k] : [];
    }), c = (k) => o.value.includes(k), a = (k) => n.depts.find((S) => S.id === k)?.name || "", d = e.computed(() => n.people.filter((k) => !k.left)), i = e.computed(() => o.value.map((k) => n.people.find((S) => S.id === k)).filter((k) => !!k)), h = e.computed(() => {
      const k = [], S = /* @__PURE__ */ new Map();
      for (const D of d.value) {
        if (!Qt(D, a(D.deptId), m.value)) continue;
        const p = S.get(D.deptId) ?? [];
        p.push(D), S.set(D.deptId, p);
      }
      for (const D of n.depts) {
        const p = S.get(D.id);
        p?.length && k.push({ id: D.id, name: D.name, people: p }), S.delete(D.id);
      }
      for (const [D, p] of S) k.push({ id: D, name: a(D) || "—", people: p });
      return k;
    });
    function g(k) {
      if (!n.multiple) {
        r("update:modelValue", k);
        return;
      }
      if (c(k)) {
        if (n.locked?.includes(k)) return;
        r("update:modelValue", o.value.filter((S) => S !== k));
      } else
        r("update:modelValue", [...o.value, k]);
    }
    return (k, S) => (e.openBlock(), e.createElementBlock("div", Cy, [
      l.multiple && i.value.length ? (e.openBlock(), e.createElementBlock("div", Ty, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(i.value, (D) => (e.openBlock(), e.createElementBlock("span", {
            key: D.id,
            class: "mm-pp__chip"
          }, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ background: e.unref(_e)(D.name).color }),
                "aria-hidden": "true"
              },
              e.toDisplayString(e.unref(_e)(D.name).text),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(D.name) + " ",
              1
              /* TEXT */
            ),
            l.locked?.includes(D.id) ? (e.openBlock(), e.createElementBlock(
              "em",
              My,
              e.toDisplayString(l.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": k.$t("移除 {name}", { name: D.name }),
              onClick: (p) => g(D.id)
            }, [...S[1] || (S[1] = [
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
        S[2] || (S[2] = e.createElementVNode(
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
          "onUpdate:modelValue": S[0] || (S[0] = (D) => m.value = D),
          type: "search",
          placeholder: k.$t("搜索姓名、部门")
        }, null, 8, Ay), [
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
          e.renderList(h.value, (D) => (e.openBlock(), e.createElementBlock("li", {
            key: D.id
          }, [
            e.createElementVNode(
              "p",
              jy,
              e.toDisplayString(D.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(D.people, (p) => (e.openBlock(), e.createElementBlock("button", {
                key: p.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: c(p.id) }]),
                "aria-selected": c(p.id),
                disabled: l.locked?.includes(p.id) && c(p.id),
                "data-test": `mm-pp-${p.id}`,
                onClick: (u) => g(p.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(_e)(p.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(_e)(p.name).text),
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
                  Oy,
                  e.toDisplayString(p.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                c(p.id) ? (e.openBlock(), e.createElementBlock("b", Uy)) : e.createCommentVNode("v-if", !0)
              ], 10, Fy))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        h.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          Py,
          e.toDisplayString(k.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, Ly)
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
    const n = l, r = s, m = e.ref([]), o = e.ref([]), c = e.ref([]), a = e.ref(!1), d = e.ref(""), i = e.computed(() => c.value.length !== n.memberIds.length || c.value.some((k) => !n.memberIds.includes(k))), h = e.computed(() => n.memberIds.filter((k) => !c.value.includes(k)).map((k) => m.value.find((S) => S.id === k)?.name || n.members?.find((S) => S.id === k)?.name || k));
    e.watch(() => n.open, async (k) => {
      if (k) {
        c.value = [...n.memberIds], d.value = "";
        try {
          const S = await ae("people.list"), D = (n.members ?? []).filter((p) => !(S?.people ?? []).some((u) => u.id === p.id)).map((p) => ({ ...p, left: !1 }));
          m.value = [...S?.people ?? [], ...D], o.value = S?.depts ?? [];
        } catch (S) {
          d.value = de.errorMessage(S);
        }
      }
    }, { immediate: !0 });
    async function g() {
      a.value = !0, d.value = "";
      try {
        const k = [.../* @__PURE__ */ new Set([n.ownerId, ...c.value])], S = await ae("project.members", { id: n.projectId, memberIds: k });
        r("saved", S);
      } catch (k) {
        d.value = de.errorMessage(k);
      } finally {
        a.value = !1;
      }
    }
    return (k, S) => (e.openBlock(), e.createBlock(zt, {
      open: l.open,
      title: k.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: S[2] || (S[2] = (D) => r("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: S[1] || (S[1] = (D) => r("close"))
          },
          e.toDisplayString(k.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !i.value,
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
        ], 8, Gy)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", qy, [
          e.createElementVNode(
            "p",
            Hy,
            e.toDisplayString(k.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(tt, {
            modelValue: c.value,
            "onUpdate:modelValue": S[0] || (S[0] = (D) => c.value = D),
            people: m.value,
            depts: o.value,
            locked: [l.ownerId],
            "locked-hint": k.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          h.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            Ky,
            e.toDisplayString(k.$t("将移除：{names}", { names: h.value.join(k.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          d.value ? (e.openBlock(), e.createElementBlock("p", Wy, [
            S[3] || (S[3] = e.createElementVNode(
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
}, v1 = ["aria-label"], k1 = { class: "ss-muted" }, g1 = { class: "mm-block-list" }, f1 = { class: "t" }, y1 = ["onClick"], $1 = {
  class: "mm-pd__tabs",
  role: "tablist"
}, E1 = ["aria-selected", "data-test", "onClick"], N1 = { key: 0 }, El = 10, V1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(l, { emit: s }) {
    const n = l, r = s, m = je.useDialog(), o = Be.useNotificationStore(), c = e.ref(null), a = e.ref(!1), d = e.ref(!1), i = e.ref(""), h = e.ref("gantt"), g = e.ref(""), k = e.ref(null), S = e.ref(!1), D = e.ref(!1), p = e.ref(null), u = e.computed(() => c.value?.project ?? null), v = e.computed(() => u.value ? ai(u.value.status) : 0), H = e.computed(() => !!u.value && u.value.ownerId === ye.value?.me.person?.id), L = e.computed(() => [
      { key: "gantt", title: t.t("甘特图"), count: void 0 },
      { key: "reports", title: t.t("进度报告"), count: u.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]), C = t.listSeparator(), w = e.computed(() => {
      const ee = c.value?.members ?? [], A = u.value?.ownerId;
      return [...ee.filter((b) => b.id === A), ...ee.filter((b) => b.id !== A)];
    }), T = e.computed(() => w.value.length > El ? w.value.slice(0, El - 1) : w.value), z = e.computed(() => w.value.slice(T.value.length));
    let B = 0, f = !1;
    async function V() {
      const ee = n.projectId;
      if (!ee) return;
      const A = ++B;
      a.value = !0;
      try {
        const b = await ae("project.get", { id: ee });
        if (f || A !== B || ee !== n.projectId) return;
        c.value = b, r("role", ni(b.project, ye.value?.me.person?.id)), i.value = "";
      } catch (b) {
        !f && A === B && (i.value = de.errorMessage(b));
      } finally {
        !f && A === B && (a.value = !1);
      }
    }
    e.watch(() => n.projectId, () => {
      c.value = null, k.value = null, S.value = !1, D.value = !1, g.value = "", h.value = "gantt", V();
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      V();
    }), e.watch(() => n.focus?.seq, () => {
      n.focus && (h.value = n.focus.tab, g.value = n.focus.reportId || "");
    }, { immediate: !0 });
    async function $() {
      if (!u.value || d.value) return;
      const ee = u.value.id;
      if (!(!await m.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || f || n.projectId !== ee)) {
        d.value = !0, i.value = "";
        try {
          const b = await ae("project.close", { id: ee });
          if (f) return;
          if (n.projectId !== ee) {
            r("changed");
            return;
          }
          b?.ok ? (k.value = null, o.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), h.value = "summary") : k.value = si(b?.items), await V(), r("changed");
        } catch (b) {
          !f && n.projectId === ee && (i.value = de.errorMessage(b));
        } finally {
          f || (d.value = !1);
        }
      }
    }
    async function M() {
      await V(), r("changed");
    }
    async function W() {
      D.value = !1, o.success(t.t("成员已更新")), await V(), r("changed");
    }
    function oe(ee) {
      S.value && p.value && !p.value.contains(ee.target) && (S.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", oe)), e.onBeforeUnmount(() => {
      f = !0, document.removeEventListener("click", oe);
    }), (ee, A) => (e.openBlock(), e.createElementBlock("section", Jy, [
      a.value && !c.value ? (e.openBlock(), e.createElementBlock("p", Qy, [
        A[5] || (A[5] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(ee.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("p", Xy, [
        A[6] || (A[6] = e.createElementVNode(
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
      c.value && u.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", Zy, [
            e.createElementVNode("div", e1, [
              e.createElementVNode("h3", {
                title: u.value.desc || void 0
              }, e.toDisplayString(u.value.name), 9, t1),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(oi)(u.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(kt)[u.value.status]),
                3
                /* TEXT, CLASS */
              ),
              A[11] || (A[11] = e.createElementVNode(
                "span",
                { class: "grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", {
                class: "mm-steps",
                "aria-label": ee.$t("项目状态")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Ll), (b, P) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: b },
                    [
                      P > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: P <= v.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: P < v.value, on: P === v.value }]),
                        "aria-current": P === v.value ? "step" : void 0
                      }, [
                        A[7] || (A[7] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(kt)[b]),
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
                  ref: p,
                  class: "mm-more"
                },
                [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "mm-more__btn",
                    "aria-label": ee.$t("更多"),
                    "aria-expanded": S.value,
                    "data-test": "mm-project-more",
                    onClick: A[0] || (A[0] = e.withModifiers((b) => S.value = !S.value, ["stop"]))
                  }, [...A[8] || (A[8] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, a1),
                  S.value ? (e.openBlock(), e.createElementBlock("div", o1, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !c.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: A[1] || (A[1] = (b) => {
                        S.value = !1, D.value = !0;
                      })
                    }, [
                      A[9] || (A[9] = e.createElementVNode(
                        "i",
                        { class: "ri-team-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(ee.$t("编辑成员")),
                        1
                        /* TEXT */
                      )
                    ], 8, s1),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: A[2] || (A[2] = (b) => {
                        S.value = !1, V();
                      })
                    }, [
                      A[10] || (A[10] = e.createElementVNode(
                        "i",
                        { class: "ri-refresh-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(ee.$t("刷新")),
                        1
                        /* TEXT */
                      )
                    ])
                  ])) : e.createCommentVNode("v-if", !0)
                ],
                512
                /* NEED_PATCH */
              ),
              c.value.can.close && u.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn primary",
                disabled: d.value,
                "data-test": "mm-project-close",
                onClick: $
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
                  e.toDisplayString(ee.$t("发起结项")),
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
                e.toDisplayString(ee.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: c.value.ownerName, n: c.value.members.length, date: e.unref(Ht)(u.value.createdAt) })),
                1
                /* TEXT */
              ),
              c.value.members.length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-avs",
                role: "list",
                "aria-label": ee.$t("成员"),
                "data-test": "mm-project-members"
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(T.value, (b) => (e.openBlock(), e.createElementBlock("i", {
                    key: b.id,
                    role: "listitem",
                    class: e.normalizeClass({ owner: b.id === u.value.ownerId }),
                    style: e.normalizeStyle({ background: e.unref(_e)(b.name).color }),
                    title: b.id === u.value.ownerId ? ee.$t("{name}（负责人）", { name: b.name }) : b.name,
                    "aria-label": b.name
                  }, e.toDisplayString(e.unref(_e)(b.name).text), 15, m1))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                z.value.length ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  role: "listitem",
                  class: "more",
                  title: z.value.map((b) => b.name).join(e.unref(C)),
                  "data-test": "mm-project-members-more"
                }, "+" + e.toDisplayString(z.value.length), 9, u1)) : e.createCommentVNode("v-if", !0)
              ], 8, d1)) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          k.value ? (e.openBlock(), e.createElementBlock("section", p1, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(ee.$t("结项检查未通过，还有 {n} 项未完成", { n: k.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": ee.$t("关闭"),
                onClick: A[3] || (A[3] = (b) => k.value = null)
              }, [...A[12] || (A[12] = [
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
              e.toDisplayString(ee.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", g1, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(k.value, (b) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${b.kind}-${b.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(Et)(b, c.value.tasks, { canArbitrate: !!c.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(Et)(b, c.value.tasks, { canArbitrate: !!c.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", f1, [
                    e.createTextVNode(
                      e.toDisplayString(b.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      " · " + e.toDisplayString(b.reason),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: (P) => e.unref(Me)(e.unref(Et)(b, c.value.tasks, { canArbitrate: !!c.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(Et)(b, c.value.tasks, { canArbitrate: !!c.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    A[13] || (A[13] = e.createElementVNode(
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
          e.createElementVNode("nav", $1, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(L.value, (b) => (e.openBlock(), e.createElementBlock("button", {
                key: b.key,
                type: "button",
                role: "tab",
                "aria-selected": h.value === b.key,
                class: e.normalizeClass({ on: h.value === b.key }),
                "data-test": `mm-pd-tab-${b.key}`,
                onClick: (P) => h.value = b.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(b.title),
                  1
                  /* TEXT */
                ),
                b.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  N1,
                  e.toDisplayString(b.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, E1))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          h.value === "gantt" ? (e.openBlock(), e.createBlock(Ff, {
            key: 1,
            meetings: c.value.meetings,
            tasks: c.value.tasks
          }, null, 8, ["meetings", "tasks"])) : h.value === "reports" ? (e.openBlock(), e.createBlock(cy, {
            key: 2,
            project: u.value,
            "focus-report-id": g.value,
            "can-generate": c.value.can.generateReport ?? u.value.status !== "archived",
            onChanged: M
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(Dy, {
            key: 3,
            project: u.value,
            can: c.value.can,
            members: c.value.members,
            generating: !!c.value.summaryGenerating,
            "is-owner": H.value,
            onChanged: M
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value && u.value ? (e.openBlock(), e.createBlock(Yy, {
        key: 3,
        open: D.value,
        "project-id": u.value.id,
        "owner-id": u.value.ownerId,
        "member-ids": u.value.memberIds,
        members: c.value.members,
        onClose: A[4] || (A[4] = (b) => D.value = !1),
        onSaved: W
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), h1 = /* @__PURE__ */ ge(V1, [["__scopeId", "data-v-eaf6aae5"]]), b1 = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, _1 = { class: "ss-field" }, B1 = ["placeholder"], w1 = { class: "ss-field" }, S1 = ["placeholder"], D1 = { class: "mm-pcd__cols" }, C1 = { class: "mm-pcd__f" }, T1 = { class: "mm-pcd__f" }, I1 = { class: "ss-muted" }, M1 = {
  key: 0,
  class: "ss-note danger"
}, z1 = ["disabled"], A1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, r = s, m = e.ref([]), o = e.ref([]), c = e.ref(!1), a = e.ref(""), d = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), i = e.computed(() => [.../* @__PURE__ */ new Set([...d.ownerId ? [d.ownerId] : [], ...d.memberIds])]);
    e.watch(() => n.open, async (g) => {
      if (!g) return;
      const k = ye.value?.me.person?.id || "";
      Object.assign(d, { name: "", desc: "", ownerId: k, memberIds: k ? [k] : [] }), a.value = "";
      try {
        const S = await ae("people.list");
        m.value = S?.people ?? [], o.value = S?.depts ?? [];
      } catch (S) {
        a.value = de.errorMessage(S);
      }
    }, { immediate: !0 }), e.watch(() => d.ownerId, (g) => {
      g && !d.memberIds.includes(g) && (d.memberIds = [g, ...d.memberIds]);
    });
    async function h() {
      c.value = !0, a.value = "";
      try {
        const g = await ae("project.create", { name: d.name.trim(), desc: d.desc.trim(), ownerId: d.ownerId, memberIds: i.value });
        r("created", g);
      } catch (g) {
        a.value = de.errorMessage(g);
      } finally {
        c.value = !1;
      }
    }
    return (g, k) => (e.openBlock(), e.createBlock(zt, {
      open: l.open,
      title: g.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: k[5] || (k[5] = (S) => r("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: k[4] || (k[4] = (S) => r("close"))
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
          onClick: h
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
        ], 8, z1)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", b1, [
          e.createElementVNode("label", _1, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(g.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": k[0] || (k[0] = (S) => d.name = S),
              type: "text",
              maxlength: "60",
              placeholder: g.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, B1), [
              [e.vModelText, d.name]
            ])
          ]),
          e.createElementVNode("label", w1, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(g.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": k[1] || (k[1] = (S) => d.desc = S),
              rows: "3",
              placeholder: g.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, S1), [
              [e.vModelText, d.desc]
            ])
          ]),
          e.createElementVNode("div", D1, [
            e.createElementVNode("div", C1, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(tt, {
                modelValue: d.ownerId,
                "onUpdate:modelValue": k[2] || (k[2] = (S) => d.ownerId = S),
                people: m.value,
                depts: o.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", T1, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.$t("项目成员（{n} 人）", { n: i.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(tt, {
                modelValue: d.memberIds,
                "onUpdate:modelValue": k[3] || (k[3] = (S) => d.memberIds = S),
                people: m.value,
                depts: o.value,
                locked: d.ownerId ? [d.ownerId] : [],
                "locked-hint": g.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            I1,
            e.toDisplayString(g.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          a.value ? (e.openBlock(), e.createElementBlock("p", M1, [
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
}), L1 = /* @__PURE__ */ ge(A1, [["__scopeId", "data-v-ed67c1d7"]]), j1 = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, F1 = { class: "mm-pagehead" }, O1 = { class: "mm-search" }, U1 = ["placeholder", "aria-label"], P1 = { class: "mm-pagehead__right" }, R1 = ["aria-label"], q1 = ["aria-selected", "data-test", "onClick"], H1 = {
  key: 0,
  class: "ss-note danger"
}, K1 = { class: "mm-projects__grid" }, W1 = { class: "mm-plist" }, G1 = {
  key: 0,
  class: "mm-plist__empty"
}, x1 = {
  key: 1,
  class: "mm-plist__empty"
}, Y1 = ["data-test", "onClick"], J1 = { class: "mm-pcard__top" }, Q1 = {
  key: 0,
  class: "mm-pcard__over"
}, X1 = { class: "mm-pcard__bot" }, Z1 = { class: "mm-bar" }, e$ = { class: "owner" }, t$ = { class: "mm-plist__foot" }, l$ = { class: "mm-projects__detail" }, n$ = {
  key: 1,
  class: "mm-projects__none"
}, a$ = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const r = ["active", "closing", "archived"], m = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, o = Be.useNotificationStore(), c = e.ref([]), a = e.ref("active"), d = e.ref(""), i = e.ref(""), h = e.ref(0), g = e.ref(null), k = e.ref(!1), S = e.ref(!1), D = e.ref(""), p = n;
    function u(b) {
      Bt.value = b, p("role", b);
    }
    e.watch(i, (b) => {
      b || u("");
    });
    const v = e.computed(() => Object.fromEntries(r.map((b) => [b, c.value.filter((P) => P.status === b).length]))), H = e.computed(() => {
      const b = d.value.trim().toLowerCase();
      return c.value.filter((P) => P.status === a.value && (!b || `${P.name} ${P.ownerName}`.toLowerCase().includes(b)));
    }), L = (b) => typeof b.rate == "number" && Number.isFinite(b.rate) ? xe(b.rate) : zl(b.done, b.total);
    async function C() {
      S.value = !0;
      try {
        const b = await ae("project.list", {});
        c.value = Array.isArray(b) ? b : [], D.value = "", T();
      } catch (b) {
        D.value = de.errorMessage(b);
      } finally {
        S.value = !1;
      }
    }
    let w = !0;
    function T() {
      const b = c.value.find((P) => P.id === i.value);
      if (b) {
        b.status !== a.value && (a.value = b.status);
        return;
      }
      if (!(i.value && g.value)) {
        if (w && !v.value[a.value]) {
          const P = r.find((te) => v.value[te] > 0);
          P && (a.value = P);
        }
        w = !1, i.value = H.value[0]?.id ?? "";
      }
    }
    e.watch(a, () => {
      H.value.some((b) => b.id === i.value) || (i.value = H.value[0]?.id ?? "");
    });
    function z(b) {
      i.value = b, g.value = null;
    }
    async function B(b) {
      if (c.value.some((P) => P.id === b)) return b;
      for (const P of c.value)
        try {
          const te = await ae("project.get", { id: P.id });
          if (te?.project?.weeklyReports?.some((ne) => ne.id === b) || te?.project?.summary?.id === b) return P.id;
        } catch {
        }
      return "";
    }
    async function f() {
      const b = qe.value;
      if (b.tab !== "projects") return;
      const P = ri(b.link);
      if (!P) return;
      let te = P.projectId || "", ne = P.reportId;
      if (b.link?.kind === "report" && !b.link.anchor && (te = await B(b.link.id), te === b.link.id && (ne = void 0)), !te) {
        o.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const se = c.value.find((le) => le.id === te);
      se && (a.value = se.status), d.value = "", i.value = te, g.value = { tab: P.tab, reportId: ne, seq: b.seq };
    }
    e.watch(() => qe.value.seq, () => {
      f();
    });
    async function V(b) {
      k.value = !1, o.success(t.t("项目已创建")), a.value = "active", d.value = "", await C(), b?.id && z(b.id);
    }
    let $ = null, M = null, W = 0;
    function oe() {
      $ && clearTimeout($), $ = setTimeout(() => {
        $ = null, W = Date.now(), C(), h.value += 1;
      }, 250);
    }
    function ee() {
      $ || Date.now() - W < 800 || oe();
    }
    s({ refresh: ee });
    let A = !1;
    return e.onMounted(async () => {
      W = Date.now(), await C(), !A && (await f(), !A && (M = We((b) => {
        b.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(b.scope) || oe();
      })));
    }), e.onBeforeUnmount(() => {
      A = !0, M?.(), M = null, $ && clearTimeout($), Bt.value = "";
    }), (b, P) => (e.openBlock(), e.createElementBlock("div", j1, [
      e.createCommentVNode(" 顶栏（2026-12-02）：去掉「项目」标题；搜索对齐左侧项目列表，状态筛选对齐右侧详情 "),
      e.createElementVNode("header", F1, [
        e.createElementVNode("label", O1, [
          P[4] || (P[4] = e.createElementVNode(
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
            "onUpdate:modelValue": P[0] || (P[0] = (te) => d.value = te),
            type: "search",
            placeholder: b.$t("搜索项目"),
            "aria-label": b.$t("搜索项目"),
            "data-test": "mm-projects-search"
          }, null, 8, U1), [
            [e.vModelText, d.value]
          ])
        ]),
        e.createElementVNode("div", P1, [
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": b.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(r, (te) => e.createElementVNode("button", {
                key: te,
                type: "button",
                role: "tab",
                "aria-selected": a.value === te,
                class: e.normalizeClass({ on: a.value === te }),
                "data-test": `mm-projects-filter-${te}`,
                onClick: (ne) => a.value = te
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(kt)[te]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(v.value[te]),
                  1
                  /* TEXT */
                )
              ], 10, q1)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, R1),
          P[6] || (P[6] = e.createElementVNode(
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
            onClick: P[1] || (P[1] = (te) => k.value = !0)
          }, [
            P[5] || (P[5] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(b.$t("新建项目")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      D.value ? (e.openBlock(), e.createElementBlock("p", H1, [
        P[7] || (P[7] = e.createElementVNode(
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
      e.createElementVNode("div", K1, [
        e.createElementVNode("aside", W1, [
          S.value && !c.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            G1,
            e.toDisplayString(b.$t("加载中…")),
            1
            /* TEXT */
          )) : H.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            x1,
            e.toDisplayString(d.value ? b.$t("没有匹配的项目") : m[a.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(H.value, (te) => (e.openBlock(), e.createElementBlock("button", {
              key: te.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: te.id === i.value }]),
              "data-test": `mm-project-card-${te.id}`,
              onClick: (ne) => z(te.id)
            }, [
              e.createElementVNode("span", J1, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(te.name),
                  1
                  /* TEXT */
                ),
                te.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Q1,
                  e.toDisplayString(b.$t("逾期 {n}", { n: te.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", X1, [
                e.createElementVNode("i", Z1, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${L(te)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(L(te)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  e$,
                  e.toDisplayString(te.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, Y1))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            t$,
            e.toDisplayString(b.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", l$, [
          i.value ? (e.openBlock(), e.createBlock(h1, {
            key: 0,
            "project-id": i.value,
            "refresh-seq": h.value,
            focus: g.value,
            onChanged: C,
            onRole: u
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", n$, [
            P[9] || (P[9] = e.createElementVNode(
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
              e.toDisplayString(c.value.length ? b.$t("选择左侧的一个项目查看详情") : b.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !c.value.length && e.unref(ye)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: P[2] || (P[2] = (te) => k.value = !0)
            }, [
              P[8] || (P[8] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(b.$t("新建项目")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]))
        ])
      ]),
      e.createVNode(L1, {
        open: k.value,
        onClose: P[3] || (P[3] = (te) => k.value = !1),
        onCreated: V
      }, null, 8, ["open"])
    ]));
  }
}), o$ = /* @__PURE__ */ ge(a$, [["__scopeId", "data-v-952ccf24"]]), s$ = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, r$ = { class: "mm-rec__tip" }, i$ = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, c$ = { class: "mm-rec__bar" }, d$ = ["disabled"], m$ = {
  key: 0,
  class: "mm-rec__dot"
}, u$ = { class: "mm-rec__meter" }, p$ = {
  key: 0,
  class: "ss-note warn"
}, v$ = ["src"], k$ = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, Nl = 10, g$ = 15, f$ = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(l, { emit: s }) {
    const n = s, r = e.ref("idle"), m = e.ref(0), o = e.ref(0), c = e.ref(""), a = e.ref("");
    let d = null, i = null, h = [], g = null, k = 0, S = null, D = 0;
    function p() {
      g && (clearInterval(g), g = null), k && (cancelAnimationFrame(k), k = 0);
      try {
        d?.getTracks().forEach((C) => C.stop());
      } catch {
      }
      d = null;
      try {
        S?.close();
      } catch {
      }
      S = null, o.value = 0;
    }
    function u() {
      for (const C of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(C)) return C;
        } catch {
        }
      return "";
    }
    async function v() {
      c.value = "", a.value && (URL.revokeObjectURL(a.value), a.value = ""), n("reset");
      try {
        d = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (w) {
        c.value = w?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: w?.message || "-" }), p();
        return;
      }
      const C = u();
      try {
        i = C ? new MediaRecorder(d, { mimeType: C }) : new MediaRecorder(d);
      } catch (w) {
        c.value = t.t("这台电脑不支持录音：{p0}", { p0: w?.message || "-" }), p();
        return;
      }
      h = [], i.ondataavailable = (w) => {
        w.data && w.data.size && h.push(w.data);
      }, i.onstop = () => void L(i?.mimeType || C);
      try {
        S = new AudioContext();
        const w = S.createAnalyser();
        w.fftSize = 1024, S.createMediaStreamSource(d).connect(w);
        const T = new Uint8Array(w.fftSize), z = () => {
          w.getByteTimeDomainData(T);
          let B = 0;
          for (const f of T) B = Math.max(B, Math.abs(f - 128));
          o.value = Math.min(100, Math.round(B / 128 * 140)), k = requestAnimationFrame(z);
        };
        z();
      } catch {
      }
      D = Date.now(), m.value = 0, r.value = "recording", i.start(250), g = setInterval(() => {
        m.value = Math.floor((Date.now() - D) / 1e3), m.value >= g$ && H();
      }, 200);
    }
    function H() {
      i && i.state !== "inactive" && i.stop(), g && (clearInterval(g), g = null);
    }
    async function L(C) {
      const w = Math.round((Date.now() - D) / 100) / 10;
      p(), r.value = "done", m.value = Math.round(w);
      const T = new Blob(h, { type: C || "audio/webm" });
      if (!T.size) {
        c.value = t.t("没有录到声音，请重录");
        return;
      }
      a.value = URL.createObjectURL(T);
      const z = new Uint8Array(await T.arrayBuffer());
      let B = "";
      for (let V = 0; V < z.length; V += 32768) B += String.fromCharCode(...z.subarray(V, V + 32768));
      const f = /ogg/.test(C) ? "ogg" : /mp4/.test(C) ? "m4a" : "webm";
      n("recorded", { data: btoa(B), ext: f, seconds: w });
    }
    return e.onBeforeUnmount(() => {
      try {
        i && i.state !== "inactive" && i.stop();
      } catch {
      }
      p(), a.value && URL.revokeObjectURL(a.value);
    }), (C, w) => (e.openBlock(), e.createElementBlock("div", s$, [
      e.createElementVNode(
        "p",
        r$,
        e.toDisplayString(C.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        i$,
        e.toDisplayString(l.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", c$, [
        r.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", r.value === "idle" ? "primary" : ""]),
          disabled: l.disabled,
          "data-test": "mm-rec-start",
          onClick: v
        }, [
          w[0] || (w[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(r.value === "idle" ? C.$t("开始录音") : C.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, d$)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: H
        }, [
          w[1] || (w[1] = e.createElementVNode(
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
            class: e.normalizeClass(["mm-rec__time", { live: r.value === "recording", short: m.value > 0 && m.value < Nl && r.value !== "recording" }])
          },
          [
            r.value === "recording" ? (e.openBlock(), e.createElementBlock("i", m$)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(C.$t("{s} 秒", { s: m.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", u$, [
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
      r.value === "done" && m.value < Nl ? (e.openBlock(), e.createElementBlock("p", p$, [
        w[2] || (w[2] = e.createElementVNode(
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
      a.value ? (e.openBlock(), e.createElementBlock("audio", {
        key: 1,
        src: a.value,
        controls: "",
        class: "mm-rec__audio",
        "data-test": "mm-rec-preview"
      }, null, 8, v$)) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", k$, [
        w[3] || (w[3] = e.createElementVNode(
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
}), ql = /* @__PURE__ */ ge(f$, [["__scopeId", "data-v-f9d93abd"]]), y$ = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, $$ = { class: "mm-sp__head" }, E$ = { class: "ss-actions" }, N$ = ["disabled"], V$ = ["disabled", "title"], h$ = {
  key: 0,
  class: "ss-note warn"
}, b$ = { class: "ss-muted mm-sv__tip" }, _$ = {
  key: 2,
  class: "ss-note danger"
}, B$ = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, w$ = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, S$ = { class: "mm-sv__num" }, D$ = { class: "mm-sv__bar" }, C$ = { class: "mm-bar" }, T$ = { class: "mm-sv__tools" }, I$ = {
  class: "mm-subtabs",
  role: "tablist"
}, M$ = ["aria-selected", "data-test", "onClick"], z$ = { class: "mm-search" }, A$ = ["placeholder", "aria-label"], L$ = { class: "ss-table-wrap" }, j$ = { class: "ss-table mm-sv__table" }, F$ = { class: "mm-sv__ck" }, O$ = ["checked", "disabled", "aria-label", "title"], U$ = { class: "num" }, P$ = { key: 0 }, R$ = {
  colspan: "7",
  class: "mm-sv__empty"
}, q$ = ["data-test"], H$ = { class: "mm-sv__ck" }, K$ = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], W$ = ["data-test"], G$ = { class: "mm-sv__st" }, x$ = ["title"], Y$ = ["title", "data-test"], J$ = ["title", "data-test"], Q$ = { class: "mono" }, X$ = ["data-test"], Z$ = { class: "mono" }, eE = { class: "num" }, tE = ["disabled", "data-test", "onClick"], lE = ["disabled", "onClick"], nE = ["disabled", "data-test", "onClick"], aE = ["disabled", "data-test", "title", "onClick"], oE = ["disabled", "data-test", "onClick"], sE = ["disabled", "data-test", "onClick"], rE = ["disabled", "data-test", "onClick"], iE = ["disabled", "data-test", "onClick"], cE = ["disabled", "data-test", "onClick"], dE = ["onClick"], mE = { class: "mm-sv__foot" }, uE = ["aria-label"], pE = ["disabled", "aria-label"], vE = ["aria-current", "onClick"], kE = ["disabled", "aria-label"], gE = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, fE = { class: "mm-sv__f" }, yE = { class: "mm-sv__f" }, $E = {
  key: 0,
  class: "ss-muted"
}, EE = { class: "mm-sv__consent" }, NE = {
  key: 0,
  class: "ss-note danger"
}, VE = ["disabled"], hE = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, bE = { class: "mm-sv__f" }, _E = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, BE = { class: "mm-sv__consent" }, wE = ["disabled"], SE = { key: 0 }, DE = { key: 1 }, CE = {
  key: 1,
  class: "ss-note danger"
}, TE = ["disabled"], IE = 8, ME = /* @__PURE__ */ e.defineComponent({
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
    ], n = l, r = je.useDialog(), m = Be.useNotificationStore(), o = e.ref([]), c = e.ref(!1), a = e.ref(!1), d = e.ref(""), i = e.ref({}), h = e.ref(null), g = e.ref("all"), k = e.ref(""), S = e.ref(1), D = e.ref(!1), p = e.reactive({ personId: "", path: "", consent: !1 }), u = e.ref(""), v = e.ref(null), H = e.ref(!1), L = e.reactive({ personId: "", consent: !1, recorded: null }), C = e.ref(""), w = e.computed(() => !!ye.value?.pushChannel || !!ye.value?.wecomConnected), T = e.computed(() => ye.value?.me.person?.id || ""), z = e.computed(() => !!ye.value?.me.isAdmin);
    function B(R) {
      const G = R.collectedBy && R.collectedBy !== R.person.id ? t.t("{name} 代为采集", { name: R.collectedByName || R.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: R.consentBy && R.consentBy !== R.person.id ? R.consentByName || R.consentBy : t.t("本人"), by: G });
    }
    function f(R) {
      const G = R.quality;
      return G ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: G.speechSec, snr: G.snrDb, lv: G.levelDb }) : "";
    }
    function V(R) {
      return (R.samples || []).map((G) => t.t("{title}（{s} 秒）", { title: G.meetingTitle || G.meetingId, s: G.seconds })).join(`
`);
    }
    const $ = e.computed(() => ye.value?.pushChannel === "webhook"), M = e.computed(() => o.value.filter((R) => R.status === "collected").length), W = e.computed(() => zl(M.value, o.value.length)), oe = (R) => R === "all" ? o.value.length : o.value.filter((G) => G.status === R).length, ee = e.computed(() => o.value.filter((R) => g.value === "all" || R.status === g.value).filter((R) => Qt(R.person, R.deptName, k.value)).sort((R, G) => R.status === G.status ? (G.enrolledAt || 0) - (R.enrolledAt || 0) : R.status === "missing" ? -1 : 1)), A = e.computed(() => jl(ee.value, S.value, IE)), b = e.ref(/* @__PURE__ */ new Set()), P = e.ref(null), te = e.computed(() => b.value.size > 0), ne = e.computed(() => ee.value.filter((R) => !R.left).map((R) => R.person.id)), se = e.computed(() => Fl(b.value, ne.value));
    e.watch([se, P], ([R, G]) => {
      G && (G.indeterminate = R === "some");
    }, { immediate: !0 });
    const le = e.computed(() => gl(o.value, b.value)), O = e.computed(() => o.value.filter((R) => !R.left && R.status === "missing").length), ce = e.computed(() => te.value ? t.t("复制所选 {n} 人的链接", { n: le.value.rows.length }) : O.value ? t.t("复制采集链接（未采集 {n} 人）", { n: O.value }) : t.t("复制采集链接")), N = e.computed(() => te.value ? $.value ? t.t("发到企微群（所选 {n} 人）", { n: le.value.rows.length }) : t.t("推送给所选 {n} 人", { n: le.value.rows.length }) : $.value ? t.t("发送到企微群（未采集 {n} 人）", { n: O.value }) : t.t("推送到企微（未采集 {n} 人）", { n: O.value }));
    function Q(R) {
      if (R.left) return;
      const G = new Set(b.value);
      G.has(R.person.id) ? G.delete(R.person.id) : G.add(R.person.id), b.value = G;
    }
    function K() {
      b.value = ii(b.value, ne.value);
    }
    function me() {
      b.value = /* @__PURE__ */ new Set();
    }
    async function J() {
      c.value = !0;
      try {
        const R = await ae("voiceprint.list");
        if (o.value = Array.isArray(R) ? R : [], b.value.size) {
          const G = new Set(o.value.filter((ke) => !ke.left).map((ke) => ke.person.id)), Z = new Set([...b.value].filter((ke) => G.has(ke)));
          Z.size !== b.value.size && (b.value = Z);
        }
        d.value = "";
      } catch (R) {
        d.value = de.errorMessage(R);
      } finally {
        c.value = !1;
      }
    }
    e.watch(() => n.refreshSeq, () => {
      J();
    }, { immediate: !0 }), e.watch(() => L.personId, () => {
      L.consent = !1;
    });
    const j = (R) => o.value.find((G) => G.person.id === R)?.person.name || n.people.find((G) => G.id === R)?.name || R, I = e.computed(() => {
      const R = o.value.find((ke) => ke.person.id === L.personId), G = R?.person || n.people.find((ke) => ke.id === L.personId), Z = R?.deptName || n.depts.find((ke) => ke.id === G?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: Z,
        name: G?.name || ""
      });
    });
    async function x() {
      const R = await ae("voiceprint.link"), G = {};
      if (R && typeof R == "object" && Array.isArray(R.links))
        for (const Ee of R.links) Ee?.personId && Ee.url && (G[Ee.personId] = Ee.url);
      const Z = ye.value?.me.person?.id, ke = It(R);
      if (Z && ke && !G[Z] && (G[Z] = ke), !Object.keys(G).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return i.value = G, G;
    }
    async function ie() {
      a.value = !0, d.value = "";
      try {
        const R = await x(), G = gl(o.value, b.value, { fallbackAll: !0 }), Z = G.rows.filter((Ee) => R[Ee.person.id]);
        if (!Z.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const ke = Z.map((Ee) => `${Ee.person.name}${Ee.deptName ? ` · ${Ee.deptName}` : ""}${t.t("：")}${R[Ee.person.id]}`).join(`
`);
        await Mt(ke) ? m.success(G.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: Z.length }) : G.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: Z.length }) : t.t("已复制 {n} 人的采集链接", { n: Z.length })) : d.value = t.t("复制失败，请重试");
      } catch (R) {
        d.value = de.errorMessage(R);
      } finally {
        a.value = !1;
      }
    }
    async function ve(R) {
      a.value = !0, d.value = "";
      try {
        const Z = (i.value[R.person.id] ? i.value : await x())[R.person.id];
        if (!Z) throw new Error(t.t("没拿到 {name} 的采集链接", { name: R.person.name }));
        await Mt(Z) && m.success(t.t("已复制 {name} 的采集链接", { name: R.person.name }));
      } catch (G) {
        d.value = de.errorMessage(G);
      } finally {
        a.value = !1;
      }
    }
    async function Ne() {
      const R = le.value, G = R.mode === "picked", Z = G && R.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: R.collected }) : "";
      if (await r.confirm({
        title: $.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: G ? ($.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: R.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: R.rows.length })) + Z : $.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        a.value = !0, d.value = "", h.value = null;
        try {
          const Ee = await ae(
            "voiceprint.send",
            G ? { personIds: R.rows.map((Le) => Le.person.id) } : void 0
          );
          h.value = { sent: Number(Ee?.sent) || 0, failed: Array.isArray(Ee?.failed) ? Ee.failed : [] }, Ee?.skipped ? m.success(t.t("所有人都已采集过声纹，不用再发")) : h.value.failed.length || m.success(Ee?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (Ee) {
          d.value = de.errorMessage(Ee);
        } finally {
          a.value = !1;
        }
      }
    }
    async function we(R) {
      if (await r.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: R.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        a.value = !0, d.value = "";
        try {
          await ae("voiceprint.delete", { personId: R.person.id }), m.success(t.t("已删除并撤回授权")), await J();
        } catch (Z) {
          d.value = de.errorMessage(Z);
        } finally {
          a.value = !1;
        }
      }
    }
    async function he(R) {
      if (await r.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: R.person.name, n: R.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        a.value = !0, d.value = "";
        try {
          await ae("voiceprint.samples.clear", { personId: R.person.id }), m.success(t.t("已删除补充样本")), await J();
        } catch (Z) {
          d.value = de.errorMessage(Z);
        } finally {
          a.value = !1;
        }
      }
    }
    async function De(R) {
      const G = !R.autoLearn;
      if (!(!G && !await r.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: R.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        a.value = !0, d.value = "";
        try {
          await ae("voiceprint.autoLearn.set", { enabled: G, ...R.person.id !== T.value ? { personId: R.person.id } : {} }), m.success(G ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await J();
        } catch (Z) {
          d.value = de.errorMessage(Z);
        } finally {
          a.value = !1;
        }
      }
    }
    function fe(R) {
      Object.assign(p, { personId: R, path: "", consent: !1 }), u.value = "", v.value && (v.value.value = ""), D.value = !0;
    }
    function be(R) {
      const G = R.target.files?.[0];
      p.path = ui(G), u.value = G && !p.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function ze() {
      a.value = !0, u.value = "";
      try {
        await ae("voiceprint.enroll", { personId: p.personId, path: p.path, consent: !0 }), D.value = !1, m.success(t.t("声纹已采集")), await J();
      } catch (R) {
        u.value = de.errorMessage(R);
      } finally {
        a.value = !1;
      }
    }
    function Se(R) {
      Object.assign(L, { personId: R, consent: !1, recorded: null }), C.value = "", H.value = !0;
    }
    async function Ae() {
      if (!(!L.recorded || !L.personId)) {
        a.value = !0, C.value = "";
        try {
          const R = await ae("voiceprint.enrollData", {
            personId: L.personId,
            consent: !0,
            data: L.recorded.data,
            ext: L.recorded.ext
          });
          H.value = !1, m.success(R?.seconds ? t.t("声纹已采集（{s} 秒）", { s: R.seconds }) : t.t("声纹已采集")), await J();
        } catch (R) {
          C.value = de.errorMessage(R);
        } finally {
          a.value = !1;
        }
      }
    }
    return (R, G) => (e.openBlock(), e.createElementBlock("div", y$, [
      e.createElementVNode("header", $$, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(R.$t("声纹库")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(R.$t("员工在企微里打开采集链接，授权同意后录 10～15 秒，用于会议发言人识别（只在本场参会人中比对）")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", E$, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value || te.value && !le.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: ie
          }, [
            G[16] || (G[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(ce.value),
              1
              /* TEXT */
            )
          ], 8, N$),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !w.value || te.value && !le.value.rows.length,
            title: w.value ? "" : R.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: Ne
          }, [
            G[17] || (G[17] = e.createElementVNode(
              "i",
              { class: "ri-send-plane-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(N.value),
              1
              /* TEXT */
            )
          ], 8, V$)
        ])
      ]),
      w.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", h$, [
        G[18] || (G[18] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(R.$t("未连接企微：先在「消息推送」里配置企微自建应用或群机器人才能推送；也可以复制采集链接自己发。采集链接要先在「手机端」开启手机页服务。")),
          1
          /* TEXT */
        )
      ])),
      e.createElementVNode(
        "p",
        b$,
        e.toDisplayString(R.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
        1
        /* TEXT */
      ),
      h.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", h.value.failed.length ? "warn" : "ok"]),
          "data-test": "mm-vp-send-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(h.value.failed.length ? "ri-alert-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            " " + e.toDisplayString(R.$t("已推送 {a} 人", { a: h.value.sent })),
            1
            /* TEXT */
          ),
          h.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(R.$t("，{b} 人失败：{names}", { b: h.value.failed.length, names: h.value.failed.slice(0, 6).map((Z) => R.$t("{p0}（{p1}）", { p0: j(Z.personId), p1: e.unref(Te)(Z.error, R.$t("发送失败")) })).join(R.$t("；")) })),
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
      d.value ? (e.openBlock(), e.createElementBlock("p", _$, [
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
      te.value ? (e.openBlock(), e.createElementBlock("div", B$, [
        G[20] || (G[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(R.$t("已选 {n} 人", { n: le.value.rows.length })),
            1
            /* TEXT */
          ),
          le.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(R.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: le.value.collected })),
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
          e.toDisplayString(R.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", w$, [
        e.createElementVNode("div", S$, [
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
            "/ " + e.toDisplayString(R.$t("{n} 人", { n: o.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(R.$t("已采集")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", D$, [
          e.createElementVNode("i", C$, [
            e.createElementVNode(
              "b",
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
            e.toDisplayString(R.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: W.value, n: o.value.length - M.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", T$, [
        e.createElementVNode("nav", I$, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(s, (Z) => e.createElementVNode("button", {
              key: Z.key,
              type: "button",
              role: "tab",
              "aria-selected": g.value === Z.key,
              class: e.normalizeClass({ on: g.value === Z.key }),
              "data-test": `mm-vp-filter-${Z.key}`,
              onClick: (ke) => {
                g.value = Z.key, S.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(Z.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(oe(Z.key)),
                1
                /* TEXT */
              )
            ], 10, M$)),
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
        e.createElementVNode("label", z$, [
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
            "onUpdate:modelValue": G[0] || (G[0] = (Z) => k.value = Z),
            type: "search",
            placeholder: R.$t("搜索员工"),
            "aria-label": R.$t("搜索员工"),
            onInput: G[1] || (G[1] = (Z) => S.value = 1)
          }, null, 40, A$), [
            [e.vModelText, k.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: G[2] || (G[2] = (Z) => Se(""))
        }, [
          G[23] || (G[23] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(R.$t("现场录音")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-import",
          onClick: G[3] || (G[3] = (Z) => fe(""))
        }, [
          G[24] || (G[24] = e.createElementVNode(
            "i",
            { class: "ri-upload-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(R.$t("导入录音代为采集")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", L$, [
        e.createElementVNode("table", j$, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", F$, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: P,
                  type: "checkbox",
                  checked: se.value === "all",
                  disabled: !ne.value.length,
                  "aria-label": R.$t("全选当前筛选结果"),
                  title: R.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: ne.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: K
                }, null, 40, O$)
              ]),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(R.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(R.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(R.$t("状态")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(R.$t("授权时间（个保法单独同意）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(R.$t("采集时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                U$,
                e.toDisplayString(R.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            A.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", P$, [
              e.createElementVNode(
                "td",
                R$,
                e.toDisplayString(c.value ? R.$t("加载中…") : R.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(A.value.rows, (Z) => (e.openBlock(), e.createElementBlock("tr", {
                key: Z.person.id,
                class: e.normalizeClass({ picked: b.value.has(Z.person.id) }),
                "data-test": `mm-vp-row-${Z.person.id}`
              }, [
                e.createElementVNode("td", H$, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: b.value.has(Z.person.id),
                    disabled: !!Z.left,
                    "aria-label": R.$t("选择 {name}", { name: Z.person.name }),
                    title: Z.left ? R.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${Z.person.id}`,
                    onChange: (ke) => Q(Z)
                  }, null, 40, K$)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(dt, {
                    name: Z.person.name
                  }, null, 8, ["name"]),
                  Z.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${Z.person.id}`
                  }, e.toDisplayString(R.$t("已离职")), 9, W$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(Z.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", G$, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", Z.status === "collected" ? "ok" : "warn"]),
                      title: f(Z)
                    }, e.toDisplayString(Z.status === "collected" ? R.$t("已采集") : R.$t("未采集")), 11, x$),
                    Z.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: R.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${Z.person.id}`
                    }, e.toDisplayString(R.$t("建议重录")), 9, Y$)) : e.createCommentVNode("v-if", !0),
                    Z.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: R.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${Z.person.id}`
                    }, [
                      G[26] || (G[26] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(Z.extraCount ? R.$t("会议补充 {n} 条", { n: Z.extraCount }) : R.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, J$)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", Q$, [
                  e.createTextVNode(
                    e.toDisplayString(Z.consentAt ? e.unref(Ye)(Z.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  Z.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${Z.person.id}`
                  }, e.toDisplayString(B(Z)), 9, X$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  Z$,
                  e.toDisplayString(Z.enrolledAt ? e.unref(Ye)(Z.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", eE, [
                  Z.status === "collected" && Z.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: a.value,
                    "data-test": `mm-vp-del-${Z.person.id}`,
                    onClick: (ke) => we(Z)
                  }, e.toDisplayString(R.$t("删除（已离职）")), 9, tE)) : Z.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      Z.person.id === T.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (ke) => De(Z)
                          }, e.toDisplayString(Z.autoLearn ? R.$t("关闭会议补充") : R.$t("开启会议补充")), 9, lE),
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
                      )) : z.value && Z.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-learn-off-${Z.person.id}`,
                            onClick: (ke) => De(Z)
                          }, e.toDisplayString(R.$t("关闭会议补充")), 9, nE),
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
                      Z.extraCount && (Z.person.id === T.value || z.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-samples-clear-${Z.person.id}`,
                            title: V(Z),
                            onClick: (ke) => he(Z)
                          }, e.toDisplayString(R.$t("删除补充样本")), 9, aE),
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
                      Z.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 3 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-copy-${Z.person.id}`,
                            onClick: (ke) => ve(Z)
                          }, e.toDisplayString(R.$t("复制重录链接")), 9, oE),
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
                        "data-test": `mm-vp-rec-${Z.person.id}`,
                        onClick: (ke) => Se(Z.person.id)
                      }, e.toDisplayString(R.$t("现场重录")), 9, sE),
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
                        "data-test": `mm-vp-del-${Z.person.id}`,
                        onClick: (ke) => we(Z)
                      }, e.toDisplayString(R.$t("删除（撤回授权）")), 9, rE)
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
                        "data-test": `mm-vp-rec-${Z.person.id}`,
                        onClick: (ke) => Se(Z.person.id)
                      }, e.toDisplayString(R.$t("现场录音")), 9, iE),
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
                        "data-test": `mm-vp-copy-${Z.person.id}`,
                        onClick: (ke) => ve(Z)
                      }, e.toDisplayString(R.$t("复制链接")), 9, cE),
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
                        onClick: (ke) => fe(Z.person.id)
                      }, e.toDisplayString(R.$t("代为采集")), 9, dE)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, q$))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", mE, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(R.$t("共 {n} 人", { n: ee.value.length })),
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
        A.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": R.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: A.value.page <= 1,
            "aria-label": R.$t("上一页"),
            onClick: G[4] || (G[4] = (Z) => S.value = A.value.page - 1)
          }, [...G[34] || (G[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, pE),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(A.value.pages, (Z) => (e.openBlock(), e.createElementBlock("button", {
              key: Z,
              type: "button",
              class: e.normalizeClass({ on: Z === A.value.page }),
              "aria-current": Z === A.value.page ? "page" : void 0,
              onClick: (ke) => S.value = Z
            }, e.toDisplayString(Z), 11, vE))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: A.value.page >= A.value.pages,
            "aria-label": R.$t("下一页"),
            onClick: G[5] || (G[5] = (Z) => S.value = A.value.page + 1)
          }, [...G[35] || (G[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, kE)
        ], 8, uE)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(zt, {
        open: D.value,
        title: R.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: R.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: G[9] || (G[9] = (Z) => D.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: G[8] || (G[8] = (Z) => D.value = !1)
            },
            e.toDisplayString(R.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !p.personId || !p.path || !p.consent,
            "data-test": "mm-vp-import-submit",
            onClick: ze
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
              e.toDisplayString(R.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, VE)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", gE, [
            e.createElementVNode("div", fE, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(R.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(tt, {
                modelValue: p.personId,
                "onUpdate:modelValue": G[6] || (G[6] = (Z) => p.personId = Z),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", yE, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(R.$t("录音文件")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "input",
                {
                  ref_key: "fileEl",
                  ref: v,
                  type: "file",
                  accept: ".mp3,.m4a,.wav,.aac,.amr,.flac,.ogg,.opus,.wma,.webm,.caf,.aiff,audio/*",
                  "data-test": "mm-vp-file",
                  onChange: be
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              p.path ? (e.openBlock(), e.createElementBlock(
                "small",
                $E,
                e.toDisplayString(p.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", EE, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": G[7] || (G[7] = (Z) => p.consent = Z),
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
                e.toDisplayString(R.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", NE, [
              G[37] || (G[37] = e.createElementVNode(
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
            ])) : e.createCommentVNode("v-if", !0)
          ])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["open", "title", "description"]),
      e.createVNode(zt, {
        open: H.value,
        title: R.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: R.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: G[15] || (G[15] = (Z) => H.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: G[14] || (G[14] = (Z) => H.value = !1)
            },
            e.toDisplayString(R.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !L.personId || !L.recorded || !L.consent,
            "data-test": "mm-vp-rec-submit",
            onClick: Ae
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
              e.toDisplayString(R.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, TE)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", hE, [
            e.createElementVNode("div", bE, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(R.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(tt, {
                modelValue: L.personId,
                "onUpdate:modelValue": G[10] || (G[10] = (Z) => L.personId = Z),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              L.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                _E,
                e.toDisplayString(R.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            H.value ? (e.openBlock(), e.createBlock(ql, {
              key: 0,
              script: I.value,
              disabled: a.value,
              onRecorded: G[11] || (G[11] = (Z) => L.recorded = Z),
              onReset: G[12] || (G[12] = (Z) => L.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", BE, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": G[13] || (G[13] = (Z) => L.consent = Z),
                type: "checkbox",
                disabled: !L.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, wE), [
                [e.vModelCheckbox, L.consent]
              ]),
              L.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                DE,
                e.toDisplayString(L.personId === T.value ? R.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : R.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                SE,
                e.toDisplayString(R.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            C.value ? (e.openBlock(), e.createElementBlock("p", CE, [
              G[38] || (G[38] = e.createElementVNode(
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
}), zE = /* @__PURE__ */ ge(ME, [["__scopeId", "data-v-69ad4877"]]), AE = {
  class: "mm-so",
  "data-test": "mm-org"
}, LE = { class: "mm-sp__head" }, jE = { class: "ss-actions" }, FE = ["disabled"], OE = ["disabled"], UE = {
  key: 0,
  class: "ss-note warn"
}, PE = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, RE = {
  key: 2,
  class: "ss-note danger"
}, qE = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, HE = { class: "mm-so__lasthead" }, KE = {
  key: 0,
  class: "ss-chip bad"
}, WE = {
  key: 0,
  class: "ss-note danger"
}, GE = { class: "mm-so__diff" }, xE = ["disabled", "aria-expanded", "onClick"], YE = {
  key: 1,
  class: "mm-so__names"
}, JE = {
  key: 4,
  class: "ss-muted"
}, QE = { class: "mm-so__cols" }, XE = ["aria-label"], ZE = { class: "mm-so__cap" }, eN = ["data-test", "onClick"], tN = {
  key: 0,
  class: "ss-muted"
}, lN = { class: "ss-table-wrap" }, nN = { class: "ss-table" }, aN = { key: 0 }, oN = {
  colspan: "7",
  class: "mm-so__empty"
}, sN = ["data-test"], rN = ["placeholder"], iN = ["placeholder"], cN = { class: "mm-so__ops" }, dN = ["disabled", "onClick"], mN = ["title"], uN = { class: "mono" }, pN = { class: "mm-so__ops" }, vN = ["data-test", "onClick"], kN = /* @__PURE__ */ e.defineComponent({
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
    ], r = l, m = s, o = Be.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.ref(null), i = e.ref(""), h = e.ref(""), g = e.computed(() => !!ye.value?.wecomConnected), k = (V) => ye.value?.org.source !== "demo" || !!V.wecomIdManual, S = (V) => V.mobile || V.wecomUserId && k(V) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), D = e.ref(""), p = e.reactive({ mobile: "", wecomUserId: "" });
    function u(V) {
      D.value = V.id, p.mobile = V.mobile || "", p.wecomUserId = V.wecomUserId && k(V) ? V.wecomUserId : "";
    }
    async function v(V) {
      c.value = !0, a.value = "";
      try {
        const $ = { personId: V.id, mobile: p.mobile.trim() };
        (p.wecomUserId.trim() || k(V)) && ($.wecomUserId = p.wecomUserId.trim()), await ae("org.person.contact", $), D.value = "", o.success(t.t("已保存")), m("changed");
      } catch ($) {
        a.value = de.errorMessage($);
      } finally {
        c.value = !1;
      }
    }
    async function H() {
      c.value = !0, a.value = "";
      try {
        const V = await ae("org.importFile");
        if (!V) return;
        d.value = V, o.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: V.added.length, b: V.changed.length, c: V.left.length })), m("changed");
      } catch (V) {
        a.value = de.errorMessage(V);
      } finally {
        c.value = !1;
      }
    }
    const L = e.computed(() => d.value ?? ye.value?.org.lastSync ?? null), C = e.computed(() => r.people.filter((V) => V.deptId === h.value && !V.left)), w = (V) => r.people.find(($) => $.id === V)?.name || V, T = (V) => r.people.filter(($) => $.deptId === V && !$.left).length, z = (V) => V.leaderIds.map(w).join(t.t("、")), B = (V) => {
      const $ = r.depts.find((M) => M.id === h.value);
      return $ ? $.leaderIds.indexOf(V) + 1 : 0;
    };
    e.watch(() => r.depts, (V) => {
      V.some(($) => $.id === h.value) || (h.value = V[0]?.id ?? "");
    }, { immediate: !0 });
    async function f() {
      c.value = !0, a.value = "";
      try {
        const V = await ae("org.sync");
        d.value = V, V?.error ? a.value = Te(V.error, t.t("同步出错")) : o.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: V?.added?.length ?? 0, b: V?.changed?.length ?? 0, c: V?.left?.length ?? 0 })), m("changed");
      } catch (V) {
        a.value = de.errorMessage(V);
      } finally {
        c.value = !1;
      }
    }
    return (V, $) => (e.openBlock(), e.createElementBlock("div", AE, [
      e.createElementVNode("header", LE, [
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
              onClick: $[0] || ($[0] = (M) => e.unref(Fe)(e.unref(Ke).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(V.$t("去企微后台导出")) + " ",
                1
                /* TEXT */
              ),
              $[4] || ($[4] = e.createElementVNode(
                "i",
                { class: "ri-external-link-line" },
                null,
                -1
                /* CACHED */
              ))
            ])
          ])
        ]),
        e.createElementVNode("div", jE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-org-import",
            onClick: H
          }, [
            $[5] || ($[5] = e.createElementVNode(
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
          ], 8, FE),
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
              e.toDisplayString(V.$t("立即同步")),
              1
              /* TEXT */
            )
          ], 8, OE)
        ])
      ]),
      g.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", UE, [
        $[6] || ($[6] = e.createElementVNode(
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
      L.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", PE, [
        $[7] || ($[7] = e.createElementVNode(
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
            e.renderList(L.value.warnings, (M, W) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: W },
              e.toDisplayString(M),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", RE, [
        $[8] || ($[8] = e.createElementVNode(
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
      L.value ? (e.openBlock(), e.createElementBlock("section", qE, [
        e.createElementVNode("div", HE, [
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
            e.toDisplayString(e.unref(Ye)(L.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(V.$t("操作人 {name}", { name: w(L.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", L.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(L.value.source === "wecom" ? V.$t("企微通讯录") : L.value.source === "import" ? V.$t("导入的通讯录") : V.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          L.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            KE,
            e.toDisplayString(V.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        L.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          WE,
          e.toDisplayString(e.unref(Te)(L.value.error, V.$t("同步出错"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", GE, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n, (M) => e.createElementVNode(
              "li",
              {
                key: M.key,
                class: e.normalizeClass(M.key)
              },
              [
                e.createElementVNode("button", {
                  type: "button",
                  disabled: !L.value[M.key].length,
                  "aria-expanded": i.value === M.key,
                  onClick: (W) => i.value = i.value === M.key ? "" : M.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(L.value[M.key].length),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(M.title),
                    1
                    /* TEXT */
                  )
                ], 8, xE)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        i.value && L.value[i.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          YE,
          e.toDisplayString(L.value[i.value].map(w).join(V.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        JE,
        e.toDisplayString(V.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", QE, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": V.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            ZE,
            e.toDisplayString(V.$t("部门（{n}）", { n: l.depts.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l.depts, (M) => (e.openBlock(), e.createElementBlock("button", {
              key: M.id,
              type: "button",
              class: e.normalizeClass({ on: h.value === M.id }),
              "data-test": `mm-org-dept-${M.id}`,
              onClick: (W) => h.value = M.id
            }, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(M.name),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(V.$t("{n} 人", { n: T(M.id) })) + " · " + e.toDisplayString(V.$t("负责人 {names}", { names: z(M) || "—" })),
                1
                /* TEXT */
              )
            ], 10, eN))),
            128
            /* KEYED_FRAGMENT */
          )),
          l.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            tN,
            e.toDisplayString(V.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, XE),
        e.createElementVNode("div", lN, [
          e.createElementVNode("table", nN, [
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
                $[9] || ($[9] = e.createElementVNode(
                  "th",
                  null,
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createElementVNode("tbody", null, [
              C.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", aN, [
                e.createElementVNode(
                  "td",
                  oN,
                  e.toDisplayString(V.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(C.value, (M) => (e.openBlock(), e.createElementBlock("tr", {
                  key: M.id,
                  "data-test": `mm-org-row-${M.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(dt, {
                      name: M.name
                    }, null, 8, ["name"])
                  ]),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(M.title || "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(M.leaderId ? w(M.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    B(M.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", B(M.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(B(M.id) === 1 ? V.$t("第一负责人") : V.$t("负责人 {n}", { n: B(M.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  D.value === M.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": $[1] || ($[1] = (W) => p.wecomUserId = W),
                          class: "mm-so__in mono",
                          placeholder: V.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, rN), [
                          [e.vModelText, p.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": $[2] || ($[2] = (W) => p.mobile = W),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: V.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, iN), [
                          [e.vModelText, p.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", cN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: c.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (W) => v(M)
                        }, e.toDisplayString(V.$t("保存")), 9, dN),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: $[3] || ($[3] = (W) => D.value = "")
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
                        title: S(M)
                      }, e.toDisplayString(M.wecomUserId && k(M) ? M.wecomUserId : "—"), 9, mN),
                      e.createElementVNode(
                        "td",
                        uN,
                        e.toDisplayString(M.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", pN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${M.id}`,
                          onClick: (W) => u(M)
                        }, e.toDisplayString(V.$t("编辑")), 9, vN)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, sN))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), gN = /* @__PURE__ */ ge(kN, [["__scopeId", "data-v-2128e70b"]]), fN = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, yN = { class: "mm-sp__head" }, $N = {
  key: 0,
  class: "ss-note danger"
}, EN = { class: "mm-sr__cols" }, NN = { class: "mm-sr__card" }, VN = { class: "ss-muted" }, hN = { class: "mm-sr__card" }, bN = { class: "ss-muted" }, _N = {
  key: 1,
  class: "ss-note warn"
}, BN = { class: "ss-actions" }, wN = ["disabled"], SN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, r = s, m = je.useDialog(), o = Be.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.reactive({ adminIds: [], projectCreatorIds: [] }), i = (p, u) => p.length === u.length && p.every((v) => u.includes(v)), h = e.computed(() => !i(d.adminIds, n.settings.adminIds) || !i(d.projectCreatorIds, n.settings.projectCreatorIds)), g = e.computed(() => ye.value?.me.person?.id || ""), k = e.computed(() => !!g.value && n.settings.adminIds.includes(g.value) && !d.adminIds.includes(g.value));
    function S() {
      d.adminIds = [...n.settings.adminIds], d.projectCreatorIds = [...n.settings.projectCreatorIds];
    }
    e.watch(() => n.settings, S, { immediate: !0 });
    async function D() {
      if (!(k.value && !await m.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        c.value = !0, a.value = "";
        try {
          const p = await ae("settings.save", { patch: { adminIds: d.adminIds, projectCreatorIds: d.projectCreatorIds } });
          o.success(t.t("角色权限已保存")), r("saved", p);
        } catch (p) {
          a.value = de.errorMessage(p);
        } finally {
          c.value = !1;
        }
      }
    }
    return (p, u) => (e.openBlock(), e.createElementBlock("div", fN, [
      e.createElementVNode("header", yN, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", $N, [
        u[2] || (u[2] = e.createElementVNode(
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
        e.createElementVNode("section", NN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(p.$t("管理员（{n}）", { n: d.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            VN,
            e.toDisplayString(p.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(tt, {
            modelValue: d.adminIds,
            "onUpdate:modelValue": u[0] || (u[0] = (v) => d.adminIds = v),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", hN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(p.$t("可新建项目的人（{n}）", { n: d.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            bN,
            e.toDisplayString(p.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(tt, {
            modelValue: d.projectCreatorIds,
            "onUpdate:modelValue": u[1] || (u[1] = (v) => d.projectCreatorIds = v),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      k.value ? (e.openBlock(), e.createElementBlock("p", _N, [
        u[3] || (u[3] = e.createElementVNode(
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
      e.createElementVNode("div", BN, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !h.value || !d.adminIds.length,
          "data-test": "mm-roles-save",
          onClick: D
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
        ], 8, wN),
        h.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: S
          },
          e.toDisplayString(p.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), DN = /* @__PURE__ */ ge(SN, [["__scopeId", "data-v-cae13c9f"]]), CN = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, TN = ["aria-label"], IN = ["aria-checked"], MN = ["aria-checked"], zN = {
  key: 0,
  class: "ss-muted"
}, AN = { class: "mm-asr__tag" }, LN = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, jN = { class: "mm-asr__facts" }, FN = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, ON = { class: "mm-asr__act" }, UN = ["disabled"], PN = { key: 0 }, RN = ["disabled"], qN = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, HN = { class: "ss-table-wrap" }, KN = { class: "ss-table mm-asr__table" }, WN = { class: "num" }, GN = { class: "num" }, xN = { class: "num" }, YN = { class: "num" }, JN = { class: "num" }, QN = ["data-test"], XN = { class: "num" }, ZN = { class: "num" }, eV = { class: "num" }, tV = { class: "num" }, lV = { class: "num" }, nV = { class: "mm-asr__cell-act" }, aV = { class: "ss-chip ok" }, oV = ["disabled", "data-test", "onClick"], sV = ["disabled", "data-test", "onClick"], rV = {
  key: 2,
  class: "ss-muted"
}, iV = { class: "ss-muted mm-asr__src" }, cV = { class: "ss-field mm-asr__pref" }, dV = { value: "auto" }, mV = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, uV = { class: "ss-field" }, pV = { value: "dashscope" }, vV = { value: "siliconflow" }, kV = { value: "custom" }, gV = { class: "ss-field" }, fV = { class: "ss-field" }, yV = { id: "mm-asr-models" }, $V = ["value"], EV = { class: "ss-field" }, NV = {
  key: 0,
  class: "mm-asr__set"
}, VV = { class: "mm-asr__secret" }, hV = ["type", "placeholder"], bV = ["title"], _V = { class: "ss-note info" }, BV = { class: "mm-asr__act" }, wV = ["disabled"], SV = ["disabled"], DV = ["disabled"], CV = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, TV = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, IV = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, MV = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(l, { expose: s, emit: n }) {
    const r = n, m = Be.useNotificationStore(), o = e.ref(null), c = e.ref(!1), a = e.ref(!1), d = e.ref(""), i = e.ref(""), h = e.ref(""), g = e.ref(""), k = e.ref(null), S = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), D = e.ref("local"), p = e.ref("auto"), u = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), v = e.ref(!1), H = e.ref(""), L = e.ref(!1), C = e.computed(() => o.value?.asr.presets ?? []), w = e.computed(() => C.value.find((J) => J.id === u.provider)), T = e.computed(() => w.value?.models ?? []), z = e.computed(() => w.value?.keyUrl || ""), B = e.computed(() => !!o.value?.models.asrReady), f = e.computed(() => o.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), V = e.computed(() => {
      const J = o.value?.recommend, j = o.value?.hardware;
      if (!J?.downgradeReason || !j) return "";
      const I = J.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: j.memGb }) : J.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: j.cores }) : t.t("磁盘只剩 {n} GB", { n: j.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: I });
    }), $ = e.computed(() => {
      const J = o.value;
      if (!J) return [];
      const j = J.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: j ? t.t("约 {n} 分钟", { n: j.firered }) : "—", size: "1.2 GB", ready: !!J.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: j ? t.t("约 {n} 分钟", { n: j.sensevoice }) : "—", size: "228 MB", ready: !!J.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: J.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function M(J) {
      D.value = J.asr.mode, p.value = J.asr.localModel;
      const j = J.asr.cloud, I = j?.provider ?? "dashscope", x = J.asr.presets.find((ie) => ie.id === I);
      Object.assign(u, { provider: I, baseUrl: j?.baseUrl ?? x?.baseUrl ?? "", model: j?.model ?? x?.models[0] ?? "", apiKey: "" });
    }
    function W(J) {
      if (!J) return;
      const j = J.activeId && S.has(J.activeId) ? J.activeId : (J.queue || []).find((x) => S.has(x)) || "", I = !!h.value;
      h.value = j, j ? (g.value = J.line || t.t("正在下载…"), k.value = typeof J.percent == "number" ? J.percent : null, i.value = "") : (k.value = null, J.error ? (i.value = Te(J.error, t.t("下载失败")), g.value = "") : I && (g.value = J.line || t.t("下载完成")));
    }
    async function oe() {
      c.value = !0;
      try {
        const J = await ae("setup.status");
        o.value = J, J && (M(J), W(J.modelDownload)), J?.modelDownload?.error || (i.value = "");
      } catch (J) {
        i.value = de.errorMessage(J);
      } finally {
        c.value = !1;
      }
    }
    async function ee(J, j) {
      a.value = !0, d.value = J, i.value = "";
      try {
        await j();
      } catch (I) {
        i.value = de.errorMessage(I);
      } finally {
        a.value = !1, d.value = "";
      }
    }
    function A(J) {
      if (H.value = "", J === "cloud") {
        D.value = "cloud";
        return;
      }
      D.value = "local", o.value?.asr.mode !== "local" && b();
    }
    function b() {
      return ee("mode", async () => {
        const J = await ae("asr.mode.save", { mode: D.value === "cloud" ? "cloud" : "local", localModel: p.value });
        o.value && J && (o.value.asr = J), r("changed");
      });
    }
    function P() {
      const J = w.value;
      u.baseUrl = J?.baseUrl ?? "", u.model = J?.models[0] ?? "", H.value = "";
    }
    function te() {
      return { provider: u.provider, baseUrl: u.baseUrl.trim(), model: u.model.trim(), apiKey: u.apiKey.trim() };
    }
    function ne() {
      return H.value = "", ee("test", async () => {
        const J = await ae("asr.cloud.test", te());
        L.value = !!J?.ok, H.value = J?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: J.ms ?? 0 }) : Te(J?.error, t.t("连接失败"));
      });
    }
    function se() {
      return ee("save", async () => {
        await ae("asr.cloud.save", te());
        const J = await ae("asr.mode.save", { mode: "cloud", localModel: p.value });
        o.value && J && (o.value.asr = J), u.apiKey = "", v.value = !1, m.success(t.t("已改为在线接口转写")), r("changed");
      });
    }
    async function le() {
      if (await Ge(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。"), { danger: !0 }))
        return ee("clear", async () => {
          const J = await ae("asr.cloud.save", { clear: !0 });
          o.value && J && (o.value.asr = J, M(o.value)), r("changed");
        });
    }
    async function O() {
      if (v.value) {
        v.value = !1;
        return;
      }
      if (!u.apiKey && o.value?.asr.cloud?.hasKey)
        try {
          u.apiKey = (await ae("asr.cloud.reveal"))?.apiKey || "";
        } catch (J) {
          i.value = de.errorMessage(J);
          return;
        }
      v.value = !0;
    }
    function ce() {
      Fe(z.value);
    }
    const N = () => window.electronAPI?.pyExt;
    async function Q(J, j = !1) {
      const I = j ? [...J] : J.filter((ie) => !(ie === "asr-meeting-firered2" && o.value?.models.fireRed) && !(ie === "asr-meeting-sensevoice" && o.value?.models.senseVoice));
      if (!I.length) {
        g.value = t.t("下载完成"), r("changed");
        return;
      }
      i.value = "", h.value = I[0], k.value = 0, g.value = t.t("开始下载…");
      try {
        const ie = await ae("model.download.start", { ids: I, ...j ? { force: !0 } : {} });
        W(ie);
        return;
      } catch (ie) {
        if (!/未知操作|unexpected action/i.test(Pt(ie))) {
          h.value = "", k.value = null, i.value = de.errorMessage(ie);
          return;
        }
      }
      const x = N();
      if (!x?.install) {
        h.value = "", k.value = null, i.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const ie of I) {
          h.value = ie, g.value = t.t("开始下载…"), j && x.remove && await x.remove(ie);
          const ve = await x.install(ie);
          if (!ve?.ok) {
            i.value = Te(ve?.error, t.t("下载失败"));
            break;
          }
          await oe();
        }
        i.value || (g.value = t.t("下载完成")), r("changed");
      } catch (ie) {
        i.value = de.errorMessage(ie);
      } finally {
        h.value = "", k.value = null;
      }
    }
    let K = null, me = null;
    return e.onMounted(() => {
      oe(), me = We((j) => {
        if (j.type !== "model_download") return;
        const I = h.value;
        W(j.status), I && !h.value && oe().then(() => r("changed"));
      });
      const J = N();
      J?.onInstallProgress && (K = J.onInstallProgress((j) => {
        j?.id && j.id === h.value && j.line && (g.value = String(j.line).slice(0, 200));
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
    }), s({ reload: oe }), (J, j) => (e.openBlock(), e.createElementBlock("section", CN, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": J.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": D.value !== "cloud",
          class: e.normalizeClass({ on: D.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: j[0] || (j[0] = (I) => A("local"))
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
        ], 10, IN),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": D.value === "cloud",
          class: e.normalizeClass({ on: D.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: j[1] || (j[1] = (I) => A("cloud"))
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
        ], 10, MN)
      ], 8, TN),
      c.value && !o.value ? (e.openBlock(), e.createElementBlock("p", zN, [
        j[12] || (j[12] = e.createElementVNode(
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
      ])) : o.value && D.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode(
            "article",
            {
              class: e.normalizeClass(["mm-asr__best", { ready: B.value }]),
              "data-test": "mm-asr-best"
            },
            [
              e.createElementVNode("header", null, [
                e.createElementVNode("span", AN, [
                  j[13] || (j[13] = e.createElementVNode(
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
                B.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  LN,
                  e.toDisplayString(J.$t("已就绪")),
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
                    e.toDisplayString(J.$t("约 {n} MB", { n: o.value.recommend.sizeMb })),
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
                    e.toDisplayString(J.$t("1 小时录音约 {n} 分钟", { n: o.value.recommend.estMinPerHour })),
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
                    e.toDisplayString(J.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              o.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", FN, [
                j[17] || (j[17] = e.createElementVNode(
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
              e.createElementVNode("div", ON, [
                B.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!h.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: j[3] || (j[3] = (I) => Q(o.value.recommend.installIds, !0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(h.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                ], 8, RN)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!h.value,
                      "data-test": "mm-asr-best-install",
                      onClick: j[2] || (j[2] = (I) => Q(o.value.recommend.installIds))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(h.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                    ], 8, UN),
                    o.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      PN,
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
          e.createElementVNode("details", qN, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(J.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", HN, [
              e.createElementVNode("table", KN, [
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
                      WN,
                      e.toDisplayString(J.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      GN,
                      e.toDisplayString(J.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      xN,
                      e.toDisplayString(J.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      YN,
                      e.toDisplayString(J.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      JN,
                      e.toDisplayString(J.$t("体积")),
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
                    e.renderList($.value, (I) => (e.openBlock(), e.createElementBlock("tr", {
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
                        XN,
                        e.toDisplayString(I.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        ZN,
                        e.toDisplayString(I.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        eV,
                        e.toDisplayString(I.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        tV,
                        e.toDisplayString(I.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        lV,
                        e.toDisplayString(I.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", nV, [
                        I.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              aV,
                              e.toDisplayString(J.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            I.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!h.value,
                              "data-test": `mm-asr-reinstall-${I.key}`,
                              onClick: (x) => Q([I.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(h.value === I.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                            ], 8, oV)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : I.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!h.value,
                          "data-test": `mm-asr-install-${I.key}`,
                          onClick: (x) => Q([I.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(h.value === I.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                        ], 8, sV)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          rV,
                          e.toDisplayString(J.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, QN))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              iV,
              e.toDisplayString(J.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", cV, [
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
                  "onUpdate:modelValue": j[4] || (j[4] = (I) => p.value = I),
                  "data-test": "mm-asr-pref",
                  onChange: j[5] || (j[5] = (I) => b())
                },
                [
                  e.createElementVNode(
                    "option",
                    dV,
                    e.toDisplayString(J.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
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
                [e.vModelSelect, p.value]
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : o.value && D.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", mV, [
        e.createElementVNode("label", uV, [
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
              "onUpdate:modelValue": j[6] || (j[6] = (I) => u.provider = I),
              "data-test": "mm-asr-cloud-provider",
              onChange: P
            },
            [
              e.createElementVNode(
                "option",
                pV,
                e.toDisplayString(J.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                vV,
                e.toDisplayString(J.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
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
                kV,
                e.toDisplayString(J.$t("其他（OpenAI 兼容接口）")),
                1
                /* TEXT */
              )
            ],
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [e.vModelSelect, u.provider]
          ])
        ]),
        e.createElementVNode("label", gV, [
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
              "onUpdate:modelValue": j[7] || (j[7] = (I) => u.baseUrl = I),
              type: "url",
              spellcheck: "false",
              placeholder: "https://…/v1",
              "data-test": "mm-asr-cloud-url"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, u.baseUrl]
          ])
        ]),
        e.createElementVNode("label", fV, [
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
              "onUpdate:modelValue": j[8] || (j[8] = (I) => u.model = I),
              type: "text",
              spellcheck: "false",
              list: "mm-asr-models",
              "data-test": "mm-asr-cloud-model"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, u.model]
          ]),
          e.createElementVNode("datalist", yV, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(T.value, (I) => (e.openBlock(), e.createElementBlock("option", {
                key: I,
                value: I
              }, null, 8, $V))),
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
              NV,
              e.toDisplayString(J.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", VV, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": j[9] || (j[9] = (I) => u.apiKey = I),
              type: v.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: o.value.asr.cloud?.hasKey ? J.$t("已保存，点右边的眼睛查看") : J.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, hV), [
              [e.vModelDynamic, u.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: v.value ? J.$t("隐藏") : J.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: O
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
            ], 8, bV)
          ]),
          z.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(ce, ["prevent"])
            },
            e.toDisplayString(J.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", _V, [
          j[24] || (j[24] = e.createElementVNode(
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
        H.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", L.value ? "ok" : "danger"]),
            "data-test": "mm-asr-cloud-test-msg"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(L.value ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(H.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", BV, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value,
            "data-test": "mm-asr-cloud-test",
            onClick: ne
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
              e.toDisplayString(J.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, wV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !u.model.trim() || !(u.apiKey.trim() || o.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: se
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
              e.toDisplayString(J.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, SV),
          o.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: a.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: le
          }, e.toDisplayString(J.$t("清除在线接口")), 9, DV)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      h.value && k.value !== null ? (e.openBlock(), e.createElementBlock("div", CV, [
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
        TV,
        e.toDisplayString(g.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      i.value ? (e.openBlock(), e.createElementBlock("p", IV, [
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
}), Hl = /* @__PURE__ */ ge(MV, [["__scopeId", "data-v-5f4daf08"]]), zV = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, AV = { class: "mm-sp__head" }, LV = {
  key: 0,
  class: "ss-note danger"
}, jV = { class: "mm-sa__block" }, FV = { class: "ss-muted" }, OV = { class: "ss-field" }, UV = ["placeholder"], PV = { class: "ss-muted" }, RV = {
  key: 0,
  class: "mm-sa__hw",
  "data-test": "mm-ai-hotword"
}, qV = {
  class: "ss-chip ok",
  "data-test": "mm-ai-hotword-ready"
}, HV = { class: "ss-muted" }, KV = { class: "ss-chip warn" }, WV = { class: "ss-muted" }, GV = ["disabled"], xV = {
  key: 2,
  class: "mm-sa__hwbar"
}, YV = {
  key: 3,
  class: "ss-muted mono",
  "data-test": "mm-ai-hotword-log"
}, JV = {
  key: 4,
  class: "ss-note danger"
}, QV = { class: "mm-sa__block" }, XV = { class: "mm-sa__range" }, ZV = { class: "ss-muted" }, eh = { class: "mm-sa__block" }, th = { class: "ss-field" }, lh = ["placeholder"], nh = { class: "ss-field" }, ah = ["placeholder"], oh = { class: "ss-field" }, sh = ["placeholder"], rh = { class: "ss-actions" }, ih = ["disabled"], ch = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, r = s, m = Be.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.reactive({ voiceprintThreshold: 0.55, glossary: "", planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function d(v) {
      const H = v.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(H.voiceprintThreshold) ? H.voiceprintThreshold : 0.55,
        glossary: H.glossary ?? "",
        planPrompt: H.planPrompt ?? "",
        summaryPrompt: H.summaryPrompt ?? "",
        organizePrompt: H.organizePrompt ?? ""
      };
    }
    const i = e.reactive({ loaded: !1, ready: !1, id: "asr-meeting-seaco-hotword", sizeMb: 337, installing: !1, pct: null, line: "", error: "" });
    function h(v) {
      if (!v) return !1;
      const H = v.activeId === i.id || (v.queue || []).includes(i.id), L = i.installing;
      return i.installing = H, H ? (i.line = v.line || t.t("正在下载…"), i.pct = typeof v.percent == "number" ? v.percent : null, i.error = "") : L && (i.pct = null, v.error ? (i.error = Te(v.error, t.t("下载失败")), i.line = "") : i.line = v.line || t.t("下载完成")), L && !H;
    }
    async function g() {
      try {
        const v = await ae("setup.status");
        i.ready = !!v?.models?.hotword, v?.recommend?.hotwordInstallId && (i.id = v.recommend.hotwordInstallId), v?.recommend?.hotwordSizeMb && (i.sizeMb = v.recommend.hotwordSizeMb), h(v?.modelDownload), i.loaded = !0;
      } catch {
        i.loaded = !1;
      }
    }
    async function k() {
      i.error = "", i.installing = !0, i.pct = 0, i.line = t.t("开始下载…");
      try {
        h(await ae("model.download.start", { ids: [i.id] }));
      } catch (v) {
        i.installing = !1, i.error = de.errorMessage(v);
      }
    }
    let S = null;
    e.onMounted(() => {
      g(), S = We((v) => {
        v.type === "model_download" && h(v.status) && g();
      });
    }), e.onBeforeUnmount(() => {
      try {
        S?.();
      } catch {
      }
    });
    const D = e.computed(() => JSON.stringify(d(n.settings)) !== JSON.stringify({ ...a, voiceprintThreshold: Number(a.voiceprintThreshold) }));
    function p() {
      Object.assign(a, d(n.settings));
    }
    e.watch(() => n.settings, p, { immediate: !0 });
    async function u() {
      o.value = !0, c.value = "";
      try {
        const v = Math.max(0, Math.min(1, Number(a.voiceprintThreshold) || 0.55)), H = {
          voiceprintThreshold: Math.round(v * 100) / 100,
          glossary: a.glossary.trim(),
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: a.planPrompt.trim(),
          summaryPrompt: a.summaryPrompt.trim(),
          organizePrompt: a.organizePrompt.trim()
        }, L = await ae("settings.save", { patch: { ai: H } });
        m.success(t.t("AI 能力配置已保存")), r("saved", L);
      } catch (v) {
        c.value = de.errorMessage(v);
      } finally {
        o.value = !1;
      }
    }
    return (v, H) => (e.openBlock(), e.createElementBlock("div", zV, [
      e.createElementVNode("header", AV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(v.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(v.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", LV, [
        H[5] || (H[5] = e.createElementVNode(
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
          e.toDisplayString(v.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(Hl),
        e.createElementVNode(
          "p",
          FV,
          e.toDisplayString(v.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", OV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(v.$t("转写术语表（热词）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": H[0] || (H[0] = (L) => a.glossary = L),
            rows: "4",
            "data-test": "mm-ai-glossary",
            placeholder: v.$t("一行一个，例如：漏扫率、错分率、签收率、D仓、中班")
          }, null, 8, UV), [
            [e.vModelText, a.glossary]
          ])
        ]),
        e.createElementVNode(
          "p",
          PV,
          e.toDisplayString(v.$t("公司自己的指标名、仓号、班次、产品名、客户名等。语音识别常把这类词听成读音相近的别的词（「漏扫率」听成「漏水率」）：下好热词增强模型后，转写时就按这张表识别；连上大模型时，校对还会再按它改一遍。")),
          1
          /* TEXT */
        ),
        i.loaded ? (e.openBlock(), e.createElementBlock("div", RV, [
          i.ready ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("span", qV, [
                H[6] || (H[6] = e.createElementVNode(
                  "i",
                  { class: "ri-check-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(v.$t("热词增强模型已就绪")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "small",
                HV,
                e.toDisplayString(v.$t("转写时按术语表识别行业词，不用等大模型校对；术语表为空时不起作用。")),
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
                KV,
                e.toDisplayString(v.$t("热词增强模型未下载")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                WV,
                e.toDisplayString(v.$t("下载后（约 {n} MB），本机转写时就按术语表识别行业词，比只靠大模型校对准；录音不出这台电脑。", { n: i.sizeMb })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn sm",
                disabled: i.installing,
                "data-test": "mm-ai-hotword-install",
                onClick: k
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
                  e.toDisplayString(i.installing ? v.$t("正在下载…") : v.$t("下载")),
                  1
                  /* TEXT */
                )
              ], 8, GV)
            ],
            64
            /* STABLE_FRAGMENT */
          )),
          i.installing && i.pct !== null ? (e.openBlock(), e.createElementBlock("div", xV, [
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
            YV,
            e.toDisplayString(i.line),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          i.error ? (e.openBlock(), e.createElementBlock("p", JV, [
            H[7] || (H[7] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(Te)(i.error, v.$t("下载失败"))),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode("section", QV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(v.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", XV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(v.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": H[1] || (H[1] = (L) => a.voiceprintThreshold = L),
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
          ZV,
          e.toDisplayString(v.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", eh, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(v.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(v.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", th, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(v.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": H[2] || (H[2] = (L) => a.organizePrompt = L),
            rows: "4",
            placeholder: v.$t("留空使用内置")
          }, null, 8, lh), [
            [e.vModelText, a.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", nh, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(v.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": H[3] || (H[3] = (L) => a.planPrompt = L),
            rows: "4",
            placeholder: v.$t("留空使用内置")
          }, null, 8, ah), [
            [e.vModelText, a.planPrompt]
          ])
        ]),
        e.createElementVNode("label", oh, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(v.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": H[4] || (H[4] = (L) => a.summaryPrompt = L),
            rows: "4",
            placeholder: v.$t("留空使用内置")
          }, null, 8, sh), [
            [e.vModelText, a.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", rh, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: o.value || !D.value,
          "data-test": "mm-ai-save",
          onClick: u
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
            e.toDisplayString(v.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, ih),
        D.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: p
          },
          e.toDisplayString(v.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), dh = /* @__PURE__ */ ge(ch, [["__scopeId", "data-v-49f1bad8"]]), mh = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, uh = { class: "mm-pf__head" }, ph = ["disabled", "title"], vh = { class: "ss-muted" }, kh = {
  key: 1,
  class: "ss-note danger"
}, gh = {
  key: 2,
  class: "mm-pf__empty"
}, fh = {
  key: 3,
  class: "ss-table-wrap"
}, yh = { class: "ss-table" }, $h = { class: "num" }, Eh = ["data-test"], Nh = { class: "nowrap" }, Vh = { class: "nowrap" }, hh = { class: "mm-pf__err" }, bh = { class: "num" }, _h = ["disabled", "data-test", "onClick"], Bh = {
  key: 4,
  class: "ss-muted"
}, wh = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(l) {
    const s = e.ref([]), n = e.ref(0), r = e.ref(!1), m = e.ref(""), o = e.ref(""), c = e.ref(null), a = e.computed(() => !!ye.value?.pushChannel || !!ye.value?.wecomConnected);
    async function d() {
      try {
        const g = await ae("notice.push.failed");
        s.value = g?.items ?? [], n.value = g?.total ?? 0, o.value = "";
      } catch (g) {
        o.value = de.errorMessage(g);
      } finally {
        r.value = !0;
      }
    }
    async function i(g) {
      m.value = g || "all", o.value = "", c.value = null;
      try {
        c.value = await ae("notice.push.retry", g ? { ids: [g] } : { all: !0 }), await Promise.all([d(), Ie().catch(() => null)]);
      } catch (k) {
        o.value = de.errorMessage(k);
      } finally {
        m.value = "";
      }
    }
    let h = null;
    return e.onMounted(() => {
      d(), h = We((g) => {
        g.type === "changed" && g.scope === "notice" && !m.value && d();
      });
    }), e.onBeforeUnmount(() => h?.()), (g, k) => (e.openBlock(), e.createElementBlock("section", mh, [
      e.createElementVNode("div", uh, [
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
          disabled: !!m.value || !a.value,
          title: a.value ? "" : g.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: k[0] || (k[0] = (S) => i())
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
            e.toDisplayString(g.$t("全部重发")),
            1
            /* TEXT */
          )
        ], 8, ph)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        vh,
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
      o.value ? (e.openBlock(), e.createElementBlock("p", kh, [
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
      !s.value.length && r.value ? (e.openBlock(), e.createElementBlock(
        "p",
        gh,
        e.toDisplayString(g.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : s.value.length ? (e.openBlock(), e.createElementBlock("div", fh, [
        e.createElementVNode("table", yh, [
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
                $h,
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
              e.renderList(s.value, (S) => (e.openBlock(), e.createElementBlock("tr", {
                key: S.id,
                "data-test": `mm-push-row-${S.id}`
              }, [
                e.createElementVNode(
                  "td",
                  Nh,
                  e.toDisplayString(e.unref(He)(S.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  Vh,
                  e.toDisplayString(S.toName),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(S.title),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  hh,
                  e.toDisplayString(e.unref(Te)(S.error, g.$t("发送失败"))),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", bh, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!m.value || !a.value,
                    "data-test": `mm-push-retry-${S.id}`,
                    onClick: (D) => i(S.id)
                  }, e.toDisplayString(m.value === S.id ? g.$t("发送中…") : g.$t("重发")), 9, _h)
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
        Bh,
        e.toDisplayString(g.$t("只列出最近 {n} 条", { n: s.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Sh = /* @__PURE__ */ ge(wh, [["__scopeId", "data-v-39a58994"]]), Dh = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, Ch = { class: "mm-sp__head" }, Th = {
  key: 0,
  class: "ss-note danger"
}, Ih = { class: "mm-sw__form" }, Mh = { class: "ss-grid" }, zh = { class: "ss-field" }, Ah = { class: "ss-field" }, Lh = { class: "ss-field" }, jh = {
  key: 0,
  class: "mm-sw__set"
}, Fh = { class: "mm-sw__secret" }, Oh = ["type", "placeholder"], Uh = ["title", "disabled"], Ph = { class: "ss-field" }, Rh = ["placeholder"], qh = { class: "ss-muted" }, Hh = { class: "ss-actions" }, Kh = ["disabled"], Wh = ["disabled"], Gh = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, xh = { class: "mm-sw__h" }, Yh = { class: "mm-sw__steps" }, Jh = { class: "ss-field" }, Qh = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, Xh = ["placeholder"], Zh = { class: "ss-muted" }, eb = { class: "ss-actions" }, tb = ["disabled"], lb = ["disabled"], nb = ["disabled"], ab = { class: "mm-sw__events" }, ob = { class: "ss-table-wrap" }, sb = { class: "ss-table" }, rb = { class: "num" }, ib = { class: "wrap" }, cb = { class: "wrap" }, db = { class: "ss-muted" }, mb = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, r = s, m = t.t("标题 + 摘要 + 按钮"), o = [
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
    ], c = je.useDialog(), a = Be.useNotificationStore(), d = e.ref(!1), i = e.ref(""), h = e.ref(""), g = e.ref(null), k = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), S = e.computed(() => !!ye.value?.wecomConnected), D = e.computed(() => ye.value?.pushChannel ?? (S.value ? "app" : null)), p = e.ref(""), u = e.ref(!1);
    async function v() {
      if (!u.value && !k.secret && n.settings.wecom.hasSecret)
        try {
          const $ = await ae("wecom.secret.reveal");
          k.secret = $?.secret || "";
        } catch ($) {
          h.value = de.errorMessage($);
          return;
        }
      u.value = !u.value;
    }
    const H = e.ref(null), L = e.computed(() => !k.corpId.trim() && !k.agentId.trim()), C = e.computed(() => L.value ? !!(n.settings.wecom.corpId || n.settings.wecom.agentId || n.settings.wecom.hasSecret) : !!k.corpId.trim() && !!k.agentId.trim() && (n.settings.wecom.hasSecret || !!k.secret));
    e.watch(() => n.settings.wecom, ($) => {
      Object.assign(k, { corpId: $?.corpId ?? "", agentId: $?.agentId ?? "", secret: k.secret, cardBaseUrl: $?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function w() {
      if (!(L.value && !await c.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        d.value = !0, i.value = "save", h.value = "", g.value = null;
        try {
          const $ = { corpId: k.corpId.trim(), agentId: k.agentId.trim(), cardBaseUrl: k.cardBaseUrl.trim() };
          k.secret && ($.secret = k.secret), await ae("wecom.save", $), L.value && (k.secret = "", u.value = !1), a.success(L.value ? t.t("已断开企微") : t.t("企微配置已保存")), r("saved"), await Ie().catch(() => null);
        } catch ($) {
          h.value = de.errorMessage($);
        } finally {
          d.value = !1, i.value = "";
        }
      }
    }
    async function T($, M) {
      d.value = !0, i.value = $, h.value = "", H.value = null;
      try {
        await M();
      } catch (W) {
        H.value = { ok: !1, error: de.errorMessage(W) };
      } finally {
        d.value = !1, i.value = "";
      }
    }
    function z() {
      return T("hook", async () => {
        await ae("wecom.webhook.save", { url: p.value.trim() }), p.value = "", a.success(t.t("群机器人已保存")), r("saved"), await Ie().catch(() => null);
      });
    }
    function B() {
      return T("hookTest", async () => {
        const $ = await ae("wecom.webhook.test");
        H.value = { ok: !!$?.ok, error: $?.error };
      });
    }
    async function f() {
      await c.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await T("hook", async () => {
        await ae("wecom.webhook.save", { url: "" }), a.success(t.t("已移除群机器人")), r("saved"), await Ie().catch(() => null);
      });
    }
    async function V() {
      d.value = !0, i.value = "test", h.value = "", g.value = null;
      try {
        const $ = await ae("wecom.test");
        g.value = { ok: !!$?.ok, error: $?.error }, await Ie().catch(() => null);
      } catch ($) {
        g.value = { ok: !1, error: de.errorMessage($) };
      } finally {
        d.value = !1, i.value = "";
      }
    }
    return ($, M) => (e.openBlock(), e.createElementBlock("div", Dh, [
      e.createElementVNode("header", Ch, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString($.$t("消息推送")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString($.$t("配置企业微信自建应用后，通讯录真实同步、14 类通知以卡片推到企微；没配置时用演示组织，通知只进系统内消息中心。卡片只放标题、摘要和按钮，长文在系统内看。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString($.$t("配不了自建应用（要 CorpID、Secret 和企业可信 IP）时，可以只配一个「企微群机器人」：通知发到一个企微群里并点名提醒相关的人，见下方。")),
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
          e.toDisplayString(D.value === "app" ? $.$t("企微已连接") : D.value === "webhook" ? $.$t("群机器人已连接") : $.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      h.value ? (e.openBlock(), e.createElementBlock("p", Th, [
        M[8] || (M[8] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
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
            e.toDisplayString(g.value.ok ? $.$t("连接正常") : e.unref(Te)(g.value.error, $.$t("连接失败"))),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", Ih, [
        e.createElementVNode("div", Mh, [
          e.createElementVNode("label", zh, [
            M[9] || (M[9] = e.createElementVNode(
              "span",
              null,
              "CorpID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": M[0] || (M[0] = (W) => k.corpId = W),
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
          e.createElementVNode("label", Ah, [
            M[10] || (M[10] = e.createElementVNode(
              "span",
              null,
              "AgentID",
              -1
              /* CACHED */
            )),
            e.withDirectives(e.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": M[1] || (M[1] = (W) => k.agentId = W),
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
          e.createElementVNode("label", Lh, [
            e.createElementVNode("span", null, [
              M[11] || (M[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              l.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                jh,
                e.toDisplayString($.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", Fh, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": M[2] || (M[2] = (W) => k.secret = W),
                type: u.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: l.settings.wecom.hasSecret ? $.$t("已保存，点右边的眼睛查看") : $.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, Oh), [
                [e.vModelDynamic, k.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: u.value ? $.$t("隐藏") : $.$t("查看"),
                disabled: d.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: v
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(u.value ? "ri-eye-off-line" : "ri-eye-line")
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, Uh)
            ])
          ])
        ]),
        e.createElementVNode("label", Ph, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString($.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": M[3] || (M[3] = (W) => k.cardBaseUrl = W),
            type: "url",
            placeholder: $.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, Rh), [
            [e.vModelText, k.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          qh,
          e.toDisplayString($.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", Hh, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !C.value,
            "data-test": "mm-wecom-save",
            onClick: w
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
              e.toDisplayString($.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, Kh),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !l.settings.wecom.hasSecret && !S.value,
            "data-test": "mm-wecom-test",
            onClick: V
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
              e.toDisplayString($.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, Wh),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: M[4] || (M[4] = (W) => e.unref(Fe)(e.unref(Ke).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString($.$t("打开企微·我的企业")) + " ",
              1
              /* TEXT */
            ),
            M[12] || (M[12] = e.createElementVNode(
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
            onClick: M[5] || (M[5] = (W) => e.unref(Fe)(e.unref(Ke).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString($.$t("打开企微·应用管理")) + " ",
              1
              /* TEXT */
            ),
            M[13] || (M[13] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ])
      ]),
      e.createElementVNode("section", Gh, [
        e.createElementVNode("h4", xh, [
          e.createTextVNode(
            e.toDisplayString($.$t("企微群机器人")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString($.$t("没有自建应用时用：通知发到一个企微群里，并点名提醒要处理的人")),
            1
            /* TEXT */
          ),
          M[15] || (M[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: M[6] || (M[6] = (W) => e.unref(Fe)(e.unref(Ke).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString($.$t("查看企微官方说明")) + " ",
              1
              /* TEXT */
            ),
            M[14] || (M[14] = e.createElementVNode(
              "i",
              { class: "ri-external-link-line" },
              null,
              -1
              /* CACHED */
            ))
          ])
        ]),
        e.createElementVNode("ol", Yh, [
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString($.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString($.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString($.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", Jh, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString($.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              Qh,
              e.toDisplayString($.$t("已配置")) + " " + e.toDisplayString(l.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": M[7] || (M[7] = (W) => p.value = W),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: l.settings.wecom.hasWebhook ? $.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, Xh), [
            [e.vModelText, p.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          Zh,
          e.toDisplayString($.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
          1
          /* TEXT */
        ),
        H.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", H.value.ok ? "ok" : "danger"]),
            "data-test": "mm-webhook-result"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(H.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(H.value.ok ? $.$t("已发到群里，请到企微群里看一眼") : e.unref(Te)(H.value.error, $.$t("发送失败"))),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", eb, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !p.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: z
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
              e.toDisplayString($.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, tb),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !l.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: B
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
              e.toDisplayString($.$t("测试发送")),
              1
              /* TEXT */
            )
          ], 8, lb),
          l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: d.value,
            "data-test": "mm-webhook-remove",
            onClick: f
          }, [
            M[16] || (M[16] = e.createElementVNode(
              "i",
              { class: "ri-delete-bin-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString($.$t("移除")),
              1
              /* TEXT */
            )
          ], 8, nb)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(Sh),
      e.createElementVNode("section", ab, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString($.$t("14 类通知")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString($.$t("只发提醒，不改任何状态")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", ob, [
          e.createElementVNode("table", sb, [
            e.createElementVNode("thead", null, [
              e.createElementVNode("tr", null, [
                M[17] || (M[17] = e.createElementVNode(
                  "th",
                  null,
                  "#",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString($.$t("事件")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString($.$t("接收人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString($.$t("卡片内容")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            e.createElementVNode("tbody", null, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(o, (W, oe) => e.createElementVNode("tr", { key: oe }, [
                  e.createElementVNode(
                    "td",
                    rb,
                    e.toDisplayString(oe + 1),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(W.event),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    ib,
                    e.toDisplayString(W.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    cb,
                    e.toDisplayString(W.card),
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
          db,
          e.toDisplayString($.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), ub = /* @__PURE__ */ ge(mb, [["__scopeId", "data-v-b3023ea9"]]), pb = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, vb = {
  class: "mm-spa",
  "data-test": "mm-params"
}, kb = { class: "mm-sp__head" }, gb = {
  key: 0,
  class: "ss-note danger"
}, fb = { class: "mm-spa__list" }, yb = { class: "mm-spa__num" }, $b = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], Eb = {
  key: 1,
  class: "ss-note warn"
}, Nb = { class: "ss-actions" }, Vb = ["disabled"], hb = /* @__PURE__ */ e.defineComponent({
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
    ], r = l, m = s, o = Be.useNotificationStore(), c = e.ref(!1), a = e.ref(""), d = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), i = e.computed(() => n.some((D) => Number(d[D.key]) !== r.settings[D.key])), h = e.computed(() => {
      for (const D of n) {
        const p = Number(d[D.key]);
        if (!Number.isInteger(p) || p < D.min || p > D.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: D.title, a: D.min, b: D.max });
      }
      return "";
    });
    function g() {
      for (const D of n) d[D.key] = r.settings[D.key];
    }
    function k() {
      for (const D of n) d[D.key] = pb[D.key];
    }
    e.watch(() => r.settings, g, { immediate: !0 });
    async function S() {
      c.value = !0, a.value = "";
      try {
        const D = Object.fromEntries(n.map((u) => [u.key, Number(d[u.key])])), p = await ae("settings.save", { patch: D });
        o.success(t.t("参数已保存")), m("saved", p);
      } catch (D) {
        a.value = de.errorMessage(D);
      } finally {
        c.value = !1;
      }
    }
    return (D, p) => (e.openBlock(), e.createElementBlock("div", vb, [
      e.createElementVNode("header", kb, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", gb, [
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
      e.createElementVNode("ul", fb, [
        (e.openBlock(), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(n, (u) => e.createElementVNode("li", {
            key: u.key
          }, [
            e.createElementVNode("div", null, [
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
                e.toDisplayString(u.hint),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("label", yb, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (v) => d[u.key] = v,
                type: "number",
                min: u.min,
                max: u.max,
                step: "1",
                "aria-label": u.title,
                "data-test": `mm-param-${u.key}`
              }, null, 8, $b), [
                [
                  e.vModelText,
                  d[u.key],
                  void 0,
                  { number: !0 }
                ]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(u.unit),
                1
                /* TEXT */
              )
            ])
          ])),
          64
          /* STABLE_FRAGMENT */
        ))
      ]),
      h.value ? (e.openBlock(), e.createElementBlock("p", Eb, [
        p[1] || (p[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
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
      e.createElementVNode("div", Nb, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !i.value || !!h.value,
          "data-test": "mm-params-save",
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
            e.toDisplayString(D.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, Vb),
        i.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: g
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
            onClick: k
          },
          e.toDisplayString(D.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), bb = /* @__PURE__ */ ge(hb, [["__scopeId", "data-v-ae3507ae"]]), Kl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Kl) throw new Error("宿主模块未就绪：npm:qrcode");
const Wl = Kl.default, _b = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, Bb = { class: "mm-sp__head" }, wb = {
  key: 0,
  class: "ss-note danger"
}, Sb = { class: "mm-sm__svc" }, Db = { class: "mm-sm__addr" }, Cb = {
  key: 0,
  class: "mono"
}, Tb = {
  key: 1,
  class: "muted"
}, Ib = { class: "ss-muted" }, Mb = { class: "mm-sm__tools" }, zb = { class: "mm-sm__qr" }, Ab = { class: "mm-search" }, Lb = ["placeholder", "aria-label"], jb = { class: "ss-table-wrap" }, Fb = { class: "ss-table" }, Ob = { class: "num" }, Ub = { key: 0 }, Pb = {
  colspan: "4",
  class: "mm-sm__empty"
}, Rb = { class: "mm-sm__link" }, qb = { class: "mono" }, Hb = ["src", "alt"], Kb = {
  key: 1,
  class: "ss-muted"
}, Wb = { class: "num" }, Gb = ["disabled", "title", "data-test", "onClick"], xb = ["disabled", "data-test", "onClick"], Yb = { class: "mm-sm__foot" }, Jb = ["aria-label"], Qb = ["disabled", "aria-label"], Xb = ["onClick"], Zb = ["disabled", "aria-label"], e_ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(l) {
    const s = l, n = je.useDialog(), r = Be.useNotificationStore(), m = e.ref({ running: !!ye.value?.mobile.running, url: ye.value?.mobile.url }), o = e.ref(""), c = e.ref(""), a = e.ref(""), d = e.ref(1), i = e.ref(!1), h = e.reactive({}), g = e.reactive({}), k = (C) => s.depts.find((w) => w.id === C)?.name || "", S = e.computed(() => s.people.filter((C) => !C.left && Qt(C, k(C.deptId), a.value))), D = e.computed(() => jl(S.value, d.value, 10));
    e.watch(a, () => {
      d.value = 1;
    });
    async function p() {
      try {
        const C = await ae("mobile.status");
        C && (m.value = { running: !!C.running, url: C.url });
      } catch (C) {
        c.value = de.errorMessage(C);
      }
    }
    async function u(C) {
      !h[C] || g[C] || (g[C] = await Wl.toDataURL(h[C], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function v(C) {
      o.value = C.id, c.value = "";
      try {
        if (!h[C.id]) {
          const w = It(await ae("mobile.link", { personId: C.id }));
          if (!w) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          h[C.id] = w;
        }
        i.value && await u(C.id), await Mt(h[C.id]) && r.success(t.t("已复制 {name} 的专属链接", { name: C.name }));
      } catch (w) {
        c.value = de.errorMessage(w);
      } finally {
        o.value = "";
      }
    }
    async function H(C) {
      if (await n.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: C.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        o.value = C.id, c.value = "";
        try {
          const T = It(await ae("mobile.link", { personId: C.id, reset: !0 }));
          if (!T) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          h[C.id] = T, delete g[C.id], i.value && await u(C.id), r.success(t.t("已重置 {name} 的专属链接", { name: C.name }));
        } catch (T) {
          c.value = de.errorMessage(T);
        } finally {
          o.value = "";
        }
      }
    }
    e.watch(i, (C) => {
      C && Object.keys(h).forEach((w) => {
        u(w);
      });
    });
    let L = null;
    return e.onMounted(() => {
      p(), L = We((C) => {
        C.type === "mobile" && (m.value = { running: C.running, url: C.url }, C.running || (Object.keys(h).forEach((w) => delete h[w]), Object.keys(g).forEach((w) => delete g[w])));
      });
    }), e.onBeforeUnmount(() => L?.()), (C, w) => (e.openBlock(), e.createElementBlock("div", _b, [
      e.createElementVNode("header", Bb, [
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
            class: e.normalizeClass(["ss-chip", m.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(m.value.running ? C.$t("运行中") : C.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", wb, [
        w[5] || (w[5] = e.createElementVNode(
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
      e.createElementVNode("section", Sb, [
        e.createElementVNode("div", Db, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(C.$t("局域网地址")),
            1
            /* TEXT */
          ),
          m.value.running && m.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            Cb,
            e.toDisplayString(m.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            Tb,
            e.toDisplayString(C.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: w[0] || (w[0] = (T) => e.unref(pt)("home"))
        }, [
          w[6] || (w[6] = e.createElementVNode(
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
        Ib,
        e.toDisplayString(C.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Mb, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(C.$t("每人专属链接")),
          1
          /* TEXT */
        ),
        w[8] || (w[8] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", zb, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": w[1] || (w[1] = (T) => i.value = T),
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
            e.toDisplayString(C.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", Ab, [
          w[7] || (w[7] = e.createElementVNode(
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
            "onUpdate:modelValue": w[2] || (w[2] = (T) => a.value = T),
            type: "search",
            placeholder: C.$t("搜索员工"),
            "aria-label": C.$t("搜索员工")
          }, null, 8, Lb), [
            [e.vModelText, a.value]
          ])
        ])
      ]),
      e.createElementVNode("div", jb, [
        e.createElementVNode("table", Fb, [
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
                Ob,
                e.toDisplayString(C.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            D.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Ub, [
              e.createElementVNode(
                "td",
                Pb,
                e.toDisplayString(C.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(D.value.rows, (T) => (e.openBlock(), e.createElementBlock("tr", {
                key: T.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(dt, {
                    name: T.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(k(T.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", Rb, [
                  h[T.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        qb,
                        e.toDisplayString(h[T.id]),
                        1
                        /* TEXT */
                      ),
                      i.value && g[T.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: g[T.id],
                        alt: C.$t("{name} 的专属链接二维码", { name: T.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, Hb)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", Kb, "—"))
                ]),
                e.createElementVNode("td", Wb, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !m.value.running || o.value === T.id,
                    title: m.value.running ? "" : C.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${T.id}`,
                    onClick: (z) => v(T)
                  }, e.toDisplayString(h[T.id] ? C.$t("复制链接") : C.$t("生成并复制")), 9, Gb),
                  h[T.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      w[9] || (w[9] = e.createElementVNode(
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
                        disabled: o.value === T.id,
                        "data-test": `mm-mobile-reset-${T.id}`,
                        onClick: (z) => H(T)
                      }, e.toDisplayString(C.$t("重置")), 9, xb)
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
      e.createElementVNode("footer", Yb, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(C.$t("共 {n} 人", { n: S.value.length })),
          1
          /* TEXT */
        ),
        w[12] || (w[12] = e.createElementVNode(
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
            onClick: w[3] || (w[3] = (T) => d.value = D.value.page - 1)
          }, [...w[10] || (w[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Qb),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(D.value.pages, (T) => (e.openBlock(), e.createElementBlock("button", {
              key: T,
              type: "button",
              class: e.normalizeClass({ on: T === D.value.page }),
              onClick: (z) => d.value = T
            }, e.toDisplayString(T), 11, Xb))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: D.value.page >= D.value.pages,
            "aria-label": C.$t("下一页"),
            onClick: w[4] || (w[4] = (T) => d.value = D.value.page + 1)
          }, [...w[11] || (w[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Zb)
        ], 8, Jb)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), t_ = /* @__PURE__ */ ge(e_, [["__scopeId", "data-v-cee4d1a1"]]), l_ = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, n_ = { class: "mm-sp__head" }, a_ = {
  key: 0,
  class: "ss-note danger"
}, o_ = { class: "ss-note warn" }, s_ = { class: "mm-sd__cards" }, r_ = { class: "mm-sd__card" }, i_ = ["disabled"], c_ = { class: "mm-sd__card" }, d_ = ["disabled"], m_ = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = s, r = je.useDialog(), m = Be.useNotificationStore(), o = e.ref(!1), c = e.ref(""), a = e.ref("");
    async function d(g, k) {
      o.value = !0, c.value = g, a.value = "";
      try {
        await ae(g === "load" ? "demo.load" : "demo.clear"), await Ie().catch(() => null), m.success(k), n("changed");
      } catch (S) {
        a.value = de.errorMessage(S);
      } finally {
        o.value = !1, c.value = "";
      }
    }
    async function i() {
      await r.confirm({
        title: t.t("载入演示数据"),
        message: t.t("载入演示组织和示例项目？工作台里已有正式数据时，请先确认不会和演示数据混在一起。"),
        confirmLabel: t.t("载入")
      }) && await d("load", t.t("演示数据已载入"));
    }
    async function h() {
      await r.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await d("clear", t.t("数据已清空"));
    }
    return (g, k) => (e.openBlock(), e.createElementBlock("div", l_, [
      e.createElementVNode("header", n_, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", a_, [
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
      e.createElementVNode("p", o_, [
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
      e.createElementVNode("div", s_, [
        e.createElementVNode("section", r_, [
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
              e.toDisplayString(g.$t("载入")),
              1
              /* TEXT */
            )
          ], 8, i_)
        ]),
        e.createElementVNode("section", c_, [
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
            onClick: h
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
          ], 8, d_)
        ])
      ])
    ]));
  }
}), u_ = /* @__PURE__ */ ge(m_, [["__scopeId", "data-v-2c906f2d"]]), p_ = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, v_ = { class: "mm-pagehead" }, k_ = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, g_ = ["aria-label"], f_ = ["aria-current", "data-test", "onClick"], y_ = {
  key: 0,
  class: "ss-note danger"
}, $_ = {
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
    ], r = e.ref("voiceprint"), m = e.ref(null), o = e.ref(null), { paneStyle: c } = Dl(m);
    e.watch(r, () => {
      o.value && (o.value.scrollTop = 0);
    }), e.watch(nl, (w) => {
      w && n.some((T) => T.key === w) && (r.value = w), w && (nl.value = "");
    }, { immediate: !0 });
    const a = e.ref(null), d = e.ref([]), i = e.ref([]), h = e.ref(0), g = e.ref(""), k = e.computed(() => !!ye.value?.me.isAdmin);
    async function S() {
      try {
        a.value = await ae("settings.get"), g.value = "";
      } catch (w) {
        g.value = de.errorMessage(w);
      }
    }
    async function D() {
      try {
        const w = await ae("people.list");
        d.value = w?.people ?? [], i.value = w?.depts ?? [];
      } catch (w) {
        g.value = de.errorMessage(w);
      }
    }
    let p = 0;
    async function u() {
      p = Date.now(), h.value += 1, await Promise.all([S(), D(), Ie().catch(() => null)]);
    }
    async function v(w) {
      w && typeof w == "object" && "adminIds" in w ? a.value = w : await S(), await Ie().catch(() => null);
    }
    let H = null, L = null;
    e.onMounted(() => {
      k.value && u(), L = We((w) => {
        w.type !== "changed" || !["all", "org", "settings"].includes(w.scope) || (H && clearTimeout(H), H = setTimeout(() => {
          H = null, k.value && u();
        }, 300));
      });
    }), e.watch(k, (w) => {
      w && !a.value && u();
    });
    function C() {
      H || !k.value || Date.now() - p < 800 || (H = setTimeout(() => {
        H = null, u();
      }, 300));
    }
    return s({ refresh: C }), e.onBeforeUnmount(() => {
      L?.(), H && clearTimeout(H);
    }), (w, T) => (e.openBlock(), e.createElementBlock("div", p_, [
      e.createElementVNode("header", v_, [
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
      k.value ? (e.openBlock(), e.createElementBlock(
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
                "aria-label": w.$t("设置项")
              }, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(n, (z) => e.createElementVNode("button", {
                    key: z.key,
                    type: "button",
                    class: e.normalizeClass({ on: r.value === z.key }),
                    "aria-current": r.value === z.key ? "page" : void 0,
                    "data-test": `mm-settings-menu-${z.key}`,
                    onClick: (B) => r.value = z.key
                  }, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(z.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(z.sub),
                      1
                      /* TEXT */
                    )
                  ], 10, f_)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, g_),
              e.createElementVNode(
                "section",
                {
                  ref_key: "panelEl",
                  ref: o,
                  class: "mm-settings__panel",
                  "data-test": "mm-settings-panel"
                },
                [
                  g.value ? (e.openBlock(), e.createElementBlock("p", y_, [
                    T[0] || (T[0] = e.createElementVNode(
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
                    $_,
                    e.toDisplayString(w.$t("加载中…")),
                    1
                    /* TEXT */
                  )) : a.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      r.value === "voiceprint" ? (e.openBlock(), e.createBlock(zE, {
                        key: 0,
                        people: d.value,
                        depts: i.value,
                        "refresh-seq": h.value
                      }, null, 8, ["people", "depts", "refresh-seq"])) : r.value === "org" ? (e.openBlock(), e.createBlock(gN, {
                        key: 1,
                        people: d.value,
                        depts: i.value,
                        onChanged: u
                      }, null, 8, ["people", "depts"])) : r.value === "roles" ? (e.openBlock(), e.createBlock(DN, {
                        key: 2,
                        settings: a.value,
                        people: d.value,
                        depts: i.value,
                        onSaved: v
                      }, null, 8, ["settings", "people", "depts"])) : r.value === "ai" ? (e.openBlock(), e.createBlock(dh, {
                        key: 3,
                        settings: a.value,
                        onSaved: v
                      }, null, 8, ["settings"])) : r.value === "wecom" ? (e.openBlock(), e.createBlock(ub, {
                        key: 4,
                        settings: a.value,
                        onSaved: v
                      }, null, 8, ["settings"])) : r.value === "params" ? (e.openBlock(), e.createBlock(bb, {
                        key: 5,
                        settings: a.value,
                        onSaved: v
                      }, null, 8, ["settings"])) : r.value === "mobile" ? (e.openBlock(), e.createBlock(t_, {
                        key: 6,
                        people: d.value,
                        depts: i.value
                      }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(u_, {
                        key: 7,
                        onChanged: u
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
        k_,
        e.toDisplayString(w.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), N_ = /* @__PURE__ */ ge(E_, [["__scopeId", "data-v-bdf827d5"]]), V_ = { class: "mm-mob__bar" }, h_ = { class: "mm-mob__visual" }, b_ = ["title"], __ = ["src", "alt"], B_ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, w_ = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, S_ = { class: "mm-mob__info" }, D_ = { class: "mm-mob__top" }, C_ = { class: "mm-mob__title" }, T_ = { class: "mm-mob__pill" }, I_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, M_ = {
  key: 1,
  class: "muted"
}, z_ = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, A_ = {
  key: 0,
  class: "mm-mob__desc"
}, L_ = { class: "mm-mob__note" }, j_ = { class: "mm-mob__ops" }, F_ = ["disabled"], O_ = ["disabled"], U_ = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, P_ = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, R_ = { class: "mm-card__head" }, q_ = ["disabled"], H_ = ["disabled"], K_ = {
  key: 0,
  class: "ss-note danger"
}, W_ = { class: "mm-mob__addr" }, G_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, x_ = {
  key: 1,
  class: "muted"
}, Y_ = {
  key: 1,
  class: "mm-mob__qr"
}, J_ = ["src", "alt"], Q_ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, X_ = { class: "mm-mob__qr-text" }, Z_ = { class: "mm-mob__qr-acts" }, eB = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, tB = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, lB = { class: "mm-mob__note" }, nB = { class: "mm-mob-modal__box" }, aB = { class: "mm-mob-modal__head" }, oB = ["src", "alt"], sB = {
  key: 0,
  class: "mono"
}, rB = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(l) {
    const s = Be.useNotificationStore(), n = e.ref({ ...ye.value?.mobile ?? {}, running: !!ye.value?.mobile.running }), r = e.ref(!1), m = e.ref(""), o = e.ref(""), c = e.ref(""), a = e.ref(!1), d = e.computed(() => ye.value?.me?.person ?? null), i = e.computed(() => !!ye.value?.me?.isAdmin);
    async function h() {
      if (o.value = "", c.value = "", a.value = !1, !(!n.value.running || !d.value))
        try {
          const u = It(await ae("mobile.link", {}));
          if (!u) return;
          o.value = u, c.value = await Wl.toDataURL(u, { margin: 1, width: 264 }).catch(() => "");
        } catch (u) {
          m.value = de.errorMessage(u);
        }
    }
    async function g() {
      try {
        const u = await ae("mobile.status");
        u && (n.value = { ...u, running: !!u.running });
      } catch (u) {
        m.value = de.errorMessage(u);
      }
    }
    async function k(u) {
      r.value = !0, m.value = "";
      try {
        const v = await ae(u ? "mobile.start" : "mobile.stop");
        v && typeof v == "object" && "running" in v ? n.value = { ...v, running: !!v.running } : await g(), s.success(u ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (v) {
        m.value = de.errorMessage(v);
      } finally {
        r.value = !1;
      }
    }
    async function S() {
      o.value && await Mt(o.value) && s.success(t.t("已复制专属链接"));
    }
    function D(u) {
      u.key === "Escape" && a.value && (a.value = !1);
    }
    e.watch(() => [n.value.running, n.value.url, d.value?.id], () => {
      h();
    });
    let p = null;
    return e.onMounted(() => {
      g().then(h), p = We((u) => {
        u.type === "mobile" && (n.value = { ...n.value, running: u.running, url: u.url }, ye.value && (ye.value.mobile = { ...ye.value.mobile, running: u.running, url: u.url }), g());
      }), document.addEventListener("keydown", D);
    }), e.onBeforeUnmount(() => {
      p?.(), document.removeEventListener("keydown", D);
    }), (u, v) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", V_, [
              e.createElementVNode("div", h_, [
                n.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    c.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: u.$t("用手机扫码打开"),
                      onClick: v[0] || (v[0] = (H) => a.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: c.value,
                        alt: u.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, __),
                      v[9] || (v[9] = e.createElementVNode(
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
                    ], 8, b_)) : (e.openBlock(), e.createElementBlock("span", B_, [...v[10] || (v[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", w_, [...v[11] || (v[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", S_, [
                e.createElementVNode("div", D_, [
                  e.createElementVNode("span", C_, [
                    v[12] || (v[12] = e.createElementVNode(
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
                      e.toDisplayString(u.$t("手机端")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                        "data-test": "mm-mobile-state"
                      },
                      e.toDisplayString(n.value.running ? u.$t("运行中") : u.$t("未开启")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("span", T_, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(u.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      I_,
                      e.toDisplayString(n.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      M_,
                      e.toDisplayString(i.value ? u.$t("服务未开启") : u.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  n.value.publicBase && !(n.value.running && n.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", z_, [
                    v[13] || (v[13] = e.createElementVNode(
                      "i",
                      { class: "ri-global-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(u.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                n.value.running ? (e.openBlock(), e.createElementBlock("p", A_, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(u.$t("用手机扫码打开")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(d.value ? u.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : u.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  L_,
                  e.toDisplayString(u.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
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
                      onClick: S
                    }, [
                      v[14] || (v[14] = e.createElementVNode(
                        "i",
                        { class: "ri-file-copy-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(u.$t("复制链接")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-open",
                      onClick: v[1] || (v[1] = (H) => e.unref(Fe)(o.value))
                    }, [
                      v[15] || (v[15] = e.createElementVNode(
                        "i",
                        { class: "ri-external-link-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(u.$t("在浏览器打开")),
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
                      onClick: v[3] || (v[3] = (H) => k(!1))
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
                        e.toDisplayString(u.$t("停止服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, O_)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: r.value,
                      "data-test": "mm-mobile-start",
                      onClick: v[2] || (v[2] = (H) => k(!0))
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
                        e.toDisplayString(u.$t("开启手机页服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, F_))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            m.value ? (e.openBlock(), e.createElementBlock("p", U_, [
              v[16] || (v[16] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", P_, [
              v[17] || (v[17] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(u.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                i.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(u.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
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
            e.createElementVNode("header", R_, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(u.$t("手机端")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                  "data-test": "mm-mobile-state"
                },
                e.toDisplayString(n.value.running ? u.$t("运行中") : u.$t("未开启")),
                3
                /* TEXT, CLASS */
              ),
              v[18] || (v[18] = e.createElementVNode(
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
                    onClick: v[5] || (v[5] = (H) => k(!1))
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
                      e.toDisplayString(u.$t("停止服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, H_)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: r.value,
                    "data-test": "mm-mobile-start",
                    onClick: v[4] || (v[4] = (H) => k(!0))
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
                      e.toDisplayString(u.$t("开启手机页服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, q_))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            m.value ? (e.openBlock(), e.createElementBlock("p", K_, [
              v[19] || (v[19] = e.createElementVNode(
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
            e.createElementVNode("div", W_, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(u.$t("局域网地址")),
                1
                /* TEXT */
              ),
              n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                G_,
                e.toDisplayString(n.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                x_,
                e.toDisplayString(i.value ? u.$t("服务未开启") : u.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            n.value.running ? (e.openBlock(), e.createElementBlock("div", Y_, [
              c.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: c.value,
                alt: u.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, J_)) : (e.openBlock(), e.createElementBlock("span", Q_, [...v[20] || (v[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", X_, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(u.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(d.value ? u.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : u.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Z_, [
                  o.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: S
                    },
                    e.toDisplayString(u.$t("复制链接")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  o.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: v[6] || (v[6] = (H) => e.unref(Fe)(o.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(u.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    v[21] || (v[21] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", eB, [
              v[22] || (v[22] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(u.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                i.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(u.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : n.value.publicBase ? (e.openBlock(), e.createElementBlock("p", tB, [
              v[23] || (v[23] = e.createElementVNode(
                "i",
                { class: "ri-global-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(u.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              lB,
              e.toDisplayString(u.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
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
            onClick: v[8] || (v[8] = e.withModifiers((H) => a.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", nB, [
              e.createElementVNode("div", aB, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(u.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-mob-modal__close",
                  onClick: v[7] || (v[7] = (H) => a.value = !1)
                }, [...v[24] || (v[24] = [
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
                alt: u.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, oB),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(d.value ? u.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : ""),
                1
                /* TEXT */
              ),
              n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                sB,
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
}), Gl = /* @__PURE__ */ ge(rB, [["__scopeId", "data-v-4b081dd9"]]), iB = ["aria-label"], cB = { class: "mm-sw2" }, dB = { class: "mm-sw2__head" }, mB = { class: "mm-sw2__title" }, uB = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, pB = { class: "mm-bar" }, vB = { class: "mm-sw2__body" }, kB = ["aria-label"], gB = ["data-test", "onClick"], fB = { class: "mm-sw2__num" }, yB = {
  key: 0,
  class: "ri-check-line"
}, $B = { class: "mm-sw2__stxt" }, EB = { class: "mm-sw2__panel" }, NB = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, VB = { class: "ss-muted" }, hB = ["placeholder"], bB = { class: "mm-sw2__people" }, _B = ["disabled", "data-test", "onClick"], BB = {
  key: 0,
  class: "ss-muted"
}, wB = {
  key: 0,
  class: "ss-note danger"
}, SB = {
  key: 0,
  class: "ss-note danger"
}, DB = {
  key: 1,
  class: "ss-note"
}, CB = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, TB = { class: "ss-muted" }, IB = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, MB = { class: "mm-sw2__items" }, zB = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, AB = ["disabled"], LB = ["disabled"], jB = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, FB = ["disabled"], OB = ["disabled"], UB = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, PB = {
  key: 1,
  class: "ss-note danger"
}, RB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, qB = { class: "ss-muted" }, HB = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, KB = { class: "mm-sw2__opts" }, WB = ["disabled"], GB = { class: "mm-sw2__row" }, xB = ["disabled"], YB = { class: "mm-sw2__links" }, JB = { class: "mm-sw2__form" }, QB = { class: "mm-sw2__secret" }, XB = ["type", "placeholder"], ZB = ["title", "disabled"], ew = ["disabled"], tw = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, lw = { class: "mm-sw2__ol" }, nw = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, aw = { class: "mono" }, ow = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, sw = { class: "ss-muted" }, rw = { class: "mm-sw2__box" }, iw = { class: "mm-sw2__boxhead" }, cw = { class: "mm-sw2__ol" }, dw = { class: "mm-sw2__row" }, mw = ["placeholder"], uw = ["disabled"], pw = ["disabled"], vw = { class: "mm-sw2__box" }, kw = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, gw = { class: "mm-sw2__row" }, fw = { class: "mm-sw2__who" }, yw = ["placeholder"], $w = ["disabled"], Ew = { class: "ss-muted" }, Nw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, Vw = { class: "ss-muted" }, hw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, bw = { class: "ss-muted" }, _w = {
  key: 0,
  class: "ss-note warn"
}, Bw = { class: "mm-sw2__consent" }, ww = { class: "mm-sw2__row" }, Sw = ["disabled"], Dw = ["disabled"], Cw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, Tw = { class: "ss-muted" }, Iw = ["disabled"], Mw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, zw = { class: "mm-sw2__sum" }, Aw = ["onClick"], Lw = { class: "ss-muted" }, jw = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, Fw = { class: "mm-sw2__foot" }, Ow = ["disabled"], Uw = ["disabled"], Pw = /* @__PURE__ */ e.defineComponent({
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
    ], r = [...n.map((U) => U.key), "finish"], m = s, o = e.ref(null), c = e.ref("models"), a = e.computed(() => r.indexOf(c.value)), d = e.reactive(/* @__PURE__ */ new Set()), i = e.ref(""), h = e.ref(""), g = e.ref(!1), k = e.ref(""), S = e.ref(""), D = e.ref(""), p = e.ref(null), u = e.reactive({ corpId: "", agentId: "", secret: "" }), v = e.ref(""), H = e.ref(null), L = e.ref(""), C = e.ref(!1), w = e.ref(null), T = e.ref(null), z = e.ref(null), B = e.ref(!1), f = e.ref(!1), V = e.ref(!1), $ = e.ref([]), M = e.ref([]), W = e.ref(""), oe = e.computed(() => {
      const U = W.value.trim(), Y = U ? $.value.filter((Ce) => Ce.name.includes(U)) : $.value, ue = [];
      for (const Ce of M.value) {
        const F = Y.filter((X) => X.deptId === Ce.id);
        F.length && ue.push({ id: Ce.id, name: Ce.name, people: F });
      }
      const $e = Y.filter((Ce) => !M.value.some((F) => F.id === Ce.deptId));
      return $e.length && ue.push({ id: "_", name: t.t("其他"), people: $e }), ue;
    }), ee = e.computed(() => /60020|可信 IP|trusted IP/i.test(h.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(h.value)?.[1] ?? "" : "");
    async function A() {
      try {
        await navigator.clipboard.writeText(ee.value);
      } catch {
      }
    }
    const b = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function P() {
      try {
        o.value = await ae("setup.status"), i.value = "", V.value = !1, L.value = o.value.me.mobile || "", !u.corpId && o.value.wecom?.corpId && (u.corpId = o.value.wecom.corpId), !u.agentId && o.value.wecom?.agentId && (u.agentId = o.value.wecom.agentId), De(o.value.modelDownload);
      } catch (U) {
        const Y = Pt(U);
        b.test(Y) || Y.includes(t.t("当前身份无效，请先选择身份")) ? await te() : i.value = de.errorMessage(U);
      }
    }
    async function te() {
      try {
        const U = await ae("people.list");
        M.value = U?.depts ?? [], $.value = U?.people ?? [];
      } catch {
      }
      W.value = "", V.value = !0;
    }
    function ne(U) {
      return I("identity", async () => {
        await ae("identity.set", { personId: U }), ht(), await Ie().catch(() => null), V.value = !1, await P();
      });
    }
    async function se() {
      if (!f.value && !u.secret && o.value?.wecom?.hasSecret)
        try {
          const U = await ae("wecom.secret.reveal");
          u.secret = U?.secret || "";
        } catch (U) {
          h.value = de.errorMessage(U);
          return;
        }
      f.value = !f.value;
    }
    function le(U) {
      const Y = o.value;
      if (!Y) return !1;
      switch (U) {
        case "models":
          return (Y.models.asrReady || Y.asr?.mode === "cloud" && !!Y.asr.cloud?.hasKey) && Y.models.speaker && Y.models.python && Y.models.ffmpeg;
        case "org":
          return Y.org.people > 0 && (Y.org.source !== "demo" || B.value);
        case "push":
          return !!Y.push.channel;
        case "mobile":
          return Y.mobile.running;
        case "voice":
          return Y.me.voiceprint;
        case "ai":
          return !!z.value?.ok;
      }
    }
    function O(U) {
      return U === "finish" ? "todo" : le(U) ? "done" : d.has(U) ? "skipped" : "todo";
    }
    const ce = e.computed(() => n.filter((U) => le(U.key)).length);
    function N(U) {
      const Y = o.value;
      if (!Y) return "";
      switch (U) {
        case "models": {
          const ue = Y.asr?.mode === "cloud" ? t.t("在线接口") : Y.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return le(U) ? t.t("{m} 和声纹模型已就绪", { m: ue }) : t.t("推荐 {m}", { m: ue });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: Q.value, n: Y.org.people });
        case "push":
          return Y.push.channel === "app" ? t.t("企微自建应用") : Y.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return Y.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return Y.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return z.value ? z.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const Q = e.computed(() => {
      const U = o.value?.org.source;
      return U === "wecom" ? t.t("企微通讯录") : U === "import" ? t.t("导入的通讯录") : U === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), K = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[o.value?.recommend.tier || "ok"]), me = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[o.value?.recommend.tier || "ok"]), J = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: o.value?.me.deptName || "",
      name: o.value?.me.name || ""
    }));
    let j = 0;
    async function I(U, Y) {
      j++, g.value = !0, k.value = U, h.value = "";
      try {
        await Y();
      } catch (ue) {
        h.value = de.errorMessage(ue);
      } finally {
        j = Math.max(0, j - 1), g.value = j > 0, j || (k.value = "");
      }
    }
    function x(U) {
      U && (c.value = U, h.value = "");
    }
    function ie() {
      c.value !== "finish" && d.add(c.value), x(r[a.value + 1]);
    }
    e.watch(c, (U) => {
      U === "mobile" && o.value && !o.value.mobile.running && I("mobile", async () => {
        await ae("mobile.start"), await P(), await Ie().catch(() => null);
      });
    });
    const ve = () => window.electronAPI?.pyExt;
    let Ne = null, we = null;
    const he = e.computed(() => o.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function De(U) {
      if (!U) return;
      const Y = [o.value?.recommend.speakerInstallId || "speaker-campplus", he.value], ue = Y.find((Ce) => U.activeId === Ce) || Y.find((Ce) => (U.queue || []).includes(Ce)) || "", $e = !!S.value;
      S.value = ue, ue ? (D.value = U.activeId === ue ? U.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), h.value = "") : $e && (U.error ? (h.value = Te(U.error, t.t("下载失败")), D.value = "") : D.value = U.line || t.t("下载完成"));
    }
    async function fe(U, Y = !1) {
      S.value = U, D.value = t.t("开始下载…"), h.value = "";
      try {
        const $e = await ae("model.download.start", { ids: [U], ...Y ? { force: !0 } : {} });
        De($e);
        return;
      } catch ($e) {
        if (!/未知操作|unexpected action/i.test(Pt($e))) {
          S.value = "", h.value = de.errorMessage($e);
          return;
        }
      }
      const ue = ve();
      if (!ue?.install) {
        S.value = "", h.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        Y && ue.remove && await ue.remove(U);
        const $e = await ue.install(U);
        $e?.ok ? D.value = t.t("下载完成") : h.value = Te($e?.error, t.t("下载失败")), await P();
      } catch ($e) {
        h.value = de.errorMessage($e);
      } finally {
        S.value = "";
      }
    }
    function be() {
      return I("demo", async () => {
        const U = o.value?.org.source !== "demo" ? await ae("org.sync", { source: "demo" }) : null;
        if (U?.error) throw new Error(U.error);
        B.value = !0, await Ie().catch(() => null), U?.needIdentity ? await te() : await P();
      });
    }
    function ze() {
      return I("import", async () => {
        const U = await ae("org.importFile");
        U && (p.value = U, await Ie().catch(() => null), U.needIdentity ? await te() : await P());
      });
    }
    function Se() {
      return I("app", async () => {
        const U = { corpId: u.corpId.trim(), agentId: u.agentId.trim() };
        u.secret && (U.secret = u.secret), await ae("wecom.save", U);
        const Y = await ae("org.sync");
        if (Y?.error) throw new Error(Y.error);
        await Ie().catch(() => null), Y?.needIdentity ? await te() : await P();
      });
    }
    function Ae() {
      return I("hook", async () => {
        H.value = null, await ae("wecom.webhook.save", { url: v.value.trim() }), v.value = "", await P(), await Ie().catch(() => null);
      });
    }
    function R() {
      return I("hookTest", async () => {
        const U = await ae("wecom.webhook.test");
        H.value = { ok: !!U?.ok, error: U?.error };
      });
    }
    function G() {
      return I("mobileNo", async () => {
        o.value && (await ae("org.person.contact", { personId: o.value.me.id, mobile: L.value.trim() }), await P());
      });
    }
    function Z() {
      return I("voice", async () => {
        if (!(!w.value || !o.value)) {
          T.value = null;
          try {
            const U = await ae("voiceprint.enrollData", { personId: o.value.me.id, consent: !0, data: w.value.data, ext: w.value.ext });
            T.value = { ok: !0, seconds: U?.seconds };
          } catch (U) {
            T.value = { ok: !1, error: de.errorMessage(U) };
          }
          await P();
        }
      });
    }
    function ke() {
      return I("voice", async () => {
        if (o.value) {
          T.value = null;
          try {
            const U = await ae("voiceprint.import", { personId: o.value.me.id, consent: !0 });
            U && (T.value = { ok: !0, seconds: U.seconds });
          } catch (U) {
            T.value = { ok: !1, error: de.errorMessage(U) };
          }
          await P();
        }
      });
    }
    function Ee() {
      return I("llm", async () => {
        z.value = await ae("setup.llmTest");
      });
    }
    function Le() {
      return I("finish", async () => {
        await ae("setup.finish"), await Ie().catch(() => null), m("done");
      });
    }
    return e.onMounted(() => {
      P(), we = We((Y) => {
        if (Y.type !== "model_download") return;
        const ue = S.value;
        De(Y.status), ue && !S.value && P();
      });
      const U = ve();
      U?.onInstallProgress && (Ne = U.onInstallProgress((Y) => {
        Y?.id && Y.id === S.value && Y.line && (D.value = String(Y.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        Ne?.();
      } catch {
      }
      try {
        we?.();
      } catch {
      }
    }), (U, Y) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": U.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", cB, [
        e.createElementVNode("header", dB, [
          e.createElementVNode("div", mB, [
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
              onClick: Y[0] || (Y[0] = (ue) => m("close"))
            },
            e.toDisplayString(U.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", uB, [
          e.createElementVNode("i", pB, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(ce.value / n.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(U.$t("已完成 {a} / {b}", { a: ce.value, b: n.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", vB, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": U.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(n, (ue, $e) => e.createElementVNode("button", {
                key: ue.key,
                type: "button",
                class: e.normalizeClass({ on: c.value === ue.key, ok: O(ue.key) === "done", skip: O(ue.key) === "skipped" }),
                "data-test": `mm-setup-step-${ue.key}`,
                onClick: (Ce) => x(ue.key)
              }, [
                e.createElementVNode("span", fB, [
                  O(ue.key) === "done" ? (e.openBlock(), e.createElementBlock("i", yB)) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        e.toDisplayString($e + 1),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ]),
                e.createElementVNode("span", $B, [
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
                    e.toDisplayString(N(ue.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, gB)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, kB),
          e.createElementVNode("section", EB, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            V.value ? (e.openBlock(), e.createElementBlock("div", NB, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(U.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                VB,
                e.toDisplayString(U.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: $.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": Y[1] || (Y[1] = (ue) => W.value = ue),
                class: "mm-sw2__search",
                type: "search",
                placeholder: U.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, hB), [
                [e.vModelText, W.value]
              ]),
              e.createElementVNode("div", bB, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(oe.value, (ue) => (e.openBlock(), e.createElementBlock(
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
                        e.renderList(ue.people, ($e) => (e.openBlock(), e.createElementBlock("button", {
                          key: $e.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: g.value,
                          "data-test": `mm-setup-me-${$e.id}`,
                          onClick: (Ce) => ne($e.id)
                        }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString($e.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString($e.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, _B))),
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
                oe.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  BB,
                  e.toDisplayString(U.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              h.value ? (e.openBlock(), e.createElementBlock("p", wB, [
                Y[23] || (Y[23] = e.createElementVNode(
                  "i",
                  { class: "ri-error-warning-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(h.value),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0)
            ])) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                i.value ? (e.openBlock(), e.createElementBlock("p", SB, [
                  Y[24] || (Y[24] = e.createElementVNode(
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
                !o.value && !i.value ? (e.openBlock(), e.createElementBlock("p", DB, [
                  Y[25] || (Y[25] = e.createElementVNode(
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
                    c.value === "models" ? (e.openBlock(), e.createElementBlock("div", CB, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(U.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        TB,
                        e.toDisplayString(U.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", IB, [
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
                                class: e.normalizeClass(["ss-chip", me.value])
                              },
                              e.toDisplayString(K.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(Hl, {
                        "data-test": "mm-setup-asr",
                        onChanged: P
                      }),
                      e.createElementVNode("ul", MB, [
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
                                zB,
                                e.toDisplayString(U.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!S.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: Y[2] || (Y[2] = (ue) => fe(o.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(S.value === o.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, AB)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!S.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: Y[3] || (Y[3] = (ue) => fe(o.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(S.value === o.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, LB))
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
                                jB,
                                e.toDisplayString(U.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!S.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: Y[4] || (Y[4] = (ue) => fe(he.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(S.value === he.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, FB)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!S.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: Y[5] || (Y[5] = (ue) => fe(he.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(S.value === he.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, OB))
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
                      D.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        UB,
                        e.toDisplayString(D.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      o.value.models.python && o.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", PB, [
                        Y[26] || (Y[26] = e.createElementVNode(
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
                        e.createElementVNode("div", RB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(U.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            qB,
                            e.toDisplayString(U.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", HB, [
                            Y[27] || (Y[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(U.$t("现在：{src} · {n} 人 · {d} 个部门", { src: Q.value, n: o.value.org.people, d: o.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", KB, [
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
                                disabled: g.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: be
                              }, e.toDisplayString(o.value.org.source === "demo" ? U.$t("就用演示组织") : U.$t("换回演示组织")), 9, WB)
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
                              e.createElementVNode("div", GB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: g.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: ze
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
                                    e.toDisplayString(U.$t("选择表格导入")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, xB),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: Y[6] || (Y[6] = (ue) => e.unref(Fe)(e.unref(Ke).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(U.$t("去企微后台导出")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  Y[28] || (Y[28] = e.createElementVNode(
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
                              e.createElementVNode("div", YB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: Y[7] || (Y[7] = (ue) => e.unref(Fe)(e.unref(Ke).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(U.$t("打开企微·我的企业（查 CorpID）")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  Y[29] || (Y[29] = e.createElementVNode(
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
                                  onClick: Y[8] || (Y[8] = (ue) => e.unref(Fe)(e.unref(Ke).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(U.$t("打开企微·应用管理")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  Y[30] || (Y[30] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ])
                              ]),
                              e.createElementVNode("div", JB, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": Y[9] || (Y[9] = (ue) => u.corpId = ue),
                                    type: "text",
                                    placeholder: "CorpID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-corp"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, u.corpId]
                                ]),
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": Y[10] || (Y[10] = (ue) => u.agentId = ue),
                                    type: "text",
                                    placeholder: "AgentID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-agent"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, u.agentId]
                                ]),
                                e.createElementVNode("span", QB, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": Y[11] || (Y[11] = (ue) => u.secret = ue),
                                    type: f.value ? "text" : "password",
                                    placeholder: o.value.wecom?.hasSecret ? U.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, XB), [
                                    [e.vModelDynamic, u.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: f.value ? U.$t("隐藏") : U.$t("查看"),
                                    disabled: g.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: se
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
                                  ], 8, ZB)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: g.value || !u.corpId.trim() || !u.agentId.trim() || !u.secret && !o.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: Se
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
                                  e.toDisplayString(U.$t("保存并同步通讯录")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, ew),
                              e.createElementVNode("details", tw, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(U.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", lw, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(U.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: Y[12] || (Y[12] = (ue) => e.unref(Fe)(e.unref(Ke).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(U.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      Y[31] || (Y[31] = e.createElementVNode(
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
                                      onClick: Y[13] || (Y[13] = (ue) => e.unref(Fe)(e.unref(Ke).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(U.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      Y[32] || (Y[32] = e.createElementVNode(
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
                          ee.value ? (e.openBlock(), e.createElementBlock("p", nw, [
                            Y[34] || (Y[34] = e.createElementVNode(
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
                                aw,
                                e.toDisplayString(ee.value),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode(
                              "button",
                              {
                                type: "button",
                                class: "ss-btn sm",
                                onClick: A
                              },
                              e.toDisplayString(U.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: Y[14] || (Y[14] = (ue) => e.unref(Fe)(e.unref(Ke).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(U.$t("去应用管理填写")) + " ",
                                1
                                /* TEXT */
                              ),
                              Y[33] || (Y[33] = e.createElementVNode(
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
                                  e.renderList(p.value.warnings || [], (ue, $e) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: $e },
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
                    )) : c.value === "push" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 2 },
                      [
                        e.createCommentVNode(" 3 通知推送 "),
                        e.createElementVNode("div", ow, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(U.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            sw,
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
                          e.createElementVNode("article", rw, [
                            e.createElementVNode("div", iw, [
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
                                onClick: Y[15] || (Y[15] = (ue) => e.unref(Fe)(e.unref(Ke).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(U.$t("查看企微官方说明")) + " ",
                                  1
                                  /* TEXT */
                                ),
                                Y[35] || (Y[35] = e.createElementVNode(
                                  "i",
                                  { class: "ri-external-link-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ])
                            ]),
                            e.createElementVNode("ol", cw, [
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
                            e.createElementVNode("div", dw, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": Y[16] || (Y[16] = (ue) => v.value = ue),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: o.value.push.hasWebhook ? U.$t("已配置 {m}，要换地址再粘贴", { m: o.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, mw), [
                                [e.vModelText, v.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: g.value || !v.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: Ae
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
                                  e.toDisplayString(U.$t("保存")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, uw),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: g.value || !o.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: R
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
                                  e.toDisplayString(U.$t("测试发送")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, pw)
                            ]),
                            H.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", H.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(H.value.ok ? U.$t("已发到群里，请到企微群里看一眼") : e.unref(Te)(H.value.error, U.$t("发送失败"))),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", vw, [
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
                              kw,
                              e.toDisplayString(U.$t("现在能提醒到本人的：{a} / {b} 人", { a: o.value.org.mentionable, b: o.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", gw, [
                              e.createElementVNode(
                                "span",
                                fw,
                                e.toDisplayString(o.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": Y[17] || (Y[17] = (ue) => L.value = ue),
                                type: "tel",
                                placeholder: U.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, yw), [
                                [e.vModelText, L.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: g.value || L.value.trim() === (o.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: G
                              }, e.toDisplayString(U.$t("保存")), 9, $w)
                            ]),
                            e.createElementVNode(
                              "p",
                              Ew,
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
                        e.createElementVNode("div", Nw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(U.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Vw,
                            e.toDisplayString(U.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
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
                        e.createElementVNode("div", hw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(U.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            bw,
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
                          o.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", _w, [
                            Y[36] || (Y[36] = e.createElementVNode(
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
                          e.createElementVNode("label", Bw, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": Y[18] || (Y[18] = (ue) => C.value = ue),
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
                              e.toDisplayString(U.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(ql, {
                            script: J.value,
                            disabled: g.value || !o.value.models.speaker,
                            onRecorded: Y[19] || (Y[19] = (ue) => w.value = ue),
                            onReset: Y[20] || (Y[20] = (ue) => w.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", ww, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: g.value || !C.value || !w.value || !o.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: Z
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
                                e.toDisplayString(U.$t("提交声纹")),
                                1
                                /* TEXT */
                              )
                            ], 8, Sw),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: g.value || !C.value || !o.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: ke
                            }, e.toDisplayString(U.$t("改用已有的录音文件")), 9, Dw)
                          ]),
                          T.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", T.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(T.value.ok ? U.$t("声纹已采集（{s} 秒）", { s: T.value.seconds }) : e.unref(Te)(T.value.error, U.$t("声纹采集失败"))),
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
                        e.createElementVNode("div", Cw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(U.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            Tw,
                            e.toDisplayString(U.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: g.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: Ee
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
                              e.toDisplayString(U.$t("测试连接")),
                              1
                              /* TEXT */
                            )
                          ], 8, Iw),
                          z.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 0,
                              class: e.normalizeClass(["ss-note", z.value.ok ? "ok" : "warn"]),
                              "data-test": "mm-setup-llm-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(z.value.ok ? "ri-checkbox-circle-line" : "ri-alert-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(z.value.ok ? U.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: z.value.reply, s: ((z.value.ms || 0) / 1e3).toFixed(1) }) : U.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                        e.createElementVNode("div", Mw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(U.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", zw, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(n, (ue) => e.createElementVNode(
                                "li",
                                {
                                  key: ue.key,
                                  class: e.normalizeClass(O(ue.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(O(ue.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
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
                                    e.toDisplayString(N(ue.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  O(ue.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: ($e) => x(ue.key)
                                  }, e.toDisplayString(U.$t("去配置")), 9, Aw)) : e.createCommentVNode("v-if", !0)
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
                            Lw,
                            e.toDisplayString(U.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    h.value ? (e.openBlock(), e.createElementBlock("p", jw, [
                      Y[37] || (Y[37] = e.createElementVNode(
                        "i",
                        { class: "ri-error-warning-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(h.value),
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
        e.createElementVNode("footer", Fw, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: Y[21] || (Y[21] = (ue) => x(r[a.value - 1]))
          }, e.toDisplayString(U.$t("上一步")), 9, Ow),
          Y[38] || (Y[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          c.value !== "finish" && O(c.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: ie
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
              onClick: Y[22] || (Y[22] = (ue) => x(r[a.value + 1]))
            },
            e.toDisplayString(U.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: g.value,
            "data-test": "mm-setup-done",
            onClick: Le
          }, e.toDisplayString(U.$t("完成")), 9, Uw))
        ])
      ])
    ], 8, iB));
  }
}), Rw = /* @__PURE__ */ ge(Pw, [["__scopeId", "data-v-9478ed7b"]]), qw = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, Hw = { class: "mm-head" }, Kw = { class: "mm-head__top" }, Ww = { class: "mm-head__sub" }, Gw = ["title"], xw = ["aria-expanded", "title"], Yw = ["aria-label"], Jw = ["disabled", "title"], Qw = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, Xw = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, Zw = { class: "mm-id__tip" }, eS = ["placeholder"], tS = {
  key: 1,
  class: "mm-id__state"
}, lS = {
  key: 2,
  class: "mm-id__state danger"
}, nS = {
  key: 3,
  class: "mm-id__list"
}, aS = ["disabled", "data-test", "onClick"], oS = { class: "mm-id__name" }, sS = {
  key: 0,
  class: "mm-id__tag"
}, rS = {
  key: 0,
  class: "mm-id__state"
}, iS = {
  class: "mm-tabs",
  role: "tablist"
}, cS = ["aria-selected", "data-test", "onClick"], dS = {
  key: 0,
  class: "mm-badge"
}, mS = {
  key: 0,
  class: "ss-note danger"
}, uS = {
  key: 1,
  class: "ss-note"
}, pS = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, vS = ["disabled"], kS = {
  key: 1,
  class: "ss-note warn"
}, Vl = "totalclaw:meeting-mgmt-tab:v1", gS = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(l) {
    const s = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], n = Be.useNotificationStore(), r = ye, m = e.computed(() => r.value?.me ?? null), o = e.computed(() => qe.value.tab), c = e.ref(""), a = e.ref(!1), d = e.ref(0), i = e.ref(null), h = e.reactive({}), g = e.ref(!1), k = e.computed(() => !!m.value?.isAdmin || (r.value?.settings.adminIds.length ?? 0) === 0), S = e.computed(() => !!r.value && (r.value.canSwitchIdentity ?? (k.value || !!at.value))), D = e.computed(() => s.filter((j) => j.key !== "settings" || !!m.value?.isAdmin)), p = e.computed(() => `${m.value?.person?.id || "none"}:${d.value}`);
    function u(j) {
      const I = r.value?.badges;
      return I ? j === "home" ? I.home : j === "meetings" ? I.meetings : j === "tasks" ? I.tasks : 0 : 0;
    }
    function v(j, I) {
      h[j] = typeof I == "string" ? I : "";
    }
    const H = e.computed(() => {
      if (o.value === "settings") return t.t("管理员");
      const j = h[o.value];
      return j || (m.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), L = e.ref(null), C = e.ref(!1), w = e.ref(""), T = e.ref(!1), z = e.ref(""), B = e.ref(!1), f = e.ref({ depts: [], people: [] }), V = e.computed(() => Sl(f.value, w.value)), $ = e.computed(() => f.value.people.find((j) => j.id === at.value)?.name || ""), M = (j) => (r.value?.settings.adminIds || []).includes(j);
    async function W() {
      if (S.value) {
        C.value = !0, w.value = "", T.value = !0, z.value = "";
        try {
          f.value = await et();
        } catch (j) {
          z.value = de.errorMessage(j);
        } finally {
          T.value = !1;
        }
      }
    }
    function oe() {
      if (C.value) {
        C.value = !1;
        return;
      }
      W();
    }
    async function ee(j) {
      if (!B.value) {
        if (j === m.value?.person?.id) {
          C.value = !1;
          return;
        }
        B.value = !0;
        try {
          await ae("identity.set", { personId: j }), await Ie(), C.value = !1;
          const I = m.value?.person?.name || "";
          n.success(t.t("当前身份已切换为 {name}", { name: I }));
        } catch (I) {
          z.value = de.errorMessage(I), n.error(de.errorMessage(I));
        } finally {
          B.value = !1;
        }
      }
    }
    const A = e.ref(null), b = e.ref(!1);
    function P(j) {
      j.key === "Escape" && b.value && (b.value = !1);
    }
    function te(j) {
      if (b.value && j.target instanceof Element && !A.value?.contains(j.target) && !j.target.closest(".mm-mob-modal") && (b.value = !1), !C.value) return;
      const I = L.value;
      I && j.target instanceof Node && I.contains(j.target) || (C.value = !1);
    }
    async function ne() {
      c.value = "";
      try {
        await Ie();
      } catch (j) {
        c.value = de.errorMessage(j);
      }
    }
    async function se() {
      if (!a.value) {
        a.value = !0;
        try {
          await ae("demo.load"), ht(), await Ie(), d.value += 1, n.success(t.t("演示数据已载入"));
        } catch (j) {
          n.error(de.errorMessage(j));
        } finally {
          a.value = !1;
        }
      }
    }
    let le = null;
    function O() {
      le || (le = setTimeout(() => {
        le = null, Ie().catch(() => {
        });
        try {
          i.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const ce = e.computed(() => !!r.value && !m.value?.person && r.value.org.peopleCount > 0 && !!r.value.canSwitchIdentity);
    e.watch(() => r.value?.setupPending, (j) => {
      j && !ll.value && (ll.value = !0, g.value = !0);
    }, { immediate: !0 }), e.watch(ce, (j) => {
      j && (g.value = !0);
    }, { immediate: !0 });
    function N() {
      g.value = !1, ht(), d.value += 1, n.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => m.value, (j) => {
      j?.isAdmin && j.person?.id && en(j.person.id);
    }, { immediate: !0 }), e.watch(() => m.value?.person?.id, () => {
      for (const j of Object.keys(h)) delete h[j];
    }), e.watch([o, () => m.value?.isAdmin, r], () => {
      r.value && o.value === "settings" && !m.value?.isAdmin && pt("home");
    }), e.watch(o, (j) => {
      try {
        localStorage.setItem(Vl, j);
      } catch {
      }
    });
    const Q = _t.useRoute(), K = _t.useRouter();
    function me() {
      const j = Q?.query || {}, I = Jl(j.mmOpen);
      if (!I) return;
      Me(I);
      const x = {};
      for (const [ie, ve] of Object.entries(j)) ie !== "mmOpen" && ie !== "mmN" && (x[ie] = ve);
      try {
        Promise.resolve(K?.replace?.({ path: Q.path, query: x })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [Q?.query?.mmOpen, Q?.query?.mmN], me, { immediate: !0 });
    let J = null;
    return e.onMounted(() => {
      if (qe.value.seq === 0)
        try {
          const j = localStorage.getItem(Vl);
          j && s.some((I) => I.key === j) && j !== "home" && pt(j);
        } catch {
        }
      ne(), J = We((j) => {
        j && (j.type === "changed" ? ((j.scope === "org" || j.scope === "all") && ht(), O()) : j.type === "mobile" && r.value && (r.value = { ...r.value, mobile: { running: j.running, url: j.url } }));
      }), document.addEventListener("mousedown", te), document.addEventListener("keydown", P);
    }), e.onBeforeUnmount(() => {
      J?.(), le && clearTimeout(le), document.removeEventListener("mousedown", te), document.removeEventListener("keydown", P);
    }), (j, I) => (e.openBlock(), e.createElementBlock("div", qw, [
      e.createElementVNode("section", Hw, [
        e.createElementVNode("div", Kw, [
          e.createVNode(Yl),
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
            e.toDisplayString(j.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            Ww,
            e.toDisplayString(j.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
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
          e.unref(r) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(r).wecomConnected || e.unref(r).pushChannel === "webhook" }]),
            title: e.unref(r).wecomConnected ? j.$t("通讯录与消息卡片走企业微信") : e.unref(r).pushChannel === "webhook" ? j.$t("通知发到企微群（群机器人）") : j.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(r).wecomConnected ? j.$t("企微已连接") : e.unref(r).pushChannel === "webhook" ? j.$t("群机器人已连接") : j.$t("未连接企微")), 11, Gw)) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 手机端：原来在首页底部的横条，收进这个按钮（点开是同一张卡：服务开关、地址、本人专属二维码） "),
          e.unref(r) ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              ref_key: "mobRoot",
              ref: A,
              class: "mm-mobbtn"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", { on: b.value }]),
                "aria-expanded": b.value,
                title: e.unref(r).mobile?.running ? j.$t("手机页服务运行中，点开扫码") : j.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: I[0] || (I[0] = (x) => b.value = !b.value)
              }, [
                I[9] || (I[9] = e.createElementVNode(
                  "i",
                  { class: "ri-smartphone-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(j.$t("手机端")),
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
              ], 10, xw),
              b.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": j.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(Gl)
              ], 8, Yw)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(r) && (m.value?.isAdmin || ce.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: I[1] || (I[1] = (x) => g.value = !0)
          }, [
            I[10] || (I[10] = e.createElementVNode(
              "i",
              { class: "ri-settings-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(j.$t("配置引导")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "div",
            {
              ref_key: "idRoot",
              ref: L,
              class: "mm-id"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["mm-id__pill", { switchable: S.value }]),
                disabled: !e.unref(r),
                title: S.value ? j.$t("切换当前身份") : j.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: oe
              }, [
                m.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(H.value) + " · " + e.toDisplayString(m.value.person.name),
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
                      e.toDisplayString(j.$t("选择身份")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )),
                S.value ? (e.openBlock(), e.createElementBlock("i", Qw)) : e.createCommentVNode("v-if", !0)
              ], 10, Jw),
              C.value ? (e.openBlock(), e.createElementBlock("div", Xw, [
                e.createElementVNode(
                  "p",
                  Zw,
                  e.toDisplayString(j.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(at) && e.unref(at) !== m.value?.person?.id && $.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: I[2] || (I[2] = (x) => ee(e.unref(at)))
                }, [
                  I[11] || (I[11] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(j.$t("回到 {name}（管理员）", { name: $.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": I[3] || (I[3] = (x) => w.value = x),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: j.$t("搜索姓名")
                }, null, 8, eS), [
                  [e.vModelText, w.value]
                ]),
                T.value ? (e.openBlock(), e.createElementBlock("p", tS, [
                  I[12] || (I[12] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(j.$t("正在加载人员…")),
                    1
                    /* TEXT */
                  )
                ])) : z.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  lS,
                  e.toDisplayString(z.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", nS, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(V.value, (x) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: x.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(x.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(x.people, (ie) => (e.openBlock(), e.createElementBlock("button", {
                            key: ie.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: ie.id === m.value?.person?.id }]),
                            disabled: B.value,
                            "data-test": `mm-identity-${ie.id}`,
                            onClick: (ve) => ee(ie.id)
                          }, [
                            e.createElementVNode(
                              "span",
                              {
                                class: "mm-av",
                                style: e.normalizeStyle({ background: e.unref(_e)(ie.name).color })
                              },
                              e.toDisplayString(e.unref(_e)(ie.name).text),
                              5
                              /* TEXT, STYLE */
                            ),
                            e.createElementVNode(
                              "span",
                              oS,
                              e.toDisplayString(ie.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(ie.title || ""),
                              1
                              /* TEXT */
                            ),
                            M(ie.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              sS,
                              e.toDisplayString(j.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, aS))),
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
                    rS,
                    e.toDisplayString(j.$t("找不到人员请联系管理员同步通讯录")),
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
        e.createElementVNode("nav", iS, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(D.value, (x) => (e.openBlock(), e.createElementBlock("button", {
              key: x.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: o.value === x.key }]),
              "aria-selected": o.value === x.key,
              "data-test": `mm-tab-${x.key}`,
              onClick: (ie) => e.unref(pt)(x.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(x.title),
                1
                /* TEXT */
              ),
              u(x.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                dS,
                e.toDisplayString(u(x.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, cS))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      c.value && !e.unref(r) ? (e.openBlock(), e.createElementBlock("p", mS, [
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
            onClick: ne
          },
          e.toDisplayString(j.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(r) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(r).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", pS, [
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
              e.toDisplayString(k.value ? j.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : j.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            k.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: a.value,
              "data-test": "mm-demo-load",
              onClick: se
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
                e.toDisplayString(j.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, vS)) : e.createCommentVNode("v-if", !0)
          ])) : m.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", kS, [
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
              e.toDisplayString(j.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
              1
              /* TEXT */
            ),
            S.value ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                onClick: W
              },
              e.toDisplayString(j.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: p.value,
            class: "mm-body"
          }, [
            m.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                o.value === "home" ? (e.openBlock(), e.createBlock(
                  Fo,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: i,
                    onRole: I[4] || (I[4] = (x) => v("home", x))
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
                    onRole: I[5] || (I[5] = (x) => v("meetings", x))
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
                    onRole: I[6] || (I[6] = (x) => v("tasks", x))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "projects" ? (e.openBlock(), e.createBlock(
                  o$,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: i,
                    onRole: I[7] || (I[7] = (x) => v("projects", x))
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
              N_,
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
      )) : (e.openBlock(), e.createElementBlock("p", uS, [
        I[16] || (I[16] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(j.$t("正在加载工作台…")),
          1
          /* TEXT */
        )
      ])),
      g.value ? (e.openBlock(), e.createBlock(Rw, {
        key: 3,
        onClose: I[8] || (I[8] = (x) => g.value = !1),
        onDone: N
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), yS = /* @__PURE__ */ ge(gS, [["__scopeId", "data-v-af0caf2f"]]), Zt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Zt) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Zt.default;
const fS = /* @__PURE__ */ xl({
  __proto__: null
}, [Zt]);
export {
  yS as default
};
