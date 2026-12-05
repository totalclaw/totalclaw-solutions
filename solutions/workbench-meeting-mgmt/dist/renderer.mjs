function Pl(l, s) {
  for (var n = 0; n < s.length; n++) {
    const i = s[n];
    if (typeof i != "string" && !Array.isArray(i)) {
      for (const u in i)
        if (u !== "default" && !(u in l)) {
          const a = Object.getOwnPropertyDescriptor(i, u);
          a && Object.defineProperty(l, u, a.get ? a : {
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
const Et = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!Et) throw new Error("宿主模块未就绪：npm:vue-router");
Et.default;
const t = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/i18n.ts"];
if (!t) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/i18n.ts");
t.default;
const $e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/stores/notification.ts"];
if (!$e) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/stores/notification.ts");
$e.default;
const kl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!kl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const Ul = kl.default, Pt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Pt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Pt.default;
const Ut = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/humanize.ts"];
if (!Ut) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/humanize.ts");
Ut.default;
const se = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!se) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
se.default;
function be(l, s) {
  return l == null || l === "" ? s || "" : Ut.humanizeErrorMessage(l, s || t.t("操作失败，请稍后重试"));
}
const Gt = "⟪totalclaw-ipc-meta⟫";
function zt(l) {
  const s = l, n = [typeof l == "string" ? l : s?.message, s?.sourceMessage, s?.stack].filter((u) => typeof u == "string" && !!u), i = [];
  for (const u of n) {
    const a = u.indexOf(Gt);
    if (i.push(a >= 0 ? u.slice(0, a) : u), !(a < 0))
      try {
        const d = JSON.parse(u.slice(a + Gt.length).split(/\r?\n/, 1)[0] || "")?.sourceMessage;
        typeof d == "string" && d && i.push(d);
      } catch {
      }
  }
  return i.join(`
`);
}
async function ae(l, s) {
  const n = window.electronAPI?.workbenches?.meetingMgmt;
  if (!n?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return n.invoke(l, Pt.toPlain(s ?? {}));
}
function Re(l) {
  const s = window.electronAPI?.workbenches?.meetingMgmt;
  return s?.onEvent ? s.onEvent(l) : () => {
  };
}
const Ue = {
  contacts: "https://work.weixin.qq.com/wework_admin/frame#contacts",
  apps: "https://work.weixin.qq.com/wework_admin/frame#apps",
  profile: "https://work.weixin.qq.com/wework_admin/frame#profile",
  webhookDoc: "https://developer.work.weixin.qq.com/document/path/91770"
};
function Ae(l) {
  if (!l) return;
  const s = window.electronAPI;
  typeof s?.openExternal == "function" ? s.openExternal(l) : typeof s?.shell?.openExternal == "function" ? s.shell.openExternal(l) : window.open(l, "_blank", "noopener");
}
const ke = e.ref(null), xt = e.ref(!1);
async function _e() {
  const l = await ae("boot");
  return ke.value = l, l;
}
const bt = e.ref(""), Oe = e.ref({ tab: "home", seq: 0 });
function dt(l) {
  Oe.value = { tab: l, seq: Oe.value.seq + 1 };
}
const Yt = e.ref("");
function Ce(l) {
  const s = l.kind === "task" ? "tasks" : l.kind === "meeting" || l.kind === "meeting_plan" ? "meetings" : "projects";
  Oe.value = { tab: s, link: l, seq: Oe.value.seq + 1 };
}
function Rl(l) {
  const s = Array.isArray(l) ? l[0] : l;
  if (typeof s != "string") return null;
  const n = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(s.trim());
  return n ? { kind: n[1], id: n[2] } : null;
}
const Tt = {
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
}, gl = [
  { key: "upload", label: t.t("上传"), statuses: ["pending_upload"] },
  { key: "process", label: t.t("处理"), statuses: ["processing", "failed", "pending_assign"] },
  { key: "confirm", label: t.t("发言确认"), statuses: ["pending_confirm"] },
  { key: "review", label: t.t("终审"), statuses: ["pending_review"] },
  { key: "final", label: t.t("定稿"), statuses: ["finalized", "ended"] },
  { key: "plan", label: t.t("方案"), statuses: ["pending_owner", "plan_confirm"] },
  { key: "dispatched", label: t.t("已派发"), statuses: ["dispatched"] }
];
function ql(l) {
  const s = gl.findIndex((n) => n.statuses.includes(l));
  return s < 0 ? 0 : s;
}
const jt = {
  offline: t.t("线下"),
  tencent: t.t("腾讯会议"),
  zoom: t.t("Zoom")
}, st = {
  to_accept: t.t("待接收"),
  not_started: t.t("未开始"),
  in_progress: t.t("进行中"),
  done: t.t("已完成"),
  cancelled: t.t("已取消")
};
function yl(l) {
  return l ? l.stage === "review" ? t.t("异议处理中 · 待复核") : l.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : l.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const Lt = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, mt = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
};
t.t("待指认"), t.t("发言确认"), t.t("纪要终审"), t.t("定稿待选择"), t.t("指定负责人"), t.t("方案确认"), t.t("待接收"), t.t("更新进度"), t.t("我接收的任务"), t.t("异议复核"), t.t("异议回应"), t.t("待裁决"), t.t("报告审核"), t.t("处理失败"), t.t("发言人说不是本人"), t.t("离职人员待确认");
const Hl = {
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
const Jt = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function fe(l) {
  const s = String(l || "?");
  let n = 0;
  for (const i of s) n = n * 31 + i.charCodeAt(0) >>> 0;
  return { text: s.slice(0, 1), color: Jt[n % Jt.length] };
}
const Rt = (l) => l && /^\d{4}-\d{2}-\d{2}$/.test(l) ? l.slice(5) : l || "-";
function Ft(l) {
  if (!l) return "-";
  const s = new Date(l), n = (i) => String(i).padStart(2, "0");
  return `${s.getFullYear()}-${n(s.getMonth() + 1)}-${n(s.getDate())}`;
}
function je(l) {
  const s = Math.max(0, Math.floor(l || 0)), n = Math.floor(s / 3600), i = Math.floor(s % 3600 / 60), u = s % 60, a = (d) => String(d).padStart(2, "0");
  return n ? `${n}:${a(i)}:${a(u)}` : `${a(i)}:${a(u)}`;
}
function fl(l, s = Date.now()) {
  if (!l) return "";
  const n = s - l;
  if (n < 6e4) return t.t("刚刚");
  if (n < 36e5) return t.t("{n} 分钟前", { n: Math.floor(n / 6e4) });
  const i = new Date(l), u = (m) => String(m).padStart(2, "0"), a = new Date(s), d = new Date(s - 864e5), o = `${u(i.getHours())}:${u(i.getMinutes())}`;
  return i.toDateString() === a.toDateString() ? t.t("今天 {t}", { t: o }) : i.toDateString() === d.toDateString() ? t.t("昨天 {t}", { t: o }) : `${u(i.getMonth() + 1)}-${u(i.getDate())} ${o}`;
}
const Qt = e.ref(!1), At = e.ref(""), $l = "totalclaw:meeting-mgmt-operator:v1";
function Kl() {
  try {
    return localStorage.getItem($l) || "";
  } catch {
    return "";
  }
}
const tt = e.ref(Kl());
function Wl(l) {
  tt.value = l;
  try {
    localStorage.setItem($l, l);
  } catch {
  }
}
let lt = null;
function Je(l = !1) {
  if (!l && lt && Date.now() - lt.at < 3e4) return lt.data;
  const s = ae("people.list").then((n) => ({ depts: n?.depts ?? [], people: n?.people ?? [] }));
  return lt = { at: Date.now(), data: s }, s.catch(() => {
    lt = null;
  }), s;
}
function Nt() {
  lt = null;
}
function Nl(l, s = "", n) {
  const i = s.trim().toLowerCase(), u = l.people.filter((m) => !m.left && !0 && (!i || m.name.toLowerCase().includes(i) || (m.title || "").toLowerCase().includes(i))), a = [], d = /* @__PURE__ */ new Set();
  for (const m of l.depts) {
    const r = u.filter((N) => N.deptId === m.id);
    d.add(m.id), r.length && a.push({ id: m.id, name: m.name, people: r });
  }
  const o = u.filter((m) => !d.has(m.deptId));
  return o.length && a.push({ id: "", name: t.t("其他"), people: o }), a;
}
const Fe = (l) => String(l).padStart(2, "0");
function Pe(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${s.getFullYear()}-${Fe(s.getMonth() + 1)}-${Fe(s.getDate())} ${Fe(s.getHours())}:${Fe(s.getMinutes())}`;
}
function Vt(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${Fe(s.getMonth() + 1)}-${Fe(s.getDate())}`;
}
function ht(l) {
  const s = new Date(l);
  return `${s.getFullYear()}-${Fe(s.getMonth() + 1)}-${Fe(s.getDate())}`;
}
function Gl(l) {
  const s = new Date(l);
  return `${ht(l)}T${Fe(s.getHours())}:${Fe(s.getMinutes())}`;
}
function xl(l) {
  const s = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(l || "");
  return s ? new Date(+s[1], +s[2] - 1, +s[3], +s[4], +s[5]).getTime() : NaN;
}
function Yl(l) {
  const s = Number(l) || 0;
  return s >= 1024 ** 3 ? `${(s / 1024 ** 3).toFixed(2)} GB` : s >= 1024 ** 2 ? `${(s / 1024 ** 2).toFixed(1)} MB` : s >= 1024 ? `${Math.round(s / 1024)} KB` : `${s} B`;
}
function Jl(l) {
  const s = Math.round(Number(l) || 0);
  if (!s) return "";
  const n = Math.max(1, Math.round(s / 60));
  return n < 60 ? t.t("{n} 分钟", { n }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Fe(n % 60) });
}
function Ql(l) {
  const s = Math.max(0, Math.floor(l / 1e3));
  if (s < 60) return t.t("{n} 秒", { n: s });
  const n = Math.floor(s / 60);
  return n < 60 ? t.t("{m} 分 {s} 秒", { m: n, s: s % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Fe(n % 60) });
}
const Xl = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function Zl(l, s = Date.now()) {
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(l || "");
  if (!n) return { day: "", md: l || "-" };
  const i = `${n[2]}-${n[3]}`;
  if (l === ht(s)) return { day: t.t("今天"), md: i };
  if (l === ht(s + 864e5)) return { day: t.t("明天"), md: i };
  const u = new Date(+n[1], +n[2] - 1, +n[3]).getDay();
  return { day: Xl()[u], md: i };
}
const it = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function en(l) {
  const s = l + 1;
  let n = !1;
  try {
    n = String(t.i18n.global.locale.value || "zh-CN") === "zh-CN";
  } catch {
    n = !0;
  }
  if (!n) return String(s);
  const i = it[10];
  return s <= 10 ? it[s] : s < 20 ? i + it[s - 10] : s < 100 ? it[Math.floor(s / 10)] + i + (s % 10 ? it[s % 10] : "") : String(s);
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
}, ot = {
  extract: t.t("提取音轨"),
  transcribe: t.t("转写"),
  diarize: t.t("识别发言人"),
  parse: t.t("解析文字记录"),
  organize: t.t("AI 整理纪要"),
  done: t.t("处理完成")
}, Xt = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function Zt(l, s) {
  const n = Array.isArray(l) ? l : [], i = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
  for (const o of n) {
    if (o.projectId) {
      const m = i.get(o.projectId) ?? { id: o.projectId, label: o.projectName || o.projectId, count: 0 };
      m.count += 1, i.set(o.projectId, m);
    }
    if (o.meetingId && (!s || o.projectId === s)) {
      const m = u.get(o.meetingId) ?? { id: o.meetingId, label: "", title: o.meetingTitle || o.meetingId, projectName: o.projectName || "", count: 0 };
      m.count += 1, u.set(o.meetingId, m);
    }
  }
  const a = [...u.values()].map((o) => ({ ...o, label: s || !o.projectName ? o.title : `${o.title} · ${o.projectName}` })), d = /* @__PURE__ */ new Map();
  for (const o of a) {
    const m = (d.get(o.label) ?? 0) + 1;
    d.set(o.label, m), m > 1 && (o.label = `${o.label} (${m})`);
  }
  return {
    projects: [...i.values()],
    meetings: a.map(({ id: o, label: m, count: r }) => ({ id: o, label: m, count: r }))
  };
}
function el(l, s) {
  return (Array.isArray(l) ? l : []).filter((i) => (!s.projectId || i.projectId === s.projectId) && (!s.meetingId || i.meetingId === s.meetingId));
}
const tl = { urgent: 0, today: 1, week: 2 }, tn = ["urgent", "today", "week"], ln = { urgent: t.t("紧急"), today: t.t("今天"), week: t.t("本周") }, ll = { meeting: t.t("会议"), task: t.t("任务"), project: t.t("项目") };
function nn(l) {
  const s = Array.isArray(l) ? l : [];
  return tn.map((n) => {
    const i = s.filter((u) => (u.urgency || "week") === n).sort((u, a) => (u.at || 0) - (a.at || 0));
    return { key: n, title: ln[n], urgent: n === "urgent", items: i };
  }).filter((n) => n.items.length);
}
const an = {
  speech_confirm: t.t("等确认发言"),
  plan_confirm: t.t("等确认方案"),
  accept_task: t.t("等接收任务"),
  dept_reply: t.t("等回应驳回"),
  task_overdue: t.t("任务逾期"),
  task_progress: t.t("等更新进度")
}, nl = ["speech_confirm", "plan_confirm", "accept_task", "dept_reply", "task_overdue", "task_progress"];
function on(l) {
  const s = /* @__PURE__ */ new Map();
  for (const i of Array.isArray(l) ? l : [])
    s.has(i.type) || s.set(i.type, []), s.get(i.type).push(i);
  const n = (i) => {
    const u = nl.indexOf(i);
    return u < 0 ? nl.length : u;
  };
  return [...s.entries()].map(([i, u]) => ({
    key: i,
    title: an[i] || i,
    urgent: u.some((a) => a.urgency === "urgent"),
    items: [...u].sort((a, d) => tl[a.urgency] - tl[d.urgency] || (a.since || 0) - (d.since || 0))
  })).sort((i, u) => Number(u.urgent) - Number(i.urgent) || n(i.key) - n(u.key));
}
function sn(l) {
  if (!l) return "";
  const s = l.me?.person?.name;
  if (s && (l.projects || []).some((i) => i.ownerName === s)) return t.t("项目负责人");
  const n = new Set((l.todos || []).map((i) => i.type));
  return n.has("arbitrate") || n.has("review_report") ? t.t("项目负责人") : n.has("review_minutes") || n.has("assign_speaker") || n.has("decide_tasks") || n.has("assign_owner") || n.has("retry_process") || n.has("resolve_dispute") || n.has("proxy_confirm") ? t.t("主持人") : n.has("confirm_plan") || n.has("review_objection") ? t.t("任务负责人") : n.has("accept_task") || n.has("update_progress") || n.has("do_task") || n.has("dept_reply") ? t.t("部门负责人") : n.has("confirm_speech") ? t.t("发言人") : l.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function rn(l, s) {
  if (!l) return "";
  const n = l.meeting.status;
  return l.my.isPlanOwner && (n === "plan_confirm" || n === "dispatched") ? t.t("任务负责人") : l.my.isHost ? t.t("主持人") : l.my.isPlanOwner ? t.t("任务负责人") : l.my.isSpeaker ? t.t("发言人") : s && l.meeting.attendeeIds.includes(s) ? t.t("参会人") : t.t("项目成员");
}
function Ye(l, s) {
  return l.speakers.find((n) => n.label === s)?.personId;
}
function It(l, s) {
  return l.speakers.find((n) => n.label === s);
}
function cn(l, s) {
  return It(l, s)?.kind === "ignored";
}
function ut(l, s) {
  const n = It(l.meeting, s);
  if (n?.kind === "external") return n.externalName || s;
  if (n?.kind === "ignored") return t.t("无效 / 杂音");
  const i = n?.personId;
  return i && l.names[i] ? l.names[i].name : t.t("未识别 {label}", { label: s });
}
function dn(l, s) {
  const n = It(l.meeting, s);
  return n?.kind === "external" ? t.t("外部") : n?.personId && l.names[n.personId]?.left ? t.t("已离职") : "";
}
function pt(l, s, n) {
  if (It(l.meeting, s)?.kind) return !1;
  if (l.my.myLabels.includes(s)) return !0;
  const i = Ye(l.meeting, s);
  return !!n && i === n;
}
function mn(l, s) {
  const n = l.meeting;
  return n.status !== "pending_confirm" || !n.segments.some((u) => pt(l, u.speakerLabel, s)) ? !1 : l.my.isHost ? (s ? n.confirmations.find((u) => u.personId === s) : void 0)?.status === "pending" : !0;
}
function un(l, s, n = 2) {
  const i = l.meeting.segments.map((a, d) => ({ s: a, idx: d })).sort((a, d) => a.s.start - d.s.start || a.idx - d.idx).map((a) => a.s), u = /* @__PURE__ */ new Map();
  for (let a = 0; a < i.length; a++) {
    const d = i[a];
    if (!pt(l, d.speakerLabel, s)) continue;
    const o = [];
    for (let m = a - 1; m >= 0 && o.length < n; m--) {
      const r = i[m];
      if (pt(l, r.speakerLabel, s)) break;
      o.unshift(r);
    }
    o.length && u.set(d.id, o);
  }
  return u;
}
function pn(l) {
  const s = l.meeting, n = new Map(s.segments.map((o) => [o.id, o])), i = /* @__PURE__ */ new Set(), u = [], a = (o) => {
    const m = [];
    for (const r of o) {
      const N = n.get(r);
      if (!N) continue;
      const f = ut(l, N.speakerLabel);
      m.includes(f) || m.push(f);
    }
    return m;
  };
  for (const o of s.topics || []) {
    const m = (o.segmentIds || []).filter((r) => n.has(r) && !i.has(r));
    m.forEach((r) => i.add(r)), u.push({ id: o.id, title: o.title, segmentIds: m, speakers: a(m) });
  }
  const d = s.segments.filter((o) => !i.has(o.id)).sort((o, m) => o.start - m.start).map((o) => o.id);
  return d.length && u.push({ id: "__rest", title: u.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: d, speakers: a(d) }), u;
}
function vn(l, s) {
  const n = l?.log?.length ? l.log[l.log.length - 1].at : void 0;
  return Math.max(s || 0, n || 0, l?.startedAt || 0) || void 0;
}
const kn = 10 * 6e4, gn = {
  key: 0,
  class: "mm-pcols__empty"
}, yn = {
  class: "mm-pcol c1",
  "data-test": "mm-pcol-projects"
}, fn = { class: "mm-pcol__head" }, $n = { class: "mm-pcol__n" }, Nn = ["aria-label"], Vn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], En = { class: "mm-item__main" }, bn = ["title"], hn = ["title"], _n = { class: "mm-item__foot" }, Bn = ["title"], wn = { class: "mm-bar" }, Sn = {
  class: "mm-pcol c2",
  "data-test": "mm-pcol-meetings"
}, Dn = { class: "mm-pcol__head" }, Cn = { class: "mm-pcol__n" }, Tn = {
  key: 0,
  class: "mm-pcol__ctx",
  "data-test": "mm-pcol-project-ctx"
}, In = ["title"], Mn = ["aria-label"], An = {
  key: 0,
  class: "mm-pcol__none",
  "data-test": "mm-pcol-meetings-empty"
}, zn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], jn = { class: "mm-item__main" }, Ln = ["title"], Fn = ["title"], On = { class: "mm-item__foot" }, Pn = ["title"], Un = { class: "mm-bar" }, Rn = {
  class: "mm-pcol prog",
  "data-test": "mm-pcol-progress"
}, qn = { class: "mm-pcol__head" }, Hn = ["title"], Kn = { class: "mm-prog__head" }, Wn = ["aria-label"], Gn = ["aria-current"], xn = { class: "mm-steps__dot" }, Yn = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Jn = { class: "mm-steps__label" }, Qn = { class: "mm-facts" }, Xn = {
  key: 0,
  class: "mm-bar wide"
}, Zn = {
  key: 1,
  class: "mm-prog__note",
  "data-test": "mm-prog-note"
}, ea = { class: "mm-facts" }, ta = {
  key: 0,
  class: "mm-bar wide"
}, la = {
  key: 3,
  class: "mm-ptasks",
  "data-test": "mm-prog-tasks"
}, na = {
  key: 0,
  class: "mm-pcol__none inline"
}, aa = { key: 1 }, oa = ["data-test"], sa = ["aria-expanded", "data-test", "onClick"], ra = {
  class: "mm-ptask__ico",
  "aria-hidden": "true"
}, ia = { class: "mm-item__main" }, ca = ["title"], da = ["title"], ma = { class: "mm-item__foot" }, ua = ["title"], pa = { class: "mm-bar" }, va = ["data-test"], ka = ["aria-label", "data-test"], ga = ["aria-current"], ya = { class: "mm-steps__dot" }, fa = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, $a = { class: "mm-steps__label" }, Na = { class: "mm-facts" }, Va = {
  key: 0,
  class: "mm-bar wide"
}, Ea = { class: "mm-ptask__act" }, ba = ["data-test", "onClick"], ha = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectColumns",
  props: {
    tree: {}
  },
  setup(l) {
    const s = l, n = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, i = (c) => c.replace(/["\\]/g, "\\$&"), u = (c, U) => U ? Math.max(0, Math.min(100, Math.round(c / U * 100))) : 0, a = (c) => Math.max(0, Math.min(100, Math.round(Number(c) || 0))), d = (c, U, I) => U ? { pct: u(c, U), text: `${c}/${U}`, title: t.t("任务完成 {a}/{b}", { a: c, b: U }), bad: I > 0 } : void 0, o = e.computed(() => s.tree.map((c) => ({
      key: `p:${c.id}`,
      id: c.id,
      kind: "project",
      title: c.name,
      note: c.note,
      icon: "ri-folder-3-line",
      tone: c.overdue ? "bad" : c.status === "closing" ? "warn" : "brand",
      tags: [
        { text: mt[c.status] || c.status, tone: c.status === "active" ? "brand" : "warn" },
        ...c.isOwner ? [{ text: t.t("我负责"), tone: "" }] : []
      ],
      progress: d(c.done, c.total, c.overdue),
      late: c.overdue > 0
    })));
    function m(c) {
      return c.overdue ? "bad" : _t[c.status] || "";
    }
    function r(c) {
      return [
        { text: Tt[c.status] || c.status, tone: _t[c.status] || "" },
        ...c.isHost ? [{ text: t.t("我主持"), tone: "" }] : []
      ];
    }
    const N = e.ref(""), f = e.ref(""), y = /* @__PURE__ */ new Map(), _ = e.computed(() => s.tree.find((c) => c.id === N.value)), B = e.computed(() => {
      const c = _.value;
      if (!c) return [];
      const U = c.meetings.map((I) => ({
        key: `m:${I.id}`,
        id: I.id,
        kind: "meeting",
        title: I.title,
        note: `${Vt(I.time)} · ${I.note}`,
        icon: "ri-vidicon-line",
        tone: m(I),
        tags: r(I),
        progress: d(I.done, I.total, I.overdue),
        late: I.overdue > 0
      }));
      if (c.otherTasks.length) {
        const I = c.otherTasks.filter((ne) => ne.overdue).length;
        U.push({
          key: `o:${c.id}`,
          id: c.id,
          kind: "other",
          title: t.t("其他任务"),
          note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: c.otherTasks.length }),
          icon: "ri-stack-line",
          tone: I ? "bad" : "muted",
          tags: [],
          progress: d(c.otherTasks.filter((ne) => ne.status === "done").length, c.otherTasks.length, I),
          late: I > 0
        });
      }
      return U;
    }), k = e.computed(() => f.value.startsWith("m:") ? _.value?.meetings.find((c) => `m:${c.id}` === f.value) : void 0), p = e.computed(() => !!_.value && f.value === `o:${_.value.id}`), v = e.computed(() => k.value?.tasks ?? (p.value ? _.value.otherTasks : [])), H = e.computed(() => {
      const c = k.value;
      return c ? c.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : c.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务") : "";
    }), L = e.computed(() => k.value?.title ?? (p.value ? t.t("其他任务") : _.value?.name ?? ""));
    function S() {
      const c = B.value.map((I) => I.key);
      if (c.includes(f.value)) return;
      const U = y.get(N.value);
      f.value = U && c.includes(U) ? U : c[0] ?? "";
    }
    e.watch(() => s.tree, (c) => {
      c.some((U) => U.id === N.value) || (N.value = c[0]?.id ?? ""), S();
    }, { immediate: !0 });
    const T = e.ref(null), A = e.ref(null), R = e.ref(null);
    function h(c) {
      c !== N.value && (N.value = c, f.value = "", S(), e.nextTick(() => {
        A.value?.scrollTo?.({ top: 0 }), R.value?.scrollTo?.({ top: 0 });
      }));
    }
    function $(c) {
      c !== f.value && (f.value = c, y.set(N.value, c), e.nextTick(() => R.value?.scrollTo?.({ top: 0 })));
    }
    const V = e.ref(/* @__PURE__ */ new Set());
    function E(c) {
      const U = new Set(V.value);
      U.has(c) ? U.delete(c) : U.add(c), V.value = U;
    }
    function M(c) {
      return c.status === "done" ? "ok" : c.overdue ? "bad" : c.objectionStage || c.status === "to_accept" ? "warn" : c.status === "in_progress" ? "brand" : "muted";
    }
    function K(c) {
      return c.status === "done" ? "ri-checkbox-circle-fill" : c.overdue ? "ri-error-warning-fill" : c.objectionStage ? "ri-question-answer-line" : "ri-checkbox-blank-circle-line";
    }
    function J(c) {
      const U = [];
      return c.objectionStage ? U.push({ text: t.t("异议中"), tone: "warn" }) : U.push({ text: st[c.status] || c.status, tone: c.status === "done" ? "ok" : c.status === "to_accept" ? "warn" : c.status === "in_progress" ? "brand" : "" }), c.overdue && U.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, c.overdueDays) }), tone: "bad" }), c.mine ? U.push({ text: t.t("我的"), tone: "brand" }) : c.byMe && U.push({ text: t.t("我派发"), tone: "" }), U;
    }
    const W = [
      { label: t.t("录音处理"), statuses: ["pending_upload", "processing", "failed"] },
      { label: t.t("发言确认"), statuses: ["pending_assign", "pending_confirm"] },
      { label: t.t("纪要定稿"), statuses: ["pending_review", "finalized", "ended"] },
      { label: t.t("执行方案"), statuses: ["pending_owner", "plan_confirm"] },
      { label: t.t("任务派发"), statuses: ["dispatched"] }
    ], C = [
      { label: t.t("待接收"), status: "to_accept" },
      { label: t.t("未开始"), status: "not_started" },
      { label: t.t("进行中"), status: "in_progress" },
      { label: t.t("已完成"), status: "done" }
    ];
    function b(c) {
      const U = c.status, I = W.findIndex((ne) => ne.statuses.includes(U));
      return W.map((ne, Q) => ({
        label: ne.label,
        state: U === "dispatched" ? "done" : U === "ended" ? Q <= I ? "done" : "skip" : Q < I ? "done" : Q === I ? U === "failed" ? "bad" : "cur" : "todo"
      }));
    }
    function Y(c) {
      const U = C.findIndex((I) => I.status === c.status);
      return C.map((I, ne) => ({
        label: I.label,
        state: c.status === "done" || ne < U ? "done" : ne === U ? c.overdue || c.objectionStage ? "bad" : "cur" : "todo"
      }));
    }
    function oe(c) {
      return [
        { label: t.t("时间"), value: Vt(c.time) },
        { label: t.t("主持人"), value: c.isHost ? t.t("{p0}（我）", { p0: c.hostName }) : c.hostName },
        ...c.total ? [
          { label: t.t("任务完成"), value: `${c.done}/${c.total}`, pct: u(c.done, c.total), tone: c.overdue ? "bad" : void 0 },
          { label: t.t("逾期任务"), value: c.overdue ? t.t("{n} 项", { n: c.overdue }) : t.t("没有"), tone: c.overdue ? "bad" : "ok" }
        ] : []
      ];
    }
    function de(c) {
      return [
        { label: t.t("项目负责人"), value: c.isOwner ? t.t("{p0}（我）", { p0: c.ownerName }) : c.ownerName },
        { label: t.t("状态"), value: mt[c.status] || c.status },
        { label: t.t("任务完成"), value: c.total ? `${c.done}/${c.total}` : t.t("还没有派发任务"), pct: c.total ? u(c.done, c.total) : void 0, tone: c.overdue ? "bad" : void 0 },
        { label: t.t("逾期任务"), value: c.overdue ? t.t("{n} 项", { n: c.overdue }) : t.t("没有"), tone: c.overdue ? "bad" : "ok" }
      ];
    }
    function ie(c) {
      const U = c.due ? Zl(c.due).md : "—";
      return [
        { label: t.t("接收人"), value: c.mine ? t.t("{p0}（我）", { p0: c.assigneeName }) : c.assigneeName },
        ...c.deptName ? [{ label: t.t("部门"), value: c.deptName }] : [],
        { label: t.t("任务负责人"), value: c.byMe ? t.t("{p0}（我）", { p0: c.ownerNames }) : c.ownerNames },
        { label: t.t("截止"), value: c.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: U, n: Math.max(1, c.overdueDays) }) : U, tone: c.overdue ? "bad" : void 0 },
        c.status === "done" ? { label: t.t("完成时间"), value: c.doneAt ? Vt(c.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${a(c.percent)}%`, pct: a(c.percent), tone: c.overdue ? "bad" : void 0 },
        ...c.status !== "done" && c.status !== "to_accept" ? [{ label: t.t("最近更新"), value: fl(c.lastProgressAt) }] : []
      ];
    }
    function ee(c, U) {
      e.nextTick(() => {
        const I = c?.querySelector(`[data-key="${i(U)}"]`);
        I?.focus(), I?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function F(c, U) {
      const I = U === 0 ? o.value : B.value, ne = U === 0 ? `p:${N.value}` : f.value, Q = I.findIndex((x) => x.key === ne), j = (x) => {
        x && (U === 0 ? h(x.id) : $(x.key), ee(U === 0 ? T.value : A.value, x.key));
      };
      let D = !0;
      if (c.key === "ArrowDown") j(I[Math.min(I.length - 1, Q + 1)]);
      else if (c.key === "ArrowUp") j(I[Math.max(0, Q - 1)]);
      else if (c.key === "Home") j(I[0]);
      else if (c.key === "End") j(I[I.length - 1]);
      else if (c.key === "ArrowRight")
        U === 0 && f.value ? ee(A.value, f.value) : U === 1 && e.nextTick(() => R.value?.querySelector("button")?.focus());
      else if (c.key === "ArrowLeft")
        U === 1 && ee(T.value, `p:${N.value}`);
      else if (c.key === "Enter") {
        const x = I[Q];
        x?.kind === "project" ? Ce({ kind: "project", id: x.id }) : x?.kind === "meeting" && Ce({ kind: "meeting", id: x.id });
      } else D = !1;
      D && c.preventDefault();
    }
    function z(c) {
      c.key !== "ArrowLeft" || !f.value || (c.preventDefault(), ee(A.value, f.value));
    }
    return (c, U) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("section", yn, [
              e.createElementVNode("header", fn, [
                U[5] || (U[5] = e.createElementVNode(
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
                  e.toDisplayString(c.$t("项目")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  $n,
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
                "aria-label": c.$t("项目"),
                onKeydown: U[0] || (U[0] = (I) => F(I, 0))
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(o.value, (I) => (e.openBlock(), e.createElementBlock("div", {
                    key: I.key,
                    class: e.normalizeClass(["mm-item", { on: I.id === N.value, late: I.late }]),
                    role: "option",
                    "aria-selected": I.id === N.value,
                    tabindex: I.id === N.value ? 0 : -1,
                    "data-key": I.key,
                    "data-test": `mm-pcol-p-${I.id}`,
                    title: c.$t("双击打开项目"),
                    onClick: (ne) => h(I.id),
                    onDblclick: (ne) => e.unref(Ce)({ kind: "project", id: I.id })
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-item__ico", I.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(I.icon)
                          },
                          null,
                          2
                          /* CLASS */
                        )
                      ],
                      2
                      /* CLASS */
                    ),
                    e.createElementVNode("span", En, [
                      e.createElementVNode("strong", {
                        title: I.title
                      }, e.toDisplayString(I.title), 9, bn),
                      e.createElementVNode("small", {
                        title: I.note
                      }, e.toDisplayString(I.note), 9, hn),
                      e.createElementVNode("span", _n, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(I.tags, (ne) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: ne.text,
                              class: e.normalizeClass(["mm-tag", ne.tone])
                            },
                            e.toDisplayString(ne.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        I.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: I.progress.title
                        }, [
                          e.createElementVNode("span", wn, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: I.progress.bad }),
                                style: e.normalizeStyle({ width: `${I.progress.pct}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(I.progress.text),
                            1
                            /* TEXT */
                          )
                        ], 8, Bn)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    U[6] || (U[6] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-right-s-line mm-item__go",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 42, Vn))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 40, Nn)
            ]),
            e.createCommentVNode(" ② 会议（选中项目的） "),
            e.createElementVNode("section", Sn, [
              e.createElementVNode("header", Dn, [
                U[8] || (U[8] = e.createElementVNode(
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
                  e.toDisplayString(c.$t("会议")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Cn,
                  e.toDisplayString(_.value?.meetings.length ?? 0),
                  1
                  /* TEXT */
                ),
                U[9] || (U[9] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                _.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "ss-link mm-pcol__link",
                  "data-test": "mm-pcol-open-project",
                  onClick: U[1] || (U[1] = (I) => e.unref(Ce)({ kind: "project", id: _.value.id }))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(c.$t("打开项目")),
                    1
                    /* TEXT */
                  ),
                  U[7] || (U[7] = e.createElementVNode(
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
              _.value ? (e.openBlock(), e.createElementBlock("p", Tn, [
                U[10] || (U[10] = e.createElementVNode(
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
                  title: _.value.name
                }, e.toDisplayString(_.value.name), 9, In),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(c.$t("负责人 {p0}", { p0: _.value.isOwner ? c.$t("{p0}（我）", { p0: _.value.ownerName }) : _.value.ownerName })),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", {
                ref_key: "col2",
                ref: A,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": c.$t("会议"),
                onKeydown: U[2] || (U[2] = (I) => F(I, 1))
              }, [
                B.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  An,
                  e.toDisplayString(c.$t("这个项目还没有和你有关的会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(B.value, (I) => (e.openBlock(), e.createElementBlock("div", {
                    key: I.key,
                    class: e.normalizeClass(["mm-item", [I.kind, { on: I.key === f.value, late: I.late }]]),
                    role: "option",
                    "aria-selected": I.key === f.value,
                    tabindex: I.key === f.value ? 0 : -1,
                    "data-key": I.key,
                    "data-test": I.kind === "other" ? `mm-pcol-o-${N.value}` : `mm-pcol-m-${I.id}`,
                    title: I.kind === "meeting" ? c.$t("双击打开会议") : void 0,
                    onClick: (ne) => $(I.key),
                    onDblclick: (ne) => I.kind === "meeting" && e.unref(Ce)({ kind: "meeting", id: I.id })
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-item__ico", I.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(I.icon)
                          },
                          null,
                          2
                          /* CLASS */
                        )
                      ],
                      2
                      /* CLASS */
                    ),
                    e.createElementVNode("span", jn, [
                      e.createElementVNode("strong", {
                        title: I.title
                      }, e.toDisplayString(I.title), 9, Ln),
                      e.createElementVNode("small", {
                        title: I.note
                      }, e.toDisplayString(I.note), 9, Fn),
                      e.createElementVNode("span", On, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(I.tags, (ne) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: ne.text,
                              class: e.normalizeClass(["mm-tag", ne.tone])
                            },
                            e.toDisplayString(ne.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        I.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: I.progress.title
                        }, [
                          e.createElementVNode("span", Un, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: I.progress.bad }),
                                style: e.normalizeStyle({ width: `${I.progress.pct}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(I.progress.text),
                            1
                            /* TEXT */
                          )
                        ], 8, Pn)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    U[11] || (U[11] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-right-s-line mm-item__go",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 42, zn))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 40, Mn)
            ]),
            e.createCommentVNode(" ③ 进展（选中会议的；项目还没有会议时是项目概况） "),
            e.createElementVNode("section", Rn, [
              e.createElementVNode("header", qn, [
                U[12] || (U[12] = e.createElementVNode(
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
                  e.toDisplayString(c.$t("进展")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", {
                  class: "mm-pcol__sub",
                  title: L.value
                }, e.toDisplayString(L.value), 9, Hn)
              ]),
              e.createElementVNode(
                "div",
                {
                  ref_key: "col3",
                  ref: R,
                  class: "mm-pcol__body prog",
                  onKeydown: z
                },
                [
                  k.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("div", Kn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(r(k.value), (I) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: I.text,
                              class: e.normalizeClass(["mm-tag", I.tone])
                            },
                            e.toDisplayString(I.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        U[14] || (U[14] = e.createElementVNode(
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
                          onClick: U[3] || (U[3] = (I) => e.unref(Ce)({ kind: "meeting", id: k.value.id }))
                        }, [
                          e.createTextVNode(
                            e.toDisplayString(c.$t("打开会议")),
                            1
                            /* TEXT */
                          ),
                          U[13] || (U[13] = e.createElementVNode(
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
                        "aria-label": c.$t("进度阶段"),
                        "data-test": "mm-prog-steps"
                      }, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(b(k.value), (I, ne) => (e.openBlock(), e.createElementBlock("li", {
                            key: I.label,
                            class: e.normalizeClass(I.state),
                            "aria-current": I.state === "cur" ? "step" : void 0
                          }, [
                            e.createElementVNode("span", xn, [
                              I.state === "done" ? (e.openBlock(), e.createElementBlock("i", Yn)) : (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 1 },
                                [
                                  e.createTextVNode(
                                    e.toDisplayString(ne + 1),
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
                              Jn,
                              e.toDisplayString(I.label),
                              1
                              /* TEXT */
                            )
                          ], 10, Gn))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ], 8, Wn),
                      e.createElementVNode(
                        "p",
                        {
                          class: e.normalizeClass(["mm-prog__note", m(k.value)]),
                          "data-test": "mm-prog-note"
                        },
                        [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(n[m(k.value)] || "ri-information-line"),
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
                      e.createElementVNode("dl", Qn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(oe(k.value), (I) => (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            {
                              key: I.label
                            },
                            [
                              e.createElementVNode(
                                "dt",
                                null,
                                e.toDisplayString(I.label),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "dd",
                                {
                                  class: e.normalizeClass(I.tone)
                                },
                                [
                                  I.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Xn, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: I.tone === "bad" }),
                                        style: e.normalizeStyle({ width: `${I.pct}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ])) : e.createCommentVNode("v-if", !0),
                                  e.createTextVNode(
                                    e.toDisplayString(I.value),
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
                  )) : p.value && _.value ? (e.openBlock(), e.createElementBlock("p", Zn, [
                    U[15] || (U[15] = e.createElementVNode(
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
                      e.toDisplayString(c.$t("这些任务由你接收或由你派发，但所属会议你不在参会人里，所以只列任务本身")),
                      1
                      /* TEXT */
                    )
                  ])) : _.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode(
                        "p",
                        {
                          class: e.normalizeClass(["mm-prog__note", _.value.overdue ? "bad" : ""]),
                          "data-test": "mm-prog-note"
                        },
                        [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(_.value.overdue ? n.bad : "ri-information-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(_.value.note),
                            1
                            /* TEXT */
                          )
                        ],
                        2
                        /* CLASS */
                      ),
                      e.createElementVNode("dl", ea, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(de(_.value), (I) => (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            {
                              key: I.label
                            },
                            [
                              e.createElementVNode(
                                "dt",
                                null,
                                e.toDisplayString(I.label),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "dd",
                                {
                                  class: e.normalizeClass(I.tone)
                                },
                                [
                                  I.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", ta, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: I.tone === "bad" }),
                                        style: e.normalizeStyle({ width: `${I.pct}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ])) : e.createCommentVNode("v-if", !0),
                                  e.createTextVNode(
                                    e.toDisplayString(I.value),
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
                  k.value || p.value ? (e.openBlock(), e.createElementBlock("section", la, [
                    e.createElementVNode("h5", null, [
                      e.createTextVNode(
                        e.toDisplayString(k.value ? c.$t("派发的任务") : c.$t("任务")),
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
                    v.value.length ? (e.openBlock(), e.createElementBlock("ul", aa, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(v.value, (I) => (e.openBlock(), e.createElementBlock("li", {
                          key: I.id,
                          class: e.normalizeClass(["mm-ptask", [M(I), { open: V.value.has(I.id) }]]),
                          "data-test": `mm-prog-t-${I.id}`
                        }, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-ptask__row",
                            "aria-expanded": V.value.has(I.id),
                            "data-test": `mm-prog-ttoggle-${I.id}`,
                            onClick: (ne) => E(I.id)
                          }, [
                            e.createElementVNode("span", ra, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(K(I))
                                },
                                null,
                                2
                                /* CLASS */
                              )
                            ]),
                            e.createElementVNode("span", ia, [
                              e.createElementVNode("strong", {
                                title: I.title
                              }, e.toDisplayString(I.title), 9, ca),
                              e.createElementVNode("small", {
                                title: I.note
                              }, e.toDisplayString(I.note), 9, da),
                              e.createElementVNode("span", ma, [
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(J(I), (ne) => (e.openBlock(), e.createElementBlock(
                                    "span",
                                    {
                                      key: ne.text,
                                      class: e.normalizeClass(["mm-tag", ne.tone])
                                    },
                                    e.toDisplayString(ne.text),
                                    3
                                    /* TEXT, CLASS */
                                  ))),
                                  128
                                  /* KEYED_FRAGMENT */
                                )),
                                I.status !== "done" ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 0,
                                  class: "mm-item__prog",
                                  title: c.$t("进度 {n}%", { n: a(I.percent) })
                                }, [
                                  e.createElementVNode("span", pa, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: I.overdue }),
                                        style: e.normalizeStyle({ width: `${a(I.percent)}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ]),
                                  e.createElementVNode(
                                    "small",
                                    null,
                                    e.toDisplayString(a(I.percent)) + "%",
                                    1
                                    /* TEXT */
                                  )
                                ], 8, ua)) : e.createCommentVNode("v-if", !0)
                              ])
                            ]),
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(["mm-ptask__caret", V.value.has(I.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"]),
                                "aria-hidden": "true"
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, sa),
                          V.value.has(I.id) ? (e.openBlock(), e.createElementBlock("div", {
                            key: 0,
                            class: "mm-ptask__det",
                            "data-test": `mm-prog-tdet-${I.id}`
                          }, [
                            e.createElementVNode("ol", {
                              class: "mm-steps sm",
                              "aria-label": c.$t("进度阶段"),
                              "data-test": `mm-prog-tsteps-${I.id}`
                            }, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(Y(I), (ne, Q) => (e.openBlock(), e.createElementBlock("li", {
                                  key: ne.label,
                                  class: e.normalizeClass(ne.state),
                                  "aria-current": ne.state === "cur" ? "step" : void 0
                                }, [
                                  e.createElementVNode("span", ya, [
                                    ne.state === "done" ? (e.openBlock(), e.createElementBlock("i", fa)) : (e.openBlock(), e.createElementBlock(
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
                                    $a,
                                    e.toDisplayString(ne.label),
                                    1
                                    /* TEXT */
                                  )
                                ], 10, ga))),
                                128
                                /* KEYED_FRAGMENT */
                              ))
                            ], 8, ka),
                            e.createElementVNode("dl", Na, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(ie(I), (ne) => (e.openBlock(), e.createElementBlock(
                                  e.Fragment,
                                  {
                                    key: ne.label
                                  },
                                  [
                                    e.createElementVNode(
                                      "dt",
                                      null,
                                      e.toDisplayString(ne.label),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "dd",
                                      {
                                        class: e.normalizeClass(ne.tone)
                                      },
                                      [
                                        ne.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Va, [
                                          e.createElementVNode(
                                            "i",
                                            {
                                              class: e.normalizeClass({ bad: ne.tone === "bad" }),
                                              style: e.normalizeStyle({ width: `${ne.pct}%` })
                                            },
                                            null,
                                            6
                                            /* CLASS, STYLE */
                                          )
                                        ])) : e.createCommentVNode("v-if", !0),
                                        e.createTextVNode(
                                          e.toDisplayString(ne.value),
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
                            e.createElementVNode("div", Ea, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "mm-btn sm soft",
                                "data-test": `mm-prog-topen-${I.id}`,
                                onClick: (ne) => e.unref(Ce)({ kind: "task", id: I.id })
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(c.$t("打开任务")),
                                  1
                                  /* TEXT */
                                ),
                                U[16] || (U[16] = e.createElementVNode(
                                  "i",
                                  {
                                    class: "ri-arrow-right-up-line",
                                    "aria-hidden": "true"
                                  },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ], 8, ba)
                            ])
                          ], 8, va)) : e.createCommentVNode("v-if", !0)
                        ], 10, oa))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])) : (e.openBlock(), e.createElementBlock(
                      "p",
                      na,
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
        )) : (e.openBlock(), e.createElementBlock("p", gn, [
          U[4] || (U[4] = e.createElementVNode(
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
            e.toDisplayString(c.$t("还没有参与的项目")),
            1
            /* TEXT */
          )
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), pe = (l, s) => {
  const n = l.__vccOpts || l;
  for (const [i, u] of s)
    n[i] = u;
  return n;
}, _a = /* @__PURE__ */ pe(ha, [["__scopeId", "data-v-685f0188"]]), Ba = ["data-test"], wa = { class: "mm-select" }, Sa = ["value", "data-test"], Da = { value: "" }, Ca = ["value"], Ta = { class: "mm-select" }, Ia = ["value", "disabled", "data-test"], Ma = { value: "" }, Aa = ["value"], za = ["data-test"], ja = /* @__PURE__ */ e.defineComponent({
  __name: "ScopeSelect",
  props: {
    items: {},
    modelValue: {},
    testId: {}
  },
  emits: ["update:modelValue"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = e.computed(() => Zt(n.items, n.modelValue.projectId));
    function a(o) {
      const m = !!n.modelValue.meetingId && Zt(n.items, o).meetings.some((r) => r.id === n.modelValue.meetingId);
      i("update:modelValue", { projectId: o, meetingId: m ? n.modelValue.meetingId : "" });
    }
    function d(o) {
      i("update:modelValue", { ...n.modelValue, meetingId: o });
    }
    return e.watch(u, (o) => {
      const { projectId: m, meetingId: r } = n.modelValue, N = !!m && !o.projects.some((y) => y.id === m), f = !!r && !o.meetings.some((y) => y.id === r);
      (N || f) && i("update:modelValue", { projectId: N ? "" : m, meetingId: N || f ? "" : r });
    }), (o, m) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-scope",
      "data-test": l.testId
    }, [
      e.createElementVNode("label", wa, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(o.$t("项目：")),
          1
          /* TEXT */
        ),
        e.createElementVNode("select", {
          value: l.modelValue.projectId,
          "data-test": `${l.testId}-project`,
          onChange: m[0] || (m[0] = (r) => a(r.target.value))
        }, [
          e.createElementVNode(
            "option",
            Da,
            e.toDisplayString(o.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(u.value.projects, (r) => (e.openBlock(), e.createElementBlock("option", {
              key: r.id,
              value: r.id
            }, e.toDisplayString(o.$t("{p0}（{p1}）", { p0: r.label, p1: r.count })), 9, Ca))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, Sa),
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
      e.createElementVNode("label", Ta, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(o.$t("会议：")),
          1
          /* TEXT */
        ),
        e.createElementVNode("select", {
          value: l.modelValue.meetingId,
          disabled: !u.value.meetings.length,
          "data-test": `${l.testId}-meeting`,
          onChange: m[1] || (m[1] = (r) => d(r.target.value))
        }, [
          e.createElementVNode(
            "option",
            Ma,
            e.toDisplayString(o.$t("全部")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(u.value.meetings, (r) => (e.openBlock(), e.createElementBlock("option", {
              key: r.id,
              value: r.id
            }, e.toDisplayString(o.$t("{p0}（{p1}）", { p0: r.label, p1: r.count })), 9, Aa))),
            128
            /* KEYED_FRAGMENT */
          ))
        ], 40, Ia),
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
        onClick: m[2] || (m[2] = (r) => i("update:modelValue", { projectId: "", meetingId: "" }))
      }, e.toDisplayString(o.$t("清除")), 9, za)) : e.createCommentVNode("v-if", !0)
    ], 8, Ba));
  }
}), al = /* @__PURE__ */ pe(ja, [["__scopeId", "data-v-0ef27d05"]]), La = {
  class: "mm-home",
  "data-test": "mm-home"
}, Fa = {
  key: 0,
  class: "ss-note danger"
}, Oa = {
  key: 1,
  class: "ss-note"
}, Pa = {
  class: "mm-card",
  "data-test": "mm-home-todos"
}, Ua = { class: "mm-card__head" }, Ra = {
  class: "mm-card__n",
  "data-test": "mm-todo-count"
}, qa = { class: "mm-card__sub" }, Ha = {
  key: 0,
  class: "mm-empty",
  "data-test": "mm-todo-empty"
}, Ka = {
  key: 1,
  class: "mm-cats"
}, Wa = ["data-test"], Ga = { class: "mm-cat__head" }, xa = { class: "mm-cat__n" }, Ya = ["data-test", "onClick"], Ja = { class: "mm-todo__main" }, Qa = { class: "mm-todo__top" }, Xa = ["data-test"], Za = ["title"], eo = ["title"], to = { class: "mm-todo__side" }, lo = ["onClick"], no = ["data-test", "onClick"], ao = {
  class: "mm-card",
  "data-test": "mm-home-followups"
}, oo = { class: "mm-card__head" }, so = {
  class: "mm-card__n",
  "data-test": "mm-follow-count"
}, ro = { class: "mm-card__sub" }, io = {
  key: 0,
  class: "ss-note danger",
  "data-test": "mm-follow-error"
}, co = {
  key: 1,
  class: "ss-note",
  "data-test": "mm-follow-done"
}, mo = {
  key: 2,
  class: "mm-empty",
  "data-test": "mm-follow-empty"
}, uo = {
  key: 3,
  class: "mm-cats"
}, po = ["data-test"], vo = { class: "mm-cat__head" }, ko = { class: "mm-cat__n" }, go = ["data-test", "onClick"], yo = { class: "mm-todo__main" }, fo = ["title"], $o = ["title"], No = ["data-test"], Vo = { class: "mm-todo__side" }, Eo = ["disabled", "title", "data-test", "onClick"], bo = ["data-test", "onClick"], ho = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, _o = { class: "mm-card__head" }, Bo = { class: "mm-card__n" }, wo = { class: "mm-card__sub" }, So = ["aria-label"], ct = 3, Do = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = n, u = e.ref(null), a = e.ref(""), d = e.reactive({}), o = e.ref({ projectId: "", meetingId: "" }), m = e.ref({ projectId: "", meetingId: "" }), r = e.computed(() => u.value?.todos ?? []), N = e.computed(() => u.value?.followups ?? []), f = e.computed(() => u.value?.projectTree ?? []), y = e.computed(() => el(r.value, o.value)), _ = e.computed(() => el(N.value, m.value)), B = e.computed(() => nn(y.value)), k = e.computed(() => on(_.value));
    function p(K, J) {
      return d[K] ? J : J.slice(0, ct);
    }
    function v(K) {
      d[K] = !d[K];
    }
    async function H() {
      try {
        u.value = await ae("home.get"), a.value = "";
      } catch (K) {
        a.value = se.errorMessage(K);
      }
    }
    const L = e.ref(Date.now());
    let S = null;
    const T = e.reactive({}), A = e.ref(""), R = e.ref("");
    let h = null;
    const $ = (K) => K.targets.map((J) => J.name).join(t.t("、"));
    function V(K) {
      return !!K.nextNudgeAt && K.nextNudgeAt > L.value;
    }
    function E(K) {
      return V(K) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((K.nextNudgeAt - L.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: $(K) });
    }
    async function M(K) {
      if (!(V(K) || T[K.id])) {
        T[K.id] = !0, A.value = "";
        try {
          await ae("followup.nudge", { id: K.id }), R.value = t.t("已催办 {p0}：{p1}", { p0: $(K), p1: K.title }), h && clearTimeout(h), h = setTimeout(() => {
            R.value = "";
          }, 5e3), L.value = Date.now(), await H();
        } catch (J) {
          R.value = "", A.value = se.errorMessage(J);
        } finally {
          T[K.id] = !1;
        }
      }
    }
    return e.watch(() => sn(u.value), (K) => {
      K && i("role", K);
    }, { immediate: !0 }), e.onMounted(() => {
      H(), S = setInterval(() => {
        L.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      S && clearInterval(S), h && clearTimeout(h);
    }), s({ refresh: H }), (K, J) => (e.openBlock(), e.createElementBlock("div", La, [
      a.value ? (e.openBlock(), e.createElementBlock("p", Fa, [
        J[3] || (J[3] = e.createElementVNode(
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
            onClick: H
          },
          e.toDisplayString(K.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !u.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Oa, [
        J[4] || (J[4] = e.createElementVNode(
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
      u.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 1. 待处理：轮到我做的事，按类型拆开；可按具体项目 / 会议筛选 "),
          e.createElementVNode("section", Pa, [
            e.createElementVNode("header", Ua, [
              J[5] || (J[5] = e.createElementVNode(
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
                e.toDisplayString(K.$t("待处理")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Ra,
                e.toDisplayString(y.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                qa,
                e.toDisplayString(K.$t("轮到我做的事")),
                1
                /* TEXT */
              ),
              J[6] || (J[6] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(al, {
                modelValue: o.value,
                "onUpdate:modelValue": J[0] || (J[0] = (W) => o.value = W),
                items: r.value,
                "test-id": "mm-todo-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            B.value.length ? (e.openBlock(), e.createElementBlock("div", Ka, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(B.value, (W) => (e.openBlock(), e.createElementBlock("section", {
                  key: W.key,
                  class: e.normalizeClass(["mm-cat", { urgent: W.urgent }]),
                  "data-test": `mm-todo-cat-${W.key}`
                }, [
                  e.createElementVNode("header", Ga, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(W.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      xa,
                      e.toDisplayString(W.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p(`t:${W.key}`, W.items), (C) => (e.openBlock(), e.createElementBlock("article", {
                      key: C.id,
                      class: e.normalizeClass(["mm-todo", { urgent: C.urgency === "urgent" }]),
                      "data-test": `mm-todo-${C.id}`,
                      onClick: (b) => e.unref(Ce)(C.link)
                    }, [
                      e.createElementVNode("div", Ja, [
                        e.createElementVNode("span", Qa, [
                          e.createElementVNode("span", {
                            class: "mm-todo__type",
                            "data-test": `mm-todo-module-${C.id}`
                          }, e.toDisplayString(e.unref(ll)[C.group] || e.unref(ll).task), 9, Xa),
                          e.createElementVNode("strong", {
                            title: C.title
                          }, e.toDisplayString(C.title), 9, Za)
                        ]),
                        C.subtitle ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          title: C.subtitle
                        }, e.toDisplayString(C.subtitle), 9, eo)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", to, [
                        C.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", C.urgency])
                          },
                          e.toDisplayString(C.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", C.urgency === "urgent" ? "primary" : "soft"]),
                          onClick: e.withModifiers((b) => e.unref(Ce)(C.link), ["stop"])
                        }, e.toDisplayString(e.unref(Hl)[C.type]), 11, lo)
                      ])
                    ], 10, Ya))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  W.items.length > ct ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${W.key}`,
                    onClick: (C) => v(`t:${W.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(d[`t:${W.key}`] ? K.$t("收起") : K.$t("展开其余 {n} 项", { n: W.items.length - ct })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(d[`t:${W.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, no)) : e.createCommentVNode("v-if", !0)
                ], 10, Wa))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", Ha, [
              J[7] || (J[7] = e.createElementVNode(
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
                e.toDisplayString(r.value.length ? K.$t("这个项目 / 会议下没有待处理的事") : K.$t("暂无待办")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 2. 待跟进：我派发出去、等别人处理的事（主持人 → 发言人 / 任务负责人；任务负责人 → 部门负责人），可以催办 "),
          e.createElementVNode("section", ao, [
            e.createElementVNode("header", oo, [
              J[8] || (J[8] = e.createElementVNode(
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
                e.toDisplayString(K.$t("待跟进")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                so,
                e.toDisplayString(_.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                ro,
                e.toDisplayString(K.$t("我派发出去、等别人处理的事")),
                1
                /* TEXT */
              ),
              J[9] || (J[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(al, {
                modelValue: m.value,
                "onUpdate:modelValue": J[1] || (J[1] = (W) => m.value = W),
                items: N.value,
                "test-id": "mm-follow-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            A.value ? (e.openBlock(), e.createElementBlock("p", io, [
              J[10] || (J[10] = e.createElementVNode(
                "i",
                { class: "ri-error-warning-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(A.value),
                1
                /* TEXT */
              )
            ])) : R.value ? (e.openBlock(), e.createElementBlock("p", co, [
              J[11] || (J[11] = e.createElementVNode(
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
            k.value.length ? (e.openBlock(), e.createElementBlock("div", uo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(k.value, (W) => (e.openBlock(), e.createElementBlock("section", {
                  key: W.key,
                  class: e.normalizeClass(["mm-cat", { urgent: W.urgent }]),
                  "data-test": `mm-follow-cat-${W.key}`
                }, [
                  e.createElementVNode("header", vo, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(W.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      ko,
                      e.toDisplayString(W.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p(`f:${W.key}`, W.items), (C) => (e.openBlock(), e.createElementBlock("article", {
                      key: C.id,
                      class: e.normalizeClass(["mm-todo", { urgent: C.urgency === "urgent" }]),
                      "data-test": `mm-follow-${C.id}`,
                      onClick: (b) => e.unref(Ce)(C.link)
                    }, [
                      e.createElementVNode("div", yo, [
                        e.createElementVNode("strong", {
                          title: C.title
                        }, e.toDisplayString(C.title), 9, fo),
                        e.createElementVNode("small", {
                          title: C.subtitle
                        }, e.toDisplayString(C.subtitle), 9, $o),
                        C.nudge ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          class: "mm-nudged",
                          "data-test": `mm-follow-nudged-${C.id}`
                        }, [
                          J[13] || (J[13] = e.createElementVNode(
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
                            e.toDisplayString(K.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: C.nudge.count, p0: e.unref(fl)(C.nudge.at), p1: C.nudge.byName })),
                            1
                            /* TEXT */
                          )
                        ], 8, No)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Vo, [
                        C.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", C.urgency])
                          },
                          e.toDisplayString(C.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", V(C) ? "" : C.urgency === "urgent" ? "primary" : "soft"]),
                          disabled: V(C) || !!T[C.id],
                          title: E(C),
                          "data-test": `mm-follow-nudge-${C.id}`,
                          onClick: e.withModifiers((b) => M(C), ["stop"])
                        }, e.toDisplayString(V(C) ? K.$t("已催办") : K.$t("催办")), 11, Eo)
                      ])
                    ], 10, go))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  W.items.length > ct ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-follow-cat-more-${W.key}`,
                    onClick: (C) => v(`f:${W.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(d[`f:${W.key}`] ? K.$t("收起") : K.$t("展开其余 {n} 项", { n: W.items.length - ct })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(d[`f:${W.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
                      },
                      null,
                      2
                      /* CLASS */
                    )
                  ], 8, bo)) : e.createCommentVNode("v-if", !0)
                ], 10, po))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", mo, [
              J[12] || (J[12] = e.createElementVNode(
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
                e.toDisplayString(N.value.length ? K.$t("这个项目 / 会议下没有要跟进的事") : K.$t("没有要跟进的事：你派发出去的都已处理，或还不到该催的时候")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 3. 我的项目：项目 / 会议 / 进展 三栏联动 "),
          e.createElementVNode("section", ho, [
            e.createElementVNode("header", _o, [
              J[19] || (J[19] = e.createElementVNode(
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
                e.toDisplayString(K.$t("我的项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Bo,
                e.toDisplayString(f.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                wo,
                e.toDisplayString(K.$t("选项目看它的会议，选会议看进展：走到哪一步、在等谁、任务完成得怎样")),
                1
                /* TEXT */
              ),
              J[20] || (J[20] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ul", {
                class: "mm-legend",
                "aria-label": K.$t("颜色说明"),
                "data-test": "mm-tree-legend"
              }, [
                e.createElementVNode("li", null, [
                  J[14] || (J[14] = e.createElementVNode(
                    "i",
                    { class: "ok" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(K.$t("已完成")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  J[15] || (J[15] = e.createElementVNode(
                    "i",
                    { class: "brand" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(K.$t("进行中")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  J[16] || (J[16] = e.createElementVNode(
                    "i",
                    { class: "warn" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(K.$t("等人处理")),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  J[17] || (J[17] = e.createElementVNode(
                    "i",
                    { class: "bad" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(K.$t("逾期 / 失败")),
                    1
                    /* TEXT */
                  )
                ])
              ], 8, So),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                onClick: J[2] || (J[2] = (W) => e.unref(dt)("projects"))
              }, [
                e.createTextVNode(
                  e.toDisplayString(K.$t("全部项目")),
                  1
                  /* TEXT */
                ),
                J[18] || (J[18] = e.createElementVNode(
                  "i",
                  { class: "ri-arrow-right-s-line" },
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createVNode(_a, { tree: f.value }, null, 8, ["tree"])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Co = /* @__PURE__ */ pe(Do, [["__scopeId", "data-v-df21f1ec"]]);
function ol(l) {
  for (let s = l.parentElement; s; s = s.parentElement) {
    const n = getComputedStyle(s).overflowY;
    if (n === "auto" || n === "scroll") return s;
  }
  return null;
}
function Vl(l, s = {}) {
  const n = s.minHeight ?? 480, i = s.bottomGap ?? 20, u = e.ref(0), a = e.ref(0);
  function d() {
    const N = l.value;
    if (!N) return;
    const f = ol(N), y = N.getBoundingClientRect(), _ = f ? y.top - f.getBoundingClientRect().top + f.scrollTop : y.top + window.scrollY, B = f ? f.clientHeight : window.innerHeight, k = f && parseFloat(getComputedStyle(f).paddingBottom) || 0, p = window.devicePixelRatio || 1, v = y.top * p, H = (Math.ceil(v - 1e-3) - v) / p;
    a.value = H > 0.01 ? Math.round(H * 1e3) / 1e3 : 0, u.value = Math.max(n, Math.floor(B - _ - a.value - k - i));
  }
  let o = null;
  function m() {
    o?.disconnect(), o = null;
    const N = l.value;
    if (!N || (d(), typeof ResizeObserver > "u")) return;
    const f = ol(N);
    o = new ResizeObserver(() => d()), f && o.observe(f), N.parentElement && o.observe(N.parentElement);
  }
  e.onMounted(() => {
    m(), window.addEventListener("resize", d);
  }), e.watch(l, () => {
    e.nextTick(m);
  }), e.onBeforeUnmount(() => {
    o?.disconnect(), o = null, window.removeEventListener("resize", d);
  });
  const r = e.computed(() => u.value ? { "--mm-pane-h": `${u.value}px`, paddingTop: a.value ? `${a.value}px` : void 0 } : void 0);
  return { paneH: u, paneNudge: a, paneStyle: r, fit: d };
}
const Me = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!Me) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
Me.default;
function He(l, s = {}) {
  return Me.useDialog().confirm({
    message: l,
    ...s.title ? { title: s.title } : {},
    ...s.okText ? { confirmLabel: s.okText } : {},
    ...s.cancelText ? { cancelLabel: s.cancelText } : {},
    ...s.danger ? { danger: !0 } : {}
  });
}
function qt(l, s, n) {
  if (!s || s === n || l.status !== "pending_confirm" && l.status !== "pending_review") return null;
  const i = l.confirmations.find((u) => u.personId === s);
  return i ? i.status === "confirmed" ? "confirmed" : null : l.status === "pending_review" ? "new" : null;
}
async function Ht(l, s, n, i) {
  const u = s === "new" ? t.t("其他发言人都已确认，{name} 不在确认名单里。这次把发言改到他名下，要请他确认吗？", { name: l }) : n === "text" ? t.t("{name} 已经确认过自己的发言。这次改了他的发言内容，要请他重新确认吗？", { name: l }) : t.t("{name} 已经确认过自己的发言。这次把发言改到他名下，要请他重新确认吗？", { name: l }), a = await Me.useDialog().choice({
    title: t.t("要不要重新确认"),
    message: u,
    options: [
      {
        value: "again",
        label: s === "new" ? t.t("请 {name} 确认", { name: l }) : t.t("请 {name} 重新确认", { name: l }),
        description: i ? t.t("他会收到通知；会议退回「待确认」，他确认后再回到终审") : t.t("他回到「未确认」并收到通知"),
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
  return a === null ? null : a === "again";
}
async function To() {
  return Me.useDialog().choice({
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
const Io = {
  class: "mm-up",
  "data-test": "mm-upload-panel"
}, Mo = {
  key: 0,
  class: "mm-up__zone"
}, Ao = ["disabled"], zo = { class: "mm-up__formats" }, jo = { class: "ss-muted" }, Lo = {
  key: 1,
  class: "ss-note"
}, Fo = {
  key: 0,
  class: "mm-up__proc",
  "data-test": "mm-process-queued"
}, Oo = { class: "mm-up__line" }, Po = ["disabled"], Uo = { class: "ss-muted" }, Ro = {
  key: 1,
  class: "mm-up__proc"
}, qo = { class: "mm-up__stages" }, Ho = { class: "mm-up__bar" }, Ko = { class: "mm-up__line" }, Wo = {
  key: 0,
  class: "ss-muted"
}, Go = {
  key: 1,
  class: "ss-muted"
}, xo = ["disabled"], Yo = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, Jo = {
  key: 1,
  class: "ss-muted"
}, Qo = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, Xo = { key: 0 }, Zo = { key: 1 }, es = { class: "ss-actions" }, ts = ["disabled"], ls = ["disabled"], ns = {
  key: 2,
  class: "ss-muted"
}, as = {
  key: 3,
  class: "ss-note danger"
}, os = /* @__PURE__ */ e.defineComponent({
  __name: "UploadPanel",
  props: {
    detail: {},
    live: {},
    now: {},
    waitFrom: {}
  },
  emits: ["changed", "log", "wait"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = $e.useNotificationStore(), a = e.ref(!1), d = e.ref(""), o = e.computed(() => n.detail.meeting), m = e.computed(() => n.detail.names[o.value.hostId]?.name || ""), r = e.computed(() => {
      const A = o.value.process;
      return n.live ? { stage: n.live.stage, progress: n.live.progress, text: n.live.text } : { stage: A?.stage || "extract", progress: A?.progress || 0, text: A?.log?.length ? A.log[A.log.length - 1].text : "" };
    }), N = e.computed(() => Math.max(0, Math.min(100, Math.round(r.value.progress || 0)))), f = e.computed(() => {
      const A = o.value.files || [];
      if (A.length && A.every((h) => h.kind === "transcript")) return ["parse", "organize"];
      const R = A.some((h) => h.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return R.includes(r.value.stage) ? R : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), y = e.computed(() => Math.max(0, f.value.indexOf(r.value.stage))), _ = e.computed(() => o.value.process?.startedAt || 0), B = e.computed(() => Math.max(vn(o.value.process, n.live?.at) || 0, n.waitFrom || 0)), k = e.computed(() => !!B.value && n.now - B.value > kn), p = e.computed(() => Math.floor((n.now - B.value) / 6e4)), v = e.computed(() => !!o.value.process?.queued), H = e.computed(() => !!n.detail.my.isHost && !!n.detail.can?.cancel);
    async function L() {
      if (!a.value && await He(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        a.value = !0, d.value = "";
        try {
          await ae("meeting.process.cancel", { id: o.value.id }), u.success(t.t("已取消处理")), i("changed");
        } catch (A) {
          d.value = se.errorMessage(A);
        } finally {
          a.value = !1;
        }
      }
    }
    async function S() {
      if (!a.value) {
        a.value = !0, d.value = "";
        try {
          await ae("meeting.pickFiles", { id: o.value.id }) && u.success(t.t("文件已上传，开始处理")), i("changed");
        } catch (A) {
          d.value = se.errorMessage(A);
        } finally {
          a.value = !1;
        }
      }
    }
    async function T() {
      if (!a.value) {
        a.value = !0, d.value = "";
        try {
          await ae("meeting.retry", { id: o.value.id }), i("changed");
        } catch (A) {
          d.value = se.errorMessage(A);
        } finally {
          a.value = !1;
        }
      }
    }
    return (A, R) => (e.openBlock(), e.createElementBlock("section", Io, [
      e.createCommentVNode(" 待上传 "),
      o.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", Mo, [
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
              disabled: a.value,
              "data-test": "mm-pick-files",
              onClick: S
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-folder-open-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(a.value ? A.$t("正在拷入文件…") : A.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, Ao),
            e.createElementVNode("ul", zo, [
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
              jo,
              e.toDisplayString(A.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", Lo, [
            R[4] || (R[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(A.$t("等待主持人 {name} 上传会议文件", { name: m.value })),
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
          v.value ? (e.openBlock(), e.createElementBlock("div", Fo, [
            e.createElementVNode("p", Oo, [
              e.createElementVNode("b", null, [
                R[5] || (R[5] = e.createElementVNode(
                  "i",
                  { class: "ri-time-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(A.$t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, l.detail.queue?.ahead || 0) })),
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
              H.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: a.value,
                "data-test": "mm-process-cancel",
                onClick: L
              }, [
                R[6] || (R[6] = e.createElementVNode(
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
              ], 8, Po)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              Uo,
              e.toDisplayString(A.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", Ro, [
            e.createElementVNode("ol", qo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(f.value, (h, $) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: h,
                    class: e.normalizeClass({ done: $ < y.value, cur: $ === y.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass($ < y.value ? "ri-checkbox-circle-fill" : $ === y.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(ot)[h]),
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
            e.createElementVNode("div", Ho, [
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
            e.createElementVNode("p", Ko, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(e.unref(ot)[r.value.stage]) + " · " + e.toDisplayString(N.value) + "%",
                1
                /* TEXT */
              ),
              r.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                Wo,
                e.toDisplayString(r.value.text),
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
              _.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Go,
                e.toDisplayString(A.$t("已用时 {t}", { t: e.unref(Ql)(l.now - _.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              H.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: a.value,
                "data-test": "mm-process-cancel",
                onClick: L
              }, [
                R[8] || (R[8] = e.createElementVNode(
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
              ], 8, xo)) : e.createCommentVNode("v-if", !0)
            ]),
            k.value ? (e.openBlock(), e.createElementBlock("p", Yo, [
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
                e.toDisplayString(A.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: p.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: R[0] || (R[0] = (h) => i("wait"))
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
                  onClick: R[1] || (R[1] = (h) => i("log"))
                },
                e.toDisplayString(A.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              Jo,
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
          e.createElementVNode("p", Qo, [
            R[11] || (R[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            o.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              Xo,
              e.toDisplayString(A.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              Zo,
              e.toDisplayString(A.$t("处理失败（{stage}）：{error}", { stage: e.unref(ot)[o.value.process?.stage || "extract"], error: e.unref(be)(o.value.process?.error, A.$t("未知原因")) })),
              1
              /* TEXT */
            ))
          ]),
          e.createElementVNode("div", es, [
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: a.value,
              "data-test": "mm-retry",
              onClick: T
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-restart-line")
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
            ], 8, ts)) : e.createCommentVNode("v-if", !0),
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: a.value,
              onClick: S
            }, [
              R[12] || (R[12] = e.createElementVNode(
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
            ], 8, ls)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: R[2] || (R[2] = (h) => i("log"))
            }, [
              R[13] || (R[13] = e.createElementVNode(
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
            l.detail.my.isHost ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "span",
              ns,
              e.toDisplayString(A.$t("等待主持人 {name} 重试", { name: m.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      d.value ? (e.openBlock(), e.createElementBlock("p", as, [
        R[14] || (R[14] = e.createElementVNode(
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
}), ss = /* @__PURE__ */ pe(os, [["__scopeId", "data-v-c3cdec41"]]), rs = ["data-test"], is = ["aria-label", "data-test", "onClick"], cs = ["data-test"], ds = { class: "mm-pss__name" }, ms = { key: 0 }, us = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], ps = ["aria-label", "data-test"], vs = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, ks = ["aria-multiselectable", "data-test"], gs = { class: "mm-pss-pop__group" }, ys = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], fs = { class: "mm-pss-pop__name" }, $s = { key: 0 }, Ns = { key: 1 }, Vs = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, Es = {
  key: 0,
  class: "mm-pss-pop__empty"
}, bs = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, u = e.ref(null), a = e.ref(null), d = e.ref(null), o = e.ref(!1), m = e.ref(""), r = e.ref(0), N = e.ref(null), f = e.ref(!1), y = e.ref({}), _ = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, B = `${_}-list`, k = e.computed(() => n.placeholder || t.t("搜索姓名、拼音或部门")), p = e.computed(() => n.people ?? N.value ?? { depts: [], people: [] }), v = (D) => p.value.depts.find((x) => x.id === D)?.name || "";
    let H = null;
    const L = e.ref(!1);
    function S() {
      H || L.value || Promise.resolve().then(() => zw).then((D) => {
        H = D.pinyin, L.value = !0;
      }).catch(() => {
      });
    }
    const T = /* @__PURE__ */ new Map();
    function A(D) {
      if (L.value, !H || !/[㐀-鿿]/.test(D)) return "";
      const x = T.get(D);
      if (x !== void 0) return x;
      let re = "";
      try {
        const me = H(D, { toneType: "none", type: "array" }).map((ye) => String(ye).toLowerCase());
        re = `${me.join("")} ${me.map((ye) => ye[0] || "").join("")}`;
      } catch {
        re = "";
      }
      return T.set(D, re), re;
    }
    function R(D, x, re, me, ye = "") {
      const he = v(re) || ye, Ve = fe(x), Se = n.hint?.(D) || "";
      return L.value, {
        value: D,
        label: x,
        sub: [he, me].filter(Boolean).join(" · "),
        hint: Se,
        initial: Ve.text,
        color: Ve.color,
        deptId: re,
        search: `${x} ${he} ${me || ""} ${A(x)}`.toLowerCase()
      };
    }
    const h = e.computed(() => {
      const D = n.only ? new Set(n.only) : null, x = new Set(n.exclude ?? []);
      return p.value.people.filter((re) => !re.left && (!D || D.has(re.id)) && !x.has(re.id)).map((re) => R(re.id, re.name, re.deptId, re.title));
    }), $ = e.computed(() => (n.extras ?? []).map((D) => {
      const x = fe(D.label);
      return { value: D.value, label: D.label, sub: D.sub || "", hint: "", initial: x.text, color: x.color, deptId: "", search: `${D.label} ${D.sub || ""} ${A(D.label)}`.toLowerCase() };
    })), V = e.computed(() => {
      const D = new Set(n.exclude ?? []);
      return (n.pinned ?? []).filter((x) => !D.has(x)).map((x) => {
        const re = p.value.people.find((ye) => ye.id === x);
        if (re) return R(re.id, re.name, re.deptId, re.title);
        const me = n.names?.[x];
        return R(x, me?.name || x, "", void 0, me?.deptName || "");
      });
    });
    function E(D, x) {
      return x ? x.split(/\s+/).filter(Boolean).every((re) => D.search.includes(re)) : !0;
    }
    const M = e.computed(() => {
      const D = m.value.trim().toLowerCase(), x = [], re = $.value.filter((ge) => E(ge, D));
      re.length && x.push({ key: "__extras", label: n.extrasLabel || t.t("本场发言人"), options: re });
      const me = V.value.filter((ge) => E(ge, D));
      me.length && x.push({ key: "__pinned", label: n.pinnedLabel || t.t("本场参会人"), options: me });
      const ye = new Set(n.pinned ?? []), he = h.value.filter((ge) => !ye.has(ge.value) && E(ge, D)), Ve = /* @__PURE__ */ new Set();
      for (const ge of p.value.depts) {
        Ve.add(ge.id);
        const Te = he.filter((Ie) => Ie.deptId === ge.id);
        Te.length && x.push({ key: ge.id, label: ge.name, options: Te });
      }
      const Se = he.filter((ge) => !Ve.has(ge.deptId));
      return Se.length && x.push({ key: "__other", label: t.t("其他"), options: Se }), x;
    }), K = e.computed(() => M.value.flatMap((D) => D.options)), J = e.computed(() => n.multiple ? n.values.filter(Boolean) : n.modelValue ? [n.modelValue] : []), W = (D) => J.value.includes(D), C = e.computed(() => n.multiple ? null : Y(n.modelValue)), b = e.computed(() => J.value.map(Y).filter((D) => !!D));
    function Y(D) {
      return D ? $.value.find((x) => x.value === D) ?? V.value.find((x) => x.value === D) ?? h.value.find((x) => x.value === D) ?? (() => {
        const x = p.value.people.find((me) => me.id === D), re = n.names?.[D];
        return x || re ? R(D, x?.name || re.name, x?.deptId || "", x?.title, re?.deptName || "") : null;
      })() : null;
    }
    const oe = (D) => `${_}-${D.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function de() {
      const D = u.value;
      if (!D) return;
      const x = D.getBoundingClientRect(), re = window.innerHeight || 800, me = re - x.bottom - 12, ye = x.top - 12, he = me < 220 && ye > me, Ve = Math.max(160, Math.min(340, he ? ye : me));
      y.value = {
        position: "fixed",
        left: `${Math.round(x.left)}px`,
        width: `${Math.round(Math.max(x.width, 260))}px`,
        maxHeight: `${Math.round(Ve)}px`,
        ...he ? { bottom: `${Math.round(re - x.top + 4)}px` } : { top: `${Math.round(x.bottom + 4)}px` }
      };
    }
    function ie() {
      o.value && de();
    }
    function ee() {
      if (n.disabled || o.value) return;
      S(), !n.people && !N.value && !f.value && (f.value = !0, Je().then((x) => {
        N.value = x;
      }).catch(() => {
      }).finally(() => {
        f.value = !1;
      })), m.value = "", o.value = !0;
      const D = K.value.findIndex((x) => W(x.value));
      r.value = D >= 0 ? D : 0, de(), window.addEventListener("scroll", ie, !0), window.addEventListener("resize", ie), e.nextTick(Q);
    }
    function F() {
      o.value && (o.value = !1, m.value = "", window.removeEventListener("scroll", ie, !0), window.removeEventListener("resize", ie));
    }
    function z(D) {
      if (!n.disabled) {
        if (D.target !== a.value && D.preventDefault(), o.value && D.target !== a.value) {
          F();
          return;
        }
        a.value?.focus(), ee();
      }
    }
    function c() {
      F();
    }
    function U(D) {
      if (!D) return;
      const x = J.value;
      x.includes(D) ? i("update:values", x.filter((re) => re !== D)) : (!n.max || x.length < n.max) && i("update:values", [...x, D]), m.value = "";
    }
    function I() {
      if (n.multiple) {
        i("update:values", []);
        return;
      }
      ne("");
    }
    function ne(D) {
      if (n.multiple) {
        U(D);
        return;
      }
      D !== n.modelValue && (i("update:modelValue", D), i("change", D)), F(), a.value?.blur();
    }
    function Q() {
      const D = K.value[r.value];
      if (!D || !d.value) return;
      d.value.querySelector(`#${CSS.escape(oe(D))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function j(D) {
      if (n.multiple && D.key === "Backspace" && !m.value && J.value.length) {
        U(J.value[J.value.length - 1]);
        return;
      }
      if (!o.value && (D.key === "ArrowDown" || D.key === "Enter")) {
        D.preventDefault(), ee();
        return;
      }
      if (!o.value) return;
      const x = K.value.length;
      if (D.key === "ArrowDown")
        D.preventDefault(), x && (r.value = (r.value + 1) % x), e.nextTick(Q);
      else if (D.key === "ArrowUp")
        D.preventDefault(), x && (r.value = (r.value - 1 + x) % x), e.nextTick(Q);
      else if (D.key === "Enter") {
        D.preventDefault();
        const re = K.value[r.value];
        re && ne(re.value);
      } else D.key === "Escape" ? (D.preventDefault(), D.stopPropagation(), F()) : D.key === "Tab" && F();
    }
    return e.watch(() => K.value.length, (D) => {
      r.value >= D && (r.value = Math.max(0, D - 1));
    }), e.watch(() => n.disabled, (D) => {
      D && F();
    }), e.onMounted(() => {
      !n.people && J.value.length && (f.value = !0, Je().then((D) => {
        N.value = D;
      }).catch(() => {
      }).finally(() => {
        f.value = !1;
      }));
    }), e.onBeforeUnmount(F), (D, x) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: u,
        class: e.normalizeClass(["mm-pss", { open: o.value, disabled: l.disabled, multi: l.multiple }]),
        onMousedown: z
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
          e.renderList(b.value, (re) => (e.openBlock(), e.createElementBlock("span", {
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
              "aria-label": D.$t("移除 {name}", { name: re.label }),
              "data-test": l.dataTest ? `${l.dataTest}-chip-x-${re.value}` : void 0,
              onMousedown: x[0] || (x[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (me) => U(re.value)
            }, [...x[5] || (x[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 40, is))
          ], 8, rs))),
          128
          /* KEYED_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0),
        !l.multiple && !o.value && C.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": l.dataTest ? `${l.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: C.value.color })
            },
            e.toDisplayString(C.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            ds,
            e.toDisplayString(C.value.label),
            1
            /* TEXT */
          ),
          C.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            ms,
            e.toDisplayString(C.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, cs)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: a,
          "onUpdate:modelValue": x[1] || (x[1] = (re) => m.value = re),
          class: e.normalizeClass(["mm-pss__input", { ghost: !l.multiple && !o.value && !!C.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": l.ariaLabel || k.value,
          "aria-expanded": o.value,
          "aria-autocomplete": "list",
          "aria-controls": B,
          "aria-activedescendant": o.value && K.value[r.value] ? oe(K.value[r.value]) : void 0,
          placeholder: l.multiple ? J.value.length ? "" : k.value : !o.value && C.value ? "" : k.value,
          disabled: l.disabled,
          "data-test": l.dataTest,
          onFocus: ee,
          onInput: x[2] || (x[2] = (re) => r.value = 0),
          onKeydown: j,
          onBlur: c
        }, null, 42, us), [
          [e.vModelText, m.value]
        ]),
        l.clearable && J.value.length && !l.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": D.$t("清除"),
          "data-test": l.dataTest ? `${l.dataTest}-clear` : void 0,
          onMousedown: x[3] || (x[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: I
        }, [...x[6] || (x[6] = [
          e.createElementVNode(
            "i",
            { class: "ri-close-circle-fill" },
            null,
            -1
            /* CACHED */
          )
        ])], 40, ps)) : (e.openBlock(), e.createElementBlock("i", vs)),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            id: B,
            ref_key: "popEl",
            ref: d,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": l.multiple || void 0,
            style: e.normalizeStyle(y.value),
            "data-test": l.dataTest ? `${l.dataTest}-list` : void 0,
            onMousedown: x[4] || (x[4] = e.withModifiers(() => {
            }, ["prevent"]))
          }, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(M.value, (re) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: re.key
                },
                [
                  e.createElementVNode(
                    "div",
                    gs,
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
                      "aria-selected": W(me.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: K.value[r.value]?.value === me.value, sel: W(me.value) }]),
                      "data-test": l.dataTest ? `${l.dataTest}-opt-${me.value}` : void 0,
                      onMouseenter: (ye) => r.value = K.value.indexOf(me),
                      onClick: (ye) => ne(me.value)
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
                        fs,
                        e.toDisplayString(me.label),
                        1
                        /* TEXT */
                      ),
                      me.sub ? (e.openBlock(), e.createElementBlock(
                        "small",
                        $s,
                        e.toDisplayString(me.sub),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      me.hint ? (e.openBlock(), e.createElementBlock(
                        "em",
                        Ns,
                        e.toDisplayString(me.hint),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      W(me.value) ? (e.openBlock(), e.createElementBlock("i", Vs)) : e.createCommentVNode("v-if", !0)
                    ], 42, ys))),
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
              "div",
              Es,
              e.toDisplayString(f.value ? D.$t("正在加载人员…") : m.value.trim() ? D.$t("没有找到「{q}」", { q: m.value.trim() }) : D.$t("没有可选的人员")),
              1
              /* TEXT */
            ))
          ], 44, ks)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      34
      /* CLASS, NEED_HYDRATION */
    ));
  }
}), vt = /* @__PURE__ */ pe(bs, [["__scopeId", "data-v-93b193b5"]]), hs = { class: "mm-sa__head" }, _s = { key: 0 }, Bs = { class: "ss-muted" }, ws = ["aria-expanded"], Ss = {
  key: 0,
  class: "ss-note"
}, Ds = ["data-test"], Cs = { class: "mm-sa__who" }, Ts = { class: "mm-sa__label" }, Is = ["data-test"], Ms = { class: "mm-sa__sample" }, As = ["data-test"], zs = ["src"], js = { class: "mm-sa__ops" }, Ls = ["disabled", "data-test", "onClick"], Fs = ["disabled", "title", "data-test", "onClick"], Os = ["data-test"], Ps = ["data-test"], Us = {
  key: 2,
  class: "ss-chip ok"
}, Rs = {
  key: 3,
  class: "ss-chip warn"
}, qs = ["data-test", "onClick"], Hs = ["aria-label"], Ks = ["aria-checked", "data-test", "onClick"], Ws = ["disabled", "data-test", "onClick"], Gs = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], xs = ["disabled", "data-test", "onClick"], Ys = { class: "ss-muted mm-sa__hint" }, Js = ["disabled", "data-test", "onClick"], Qs = {
  key: 3,
  class: "ss-chip warn"
}, Xs = {
  key: 0,
  class: "ss-note ok",
  "data-test": "mm-speaker-export-result"
}, Zs = {
  key: 0,
  class: "ss-muted"
}, er = {
  key: 1,
  class: "ss-note danger"
}, tr = { class: "ss-muted" }, lr = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignPanel",
  props: {
    detail: {},
    inDialog: { type: Boolean }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = e.ref(null), a = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], d = e.reactive({}), o = e.reactive({}), m = e.reactive({}), r = e.reactive({}), N = e.reactive({}), f = e.reactive({}), y = e.ref(""), _ = e.ref(""), B = e.ref(null), k = $e.useNotificationStore(), p = e.ref(""), v = e.ref("");
    let H = !1;
    const L = e.computed(() => n.detail.meeting), S = e.computed(() => L.value.status !== "pending_assign"), T = e.ref(!S.value || !!n.inDialog), A = e.computed(() => n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(L.value.status)), R = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        R.value = await Je();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      H = !0, Y();
    }), e.watch(() => L.value.id, () => {
      Y();
      for (const F of [d, o, m, f, r, N]) Object.keys(F).forEach((z) => {
        delete F[z];
      });
      p.value = "", v.value = "";
    });
    function h(F) {
      return L.value.segments.filter((z) => z.speakerLabel === F).map((z) => z.id).join(",");
    }
    e.watch(() => L.value.speakers.map((F) => `${F.label}:${h(F.label)}`).join("|"), () => {
      for (const F of Object.keys(d)) o[F] !== h(F) && (delete d[F], delete o[F]);
    });
    const $ = e.computed(() => L.value.files.some((F) => (F.kind === "audio" || F.kind === "video") && !!F.path)), V = e.computed(() => n.detail.names[L.value.hostId]?.name || ""), E = (F) => n.detail.names[F]?.name || F;
    function M(F) {
      return !!F.personId || F.kind === "external" || F.kind === "ignored";
    }
    function K(F) {
      return r[F] || "person";
    }
    const J = e.computed(() => {
      const F = L.value.speakers.map((z) => {
        const c = L.value.segments.filter((ne) => ne.speakerLabel === z.label).sort((ne, Q) => ne.start - Q.start), U = c.filter((ne) => ne.text.trim()).slice(0, 2).map((ne) => ne.text.length > 60 ? `${ne.text.slice(0, 60)}…` : ne.text), I = c.reduce((ne, Q) => ne + Math.max(0, Q.end - Q.start), 0);
        return { ...z, count: c.length, seconds: I, samples: U };
      });
      return [...F.filter((z) => !M(z)), ...F.filter((z) => M(z))];
    }), W = e.computed(() => J.value.filter((F) => !M(F)));
    function C(F, z) {
      return L.value.speakers.find((c) => c.personId === F && c.label !== z)?.label || "";
    }
    function b(F) {
      p.value = F.label, m[F.label] = F.personId || "", r[F.label] = F.kind === "external" ? "external" : F.kind === "ignored" ? "ignored" : "person", N[F.label] = F.externalName || "";
    }
    e.watch(() => L.value.speakers.map((F) => F.label).join("|"), () => {
      for (const F of L.value.speakers) N[F.label] === void 0 && !/^S\d+$/.test(F.label) && (N[F.label] = F.externalName || F.label);
    }, { immediate: !0 });
    function Y(F) {
      u.value?.querySelectorAll("audio").forEach((z) => {
        z !== F && z.pause();
      });
    }
    async function oe(F) {
      if (f[F]) return;
      Y();
      const z = L.value.id;
      if (d[F] && o[F] !== h(F) && (delete d[F], delete o[F]), d[F]) {
        const c = d[F];
        d[F] = "", setTimeout(() => {
          !H && L.value.id === z && (d[F] = c);
        }, 0);
        return;
      }
      f[F] = !0, v.value = "";
      try {
        const c = await ae("meeting.speaker.clip", { id: z, label: F });
        if (H || L.value.id !== z) return;
        if (!c?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        Y(), d[F] = c.dataUrl, o[F] = h(F);
      } catch (c) {
        !H && L.value.id === z && (v.value = se.errorMessage(c));
      } finally {
        delete f[F];
      }
    }
    async function de(F) {
      if (!$.value || _.value) return;
      const z = L.value.segments.filter((c) => c.speakerLabel === F).sort((c, U) => c.start - U.start).map((c) => c.id);
      if (z.length) {
        _.value = F, v.value = "";
        try {
          const c = await ae("meeting.exportClips", { id: L.value.id, segmentIds: z, withText: !1 });
          if (!c) return;
          B.value = c, k.success(t.t("已导出：{name}", { name: c.name }));
        } catch (c) {
          v.value = se.errorMessage(c);
        } finally {
          _.value = "";
        }
      }
    }
    async function ie(F, z) {
      const c = (N[F] || "").trim();
      if (!(z === "external" && !c)) {
        y.value = F, v.value = "";
        try {
          await ae("meeting.speaker.mark", { id: L.value.id, label: F, kind: z, ...z === "external" ? { name: c } : {} }), p.value = "", i("changed");
        } catch (U) {
          v.value = se.errorMessage(U);
        } finally {
          y.value = "";
        }
      }
    }
    async function ee(F) {
      const z = m[F];
      if (!z) return;
      let c;
      const U = qt(L.value, z, ke.value?.me?.person?.id);
      if (U) {
        const I = n.detail.names[z]?.name || R.value.people.find((Q) => Q.id === z)?.name || z, ne = await Ht(I, U, "speaker", L.value.status === "pending_review");
        if (ne === null) return;
        c = ne;
      }
      y.value = F, v.value = "";
      try {
        await ae("meeting.speaker.assign", { id: L.value.id, label: F, personId: z, ...c === void 0 ? {} : { reconfirm: c } }), p.value = "", i("changed");
      } catch (I) {
        v.value = se.errorMessage(I);
      } finally {
        y.value = "";
      }
    }
    return (F, z) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: u,
        class: e.normalizeClass(["mm-sa", { quiet: S.value, flat: l.inDialog }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", hs, [
          l.inDialog ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "h4",
            _s,
            e.toDisplayString(S.value ? F.$t("更正发言人") : F.$t("指认发言人")),
            1
            /* TEXT */
          )),
          e.createElementVNode(
            "span",
            Bs,
            e.toDisplayString(S.value ? F.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : W.value.length ? F.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: W.value.length }) : F.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          z[3] || (z[3] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          S.value && !l.inDialog ? (e.openBlock(), e.createElementBlock("button", {
            key: 1,
            type: "button",
            class: "ss-link",
            "aria-expanded": T.value,
            "data-test": "mm-speaker-toggle",
            onClick: z[0] || (z[0] = (c) => T.value = !T.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(T.value ? F.$t("收起") : F.$t("展开")),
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
          ], 8, ws)) : e.createCommentVNode("v-if", !0)
        ]),
        !l.detail.my.isHost && !S.value ? (e.openBlock(), e.createElementBlock("p", Ss, [
          z[4] || (z[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(F.$t("等待主持人 {name} 指认发言人", { name: V.value })),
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
              e.renderList(J.value, (c) => (e.openBlock(), e.createElementBlock("article", {
                key: c.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !M(c), ignored: c.kind === "ignored" }]),
                "data-test": `mm-speaker-${c.label}`
              }, [
                e.createElementVNode("div", Cs, [
                  e.createElementVNode(
                    "span",
                    Ts,
                    e.toDisplayString(c.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(F.$t("{n} 段 · 约 {t}", { n: c.count, t: e.unref(je)(c.seconds) })),
                    1
                    /* TEXT */
                  ),
                  c.uncertain ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sa__unsure-chip",
                    "data-test": `mm-speaker-uncertain-${c.label}`
                  }, e.toDisplayString(F.$t("零散短句")), 9, Is)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Ms, [
                  c.uncertain && !M(c) ? (e.openBlock(), e.createElementBlock("p", {
                    key: 0,
                    class: "ss-note warn mm-sa__unsure",
                    "data-test": `mm-speaker-uncertain-hint-${c.label}`
                  }, [
                    z[5] || (z[5] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(F.$t("这些是声音太短、和本场谁都不像的零散短句，系统分不清是谁，可能来自不同的人。请逐段试听，在下面的纪要里逐段改发言人；都是杂音就整组标「无效」。")),
                      1
                      /* TEXT */
                    )
                  ], 8, As)) : e.createCommentVNode("v-if", !0),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.samples, (U, I) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: I },
                      e.toDisplayString(U),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  d[c.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 1,
                    src: d[c.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: z[1] || (z[1] = (U) => Y(U.target))
                  }, null, 40, zs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", js, [
                  e.createCommentVNode(" 文字记录导入的会议没有录音，不给「试听」（B-105） "),
                  $.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!f[c.label],
                    "data-test": `mm-speaker-clip-${c.label}`,
                    onClick: (U) => oe(c.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(f[c.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(F.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ls)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !$.value || !!_.value || !c.count,
                    title: $.value ? F.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: c.count }) : F.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${c.label}`,
                    onClick: (U) => de(c.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(_.value === c.label ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(F.$t("导出")),
                      1
                      /* TEXT */
                    )
                  ], 8, Fs),
                  M(c) && p.value !== c.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      c.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${c.label}`
                      }, e.toDisplayString(F.$t("外部人员 · {name}", { name: c.externalName || c.label })), 9, Os)) : c.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${c.label}`
                      }, e.toDisplayString(F.$t("无效 / 杂音")), 9, Ps)) : (e.openBlock(), e.createElementBlock("span", Us, [
                        e.createTextVNode(
                          e.toDisplayString(E(c.personId)),
                          1
                          /* TEXT */
                        ),
                        c.matchedBy === "voiceprint" && c.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(F.$t("声纹 {p}", { p: c.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : c.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(F.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])),
                      c.personId && l.detail.names[c.personId]?.left ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Rs,
                        e.toDisplayString(F.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      l.detail.my.isHost && A.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${c.label}`,
                        onClick: (U) => b(c)
                      }, e.toDisplayString(F.$t("更正")), 9, qs)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : l.detail.my.isHost && A.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode("div", {
                        class: "mm-sa__modes",
                        role: "radiogroup",
                        "aria-label": F.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(a, (U) => e.createElementVNode("button", {
                            key: U.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": K(c.label) === U.key,
                            class: e.normalizeClass({ on: K(c.label) === U.key }),
                            "data-test": `mm-speaker-mode-${U.key}-${c.label}`,
                            onClick: (I) => r[c.label] = U.key
                          }, e.toDisplayString(U.title), 11, Ks)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, Hs),
                      K(c.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(vt, {
                            "model-value": m[c.label] || "",
                            "onUpdate:modelValue": (U) => m[c.label] = U,
                            class: "mm-sa__select",
                            people: R.value,
                            pinned: L.value.attendeeIds,
                            "pinned-label": F.$t("本场参会人"),
                            names: l.detail.names,
                            hint: (U) => C(U, c.label) ? F.$t("（已指认给 {l}）", { l: C(U, c.label) }) : "",
                            "aria-label": F.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${c.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !m[c.label] || y.value === c.label,
                            "data-test": `mm-speaker-save-${c.label}`,
                            onClick: (U) => ee(c.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y.value === c.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(F.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, Ws)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : K(c.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (U) => N[c.label] = U,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: F.$t("称呼，例如「客户 王总」"),
                            "aria-label": F.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${c.label}`,
                            onKeydown: e.withKeys((U) => ie(c.label, "external"), ["enter"])
                          }, null, 40, Gs), [
                            [e.vModelText, N[c.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(N[c.label] || "").trim() || y.value === c.label,
                            "data-test": `mm-speaker-ext-save-${c.label}`,
                            onClick: (U) => ie(c.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y.value === c.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(F.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, xs)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            Ys,
                            e.toDisplayString(F.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: y.value === c.label,
                            "data-test": `mm-speaker-ign-save-${c.label}`,
                            onClick: (U) => ie(c.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y.value === c.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(F.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, Js)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      p.value === c.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: z[2] || (z[2] = (U) => p.value = "")
                        },
                        e.toDisplayString(F.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    Qs,
                    e.toDisplayString(F.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Ds))),
              128
              /* KEYED_FRAGMENT */
            )),
            B.value ? (e.openBlock(), e.createElementBlock("p", Xs, [
              z[6] || (z[6] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(F.$t("已导出 {name}（{n} 段，时长 {t}）", { name: B.value.name, n: B.value.segments, t: e.unref(je)(B.value.durationSec) })),
                1
                /* TEXT */
              ),
              B.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Zs,
                e.toDisplayString(B.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            v.value ? (e.openBlock(), e.createElementBlock("p", er, [
              z[7] || (z[7] = e.createElementVNode(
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
              tr,
              e.toDisplayString(S.value ? F.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : F.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}), nr = /* @__PURE__ */ pe(lr, [["__scopeId", "data-v-eee6fe04"]]), ar = ["aria-label"], or = { class: "mm-sad" }, sr = { class: "mm-sad__head" }, rr = { class: "mm-sad__title" }, ir = ["title"], cr = ["title", "aria-label"], dr = { class: "mm-sad__body" }, mr = /* @__PURE__ */ e.defineComponent({
  __name: "SpeakerAssignDialog",
  props: {
    detail: {}
  },
  emits: ["close", "changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = e.computed(() => n.detail.meeting.status !== "pending_assign"), a = e.computed(() => u.value ? t.t("更正发言人") : t.t("指认发言人"));
    function d(o) {
      o.key === "Escape" && !o.defaultPrevented && i("close");
    }
    return e.onMounted(() => document.addEventListener("keydown", d)), e.onBeforeUnmount(() => document.removeEventListener("keydown", d)), (o, m) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-sad-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": a.value,
        "data-test": "mm-speaker-dialog",
        onClick: m[2] || (m[2] = e.withModifiers((r) => i("close"), ["self"]))
      }, [
        e.createElementVNode("section", or, [
          e.createElementVNode("header", sr, [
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
            e.createElementVNode("div", rr, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(a.value),
                1
                /* TEXT */
              ),
              e.createElementVNode("small", {
                title: l.detail.meeting.title
              }, e.toDisplayString(l.detail.meeting.title), 9, ir)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-sad__x",
              title: o.$t("关闭"),
              "aria-label": o.$t("关闭"),
              "data-test": "mm-speaker-dialog-close",
              onClick: m[0] || (m[0] = (r) => i("close"))
            }, [...m[3] || (m[3] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, cr)
          ]),
          e.createElementVNode("div", dr, [
            (e.openBlock(), e.createBlock(nr, {
              key: u.value ? "correct" : "assign",
              detail: l.detail,
              "in-dialog": "",
              onChanged: m[1] || (m[1] = (r) => i("changed"))
            }, null, 8, ["detail"]))
          ])
        ])
      ], 8, ar)
    ]));
  }
}), ur = /* @__PURE__ */ pe(mr, [["__scopeId", "data-v-a9932f8e"]]), pr = ["disabled"], vr = ["disabled"], kr = {
  key: 0,
  class: "ss-note warn mm-stale",
  "data-test": "mm-minutes-stale"
}, gr = ["disabled"], yr = {
  key: 0,
  "data-test": "mm-summary"
}, fr = { class: "mm-summary" }, $r = {
  key: 1,
  class: "ss-muted"
}, Nr = {
  key: 2,
  class: "ss-muted"
}, Vr = {
  key: 3,
  class: "ss-muted"
}, Er = {
  key: 4,
  class: "ss-muted"
}, br = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, hr = ["onUpdate:modelValue", "aria-label", "data-test"], _r = { class: "ss-actions" }, Br = ["disabled"], wr = ["disabled"], Sr = {
  key: 3,
  class: "ss-note"
}, Dr = {
  key: 4,
  class: "ss-note danger"
}, Cr = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {},
    wide: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = e.computed(() => n.detail.meeting), a = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(u.value.status)), d = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(u.value.status)), o = e.computed(() => n.detail.my.isHost && !a.value && n.detail.projectStatus === "active"), m = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(""), y = e.reactive({ summary: ["", "", ""] });
    function _() {
      y.summary = [0, 1, 2].map((p) => u.value.summaryLines[p] || ""), N.value = "", f.value = "", m.value = !0;
    }
    async function B() {
      r.value = "save", N.value = "";
      try {
        await ae("meeting.minutes.save", {
          id: u.value.id,
          summaryLines: y.summary.map((p) => p.trim()).filter(Boolean)
        }), m.value = !1, i("changed");
      } catch (p) {
        N.value = se.errorMessage(p);
      } finally {
        r.value = "";
      }
    }
    async function k() {
      r.value = "ai", N.value = "", f.value = "";
      try {
        const p = await ae("meeting.minutes.reorganize", { id: u.value.id });
        f.value = p?.note || t.t("已重新整理"), i("changed");
      } catch (p) {
        N.value = se.errorMessage(p);
      } finally {
        r.value = "";
      }
    }
    return (p, v) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-side", { wide: l.wide }]),
        "data-test": "mm-decisions"
      },
      [
        e.createElementVNode("h5", null, [
          e.createTextVNode(
            e.toDisplayString(a.value ? p.$t("纪要摘要（草稿）") : p.$t("纪要摘要")) + " ",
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
          (d.value || o.value) && !m.value ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                disabled: !!r.value,
                "data-test": "mm-minutes-edit",
                onClick: _
              }, [
                v[1] || (v[1] = e.createElementVNode(
                  "i",
                  { class: "ri-pencil-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(p.$t("编辑")),
                  1
                  /* TEXT */
                )
              ], 8, pr),
              d.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-link",
                disabled: !!r.value || !u.value.segments.length,
                "data-test": "mm-minutes-reorganize",
                onClick: k
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(r.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(p.$t("AI 重新整理")),
                  1
                  /* TEXT */
                )
              ], 8, vr)) : e.createCommentVNode("v-if", !0)
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        d.value && u.value.minutesStale && !m.value ? (e.openBlock(), e.createElementBlock("p", kr, [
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
            e.toDisplayString(p.$t("发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!r.value || !u.value.segments.length,
            "data-test": "mm-minutes-stale-reorganize",
            onClick: k
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(r.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(p.$t("AI 重新整理")),
              1
              /* TEXT */
            )
          ], 8, gr)
        ])) : e.createCommentVNode("v-if", !0),
        m.value ? (e.openBlock(), e.createElementBlock("div", br, [
          e.createElementVNode(
            "h6",
            null,
            e.toDisplayString(p.$t("纪要摘要（最多 3 行）")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(y.summary, (H, L) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
              key: L,
              "onUpdate:modelValue": (S) => y.summary[L] = S,
              type: "text",
              maxlength: "200",
              "aria-label": p.$t("摘要第 {n} 行", { n: L + 1 }),
              "data-test": `mm-summary-input-${L}`
            }, null, 8, hr)), [
              [e.vModelText, y.summary[L]]
            ])),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("div", _r, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !!r.value,
              "data-test": "mm-minutes-save",
              onClick: B
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(r.value === "save" ? "ri-loader-4-line spin" : "ri-check-line")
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
            ], 8, Br),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!r.value,
              onClick: v[0] || (v[0] = (H) => m.value = !1)
            }, e.toDisplayString(p.$t("取消")), 9, wr)
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" 只显示纪要摘要（2026-12-05 用户定：不再列「AI 识别的决议事项」；决议数据还在，生成任务时照常用） "),
            u.value.summaryLines.length && (!a.value || d.value) ? (e.openBlock(), e.createElementBlock("div", yr, [
              e.createElementVNode("ul", fr, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(u.value.summaryLines, (H, L) => (e.openBlock(), e.createElementBlock(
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
              $r,
              e.toDisplayString(a.value ? p.$t("处理完成后在这里生成纪要摘要") : p.$t("没有纪要摘要")),
              1
              /* TEXT */
            )),
            d.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Nr,
              e.toDisplayString(p.$t("AI 初稿，定稿前请核对：摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
              1
              /* TEXT */
            )) : a.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Vr,
              e.toDisplayString(p.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
              1
              /* TEXT */
            )) : o.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Er,
              e.toDisplayString(p.$t("纪要已定稿：发现错字可以编辑修正。")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        f.value ? (e.openBlock(), e.createElementBlock("p", Sr, [
          v[4] || (v[4] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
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
        N.value ? (e.openBlock(), e.createElementBlock("p", Dr, [
          v[5] || (v[5] = e.createElementVNode(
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
}), Tr = /* @__PURE__ */ pe(Cr, [["__scopeId", "data-v-2c974122"]]), Ir = ["data-test"], Mr = ["placeholder", "aria-label", "data-test"], Ar = ["disabled", "data-test"], zr = {
  key: 1,
  class: "ss-note danger"
}, jr = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = e.computed(() => n.detail.meeting), a = e.computed(() => u.value.segments.find((p) => p.id === n.segmentId)?.speakerLabel || ""), d = e.ref(`label:${a.value}`), o = e.ref(""), m = e.ref(!1), r = e.ref(""), N = e.ref({ depts: [], people: [] }), f = e.computed(() => {
      const p = u.value.speakers.map((v) => ({
        value: `label:${v.label}`,
        label: v.kind === "external" ? t.t("{name}（外部人员）", { name: v.externalName || v.label }) : v.kind === "ignored" ? t.t("无效 / 杂音") : v.personId ? t.t("{p0}（{p1}）", { p0: ut(n.detail, v.label), p1: v.label }) : v.label,
        sub: v.personId && n.detail.names[v.personId]?.deptName || ""
      }));
      return p.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), u.value.speakers.some((v) => v.kind === "ignored") || p.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), p;
    }), y = e.computed(() => u.value.speakers.filter((p) => !p.kind).map((p) => p.personId).filter(Boolean)), _ = e.computed({
      get: () => d.value.startsWith("person:") ? d.value.slice(7) : d.value,
      set: (p) => {
        d.value = p ? /^(label|external|ignored):/.test(p) ? p : `person:${p}` : "";
      }
    }), B = e.computed(() => !d.value || d.value === `label:${a.value}` ? !1 : d.value === "external:" ? !!o.value.trim() : !0);
    async function k() {
      if (!B.value || m.value) return;
      const p = d.value.indexOf(":"), [v, H] = [d.value.slice(0, p), d.value.slice(p + 1)], L = v === "label" ? { label: H } : v === "external" ? { external: o.value.trim() } : v === "ignored" ? { ignored: !0 } : { personId: H }, S = v === "person" ? H : v === "label" ? u.value.speakers.find((R) => R.label === H && !R.kind)?.personId : void 0;
      let T;
      const A = qt(u.value, S, ke.value?.me?.person?.id);
      if (A && S) {
        const R = n.detail.names[S]?.name || N.value.people.find(($) => $.id === S)?.name || S, h = await Ht(R, A, "speaker", u.value.status === "pending_review");
        if (h === null) return;
        T = h;
      }
      m.value = !0, r.value = "";
      try {
        await ae("meeting.segment.speaker", { id: u.value.id, segmentId: n.segmentId, ...L, ...T === void 0 ? {} : { reconfirm: T } }), i("done", !0);
      } catch (R) {
        r.value = se.errorMessage(R);
      } finally {
        m.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        N.value = await Je();
      } catch (p) {
        r.value = se.errorMessage(p);
      }
    }), (p, v) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${l.segmentId}`
    }, [
      e.createVNode(vt, {
        modelValue: _.value,
        "onUpdate:modelValue": v[0] || (v[0] = (H) => _.value = H),
        class: "mm-ssp__select",
        people: N.value,
        extras: f.value,
        "extras-label": p.$t("本场发言人 / 非员工"),
        exclude: y.value,
        "aria-label": p.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${l.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      d.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": v[1] || (v[1] = (H) => o.value = H),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: p.$t("称呼，例如「客户 王总」"),
        "aria-label": p.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${l.segmentId}`,
        onKeydown: e.withKeys(k, ["enter"])
      }, null, 40, Mr)), [
        [e.vModelText, o.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: m.value || !B.value,
        "data-test": `mm-seg-speaker-save-${l.segmentId}`,
        onClick: k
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
          e.toDisplayString(p.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, Ar),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: v[2] || (v[2] = (H) => i("done", !1))
        },
        e.toDisplayString(p.$t("取消")),
        1
        /* TEXT */
      ),
      r.value ? (e.openBlock(), e.createElementBlock("p", zr, [
        v[3] || (v[3] = e.createElementVNode(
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
    ], 8, Ir));
  }
}), sl = /* @__PURE__ */ pe(jr, [["__scopeId", "data-v-5d7b2c4b"]]);
function Xe(l) {
  return !!l.objection && l.objection.stage !== "resolved";
}
function Bt(l) {
  if (Xe(l)) {
    const s = l.objection.stage;
    if (s === "review") return t.t("待复核");
    if (s === "dept_reply") return t.t("待部门回应");
    if (s === "arbitration") return t.t("待裁决");
  }
  return st[l.status] ?? l.status;
}
function Lr(l) {
  return Xe(l) ? yl(l.objection) : st[l.status] ?? l.status;
}
function El(l) {
  if (Xe(l)) return "bad";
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
function Fr(l) {
  const s = (n) => /^\d{4}-\d{2}-\d{2}$/.test(String(n.due || "")) ? String(n.due) : "";
  return [...l].sort((n, i) => {
    const u = s(n), a = s(i);
    return !u || !a ? +!u - +!a || (i.createdAt || 0) - (n.createdAt || 0) : a.localeCompare(u) || (i.createdAt || 0) - (n.createdAt || 0) || String(n.title).localeCompare(String(i.title));
  });
}
const rl = (l) => String(l || "").toLowerCase().replace(/\s+/g, "");
function bl(l, s) {
  const n = rl(l), i = rl(s);
  if (!i || n.includes(i)) return !0;
  const u = String(s).toLowerCase().split(/\s+/).filter(Boolean);
  if (u.length > 1 && u.every((d) => n.includes(d))) return !0;
  let a = 0;
  for (const d of n) if (d === i[a] && ++a === i.length) return !0;
  return !1;
}
function hl(l) {
  return l.ownerIds?.length ? l.ownerIds : l.ownerId ? [l.ownerId] : [];
}
function Or(l, s = Date.now()) {
  const n = new Date(s), i = (u) => wl(new Date(n.getFullYear(), n.getMonth(), n.getDate() + u).getTime());
  return l >= 0 ? { dueFrom: i(-(l - 1)), dueTo: i(0) } : { dueFrom: i(0), dueTo: i(-l - 1) };
}
function _l(l) {
  return Xe(l) ? `objection_${l.objection.stage}` : l.status;
}
const il = ["to_accept", "objection_review", "objection_dept_reply", "objection_arbitration", "not_started", "in_progress", "done", "cancelled"];
function wt(l, s, n = []) {
  const i = (u) => !n.includes(u);
  return l.filter((u) => {
    if (i("project") && s.projectId && u.projectId !== s.projectId || i("meeting") && s.meetingId && u.meetingId !== s.meetingId || i("name") && s.name.trim() && !bl(u.title, s.name) || i("assignee") && s.assigneeId && u.assigneeId !== s.assigneeId || i("owner") && s.ownerId && !hl(u).includes(s.ownerId) || i("status") && s.status && _l(u) !== s.status) return !1;
    if (i("due") && (s.dueFrom || s.dueTo)) {
      if (!u.due) return !1;
      const a = String(u.due).slice(0, 10);
      if (s.dueFrom && a < s.dueFrom || s.dueTo && a > s.dueTo) return !1;
    }
    return !0;
  });
}
function gt(l, s) {
  const n = /* @__PURE__ */ new Map();
  for (const i of l)
    for (const u of s(i)) {
      if (!u.id) continue;
      const a = n.get(u.id) ?? { id: u.id, label: u.label || u.id, count: 0 };
      a.count += 1, n.set(u.id, a);
    }
  return [...n.values()];
}
function Pr(l, s) {
  const n = wt(l, { ...s, meetingId: "" }, ["name", "assignee", "owner", "due", "status"]), i = wt(l, s, ["name", "assignee", "owner", "due", "status"]), u = (a) => {
    const d = il.indexOf(a);
    return d < 0 ? il.length : d;
  };
  return {
    statuses: gt(i, (a) => [{ id: _l(a), label: Bt(a) }]).sort((a, d) => u(a.id) - u(d.id)),
    meetings: gt(n, (a) => [{ id: a.meetingId, label: a.meetingTitle }]),
    assignees: gt(i, (a) => [{ id: a.assigneeId, label: a.deptName ? `${a.assigneeName} · ${a.deptName}` : a.assigneeName }]),
    owners: gt(i, (a) => {
      if (a.owners?.length) return a.owners.map((o) => ({ id: o.id, label: o.name }));
      const d = hl(a);
      return d.map((o) => ({ id: o, label: d.length === 1 ? a.ownerName : o }));
    })
  };
}
function Ke(l) {
  const s = Number(l);
  return Number.isFinite(s) ? Math.max(0, Math.min(100, Math.round(s))) : 0;
}
function Bl(l, s) {
  return s > 0 ? Ke(l / s * 100) : 0;
}
const ze = (l) => String(l).padStart(2, "0");
function We(l, s = !1) {
  if (!l) return "—";
  const n = new Date(l), i = `${n.getFullYear()}-${ze(n.getMonth() + 1)}-${ze(n.getDate())} ${ze(n.getHours())}:${ze(n.getMinutes())}`;
  return s ? `${i}:${ze(n.getSeconds())}` : i;
}
function nt(l) {
  if (!l) return "";
  const s = new Date(l);
  return `${ze(s.getMonth() + 1)}-${ze(s.getDate())} ${ze(s.getHours())}:${ze(s.getMinutes())}`;
}
function xe(l) {
  if (!l) return "";
  const s = new Date(l);
  return `${ze(s.getMonth() + 1)}-${ze(s.getDate())}`;
}
function wl(l = Date.now()) {
  const s = new Date(l);
  return `${s.getFullYear()}-${ze(s.getMonth() + 1)}-${ze(s.getDate())}`;
}
function Ot(l, s, n = "") {
  if (!s) return n;
  const i = l?.[s];
  return i ? typeof i == "string" ? i : i.name || n || s : n || s;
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
function Rr(l) {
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
function qr(l) {
  return (l ?? []).filter((s) => Ur.has(s.action)).sort((s, n) => n.at - s.at);
}
function Hr(l) {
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
function Kr(l, s) {
  const n = {}, i = l.title.trim(), u = l.standard.trim(), a = l.due.trim();
  return i && i !== s.title && (n.title = i), u && u !== s.standard && (n.standard = u), a && a !== s.due && (n.due = a), Object.keys(n).length ? n : void 0;
}
function Wr(l) {
  return { title: l.title, standard: l.standard, due: l.objection?.suggestedDue || l.due };
}
function Gr(l, s) {
  return s?.review || s?.reply || s?.escalate || s?.arbitrate || Xe(l) ? "objection" : "detail";
}
function xr(l, s, n, i = {}) {
  return s ? i.arbitrate ? t.t("项目负责人") : i.review ? t.t("任务负责人") : i.accept || i.object || i.progress || i.complete || i.change || i.reply || i.escalate || l.assigneeId === s ? t.t("部门负责人") : (l.ownerIds?.length ? l.ownerIds : [l.ownerId]).includes(s) ? t.t("任务负责人") : n && n === s ? t.t("项目负责人") : t.t("项目成员") : "";
}
function Yr(l, s) {
  return !l || !s ? "" : l.ownerId === s ? t.t("项目负责人") : l.memberIds.includes(s) ? t.t("项目成员") : "";
}
const Sl = ["active", "closing", "archived"];
function Jr(l) {
  const s = Sl.indexOf(l);
  return s < 0 ? 0 : s;
}
function Qr(l) {
  return l === "active" ? "brand" : l === "closing" ? "warn" : "muted";
}
function yt(l, s = [], n = {}) {
  if (l.kind === "objection") {
    const a = s.find((d) => d.id === l.id)?.objection?.stage === "arbitration" && n.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: a, link: { kind: "task", id: l.id } };
  }
  if (l.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: l.id } };
  const i = s.find((u) => u.id === l.id)?.overdue;
  return { chip: i ? t.t("逾期") : t.t("未完成"), tone: i ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: l.id } };
}
function Xr(l) {
  const s = l ?? [], n = new Set(s.filter((i) => i.kind === "objection").map((i) => i.id));
  return s.filter((i) => !(i.kind === "task" && n.has(i.id)));
}
function Zr(l) {
  return l ? l.kind === "project" ? { projectId: l.id, tab: "gantt" } : l.kind === "project_summary" ? { projectId: l.id, tab: "summary" } : l.kind === "report" ? l.anchor ? { projectId: l.id, reportId: l.anchor, tab: "reports" } : { projectId: l.id, reportId: l.id, tab: "reports" } : null : null;
}
function Dl(l, s, n) {
  const i = Math.max(1, Math.ceil(l.length / n)), u = Math.min(Math.max(1, s), i);
  return { rows: l.slice((u - 1) * n, u * n), page: u, pages: i };
}
function St(l) {
  if (typeof l == "string") return l;
  if (l && typeof l == "object") {
    const s = l;
    for (const n of ["url", "link", "href"]) if (typeof s[n] == "string") return s[n];
  }
  return "";
}
function Kt(l, s, n) {
  const i = n.trim().toLowerCase();
  return i ? [l.name, l.title, s].some((u) => String(u || "").toLowerCase().includes(i)) : !0;
}
function Cl(l, s) {
  if (!s.length) return "none";
  const n = s.filter((i) => l.has(i)).length;
  return n === 0 ? "none" : n === s.length ? "all" : "some";
}
function ei(l, s) {
  const n = new Set(l);
  if (Cl(l, s) === "all") for (const i of s) n.delete(i);
  else for (const i of s) n.add(i);
  return n;
}
function cl(l, s, n = {}) {
  const i = l.filter((a) => !a.left);
  if (s.size) {
    const a = i.filter((d) => s.has(d.person.id));
    return { mode: "picked", rows: a, collected: a.filter((d) => d.status === "collected").length };
  }
  const u = i.filter((a) => a.status === "missing");
  return !u.length && n.fallbackAll ? { mode: "all", rows: i, collected: i.length } : { mode: "missing", rows: u, collected: 0 };
}
function ti(l, s) {
  const n = [];
  for (const i of l) {
    const u = s(i.speakerLabel), a = n.find((d) => d.name === u);
    a ? a.count += 1 : n.push({ name: u, count: 1 });
  }
  return n;
}
function li(l, s, n) {
  return n ? l.filter((i) => s(i.speakerLabel) === n) : l;
}
function ni(l) {
  return l.reduce((s, n) => s + Math.max(0, n.end - n.start), 0);
}
async function Dt(l) {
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
function ai(l) {
  if (!l) return "";
  const s = window.electronAPI?.getPathForFile;
  try {
    return (s ? s(l) : l.path) || "";
  } catch {
    return "";
  }
}
function oi(l, s) {
  const n = $e.useNotificationStore(), i = t.t("这场会议是文字记录导入的，没有录音可以导出"), u = e.ref(!1), a = e.ref(/* @__PURE__ */ new Set()), d = e.ref(""), o = e.ref(!1), m = e.ref(""), r = e.ref(""), N = e.ref(null), f = e.computed(() => [...l().meeting.segments].sort((R, h) => R.start - h.start)), y = (R) => ut(l(), R), _ = e.computed(() => ti(f.value, y)), B = e.computed(() => f.value.filter((R) => a.value.has(R.id))), k = e.computed(() => ni(B.value));
  e.watch(() => l().meeting.segments.map((R) => R.id).join(","), () => {
    const R = new Set(l().meeting.segments.map(($) => $.id)), h = new Set([...a.value].filter(($) => R.has($)));
    h.size !== a.value.size && (a.value = h);
  }), e.watch(() => l().meeting.id, () => {
    a.value = /* @__PURE__ */ new Set(), d.value = "", u.value = !1, N.value = null, r.value = "";
  });
  function p() {
    u.value = !u.value, u.value || (d.value = "");
  }
  function v(R) {
    const h = new Set(a.value);
    h.has(R) ? h.delete(R) : h.add(R), a.value = h;
  }
  function H(R) {
    const h = new Set(a.value);
    for (const $ of R) h.add($);
    a.value = h;
  }
  function L() {
    a.value = /* @__PURE__ */ new Set();
  }
  async function S(R, h) {
    if (!(!s() || m.value || !R.length)) {
      m.value = h, r.value = "";
      try {
        const $ = await ae("meeting.exportClips", { id: l().meeting.id, segmentIds: R, withText: o.value });
        if (!$) return;
        N.value = $, n.success(t.t("已导出：{name}", { name: $.name }));
      } catch ($) {
        r.value = se.errorMessage($), n.error(r.value);
      } finally {
        m.value = "";
      }
    }
  }
  return {
    noAudioText: i,
    picking: u,
    picked: a,
    speakerFilter: d,
    withText: o,
    busy: m,
    error: r,
    result: N,
    transcript: f,
    nameOf: y,
    speakers: _,
    selectedList: B,
    selectedSec: k,
    togglePicking: p,
    togglePick: v,
    selectAll: H,
    clearSelection: L,
    exportOne: (R) => S([R], R),
    exportSelected: () => S(B.value.map((R) => R.id), "many")
  };
}
const si = ["data-view"], ri = { class: "mm-min__bar" }, ii = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, ci = ["aria-selected"], di = ["aria-selected"], mi = { class: "ss-muted" }, ui = ["title"], pi = ["disabled"], vi = ["disabled", "title"], ki = ["disabled"], gi = {
  key: 0,
  class: "mm-min__note",
  "data-test": "mm-clip-no-audio"
}, yi = {
  key: 1,
  class: "mm-min__clipbar",
  "data-test": "mm-clip-bar"
}, fi = ["aria-label"], $i = { value: "" }, Ni = ["value"], Vi = ["disabled"], Ei = {
  class: "mm-min__count",
  "data-test": "mm-clip-count"
}, bi = ["disabled"], hi = {
  key: 0,
  class: "mm-min__why",
  "data-test": "mm-clip-note"
}, _i = {
  key: 3,
  class: "ss-note danger",
  "data-test": "mm-clip-error"
}, Bi = {
  key: 1,
  class: "mm-min__empty"
}, wi = ["data-test"], Si = ["aria-expanded", "onClick"], Di = {
  key: 0,
  class: "mm-topic__body"
}, Ci = { class: "mm-seg__body" }, Ti = { class: "mm-seg__who" }, Ii = { class: "mm-seg__name" }, Mi = {
  key: 0,
  class: "mm-mini"
}, Ai = ["title", "data-test", "onClick"], zi = { key: 2 }, ji = {
  key: 3,
  class: "mm-mini brand"
}, Li = ["title"], Fi = ["title"], Oi = ["title", "data-test"], Pi = ["data-test"], Ui = { class: "ss-actions" }, Ri = ["disabled", "data-test", "onClick"], qi = {
  key: 2,
  class: "mm-seg__text"
}, Hi = {
  key: 3,
  class: "mm-seg__return"
}, Ki = ["placeholder", "data-test"], Wi = ["disabled", "data-test", "onClick"], Gi = {
  key: 0,
  class: "mm-seg__ops"
}, xi = ["data-test", "onClick"], Yi = ["data-test", "onClick"], Ji = ["data-test", "onClick"], Qi = ["data-test", "onClick"], Xi = ["data-test", "onClick"], Zi = {
  class: "mm-min__empty",
  "data-test": "mm-speeches-empty"
}, ec = {
  key: 4,
  class: "mm-timeline"
}, tc = ["data-test"], lc = ["aria-expanded", "data-test", "onClick"], nc = ["data-test"], ac = ["data-test"], oc = { class: "mm-ctx__body" }, sc = { class: "mm-seg__who" }, rc = { class: "mm-seg__name" }, ic = ["title", "data-test", "onClick"], cc = { key: 1 }, dc = { class: "mm-ctx__text" }, mc = ["checked", "aria-label", "data-test", "onChange"], uc = { class: "mm-seg__body" }, pc = { class: "mm-seg__who" }, vc = { class: "mm-seg__name" }, kc = {
  key: 0,
  class: "mm-mini"
}, gc = ["title", "data-test", "onClick"], yc = { key: 2 }, fc = {
  key: 3,
  class: "mm-mini brand"
}, $c = ["title"], Nc = ["title"], Vc = ["title", "data-test"], Ec = ["disabled", "title", "data-test", "onClick"], bc = ["data-test"], hc = { class: "ss-actions" }, _c = ["disabled", "data-test", "onClick"], Bc = {
  key: 2,
  class: "mm-seg__text"
}, wc = ["data-test"], Sc = {
  key: 4,
  class: "mm-seg__return"
}, Dc = ["placeholder", "data-test"], Cc = ["disabled", "data-test", "onClick"], Tc = {
  key: 1,
  class: "mm-seg__ops"
}, Ic = ["data-test", "onClick"], Mc = ["data-test", "onClick"], Ac = ["data-test", "onClick"], zc = ["data-test", "onClick"], jc = ["data-test", "onClick"], Lc = {
  key: 5,
  class: "ss-note danger"
}, Fc = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: { default: "" },
    anchorSeq: { default: 0 },
    view: { default: "topics" }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = $e.useNotificationStore(), a = Me.useDialog(), d = e.ref("all"), o = e.ref(/* @__PURE__ */ new Set()), m = e.ref(/* @__PURE__ */ new Set()), r = e.ref(""), N = e.ref(""), f = e.ref(""), y = e.ref(""), _ = e.ref(""), B = e.ref(!1), k = e.ref(!1), p = e.ref(""), v = e.computed(() => n.detail.meeting), H = e.computed(() => ke.value?.me?.person?.id), L = e.computed(() => new Map(v.value.segments.map((P) => [P.id, P]))), S = e.computed(() => pn(n.detail)), T = e.computed(() => [...v.value.segments].sort((P, te) => P.start - te.start)), A = e.computed(() => v.value.confirmations.find((P) => P.personId === H.value)), R = e.computed(() => v.value.segments.filter((P) => pt(n.detail, P.speakerLabel, H.value)).length), h = e.computed(() => un(n.detail, H.value, 2)), $ = e.computed(() => {
      const P = S.value.map((te, X) => ({ ...te, origIndex: X }));
      return d.value !== "mine" ? P : P.map((te) => {
        const X = te.segmentIds.filter((le) => j(le));
        return { ...te, segmentIds: X, speakers: X.length ? [F(X[0])] : [] };
      }).filter((te) => te.segmentIds.length > 0);
    }), V = e.computed(() => d.value === "mine" ? T.value.filter((P) => j(P.id)) : T.value), E = e.computed(() => de.picking && de.speakerFilter && d.value === "all" ? li(V.value, (P) => ut(n.detail, P), de.speakerFilter) : V.value), M = e.computed(() => v.value.segments.filter((P) => P.originalText !== void 0 && P.originalText !== P.text).length), K = e.ref(!1), J = e.computed(() => v.value.status === "pending_review" && n.detail.my.isHost && n.detail.projectStatus === "active"), W = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(v.value.status)), C = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], b = e.computed(() => C.includes(v.value.status)), Y = e.computed(() => b.value && n.detail.my.isHost && n.detail.projectStatus === "active"), oe = e.computed(() => v.value.files.some((P) => (P.kind === "audio" || P.kind === "video") && !!P.path)), de = e.reactive(oi(() => n.detail, () => oe.value)), ie = e.computed(() => {
      if (d.value === "mine")
        return v.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: R.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: R.value });
      const P = (v.value.topics || []).length, te = n.view === "speeches" ? t.t("按时间顺序 · 共 {n} 段", { n: v.value.segments.length }) : P ? t.t("AI 整理 · {n} 个议题", { n: P }) : t.t("AI 整理");
      return J.value ? `${te} · ${t.t("悬停段落可修改、退回或改发言人")}` : v.value.status === "pending_confirm" && n.detail.my.isHost ? `${te} · ${t.t("悬停段落可补全文字或改发言人")}` : v.value.status === "pending_confirm" && A.value ? `${te} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : W.value ? `${te} · ${t.t("发言人认错了：悬停段落可改发言人")}` : Y.value ? `${te} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : b.value ? `${te} · ${t.t("纪要已定稿")}` : te;
    });
    function ee(P) {
      return L.value.get(P)?.speakerLabel || "";
    }
    function F(P) {
      return ut(n.detail, ee(P));
    }
    function z(P) {
      return dn(n.detail, ee(P));
    }
    const c = e.computed(() => n.detail.projectStatus === "active");
    function U(P) {
      return c.value && v.value.status === "pending_confirm" && !!A.value && j(P);
    }
    function I(P) {
      const te = L.value.get(P)?.disputed;
      return !!te && te.by === H.value;
    }
    function ne(P) {
      return W.value && !!L.value.get(P)?.disputed;
    }
    function Q(P) {
      return me(P) || ye(P) || W.value || U(P) || ne(P);
    }
    function j(P) {
      return pt(n.detail, ee(P), H.value);
    }
    function D(P) {
      return h.value.get(P) || [];
    }
    function x(P) {
      return m.value.has(P);
    }
    function re(P) {
      const te = new Set(m.value);
      te.has(P) ? te.delete(P) : te.add(P), m.value = te;
    }
    function me(P) {
      return J.value || Y.value ? !0 : n.detail.projectStatus !== "active" ? !1 : v.value.status === "pending_assign" ? n.detail.my.isHost : v.value.status !== "pending_confirm" ? !1 : n.detail.my.isHost || j(P);
    }
    function ye(P) {
      if (!J.value) return !1;
      const te = Ye(v.value, ee(P));
      return !!te && v.value.confirmations.some((X) => X.personId === te);
    }
    function he(P) {
      return {
        class: ["mm-seg", {
          own: j(P),
          hoverable: Q(P),
          hl: n.anchor === P,
          picking: n.view === "speeches" && de.picking,
          picked: n.view === "speeches" && de.picked.has(P),
          editing: r.value === P || f.value === P || _.value === P,
          ignored: cn(v.value, ee(P)),
          disputed: !!L.value.get(P)?.disputed
        }],
        "data-seg": P,
        "data-test": `mm-seg-${P}`
      };
    }
    function Ve(P) {
      return o.value.has(P);
    }
    function Se(P) {
      const te = new Set(o.value);
      te.has(P) ? te.delete(P) : te.add(P), o.value = te;
    }
    const ge = e.ref(""), Te = e.ref(""), Ie = /* @__PURE__ */ new Map();
    let Be = null, we = 0, q = !1;
    function g() {
      we++, Be?.pause(), ge.value = "", Te.value = "";
    }
    function w(P) {
      return Te.value === P ? "ri-loader-4-line spin" : ge.value === P ? "ri-pause-fill" : "ri-play-fill";
    }
    async function G(P) {
      if (ge.value === P && Be) {
        g();
        return;
      }
      g();
      const te = we;
      Te.value = P, p.value = "";
      try {
        const X = L.value.get(P), le = `${v.value.id}:${P}:${X ? `${X.start}:${X.end}` : ""}`;
        let Ne = Ie.get(le);
        if (!Ne) {
          const Ze = await ae("meeting.segment.audio", { id: v.value.id, segmentId: P });
          if (q || te !== we) return;
          if (Ne = Ze?.dataUrl || "", !Ne) throw new Error(t.t("这段没有可播放的原声"));
          Ie.size >= 30 && Ie.delete(Ie.keys().next().value), Ie.set(le, Ne);
        }
        if (q || te !== we) return;
        if (Be || (Be = new Audio(), Be.onended = () => {
          ge.value = "";
        }), Be.src = Ne, await Be.play(), q || te !== we) {
          Be.pause();
          return;
        }
        ge.value = P;
      } catch (X) {
        !q && te === we && (p.value = se.errorMessage(X));
      } finally {
        !q && te === we && (Te.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      q = !0, g(), Be = null;
    }), e.watch(
      [() => v.value.id, () => v.value.status, () => H.value || "", () => n.detail.my.isHost, () => A.value?.status || "", () => R.value > 0],
      ([P, te, X], le) => {
        d.value = n.view === "speeches" && mn(n.detail, H.value) ? "mine" : "all", !le || le[0] !== P || le[2] !== X ? (m.value = /* @__PURE__ */ new Set(), r.value = "", f.value = "", _.value = "", le && le[0] !== P && g()) : le[1] !== te && (r.value = "", f.value = "", _.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => $.value.map((P) => P.id).join("|"), d], () => {
      if (d.value === "mine") {
        o.value = new Set($.value.map((X) => X.id));
        return;
      }
      const P = $.value[0]?.id, te = new Set([...o.value].filter((X) => $.value.some((le) => le.id === X)));
      !te.size && P && te.add(P), o.value = te;
    }, { immediate: !0 }), e.watch([() => n.anchor, () => n.anchorSeq], async () => {
      const P = n.anchor;
      if (!P || !L.value.has(P)) return;
      d.value === "mine" && !j(P) && (d.value = "all");
      const te = $.value.find((Ne) => Ne.segmentIds.includes(P));
      te && !o.value.has(te.id) && (o.value = /* @__PURE__ */ new Set([...o.value, te.id])), await e.nextTick();
      const X = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(P) : P.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${X}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function ue() {
      if (!k.value) {
        k.value = !0, p.value = "";
        try {
          const P = await ae("meeting.exportAudio", { id: v.value.id });
          P && u.success(t.t("已导出：{name}", { name: P.name }));
        } catch (P) {
          p.value = se.errorMessage(P), u.error(se.errorMessage(P));
        } finally {
          k.value = !1;
        }
      }
    }
    function De(P) {
      r.value = "", f.value = "", _.value = P;
    }
    function O(P) {
      _.value = "", P && i("changed");
    }
    function Z(P) {
      _.value = "", f.value = "", r.value = P, N.value = L.value.get(P)?.text || "";
    }
    function ce(P) {
      r.value = "", _.value = "", f.value = P, y.value = "";
    }
    async function ve(P) {
      const te = N.value.trim();
      if (!te || B.value) return;
      let X;
      const le = Ye(v.value, ee(P)), Ne = te !== (L.value.get(P)?.text || "") && n.detail.my.isHost ? qt(v.value, le, H.value) : null;
      if (Ne && le) {
        const Ze = await Ht(n.detail.names[le]?.name || le, Ne, "text", v.value.status === "pending_review");
        if (Ze === null) return;
        X = Ze;
      }
      B.value = !0, p.value = "";
      try {
        await ae("meeting.segment.edit", { id: v.value.id, segmentId: P, text: te, ...X === void 0 ? {} : { reconfirm: X } }), r.value = "", i("changed");
      } catch (Ze) {
        p.value = se.errorMessage(Ze);
      } finally {
        B.value = !1;
      }
    }
    async function Ee(P) {
      if (B.value) return;
      const te = I(P);
      let X = "";
      if (!te) {
        const le = await a.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (le === null) return;
        X = le.trim();
      }
      B.value = !0, p.value = "";
      try {
        await ae("meeting.segment.dispute", { id: v.value.id, segmentId: P, ...te ? { withdraw: !0 } : { note: X } }), u.success(te ? t.t("已撤回") : t.t("已退回主持人处理")), i("changed");
      } catch (le) {
        p.value = se.errorMessage(le);
      } finally {
        B.value = !1;
      }
    }
    async function qe(P) {
      if (B.value) return;
      const te = Ye(v.value, ee(P)), X = te && n.detail.names[te]?.name || "";
      if (await He(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: X }))) {
        B.value = !0, p.value = "";
        try {
          await ae("meeting.segment.dispute.keep", { id: v.value.id, segmentId: P }), i("changed");
        } catch (le) {
          p.value = se.errorMessage(le);
        } finally {
          B.value = !1;
        }
      }
    }
    async function kt(P) {
      const te = Ye(v.value, ee(P));
      if (!te || B.value) return;
      const X = n.detail.names[te]?.name || "";
      if (await He(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: X }))) {
        B.value = !0, p.value = "";
        try {
          await ae("meeting.review.return", { id: v.value.id, personId: te, note: y.value.trim() }), f.value = "", i("changed");
        } catch (le) {
          p.value = se.errorMessage(le);
        } finally {
          B.value = !1;
        }
      }
    }
    return (P, te) => (e.openBlock(), e.createElementBlock("section", {
      class: e.normalizeClass(["mm-min", `is-${l.view}`]),
      "data-test": "mm-minutes",
      "data-view": l.view
    }, [
      e.createElementVNode("div", ri, [
        l.view === "speeches" && R.value > 0 ? (e.openBlock(), e.createElementBlock("div", ii, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: d.value === "mine" }),
            "aria-selected": d.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: te[0] || (te[0] = (X) => d.value = "mine")
          }, e.toDisplayString(P.$t("我的发言 {n}", { n: R.value })), 11, ci),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: d.value === "all" }),
            "aria-selected": d.value === "all",
            "data-test": "mm-minutes-all",
            onClick: te[1] || (te[1] = (X) => d.value = "all")
          }, e.toDisplayString(P.$t("全部发言")), 11, di)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          mi,
          e.toDisplayString(ie.value),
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
        l.view === "speeches" && v.value.segments.length ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            M.value ? (e.openBlock(), e.createElementBlock("label", {
              key: 0,
              class: "mm-min__check",
              title: P.$t("改过的段下面显示转写时的原文")
            }, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": te[2] || (te[2] = (X) => K.value = X),
                  type: "checkbox",
                  "data-test": "mm-show-original"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, K.value]
              ]),
              e.createTextVNode(
                e.toDisplayString(P.$t("对照转写原文（{n} 段改过）", { n: M.value })),
                1
                /* TEXT */
              )
            ], 8, ui)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "label",
              {
                class: e.normalizeClass(["mm-min__check", { off: !oe.value }])
              },
              [
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": te[3] || (te[3] = (X) => de.withText = X),
                  type: "checkbox",
                  disabled: !oe.value,
                  "data-test": "mm-clip-with-text"
                }, null, 8, pi), [
                  [e.vModelCheckbox, de.withText]
                ]),
                e.createTextVNode(
                  e.toDisplayString(P.$t("同时导出文字")),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: e.normalizeClass(["ss-btn sm", { on: de.picking }]),
              disabled: !oe.value,
              title: oe.value ? "" : de.noAudioText,
              "data-test": "mm-clip-select-toggle",
              onClick: te[4] || (te[4] = (X) => de.togglePicking())
            }, [
              te[17] || (te[17] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-multiple-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(de.picking ? P.$t("退出选择") : P.$t("选择发言导出")),
                1
                /* TEXT */
              )
            ], 10, vi),
            oe.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn sm",
              disabled: k.value,
              "data-test": "mm-minutes-export-audio",
              onClick: ue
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
                e.toDisplayString(P.$t("导出录音")),
                1
                /* TEXT */
              )
            ], 8, ki)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      l.view === "speeches" && v.value.segments.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          oe.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", gi, [
            te[19] || (te[19] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(de.noAudioText),
              1
              /* TEXT */
            )
          ])),
          de.picking ? (e.openBlock(), e.createElementBlock("div", yi, [
            d.value === "all" ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
              key: 0,
              "onUpdate:modelValue": te[5] || (te[5] = (X) => de.speakerFilter = X),
              class: "mm-min__sel",
              "aria-label": P.$t("按发言人筛选"),
              "data-test": "mm-clip-speaker"
            }, [
              e.createElementVNode(
                "option",
                $i,
                e.toDisplayString(P.$t("全部发言人（{n} 段）", { n: de.transcript.length })),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(de.speakers, (X) => (e.openBlock(), e.createElementBlock("option", {
                  key: X.name,
                  value: X.name
                }, e.toDisplayString(P.$t("{name}（{n} 段）", { name: X.name, n: X.count })), 9, Ni))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, fi)), [
              [e.vModelSelect, de.speakerFilter]
            ]) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              disabled: !E.value.length,
              "data-test": "mm-clip-all",
              onClick: te[6] || (te[6] = (X) => de.selectAll(E.value.map((le) => le.id)))
            }, e.toDisplayString(de.speakerFilter && d.value === "all" ? P.$t("全选 {name} 的 {n} 段", { name: de.speakerFilter, n: E.value.length }) : P.$t("全选 {n} 段", { n: E.value.length })), 9, Vi),
            e.createElementVNode(
              "span",
              Ei,
              e.toDisplayString(P.$t("已选 {n} 段 · 共 {t}", { n: de.selectedList.length, t: e.unref(je)(de.selectedSec) })),
              1
              /* TEXT */
            ),
            de.selectedList.length ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 1,
                type: "button",
                class: "ss-link",
                "data-test": "mm-clip-clear",
                onClick: te[7] || (te[7] = (X) => de.clearSelection())
              },
              e.toDisplayString(P.$t("清空选择")),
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
              disabled: !de.selectedList.length || !!de.busy || !oe.value,
              "data-test": "mm-clip-export",
              onClick: te[8] || (te[8] = (X) => de.exportSelected())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(de.busy === "many" ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(P.$t("导出所选 {n} 段", { n: de.selectedList.length })),
                1
                /* TEXT */
              )
            ], 8, bi)
          ])) : e.createCommentVNode("v-if", !0),
          de.result ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 2,
              class: e.normalizeClass(["ss-note", de.result.note ? "warn" : "ok"]),
              "data-test": "mm-clip-result"
            },
            [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(de.result.note ? "ri-alert-line" : "ri-checkbox-circle-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(P.$t("已导出 {name}（{n} 段，时长 {t}）", { name: de.result.name, n: de.result.segments, t: e.unref(je)(de.result.durationSec) })),
                  1
                  /* TEXT */
                ),
                de.result.textName ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(P.$t("，文字：{name}", { name: de.result.textName })),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              de.result.note ? (e.openBlock(), e.createElementBlock(
                "small",
                hi,
                e.toDisplayString(de.result.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          de.error ? (e.openBlock(), e.createElementBlock("p", _i, [
            te[21] || (te[21] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(be)(de.error)),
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
            e.renderList($.value, (X) => (e.openBlock(), e.createElementBlock("div", {
              key: X.id,
              class: e.normalizeClass(["mm-topic", { open: Ve(X.id) }]),
              "data-test": `mm-topic-${X.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": Ve(X.id),
                onClick: (le) => Se(X.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(Ve(X.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(X.id === "__rest" ? X.title : P.$t("议题{n} · {title}", { n: e.unref(en)(X.origIndex), title: X.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(P.$t("{n} 段", { n: X.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !Ve(X.id) && X.speakers.length ? (e.openBlock(), e.createElementBlock(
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
              ], 8, Si),
              Ve(X.id) ? (e.openBlock(), e.createElementBlock("div", Di, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(X.segmentIds, (le) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: le },
                    [
                      L.value.get(le) ? (e.openBlock(), e.createElementBlock(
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
                              style: e.normalizeStyle({ background: e.unref(fe)(F(le)).color })
                            },
                            e.toDisplayString(e.unref(fe)(F(le)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", Ci, [
                            e.createElementVNode("div", Ti, [
                              e.createElementVNode(
                                "span",
                                Ii,
                                e.toDisplayString(F(le)),
                                1
                                /* TEXT */
                              ),
                              z(le) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Mi,
                                e.toDisplayString(z(le)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              oe.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: ge.value === le }]),
                                title: ge.value === le ? P.$t("暂停") : P.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${le}`,
                                onClick: (Ne) => G(le)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(w(le))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(je)(L.value.get(le).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Ai)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                zi,
                                e.toDisplayString(e.unref(je)(L.value.get(le).start)),
                                1
                                /* TEXT */
                              )),
                              j(le) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                ji,
                                e.toDisplayString(P.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              L.value.get(le).originalText !== void 0 && L.value.get(le).originalText !== L.value.get(le).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: P.$t("原文：{t}", { t: L.value.get(le).originalText || "" })
                              }, e.toDisplayString(P.$t("已修改")), 9, Li)) : e.createCommentVNode("v-if", !0),
                              L.value.get(le).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: P.$t("识别时是 {l}", { l: L.value.get(le).originalSpeakerLabel })
                              }, e.toDisplayString(P.$t("已改发言人")), 9, Fi)) : e.createCommentVNode("v-if", !0),
                              L.value.get(le).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: L.value.get(le).disputed.note || "",
                                "data-test": `mm-seg-disputed-${le}`
                              }, e.toDisplayString(P.$t("发言人说不是本人")), 9, Oi)) : e.createCommentVNode("v-if", !0)
                            ]),
                            _.value === le && W.value ? (e.openBlock(), e.createBlock(sl, {
                              key: 0,
                              detail: l.detail,
                              "segment-id": le,
                              onDone: O
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            r.value === le && me(le) ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 1 },
                              [
                                e.withDirectives(e.createElementVNode("textarea", {
                                  "onUpdate:modelValue": te[9] || (te[9] = (Ne) => N.value = Ne),
                                  class: "mm-seg__edit",
                                  rows: "3",
                                  "data-test": `mm-seg-edit-${le}`
                                }, null, 8, Pi), [
                                  [e.vModelText, N.value]
                                ]),
                                e.createElementVNode("div", Ui, [
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "ss-btn sm primary",
                                    disabled: B.value || !N.value.trim(),
                                    "data-test": `mm-seg-save-${le}`,
                                    onClick: (Ne) => ve(le)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(B.value ? "ri-loader-4-line spin" : "ri-check-line")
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
                                  ], 8, Ri),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: te[10] || (te[10] = (Ne) => r.value = "")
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
                              qi,
                              e.toDisplayString(L.value.get(le).text),
                              1
                              /* TEXT */
                            )),
                            f.value === le && ye(le) ? (e.openBlock(), e.createElementBlock("div", Hi, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": te[11] || (te[11] = (Ne) => y.value = Ne),
                                type: "text",
                                placeholder: P.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${le}`
                              }, null, 8, Ki), [
                                [e.vModelText, y.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: B.value,
                                "data-test": `mm-seg-return-ok-${le}`,
                                onClick: (Ne) => kt(le)
                              }, e.toDisplayString(P.$t("确认退回")), 9, Wi),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: te[12] || (te[12] = (Ne) => f.value = "")
                                },
                                e.toDisplayString(P.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          r.value !== le && f.value !== le && _.value !== le && Q(le) ? (e.openBlock(), e.createElementBlock("div", Gi, [
                            ne(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-keep-${le}`,
                              onClick: (Ne) => qe(le)
                            }, [
                              te[22] || (te[22] = e.createElementVNode(
                                "i",
                                { class: "ri-user-follow-line" },
                                null,
                                -1
                                /* CACHED */
                              )),
                              e.createTextVNode(
                                e.toDisplayString(P.$t("确认就是本人")),
                                1
                                /* TEXT */
                              )
                            ], 8, xi)) : e.createCommentVNode("v-if", !0),
                            W.value ? (e.openBlock(), e.createElementBlock("button", {
                              key: 1,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-move-${le}`,
                              onClick: (Ne) => De(le)
                            }, [
                              te[23] || (te[23] = e.createElementVNode(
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
                            ], 8, Yi)) : e.createCommentVNode("v-if", !0),
                            me(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 2,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-modify-${le}`,
                              onClick: (Ne) => Z(le)
                            }, [
                              te[24] || (te[24] = e.createElementVNode(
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
                            ], 8, Ji)) : e.createCommentVNode("v-if", !0),
                            U(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${le}`,
                              onClick: (Ne) => Ee(le)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(I(le) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(I(le) ? P.$t("撤回「不是我」") : P.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, Qi)) : e.createCommentVNode("v-if", !0),
                            ye(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${le}`,
                              onClick: (Ne) => ce(le)
                            }, e.toDisplayString(P.$t("退回给发言人")), 9, Xi)) : e.createCommentVNode("v-if", !0)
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
            ], 10, wi))),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : E.value.length ? (e.openBlock(), e.createElementBlock("div", ec, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(E.value, (X) => (e.openBlock(), e.createElementBlock(
            e.Fragment,
            {
              key: X.id
            },
            [
              d.value === "mine" && D(X.id).length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-ctx",
                "data-test": `mm-ctx-${X.id}`
              }, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-ctx__btn",
                  "aria-expanded": x(X.id),
                  "data-test": `mm-ctx-toggle-${X.id}`,
                  onClick: (le) => re(X.id)
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(x(X.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(x(X.id) ? P.$t("收起前情（{n} 条上文）", { n: D(X.id).length }) : P.$t("展开前情（{n} 条上文）", { n: D(X.id).length })),
                    1
                    /* TEXT */
                  )
                ], 8, lc),
                x(X.id) ? (e.openBlock(), e.createElementBlock("div", {
                  key: 0,
                  class: "mm-ctx__list",
                  "data-test": `mm-ctx-list-${X.id}`
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(D(X.id), (le) => (e.openBlock(), e.createElementBlock("div", {
                      key: le.id,
                      class: "mm-ctx__item",
                      "data-test": `mm-ctx-seg-${le.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av xs",
                          style: e.normalizeStyle({ background: e.unref(fe)(F(le.id)).color })
                        },
                        e.toDisplayString(e.unref(fe)(F(le.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", oc, [
                        e.createElementVNode("div", sc, [
                          e.createElementVNode(
                            "span",
                            rc,
                            e.toDisplayString(F(le.id)),
                            1
                            /* TEXT */
                          ),
                          oe.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: ge.value === le.id }]),
                            title: ge.value === le.id ? P.$t("暂停") : P.$t("播放这段原声"),
                            "data-test": `mm-ctx-play-${le.id}`,
                            onClick: (Ne) => G(le.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(w(le.id))
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createElementVNode(
                              "time",
                              null,
                              e.toDisplayString(e.unref(je)(le.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, ic)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            cc,
                            e.toDisplayString(e.unref(je)(le.start)),
                            1
                            /* TEXT */
                          ))
                        ]),
                        e.createElementVNode(
                          "p",
                          dc,
                          e.toDisplayString(le.text),
                          1
                          /* TEXT */
                        )
                      ])
                    ], 8, ac))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, nc)) : e.createCommentVNode("v-if", !0)
              ], 8, tc)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "div",
                e.mergeProps({ ref_for: !0 }, he(X.id)),
                [
                  de.picking ? (e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    type: "checkbox",
                    class: "mm-seg__pick",
                    checked: de.picked.has(X.id),
                    "aria-label": P.$t("选择这段发言"),
                    "data-test": `mm-clip-pick-${X.id}`,
                    onChange: (le) => de.togglePick(X.id)
                  }, null, 40, mc)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    {
                      class: "mm-av",
                      style: e.normalizeStyle({ background: e.unref(fe)(F(X.id)).color })
                    },
                    e.toDisplayString(e.unref(fe)(F(X.id)).text),
                    5
                    /* TEXT, STYLE */
                  ),
                  e.createElementVNode("div", uc, [
                    e.createElementVNode("div", pc, [
                      e.createElementVNode(
                        "span",
                        vc,
                        e.toDisplayString(F(X.id)),
                        1
                        /* TEXT */
                      ),
                      z(X.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        kc,
                        e.toDisplayString(z(X.id)),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      oe.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["mm-play", { on: ge.value === X.id }]),
                        title: ge.value === X.id ? P.$t("暂停") : P.$t("播放这段原声"),
                        "data-test": `mm-seg-play-${X.id}`,
                        onClick: (le) => G(X.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(w(X.id))
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(je)(X.start)),
                          1
                          /* TEXT */
                        )
                      ], 10, gc)) : (e.openBlock(), e.createElementBlock(
                        "time",
                        yc,
                        e.toDisplayString(e.unref(je)(X.start)),
                        1
                        /* TEXT */
                      )),
                      j(X.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        fc,
                        e.toDisplayString(P.$t("本人")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      X.originalText !== void 0 && X.originalText !== X.text ? (e.openBlock(), e.createElementBlock("span", {
                        key: 4,
                        class: "mm-mini",
                        title: P.$t("原文：{t}", { t: X.originalText || "" })
                      }, e.toDisplayString(P.$t("已修改")), 9, $c)) : e.createCommentVNode("v-if", !0),
                      X.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                        key: 5,
                        class: "mm-mini",
                        title: P.$t("识别时是 {l}", { l: X.originalSpeakerLabel })
                      }, e.toDisplayString(P.$t("已改发言人")), 9, Nc)) : e.createCommentVNode("v-if", !0),
                      X.disputed ? (e.openBlock(), e.createElementBlock("span", {
                        key: 6,
                        class: "mm-mini warn",
                        title: X.disputed.note || "",
                        "data-test": `mm-seg-disputed-${X.id}`
                      }, e.toDisplayString(P.$t("发言人说不是本人")), 9, Vc)) : e.createCommentVNode("v-if", !0),
                      oe.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 7,
                        type: "button",
                        class: "mm-clipone",
                        disabled: !!de.busy,
                        title: P.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(je)(X.start), b: e.unref(je)(X.end) }),
                        "data-test": `mm-clip-one-${X.id}`,
                        onClick: (le) => de.exportOne(X.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(de.busy === X.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createTextVNode(
                          e.toDisplayString(P.$t("导出这段")),
                          1
                          /* TEXT */
                        )
                      ], 8, Ec)) : e.createCommentVNode("v-if", !0)
                    ]),
                    _.value === X.id && W.value ? (e.openBlock(), e.createBlock(sl, {
                      key: 0,
                      detail: l.detail,
                      "segment-id": X.id,
                      onDone: O
                    }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                    r.value === X.id && me(X.id) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.withDirectives(e.createElementVNode("textarea", {
                          "onUpdate:modelValue": te[13] || (te[13] = (le) => N.value = le),
                          class: "mm-seg__edit",
                          rows: "3",
                          "data-test": `mm-seg-edit-${X.id}`
                        }, null, 8, bc), [
                          [e.vModelText, N.value]
                        ]),
                        e.createElementVNode("div", hc, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: B.value || !N.value.trim(),
                            "data-test": `mm-seg-save-${X.id}`,
                            onClick: (le) => ve(X.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(B.value ? "ri-loader-4-line spin" : "ri-check-line")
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
                          ], 8, _c),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: te[14] || (te[14] = (le) => r.value = "")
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
                      Bc,
                      e.toDisplayString(X.text),
                      1
                      /* TEXT */
                    )),
                    K.value && X.originalText !== void 0 && X.originalText !== X.text ? (e.openBlock(), e.createElementBlock("p", {
                      key: 3,
                      class: "mm-seg__orig",
                      "data-test": `mm-seg-orig-${X.id}`
                    }, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(P.$t("转写原文")),
                        1
                        /* TEXT */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(X.originalText || P.$t("（空）")),
                        1
                        /* TEXT */
                      )
                    ], 8, wc)) : e.createCommentVNode("v-if", !0),
                    f.value === X.id && ye(X.id) ? (e.openBlock(), e.createElementBlock("div", Sc, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": te[15] || (te[15] = (le) => y.value = le),
                        type: "text",
                        placeholder: P.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                        "data-test": `mm-seg-return-note-${X.id}`
                      }, null, 8, Dc), [
                        [e.vModelText, y.value]
                      ]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm danger",
                        disabled: B.value,
                        "data-test": `mm-seg-return-ok-${X.id}`,
                        onClick: (le) => kt(X.id)
                      }, e.toDisplayString(P.$t("确认退回")), 9, Cc),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: te[16] || (te[16] = (le) => f.value = "")
                        },
                        e.toDisplayString(P.$t("取消")),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0)
                  ]),
                  r.value !== X.id && f.value !== X.id && _.value !== X.id && Q(X.id) ? (e.openBlock(), e.createElementBlock("div", Tc, [
                    ne(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-keep-${X.id}`,
                      onClick: (le) => qe(X.id)
                    }, [
                      te[25] || (te[25] = e.createElementVNode(
                        "i",
                        { class: "ri-user-follow-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(P.$t("确认就是本人")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ic)) : e.createCommentVNode("v-if", !0),
                    W.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-move-${X.id}`,
                      onClick: (le) => De(X.id)
                    }, [
                      te[26] || (te[26] = e.createElementVNode(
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
                    ], 8, Mc)) : e.createCommentVNode("v-if", !0),
                    me(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-modify-${X.id}`,
                      onClick: (le) => Z(X.id)
                    }, [
                      te[27] || (te[27] = e.createElementVNode(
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
                    ], 8, Ac)) : e.createCommentVNode("v-if", !0),
                    U(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 3,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-dispute-${X.id}`,
                      onClick: (le) => Ee(X.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(I(X.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(I(X.id) ? P.$t("撤回「不是我」") : P.$t("这段不是我")),
                        1
                        /* TEXT */
                      )
                    ], 8, zc)) : e.createCommentVNode("v-if", !0),
                    ye(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 4,
                      type: "button",
                      class: "mm-op danger",
                      "data-test": `mm-seg-return-${X.id}`,
                      onClick: (le) => ce(X.id)
                    }, e.toDisplayString(P.$t("退回给发言人")), 9, jc)) : e.createCommentVNode("v-if", !0)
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
            e.toDisplayString(P.$t("{name} 没有发言", { name: de.speakerFilter })),
            1
            /* TEXT */
          )
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Bi,
        e.toDisplayString(P.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      p.value ? (e.openBlock(), e.createElementBlock("p", Lc, [
        te[28] || (te[28] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0)
    ], 10, si));
  }
}), dl = /* @__PURE__ */ pe(Fc, [["__scopeId", "data-v-4c6420bf"]]), Mt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!Mt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
Mt.default;
const Oc = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, Pc = {
  key: 0,
  class: "mm-plan__empty"
}, Uc = { class: "mm-plan__head" }, Rc = { class: "ss-muted" }, qc = {
  key: 0,
  class: "ss-chip ok"
}, Hc = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, Kc = ["disabled"], Wc = {
  key: 1,
  class: "ss-note"
}, Gc = {
  key: 2,
  class: "ss-note"
}, xc = { class: "mm-plan__summary" }, Yc = { class: "mm-plan__sumhead" }, Jc = ["innerHTML"], Qc = {
  key: 2,
  class: "ss-muted"
}, Xc = { class: "mm-plan__sumhead" }, Zc = { class: "ss-muted" }, ed = ["aria-label"], td = ["aria-selected"], ld = { class: "n" }, nd = ["aria-selected", "data-test", "onClick"], ad = { class: "n" }, od = ["title"], sd = {
  key: 4,
  class: "mm-plan__none"
}, rd = ["data-test"], id = { class: "mm-plan__dhead" }, cd = {
  class: "mm-plan__dico",
  "aria-hidden": "true"
}, dd = { class: "ss-muted" }, md = {
  key: 0,
  class: "mm-plan__dlead"
}, ud = ["data-test", "onClick"], pd = { class: "ss-table-wrap" }, vd = {
  key: 0,
  class: "c-ops"
}, kd = { key: 0 }, gd = ["data-test"], yd = { class: "num" }, fd = { class: "wrap" }, $d = ["onUpdate:modelValue", "placeholder"], Nd = {
  key: 1,
  class: "mm-plan__title"
}, Vd = {
  key: 2,
  class: "mm-plan__from"
}, Ed = { class: "mm-plan__to" }, bd = {
  key: 0,
  class: "mm-plan__warn"
}, hd = { key: 0 }, _d = ["title"], Bd = { key: 2 }, wd = ["onUpdate:modelValue", "data-test"], Sd = {
  key: 2,
  class: "mm-plan__warn"
}, Dd = { class: "wrap" }, Cd = ["onUpdate:modelValue", "placeholder"], Td = { key: 1 }, Id = {
  key: 0,
  class: "mm-plan__ops"
}, Md = ["onUpdate:modelValue", "aria-label", "title"], Ad = { value: "" }, zd = ["value"], jd = ["title", "onClick"], Ld = {
  key: 5,
  class: "mm-plan__problems"
}, Fd = {
  key: 6,
  class: "ss-actions"
}, Od = ["disabled"], Pd = ["disabled"], Ud = ["disabled"], Rd = {
  key: 2,
  class: "ss-note danger"
}, qd = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = $e.useNotificationStore(), a = e.ref({ depts: [], people: [] }), d = e.ref([]), o = e.ref(""), m = e.ref(!1), r = e.ref(!1), N = e.ref(!1), f = e.ref([]), y = e.ref(""), _ = e.ref(""), B = ht(Date.now()), k = e.computed(() => n.detail.meeting), p = e.computed(() => k.value.plan), v = e.computed(() => k.value.status === "plan_confirm" && n.detail.my.isPlanOwner), H = e.computed(() => n.detail.my.isHost && (k.value.status === "pending_owner" || k.value.status === "plan_confirm"));
    function L(z) {
      return n.detail.names[z]?.name || a.value.people.find((c) => c.id === z)?.name || z;
    }
    function S(z) {
      return a.value.depts.find((c) => c.id === z)?.name || z || "-";
    }
    function T(z) {
      const c = n.detail.deptLeaders;
      if (c && z in c) {
        const ne = c[z];
        return ne ? { name: ne.name, remembered: !!ne.remembered } : null;
      }
      const U = a.value.depts.find((ne) => ne.id === z)?.leaderIds?.[0], I = U ? a.value.people.find((ne) => ne.id === U) : void 0;
      return I && !I.left ? { name: I.name, remembered: !1 } : null;
    }
    function A(z) {
      return T(z)?.name || "";
    }
    function R(z) {
      return z ? a.value.people.filter((c) => c.deptId === z && !c.left).map((c) => c.id) : [];
    }
    function h(z) {
      return z.assigneeId ? L(z.assigneeId) : A(z.deptId);
    }
    function $(z, c) {
      c ? z.assigneeId = c : delete z.assigneeId, m.value = !0;
    }
    function V(z) {
      return z ? k.value.decisions.findIndex((c) => c.id === z) + 1 : 0;
    }
    function E() {
      d.value = (p.value?.items || []).map((z) => ({ ...z })), o.value = p.value?.summary || "", m.value = !1, r.value = !1, N.value = !1;
    }
    e.watch(p, () => {
      m.value || E();
    }, { immediate: !0, deep: !0 });
    const M = e.computed(() => {
      const z = p.value;
      return z ? z.ownerIds?.length ? z.ownerIds : z.ownerId ? [z.ownerId] : [] : [];
    }), K = e.computed(() => M.value.map((z) => L(z)).filter(Boolean).join(t.t("、"))), J = e.computed(() => f.value.length === M.value.length && f.value.every((z) => M.value.includes(z)));
    e.watch(() => M.value.join(","), () => {
      f.value = [...M.value];
    }, { immediate: !0 });
    const W = e.computed(() => {
      const z = [];
      return d.value.length || z.push(t.t("至少保留一项任务")), d.value.forEach((c, U) => {
        const I = U + 1;
        c.deptId || z.push(t.t("第 {n} 项没有选责任部门", { n: I })), c.title.trim() || z.push(t.t("第 {n} 项没有填执行事项", { n: I })), /^\d{4}-\d{2}-\d{2}$/.test(c.due || "") || z.push(t.t("第 {n} 项没有设完成时间", { n: I })), c.deptId && !c.assigneeId && a.value.depts.length && !A(c.deptId) && z.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: I }));
      }), z;
    });
    function C(z = "") {
      d.value.push({ id: `new-${Date.now().toString(36)}-${d.value.length}`, deptId: z, title: "", standard: "", due: "" }), m.value = !0;
    }
    const b = e.ref(""), Y = e.computed(() => {
      const z = /* @__PURE__ */ new Map();
      d.value.forEach((U, I) => {
        const ne = U.deptId || "";
        let Q = z.get(ne);
        if (!Q) {
          const j = ne ? T(ne) : null;
          Q = {
            key: ne,
            name: ne ? S(ne) : t.t("未选部门"),
            lead: j ? j.remembered ? t.t("默认下发：{name}（上次选的）", { name: j.name }) : t.t("默认下发：{name}", { name: j.name }) : t.t("没有默认下发人，请逐项选人"),
            warn: !1,
            rows: []
          }, z.set(ne, Q);
        }
        Q.rows.push({ x: U, i: I }), (!U.deptId || !U.title.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(U.due || "") || !U.assigneeId && a.value.depts.length && !A(U.deptId)) && (Q.warn = !0);
      });
      const c = [...z.values()];
      return [...c.filter((U) => U.key), ...c.filter((U) => !U.key)];
    }), oe = e.computed(() => b.value ? Y.value.filter((z) => (z.key || "-") === b.value) : Y.value);
    e.watch(Y, (z) => {
      b.value && !z.some((c) => (c.key || "-") === b.value) && (b.value = "");
    });
    function de(z) {
      d.value.splice(z, 1), m.value = !0;
    }
    async function ie() {
      if (!(!f.value.length || y.value)) {
        y.value = "owner", _.value = "";
        try {
          const z = [...f.value];
          await ae("meeting.plan.owner", { id: k.value.id, ownerIds: z }), u.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: z.map((c) => L(c)).join(t.t("、")) })), i("changed");
        } catch (z) {
          _.value = se.errorMessage(z);
        } finally {
          y.value = "";
        }
      }
    }
    async function ee(z = !1) {
      if (N.value = !0, W.value.length)
        return _.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      y.value = "save", _.value = "";
      try {
        return await ae("meeting.plan.save", { id: k.value.id, items: d.value.map((c) => ({ ...c, title: c.title.trim(), standard: c.standard.trim() })), summary: o.value }), m.value = !1, r.value = !1, z || u.success(t.t("方案已保存")), i("changed"), !0;
      } catch (c) {
        return _.value = se.errorMessage(c), !1;
      } finally {
        y.value = "";
      }
    }
    async function F() {
      if (N.value = !0, W.value.length) {
        _.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (await He(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: d.value.length })) && !(m.value && !await ee(!0))) {
        y.value = "confirm", _.value = "";
        try {
          await ae("meeting.plan.confirm", { id: k.value.id }), u.success(t.t("方案已确认，任务已下发")), i("changed");
        } catch (z) {
          _.value = se.errorMessage(z);
        } finally {
          y.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        a.value = await Je();
      } catch (z) {
        _.value = se.errorMessage(z);
      }
    }), (z, c) => (e.openBlock(), e.createElementBlock("section", Oc, [
      p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", Uc, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(z.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Rc,
              e.toDisplayString(z.$t("生成于 {t}", { t: e.unref(Pe)(p.value.generatedAt) })),
              1
              /* TEXT */
            ),
            c[11] || (c[11] = e.createElementVNode(
              "span",
              { class: "mm-grow" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["ss-chip", M.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(M.value.length ? z.$t("任务负责人：{name}", { name: K.value }) : z.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            p.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              qc,
              e.toDisplayString(z.$t("{t} 已确认", { t: e.unref(Pe)(p.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          H.value ? (e.openBlock(), e.createElementBlock("div", Hc, [
            c[12] || (c[12] = e.createElementVNode(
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
              e.toDisplayString(k.value.status === "pending_owner" ? z.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : z.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(vt, {
              values: f.value,
              "onUpdate:values": c[0] || (c[0] = (U) => f.value = U),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: a.value,
              "aria-label": z.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !f.value.length || J.value || !!y.value,
              "data-test": "mm-plan-owner-save",
              onClick: ie
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(y.value === "owner" ? "ri-loader-4-line spin" : "ri-check-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(z.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, Kc)
          ])) : k.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", Wc, [
            c[13] || (c[13] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(z.$t("等待主持人 {name} 指定任务负责人", { name: L(k.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : k.value.status === "plan_confirm" && !l.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", Gc, [
            c[14] || (c[14] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(z.$t("等待任务负责人 {name} 确认方案", { name: K.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 方案概述 "),
          e.createElementVNode("div", xc, [
            e.createElementVNode("div", Yc, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(z.$t("方案概述")),
                1
                /* TEXT */
              ),
              v.value && !r.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: c[1] || (c[1] = (U) => r.value = !0)
                },
                e.toDisplayString(z.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            r.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": c[2] || (c[2] = (U) => o.value = U),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: c[3] || (c[3] = (U) => m.value = !0)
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
                  innerHTML: e.unref(Mt.renderMarkdown)(o.value)
                }, null, 8, Jc)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              Qc,
              e.toDisplayString(z.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", Xc, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(z.$t("任务清单 · {n} 项", { n: d.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Zc,
              e.toDisplayString(z.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，部门没有负责人时默认是上次给这个部门选的人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createCommentVNode(`
        按部门切换（2026-12-05 用户要的样式）：上面一排部门标签（「全部」+ 方案里出现的每个部门，带件数；有没填完的标橙点），
        下面每个部门一张卡片（部门名 + 默认下发给谁）。「全部」时各部门卡片依次排开，点某个部门只看它。
        行号、行里的输入框、下发给、换部门的下拉都还在原来的 data-test 上（按方案里的总序号），保存 / 确认的逻辑不变。
      `),
          d.value.length ? (e.openBlock(), e.createElementBlock("div", {
            key: 3,
            class: "mm-plan__dtabs",
            role: "tablist",
            "aria-label": z.$t("按部门查看"),
            "data-test": "mm-plan-depts"
          }, [
            e.createElementVNode("button", {
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-plan__dtab", { on: !b.value }]),
              "aria-selected": !b.value,
              "data-test": "mm-plan-dtab-all",
              onClick: c[4] || (c[4] = (U) => b.value = "")
            }, [
              e.createTextVNode(
                e.toDisplayString(z.$t("全部")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                ld,
                e.toDisplayString(d.value.length),
                1
                /* TEXT */
              )
            ], 10, td),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(Y.value, (U) => (e.openBlock(), e.createElementBlock("button", {
                key: U.key || "-",
                type: "button",
                role: "tab",
                class: e.normalizeClass(["mm-plan__dtab", { on: b.value === (U.key || "-") }]),
                "aria-selected": b.value === (U.key || "-"),
                "data-test": `mm-plan-dtab-${U.key || "none"}`,
                onClick: (I) => b.value = U.key || "-"
              }, [
                e.createTextVNode(
                  e.toDisplayString(U.name),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  ad,
                  e.toDisplayString(U.rows.length),
                  1
                  /* TEXT */
                ),
                v.value && U.warn ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "dot",
                  title: z.$t("这个部门还有没填完的任务")
                }, null, 8, od)) : e.createCommentVNode("v-if", !0)
              ], 10, nd))),
              128
              /* KEYED_FRAGMENT */
            ))
          ], 8, ed)) : e.createCommentVNode("v-if", !0),
          d.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            sd,
            e.toDisplayString(z.$t("AI 没有从决议里拆出任务")),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(oe.value, (U) => (e.openBlock(), e.createElementBlock("section", {
              key: U.key || "-",
              class: "mm-plan__dcard",
              "data-test": `mm-plan-dept-${U.key || "none"}`
            }, [
              e.createElementVNode("header", id, [
                e.createElementVNode(
                  "span",
                  cd,
                  e.toDisplayString(U.name.slice(0, 1)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(U.name),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  dd,
                  e.toDisplayString(z.$t("{n} 项", { n: U.rows.length })),
                  1
                  /* TEXT */
                ),
                c[16] || (c[16] = e.createElementVNode(
                  "span",
                  { class: "mm-grow" },
                  null,
                  -1
                  /* CACHED */
                )),
                U.key ? (e.openBlock(), e.createElementBlock(
                  "span",
                  md,
                  e.toDisplayString(U.lead),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                v.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-link",
                  "data-test": `mm-plan-add-${U.key || "none"}`,
                  onClick: (I) => C(U.key)
                }, [
                  c[15] || (c[15] = e.createElementVNode(
                    "i",
                    { class: "ri-add-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(z.$t("加一项")),
                    1
                    /* TEXT */
                  )
                ], 8, ud)) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("div", pd, [
                e.createElementVNode(
                  "table",
                  {
                    class: e.normalizeClass(["ss-table mm-plan__table", { edit: v.value }])
                  },
                  [
                    e.createElementVNode("colgroup", null, [
                      c[17] || (c[17] = e.createElementVNode(
                        "col",
                        { class: "c-no" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      c[18] || (c[18] = e.createElementVNode(
                        "col",
                        null,
                        null,
                        -1
                        /* CACHED */
                      )),
                      c[19] || (c[19] = e.createElementVNode(
                        "col",
                        { class: "c-to" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      c[20] || (c[20] = e.createElementVNode(
                        "col",
                        { class: "c-due" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      c[21] || (c[21] = e.createElementVNode(
                        "col",
                        null,
                        null,
                        -1
                        /* CACHED */
                      )),
                      v.value ? (e.openBlock(), e.createElementBlock("col", vd)) : e.createCommentVNode("v-if", !0)
                    ]),
                    e.createElementVNode("thead", null, [
                      e.createElementVNode("tr", null, [
                        c[22] || (c[22] = e.createElementVNode(
                          "th",
                          null,
                          "#",
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(z.$t("执行事项")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(z.$t("下发给")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(z.$t("完成时间")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(z.$t("交付标准")),
                          1
                          /* TEXT */
                        ),
                        v.value ? (e.openBlock(), e.createElementBlock("th", kd)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    e.createElementVNode("tbody", null, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(U.rows, (I) => (e.openBlock(), e.createElementBlock("tr", {
                          key: I.x.id,
                          "data-test": `mm-plan-item-${I.i}`
                        }, [
                          e.createElementVNode(
                            "td",
                            yd,
                            e.toDisplayString(I.i + 1),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("td", fd, [
                            v.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                              key: 0,
                              "onUpdate:modelValue": (ne) => I.x.title = ne,
                              type: "text",
                              class: "wide",
                              placeholder: z.$t("执行事项"),
                              onInput: c[5] || (c[5] = (ne) => m.value = !0)
                            }, null, 40, $d)), [
                              [e.vModelText, I.x.title]
                            ]) : (e.openBlock(), e.createElementBlock(
                              "span",
                              Nd,
                              e.toDisplayString(I.x.title),
                              1
                              /* TEXT */
                            )),
                            V(I.x.decisionId) ? (e.openBlock(), e.createElementBlock(
                              "small",
                              Vd,
                              e.toDisplayString(z.$t("来自决议 {n}", { n: V(I.x.decisionId) })),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("td", Ed, [
                            v.value ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 0 },
                              [
                                e.createCommentVNode(" 不选 = 部门默认下发人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                                e.createVNode(vt, {
                                  "model-value": I.x.assigneeId || "",
                                  people: a.value,
                                  pinned: R(I.x.deptId),
                                  "pinned-label": z.$t("本部门"),
                                  placeholder: T(I.x.deptId) ? T(I.x.deptId).remembered ? z.$t("默认：{name}（上次选的）", { name: T(I.x.deptId).name }) : z.$t("默认：{name}", { name: T(I.x.deptId).name }) : z.$t("选择下发给谁"),
                                  "aria-label": z.$t("下发给"),
                                  clearable: "",
                                  "data-test": `mm-plan-to-${I.i}`,
                                  "onUpdate:modelValue": (ne) => $(I.x, ne)
                                }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                                I.x.deptId && !I.x.assigneeId && !A(I.x.deptId) && a.value.depts.length ? (e.openBlock(), e.createElementBlock(
                                  "small",
                                  bd,
                                  e.toDisplayString(z.$t("部门没有负责人，请选人")),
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
                                h(I.x) ? (e.openBlock(), e.createElementBlock(
                                  "span",
                                  hd,
                                  e.toDisplayString(h(I.x)),
                                  1
                                  /* TEXT */
                                )) : I.x.deptId ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 1,
                                  class: "mm-plan__warn",
                                  title: z.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                                }, e.toDisplayString(z.$t("部门没有负责人")), 9, _d)) : (e.openBlock(), e.createElementBlock("span", Bd, "-"))
                              ],
                              64
                              /* STABLE_FRAGMENT */
                            ))
                          ]),
                          e.createElementVNode("td", null, [
                            v.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                              key: 0,
                              "onUpdate:modelValue": (ne) => I.x.due = ne,
                              type: "date",
                              "data-test": `mm-plan-due-${I.i}`,
                              onChange: c[6] || (c[6] = (ne) => m.value = !0)
                            }, null, 40, wd)), [
                              [e.vModelText, I.x.due]
                            ]) : (e.openBlock(), e.createElementBlock(
                              "span",
                              {
                                key: 1,
                                class: e.normalizeClass(["mm-plan__due", { late: I.x.due && I.x.due < e.unref(B) }])
                              },
                              e.toDisplayString(I.x.due || "-"),
                              3
                              /* TEXT, CLASS */
                            )),
                            v.value && I.x.due && I.x.due < e.unref(B) ? (e.openBlock(), e.createElementBlock(
                              "small",
                              Sd,
                              e.toDisplayString(z.$t("早于今天")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("td", Dd, [
                            v.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                              key: 0,
                              "onUpdate:modelValue": (ne) => I.x.standard = ne,
                              type: "text",
                              class: "wide",
                              placeholder: z.$t("交付标准"),
                              onInput: c[7] || (c[7] = (ne) => m.value = !0)
                            }, null, 40, Cd)), [
                              [e.vModelText, I.x.standard]
                            ]) : (e.openBlock(), e.createElementBlock(
                              "span",
                              Td,
                              e.toDisplayString(I.x.standard || "-"),
                              1
                              /* TEXT */
                            ))
                          ]),
                          v.value ? (e.openBlock(), e.createElementBlock("td", Id, [
                            e.createCommentVNode(" 换部门：这一项会挪到对应部门的卡片里 "),
                            e.withDirectives(e.createElementVNode("select", {
                              "onUpdate:modelValue": (ne) => I.x.deptId = ne,
                              "aria-label": z.$t("责任部门"),
                              title: z.$t("换部门"),
                              onChange: c[8] || (c[8] = (ne) => m.value = !0)
                            }, [
                              e.createElementVNode(
                                "option",
                                Ad,
                                e.toDisplayString(z.$t("选择部门")),
                                1
                                /* TEXT */
                              ),
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(a.value.depts, (ne) => (e.openBlock(), e.createElementBlock("option", {
                                  key: ne.id,
                                  value: ne.id
                                }, e.toDisplayString(ne.name), 9, zd))),
                                128
                                /* KEYED_FRAGMENT */
                              ))
                            ], 40, Md), [
                              [e.vModelSelect, I.x.deptId]
                            ]),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link mm-plan__del",
                              title: z.$t("删除这项任务"),
                              onClick: (ne) => de(I.i)
                            }, [...c[23] || (c[23] = [
                              e.createElementVNode(
                                "i",
                                { class: "ri-delete-bin-line" },
                                null,
                                -1
                                /* CACHED */
                              )
                            ])], 8, jd)
                          ])) : e.createCommentVNode("v-if", !0)
                        ], 8, gd))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])
                  ],
                  2
                  /* CLASS */
                )
              ])
            ], 8, rd))),
            128
            /* KEYED_FRAGMENT */
          )),
          v.value && W.value.length && N.value ? (e.openBlock(), e.createElementBlock("ul", Ld, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(W.value, (U) => (e.openBlock(), e.createElementBlock(
                "li",
                { key: U },
                e.toDisplayString(U),
                1
                /* TEXT */
              ))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : e.createCommentVNode("v-if", !0),
          v.value ? (e.openBlock(), e.createElementBlock("div", Fd, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: c[9] || (c[9] = (U) => C(b.value && b.value !== "-" ? b.value : ""))
            }, [
              c[24] || (c[24] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(z.$t("添加任务")),
                1
                /* TEXT */
              )
            ]),
            c[25] || (c[25] = e.createElementVNode(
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
              disabled: !!y.value,
              "data-test": "mm-plan-save",
              onClick: c[10] || (c[10] = (U) => ee())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(y.value === "save" ? "ri-loader-4-line spin" : "ri-save-3-line")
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
            ], 8, Od)) : e.createCommentVNode("v-if", !0),
            m.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!y.value,
              onClick: E
            }, e.toDisplayString(z.$t("放弃修改")), 9, Pd)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!y.value,
              "data-test": "mm-plan-confirm",
              onClick: F
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(y.value === "confirm" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(z.$t("确认方案并下发")),
                1
                /* TEXT */
              )
            ], 8, Ud)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Pc,
        e.toDisplayString(z.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      _.value ? (e.openBlock(), e.createElementBlock("p", Rd, [
        c[26] || (c[26] = e.createElementVNode(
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
      ])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Hd = /* @__PURE__ */ pe(qd, [["__scopeId", "data-v-c08a4664"]]), Kd = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, Wd = {
  key: 0,
  class: "ss-note danger"
}, Gd = {
  key: 1,
  class: "ss-note"
}, xd = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, Yd = { class: "mm-dt__titlerow" }, Jd = { class: "mm-steps" }, Qd = ["data-test"], Xd = {
  key: 0,
  class: "mm-dt__procline"
}, Zd = { class: "mm-dt__procbar" }, em = { class: "mm-dt__inforow" }, tm = { class: "mm-dt__info" }, lm = { key: 0 }, nm = {
  class: "mm-dt__people",
  "data-test": "mm-meeting-attendees"
}, am = { class: "mm-dt__plabel" }, om = { key: 0 }, sm = ["aria-label"], rm = ["title"], im = ["title"], cm = {
  key: 0,
  class: "ss-note warn"
}, dm = { class: "mm-banner__icon" }, mm = { class: "mm-banner__text" }, um = { key: 0 }, pm = {
  key: 0,
  class: "mm-banner__ops"
}, vm = ["disabled", "data-test", "onClick"], km = {
  key: 0,
  class: "ri-loader-4-line spin"
}, gm = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, ym = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, fm = {
  key: 5,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, $m = {
  key: 6,
  class: "ss-note",
  role: "status",
  "aria-live": "polite",
  "data-test": "mm-busy-note"
}, Nm = {
  key: 7,
  class: "ss-note danger"
}, Vm = {
  class: "mm-dt__tabs",
  role: "tablist"
}, Em = ["aria-selected", "data-test", "onClick"], bm = {
  key: 0,
  class: "mm-dt__extra"
}, hm = { class: "mm-dt__grid" }, _m = { class: "mm-dt__main" }, Bm = { class: "mm-dt__sub" }, wm = {
  key: 0,
  class: "ss-muted"
}, Sm = {
  key: 0,
  class: "mm-dt__empty"
}, Dm = {
  key: 1,
  class: "ss-table-wrap"
}, Cm = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, Tm = { class: "num" }, Im = ["data-test"], Mm = { class: "mm-person" }, Am = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, zm = { class: "num" }, jm = ["title"], Lm = {
  key: 1,
  class: "ss-chip ok"
}, Fm = ["title"], Om = {
  key: 3,
  class: "ss-chip warn"
}, Pm = {
  key: 4,
  class: "mm-dt__note"
}, Um = {
  key: 5,
  class: "mm-dt__note"
}, Rm = {
  key: 6,
  class: "mm-dt__proxy"
}, qm = ["disabled", "data-test", "onClick"], Hm = ["disabled", "data-test", "onClick"], Km = {
  key: 2,
  class: "ss-muted"
}, Wm = { class: "mm-dt__sub mm-dt__sub--gap" }, Gm = {
  key: 3,
  class: "mm-dt__empty"
}, xm = { class: "mm-dt__sub" }, Ym = ["disabled"], Jm = ["disabled"], Qm = ["disabled", "title"], Xm = {
  key: 0,
  class: "mm-dt__empty"
}, Zm = {
  key: 1,
  class: "ss-table-wrap"
}, eu = { class: "ss-table" }, tu = { class: "num" }, lu = { class: "num" }, nu = ["disabled", "data-test", "onClick"], au = {
  key: 1,
  class: "ss-muted"
}, ou = { class: "mm-dt__sub" }, su = {
  key: 0,
  class: "ss-muted"
}, ru = ["disabled"], iu = {
  key: 2,
  class: "ss-note danger"
}, cu = {
  key: 3,
  class: "mm-dt__empty"
}, du = {
  key: 4,
  class: "mm-log"
}, mu = {
  key: 0,
  class: "mm-dt__empty"
}, uu = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, pu = ["onClick"], vu = { class: "mm-tasks__main" }, ku = { class: "mm-tasks__bar" }, gu = { class: "mm-tasks__pct" }, yu = {
  key: 0,
  class: "ss-chip bad"
}, ml = 12, fu = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role"],
  setup(l, { expose: s, emit: n }) {
    const i = l, u = n, a = $e.useNotificationStore(), d = Me.useDialog(), o = e.ref(null), m = e.ref(""), r = e.ref(""), N = {
      generate: t.t("AI 正在按纪要拆解执行方案，通常要半分钟左右"),
      approve: t.t("正在定稿并通知参会人"),
      pick: t.t("正在上传文件"),
      reprocess: t.t("正在准备重新转写"),
      retry: t.t("正在重新开始处理"),
      exportAudio: t.t("正在导出录音")
    }, f = e.ref(0);
    let y = null;
    e.watch(r, (g) => {
      if (y && clearInterval(y), y = null, f.value = 0, !g) return;
      const w = Date.now();
      y = setInterval(() => {
        f.value = Math.floor((Date.now() - w) / 1e3);
      }, 1e3);
    });
    const _ = e.computed(() => {
      const g = r.value ? N[r.value] : "";
      return g && f.value >= 2 ? t.t("{text}…已等 {n} 秒", { text: g, n: f.value }) : "";
    }), B = e.ref("minutes"), k = e.ref(""), p = e.ref(0), v = e.ref(null), H = e.ref(Date.now()), L = e.ref(0), S = e.computed(() => o.value?.meeting), T = e.computed(() => ke.value?.me?.person?.id), A = e.computed(() => ke.value?.settings?.confirmTimeoutHours ?? 24), R = e.computed(() => ql(S.value.status)), h = e.computed(() => _t[S.value.status] || "muted"), $ = e.computed(() => {
      const g = S.value.status;
      return g === "pending_confirm" && o.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: o.value.confirm.done, b: o.value.confirm.total }) : Tt[g];
    }), V = e.computed(() => v.value?.stage || S.value.process?.stage || "extract"), E = e.computed(() => Math.max(0, Math.min(100, Math.round(v.value?.progress ?? S.value.process?.progress ?? 0)))), M = e.computed(() => S.value.confirmations.find((g) => g.personId === T.value)), K = e.computed(() => S.value.files.some((g) => (g.kind === "audio" || g.kind === "video") && !!g.path)), J = e.computed(() => !!o.value?.my.isHost && o.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(S.value.status) && K.value), W = (g) => g && o.value?.names[g]?.name || "", C = e.computed(() => {
      const g = [...new Set(S.value.files.map((w) => w.kind))].map((w) => Xt[w]).join(" / ");
      return g ? `${jt[S.value.source]} ${g}` : jt[S.value.source];
    }), b = e.computed(() => {
      const g = S.value.attendeeIds;
      return [...g.filter((w) => w === S.value.hostId), ...g.filter((w) => w !== S.value.hostId)];
    }), Y = e.computed(() => b.value.length > ml ? b.value.slice(0, ml - 1) : b.value), oe = e.computed(() => b.value.slice(Y.value.length)), de = e.computed(() => {
      const g = o.value?.confirm;
      return g?.total ? g.done >= g.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: g.done, b: g.total }) : "";
    });
    function ie(g) {
      return !!o.value?.my.isHost && o.value.projectStatus === "active" && S.value.status === "pending_confirm" && g.status === "pending" && !!o.value.names[g.personId]?.left;
    }
    const ee = e.computed(() => {
      const g = o.value;
      if (!g?.my.isHost || g.projectStatus !== "active" || g.meeting.status !== "pending_confirm") return "";
      const w = g.meeting.confirmations.filter((G) => G.status === "pending" && g.names[G.personId]?.left).map((G) => W(G.personId));
      return w.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: w.join(t.t("、")) }) : "";
    }), F = e.computed(() => {
      const g = o.value, w = g?.disputes || 0;
      return !w || !g ? "" : g.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: w }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: w });
    }), z = e.computed(() => {
      const g = o.value?.meeting.process;
      return !g?.restoredAt || o.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: be(g.error, t.t("未知原因")) });
    });
    function c(g) {
      return S.value.segments.filter((w) => Ye(S.value, w.speakerLabel) === g).length;
    }
    function U(g) {
      return g.objection ? "warn" : g.status === "done" ? "ok" : g.status === "cancelled" ? "muted" : g.status === "to_accept" ? "brand" : "muted";
    }
    const I = e.computed(() => {
      if (!o.value) return [];
      const g = o.value.confirm, w = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: g?.total ? `${g.done}/${g.total}` : "" },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (S.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(S.value.status)) && w.push({ key: "plan", title: t.t("执行方案") }), (S.value.status === "dispatched" || o.value?.tasks.length) && w.push({ key: "tasks", title: t.t("关联任务"), extra: o.value?.tasks.length ? String(o.value.tasks.length) : "" }), w;
    });
    e.watch(I, (g) => {
      g.length && !g.some((w) => w.key === B.value) && (B.value = "minutes");
    });
    const ne = e.ref(!1), Q = e.computed(() => !!o.value && o.value.my.isHost && o.value.projectStatus === "active" && (o.value.meeting.status === "pending_confirm" || o.value.meeting.status === "pending_review"));
    e.watch(() => o.value?.meeting.status, (g, w) => {
      !ne.value || !w || g === w || (w === "pending_assign" || !(g === "pending_confirm" || g === "pending_review")) && (ne.value = !1);
    }), e.watch(() => i.meetingId, () => {
      ne.value = !1;
    });
    const j = e.computed(() => {
      const g = D.value;
      return !g || !Q.value ? g : { ...g, actions: [...g.actions, { key: "openSpeakers", label: t.t("更正发言人"), kind: "plain" }] };
    }), D = e.computed(() => {
      const g = o.value;
      if (!g) return null;
      const w = g.meeting, G = g.my, ue = W(w.hostId), De = g.projectStatus !== "active", O = (ce, ve, Ee = "primary") => De ? [] : [{ key: ce, label: ve, kind: Ee }], Z = (ce, ve) => ({ tone: "muted", icon: "ri-time-line", title: ce, desc: ve, actions: [] });
      switch (w.status) {
        case "pending_upload":
          return G.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: O("pick", t.t("选择文件")) } : Z(t.t("等待主持人 {name} 上传会议文件", { name: ue }));
        case "processing": {
          const ce = g.queue?.ahead || 0, ve = G.isHost && g.can?.cancel ? O("cancel", t.t("取消处理"), "plain") : [];
          return w.process?.queued || ce > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, ce) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: ve } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: ot[V.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: ve };
        }
        case "failed":
          return G.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: be(w.process?.error), actions: O("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: ue }), desc: be(w.process?.error), actions: [] };
        case "pending_assign": {
          const ce = w.speakers.filter((ve) => !ve.personId && !ve.kind).length;
          return G.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ce }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: O("openSpeakers", t.t("指认发言人")) } : Z(t.t("等待主持人 {name} 指认发言人", { name: ue }));
        }
        case "pending_confirm": {
          const ce = g.confirm;
          if (M.value?.status === "pending") {
            const ve = w.segments.filter((qe) => G.myLabels.includes(qe.speakerLabel) || Ye(w, qe.speakerLabel) === T.value).length, Ee = M.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: M.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: Ee ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: ve }), desc: Ee || t.t("在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」"), actions: O("confirm", t.t("确认我的发言")) };
          }
          return M.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ce.done, b: ce.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ce.done, b: ce.total }), desc: G.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: B.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return G.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: g.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: O("approve", t.t("审核通过")) } : Z(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: ue }));
        case "finalized":
          return G.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: w.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: w.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: De ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : Z(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: ue }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: w.finalizedAt ? t.t("纪要于 {t} 定稿", { t: Pe(w.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return G.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: B.value === "plan" ? [] : O("goPlan", t.t("去指定")) } : Z(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: ue }));
        case "plan_confirm":
          return G.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: B.value === "plan" ? [] : O("goPlan", t.t("去确认方案")) } : Z(t.t("等待任务负责人 {name} 确认方案", { name: (w.plan?.ownerIds?.length ? w.plan.ownerIds : w.plan?.ownerId ? [w.plan.ownerId] : []).map((ce) => W(ce)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: g.tasks.length || w.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: B.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function x() {
      const g = i.meetingId;
      try {
        const w = await ae("meeting.get", { id: g });
        if (g !== i.meetingId) return;
        o.value = w, m.value = "", w?.meeting?.status !== "processing" && (v.value = null);
      } catch (w) {
        m.value = se.errorMessage(w);
      }
    }
    function re() {
      x(), u("changed");
    }
    let me = null;
    function ye() {
      me && clearTimeout(me), me = setTimeout(() => {
        me = null, x();
      }, 300);
    }
    async function he(g) {
      if (!(!o.value || r.value)) {
        r.value = "exportAudio", m.value = "";
        try {
          const w = await ae("meeting.exportAudio", { id: o.value.meeting.id, ...g ? { fileId: g } : {} });
          w && a.success(t.t("已导出：{name}", { name: w.name }));
        } catch (w) {
          m.value = se.errorMessage(w), a.error(se.errorMessage(w));
        } finally {
          r.value = "";
        }
      }
    }
    async function Ve(g) {
      r.value = "approve", m.value = "", B.value = "minutes";
      try {
        const w = await ae("meeting.minutes.reorganize", { id: g });
        a.success(w?.note || t.t("纪要已重新整理，请核对后再审核通过")), await x(), u("changed");
      } catch (w) {
        m.value = se.errorMessage(w), a.error(se.errorMessage(w));
      } finally {
        r.value = "";
      }
    }
    async function Se(g) {
      if (g === "goPlan") {
        B.value = "plan";
        return;
      }
      if (g === "goTasks") {
        B.value = "tasks";
        return;
      }
      if (g === "openSpeakers") {
        ne.value = !0;
        return;
      }
      if (g === "goConfirm") {
        Be("confirm");
        return;
      }
      if (!o.value || r.value) return;
      const w = o.value.meeting.id, G = o.value.my.confirmRev;
      if (g === "approve") {
        if (o.value.meeting.minutesStale) {
          const ue = await To();
          if (ue === null) return;
          if (ue === "reorganize") {
            await Ve(w);
            return;
          }
        } else if (!await He(t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) return;
      }
      if (!(g === "none" && !await He(t.t("确定无需生成任务？会议将直接结束。"))) && !(g === "reprocess" && !await He(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(g === "cancel" && !await He(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        r.value = g, m.value = "";
        try {
          g === "pick" ? await ae("meeting.pickFiles", { id: w }) && a.success(t.t("文件已上传，开始处理")) : g === "retry" ? await ae("meeting.retry", { id: w }) : g === "reprocess" ? (await ae("meeting.reprocess", { id: w }), a.success(t.t("已开始重新转写"))) : g === "cancel" ? (await ae("meeting.process.cancel", { id: w }), a.success(t.t("已取消处理"))) : g === "confirm" ? (await ae("meeting.confirm", { id: w, ...typeof G == "number" ? { rev: G } : {} }), a.success(t.t("已确认你的发言"))) : g === "approve" ? (await ae("meeting.review.approve", { id: w }), a.success(t.t("纪要已定稿，已通知参会人"))) : g === "generate" ? (await ae("meeting.decide", { id: w, decision: "generate" }), a.success(t.t("执行方案已生成，下一步指定任务负责人")), B.value = "plan") : g === "none" && await ae("meeting.decide", { id: w, decision: "none" }), await x(), u("changed");
        } catch (ue) {
          if (m.value = se.errorMessage(ue), a.error(se.errorMessage(ue)), g === "confirm") {
            const De = se.errorMessage(ue);
            x().then(() => {
              m.value = De;
            });
          }
        } finally {
          r.value = "";
        }
      }
    }
    async function ge(g, w) {
      if (!o.value || r.value) return;
      const G = W(g), ue = await d.prompt({
        title: w === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: w === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: G }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: G }),
        confirmLabel: w === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (ue !== null) {
        r.value = "proxy", m.value = "";
        try {
          await ae("meeting.confirm.proxy", { id: o.value.meeting.id, personId: g, mode: w, note: ue.trim() }), a.success(w === "skip" ? t.t("已跳过 {name}", { name: G }) : t.t("已代 {name} 确认", { name: G })), await x(), u("changed");
        } catch (De) {
          m.value = se.errorMessage(De);
        } finally {
          r.value = "";
        }
      }
    }
    let Te = !1, Ie = !1;
    e.watch(() => i.focus?.seq, () => {
      const g = i.focus;
      if (!g) return;
      const w = ["minutes", "confirm", "files", "plan", "tasks"], G = (De) => De === "transcript" ? "confirm" : De && w.includes(De) ? De : null, ue = G(g.tab) ?? G(g.anchor);
      ue && (B.value = ue, Te = !0), g.anchor && !G(g.anchor) && (B.value = "confirm", Te = !0, k.value = g.anchor, p.value = g.seq);
    }, { immediate: !0 }), e.watch(o, (g) => {
      !g || Ie || (Ie = !0, !Te && (B.value = g.meeting.status === "pending_confirm" && M.value?.status === "pending" ? "confirm" : "minutes"));
    }), e.watch(() => i.meetingId, () => {
      Ie = !1, Te = !1;
    });
    function Be(g) {
      B.value = g, Te = !0;
    }
    e.watch(() => rn(o.value, T.value), (g) => {
      g && u("role", g);
    }, { immediate: !0 });
    let we = null;
    e.watch(() => o.value?.meeting.status === "processing", (g) => {
      g && !we && (we = setInterval(() => {
        H.value = Date.now();
      }, 1e3)), !g && we && (clearInterval(we), we = null);
    }, { immediate: !0 });
    let q = null;
    return e.onMounted(() => {
      x(), q = Re((g) => {
        if (g?.type === "changed") {
          (g.scope === "all" || g.scope === "meeting" && (!g.id || g.id === i.meetingId)) && ye();
          return;
        }
        g?.type !== "process" || g.meetingId !== i.meetingId || (v.value = { stage: g.stage, progress: g.progress, text: g.text, at: Date.now() }, H.value = Date.now(), (g.stage === "done" || o.value && o.value.meeting.status !== "processing") && x());
      });
    }), e.onBeforeUnmount(() => {
      q?.(), me && clearTimeout(me), we && clearInterval(we), y && clearInterval(y);
    }), s({ refresh: x }), (g, w) => (e.openBlock(), e.createElementBlock("section", Kd, [
      m.value && !o.value ? (e.openBlock(), e.createElementBlock("p", Wd, [
        w[8] || (w[8] = e.createElementVNode(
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
            onClick: x
          },
          e.toDisplayString(g.$t("重试")),
          1
          /* TEXT */
        )
      ])) : o.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Gd, [
        w[9] || (w[9] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(g.$t("正在加载会议…")),
          1
          /* TEXT */
        )
      ])),
      o.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） "),
          e.createElementVNode("div", xd, [
            e.createElementVNode("div", Yd, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(S.value.title),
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
              w[11] || (w[11] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", Jd, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(gl), (G, ue) => (e.openBlock(), e.createElementBlock("li", {
                    key: G.key,
                    class: e.normalizeClass({ done: ue < R.value || S.value.status === "dispatched" && ue === R.value, cur: ue === R.value && S.value.status !== "dispatched", bad: ue === R.value && S.value.status === "failed" }),
                    "data-test": `mm-step-${G.key}`
                  }, [
                    w[10] || (w[10] = e.createElementVNode(
                      "i",
                      { class: "mm-steps__dot" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(G.label),
                      1
                      /* TEXT */
                    )
                  ], 10, Qd))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            S.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", Xd, [
              e.createElementVNode("span", Zd, [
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
                e.toDisplayString(g.$t("处理中 · {stage} {p}%", { stage: e.unref(ot)[V.value], p: E.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("div", em, [
            e.createElementVNode("p", tm, [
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
                e.toDisplayString(e.unref(Pe)(S.value.time)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.$t("主持人 {name}", { name: W(S.value.hostId) })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(C.value),
                1
                /* TEXT */
              ),
              S.value.durationSec ? (e.openBlock(), e.createElementBlock(
                "span",
                lm,
                e.toDisplayString(e.unref(Jl)(S.value.durationSec)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 参会人（2026-12-02 从右栏挪到基本信息这一行）：主持人排第一、带圈；多了收成「+N」 "),
            e.createElementVNode("div", nm, [
              e.createElementVNode("span", am, [
                e.createTextVNode(
                  e.toDisplayString(g.$t("参会人 {n}", { n: S.value.attendeeIds.length })),
                  1
                  /* TEXT */
                ),
                de.value ? (e.openBlock(), e.createElementBlock(
                  "small",
                  om,
                  " · " + e.toDisplayString(de.value),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", {
                class: "mm-avatars",
                role: "list",
                "aria-label": g.$t("参会人")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Y.value, (G) => (e.openBlock(), e.createElementBlock("span", {
                    key: G,
                    role: "listitem",
                    class: e.normalizeClass(["mm-av sm", { host: G === S.value.hostId }]),
                    style: e.normalizeStyle({ background: e.unref(fe)(W(G)).color }),
                    title: G === S.value.hostId ? g.$t("{name}（主持人）", { name: W(G) }) : W(G)
                  }, e.toDisplayString(e.unref(fe)(W(G)).text), 15, rm))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                oe.value.length ? (e.openBlock(), e.createElementBlock("span", {
                  key: 0,
                  role: "listitem",
                  class: "mm-av sm more",
                  title: oe.value.map((G) => W(G)).join(e.unref(t.t)("、")),
                  "data-test": "mm-meeting-attendees-more"
                }, "+" + e.toDisplayString(oe.value.length), 9, im)) : e.createCommentVNode("v-if", !0)
              ], 8, sm)
            ])
          ]),
          o.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", cm, [
            w[12] || (w[12] = e.createElementVNode(
              "i",
              { class: "ri-lock-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(o.value.projectStatus === "archived" ? g.$t("项目已归档，会议只读") : g.$t("项目结项中，会议只读")),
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
              e.createElementVNode("span", dm, [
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
              e.createElementVNode("div", mm, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(j.value.title),
                  1
                  /* TEXT */
                ),
                j.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  um,
                  e.toDisplayString(j.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              j.value.actions.length ? (e.openBlock(), e.createElementBlock("div", pm, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(j.value.actions, (G) => (e.openBlock(), e.createElementBlock("button", {
                    key: G.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", G.kind]),
                    disabled: !!r.value,
                    "data-test": `mm-action-${G.key}`,
                    onClick: (ue) => Se(G.key)
                  }, [
                    r.value === G.key ? (e.openBlock(), e.createElementBlock("i", km)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(G.label),
                      1
                      /* TEXT */
                    )
                  ], 10, vm))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 指认 / 更正发言人：从提示条右侧按钮打开的弹窗（不再内嵌在纪要内容里） "),
          ne.value ? (e.openBlock(), e.createBlock(ur, {
            key: 2,
            detail: o.value,
            onChanged: re,
            onClose: w[0] || (w[0] = (G) => ne.value = !1)
          }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
          z.value ? (e.openBlock(), e.createElementBlock("p", gm, [
            w[13] || (w[13] = e.createElementVNode(
              "i",
              { class: "ri-history-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(z.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          F.value ? (e.openBlock(), e.createElementBlock("p", ym, [
            w[14] || (w[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(F.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          ee.value ? (e.openBlock(), e.createElementBlock("p", fm, [
            w[15] || (w[15] = e.createElementVNode(
              "i",
              { class: "ri-user-shared-2-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(ee.value),
              1
              /* TEXT */
            ),
            B.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: w[1] || (w[1] = (G) => Be("confirm"))
              },
              e.toDisplayString(g.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          _.value ? (e.openBlock(), e.createElementBlock("p", $m, [
            w[16] || (w[16] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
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
          m.value ? (e.openBlock(), e.createElementBlock("p", Nm, [
            w[17] || (w[17] = e.createElementVNode(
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
          e.createElementVNode("nav", Vm, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.value, (G) => (e.openBlock(), e.createElementBlock("button", {
                key: G.key,
                type: "button",
                role: "tab",
                class: e.normalizeClass({ on: B.value === G.key }),
                "aria-selected": B.value === G.key,
                "data-test": `mm-dtab-${G.key}`,
                onClick: (ue) => Be(G.key)
              }, [
                e.createTextVNode(
                  e.toDisplayString(G.title),
                  1
                  /* TEXT */
                ),
                G.extra ? (e.openBlock(), e.createElementBlock(
                  "span",
                  bm,
                  e.toDisplayString(G.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, Em))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", hm, [
            e.createElementVNode("div", _m, [
              e.createCommentVNode(" 纪要内容 "),
              B.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  S.value.status === "pending_upload" || S.value.status === "processing" || S.value.status === "failed" ? (e.openBlock(), e.createBlock(ss, {
                    key: 0,
                    detail: o.value,
                    live: v.value,
                    now: H.value,
                    "wait-from": L.value,
                    onChanged: re,
                    onLog: w[2] || (w[2] = (G) => B.value = "files"),
                    onWait: w[3] || (w[3] = (G) => L.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  e.createCommentVNode(" 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） "),
                  S.value.segments.length || !["pending_upload", "processing", "failed"].includes(S.value.status) ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createVNode(Tr, {
                        detail: o.value,
                        wide: "",
                        onChanged: re
                      }, null, 8, ["detail"]),
                      e.createVNode(dl, {
                        view: "topics",
                        detail: o.value,
                        onChanged: re
                      }, null, 8, ["detail"])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                64
                /* STABLE_FRAGMENT */
              )) : B.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createCommentVNode(" 发言确认 "),
                  e.createCommentVNode(" 发言确认 = 确认进度 + 发言（我的 / 全部、对照转写原文、按发言导出录音）——2026-12-02 合并了原「转写原文」页签 "),
                  e.createElementVNode("div", Bm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(g.$t("确认进度")),
                      1
                      /* TEXT */
                    ),
                    de.value ? (e.openBlock(), e.createElementBlock(
                      "span",
                      wm,
                      e.toDisplayString(de.value),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  S.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", Dm, [
                    e.createElementVNode("table", Cm, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(g.$t("发言人")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(g.$t("部门")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            Tm,
                            e.toDisplayString(g.$t("发言段数")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(g.$t("状态")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(g.$t("确认时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(g.$t("催办")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(S.value.confirmations, (G) => (e.openBlock(), e.createElementBlock("tr", {
                            key: G.personId,
                            "data-test": `mm-confirm-${G.personId}`
                          }, [
                            e.createElementVNode("td", null, [
                              e.createElementVNode("span", Mm, [
                                e.createElementVNode(
                                  "span",
                                  {
                                    class: "mm-av sm",
                                    style: e.normalizeStyle({ background: e.unref(fe)(W(G.personId)).color })
                                  },
                                  e.toDisplayString(e.unref(fe)(W(G.personId)).text),
                                  5
                                  /* TEXT, STYLE */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(W(G.personId)),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              o.value.names[G.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Am,
                                e.toDisplayString(g.$t("已离职")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(o.value.names[G.personId]?.deptName || "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              zm,
                              e.toDisplayString(c(G.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              G.status === "confirmed" && G.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: g.$t("{name} 于 {t} 操作", { name: W(G.proxy.by), t: e.unref(Pe)(G.proxy.at) })
                              }, e.toDisplayString(G.proxy.mode === "skip" ? g.$t("已跳过（离职）") : g.$t("主持人代确认")), 9, jm)) : G.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Lm,
                                e.toDisplayString(g.$t("已确认")),
                                1
                                /* TEXT */
                              )) : G.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: G.returnNote || ""
                              }, e.toDisplayString(g.$t("被退回")), 9, Fm)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                Om,
                                e.toDisplayString(g.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              G.returnedAt && G.returnNote && G.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Pm,
                                e.toDisplayString(G.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              G.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Um,
                                e.toDisplayString(G.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              ie(G) ? (e.openBlock(), e.createElementBlock("span", Rm, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!r.value,
                                  "data-test": `mm-proxy-confirm-${G.personId}`,
                                  onClick: (ue) => ge(G.personId, "confirm")
                                }, e.toDisplayString(g.$t("代为确认")), 9, qm),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!r.value,
                                  "data-test": `mm-proxy-skip-${G.personId}`,
                                  onClick: (ue) => ge(G.personId, "skip")
                                }, e.toDisplayString(g.$t("跳过")), 9, Hm)
                              ])) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(G.confirmedAt ? e.unref(Pe)(G.confirmedAt) : "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(G.remindedAt ? g.$t("已催办 {t}", { t: e.unref(Pe)(G.remindedAt) }) : "-"),
                              1
                              /* TEXT */
                            )
                          ], 8, Im))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Sm,
                    e.toDisplayString(g.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  S.value.confirmations.length ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Km,
                    e.toDisplayString(g.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: A.value })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("div", Wm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(g.$t("发言")),
                      1
                      /* TEXT */
                    )
                  ]),
                  S.value.segments.length ? (e.openBlock(), e.createBlock(dl, {
                    key: 4,
                    view: "speeches",
                    detail: o.value,
                    anchor: k.value,
                    "anchor-seq": p.value,
                    onChanged: re
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Gm,
                    e.toDisplayString(g.$t("还没有转写内容")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : B.value === "files" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 2 },
                [
                  e.createCommentVNode(" 文件与处理记录 "),
                  e.createElementVNode("div", xm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(g.$t("上传的文件")),
                      1
                      /* TEXT */
                    ),
                    w[18] || (w[18] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    o.value.my.isHost && o.value.projectStatus === "active" && (S.value.status === "pending_upload" || S.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      onClick: w[4] || (w[4] = (G) => Se("pick"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(r.value === "pick" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(g.$t("上传文件")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ym)) : e.createCommentVNode("v-if", !0),
                    K.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      "data-test": "mm-files-export-audio",
                      onClick: w[5] || (w[5] = (G) => he())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(r.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(g.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, Jm)) : e.createCommentVNode("v-if", !0),
                    J.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      "data-test": "mm-reprocess",
                      title: g.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: w[6] || (w[6] = (G) => Se("reprocess"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(r.value === "reprocess" ? "ri-loader-4-line spin" : "ri-refresh-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(g.$t("用当前模型重新转写")),
                        1
                        /* TEXT */
                      )
                    ], 8, Qm)) : e.createCommentVNode("v-if", !0)
                  ]),
                  S.value.files.length ? (e.openBlock(), e.createElementBlock("div", Zm, [
                    e.createElementVNode("table", eu, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(g.$t("文件")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(g.$t("类型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            tu,
                            e.toDisplayString(g.$t("大小")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(g.$t("上传时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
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
                          e.renderList(S.value.files, (G) => (e.openBlock(), e.createElementBlock("tr", {
                            key: G.id
                          }, [
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(G.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Xt)[G.kind] || G.kind),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              lu,
                              e.toDisplayString(e.unref(Yl)(G.size)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Pe)(G.uploadedAt)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              G.path ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "ss-link",
                                disabled: !!r.value,
                                "data-test": `mm-file-export-${G.id}`,
                                onClick: (ue) => he(G.id)
                              }, e.toDisplayString(g.$t("导出")), 9, nu)) : (e.openBlock(), e.createElementBlock("span", au, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Xm,
                    e.toDisplayString(g.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", ou, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(g.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    S.value.process ? (e.openBlock(), e.createElementBlock("span", su, [
                      e.createTextVNode(
                        e.toDisplayString(g.$t("{stage} · {p}%", { stage: e.unref(ot)[S.value.process.stage], p: Math.round(S.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      S.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(g.$t("完成于 {t}", { t: e.unref(Pe)(S.value.process.finishedAt) })),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0),
                    w[19] || (w[19] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    o.value.my.isHost && o.value.projectStatus === "active" && S.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm primary",
                      disabled: !!r.value,
                      "data-test": "mm-files-retry",
                      onClick: w[7] || (w[7] = (G) => Se("retry"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(r.value === "retry" ? "ri-loader-4-line spin" : "ri-restart-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(g.$t("重试")),
                        1
                        /* TEXT */
                      )
                    ], 8, ru)) : e.createCommentVNode("v-if", !0)
                  ]),
                  S.value.process?.error ? (e.openBlock(), e.createElementBlock("p", iu, [
                    w[20] || (w[20] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(be)(S.value.process.error, g.$t("处理失败"))),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  S.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", du, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(S.value.process.log, (G, ue) => (e.openBlock(), e.createElementBlock("li", { key: ue }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Pe)(G.at)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(G.text),
                          1
                          /* TEXT */
                        )
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    cu,
                    e.toDisplayString(g.$t("还没有处理记录")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : B.value === "plan" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                [
                  e.createCommentVNode(" 执行方案 "),
                  e.createVNode(Hd, {
                    detail: o.value,
                    onChanged: re
                  }, null, 8, ["detail"])
                ],
                2112
                /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
              )) : B.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 4 },
                [
                  e.createCommentVNode(" 关联任务 "),
                  o.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", uu, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o.value.tasks, (G) => (e.openBlock(), e.createElementBlock("li", {
                        key: G.id,
                        onClick: (ue) => e.unref(Ce)({ kind: "task", id: G.id })
                      }, [
                        e.createElementVNode("div", vu, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(G.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(G.deptName) + " · " + e.toDisplayString(G.assigneeName) + " · " + e.toDisplayString(g.$t("截止 {d}", { d: G.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", ku, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: G.overdue }),
                              style: e.normalizeStyle({ width: `${Math.max(0, Math.min(100, G.percent || 0))}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "small",
                          gu,
                          e.toDisplayString(Math.round(G.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        G.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          yu,
                          e.toDisplayString(g.$t("逾期 {n} 天", { n: G.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", U(G)])
                          },
                          e.toDisplayString(e.unref(yl)(G.objection) || e.unref(st)[G.status]),
                          3
                          /* TEXT, CLASS */
                        ),
                        w[21] || (w[21] = e.createElementVNode(
                          "i",
                          {
                            class: "ri-arrow-right-s-line",
                            "aria-hidden": "true"
                          },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, pu))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    mu,
                    e.toDisplayString(g.$t("这场会议还没有派发任务")),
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
}), $u = /* @__PURE__ */ pe(fu, [["__scopeId", "data-v-6d1a258d"]]), Nu = ["aria-label"], Vu = { class: "mm-cd" }, Eu = { class: "mm-cd__head" }, bu = ["title"], hu = { class: "mm-cd__body" }, _u = {
  key: 0,
  class: "ss-note danger"
}, Bu = {
  key: 1,
  class: "ss-note warn"
}, wu = { class: "ss-field" }, Su = { value: "" }, Du = ["value"], Cu = { class: "ss-field" }, Tu = ["placeholder"], Iu = { class: "mm-cd__row" }, Mu = { class: "ss-field" }, Au = { class: "ss-field" }, zu = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, ju = ["aria-checked", "data-test", "onClick"], Lu = { class: "ss-field" }, Fu = { class: "ss-muted" }, Ou = { class: "ss-field" }, Pu = { class: "ss-muted" }, Uu = {
  key: 0,
  class: "mm-cd__chips"
}, Ru = ["title", "onClick"], qu = { class: "mm-cd__picker" }, Hu = { class: "mm-cd__search" }, Ku = ["placeholder"], Wu = { class: "mm-cd__groups" }, Gu = { class: "mm-cd__ghead" }, xu = ["onClick"], Yu = ["data-test"], Ju = ["checked", "disabled", "onChange"], Qu = {
  key: 0,
  class: "mm-cd__none"
}, Xu = { class: "ss-muted" }, Zu = {
  key: 2,
  class: "ss-note danger"
}, ep = { class: "mm-cd__foot" }, tp = { class: "ss-muted" }, lp = ["disabled"], np = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = ["offline", "tencent", "zoom"], a = $e.useNotificationStore(), d = e.ref([]), o = e.ref({ depts: [], people: [] }), m = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(!1), y = e.ref(""), _ = e.ref(/* @__PURE__ */ new Set());
    function B() {
      const h = /* @__PURE__ */ new Date();
      return h.setMinutes(0, 0, 0), h.setHours(h.getHours() + 1), h.getTime();
    }
    const k = e.reactive({
      projectId: n.projectId || "",
      title: "",
      time: Gl(B()),
      source: "offline",
      hostId: ke.value?.me?.person?.id || ""
    }), p = e.computed(() => Nl(o.value, y.value)), v = e.computed(() => {
      const h = new Set(_.value);
      return k.hostId && h.add(k.hostId), o.value.people.filter(($) => h.has($.id));
    }), H = e.computed(() => v.value.length);
    function L(h) {
      if (h === k.hostId) return;
      const $ = new Set(_.value);
      $.has(h) ? $.delete(h) : $.add(h), _.value = $;
    }
    function S(h) {
      const $ = new Set(_.value), V = h.every((E) => $.has(E.id));
      for (const E of h)
        E.id !== k.hostId && (V ? $.delete(E.id) : $.add(E.id));
      _.value = $;
    }
    function T() {
      f.value || i("close");
    }
    function A(h) {
      h.key === "Escape" && T();
    }
    async function R() {
      if (f.value) return;
      N.value = "";
      const h = xl(k.time);
      if (!k.projectId) {
        N.value = t.t("请选择所属项目");
        return;
      }
      if (!k.title.trim()) {
        N.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(h)) {
        N.value = t.t("请填写会议时间");
        return;
      }
      if (!k.hostId) {
        N.value = t.t("请选择主持人");
        return;
      }
      const $ = [.../* @__PURE__ */ new Set([k.hostId, ..._.value])];
      if ($.length < 2) {
        N.value = t.t("请至少再选一位参会人");
        return;
      }
      f.value = !0;
      try {
        const V = await ae("meeting.create", {
          projectId: k.projectId,
          title: k.title.trim(),
          time: h,
          source: k.source,
          hostId: k.hostId,
          attendeeIds: $
        });
        a.success(t.t("会议已创建，下一步上传会议文件")), i("created", V.id);
      } catch (V) {
        N.value = se.errorMessage(V);
      } finally {
        f.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", A);
      try {
        const [h, $] = await Promise.all([
          ae("project.list", { status: "active" }),
          Je()
        ]);
        d.value = (Array.isArray(h) ? h : []).filter((V) => !V.status || V.status === "active"), o.value = $, !k.projectId && d.value.length === 1 && (k.projectId = d.value[0].id);
      } catch (h) {
        r.value = se.errorMessage(h);
      } finally {
        m.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", A)), (h, $) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": h.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(T, ["self"])
      }, [
        e.createElementVNode("section", Vu, [
          e.createElementVNode("header", Eu, [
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
            ])], 8, bu)
          ]),
          e.createElementVNode("div", hu, [
            r.value ? (e.openBlock(), e.createElementBlock("p", _u, [
              $[6] || ($[6] = e.createElementVNode(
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
            ])) : m.value && !d.value.length ? (e.openBlock(), e.createElementBlock("p", Bu, [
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
            e.createElementVNode("label", wu, [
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
                  "onUpdate:modelValue": $[0] || ($[0] = (V) => k.projectId = V),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    Su,
                    e.toDisplayString(h.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(d.value, (V) => (e.openBlock(), e.createElementBlock("option", {
                      key: V.id,
                      value: V.id
                    }, e.toDisplayString(V.name), 9, Du))),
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
            e.createElementVNode("label", Cu, [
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
                "onUpdate:modelValue": $[1] || ($[1] = (V) => k.title = V),
                type: "text",
                maxlength: "80",
                placeholder: h.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, Tu), [
                [e.vModelText, k.title]
              ])
            ]),
            e.createElementVNode("div", Iu, [
              e.createElementVNode("label", Mu, [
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
                    "onUpdate:modelValue": $[2] || ($[2] = (V) => k.time = V),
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
              e.createElementVNode("div", Au, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(h.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", zu, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u, (V) => e.createElementVNode("button", {
                      key: V,
                      type: "button",
                      role: "radio",
                      "aria-checked": k.source === V,
                      class: e.normalizeClass({ on: k.source === V }),
                      "data-test": `mm-create-source-${V}`,
                      onClick: (E) => k.source = V
                    }, e.toDisplayString(e.unref(jt)[V]), 11, ju)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", Lu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(h.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  Fu,
                  e.toDisplayString(h.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(vt, {
                modelValue: k.hostId,
                "onUpdate:modelValue": $[3] || ($[3] = (V) => k.hostId = V),
                people: o.value,
                "aria-label": h.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", Ou, [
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
                  Pu,
                  e.toDisplayString(h.$t("已选 {n} 人（主持人自动参会）", { n: H.value })),
                  1
                  /* TEXT */
                )
              ]),
              v.value.length ? (e.openBlock(), e.createElementBlock("div", Uu, [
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
                    V.id !== k.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: h.$t("移除"),
                      onClick: (E) => L(V.id)
                    }, [...$[12] || ($[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, Ru)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", qu, [
                e.createElementVNode("label", Hu, [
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
                    "onUpdate:modelValue": $[4] || ($[4] = (V) => y.value = V),
                    type: "search",
                    placeholder: h.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Ku), [
                    [e.vModelText, y.value]
                  ])
                ]),
                e.createElementVNode("div", Wu, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p.value, (V) => (e.openBlock(), e.createElementBlock("div", {
                      key: V.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", Gu, [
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
                          onClick: (E) => S(V.people)
                        }, e.toDisplayString(V.people.every((E) => _.value.has(E.id)) ? h.$t("取消全选") : h.$t("全选")), 9, xu)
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
                            checked: _.value.has(E.id) || E.id === k.hostId,
                            disabled: E.id === k.hostId,
                            onChange: (M) => L(E.id)
                          }, null, 40, Ju),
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
                        ], 8, Yu))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  m.value && !p.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Qu,
                    e.toDisplayString(y.value.trim() ? h.$t("没有找到这个人") : h.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Xu, [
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
            N.value ? (e.openBlock(), e.createElementBlock("p", Zu, [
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
          e.createElementVNode("footer", ep, [
            e.createElementVNode(
              "span",
              tp,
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
              disabled: f.value,
              "data-test": "mm-create-submit",
              onClick: R
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(f.value ? "ri-loader-4-line spin" : "ri-add-line")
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
            ], 8, lp)
          ])
        ])
      ], 8, Nu)
    ]));
  }
}), ap = /* @__PURE__ */ pe(np, [["__scopeId", "data-v-020d76f8"]]), op = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, sp = { class: "mm-meetings__head" }, rp = { class: "mm-search" }, ip = ["placeholder"], cp = {
  key: 0,
  class: "ss-note danger"
}, dp = {
  class: "mm-mlist",
  "data-test": "mm-meeting-list-pane"
}, mp = { class: "mm-chips" }, up = ["data-test", "onClick"], pp = {
  key: 0,
  class: "mm-mlist__state"
}, vp = {
  key: 1,
  class: "mm-mlist__empty"
}, kp = {
  key: 0,
  class: "mm-mlist__group"
}, gp = ["data-test", "onClick", "onKeydown"], yp = { class: "mm-mcard__title" }, fp = { class: "mm-mcard__name" }, $p = ["title"], Np = ["disabled", "title", "aria-label", "data-test", "onClick"], Vp = { class: "mm-mcard__meta" }, Ep = {
  key: 1,
  class: "mm-placeholder"
}, bp = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], u = n, a = $e.useNotificationStore(), d = e.ref("all"), o = e.ref(""), m = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(!1), y = e.ref(At.value), _ = e.ref(null), B = e.ref(null), k = e.reactive({ all: [], todo: [], processing: [], final: [] }), p = e.ref(null), { paneStyle: v } = Vl(p), H = e.computed(() => ({ all: k.all.length, todo: k.todo.length, processing: k.processing.length, final: k.final.length })), L = e.computed(() => k[d.value]), S = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: L.value.filter((J) => J.needsMe) },
      { key: "other", title: t.t("其他"), items: L.value.filter((J) => !J.needsMe) }
    ]);
    let T = 0, A = "";
    async function R() {
      const J = ++T;
      m.value = !0;
      try {
        const W = o.value.trim(), C = await Promise.all(i.map((Y) => ae("meeting.list", { filter: Y.key, ...W ? { q: W } : {} })));
        if (J !== T) return;
        i.forEach((Y, oe) => {
          k[Y.key] = Array.isArray(C[oe]) ? C[oe] : [];
        }), N.value = "";
        const b = !k.all.some((Y) => Y.id === y.value) && !W && y.value !== A;
        if (!y.value || b) {
          const Y = k.all.find((oe) => oe.needsMe) || k.all[0];
          Y ? $(Y.id) : y.value = "";
        }
      } catch (W) {
        J === T && (N.value = se.errorMessage(W));
      } finally {
        J === T && (m.value = !1);
      }
    }
    async function h() {
      await Promise.all([R(), B.value?.refresh?.()]);
    }
    function $(J) {
      J !== y.value && (_.value = null), y.value = J, At.value = J;
    }
    e.watch(y, (J) => {
      J || u("role", "");
    });
    function V(J) {
      f.value = !1, d.value = "all", o.value = "", $(J), R();
    }
    async function E(J) {
      if (r.value) return;
      const W = J.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: J.title, n: J.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: J.title });
      if (await He(W, { danger: !0, okText: t.t("删除") })) {
        r.value = J.id;
        try {
          await ae("meeting.delete", { id: J.id }), y.value === J.id && (y.value = "", At.value = ""), A === J.id && (A = ""), a.success(t.t("已删除会议")), await Promise.all([R(), _e().catch(() => {
          })]);
        } catch (C) {
          const b = se.errorMessage(C);
          N.value = b, a.error(b);
        } finally {
          r.value = "";
        }
      }
    }
    function M() {
      const J = Oe.value;
      J.tab !== "meetings" || !J.link || J.link.kind !== "meeting" && J.link.kind !== "meeting_plan" || (k.all.some((W) => W.id === J.link.id) || (d.value = "all", o.value = ""), A = J.link.id, $(J.link.id), _.value = { tab: J.link.kind === "meeting_plan" ? "plan" : void 0, anchor: J.link.anchor, seq: J.seq });
    }
    e.watch(() => Oe.value.seq, M);
    let K = null;
    return e.watch(o, () => {
      K && clearTimeout(K), K = setTimeout(() => {
        K = null, R();
      }, 250);
    }), e.onMounted(() => {
      M(), Qt.value && (Qt.value = !1, f.value = !0), R();
    }), e.onBeforeUnmount(() => {
      K && clearTimeout(K);
    }), s({ refresh: h }), (J, W) => (e.openBlock(), e.createElementBlock("div", op, [
      e.createElementVNode("header", sp, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(J.$t("会议")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(J.$t("上传会议文件后自动转写、识别发言人、整理纪要")),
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
        e.createElementVNode("label", rp, [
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
            "onUpdate:modelValue": W[0] || (W[0] = (C) => o.value = C),
            type: "search",
            placeholder: J.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, ip), [
            [e.vModelText, o.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: W[1] || (W[1] = (C) => f.value = !0)
        }, [
          W[6] || (W[6] = e.createElementVNode(
            "i",
            { class: "ri-add-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(J.$t("创建会议")),
            1
            /* TEXT */
          )
        ])
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", cp, [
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
          e.toDisplayString(J.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode(
        "div",
        {
          ref_key: "gridEl",
          ref: p,
          class: "mm-meetings__grid",
          style: e.normalizeStyle(e.unref(v))
        },
        [
          e.createElementVNode("aside", dp, [
            e.createElementVNode("div", mp, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (C) => e.createElementVNode("button", {
                  key: C.key,
                  type: "button",
                  class: e.normalizeClass(["mm-chip", { on: d.value === C.key }]),
                  "data-test": `mm-meeting-filter-${C.key}`,
                  onClick: (b) => d.value = C.key
                }, [
                  e.createTextVNode(
                    e.toDisplayString(C.title) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(H.value[C.key]),
                    1
                    /* TEXT */
                  )
                ], 10, up)),
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            m.value && !k.all.length ? (e.openBlock(), e.createElementBlock("p", pp, [
              W[9] || (W[9] = e.createElementVNode(
                "i",
                { class: "ri-loader-4-line spin" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(J.$t("正在加载会议…")),
                1
                /* TEXT */
              )
            ])) : L.value.length ? (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 2 },
              e.renderList(S.value, (C) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: C.key
                },
                [
                  C.items.length ? (e.openBlock(), e.createElementBlock("div", kp, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(C.title),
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
                    e.renderList(C.items, (b) => (e.openBlock(), e.createElementBlock("div", {
                      key: b.id,
                      role: "button",
                      tabindex: "0",
                      class: e.normalizeClass(["mm-mcard", { on: b.id === y.value }]),
                      "data-test": `mm-meeting-${b.id}`,
                      onClick: (Y) => $(b.id),
                      onKeydown: [
                        e.withKeys(e.withModifiers((Y) => $(b.id), ["self"]), ["enter"]),
                        e.withKeys(e.withModifiers((Y) => $(b.id), ["self", "prevent"]), ["space"])
                      ]
                    }, [
                      e.createElementVNode("span", yp, [
                        e.createElementVNode(
                          "span",
                          fp,
                          e.toDisplayString(b.title),
                          1
                          /* TEXT */
                        ),
                        b.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "mm-mcard__dot",
                          title: J.$t("需要我处理")
                        }, null, 8, $p)) : e.createCommentVNode("v-if", !0),
                        b.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-mcard__del",
                          disabled: r.value === b.id,
                          title: J.$t("删除会议"),
                          "aria-label": J.$t("删除会议"),
                          "data-test": `mm-meeting-delete-${b.id}`,
                          onClick: e.withModifiers((Y) => E(b), ["stop"])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(r.value === b.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, Np)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("span", Vp, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(b.projectName) + " · " + e.toDisplayString(e.unref(Vt)(b.time)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["mm-tag", e.unref(_t)[b.status]])
                          },
                          e.toDisplayString(b.confirmText || e.unref(Tt)[b.status]),
                          3
                          /* TEXT, CLASS */
                        )
                      ])
                    ], 42, gp))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              ))),
              128
              /* KEYED_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock("div", vp, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(o.value.trim() ? J.$t("没有找到匹配的会议") : d.value === "all" ? J.$t("还没有参加过会议") : J.$t("这个筛选下没有会议")),
                1
                /* TEXT */
              ),
              d.value === "all" && !o.value.trim() ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: W[2] || (W[2] = (C) => f.value = !0)
                },
                e.toDisplayString(J.$t("新建会议")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]))
          ]),
          y.value ? (e.openBlock(), e.createBlock($u, {
            key: y.value,
            ref_key: "detailRef",
            ref: B,
            class: "mm-meetings__detail",
            "meeting-id": y.value,
            focus: _.value,
            onChanged: R,
            onRole: W[3] || (W[3] = (C) => u("role", C))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", Ep, [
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
              e.toDisplayString(k.all.length ? J.$t("选择左侧的会议查看详情") : J.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
              1
              /* TEXT */
            )
          ]))
        ],
        4
        /* STYLE */
      ),
      f.value ? (e.openBlock(), e.createBlock(ap, {
        key: 1,
        onClose: W[4] || (W[4] = (C) => f.value = !1),
        onCreated: V
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), hp = /* @__PURE__ */ pe(bp, [["__scopeId", "data-v-b1d5d294"]]), _p = ["title"], Bp = { class: "mm-pc__name" }, wp = { class: "mm-pc__dept" }, Sp = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(l) {
    const s = l, n = e.computed(() => fe(s.name));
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
        Bp,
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
            wp,
            e.toDisplayString(l.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, _p));
  }
}), rt = /* @__PURE__ */ pe(Sp, [["__scopeId", "data-v-4f4c03f2"]]), Dp = {
  class: "mm-tt__head",
  "data-test": "mm-tt-head"
}, Cp = { key: 0 }, Tp = {
  key: 0,
  class: "mm-tt__empty"
}, Ip = { class: "mm-tt__title" }, Mp = { key: 0 }, Ap = { class: "mm-tt__prog" }, zp = {
  key: 0,
  class: "mm-tt__ops"
}, jp = ["data-test", "onClick"], Lp = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, u = e.computed(() => Fr(n.tasks));
    return (a, d) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        class: e.normalizeClass(["mm-tt", { ops: l.actions }])
      },
      [
        e.createCommentVNode(" 表头：各列可由调用方放筛选（任务页：任务名称 / 部门负责人 / 截止 / 状态） "),
        e.createElementVNode("div", Dp, [
          e.createElementVNode("span", null, [
            e.renderSlot(a.$slots, "head-title", {}, () => [
              e.createTextVNode(
                e.toDisplayString(a.$t("任务")),
                1
                /* TEXT */
              )
            ], !0)
          ]),
          e.createElementVNode("span", null, [
            e.renderSlot(a.$slots, "head-assignee", {}, () => [
              e.createTextVNode(
                e.toDisplayString(a.$t("部门负责人")),
                1
                /* TEXT */
              )
            ], !0)
          ]),
          e.createElementVNode("span", null, [
            e.renderSlot(a.$slots, "head-due", {}, () => [
              e.createTextVNode(
                e.toDisplayString(a.$t("截止")),
                1
                /* TEXT */
              )
            ], !0)
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(a.$t("进度")),
            1
            /* TEXT */
          ),
          e.createElementVNode("span", null, [
            e.renderSlot(a.$slots, "head-status", {}, () => [
              e.createTextVNode(
                e.toDisplayString(a.$t("状态")),
                1
                /* TEXT */
              )
            ], !0)
          ]),
          l.actions ? (e.openBlock(), e.createElementBlock(
            "span",
            Cp,
            e.toDisplayString(a.$t("操作")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        u.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "p",
          Tp,
          e.toDisplayString(l.emptyText || a.$t("没有任务")),
          1
          /* TEXT */
        )),
        e.createCommentVNode(" 有操作列时整行不能再是 <button>（按钮里不能套按钮）：点行照样打开，键盘走「查看详情」 "),
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(u.value, (o) => (e.openBlock(), e.createBlock(e.resolveDynamicComponent(l.actions ? "div" : "button"), {
            key: o.id,
            type: l.actions ? void 0 : "button",
            class: e.normalizeClass(["mm-tt__row", { on: o.id === l.selectedId, ended: o.status === "done" || o.status === "cancelled" }]),
            "data-test": `mm-task-row-${o.id}`,
            onClick: (m) => i("select", o)
          }, {
            default: e.withCtx(() => [
              e.createElementVNode("span", Ip, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(o.title),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(l.showProject ? `${o.projectName} · ${o.meetingTitle}` : o.meetingTitle),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("span", null, [
                e.createVNode(rt, {
                  name: o.assigneeName,
                  dept: o.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tt__due", { bad: o.overdue }])
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(e.unref(Rt)(o.due)) + " ",
                    1
                    /* TEXT */
                  ),
                  o.overdue && o.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Mp,
                    e.toDisplayString(a.$t("逾期 {n} 天", { n: o.overdueDays })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              ),
              e.createElementVNode("span", Ap, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: o.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Ke)(o.percent)}%` })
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
                  e.toDisplayString(e.unref(Ke)(o.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("span", null, [
                e.createElementVNode(
                  "span",
                  {
                    class: e.normalizeClass(["mm-tag", e.unref(El)(o)])
                  },
                  e.toDisplayString(e.unref(Bt)(o)),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              l.actions ? (e.openBlock(), e.createElementBlock("span", zp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  "data-test": `mm-task-view-${o.id}`,
                  onClick: e.withModifiers((m) => i("view", o), ["stop"])
                }, [
                  d[0] || (d[0] = e.createElementVNode(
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
                    e.toDisplayString(a.$t("查看详情")),
                    1
                    /* TEXT */
                  )
                ], 8, jp)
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
}), Fp = /* @__PURE__ */ pe(Lp, [["__scopeId", "data-v-6cb6c005"]]), Op = ["disabled", "aria-expanded", "aria-label", "title", "data-test"], Pp = { class: "mm-fm__k" }, Up = { class: "mm-fm__v" }, Rp = { class: "mm-fm__k" }, qp = ["data-test"], Hp = ["aria-label", "dir", "data-test"], Kp = {
  key: 0,
  class: "mm-fm-pop__search"
}, Wp = ["placeholder", "aria-label", "data-test"], Gp = ["aria-label"], xp = { key: 0 }, Yp = ["aria-selected", "data-test"], Jp = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Qp = ["aria-selected", "title", "data-test", "onClick"], Xp = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Zp = {
  key: 1,
  class: "mm-fm-pop__none"
}, ev = 8, ft = 6, et = 8, tv = /* @__PURE__ */ e.defineComponent({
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
    const i = l, u = n, a = e.ref(!1), d = e.ref(""), o = e.ref(null), m = e.ref(null), r = e.ref(null), N = e.ref("ltr"), f = e.computed(() => i.options ? i.options.find((E) => E.id === i.modelValue) : void 0), y = e.computed(() => i.active !== void 0 ? i.active : !!i.modelValue), _ = e.computed(() => i.options ? i.modelValue ? f.value?.label ?? i.modelValue : i.allText || t.t("全部") : i.value || i.allText || t.t("全部")), B = e.computed(() => y.value ? t.t("{label}：{value}", { label: i.label, value: _.value }) : i.label), k = e.computed(() => {
      const E = i.options ?? [], M = d.value.trim();
      return M ? E.filter((K) => bl(K.label, M)) : E;
    }), p = e.computed(() => r.value ? { top: `${r.value.top}px`, left: `${r.value.left}px`, maxHeight: `${r.value.maxH}px` } : { visibility: "hidden", top: "0px", left: "0px" });
    function v() {
      const E = o.value, M = m.value;
      if (!E || !M) return;
      const K = E.getBoundingClientRect(), J = window.innerWidth, W = window.innerHeight, C = M.offsetWidth, b = M.scrollHeight;
      let oe = N.value === "rtl" ? K.right - C : K.left;
      oe = Math.min(Math.max(et, oe), Math.max(et, J - C - et));
      const de = W - K.bottom - ft - et, ie = K.top - ft - et, ee = b > de && ie > de, F = Math.max(120, ee ? ie : de), z = ee ? Math.max(et, K.top - ft - Math.min(b, F)) : K.bottom + ft;
      r.value = { top: Math.round(z), left: Math.round(oe), maxH: Math.floor(F) };
    }
    function H() {
      const E = m.value;
      if (!E) return;
      E.querySelector('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: !0 });
    }
    async function L() {
      a.value || i.disabled || (N.value = o.value?.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(o.value ?? document.body).direction === "rtl" ? "rtl" : "ltr", d.value = "", r.value = null, a.value = !0, u("open"), await e.nextTick(), v(), await e.nextTick(), H(), document.addEventListener("mousedown", A, !0), document.addEventListener("keydown", R, !0), window.addEventListener("resize", v), window.addEventListener("scroll", h, !0));
    }
    function S(E = !0) {
      a.value && (a.value = !1, r.value = null, document.removeEventListener("mousedown", A, !0), document.removeEventListener("keydown", R, !0), window.removeEventListener("resize", v), window.removeEventListener("scroll", h, !0), u("close"), E && o.value?.focus({ preventScroll: !0 }));
    }
    function T() {
      a.value ? S() : L();
    }
    function A(E) {
      const M = E.target;
      M && (m.value?.contains(M) || o.value?.contains(M)) || S(!1);
    }
    function R(E) {
      E.key !== "Escape" || !a.value || (E.preventDefault(), E.stopPropagation(), S());
    }
    function h(E) {
      const M = E.target;
      M && m.value?.contains(M) || v();
    }
    function $(E) {
      u("update:modelValue", E), S();
    }
    function V(E) {
      if (E.key === "Escape") {
        E.preventDefault(), E.stopPropagation(), S();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(E.key)) return;
      const M = [...m.value?.querySelectorAll('[role="option"]') ?? []];
      if (!M.length || E.target?.tagName === "INPUT" && (E.key === "Home" || E.key === "End")) return;
      E.preventDefault();
      const J = M.indexOf(document.activeElement), W = E.key === "Home" ? 0 : E.key === "End" ? M.length - 1 : E.key === "ArrowDown" ? J < 0 ? 0 : Math.min(M.length - 1, J + 1) : J <= 0 ? 0 : J - 1;
      M[W]?.focus();
    }
    return e.watch([k, () => i.value], () => {
      a.value && e.nextTick(v);
    }), e.watch(() => i.disabled, (E) => {
      E && S(!1);
    }), e.onBeforeUnmount(() => S(!1)), s({ close: S, show: L }), (E, M) => (e.openBlock(), e.createElementBlock(
      "span",
      {
        class: e.normalizeClass(["mm-fm", [l.variant, { on: y.value, open: a.value }]])
      },
      [
        e.createElementVNode("button", {
          ref_key: "btnEl",
          ref: o,
          type: "button",
          class: "mm-fm__trigger",
          disabled: l.disabled,
          "aria-haspopup": "dialog",
          "aria-expanded": a.value,
          "aria-label": B.value,
          title: l.hint ? y.value ? `${l.hint}
${B.value}` : l.hint : B.value,
          "data-test": l.dataTest,
          onClick: T
        }, [
          l.variant === "chip" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode(
                "span",
                Pp,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Up,
                e.toDisplayString(_.value),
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
                Rp,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              y.value ? (e.openBlock(), e.createElementBlock("span", {
                key: 0,
                class: "mm-fm__badge",
                "data-test": `${l.dataTest}-value`
              }, e.toDisplayString(_.value), 9, qp)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(y.value ? "ri-filter-3-fill" : "ri-filter-3-line"),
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
        ], 8, Op),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          a.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            ref_key: "popEl",
            ref: m,
            class: "mm-fm-pop",
            role: "dialog",
            "aria-label": l.label,
            style: e.normalizeStyle(p.value),
            dir: N.value,
            "data-test": `${l.dataTest}-pop`,
            onKeydown: V
          }, [
            l.options ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                l.options.length > ev ? (e.openBlock(), e.createElementBlock("label", Kp, [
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
                    "onUpdate:modelValue": M[0] || (M[0] = (K) => d.value = K),
                    type: "search",
                    placeholder: E.$t("搜索"),
                    "aria-label": E.$t("搜索"),
                    "data-test": `${l.dataTest}-search`
                  }, null, 8, Wp), [
                    [e.vModelText, d.value]
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  class: "mm-fm-pop__list",
                  role: "listbox",
                  "aria-label": l.label
                }, [
                  d.value.trim() ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("li", xp, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "option",
                      class: e.normalizeClass(["mm-fm-pop__opt", { on: !l.modelValue }]),
                      "aria-selected": !l.modelValue,
                      "data-test": `${l.dataTest}-opt-all`,
                      onClick: M[1] || (M[1] = (K) => $(""))
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.allText || E.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      l.modelValue ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", Jp))
                    ], 10, Yp)
                  ])),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(k.value, (K) => (e.openBlock(), e.createElementBlock("li", {
                      key: K.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        class: e.normalizeClass(["mm-fm-pop__opt", { on: l.modelValue === K.id }]),
                        "aria-selected": l.modelValue === K.id,
                        title: K.label,
                        "data-test": `${l.dataTest}-opt-${K.id}`,
                        onClick: (J) => $(K.id)
                      }, [
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(K.label),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(K.count),
                          1
                          /* TEXT */
                        ),
                        l.modelValue === K.id ? (e.openBlock(), e.createElementBlock("i", Xp)) : e.createCommentVNode("v-if", !0)
                      ], 10, Qp)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, Gp),
                d.value.trim() && !k.value.length ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Zp,
                  e.toDisplayString(E.$t("没有匹配的选项")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.renderSlot(E.$slots, "default", {
              key: 1,
              close: S
            }, void 0, !0)
          ], 44, Hp)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), Ge = /* @__PURE__ */ pe(tv, [["__scopeId", "data-v-76f85d7e"]]), lv = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, nv = {
  key: 0,
  class: "ss-note danger"
}, av = { class: "mm-ob__title" }, ov = { class: "ss-chip" }, sv = { class: "mm-ob__sides" }, rv = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, iv = {
  key: 0,
  class: "strong"
}, cv = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, dv = {
  key: 0,
  class: "strong"
}, mv = {
  key: 1,
  class: "muted"
}, uv = { key: 2 }, pv = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, vv = { class: "sub" }, kv = { class: "mm-ob__btns" }, gv = ["disabled"], yv = ["disabled"], fv = ["disabled"], $v = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, Nv = { class: "sub" }, Vv = { class: "mm-ob__btns" }, Ev = ["disabled"], bv = ["disabled"], hv = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, _v = { class: "sub" }, Bv = { class: "mm-ob__btns" }, wv = ["disabled"], Sv = ["disabled"], Dv = ["disabled"], Cv = {
  key: 3,
  class: "ss-note info"
}, Tv = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, Iv = { class: "ss-muted" }, Mv = { class: "ss-field" }, Av = { class: "ss-field" }, zv = { class: "ss-field" }, jv = { class: "ss-field" }, Lv = ["placeholder"], Fv = { class: "ss-actions" }, Ov = ["disabled"], Pv = {
  key: 2,
  class: "ss-empty"
}, Uv = {
  key: 3,
  class: "mm-ob__hist"
}, Rv = { class: "ss-chip" }, qv = { class: "mm-ob__log" }, Hv = {
  key: 0,
  class: "ss-muted"
}, Kv = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, Wv = /* @__PURE__ */ e.defineComponent({
  __name: "ObjectionPanel",
  props: {
    task: {},
    can: {},
    names: {}
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, a = Me.useDialog(), d = $e.useNotificationStore(), o = e.ref(!1), m = e.ref(""), r = e.ref(""), N = e.ref(""), f = e.reactive({ title: "", standard: "", due: "" }), y = e.computed(() => Xe(n.task) ? n.task.objection : null), _ = e.computed(() => Ot(n.names, y.value?.raisedBy, n.task.assigneeName)), B = e.computed(() => {
      const h = y.value?.review;
      return h ? h.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), k = e.computed(() => !!(n.can.review || n.can.reply || n.can.escalate || n.can.arbitrate)), p = e.computed(() => {
      const h = y.value?.stage;
      return h === "review" ? t.t("等待任务负责人 {name} 复核", { name: n.task.ownerName }) : h === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: _.value }) : h === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), v = e.computed(() => [...n.task.objectionHistory ?? []].sort((h, $) => ($.resolvedAt || $.raisedAt) - (h.resolvedAt || h.raisedAt))), H = e.computed(() => qr(n.task.events));
    e.watch(() => [n.task.id, y.value?.stage], () => {
      r.value = "", m.value = "";
    });
    function L(h) {
      Object.assign(f, Wr(n.task)), N.value = "", r.value = h;
    }
    async function S(h, $, V) {
      o.value = !0, m.value = "";
      try {
        return await ae(h, $), d.success(V), r.value = "", i("changed"), !0;
      } catch (E) {
        return m.value = se.errorMessage(E), !1;
      } finally {
        o.value = !1;
      }
    }
    async function T() {
      const h = n.task.id, $ = N.value.trim(), V = Kr(f, n.task);
      switch (r.value) {
        case "review_adopt":
          await S("task.objection.review", { id: h, decision: "adopt", note: $, changes: V }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await S("task.objection.review", { id: h, decision: "reject", note: $ }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await S("task.objection.arbitrate", { id: h, decision: "keep", note: $ }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await S("task.objection.arbitrate", { id: h, decision: "adjust", note: $, changes: V }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function A(h) {
      await a.confirm(h === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await S("task.objection.reply", { id: n.task.id, decision: h }, h === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function R(h) {
      const $ = await a.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if ($ === null) return;
      const V = $.trim() || t.t("删除该任务");
      h === "review" ? await S("task.objection.review", { id: n.task.id, decision: "adopt", note: V, changes: { cancel: !0 } }, t.t("任务已删除")) : await S("task.objection.arbitrate", { id: n.task.id, decision: "adjust", note: V, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (h, $) => (e.openBlock(), e.createElementBlock("div", lv, [
      m.value ? (e.openBlock(), e.createElementBlock("p", nv, [
        $[13] || ($[13] = e.createElementVNode(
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
      y.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", av, [
            e.createTextVNode(
              e.toDisplayString(h.$t("当前分歧：{t}", { t: e.unref(Lt)[y.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              ov,
              e.toDisplayString(y.value.kind === "change" ? h.$t("执行中申请变更") : h.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", sv, [
            e.createElementVNode("article", rv, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(fe)(_.value).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(fe)(_.value).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(_.value),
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
                e.toDisplayString(y.value.reason),
                1
                /* TEXT */
              ),
              y.value.suggestion || y.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", iv, [
                e.createTextVNode(
                  e.toDisplayString(y.value.suggestion),
                  1
                  /* TEXT */
                ),
                y.value.suggestedDue ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(y.value.suggestion ? h.$t("，") : "") + e.toDisplayString(h.$t("建议截止调整为 {d}", { d: e.unref(Rt)(y.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(nt)(y.value.raisedAt)),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("article", cv, [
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
                  e.toDisplayString(B.value),
                  1
                  /* TEXT */
                )
              ]),
              y.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                dv,
                e.toDisplayString(y.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                mv,
                e.toDisplayString(h.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              y.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                uv,
                e.toDisplayString(e.unref(nt)(y.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          l.can.review ? (e.openBlock(), e.createElementBlock("section", pv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(h.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              vv,
              e.toDisplayString(h.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", kv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-reject",
                onClick: $[0] || ($[0] = (V) => L("review_reject"))
              }, e.toDisplayString(h.$t("驳回并说明")), 9, gv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adopt",
                onClick: $[1] || ($[1] = (V) => L("review_adopt"))
              }, e.toDisplayString(h.$t("采纳并调整")), 9, yv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-review",
              onClick: $[2] || ($[2] = (V) => R("review"))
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
            ], 8, fv)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          l.can.reply || l.can.escalate ? (e.openBlock(), e.createElementBlock("section", $v, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(h.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Nv,
              e.toDisplayString(h.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Vv, [
              l.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-accept-reject",
                onClick: $[3] || ($[3] = (V) => A("accept"))
              }, e.toDisplayString(h.$t("接受驳回")), 9, Ev)) : e.createCommentVNode("v-if", !0),
              l.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-escalate",
                onClick: $[4] || ($[4] = (V) => A("escalate"))
              }, e.toDisplayString(h.$t("提交裁决")), 9, bv)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          l.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", hv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(h.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              _v,
              e.toDisplayString(h.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Bv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-keep",
                onClick: $[5] || ($[5] = (V) => L("arb_keep"))
              }, e.toDisplayString(h.$t("维持原方案")), 9, wv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adjust",
                onClick: $[6] || ($[6] = (V) => L("arb_adjust"))
              }, e.toDisplayString(h.$t("按异议调整")), 9, Sv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: $[7] || ($[7] = (V) => R("arbitrate"))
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
            ], 8, Dv)
          ])) : e.createCommentVNode("v-if", !0),
          k.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Cv, [
            $[16] || ($[16] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(p.value),
              1
              /* TEXT */
            )
          ])),
          e.createCommentVNode(" 复核 / 裁决的说明与调整内容 "),
          r.value ? (e.openBlock(), e.createElementBlock("section", Tv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(u[r.value]),
              1
              /* TEXT */
            ),
            r.value === "review_adopt" || r.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Iv,
                  e.toDisplayString(h.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", Mv, [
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
                      "onUpdate:modelValue": $[8] || ($[8] = (V) => f.title = V),
                      type: "text",
                      "data-test": "mm-ob-title"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, f.title]
                  ])
                ]),
                e.createElementVNode("label", Av, [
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
                      "onUpdate:modelValue": $[9] || ($[9] = (V) => f.standard = V),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, f.standard]
                  ])
                ]),
                e.createElementVNode("label", zv, [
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
                      "onUpdate:modelValue": $[10] || ($[10] = (V) => f.due = V),
                      type: "date",
                      "data-test": "mm-ob-due"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, f.due]
                  ])
                ])
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", jv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(r.value === "review_reject" ? h.$t("驳回理由") : h.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": $[11] || ($[11] = (V) => N.value = V),
                rows: "3",
                placeholder: r.value === "review_reject" ? h.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, Lv), [
                [e.vModelText, N.value]
              ])
            ]),
            e.createElementVNode("div", Fv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: o.value || r.value === "review_reject" && !N.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: T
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
                  e.toDisplayString(h.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, Ov),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: $[12] || ($[12] = (V) => r.value = "")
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
        Pv,
        e.toDisplayString(h.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      v.value.length ? (e.openBlock(), e.createElementBlock("section", Uv, [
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
            e.renderList(v.value, (V) => (e.openBlock(), e.createElementBlock("li", {
              key: V.id
            }, [
              e.createElementVNode(
                "span",
                Rv,
                e.toDisplayString(V.kind === "change" ? h.$t("变更申请") : h.$t("异议")) + " · " + e.toDisplayString(e.unref(Lt)[V.target]),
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
                e.toDisplayString(e.unref(Hr)(V.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(nt)(V.resolvedAt || V.raisedAt)),
                1
                /* TEXT */
              )
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", qv, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(h.$t("变更记录")),
          1
          /* TEXT */
        ),
        H.value.length ? (e.openBlock(), e.createElementBlock("ol", Kv, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(H.value, (V, E) => (e.openBlock(), e.createElementBlock("li", { key: E }, [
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
                    e.toDisplayString(e.unref(Ot)(l.names, V.by, V.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Rr)(V)),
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
                  e.toDisplayString(e.unref(nt)(V.at)),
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
          Hv,
          e.toDisplayString(h.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Gv = /* @__PURE__ */ pe(Wv, [["__scopeId", "data-v-16692f6c"]]), xv = ["aria-label"], Yv = ["aria-label"], Jv = {
  key: 0,
  class: "mm-td__loading"
}, Qv = {
  key: 1,
  class: "ss-note danger"
}, Xv = { class: "mm-td__head" }, Zv = { class: "mm-td__meta" }, ek = {
  class: "mm-td__tabs",
  role: "tablist"
}, tk = ["aria-selected", "data-test", "onClick"], lk = ["aria-label"], nk = { class: "mm-td__body" }, ak = {
  key: 0,
  class: "mm-td__dl"
}, ok = { class: "pre" }, sk = { class: "pre" }, rk = { class: "mm-td__prog" }, ik = { class: "mm-td__log" }, ck = {
  key: 0,
  class: "ss-empty"
}, dk = {
  key: 1,
  class: "mm-tl"
}, mk = {
  key: 0,
  class: "mm-tl__note"
}, uk = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, pk = { class: "mm-td__range" }, vk = { class: "mm-td__status" }, kk = { class: "mm-tag brand" }, gk = { class: "ss-field" }, yk = ["placeholder"], fk = { class: "ss-actions" }, $k = ["disabled"], Nk = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, Vk = { class: "ss-muted" }, Ek = { class: "ss-field" }, bk = ["placeholder"], hk = { class: "ss-actions" }, _k = ["disabled"], Bk = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, wk = { class: "ss-muted" }, Sk = ["aria-label"], Dk = ["value"], Ck = { class: "ss-field" }, Tk = ["placeholder"], Ik = { class: "ss-field" }, Mk = ["placeholder"], Ak = {
  key: 0,
  class: "ss-field"
}, zk = ["min"], jk = { class: "ss-actions" }, Lk = ["disabled"], Fk = {
  key: 0,
  class: "mm-td__foot"
}, Ok = ["disabled"], Pk = ["disabled"], Uk = ["disabled"], Rk = ["disabled"], qk = ["disabled"], Hk = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailPanel",
  props: {
    taskId: {},
    refreshSeq: { default: 0 },
    inDialog: { type: Boolean, default: !1 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], a = $e.useNotificationStore(), d = e.ref(null), o = e.ref(!1), m = e.ref(!1), r = e.ref(""), N = e.ref("detail"), f = e.ref(""), y = e.reactive({ percent: 0, note: "" }), _ = e.ref(""), B = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), k = e.computed(() => d.value?.task ?? null), p = e.computed(() => d.value?.can ?? {}), v = e.computed(() => !!k.value && Xe(k.value)), H = e.computed(() => !!(p.value.accept || p.value.object || p.value.progress || p.value.complete || p.value.change)), L = e.computed(() => [...k.value?.progressLog ?? []].sort((C, b) => b.at - C.at)), S = e.computed(() => p.value.object ? t.t("提出异议") : t.t("申请变更")), T = (C) => C === "done" ? "ok" : C === "in_progress" ? "brand" : C === "to_accept" ? "warn" : "";
    let A = 0, R = !1;
    e.onBeforeUnmount(() => {
      R = !0;
    });
    async function h(C) {
      const b = n.taskId;
      if (!b) return;
      const Y = ++A;
      o.value = !0, r.value = "";
      try {
        const oe = await ae("task.get", { id: b });
        if (R || Y !== A || b !== n.taskId) return;
        d.value = oe, i("role", xr(oe.task, ke.value?.me.person?.id, oe.project?.ownerId, oe.can)), C && (N.value = Gr(oe.task, oe.can), f.value = "");
      } catch (oe) {
        if (R || Y !== A) return;
        r.value = se.errorMessage(oe), C && (d.value = null);
      } finally {
        !R && Y === A && (o.value = !1);
      }
    }
    e.watch(() => n.taskId, () => {
      d.value = null, f.value = "", r.value = "", h(!0);
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      h(!1);
    });
    function $(C) {
      const b = k.value;
      b && (C === "progress" && Object.assign(y, { percent: Ke(b.percent), note: "" }), C === "complete" && (_.value = ""), C === "raise" && Object.assign(B, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), f.value = C);
    }
    async function V(C, b, Y) {
      if (m.value) return;
      const oe = n.taskId;
      m.value = !0, r.value = "";
      try {
        if (await ae(C, b), R) return;
        a.success(Y), f.value = "", n.taskId === oe ? await E() : i("changed");
      } catch (de) {
        !R && n.taskId === oe && (r.value = se.errorMessage(de));
      } finally {
        R || (m.value = !1);
      }
    }
    async function E() {
      await h(!1), i("changed");
    }
    function M() {
      return V("task.accept", { id: n.taskId }, t.t("已接收任务"));
    }
    function K() {
      const C = Math.max(0, Math.min(100, Math.round(Number(y.percent) || 0)));
      return V("task.progress", { id: n.taskId, percent: C, note: y.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function J() {
      return V("task.complete", { id: n.taskId, note: _.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function W() {
      const C = {
        id: n.taskId,
        target: B.target,
        reason: B.reason.trim(),
        suggestion: B.suggestion.trim()
      };
      return B.target === "time" && B.suggestedDue && (C.suggestedDue = B.suggestedDue), V("task.objection.raise", C, t.t("已提交，等待任务负责人复核")).then(() => {
        r.value || (N.value = "objection");
      });
    }
    return (C, b) => (e.openBlock(), e.createElementBlock("aside", {
      class: e.normalizeClass(["mm-td", { flat: l.inDialog }]),
      "aria-label": C.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": C.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: b[0] || (b[0] = (Y) => i("close"))
      }, [...b[18] || (b[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, Yv),
      o.value && !d.value ? (e.openBlock(), e.createElementBlock("p", Jv, [
        b[19] || (b[19] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(C.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock("p", Qv, [
        b[20] || (b[20] = e.createElementVNode(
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
      d.value && k.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", Xv, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(El)(k.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(Lr)(k.value)),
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
            e.createElementVNode("p", Zv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.value.deptName) + " · " + e.toDisplayString(k.value.assigneeName),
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
                e.toDisplayString(C.$t("任务负责人 {name}", { name: k.value.ownerName })),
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
                  class: e.normalizeClass({ bad: k.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(C.$t("截止 {d}", { d: e.unref(Rt)(k.value.due) })),
                    1
                    /* TEXT */
                  ),
                  v.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(C.$t("（处理期间照常计时）")),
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
                        " · " + e.toDisplayString(C.$t("逾期 {n} 天", { n: k.value.overdueDays })),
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
          e.createElementVNode("nav", ek, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(u, (Y) => e.createElementVNode("button", {
                key: Y.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === Y.key,
                class: e.normalizeClass({ on: N.value === Y.key }),
                "data-test": `mm-td-tab-${Y.key}`,
                onClick: (oe) => N.value = Y.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(Y.title),
                  1
                  /* TEXT */
                ),
                Y.key === "objection" && v.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": C.$t("有处理中的异议")
                }, null, 8, lk)) : e.createCommentVNode("v-if", !0)
              ], 10, tk)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", nk, [
            e.createCommentVNode(" 详情 "),
            N.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", ak, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(C.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[1] || (b[1] = (Y) => e.unref(Ce)({ kind: "meeting", id: k.value.meetingId }))
                  },
                  e.toDisplayString(k.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(C.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[2] || (b[2] = (Y) => e.unref(Ce)({ kind: "project", id: k.value.projectId }))
                  },
                  e.toDisplayString(k.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(C.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(rt, {
                  name: k.value.assigneeName,
                  dept: k.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(C.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(rt, {
                  name: k.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(C.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                ok,
                e.toDisplayString(k.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(C.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                sk,
                e.toDisplayString(k.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(C.$t("完成时间")),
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
                        e.toDisplayString(C.$t("（逾期 {n} 天）", { n: k.value.overdueDays })),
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
                e.toDisplayString(C.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", rk, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: k.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Ke)(k.value.percent)}%` })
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
                  e.toDisplayString(e.unref(Ke)(k.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(C.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(We)(k.value.createdAt)),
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
                    e.toDisplayString(C.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(We)(k.value.acceptedAt)),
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
                    e.toDisplayString(C.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(We)(k.value.doneAt)),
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
                e.createElementVNode("div", ik, [
                  L.value.length ? (e.openBlock(), e.createElementBlock("ol", dk, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(L.value, (Y, oe) => (e.openBlock(), e.createElementBlock("li", { key: oe }, [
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
                              e.toDisplayString(e.unref(Ot)(d.value.names, Y.by, Y.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(C.$t("更新进度到 {n}%", { n: e.unref(Ke)(Y.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", T(Y.status)])
                              },
                              e.toDisplayString(e.unref(st)[Y.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          Y.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            mk,
                            e.toDisplayString(Y.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(nt)(Y.at)),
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
                    ck,
                    e.toDisplayString(C.$t("还没有进度记录")),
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
                e.createVNode(Gv, {
                  task: k.value,
                  can: d.value.can,
                  names: d.value.names,
                  onChanged: E
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            f.value === "progress" ? (e.openBlock(), e.createElementBlock("section", uk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(C.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", pk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(C.$t("完成百分比")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": b[3] || (b[3] = (Y) => y.percent = Y),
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
                    y.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": b[4] || (b[4] = (Y) => y.percent = Y),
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
                    y.percent,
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
              e.createElementVNode("p", vk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(C.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  kk,
                  e.toDisplayString(e.unref(st).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(k.value.status === "not_started" ? C.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : C.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", gk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(C.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": b[5] || (b[5] = (Y) => y.note = Y),
                  rows: "3",
                  placeholder: C.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, yk), [
                  [e.vModelText, y.note]
                ])
              ]),
              e.createElementVNode("div", fk, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: m.value,
                  "data-test": "mm-progress-submit",
                  onClick: K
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
                    e.toDisplayString(C.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, $k),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[6] || (b[6] = (Y) => f.value = "")
                  },
                  e.toDisplayString(C.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            f.value === "complete" ? (e.openBlock(), e.createElementBlock("section", Nk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(C.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Vk,
                e.toDisplayString(C.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: k.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Ek, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(C.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": b[7] || (b[7] = (Y) => _.value = Y),
                  rows: "3",
                  placeholder: C.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, bk), [
                  [e.vModelText, _.value]
                ])
              ]),
              e.createElementVNode("div", hk, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: m.value,
                  "data-test": "mm-complete-submit",
                  onClick: J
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
                    e.toDisplayString(C.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, _k),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[8] || (b[8] = (Y) => f.value = "")
                  },
                  e.toDisplayString(C.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            f.value === "raise" ? (e.openBlock(), e.createElementBlock("section", Bk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(S.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                wk,
                e.toDisplayString(C.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: k.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": C.$t("分歧点")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Lt), (Y, oe) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: oe,
                      class: e.normalizeClass({ on: B.target === oe })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": b[9] || (b[9] = (de) => B.target = de),
                        type: "radio",
                        value: oe
                      }, null, 8, Dk), [
                        [e.vModelRadio, B.target]
                      ]),
                      e.createTextVNode(
                        e.toDisplayString(Y),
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
              ], 8, Sk),
              e.createElementVNode("label", Ck, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(C.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": b[10] || (b[10] = (Y) => B.reason = Y),
                  rows: "3",
                  placeholder: C.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, Tk), [
                  [e.vModelText, B.reason]
                ])
              ]),
              e.createElementVNode("label", Ik, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(C.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": b[11] || (b[11] = (Y) => B.suggestion = Y),
                  rows: "2",
                  placeholder: C.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, Mk), [
                  [e.vModelText, B.suggestion]
                ])
              ]),
              B.target === "time" ? (e.openBlock(), e.createElementBlock("label", Ak, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(C.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": b[12] || (b[12] = (Y) => B.suggestedDue = Y),
                  type: "date",
                  min: e.unref(wl)(),
                  "data-test": "mm-raise-due"
                }, null, 8, zk), [
                  [e.vModelText, B.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", jk, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: m.value || !B.reason.trim() || !B.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: W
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
                    e.toDisplayString(C.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, Lk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[13] || (b[13] = (Y) => f.value = "")
                  },
                  e.toDisplayString(C.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          H.value && !f.value ? (e.openBlock(), e.createElementBlock("footer", Fk, [
            p.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: m.value,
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
                e.toDisplayString(C.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, Ok)) : e.createCommentVNode("v-if", !0),
            p.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: m.value,
              "data-test": "mm-task-object",
              onClick: b[14] || (b[14] = (Y) => $("raise"))
            }, [
              b[26] || (b[26] = e.createElementVNode(
                "i",
                { class: "ri-question-answer-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(C.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, Pk)) : e.createCommentVNode("v-if", !0),
            p.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: m.value,
              "data-test": "mm-task-progress",
              onClick: b[15] || (b[15] = (Y) => $("progress"))
            }, [
              b[27] || (b[27] = e.createElementVNode(
                "i",
                { class: "ri-line-chart-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(C.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, Uk)) : e.createCommentVNode("v-if", !0),
            p.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: m.value,
              "data-test": "mm-task-complete",
              onClick: b[16] || (b[16] = (Y) => $("complete"))
            }, [
              b[28] || (b[28] = e.createElementVNode(
                "i",
                { class: "ri-check-double-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(C.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, Rk)) : e.createCommentVNode("v-if", !0),
            p.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: m.value,
              "data-test": "mm-task-change",
              onClick: b[17] || (b[17] = (Y) => $("raise"))
            }, [
              b[29] || (b[29] = e.createElementVNode(
                "i",
                { class: "ri-edit-2-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(C.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, qk)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, xv));
  }
}), Kk = /* @__PURE__ */ pe(Hk, [["__scopeId", "data-v-65cdd2a9"]]), Wk = ["aria-label"], Gk = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailDialog",
  props: {
    taskId: {},
    refreshSeq: { default: 0 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: s }) {
    const n = s, i = e.ref(null), u = e.ref(!1);
    let a = null;
    function d() {
      u.value && n("close"), u.value = !1;
    }
    function o(m) {
      m.key === "Escape" && !m.defaultPrevented && n("close");
    }
    return e.onMounted(() => {
      a = document.activeElement instanceof HTMLElement ? document.activeElement : null, document.addEventListener("keydown", o), e.nextTick(() => i.value?.focus({ preventScroll: !0 }));
    }), e.onBeforeUnmount(() => {
      document.removeEventListener("keydown", o), a?.isConnected && a.focus({ preventScroll: !0 });
    }), (m, r) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode(
        "div",
        {
          class: "mm-tdd-overlay",
          "data-test": "mm-task-dialog",
          onMousedown: r[3] || (r[3] = e.withModifiers((N) => u.value = !0, ["self"])),
          onMouseup: e.withModifiers(d, ["self"])
        },
        [
          e.createElementVNode("section", {
            ref_key: "box",
            ref: i,
            class: "mm-tdd",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": m.$t("任务详情"),
            tabindex: "-1"
          }, [
            e.createVNode(Kk, {
              "task-id": l.taskId,
              "refresh-seq": l.refreshSeq,
              "in-dialog": "",
              onClose: r[0] || (r[0] = (N) => n("close")),
              onChanged: r[1] || (r[1] = (N) => n("changed")),
              onRole: r[2] || (r[2] = (N) => n("role", N))
            }, null, 8, ["task-id", "refresh-seq"])
          ], 8, Wk)
        ],
        32
        /* NEED_HYDRATION */
      )
    ]));
  }
}), xk = /* @__PURE__ */ pe(Gk, [["__scopeId", "data-v-669c4a70"]]), Yk = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, Jk = { class: "mm-pagehead" }, Qk = {
  key: 0,
  class: "ss-note danger"
}, Xk = { class: "mm-tasks__card" }, Zk = { class: "mm-tasks__main" }, eg = {
  class: "mm-tasks__bar",
  "data-test": "mm-tasks-filters"
}, tg = ["aria-label"], lg = ["aria-selected", "title", "data-test", "onClick"], ng = ["disabled", "aria-label", "title"], ag = {
  key: 0,
  class: "mm-tasks__hint",
  "data-test": "mm-tasks-due-hidden"
}, og = { class: "mm-fm-pop__field" }, sg = ["placeholder", "aria-label"], rg = { class: "mm-fm-pop__foot" }, ig = ["aria-label"], cg = ["aria-selected", "data-test", "onClick"], dg = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, mg = { class: "mm-fm-pop__cap" }, ug = ["aria-label"], pg = ["max", "aria-label"], vg = ["min", "aria-label"], kg = /* @__PURE__ */ e.defineComponent({
  __name: "TasksTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = [
      { key: "received", title: t.t("我接收的"), hint: t.t("下发给我的部门、由我接收和执行的任务") },
      { key: "assigned", title: t.t("我分派的"), hint: t.t("我作为任务负责人确认下发的任务") },
      { key: "all", title: t.t("全部任务"), hint: t.t("我参与的项目里的全部任务") }
    ], u = {
      received: t.t("没有下发给你的任务"),
      all: t.t("你参与的项目里还没有任务"),
      assigned: t.t("你还没有下发过任务")
    }, a = [
      { key: "any", label: t.t("不限"), days: 0 },
      { key: "last7", label: t.t("近 7 天"), days: 7 },
      { key: "last30", label: t.t("近 30 天"), days: 30 },
      { key: "next7", label: t.t("未来 7 天"), days: -7 },
      { key: "next30", label: t.t("未来 30 天"), days: -30 }
    ];
    function d(ie) {
      const ee = a.find((F) => F.key === ie);
      return ee ? ee.key === "any" ? { dueFrom: "", dueTo: "" } : Or(ee.days) : null;
    }
    function o() {
      return { projectId: "", meetingId: "", name: "", assigneeId: "", ownerId: "", status: "", ...d("any") };
    }
    const m = e.ref("all"), r = e.reactive(o()), N = e.ref([]), f = e.ref(""), y = e.ref(0), _ = e.ref(!1), B = e.ref(!1), k = e.ref(""), p = n, v = e.computed(() => ({ projects: H.value, ...Pr(N.value, r) })), H = e.computed(() => {
      const ie = /* @__PURE__ */ new Map();
      for (const ee of N.value) {
        const F = ie.get(ee.projectId) ?? { id: ee.projectId, label: ee.projectName || ee.projectId, count: 0 };
        F.count += 1, ie.set(ee.projectId, F);
      }
      return [...ie.values()];
    }), L = e.computed(() => wt(N.value, r)), S = e.computed(() => !r.dueFrom && !r.dueTo ? 0 : wt(N.value, r, ["due"]).length - L.value.length), T = e.computed({
      get() {
        const ie = a.find((ee) => {
          const F = d(ee.key);
          return F.dueFrom === r.dueFrom && F.dueTo === r.dueTo;
        });
        return ie ? ie.key : "custom";
      },
      set(ie) {
        const ee = d(ie);
        ee && Object.assign(r, ee);
      }
    }), A = e.computed(() => {
      const ie = a.find((z) => z.key === T.value);
      if (ie) return ie.label;
      const ee = `${(/* @__PURE__ */ new Date()).getFullYear()}-`, F = (z) => z.startsWith(ee) ? z.slice(ee.length) : z;
      return `${r.dueFrom ? F(r.dueFrom) : "…"} ~ ${r.dueTo ? F(r.dueTo) : "…"}`;
    }), R = e.computed(() => JSON.stringify(r) !== JSON.stringify(o())), h = e.computed(() => _.value && !B.value ? t.t("加载中…") : N.value.length ? t.t("没有符合筛选条件的任务") : u[m.value]);
    function $() {
      Object.assign(r, o());
    }
    e.watch(v, (ie) => {
      r.projectId && !ie.projects.some((ee) => ee.id === r.projectId) && (r.projectId = ""), r.meetingId && !ie.meetings.some((ee) => ee.id === r.meetingId) && (r.meetingId = ""), r.assigneeId && !ie.assignees.some((ee) => ee.id === r.assigneeId) && (r.assigneeId = ""), r.ownerId && !ie.owners.some((ee) => ee.id === r.ownerId) && (r.ownerId = ""), r.status && !ie.statuses.some((ee) => ee.id === r.status) && (r.status = "");
    });
    let V = 0;
    async function E() {
      const ie = ++V;
      _.value = !0;
      try {
        const ee = await ae("task.list", { view: m.value });
        if (ie !== V) return;
        N.value = Array.isArray(ee) ? ee : [], B.value = !0, k.value = "";
      } catch (ee) {
        ie === V && (k.value = se.errorMessage(ee));
      } finally {
        ie === V && (_.value = !1);
      }
    }
    async function M() {
      y.value += 1, await E();
    }
    e.watch(m, () => {
      E();
    });
    function K(ie) {
      bt.value = ie, p("role", ie);
    }
    e.watch(f, (ie) => {
      ie || K("");
    });
    function J() {
      const ie = Oe.value;
      ie.tab !== "tasks" || ie.link?.kind !== "task" || (f.value = ie.link.id);
    }
    e.watch(() => Oe.value.seq, J);
    let W = null, C = null, b = 0;
    function Y() {
      W && clearTimeout(W), W = setTimeout(() => {
        W = null, b = Date.now(), M();
      }, 250);
    }
    function oe() {
      W || Date.now() - b < 800 || Y();
    }
    s({ refresh: oe });
    let de = !1;
    return e.onMounted(async () => {
      J(), b = Date.now(), await M(), !de && (C = Re((ie) => {
        ie.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(ie.scope) || Y();
      }));
    }), e.onBeforeUnmount(() => {
      de = !0, C?.(), C = null, W && clearTimeout(W), bt.value = "";
    }), (ie, ee) => (e.openBlock(), e.createElementBlock("div", Yk, [
      e.createElementVNode("header", Jk, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(ie.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(ie.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        )
      ]),
      k.value ? (e.openBlock(), e.createElementBlock("p", Qk, [
        ee[13] || (ee[13] = e.createElementVNode(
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
      e.createElementVNode("section", Xk, [
        e.createElementVNode("div", Zk, [
          e.createCommentVNode(`
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        `),
          e.createElementVNode("div", eg, [
            e.createElementVNode("div", {
              class: "mm-seg",
              role: "tablist",
              "aria-label": ie.$t("任务视图")
            }, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (F) => e.createElementVNode("button", {
                  key: F.key,
                  type: "button",
                  role: "tab",
                  "aria-selected": m.value === F.key,
                  class: e.normalizeClass({ on: m.value === F.key }),
                  title: F.hint,
                  "data-test": `mm-tasks-view-${F.key}`,
                  onClick: (z) => m.value = F.key
                }, e.toDisplayString(F.title), 11, lg)),
                64
                /* STABLE_FRAGMENT */
              ))
            ], 8, tg),
            e.createVNode(Ge, {
              modelValue: r.projectId,
              "onUpdate:modelValue": ee[0] || (ee[0] = (F) => r.projectId = F),
              label: ie.$t("项目"),
              options: v.value.projects,
              "data-test": "mm-tasks-project"
            }, null, 8, ["modelValue", "label", "options"]),
            e.createVNode(Ge, {
              modelValue: r.meetingId,
              "onUpdate:modelValue": ee[1] || (ee[1] = (F) => r.meetingId = F),
              label: ie.$t("会议"),
              options: v.value.meetings,
              disabled: !v.value.meetings.length,
              "data-test": "mm-tasks-meeting"
            }, null, 8, ["modelValue", "label", "options", "disabled"]),
            e.createVNode(Ge, {
              modelValue: r.ownerId,
              "onUpdate:modelValue": ee[2] || (ee[2] = (F) => r.ownerId = F),
              label: ie.$t("派发人"),
              options: v.value.owners,
              disabled: !v.value.owners.length,
              hint: ie.$t("任务负责人（确认方案、把任务派发出去的人）"),
              "data-test": "mm-tasks-owner"
            }, null, 8, ["modelValue", "label", "options", "disabled", "hint"]),
            R.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link mm-tasks__reset",
              "data-test": "mm-tasks-reset",
              onClick: $
            }, [
              ee[14] || (ee[14] = e.createElementVNode(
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
                e.toDisplayString(ie.$t("重置")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            ee[15] || (ee[15] = e.createElementVNode(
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
              "aria-label": ie.$t("刷新"),
              title: ie.$t("刷新"),
              onClick: M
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
            ], 8, ng)
          ]),
          S.value ? (e.openBlock(), e.createElementBlock("p", ag, [
            ee[16] || (ee[16] = e.createElementVNode(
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
              e.toDisplayString(ie.$t("另有 {n} 项任务的截止日期不在所选范围", { n: S.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                "data-test": "mm-tasks-due-clear",
                onClick: ee[3] || (ee[3] = (F) => T.value = "any")
              },
              e.toDisplayString(ie.$t("不限日期")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createVNode(Fp, {
            tasks: L.value,
            "selected-id": f.value,
            actions: "",
            "empty-text": h.value,
            onSelect: ee[10] || (ee[10] = (F) => f.value = F.id),
            onView: ee[11] || (ee[11] = (F) => f.value = F.id)
          }, {
            "head-title": e.withCtx(() => [
              e.createVNode(Ge, {
                variant: "head",
                label: ie.$t("任务"),
                active: !!r.name.trim(),
                value: r.name.trim(),
                "data-test": "mm-tasks-name-filter"
              }, {
                default: e.withCtx(() => [
                  e.createElementVNode("label", og, [
                    ee[17] || (ee[17] = e.createElementVNode(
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
                      "onUpdate:modelValue": ee[4] || (ee[4] = (F) => r.name = F),
                      type: "search",
                      placeholder: ie.$t("任务名称（支持模糊匹配）"),
                      "aria-label": ie.$t("任务名称"),
                      "data-test": "mm-tasks-name"
                    }, null, 8, sg), [
                      [e.vModelText, r.name]
                    ])
                  ]),
                  e.createElementVNode("p", rg, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(ie.$t("连续片段、空格分开的几个词、按顺序出现的字都能找到")),
                      1
                      /* TEXT */
                    ),
                    r.name ? (e.openBlock(), e.createElementBlock(
                      "button",
                      {
                        key: 0,
                        type: "button",
                        class: "ss-link",
                        "data-test": "mm-tasks-name-clear",
                        onClick: ee[5] || (ee[5] = (F) => r.name = "")
                      },
                      e.toDisplayString(ie.$t("清除")),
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
                modelValue: r.assigneeId,
                "onUpdate:modelValue": ee[6] || (ee[6] = (F) => r.assigneeId = F),
                variant: "head",
                label: ie.$t("部门负责人"),
                options: v.value.assignees,
                hint: ie.$t("部门负责人（接收并执行任务的人）"),
                "data-test": "mm-tasks-assignee"
              }, null, 8, ["modelValue", "label", "options", "hint"])
            ]),
            "head-due": e.withCtx(() => [
              e.createVNode(Ge, {
                variant: "head",
                label: ie.$t("截止"),
                active: !!(r.dueFrom || r.dueTo),
                value: A.value,
                "data-test": "mm-tasks-due"
              }, {
                default: e.withCtx(({ close: F }) => [
                  e.createElementVNode("ul", {
                    class: "mm-fm-pop__list",
                    role: "listbox",
                    "aria-label": ie.$t("截止日期范围")
                  }, [
                    (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(a, (z) => e.createElementVNode("li", {
                        key: z.key
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          role: "option",
                          class: e.normalizeClass(["mm-fm-pop__opt", { on: T.value === z.key }]),
                          "aria-selected": T.value === z.key,
                          "data-test": `mm-tasks-due-preset-${z.key}`,
                          onClick: (c) => {
                            T.value = z.key, F();
                          }
                        }, [
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(z.label),
                            1
                            /* TEXT */
                          ),
                          T.value === z.key ? (e.openBlock(), e.createElementBlock("i", dg)) : e.createCommentVNode("v-if", !0)
                        ], 10, cg)
                      ])),
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ], 8, ig),
                  ee[18] || (ee[18] = e.createElementVNode(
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
                    mg,
                    e.toDisplayString(T.value === "custom" ? ie.$t("自定义（已选）") : ie.$t("自定义")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("div", {
                    class: "mm-fm-pop__range",
                    role: "group",
                    "aria-label": ie.$t("截止日期范围")
                  }, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": ee[7] || (ee[7] = (z) => r.dueFrom = z),
                      type: "date",
                      max: r.dueTo || void 0,
                      "aria-label": ie.$t("开始日期"),
                      "data-test": "mm-tasks-due-from"
                    }, null, 8, pg), [
                      [e.vModelText, r.dueFrom]
                    ]),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(ie.$t("至")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": ee[8] || (ee[8] = (z) => r.dueTo = z),
                      type: "date",
                      min: r.dueFrom || void 0,
                      "aria-label": ie.$t("结束日期"),
                      "data-test": "mm-tasks-due-to"
                    }, null, 8, vg), [
                      [e.vModelText, r.dueTo]
                    ])
                  ], 8, ug)
                ]),
                _: 1
                /* STABLE */
              }, 8, ["label", "active", "value"])
            ]),
            "head-status": e.withCtx(() => [
              e.createVNode(Ge, {
                modelValue: r.status,
                "onUpdate:modelValue": ee[9] || (ee[9] = (F) => r.status = F),
                variant: "head",
                label: ie.$t("状态"),
                options: v.value.statuses,
                "data-test": "mm-tasks-status"
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            _: 1
            /* STABLE */
          }, 8, ["tasks", "selected-id", "empty-text"])
        ])
      ]),
      f.value ? (e.openBlock(), e.createBlock(xk, {
        key: f.value,
        "task-id": f.value,
        "refresh-seq": y.value,
        onClose: ee[12] || (ee[12] = (F) => f.value = ""),
        onChanged: M,
        onRole: K
      }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), gg = /* @__PURE__ */ pe(kg, [["__scopeId", "data-v-f95668b4"]]), yg = { day: 30, week: 12, month: 4 }, fg = 864e5;
function at(l) {
  const s = new Date(l);
  return new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime();
}
function $g(l) {
  const s = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(l || ""));
  if (!s) return null;
  const n = new Date(Number(s[1]), Number(s[2]) - 1, Number(s[3])).getTime();
  return Number.isFinite(n) ? n : null;
}
function Le(l, s) {
  const n = new Date(l);
  return new Date(n.getFullYear(), n.getMonth(), n.getDate() + s).getTime();
}
function Tl(l, s) {
  return Math.round((s - l) / fg);
}
function Ng(l) {
  return l.status === "done" ? "ok" : l.objection && l.objection.stage !== "resolved" ? "warn" : l.overdue ? "bad" : l.status === "to_accept" ? "muted" : "brand";
}
function Vg(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth(), 1).getTime();
  const i = (n.getDay() + 6) % 7;
  return Le(at(l), -i);
}
function Eg(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime();
  const i = (7 - (n.getDay() + 6) % 7) % 7;
  return Le(at(l), i);
}
function Il(l, s, n, i) {
  const u = at(n), a = s.filter((k) => k.status !== "cancelled"), d = (k) => {
    const p = at(k.createdAt || n), v = $g(k.due);
    let H = v !== null ? Le(v, 1) : Math.max(Le(u, 1), Le(p, 1));
    H <= p && (H = Le(p, 1));
    const L = k.status === "done" && k.doneAt ? at(k.doneAt) : void 0, S = k.overdue && v !== null && k.status !== "done" && u >= H ? Le(u, 1) : void 0;
    return { id: k.id, title: k.title, start: p, end: H, noDue: v === null, doneDay: L, lateUntil: S, percent: Math.max(0, Math.min(100, Math.round(k.percent || 0))), tone: Ng(k), task: k };
  }, o = (k, p) => k.start - p.start || k.end - p.end || k.title.localeCompare(p.title), m = (k, p) => {
    const v = p.map(d).sort(o), H = [
      ...v.flatMap((L) => [L.start, L.end, ...L.lateUntil ? [L.lateUntil] : []]),
      ...k ? [k.day, Le(k.day, 1)] : []
    ];
    return {
      meeting: k,
      tasks: v,
      span: v.length ? { start: Math.min(...H), end: Math.max(...H) } : null,
      done: p.filter((L) => L.status === "done").length,
      overdue: p.filter((L) => L.overdue && L.status !== "done").length
    };
  }, r = new Set(l.map((k) => k.id)), N = [...l].sort((k, p) => k.time - p.time || k.title.localeCompare(p.title)).map((k) => m({ ...k, day: at(k.time) }, a.filter((p) => p.meetingId === k.id))), f = a.filter((k) => !r.has(k.meetingId));
  f.length && N.push(m(null, f));
  const y = [u, Le(u, 1), ...N.flatMap((k) => [...k.span ? [k.span.start, k.span.end] : [], ...k.meeting ? [k.meeting.day] : []])], _ = Vg(Le(Math.min(...y), -2), i), B = Eg(Le(Math.max(...y), 3), i);
  return { from: _, to: B, days: Tl(_, B), today: u, groups: N };
}
function bg(l, s, n) {
  const i = Il(l, s, n, "day");
  return i.days <= 50 ? "day" : i.days <= 220 ? "week" : "month";
}
function hg(l, s) {
  const n = [];
  let i = l;
  for (; i < s; ) {
    const u = new Date(i), a = Math.min(new Date(u.getFullYear(), u.getMonth() + 1, 1).getTime(), s);
    n.push({ start: i, end: a, label: `${u.getFullYear()}-${String(u.getMonth() + 1).padStart(2, "0")}` }), i = a;
  }
  return n;
}
function _g(l, s, n) {
  if (n === "month") return [];
  const i = [];
  for (let u = l; u < s; u = Le(u, n === "day" ? 1 : 7)) {
    const a = new Date(u);
    i.push(n === "day" ? { at: u, label: String(a.getDate()), weekend: a.getDay() === 0 || a.getDay() === 6 } : { at: u, label: `${a.getMonth() + 1}/${a.getDate()}` });
  }
  return i;
}
const Bg = {
  class: "mm-gantt",
  "data-test": "mm-gantt"
}, wg = { class: "mm-gantt__bar" }, Sg = {
  class: "ss-muted",
  "data-test": "mm-gantt-summary"
}, Dg = ["aria-label"], Cg = ["aria-label"], Tg = ["aria-selected", "data-test", "onClick"], Ig = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-gantt-empty"
}, Mg = { class: "mm-gantt__row head" }, Ag = { class: "mm-gantt__label head" }, zg = { class: "mm-gantt__track head" }, jg = { class: "mm-gantt__months" }, Lg = {
  key: 0,
  class: "mm-gantt__ticks"
}, Fg = { class: "mm-gantt__body" }, Og = ["title"], Pg = ["data-test"], Ug = { class: "mm-gantt__label" }, Rg = ["aria-expanded", "aria-label", "disabled", "onClick"], qg = ["title", "onClick"], Hg = {
  key: 1,
  class: "mm-gantt__name static"
}, Kg = { class: "mm-gantt__track" }, Wg = ["title", "aria-label"], Gg = ["data-test"], xg = { class: "mm-gantt__label" }, Yg = ["title", "onClick"], Jg = { class: "mm-gantt__track" }, Qg = ["title", "aria-label", "data-test", "onClick"], Xg = ["title", "data-test"], Zg = ["title"], $t = 260, ey = /* @__PURE__ */ e.defineComponent({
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
    ], i = () => s.now ?? Date.now(), u = e.ref(bg(s.meetings, s.tasks, i())), a = e.computed(() => Il(s.meetings, s.tasks, i(), u.value)), d = e.computed(() => yg[u.value]), o = e.computed(() => a.value.days * d.value), m = e.computed(() => hg(a.value.from, a.value.to)), r = e.computed(() => _g(a.value.from, a.value.to, u.value)), N = ($) => Tl(a.value.from, $) * d.value, f = e.computed(() => s.tasks.filter(($) => $.status !== "cancelled")), y = e.computed(() => f.value.length), _ = e.computed(() => f.value.filter(($) => $.status === "done").length), B = e.computed(() => f.value.filter(($) => $.overdue && $.status !== "done").length), k = e.reactive(/* @__PURE__ */ new Set()), p = ($) => $.meeting?.id || "__other", v = ($) => $.tasks.length > 0 && !k.has(p($));
    function H($) {
      const V = p($);
      k.has(V) ? k.delete(V) : k.add(V);
    }
    function L($) {
      return $ === "failed" ? "bad" : $ === "dispatched" || $ === "ended" ? "ok" : "brand";
    }
    function S($) {
      return $.task.status === "done" ? Bt($.task) : `${$.percent}% · ${Bt($.task)}`;
    }
    function T($) {
      const V = [
        $.title,
        t.t("负责人 {name}", { name: [$.task.assigneeName, $.task.deptName].filter(Boolean).join(" · ") }),
        t.t("下发 {d}", { d: xe($.task.createdAt) }) + " · " + ($.noDue ? t.t("没有截止日") : t.t("截止 {d}", { d: $.task.due })),
        `${S($)}${$.task.overdue && $.task.status !== "done" ? ` · ${t.t("逾期 {n} 天", { n: $.task.overdueDays })}` : ""}`
      ];
      return $.doneDay !== void 0 && V.push(t.t("完成于 {d}", { d: xe($.task.doneAt) })), V.join(`
`);
    }
    const A = e.ref(null);
    function R($ = !1) {
      const V = A.value;
      if (!V) return;
      const E = typeof getComputedStyle == "function" && getComputedStyle(V).direction === "rtl", M = Math.max(0, N(a.value.today) - (V.clientWidth - $t) / 3) * (E ? -1 : 1);
      $ && typeof V.scrollTo == "function" ? V.scrollTo({ left: M, behavior: "smooth" }) : V.scrollLeft = M;
    }
    function h($) {
      u.value = $, e.nextTick(() => R());
    }
    return e.onMounted(() => {
      e.nextTick(() => R());
    }), e.watch(A, ($) => {
      $ && e.nextTick(() => R());
    }), ($, V) => (e.openBlock(), e.createElementBlock("div", Bg, [
      e.createElementVNode("div", wg, [
        e.createElementVNode(
          "span",
          Sg,
          e.toDisplayString($.$t("{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）", { m: l.meetings.length, t: y.value, d: _.value, o: B.value })),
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
        ], 8, Dg),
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
              onClick: (M) => h(E.key)
            }, e.toDisplayString(E.label), 11, Tg)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, Cg),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-gantt-today",
          onClick: V[0] || (V[0] = (E) => R(!0))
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
      a.value.groups.length ? (e.openBlock(), e.createElementBlock(
        "div",
        {
          key: 1,
          ref_key: "frame",
          ref: A,
          class: e.normalizeClass(["mm-gantt__frame", `scale-${u.value}`]),
          style: e.normalizeStyle({ "--lw": `${$t}px`, "--cw": `${o.value}px`, "--px": `${d.value}px` })
        },
        [
          e.createElementVNode(
            "div",
            {
              class: "mm-gantt__inner",
              style: e.normalizeStyle({ width: `${$t + o.value}px` })
            },
            [
              e.createCommentVNode(" 表头：月份 + 刻度（滚动时贴顶） "),
              e.createElementVNode("div", Mg, [
                e.createElementVNode(
                  "div",
                  Ag,
                  e.toDisplayString($.$t("会议 / 任务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", zg, [
                  e.createElementVNode("div", jg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(m.value, (E) => (e.openBlock(), e.createElementBlock(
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
                  r.value.length ? (e.openBlock(), e.createElementBlock("div", Lg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(r.value, (E) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: E.at,
                          class: e.normalizeClass({ we: E.weekend, today: E.at === a.value.today }),
                          style: e.normalizeStyle({ insetInlineStart: `${N(E.at)}px`, width: `${u.value === "day" ? d.value : d.value * 7}px` })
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
              e.createElementVNode("div", Fg, [
                e.createElementVNode("div", {
                  class: "mm-gantt__today",
                  style: e.normalizeStyle({ insetInlineStart: `${$t + N(a.value.today) + d.value / 2}px` }),
                  title: $.$t("今天"),
                  "aria-hidden": "true"
                }, null, 12, Og),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.groups, (E) => (e.openBlock(), e.createElementBlock(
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
                        e.createElementVNode("div", Ug, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-gantt__fold",
                            "aria-expanded": v(E),
                            "aria-label": v(E) ? $.$t("收起") : $.$t("展开"),
                            disabled: !E.tasks.length,
                            onClick: (M) => H(E)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(v(E) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, Rg),
                          E.meeting ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "mm-gantt__name",
                            title: $.$t("打开会议：{t}", { t: E.meeting.title }),
                            onClick: (M) => e.unref(Ce)({ kind: "meeting", id: E.meeting.id })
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
                                e.toDisplayString(e.unref(xe)(E.meeting.time)) + " · " + e.toDisplayString(e.unref(Tt)[E.meeting.status] || E.meeting.status),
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
                          ], 8, qg)) : (e.openBlock(), e.createElementBlock("span", Hg, [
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
                        e.createElementVNode("div", Kg, [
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
                            class: e.normalizeClass(["mm-gantt__dia", L(E.meeting.status)]),
                            style: e.normalizeStyle({ insetInlineStart: `${N(E.meeting.day) + d.value / 2}px` }),
                            title: `${E.meeting.title} · ${e.unref(nt)(E.meeting.time)}`,
                            role: "img",
                            "aria-label": $.$t("{t}，{d} 开会", { t: E.meeting.title, d: e.unref(xe)(E.meeting.time) })
                          }, null, 14, Wg)) : e.createCommentVNode("v-if", !0)
                        ])
                      ], 8, Pg),
                      e.createCommentVNode(" 任务行 "),
                      v(E) ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        e.renderList(E.tasks, (M) => (e.openBlock(), e.createElementBlock("div", {
                          key: M.id,
                          class: "mm-gantt__row task",
                          "data-test": `mm-gantt-t-${M.id}`
                        }, [
                          e.createElementVNode("div", xg, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-gantt__name task",
                              title: $.$t("打开任务：{t}", { t: M.title }),
                              onClick: (K) => e.unref(Ce)({ kind: "task", id: M.id })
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
                            ], 8, Yg)
                          ]),
                          e.createElementVNode("div", Jg, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: e.normalizeClass(["mm-gantt__task", [M.tone, { nodue: M.noDue }]]),
                              style: e.normalizeStyle({ insetInlineStart: `${N(M.start)}px`, width: `${Math.max(d.value, N(M.end) - N(M.start))}px` }),
                              title: T(M),
                              "aria-label": T(M),
                              "data-test": `mm-gantt-bar-${M.id}`,
                              onClick: (K) => e.unref(Ce)({ kind: "task", id: M.id })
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
                            ], 14, Qg),
                            M.lateUntil ? (e.openBlock(), e.createElementBlock("i", {
                              key: 0,
                              class: "mm-gantt__late",
                              style: e.normalizeStyle({ insetInlineStart: `${N(M.end)}px`, width: `${N(M.lateUntil) - N(M.end)}px` }),
                              title: $.$t("逾期 {n} 天", { n: M.task.overdueDays }),
                              "data-test": `mm-gantt-late-${M.id}`
                            }, null, 12, Xg)) : e.createCommentVNode("v-if", !0),
                            M.doneDay !== void 0 ? (e.openBlock(), e.createElementBlock("i", {
                              key: 1,
                              class: "mm-gantt__done",
                              style: e.normalizeStyle({ insetInlineStart: `${N(M.doneDay) + d.value / 2}px` }),
                              title: $.$t("完成于 {d}", { d: e.unref(xe)(M.task.doneAt) }),
                              "aria-hidden": "true"
                            }, null, 12, Zg)) : e.createCommentVNode("v-if", !0),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-gantt__pct", M.tone]),
                                style: e.normalizeStyle({ insetInlineStart: `${Math.max(N(M.end), M.lateUntil ? N(M.lateUntil) : 0) + 6}px` })
                              },
                              e.toDisplayString(S(M)),
                              7
                              /* TEXT, CLASS, STYLE */
                            )
                          ])
                        ], 8, Gg))),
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
        Ig,
        e.toDisplayString($.$t("这个项目还没有会议和任务")),
        1
        /* TEXT */
      ))
    ]));
  }
}), ty = /* @__PURE__ */ pe(ey, [["__scopeId", "data-v-1efd3c33"]]), ly = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, ny = { class: "mm-rv__head" }, ay = { class: "mm-rv__meta" }, oy = { key: 0 }, sy = { key: 1 }, ry = {
  key: 2,
  class: "ok"
}, iy = ["aria-label"], cy = { key: 0 }, dy = { class: "mm-rv__hint" }, my = ["innerHTML"], uy = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(l) {
    const s = l, n = e.computed(() => s.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), i = e.computed(() => Mt.renderMarkdown(s.report.markdown || ""));
    return (u, a) => (e.openBlock(), e.createElementBlock("article", ly, [
      e.createElementVNode("header", ny, [
        e.createElementVNode("div", ay, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(l.report.kind === "summary" ? u.$t("项目总结报告") : u.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          l.report.periodFrom && l.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            oy,
            e.toDisplayString(u.$t("统计区间 {a} ~ {b}", { a: e.unref(Ft)(l.report.periodFrom), b: e.unref(Ft)(l.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("生成于 {t}", { t: e.unref(We)(l.report.generatedAt) })),
            1
            /* TEXT */
          ),
          l.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            sy,
            e.toDisplayString(u.$t("修改于 {t}", { t: e.unref(We)(l.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          l.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            ry,
            e.toDisplayString(u.$t("{who} 于 {t} 审核通过", { who: l.approverName || "—", t: e.unref(We)(l.report.approvedAt) })),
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
              e.toDisplayString(e.unref(Ke)(n.value.completionRate)) + "%",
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
          n.value.cancelled ? (e.openBlock(), e.createElementBlock("li", cy, [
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
        ], 8, iy),
        e.createElementVNode("p", dy, [
          a[0] || (a[0] = e.createElementVNode(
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
      }, null, 8, my)
    ]));
  }
}), Ml = /* @__PURE__ */ pe(uy, [["__scopeId", "data-v-776da457"]]), py = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, vy = { class: "mm-prp__bar" }, ky = { class: "ss-muted" }, gy = ["disabled"], yy = {
  key: 0,
  class: "ss-note warn"
}, fy = {
  key: 1,
  class: "ss-note danger"
}, $y = {
  key: 2,
  class: "ss-empty"
}, Ny = { class: "mm-prp__stack" }, Vy = ["disabled", "aria-label"], Ey = ["aria-label"], by = ["tabindex", "aria-selected", "data-id", "data-test", "onClick"], hy = ["disabled", "aria-label"], _y = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = $e.useNotificationStore(), a = e.ref(!1), d = e.ref(""), o = e.ref(0), m = e.ref(""), r = e.ref(null);
    let N = null;
    const f = e.computed(() => {
      const h = [...n.project.weeklyReports ?? []];
      return r.value && !h.some(($) => $.id === r.value.id) && h.push(r.value), h.sort(($, V) => V.generatedAt - $.generatedAt);
    }), y = e.computed(() => f.value.find((h) => h.id === m.value) ?? f.value[0] ?? null), _ = e.computed(() => ke.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [n.project.id, n.focusReportId], () => {
      m.value = n.focusReportId && f.value.some((h) => h.id === n.focusReportId) ? n.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => n.project.id, () => {
      r.value = null, d.value = "";
    });
    const B = e.ref(null), k = e.reactive({ left: !1, right: !1 });
    function p() {
      const h = B.value;
      if (!h) {
        k.left = !1, k.right = !1;
        return;
      }
      const $ = h.scrollWidth - h.clientWidth, V = Math.abs(h.scrollLeft), E = getComputedStyle(h).direction === "rtl", M = V <= 1, K = V >= $ - 1;
      k.left = $ > 1 && (E ? !K : !M), k.right = $ > 1 && (E ? !M : !K);
    }
    function v(h) {
      const $ = B.value;
      $ && $.scrollBy({ left: h * Math.max(160, $.clientWidth * 0.8), behavior: "smooth" });
    }
    function H(h) {
      const $ = B.value;
      !$ || $.scrollWidth <= $.clientWidth || Math.abs(h.deltaY) <= Math.abs(h.deltaX) || ($.scrollLeft += h.deltaY, h.preventDefault());
    }
    function L(h) {
      e.nextTick(() => {
        B.value?.querySelector(`[data-id="${CSS.escape(h)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    }
    function S(h) {
      m.value = h, L(h);
    }
    function T(h) {
      const $ = f.value;
      if (!$.length) return;
      const V = B.value ? getComputedStyle(B.value).direction === "rtl" : !1, E = Math.max(0, $.findIndex((K) => K.id === y.value?.id));
      let M = E;
      if (h.key === "ArrowRight") M = V ? E - 1 : E + 1;
      else if (h.key === "ArrowLeft") M = V ? E + 1 : E - 1;
      else if (h.key === "Home") M = 0;
      else if (h.key === "End") M = $.length - 1;
      else return;
      h.preventDefault(), M = Math.max(0, Math.min($.length - 1, M)), S($[M].id), e.nextTick(() => B.value?.querySelector(`[data-id="${CSS.escape($[M].id)}"]`)?.focus());
    }
    const A = typeof ResizeObserver < "u" ? new ResizeObserver(() => p()) : null;
    e.watch(B, (h, $) => {
      $ && A?.unobserve($), h && A?.observe(h), p();
    }), e.onMounted(p), e.watch(() => f.value.length, () => {
      e.nextTick(p);
    }), e.watch(() => y.value?.id, (h) => {
      h && L(h);
    });
    async function R() {
      a.value = !0, d.value = "", o.value = 0;
      const h = Date.now();
      N = setInterval(() => {
        o.value = Math.floor((Date.now() - h) / 1e3);
      }, 1e3);
      try {
        const $ = await ae("project.report.generate", { id: n.project.id });
        $?.id && (r.value = $, m.value = $.id), u.success(t.t("进度报告已生成")), i("changed");
      } catch ($) {
        d.value = se.errorMessage($);
      } finally {
        a.value = !1, N && clearInterval(N), N = null;
      }
    }
    return e.onBeforeUnmount(() => {
      N && clearInterval(N), A?.disconnect();
    }), (h, $) => (e.openBlock(), e.createElementBlock("div", py, [
      e.createElementVNode("div", vy, [
        e.createElementVNode(
          "p",
          ky,
          e.toDisplayString(l.canGenerate ? h.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: _.value }) : h.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: _.value })),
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
          disabled: a.value,
          "data-test": "mm-report-generate",
          onClick: R
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(a.value ? "ri-loader-4-line spin" : "ri-file-chart-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(a.value ? h.$t("生成中… {s} 秒", { s: o.value }) : h.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, gy)) : e.createCommentVNode("v-if", !0)
      ]),
      a.value && o.value > 60 ? (e.openBlock(), e.createElementBlock("p", yy, [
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
      d.value ? (e.openBlock(), e.createElementBlock("p", fy, [
        $[4] || ($[4] = e.createElementVNode(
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
      f.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          e.createCommentVNode(" 上下结构（2026-12-02）：上面一行日期卡片，超出一行左右滚动选择；下面是选中的报告 "),
          e.createElementVNode("div", Ny, [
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
                  "aria-label": h.$t("向左滚动"),
                  "data-test": "mm-report-prev",
                  onClick: $[0] || ($[0] = (V) => v(-1))
                }, [...$[5] || ($[5] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-left-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, Vy)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  ref_key: "listEl",
                  ref: B,
                  class: "mm-prp__list",
                  role: "listbox",
                  "aria-orientation": "horizontal",
                  "aria-label": h.$t("进度报告列表"),
                  onScrollPassive: p,
                  onWheel: H,
                  onKeydown: T
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(f.value, (V) => (e.openBlock(), e.createElementBlock("li", {
                      key: V.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        tabindex: V.id === y.value?.id ? 0 : -1,
                        "aria-selected": V.id === y.value?.id,
                        class: e.normalizeClass({ on: V.id === y.value?.id }),
                        "data-id": V.id,
                        "data-test": `mm-report-${V.id}`,
                        onClick: (E) => S(V.id)
                      }, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(V.periodFrom && V.periodTo ? `${e.unref(xe)(V.periodFrom)} ~ ${e.unref(xe)(V.periodTo)}` : e.unref(We)(V.generatedAt)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(h.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Ke)(V.stats?.completionRate), n: V.stats?.overdue ?? 0 })),
                          1
                          /* TEXT */
                        )
                      ], 10, by)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, Ey),
                k.left || k.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !k.right,
                  "aria-label": h.$t("向右滚动"),
                  "data-test": "mm-report-next",
                  onClick: $[1] || ($[1] = (V) => v(1))
                }, [...$[6] || ($[6] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, hy)) : e.createCommentVNode("v-if", !0)
              ],
              2
              /* CLASS */
            ),
            y.value ? (e.openBlock(), e.createBlock(Ml, {
              key: 0,
              report: y.value
            }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
          ])
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        $y,
        e.toDisplayString(h.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), By = /* @__PURE__ */ pe(_y, [["__scopeId", "data-v-04251c77"]]), wy = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, Sy = {
  key: 0,
  class: "ss-note danger"
}, Dy = {
  key: 1,
  class: "ss-empty"
}, Cy = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, Ty = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, Iy = ["disabled"], My = {
  key: 0,
  class: "ss-note info"
}, Ay = {
  key: 1,
  class: "mm-psm__bar"
}, zy = { class: "ss-muted" }, jy = ["disabled"], Ly = ["disabled"], Fy = ["disabled"], Oy = { class: "ss-muted" }, Py = ["disabled"], Uy = ["disabled"], Ry = {
  key: 2,
  class: "ss-note info"
}, qy = {
  key: 3,
  class: "ss-note ok"
}, Hy = ["aria-label"], Ky = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, u = Me.useDialog(), a = $e.useNotificationStore(), d = e.ref(!1), o = e.ref(""), m = e.ref(""), r = e.ref(!1), N = e.ref(""), f = e.ref(Date.now());
    let y = null;
    const _ = e.computed(() => n.project.summary ?? null), B = e.computed(() => n.members?.find((T) => T.id === _.value?.approvedBy)?.name || ""), k = e.computed(() => {
      const T = n.project.closeCheck?.at, A = T ? Math.max(0, Math.floor((f.value - T) / 1e3)) : 0;
      return T ? A > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(A / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: A }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => n.project.id, () => {
      r.value = !1, m.value = "";
    }), e.onMounted(() => {
      y = setInterval(() => {
        f.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      y && clearInterval(y);
    });
    async function p(T, A, R, h) {
      d.value = !0, o.value = T, m.value = "";
      try {
        return await ae(A, R), a.success(h), i("changed"), !0;
      } catch ($) {
        return m.value = se.errorMessage($), !1;
      } finally {
        d.value = !1, o.value = "";
      }
    }
    function v() {
      N.value = _.value?.markdown ?? "", r.value = !0;
    }
    async function H() {
      await p("save", "project.summary.save", { id: n.project.id, markdown: N.value }, t.t("总结报告已保存")) && (r.value = !1);
    }
    async function L(T) {
      T && !await u.confirm({
        title: t.t("重新生成总结报告"),
        message: _.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!_.value?.editedAt
      }) || await p("regen", "project.summary.regenerate", { id: n.project.id }, t.t("总结报告已重新生成"));
    }
    async function S() {
      await u.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await p("approve", "project.summary.approve", { id: n.project.id }, t.t("项目已归档"));
    }
    return (T, A) => (e.openBlock(), e.createElementBlock("div", wy, [
      m.value ? (e.openBlock(), e.createElementBlock("p", Sy, [
        A[4] || (A[4] = e.createElementVNode(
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
        Dy,
        e.toDisplayString(T.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : _.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          l.generating ? (e.openBlock(), e.createElementBlock("p", My, [
            A[8] || (A[8] = e.createElementVNode(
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
          l.project.status === "closing" && l.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", Ay, [
            r.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  Oy,
                  e.toDisplayString(T.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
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
                  disabled: d.value,
                  onClick: A[2] || (A[2] = (R) => r.value = !1)
                }, e.toDisplayString(T.$t("取消")), 9, Py),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: d.value || !N.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: H
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-save-line")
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
                ], 8, Uy)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  zy,
                  e.toDisplayString(T.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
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
                  disabled: d.value || l.generating,
                  "data-test": "mm-summary-edit",
                  onClick: v
                }, [
                  A[9] || (A[9] = e.createElementVNode(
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
                ], 8, jy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: d.value || l.generating,
                  "data-test": "mm-summary-regen",
                  onClick: A[1] || (A[1] = (R) => L(!0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(d.value && o.value === "regen" ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                ], 8, Ly),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: d.value || l.generating,
                  "data-test": "mm-summary-approve",
                  onClick: S
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(d.value && o.value === "approve" ? "ri-loader-4-line spin" : "ri-checkbox-circle-line")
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
                ], 8, Fy)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : l.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", Ry, [
            A[12] || (A[12] = e.createElementVNode(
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
          ])) : l.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", qy, [
            A[13] || (A[13] = e.createElementVNode(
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
          r.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": A[3] || (A[3] = (R) => N.value = R),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": T.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, Hy)), [
            [e.vModelText, N.value]
          ]) : (e.openBlock(), e.createBlock(Ml, {
            key: 5,
            report: _.value,
            "approver-name": B.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          l.generating || d.value && o.value === "regen" ? (e.openBlock(), e.createElementBlock("div", Cy, [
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
                e.toDisplayString(T.$t("AI 正在生成项目总结报告…")),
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
          ])) : (e.openBlock(), e.createElementBlock("div", Ty, [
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
              disabled: d.value,
              "data-test": "mm-summary-regen-empty",
              onClick: A[0] || (A[0] = (R) => L(!1))
            }, [
              A[6] || (A[6] = e.createElementVNode(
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
            ], 8, Iy)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), Wy = /* @__PURE__ */ pe(Ky, [["__scopeId", "data-v-a7ff6e93"]]), Al = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!Al) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const Ct = Al.default, Gy = { class: "mm-pp" }, xy = {
  key: 0,
  class: "mm-pp__chosen"
}, Yy = ["aria-label", "onClick"], Jy = { key: 1 }, Qy = { class: "mm-pp__search" }, Xy = ["placeholder"], Zy = ["aria-multiselectable"], ef = { class: "mm-pp__dept" }, tf = ["aria-selected", "disabled", "data-test", "onClick"], lf = { key: 0 }, nf = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, af = {
  key: 0,
  class: "mm-pp__empty"
}, of = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, u = e.ref(""), a = e.computed(() => {
      const y = n.modelValue;
      return Array.isArray(y) ? y : y ? [y] : [];
    }), d = (y) => a.value.includes(y), o = (y) => n.depts.find((_) => _.id === y)?.name || "", m = e.computed(() => n.people.filter((y) => !y.left)), r = e.computed(() => a.value.map((y) => n.people.find((_) => _.id === y)).filter((y) => !!y)), N = e.computed(() => {
      const y = [], _ = /* @__PURE__ */ new Map();
      for (const B of m.value) {
        if (!Kt(B, o(B.deptId), u.value)) continue;
        const k = _.get(B.deptId) ?? [];
        k.push(B), _.set(B.deptId, k);
      }
      for (const B of n.depts) {
        const k = _.get(B.id);
        k?.length && y.push({ id: B.id, name: B.name, people: k }), _.delete(B.id);
      }
      for (const [B, k] of _) y.push({ id: B, name: o(B) || "—", people: k });
      return y;
    });
    function f(y) {
      if (!n.multiple) {
        i("update:modelValue", y);
        return;
      }
      if (d(y)) {
        if (n.locked?.includes(y)) return;
        i("update:modelValue", a.value.filter((_) => _ !== y));
      } else
        i("update:modelValue", [...a.value, y]);
    }
    return (y, _) => (e.openBlock(), e.createElementBlock("div", Gy, [
      l.multiple && r.value.length ? (e.openBlock(), e.createElementBlock("div", xy, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(r.value, (B) => (e.openBlock(), e.createElementBlock("span", {
            key: B.id,
            class: "mm-pp__chip"
          }, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ background: e.unref(fe)(B.name).color }),
                "aria-hidden": "true"
              },
              e.toDisplayString(e.unref(fe)(B.name).text),
              5
              /* TEXT, STYLE */
            ),
            e.createTextVNode(
              e.toDisplayString(B.name) + " ",
              1
              /* TEXT */
            ),
            l.locked?.includes(B.id) ? (e.openBlock(), e.createElementBlock(
              "em",
              Jy,
              e.toDisplayString(l.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": y.$t("移除 {name}", { name: B.name }),
              onClick: (k) => f(B.id)
            }, [..._[1] || (_[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Yy))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Qy, [
        _[2] || (_[2] = e.createElementVNode(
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
          "onUpdate:modelValue": _[0] || (_[0] = (B) => u.value = B),
          type: "search",
          placeholder: y.$t("搜索姓名、部门")
        }, null, 8, Xy), [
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
          e.renderList(N.value, (B) => (e.openBlock(), e.createElementBlock("li", {
            key: B.id
          }, [
            e.createElementVNode(
              "p",
              ef,
              e.toDisplayString(B.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(B.people, (k) => (e.openBlock(), e.createElementBlock("button", {
                key: k.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: d(k.id) }]),
                "aria-selected": d(k.id),
                disabled: l.locked?.includes(k.id) && d(k.id),
                "data-test": `mm-pp-${k.id}`,
                onClick: (p) => f(k.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(fe)(k.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(fe)(k.name).text),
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
                  lf,
                  e.toDisplayString(k.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                d(k.id) ? (e.openBlock(), e.createElementBlock("b", nf)) : e.createCommentVNode("v-if", !0)
              ], 10, tf))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        N.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          af,
          e.toDisplayString(y.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, Zy)
    ]));
  }
}), Qe = /* @__PURE__ */ pe(of, [["__scopeId", "data-v-60f28bb6"]]), sf = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, rf = { class: "ss-muted" }, cf = {
  key: 0,
  class: "ss-muted"
}, df = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, mf = ["disabled"], uf = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, u = e.ref([]), a = e.ref([]), d = e.ref([]), o = e.ref(!1), m = e.ref(""), r = e.computed(() => d.value.length !== n.memberIds.length || d.value.some((y) => !n.memberIds.includes(y))), N = e.computed(() => n.memberIds.filter((y) => !d.value.includes(y)).map((y) => u.value.find((_) => _.id === y)?.name || n.members?.find((_) => _.id === y)?.name || y));
    e.watch(() => n.open, async (y) => {
      if (y) {
        d.value = [...n.memberIds], m.value = "";
        try {
          const _ = await ae("people.list"), B = (n.members ?? []).filter((k) => !(_?.people ?? []).some((p) => p.id === k.id)).map((k) => ({ ...k, left: !1 }));
          u.value = [..._?.people ?? [], ...B], a.value = _?.depts ?? [];
        } catch (_) {
          m.value = se.errorMessage(_);
        }
      }
    }, { immediate: !0 });
    async function f() {
      o.value = !0, m.value = "";
      try {
        const y = [.../* @__PURE__ */ new Set([n.ownerId, ...d.value])], _ = await ae("project.members", { id: n.projectId, memberIds: y });
        i("saved", _);
      } catch (y) {
        m.value = se.errorMessage(y);
      } finally {
        o.value = !1;
      }
    }
    return (y, _) => (e.openBlock(), e.createBlock(Ct, {
      open: l.open,
      title: y.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: _[2] || (_[2] = (B) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: _[1] || (_[1] = (B) => i("close"))
          },
          e.toDisplayString(y.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: o.value || !r.value,
          "data-test": "mm-pm-save",
          onClick: f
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
            e.toDisplayString(y.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, mf)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", sf, [
          e.createElementVNode(
            "p",
            rf,
            e.toDisplayString(y.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: d.value,
            "onUpdate:modelValue": _[0] || (_[0] = (B) => d.value = B),
            people: u.value,
            depts: a.value,
            locked: [l.ownerId],
            "locked-hint": y.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          N.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            cf,
            e.toDisplayString(y.$t("将移除：{names}", { names: N.value.join(y.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          m.value ? (e.openBlock(), e.createElementBlock("p", df, [
            _[3] || (_[3] = e.createElementVNode(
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
}), pf = /* @__PURE__ */ pe(uf, [["__scopeId", "data-v-a1802897"]]), vf = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, kf = {
  key: 0,
  class: "mm-pd__loading"
}, gf = {
  key: 1,
  class: "ss-note danger"
}, yf = { class: "mm-pd__head" }, ff = { class: "mm-pd__titlerow" }, $f = ["title"], Nf = ["aria-label"], Vf = ["aria-current"], Ef = ["aria-label", "aria-expanded"], bf = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, hf = ["disabled"], _f = ["disabled"], Bf = { class: "mm-pd__metarow" }, wf = { class: "mm-pd__meta" }, Sf = ["aria-label"], Df = ["title", "aria-label"], Cf = ["title"], Tf = {
  key: 0,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, If = ["aria-label"], Mf = { class: "ss-muted" }, Af = { class: "mm-block-list" }, zf = { class: "t" }, jf = ["onClick"], Lf = {
  class: "mm-pd__tabs",
  role: "tablist"
}, Ff = ["aria-selected", "data-test", "onClick"], Of = { key: 0 }, ul = 10, Pf = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = Me.useDialog(), a = $e.useNotificationStore(), d = e.ref(null), o = e.ref(!1), m = e.ref(!1), r = e.ref(""), N = e.ref("gantt"), f = e.ref(""), y = e.ref(null), _ = e.ref(!1), B = e.ref(!1), k = e.ref(null), p = e.computed(() => d.value?.project ?? null), v = e.computed(() => p.value ? Jr(p.value.status) : 0), H = e.computed(() => !!p.value && p.value.ownerId === ke.value?.me.person?.id), L = e.computed(() => [
      { key: "gantt", title: t.t("甘特图"), count: void 0 },
      { key: "reports", title: t.t("进度报告"), count: p.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]), S = t.listSeparator(), T = e.computed(() => {
      const W = d.value?.members ?? [], C = p.value?.ownerId;
      return [...W.filter((b) => b.id === C), ...W.filter((b) => b.id !== C)];
    }), A = e.computed(() => T.value.length > ul ? T.value.slice(0, ul - 1) : T.value), R = e.computed(() => T.value.slice(A.value.length));
    let h = 0, $ = !1;
    async function V() {
      const W = n.projectId;
      if (!W) return;
      const C = ++h;
      o.value = !0;
      try {
        const b = await ae("project.get", { id: W });
        if ($ || C !== h || W !== n.projectId) return;
        d.value = b, i("role", Yr(b.project, ke.value?.me.person?.id)), r.value = "";
      } catch (b) {
        !$ && C === h && (r.value = se.errorMessage(b));
      } finally {
        !$ && C === h && (o.value = !1);
      }
    }
    e.watch(() => n.projectId, () => {
      d.value = null, y.value = null, _.value = !1, B.value = !1, f.value = "", N.value = "gantt", V();
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      V();
    }), e.watch(() => n.focus?.seq, () => {
      n.focus && (N.value = n.focus.tab, f.value = n.focus.reportId || "");
    }, { immediate: !0 });
    async function E() {
      if (!p.value || m.value) return;
      const W = p.value.id;
      if (!(!await u.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || $ || n.projectId !== W)) {
        m.value = !0, r.value = "";
        try {
          const b = await ae("project.close", { id: W });
          if ($) return;
          if (n.projectId !== W) {
            i("changed");
            return;
          }
          b?.ok ? (y.value = null, a.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), N.value = "summary") : y.value = Xr(b?.items), await V(), i("changed");
        } catch (b) {
          !$ && n.projectId === W && (r.value = se.errorMessage(b));
        } finally {
          $ || (m.value = !1);
        }
      }
    }
    async function M() {
      await V(), i("changed");
    }
    async function K() {
      B.value = !1, a.success(t.t("成员已更新")), await V(), i("changed");
    }
    function J(W) {
      _.value && k.value && !k.value.contains(W.target) && (_.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", J)), e.onBeforeUnmount(() => {
      $ = !0, document.removeEventListener("click", J);
    }), (W, C) => (e.openBlock(), e.createElementBlock("section", vf, [
      o.value && !d.value ? (e.openBlock(), e.createElementBlock("p", kf, [
        C[5] || (C[5] = e.createElementVNode(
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
      r.value ? (e.openBlock(), e.createElementBlock("p", gf, [
        C[6] || (C[6] = e.createElementVNode(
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
      d.value && p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", yf, [
            e.createElementVNode("div", ff, [
              e.createElementVNode("h3", {
                title: p.value.desc || void 0
              }, e.toDisplayString(p.value.name), 9, $f),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(Qr)(p.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(mt)[p.value.status]),
                3
                /* TEXT, CLASS */
              ),
              C[11] || (C[11] = e.createElementVNode(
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
                  e.renderList(e.unref(Sl), (b, Y) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: b },
                    [
                      Y > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: Y <= v.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: Y < v.value, on: Y === v.value }]),
                        "aria-current": Y === v.value ? "step" : void 0
                      }, [
                        C[7] || (C[7] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(mt)[b]),
                          1
                          /* TEXT */
                        )
                      ], 10, Vf)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, Nf),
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
                    "aria-label": W.$t("更多"),
                    "aria-expanded": _.value,
                    "data-test": "mm-project-more",
                    onClick: C[0] || (C[0] = e.withModifiers((b) => _.value = !_.value, ["stop"]))
                  }, [...C[8] || (C[8] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, Ef),
                  _.value ? (e.openBlock(), e.createElementBlock("div", bf, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !d.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: C[1] || (C[1] = (b) => {
                        _.value = !1, B.value = !0;
                      })
                    }, [
                      C[9] || (C[9] = e.createElementVNode(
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
                    ], 8, hf),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: C[2] || (C[2] = (b) => {
                        _.value = !1, V();
                      })
                    }, [
                      C[10] || (C[10] = e.createElementVNode(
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
              d.value.can.close && p.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn primary",
                disabled: m.value,
                "data-test": "mm-project-close",
                onClick: E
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
                  e.toDisplayString(W.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, _f)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 负责人 / 成员数 / 创建时间 + 成员头像（2026-12-02 从概览挪上来） "),
            e.createElementVNode("div", Bf, [
              e.createElementVNode(
                "p",
                wf,
                e.toDisplayString(W.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: d.value.ownerName, n: d.value.members.length, date: e.unref(Ft)(p.value.createdAt) })),
                1
                /* TEXT */
              ),
              d.value.members.length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-avs",
                role: "list",
                "aria-label": W.$t("成员"),
                "data-test": "mm-project-members"
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(A.value, (b) => (e.openBlock(), e.createElementBlock("i", {
                    key: b.id,
                    role: "listitem",
                    class: e.normalizeClass({ owner: b.id === p.value.ownerId }),
                    style: e.normalizeStyle({ background: e.unref(fe)(b.name).color }),
                    title: b.id === p.value.ownerId ? W.$t("{name}（负责人）", { name: b.name }) : b.name,
                    "aria-label": b.name
                  }, e.toDisplayString(e.unref(fe)(b.name).text), 15, Df))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                R.value.length ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  role: "listitem",
                  class: "more",
                  title: R.value.map((b) => b.name).join(e.unref(S)),
                  "data-test": "mm-project-members-more"
                }, "+" + e.toDisplayString(R.value.length), 9, Cf)) : e.createCommentVNode("v-if", !0)
              ], 8, Sf)) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          y.value ? (e.openBlock(), e.createElementBlock("section", Tf, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(W.$t("结项检查未通过，还有 {n} 项未完成", { n: y.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": W.$t("关闭"),
                onClick: C[3] || (C[3] = (b) => y.value = null)
              }, [...C[12] || (C[12] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, If)
            ]),
            e.createElementVNode(
              "p",
              Mf,
              e.toDisplayString(W.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", Af, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(y.value, (b) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${b.kind}-${b.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(yt)(b, d.value.tasks, { canArbitrate: !!d.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(yt)(b, d.value.tasks, { canArbitrate: !!d.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", zf, [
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
                    onClick: (Y) => e.unref(Ce)(e.unref(yt)(b, d.value.tasks, { canArbitrate: !!d.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(yt)(b, d.value.tasks, { canArbitrate: !!d.value.can.close }).action) + " ",
                      1
                      /* TEXT */
                    ),
                    C[13] || (C[13] = e.createElementVNode(
                      "i",
                      { class: "ri-arrow-right-s-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, jf)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("nav", Lf, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(L.value, (b) => (e.openBlock(), e.createElementBlock("button", {
                key: b.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === b.key,
                class: e.normalizeClass({ on: N.value === b.key }),
                "data-test": `mm-pd-tab-${b.key}`,
                onClick: (Y) => N.value = b.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(b.title),
                  1
                  /* TEXT */
                ),
                b.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  Of,
                  e.toDisplayString(b.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, Ff))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          N.value === "gantt" ? (e.openBlock(), e.createBlock(ty, {
            key: 1,
            meetings: d.value.meetings,
            tasks: d.value.tasks
          }, null, 8, ["meetings", "tasks"])) : N.value === "reports" ? (e.openBlock(), e.createBlock(By, {
            key: 2,
            project: p.value,
            "focus-report-id": f.value,
            "can-generate": d.value.can.generateReport ?? p.value.status !== "archived",
            onChanged: M
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(Wy, {
            key: 3,
            project: p.value,
            can: d.value.can,
            members: d.value.members,
            generating: !!d.value.summaryGenerating,
            "is-owner": H.value,
            onChanged: M
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      d.value && p.value ? (e.openBlock(), e.createBlock(pf, {
        key: 3,
        open: B.value,
        "project-id": p.value.id,
        "owner-id": p.value.ownerId,
        "member-ids": p.value.memberIds,
        members: d.value.members,
        onClose: C[4] || (C[4] = (b) => B.value = !1),
        onSaved: K
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Uf = /* @__PURE__ */ pe(Pf, [["__scopeId", "data-v-eaf6aae5"]]), Rf = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, qf = { class: "ss-field" }, Hf = ["placeholder"], Kf = { class: "ss-field" }, Wf = ["placeholder"], Gf = { class: "mm-pcd__cols" }, xf = { class: "mm-pcd__f" }, Yf = { class: "mm-pcd__f" }, Jf = { class: "ss-muted" }, Qf = {
  key: 0,
  class: "ss-note danger"
}, Xf = ["disabled"], Zf = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = e.ref([]), a = e.ref([]), d = e.ref(!1), o = e.ref(""), m = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), r = e.computed(() => [.../* @__PURE__ */ new Set([...m.ownerId ? [m.ownerId] : [], ...m.memberIds])]);
    e.watch(() => n.open, async (f) => {
      if (!f) return;
      const y = ke.value?.me.person?.id || "";
      Object.assign(m, { name: "", desc: "", ownerId: y, memberIds: y ? [y] : [] }), o.value = "";
      try {
        const _ = await ae("people.list");
        u.value = _?.people ?? [], a.value = _?.depts ?? [];
      } catch (_) {
        o.value = se.errorMessage(_);
      }
    }, { immediate: !0 }), e.watch(() => m.ownerId, (f) => {
      f && !m.memberIds.includes(f) && (m.memberIds = [f, ...m.memberIds]);
    });
    async function N() {
      d.value = !0, o.value = "";
      try {
        const f = await ae("project.create", { name: m.name.trim(), desc: m.desc.trim(), ownerId: m.ownerId, memberIds: r.value });
        i("created", f);
      } catch (f) {
        o.value = se.errorMessage(f);
      } finally {
        d.value = !1;
      }
    }
    return (f, y) => (e.openBlock(), e.createBlock(Ct, {
      open: l.open,
      title: f.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: y[5] || (y[5] = (_) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: y[4] || (y[4] = (_) => i("close"))
          },
          e.toDisplayString(f.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: d.value || !m.name.trim() || !m.ownerId,
          "data-test": "mm-pc-submit",
          onClick: N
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
            e.toDisplayString(f.$t("创建项目")),
            1
            /* TEXT */
          )
        ], 8, Xf)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Rf, [
          e.createElementVNode("label", qf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(f.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": y[0] || (y[0] = (_) => m.name = _),
              type: "text",
              maxlength: "60",
              placeholder: f.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, Hf), [
              [e.vModelText, m.name]
            ])
          ]),
          e.createElementVNode("label", Kf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(f.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": y[1] || (y[1] = (_) => m.desc = _),
              rows: "3",
              placeholder: f.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, Wf), [
              [e.vModelText, m.desc]
            ])
          ]),
          e.createElementVNode("div", Gf, [
            e.createElementVNode("div", xf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(f.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: m.ownerId,
                "onUpdate:modelValue": y[2] || (y[2] = (_) => m.ownerId = _),
                people: u.value,
                depts: a.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", Yf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(f.$t("项目成员（{n} 人）", { n: r.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: m.memberIds,
                "onUpdate:modelValue": y[3] || (y[3] = (_) => m.memberIds = _),
                people: u.value,
                depts: a.value,
                locked: m.ownerId ? [m.ownerId] : [],
                "locked-hint": f.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            Jf,
            e.toDisplayString(f.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          o.value ? (e.openBlock(), e.createElementBlock("p", Qf, [
            y[6] || (y[6] = e.createElementVNode(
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
}), e1 = /* @__PURE__ */ pe(Zf, [["__scopeId", "data-v-ed67c1d7"]]), t1 = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, l1 = { class: "mm-pagehead" }, n1 = { class: "mm-search" }, a1 = ["placeholder", "aria-label"], o1 = { class: "mm-pagehead__right" }, s1 = ["aria-label"], r1 = ["aria-selected", "data-test", "onClick"], i1 = {
  key: 0,
  class: "ss-note danger"
}, c1 = { class: "mm-projects__grid" }, d1 = { class: "mm-plist" }, m1 = {
  key: 0,
  class: "mm-plist__empty"
}, u1 = {
  key: 1,
  class: "mm-plist__empty"
}, p1 = ["data-test", "onClick"], v1 = { class: "mm-pcard__top" }, k1 = {
  key: 0,
  class: "mm-pcard__over"
}, g1 = { class: "mm-pcard__bot" }, y1 = { class: "mm-bar" }, f1 = { class: "owner" }, $1 = { class: "mm-plist__foot" }, N1 = { class: "mm-projects__detail" }, V1 = {
  key: 1,
  class: "mm-projects__none"
}, E1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = ["active", "closing", "archived"], u = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, a = $e.useNotificationStore(), d = e.ref([]), o = e.ref("active"), m = e.ref(""), r = e.ref(""), N = e.ref(0), f = e.ref(null), y = e.ref(!1), _ = e.ref(!1), B = e.ref(""), k = n;
    function p(b) {
      bt.value = b, k("role", b);
    }
    e.watch(r, (b) => {
      b || p("");
    });
    const v = e.computed(() => Object.fromEntries(i.map((b) => [b, d.value.filter((Y) => Y.status === b).length]))), H = e.computed(() => {
      const b = m.value.trim().toLowerCase();
      return d.value.filter((Y) => Y.status === o.value && (!b || `${Y.name} ${Y.ownerName}`.toLowerCase().includes(b)));
    }), L = (b) => typeof b.rate == "number" && Number.isFinite(b.rate) ? Ke(b.rate) : Bl(b.done, b.total);
    async function S() {
      _.value = !0;
      try {
        const b = await ae("project.list", {});
        d.value = Array.isArray(b) ? b : [], B.value = "", A();
      } catch (b) {
        B.value = se.errorMessage(b);
      } finally {
        _.value = !1;
      }
    }
    let T = !0;
    function A() {
      const b = d.value.find((Y) => Y.id === r.value);
      if (b) {
        b.status !== o.value && (o.value = b.status);
        return;
      }
      if (!(r.value && f.value)) {
        if (T && !v.value[o.value]) {
          const Y = i.find((oe) => v.value[oe] > 0);
          Y && (o.value = Y);
        }
        T = !1, r.value = H.value[0]?.id ?? "";
      }
    }
    e.watch(o, () => {
      H.value.some((b) => b.id === r.value) || (r.value = H.value[0]?.id ?? "");
    });
    function R(b) {
      r.value = b, f.value = null;
    }
    async function h(b) {
      if (d.value.some((Y) => Y.id === b)) return b;
      for (const Y of d.value)
        try {
          const oe = await ae("project.get", { id: Y.id });
          if (oe?.project?.weeklyReports?.some((de) => de.id === b) || oe?.project?.summary?.id === b) return Y.id;
        } catch {
        }
      return "";
    }
    async function $() {
      const b = Oe.value;
      if (b.tab !== "projects") return;
      const Y = Zr(b.link);
      if (!Y) return;
      let oe = Y.projectId || "", de = Y.reportId;
      if (b.link?.kind === "report" && !b.link.anchor && (oe = await h(b.link.id), oe === b.link.id && (de = void 0)), !oe) {
        a.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const ie = d.value.find((ee) => ee.id === oe);
      ie && (o.value = ie.status), m.value = "", r.value = oe, f.value = { tab: Y.tab, reportId: de, seq: b.seq };
    }
    e.watch(() => Oe.value.seq, () => {
      $();
    });
    async function V(b) {
      y.value = !1, a.success(t.t("项目已创建")), o.value = "active", m.value = "", await S(), b?.id && R(b.id);
    }
    let E = null, M = null, K = 0;
    function J() {
      E && clearTimeout(E), E = setTimeout(() => {
        E = null, K = Date.now(), S(), N.value += 1;
      }, 250);
    }
    function W() {
      E || Date.now() - K < 800 || J();
    }
    s({ refresh: W });
    let C = !1;
    return e.onMounted(async () => {
      K = Date.now(), await S(), !C && (await $(), !C && (M = Re((b) => {
        b.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(b.scope) || J();
      })));
    }), e.onBeforeUnmount(() => {
      C = !0, M?.(), M = null, E && clearTimeout(E), bt.value = "";
    }), (b, Y) => (e.openBlock(), e.createElementBlock("div", t1, [
      e.createCommentVNode(" 顶栏（2026-12-02）：去掉「项目」标题；搜索对齐左侧项目列表，状态筛选对齐右侧详情 "),
      e.createElementVNode("header", l1, [
        e.createElementVNode("label", n1, [
          Y[4] || (Y[4] = e.createElementVNode(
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
            "onUpdate:modelValue": Y[0] || (Y[0] = (oe) => m.value = oe),
            type: "search",
            placeholder: b.$t("搜索项目"),
            "aria-label": b.$t("搜索项目"),
            "data-test": "mm-projects-search"
          }, null, 8, a1), [
            [e.vModelText, m.value]
          ])
        ]),
        e.createElementVNode("div", o1, [
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": b.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(i, (oe) => e.createElementVNode("button", {
                key: oe,
                type: "button",
                role: "tab",
                "aria-selected": o.value === oe,
                class: e.normalizeClass({ on: o.value === oe }),
                "data-test": `mm-projects-filter-${oe}`,
                onClick: (de) => o.value = oe
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(mt)[oe]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(v.value[oe]),
                  1
                  /* TEXT */
                )
              ], 10, r1)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, s1),
          Y[6] || (Y[6] = e.createElementVNode(
            "span",
            { class: "grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(ke)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            "data-test": "mm-project-new",
            onClick: Y[1] || (Y[1] = (oe) => y.value = !0)
          }, [
            Y[5] || (Y[5] = e.createElementVNode(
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
      B.value ? (e.openBlock(), e.createElementBlock("p", i1, [
        Y[7] || (Y[7] = e.createElementVNode(
          "i",
          { class: "ri-error-warning-line" },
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
      e.createElementVNode("div", c1, [
        e.createElementVNode("aside", d1, [
          _.value && !d.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            m1,
            e.toDisplayString(b.$t("加载中…")),
            1
            /* TEXT */
          )) : H.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            u1,
            e.toDisplayString(m.value ? b.$t("没有匹配的项目") : u[o.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(H.value, (oe) => (e.openBlock(), e.createElementBlock("button", {
              key: oe.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: oe.id === r.value }]),
              "data-test": `mm-project-card-${oe.id}`,
              onClick: (de) => R(oe.id)
            }, [
              e.createElementVNode("span", v1, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(oe.name),
                  1
                  /* TEXT */
                ),
                oe.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  k1,
                  e.toDisplayString(b.$t("逾期 {n}", { n: oe.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", g1, [
                e.createElementVNode("i", y1, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${L(oe)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(L(oe)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  f1,
                  e.toDisplayString(oe.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, p1))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            $1,
            e.toDisplayString(b.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", N1, [
          r.value ? (e.openBlock(), e.createBlock(Uf, {
            key: 0,
            "project-id": r.value,
            "refresh-seq": N.value,
            focus: f.value,
            onChanged: S,
            onRole: p
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", V1, [
            Y[9] || (Y[9] = e.createElementVNode(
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
              e.toDisplayString(d.value.length ? b.$t("选择左侧的一个项目查看详情") : b.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !d.value.length && e.unref(ke)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: Y[2] || (Y[2] = (oe) => y.value = !0)
            }, [
              Y[8] || (Y[8] = e.createElementVNode(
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
      e.createVNode(e1, {
        open: y.value,
        onClose: Y[3] || (Y[3] = (oe) => y.value = !1),
        onCreated: V
      }, null, 8, ["open"])
    ]));
  }
}), b1 = /* @__PURE__ */ pe(E1, [["__scopeId", "data-v-952ccf24"]]), h1 = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, _1 = { class: "mm-rec__tip" }, B1 = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, w1 = { class: "mm-rec__bar" }, S1 = ["disabled"], D1 = {
  key: 0,
  class: "mm-rec__dot"
}, C1 = { class: "mm-rec__meter" }, T1 = {
  key: 0,
  class: "ss-note warn"
}, I1 = ["src"], M1 = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, pl = 10, A1 = 15, z1 = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(l, { emit: s }) {
    const n = s, i = e.ref("idle"), u = e.ref(0), a = e.ref(0), d = e.ref(""), o = e.ref("");
    let m = null, r = null, N = [], f = null, y = 0, _ = null, B = 0;
    function k() {
      f && (clearInterval(f), f = null), y && (cancelAnimationFrame(y), y = 0);
      try {
        m?.getTracks().forEach((S) => S.stop());
      } catch {
      }
      m = null;
      try {
        _?.close();
      } catch {
      }
      _ = null, a.value = 0;
    }
    function p() {
      for (const S of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(S)) return S;
        } catch {
        }
      return "";
    }
    async function v() {
      d.value = "", o.value && (URL.revokeObjectURL(o.value), o.value = ""), n("reset");
      try {
        m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (T) {
        d.value = T?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: T?.message || "-" }), k();
        return;
      }
      const S = p();
      try {
        r = S ? new MediaRecorder(m, { mimeType: S }) : new MediaRecorder(m);
      } catch (T) {
        d.value = t.t("这台电脑不支持录音：{p0}", { p0: T?.message || "-" }), k();
        return;
      }
      N = [], r.ondataavailable = (T) => {
        T.data && T.data.size && N.push(T.data);
      }, r.onstop = () => void L(r?.mimeType || S);
      try {
        _ = new AudioContext();
        const T = _.createAnalyser();
        T.fftSize = 1024, _.createMediaStreamSource(m).connect(T);
        const A = new Uint8Array(T.fftSize), R = () => {
          T.getByteTimeDomainData(A);
          let h = 0;
          for (const $ of A) h = Math.max(h, Math.abs($ - 128));
          a.value = Math.min(100, Math.round(h / 128 * 140)), y = requestAnimationFrame(R);
        };
        R();
      } catch {
      }
      B = Date.now(), u.value = 0, i.value = "recording", r.start(250), f = setInterval(() => {
        u.value = Math.floor((Date.now() - B) / 1e3), u.value >= A1 && H();
      }, 200);
    }
    function H() {
      r && r.state !== "inactive" && r.stop(), f && (clearInterval(f), f = null);
    }
    async function L(S) {
      const T = Math.round((Date.now() - B) / 100) / 10;
      k(), i.value = "done", u.value = Math.round(T);
      const A = new Blob(N, { type: S || "audio/webm" });
      if (!A.size) {
        d.value = t.t("没有录到声音，请重录");
        return;
      }
      o.value = URL.createObjectURL(A);
      const R = new Uint8Array(await A.arrayBuffer());
      let h = "";
      for (let V = 0; V < R.length; V += 32768) h += String.fromCharCode(...R.subarray(V, V + 32768));
      const $ = /ogg/.test(S) ? "ogg" : /mp4/.test(S) ? "m4a" : "webm";
      n("recorded", { data: btoa(h), ext: $, seconds: T });
    }
    return e.onBeforeUnmount(() => {
      try {
        r && r.state !== "inactive" && r.stop();
      } catch {
      }
      k(), o.value && URL.revokeObjectURL(o.value);
    }), (S, T) => (e.openBlock(), e.createElementBlock("div", h1, [
      e.createElementVNode(
        "p",
        _1,
        e.toDisplayString(S.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        B1,
        e.toDisplayString(l.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", w1, [
        i.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", i.value === "idle" ? "primary" : ""]),
          disabled: l.disabled,
          "data-test": "mm-rec-start",
          onClick: v
        }, [
          T[0] || (T[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(i.value === "idle" ? S.$t("开始录音") : S.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, S1)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: H
        }, [
          T[1] || (T[1] = e.createElementVNode(
            "i",
            { class: "ri-stop-circle-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(S.$t("停止录音")),
            1
            /* TEXT */
          )
        ])),
        e.createElementVNode(
          "span",
          {
            class: e.normalizeClass(["mm-rec__time", { live: i.value === "recording", short: u.value > 0 && u.value < pl && i.value !== "recording" }])
          },
          [
            i.value === "recording" ? (e.openBlock(), e.createElementBlock("i", D1)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(S.$t("{s} 秒", { s: u.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", C1, [
          e.createElementVNode(
            "b",
            {
              style: e.normalizeStyle({ width: `${a.value}%` })
            },
            null,
            4
            /* STYLE */
          )
        ])
      ]),
      i.value === "done" && u.value < pl ? (e.openBlock(), e.createElementBlock("p", T1, [
        T[2] || (T[2] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(S.$t("录音不足 10 秒，建议重录")),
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
      }, null, 8, I1)) : e.createCommentVNode("v-if", !0),
      d.value ? (e.openBlock(), e.createElementBlock("p", M1, [
        T[3] || (T[3] = e.createElementVNode(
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
}), zl = /* @__PURE__ */ pe(z1, [["__scopeId", "data-v-f9d93abd"]]), j1 = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, L1 = { class: "mm-sp__head" }, F1 = { class: "ss-actions" }, O1 = ["disabled"], P1 = ["disabled", "title"], U1 = {
  key: 0,
  class: "ss-note warn"
}, R1 = { class: "ss-muted mm-sv__tip" }, q1 = {
  key: 2,
  class: "ss-note danger"
}, H1 = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, K1 = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, W1 = { class: "mm-sv__num" }, G1 = { class: "mm-sv__bar" }, x1 = { class: "mm-bar" }, Y1 = { class: "mm-sv__tools" }, J1 = {
  class: "mm-subtabs",
  role: "tablist"
}, Q1 = ["aria-selected", "data-test", "onClick"], X1 = { class: "mm-search" }, Z1 = ["placeholder", "aria-label"], e$ = { class: "ss-table-wrap" }, t$ = { class: "ss-table mm-sv__table" }, l$ = { class: "mm-sv__ck" }, n$ = ["checked", "disabled", "aria-label", "title"], a$ = { class: "num" }, o$ = { key: 0 }, s$ = {
  colspan: "7",
  class: "mm-sv__empty"
}, r$ = ["data-test"], i$ = { class: "mm-sv__ck" }, c$ = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], d$ = ["data-test"], m$ = { class: "mm-sv__st" }, u$ = ["title"], p$ = ["title", "data-test"], v$ = ["title", "data-test"], k$ = { class: "mono" }, g$ = ["data-test"], y$ = { class: "mono" }, f$ = { class: "num" }, $$ = ["disabled", "data-test", "onClick"], N$ = ["disabled", "onClick"], V$ = ["disabled", "data-test", "onClick"], E$ = ["disabled", "data-test", "title", "onClick"], b$ = ["disabled", "data-test", "onClick"], h$ = ["disabled", "data-test", "onClick"], _$ = ["disabled", "data-test", "onClick"], B$ = ["disabled", "data-test", "onClick"], w$ = ["disabled", "data-test", "onClick"], S$ = ["onClick"], D$ = { class: "mm-sv__foot" }, C$ = ["aria-label"], T$ = ["disabled", "aria-label"], I$ = ["aria-current", "onClick"], M$ = ["disabled", "aria-label"], A$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, z$ = { class: "mm-sv__f" }, j$ = { class: "mm-sv__f" }, L$ = {
  key: 0,
  class: "ss-muted"
}, F$ = { class: "mm-sv__consent" }, O$ = {
  key: 0,
  class: "ss-note danger"
}, P$ = ["disabled"], U$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, R$ = { class: "mm-sv__f" }, q$ = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, H$ = { class: "mm-sv__consent" }, K$ = ["disabled"], W$ = { key: 0 }, G$ = { key: 1 }, x$ = {
  key: 1,
  class: "ss-note danger"
}, Y$ = ["disabled"], J$ = 8, Q$ = /* @__PURE__ */ e.defineComponent({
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
    ], n = l, i = Me.useDialog(), u = $e.useNotificationStore(), a = e.ref([]), d = e.ref(!1), o = e.ref(!1), m = e.ref(""), r = e.ref({}), N = e.ref(null), f = e.ref("all"), y = e.ref(""), _ = e.ref(1), B = e.ref(!1), k = e.reactive({ personId: "", path: "", consent: !1 }), p = e.ref(""), v = e.ref(null), H = e.ref(!1), L = e.reactive({ personId: "", consent: !1, recorded: null }), S = e.ref(""), T = e.computed(() => !!ke.value?.pushChannel || !!ke.value?.wecomConnected), A = e.computed(() => ke.value?.me.person?.id || ""), R = e.computed(() => !!ke.value?.me.isAdmin);
    function h(q) {
      const g = q.collectedBy && q.collectedBy !== q.person.id ? t.t("{name} 代为采集", { name: q.collectedByName || q.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: q.consentBy && q.consentBy !== q.person.id ? q.consentByName || q.consentBy : t.t("本人"), by: g });
    }
    function $(q) {
      const g = q.quality;
      return g ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: g.speechSec, snr: g.snrDb, lv: g.levelDb }) : "";
    }
    function V(q) {
      return (q.samples || []).map((g) => t.t("{title}（{s} 秒）", { title: g.meetingTitle || g.meetingId, s: g.seconds })).join(`
`);
    }
    const E = e.computed(() => ke.value?.pushChannel === "webhook"), M = e.computed(() => a.value.filter((q) => q.status === "collected").length), K = e.computed(() => Bl(M.value, a.value.length)), J = (q) => q === "all" ? a.value.length : a.value.filter((g) => g.status === q).length, W = e.computed(() => a.value.filter((q) => f.value === "all" || q.status === f.value).filter((q) => Kt(q.person, q.deptName, y.value)).sort((q, g) => q.status === g.status ? (g.enrolledAt || 0) - (q.enrolledAt || 0) : q.status === "missing" ? -1 : 1)), C = e.computed(() => Dl(W.value, _.value, J$)), b = e.ref(/* @__PURE__ */ new Set()), Y = e.ref(null), oe = e.computed(() => b.value.size > 0), de = e.computed(() => W.value.filter((q) => !q.left).map((q) => q.person.id)), ie = e.computed(() => Cl(b.value, de.value));
    e.watch([ie, Y], ([q, g]) => {
      g && (g.indeterminate = q === "some");
    }, { immediate: !0 });
    const ee = e.computed(() => cl(a.value, b.value)), F = e.computed(() => a.value.filter((q) => !q.left && q.status === "missing").length), z = e.computed(() => oe.value ? t.t("复制所选 {n} 人的链接", { n: ee.value.rows.length }) : F.value ? t.t("复制采集链接（未采集 {n} 人）", { n: F.value }) : t.t("复制采集链接")), c = e.computed(() => oe.value ? E.value ? t.t("发到企微群（所选 {n} 人）", { n: ee.value.rows.length }) : t.t("推送给所选 {n} 人", { n: ee.value.rows.length }) : E.value ? t.t("发送到企微群（未采集 {n} 人）", { n: F.value }) : t.t("推送到企微（未采集 {n} 人）", { n: F.value }));
    function U(q) {
      if (q.left) return;
      const g = new Set(b.value);
      g.has(q.person.id) ? g.delete(q.person.id) : g.add(q.person.id), b.value = g;
    }
    function I() {
      b.value = ei(b.value, de.value);
    }
    function ne() {
      b.value = /* @__PURE__ */ new Set();
    }
    async function Q() {
      d.value = !0;
      try {
        const q = await ae("voiceprint.list");
        if (a.value = Array.isArray(q) ? q : [], b.value.size) {
          const g = new Set(a.value.filter((G) => !G.left).map((G) => G.person.id)), w = new Set([...b.value].filter((G) => g.has(G)));
          w.size !== b.value.size && (b.value = w);
        }
        m.value = "";
      } catch (q) {
        m.value = se.errorMessage(q);
      } finally {
        d.value = !1;
      }
    }
    e.watch(() => n.refreshSeq, () => {
      Q();
    }, { immediate: !0 }), e.watch(() => L.personId, () => {
      L.consent = !1;
    });
    const j = (q) => a.value.find((g) => g.person.id === q)?.person.name || n.people.find((g) => g.id === q)?.name || q, D = e.computed(() => {
      const q = a.value.find((G) => G.person.id === L.personId), g = q?.person || n.people.find((G) => G.id === L.personId), w = q?.deptName || n.depts.find((G) => G.id === g?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: w,
        name: g?.name || ""
      });
    });
    async function x() {
      const q = await ae("voiceprint.link"), g = {};
      if (q && typeof q == "object" && Array.isArray(q.links))
        for (const ue of q.links) ue?.personId && ue.url && (g[ue.personId] = ue.url);
      const w = ke.value?.me.person?.id, G = St(q);
      if (w && G && !g[w] && (g[w] = G), !Object.keys(g).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return r.value = g, g;
    }
    async function re() {
      o.value = !0, m.value = "";
      try {
        const q = await x(), g = cl(a.value, b.value, { fallbackAll: !0 }), w = g.rows.filter((ue) => q[ue.person.id]);
        if (!w.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const G = w.map((ue) => `${ue.person.name}${ue.deptName ? ` · ${ue.deptName}` : ""}${t.t("：")}${q[ue.person.id]}`).join(`
`);
        await Dt(G) ? u.success(g.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: w.length }) : g.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: w.length }) : t.t("已复制 {n} 人的采集链接", { n: w.length })) : m.value = t.t("复制失败，请重试");
      } catch (q) {
        m.value = se.errorMessage(q);
      } finally {
        o.value = !1;
      }
    }
    async function me(q) {
      o.value = !0, m.value = "";
      try {
        const w = (r.value[q.person.id] ? r.value : await x())[q.person.id];
        if (!w) throw new Error(t.t("没拿到 {name} 的采集链接", { name: q.person.name }));
        await Dt(w) && u.success(t.t("已复制 {name} 的采集链接", { name: q.person.name }));
      } catch (g) {
        m.value = se.errorMessage(g);
      } finally {
        o.value = !1;
      }
    }
    async function ye() {
      const q = ee.value, g = q.mode === "picked", w = g && q.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: q.collected }) : "";
      if (await i.confirm({
        title: E.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: g ? (E.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: q.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: q.rows.length })) + w : E.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        o.value = !0, m.value = "", N.value = null;
        try {
          const ue = await ae(
            "voiceprint.send",
            g ? { personIds: q.rows.map((De) => De.person.id) } : void 0
          );
          N.value = { sent: Number(ue?.sent) || 0, failed: Array.isArray(ue?.failed) ? ue.failed : [] }, ue?.skipped ? u.success(t.t("所有人都已采集过声纹，不用再发")) : N.value.failed.length || u.success(ue?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (ue) {
          m.value = se.errorMessage(ue);
        } finally {
          o.value = !1;
        }
      }
    }
    async function he(q) {
      if (await i.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: q.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        o.value = !0, m.value = "";
        try {
          await ae("voiceprint.delete", { personId: q.person.id }), u.success(t.t("已删除并撤回授权")), await Q();
        } catch (w) {
          m.value = se.errorMessage(w);
        } finally {
          o.value = !1;
        }
      }
    }
    async function Ve(q) {
      if (await i.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: q.person.name, n: q.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        o.value = !0, m.value = "";
        try {
          await ae("voiceprint.samples.clear", { personId: q.person.id }), u.success(t.t("已删除补充样本")), await Q();
        } catch (w) {
          m.value = se.errorMessage(w);
        } finally {
          o.value = !1;
        }
      }
    }
    async function Se(q) {
      const g = !q.autoLearn;
      if (!(!g && !await i.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: q.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        o.value = !0, m.value = "";
        try {
          await ae("voiceprint.autoLearn.set", { enabled: g, ...q.person.id !== A.value ? { personId: q.person.id } : {} }), u.success(g ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await Q();
        } catch (w) {
          m.value = se.errorMessage(w);
        } finally {
          o.value = !1;
        }
      }
    }
    function ge(q) {
      Object.assign(k, { personId: q, path: "", consent: !1 }), p.value = "", v.value && (v.value.value = ""), B.value = !0;
    }
    function Te(q) {
      const g = q.target.files?.[0];
      k.path = ai(g), p.value = g && !k.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function Ie() {
      o.value = !0, p.value = "";
      try {
        await ae("voiceprint.enroll", { personId: k.personId, path: k.path, consent: !0 }), B.value = !1, u.success(t.t("声纹已采集")), await Q();
      } catch (q) {
        p.value = se.errorMessage(q);
      } finally {
        o.value = !1;
      }
    }
    function Be(q) {
      Object.assign(L, { personId: q, consent: !1, recorded: null }), S.value = "", H.value = !0;
    }
    async function we() {
      if (!(!L.recorded || !L.personId)) {
        o.value = !0, S.value = "";
        try {
          const q = await ae("voiceprint.enrollData", {
            personId: L.personId,
            consent: !0,
            data: L.recorded.data,
            ext: L.recorded.ext
          });
          H.value = !1, u.success(q?.seconds ? t.t("声纹已采集（{s} 秒）", { s: q.seconds }) : t.t("声纹已采集")), await Q();
        } catch (q) {
          S.value = se.errorMessage(q);
        } finally {
          o.value = !1;
        }
      }
    }
    return (q, g) => (e.openBlock(), e.createElementBlock("div", j1, [
      e.createElementVNode("header", L1, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(q.$t("声纹库")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(q.$t("员工在企微里打开采集链接，授权同意后录 10～15 秒，用于会议发言人识别（只在本场参会人中比对）")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", F1, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value || oe.value && !ee.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: re
          }, [
            g[16] || (g[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(z.value),
              1
              /* TEXT */
            )
          ], 8, O1),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !T.value || oe.value && !ee.value.rows.length,
            title: T.value ? "" : q.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: ye
          }, [
            g[17] || (g[17] = e.createElementVNode(
              "i",
              { class: "ri-send-plane-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(c.value),
              1
              /* TEXT */
            )
          ], 8, P1)
        ])
      ]),
      T.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", U1, [
        g[18] || (g[18] = e.createElementVNode(
          "i",
          { class: "ri-information-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(q.$t("未连接企微：先在「消息推送」里配置企微自建应用或群机器人才能推送；也可以复制采集链接自己发。采集链接要先在「手机端」开启手机页服务。")),
          1
          /* TEXT */
        )
      ])),
      e.createElementVNode(
        "p",
        R1,
        e.toDisplayString(q.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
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
            " " + e.toDisplayString(q.$t("已推送 {a} 人", { a: N.value.sent })),
            1
            /* TEXT */
          ),
          N.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(q.$t("，{b} 人失败：{names}", { b: N.value.failed.length, names: N.value.failed.slice(0, 6).map((w) => q.$t("{p0}（{p1}）", { p0: j(w.personId), p1: e.unref(be)(w.error, q.$t("发送失败")) })).join(q.$t("；")) })),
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
      m.value ? (e.openBlock(), e.createElementBlock("p", q1, [
        g[19] || (g[19] = e.createElementVNode(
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
      oe.value ? (e.openBlock(), e.createElementBlock("div", H1, [
        g[20] || (g[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(q.$t("已选 {n} 人", { n: ee.value.rows.length })),
            1
            /* TEXT */
          ),
          ee.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(q.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: ee.value.collected })),
                1
                /* TEXT */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        g[21] || (g[21] = e.createElementVNode(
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
            onClick: ne
          },
          e.toDisplayString(q.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", K1, [
        e.createElementVNode("div", W1, [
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
            "/ " + e.toDisplayString(q.$t("{n} 人", { n: a.value.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(q.$t("已采集")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", G1, [
          e.createElementVNode("i", x1, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${K.value}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(q.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: K.value, n: a.value.length - M.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", Y1, [
        e.createElementVNode("nav", J1, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(s, (w) => e.createElementVNode("button", {
              key: w.key,
              type: "button",
              role: "tab",
              "aria-selected": f.value === w.key,
              class: e.normalizeClass({ on: f.value === w.key }),
              "data-test": `mm-vp-filter-${w.key}`,
              onClick: (G) => {
                f.value = w.key, _.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(w.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(J(w.key)),
                1
                /* TEXT */
              )
            ], 10, Q1)),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        g[25] || (g[25] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", X1, [
          g[22] || (g[22] = e.createElementVNode(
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
            "onUpdate:modelValue": g[0] || (g[0] = (w) => y.value = w),
            type: "search",
            placeholder: q.$t("搜索员工"),
            "aria-label": q.$t("搜索员工"),
            onInput: g[1] || (g[1] = (w) => _.value = 1)
          }, null, 40, Z1), [
            [e.vModelText, y.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: g[2] || (g[2] = (w) => Be(""))
        }, [
          g[23] || (g[23] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(q.$t("现场录音")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-import",
          onClick: g[3] || (g[3] = (w) => ge(""))
        }, [
          g[24] || (g[24] = e.createElementVNode(
            "i",
            { class: "ri-upload-2-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(q.$t("导入录音代为采集")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", e$, [
        e.createElementVNode("table", t$, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", l$, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: Y,
                  type: "checkbox",
                  checked: ie.value === "all",
                  disabled: !de.value.length,
                  "aria-label": q.$t("全选当前筛选结果"),
                  title: q.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: de.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: I
                }, null, 40, n$)
              ]),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(q.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(q.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(q.$t("状态")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(q.$t("授权时间（个保法单独同意）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(q.$t("采集时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                a$,
                e.toDisplayString(q.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            C.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", o$, [
              e.createElementVNode(
                "td",
                s$,
                e.toDisplayString(d.value ? q.$t("加载中…") : q.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(C.value.rows, (w) => (e.openBlock(), e.createElementBlock("tr", {
                key: w.person.id,
                class: e.normalizeClass({ picked: b.value.has(w.person.id) }),
                "data-test": `mm-vp-row-${w.person.id}`
              }, [
                e.createElementVNode("td", i$, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: b.value.has(w.person.id),
                    disabled: !!w.left,
                    "aria-label": q.$t("选择 {name}", { name: w.person.name }),
                    title: w.left ? q.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${w.person.id}`,
                    onChange: (G) => U(w)
                  }, null, 40, c$)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(rt, {
                    name: w.person.name
                  }, null, 8, ["name"]),
                  w.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${w.person.id}`
                  }, e.toDisplayString(q.$t("已离职")), 9, d$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(w.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", m$, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", w.status === "collected" ? "ok" : "warn"]),
                      title: $(w)
                    }, e.toDisplayString(w.status === "collected" ? q.$t("已采集") : q.$t("未采集")), 11, u$),
                    w.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: q.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${w.person.id}`
                    }, e.toDisplayString(q.$t("建议重录")), 9, p$)) : e.createCommentVNode("v-if", !0),
                    w.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: q.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${w.person.id}`
                    }, [
                      g[26] || (g[26] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(w.extraCount ? q.$t("会议补充 {n} 条", { n: w.extraCount }) : q.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, v$)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", k$, [
                  e.createTextVNode(
                    e.toDisplayString(w.consentAt ? e.unref(We)(w.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  w.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${w.person.id}`
                  }, e.toDisplayString(h(w)), 9, g$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  y$,
                  e.toDisplayString(w.enrolledAt ? e.unref(We)(w.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", f$, [
                  w.status === "collected" && w.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: o.value,
                    "data-test": `mm-vp-del-${w.person.id}`,
                    onClick: (G) => he(w)
                  }, e.toDisplayString(q.$t("删除（已离职）")), 9, $$)) : w.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      w.person.id === A.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (G) => Se(w)
                          }, e.toDisplayString(w.autoLearn ? q.$t("关闭会议补充") : q.$t("开启会议补充")), 9, N$),
                          g[27] || (g[27] = e.createElementVNode(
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
                      )) : R.value && w.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-learn-off-${w.person.id}`,
                            onClick: (G) => Se(w)
                          }, e.toDisplayString(q.$t("关闭会议补充")), 9, V$),
                          g[28] || (g[28] = e.createElementVNode(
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
                      w.extraCount && (w.person.id === A.value || R.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-samples-clear-${w.person.id}`,
                            title: V(w),
                            onClick: (G) => Ve(w)
                          }, e.toDisplayString(q.$t("删除补充样本")), 9, E$),
                          g[29] || (g[29] = e.createElementVNode(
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
                      w.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 3 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-copy-${w.person.id}`,
                            onClick: (G) => me(w)
                          }, e.toDisplayString(q.$t("复制重录链接")), 9, b$),
                          g[30] || (g[30] = e.createElementVNode(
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
                        "data-test": `mm-vp-rec-${w.person.id}`,
                        onClick: (G) => Be(w.person.id)
                      }, e.toDisplayString(q.$t("现场重录")), 9, h$),
                      g[31] || (g[31] = e.createElementVNode(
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
                        "data-test": `mm-vp-del-${w.person.id}`,
                        onClick: (G) => he(w)
                      }, e.toDisplayString(q.$t("删除（撤回授权）")), 9, _$)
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
                        "data-test": `mm-vp-rec-${w.person.id}`,
                        onClick: (G) => Be(w.person.id)
                      }, e.toDisplayString(q.$t("现场录音")), 9, B$),
                      g[32] || (g[32] = e.createElementVNode(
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
                        "data-test": `mm-vp-copy-${w.person.id}`,
                        onClick: (G) => me(w)
                      }, e.toDisplayString(q.$t("复制链接")), 9, w$),
                      g[33] || (g[33] = e.createElementVNode(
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
                        onClick: (G) => ge(w.person.id)
                      }, e.toDisplayString(q.$t("代为采集")), 9, S$)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, r$))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", D$, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(q.$t("共 {n} 人", { n: W.value.length })),
          1
          /* TEXT */
        ),
        g[36] || (g[36] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        C.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": q.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: C.value.page <= 1,
            "aria-label": q.$t("上一页"),
            onClick: g[4] || (g[4] = (w) => _.value = C.value.page - 1)
          }, [...g[34] || (g[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, T$),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(C.value.pages, (w) => (e.openBlock(), e.createElementBlock("button", {
              key: w,
              type: "button",
              class: e.normalizeClass({ on: w === C.value.page }),
              "aria-current": w === C.value.page ? "page" : void 0,
              onClick: (G) => _.value = w
            }, e.toDisplayString(w), 11, I$))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: C.value.page >= C.value.pages,
            "aria-label": q.$t("下一页"),
            onClick: g[5] || (g[5] = (w) => _.value = C.value.page + 1)
          }, [...g[35] || (g[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, M$)
        ], 8, C$)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(Ct, {
        open: B.value,
        title: q.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: q.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: g[9] || (g[9] = (w) => B.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: g[8] || (g[8] = (w) => B.value = !1)
            },
            e.toDisplayString(q.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !k.personId || !k.path || !k.consent,
            "data-test": "mm-vp-import-submit",
            onClick: Ie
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
              e.toDisplayString(q.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, P$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", A$, [
            e.createElementVNode("div", z$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(q.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: k.personId,
                "onUpdate:modelValue": g[6] || (g[6] = (w) => k.personId = w),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", j$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(q.$t("录音文件")),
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
                  onChange: Te
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              k.path ? (e.openBlock(), e.createElementBlock(
                "small",
                L$,
                e.toDisplayString(k.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", F$, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": g[7] || (g[7] = (w) => k.consent = w),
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
                e.toDisplayString(q.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", O$, [
              g[37] || (g[37] = e.createElementVNode(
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
            ])) : e.createCommentVNode("v-if", !0)
          ])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["open", "title", "description"]),
      e.createVNode(Ct, {
        open: H.value,
        title: q.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: q.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: g[15] || (g[15] = (w) => H.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: g[14] || (g[14] = (w) => H.value = !1)
            },
            e.toDisplayString(q.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !L.personId || !L.recorded || !L.consent,
            "data-test": "mm-vp-rec-submit",
            onClick: we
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
              e.toDisplayString(q.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, Y$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", U$, [
            e.createElementVNode("div", R$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(q.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: L.personId,
                "onUpdate:modelValue": g[10] || (g[10] = (w) => L.personId = w),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              L.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                q$,
                e.toDisplayString(q.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            H.value ? (e.openBlock(), e.createBlock(zl, {
              key: 0,
              script: D.value,
              disabled: o.value,
              onRecorded: g[11] || (g[11] = (w) => L.recorded = w),
              onReset: g[12] || (g[12] = (w) => L.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", H$, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": g[13] || (g[13] = (w) => L.consent = w),
                type: "checkbox",
                disabled: !L.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, K$), [
                [e.vModelCheckbox, L.consent]
              ]),
              L.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                G$,
                e.toDisplayString(L.personId === A.value ? q.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : q.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                W$,
                e.toDisplayString(q.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            S.value ? (e.openBlock(), e.createElementBlock("p", x$, [
              g[38] || (g[38] = e.createElementVNode(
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
          ])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["open", "title", "description"])
    ]));
  }
}), X$ = /* @__PURE__ */ pe(Q$, [["__scopeId", "data-v-69ad4877"]]), Z$ = {
  class: "mm-so",
  "data-test": "mm-org"
}, eN = { class: "mm-sp__head" }, tN = { class: "ss-actions" }, lN = ["disabled"], nN = ["disabled"], aN = {
  key: 0,
  class: "ss-note warn"
}, oN = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, sN = {
  key: 2,
  class: "ss-note danger"
}, rN = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, iN = { class: "mm-so__lasthead" }, cN = {
  key: 0,
  class: "ss-chip bad"
}, dN = {
  key: 0,
  class: "ss-note danger"
}, mN = { class: "mm-so__diff" }, uN = ["disabled", "aria-expanded", "onClick"], pN = {
  key: 1,
  class: "mm-so__names"
}, vN = {
  key: 4,
  class: "ss-muted"
}, kN = { class: "mm-so__cols" }, gN = ["aria-label"], yN = { class: "mm-so__cap" }, fN = ["data-test", "onClick"], $N = {
  key: 0,
  class: "ss-muted"
}, NN = { class: "ss-table-wrap" }, VN = { class: "ss-table" }, EN = { key: 0 }, bN = {
  colspan: "7",
  class: "mm-so__empty"
}, hN = ["data-test"], _N = ["placeholder"], BN = ["placeholder"], wN = { class: "mm-so__ops" }, SN = ["disabled", "onClick"], DN = ["title"], CN = { class: "mono" }, TN = { class: "mm-so__ops" }, IN = ["data-test", "onClick"], MN = /* @__PURE__ */ e.defineComponent({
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
    ], i = l, u = s, a = $e.useNotificationStore(), d = e.ref(!1), o = e.ref(""), m = e.ref(null), r = e.ref(""), N = e.ref(""), f = e.computed(() => !!ke.value?.wecomConnected), y = (V) => ke.value?.org.source !== "demo" || !!V.wecomIdManual, _ = (V) => V.mobile || V.wecomUserId && y(V) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), B = e.ref(""), k = e.reactive({ mobile: "", wecomUserId: "" });
    function p(V) {
      B.value = V.id, k.mobile = V.mobile || "", k.wecomUserId = V.wecomUserId && y(V) ? V.wecomUserId : "";
    }
    async function v(V) {
      d.value = !0, o.value = "";
      try {
        const E = { personId: V.id, mobile: k.mobile.trim() };
        (k.wecomUserId.trim() || y(V)) && (E.wecomUserId = k.wecomUserId.trim()), await ae("org.person.contact", E), B.value = "", a.success(t.t("已保存")), u("changed");
      } catch (E) {
        o.value = se.errorMessage(E);
      } finally {
        d.value = !1;
      }
    }
    async function H() {
      d.value = !0, o.value = "";
      try {
        const V = await ae("org.importFile");
        if (!V) return;
        m.value = V, a.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: V.added.length, b: V.changed.length, c: V.left.length })), u("changed");
      } catch (V) {
        o.value = se.errorMessage(V);
      } finally {
        d.value = !1;
      }
    }
    const L = e.computed(() => m.value ?? ke.value?.org.lastSync ?? null), S = e.computed(() => i.people.filter((V) => V.deptId === N.value && !V.left)), T = (V) => i.people.find((E) => E.id === V)?.name || V, A = (V) => i.people.filter((E) => E.deptId === V && !E.left).length, R = (V) => V.leaderIds.map(T).join(t.t("、")), h = (V) => {
      const E = i.depts.find((M) => M.id === N.value);
      return E ? E.leaderIds.indexOf(V) + 1 : 0;
    };
    e.watch(() => i.depts, (V) => {
      V.some((E) => E.id === N.value) || (N.value = V[0]?.id ?? "");
    }, { immediate: !0 });
    async function $() {
      d.value = !0, o.value = "";
      try {
        const V = await ae("org.sync");
        m.value = V, V?.error ? o.value = be(V.error, t.t("同步出错")) : a.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: V?.added?.length ?? 0, b: V?.changed?.length ?? 0, c: V?.left?.length ?? 0 })), u("changed");
      } catch (V) {
        o.value = se.errorMessage(V);
      } finally {
        d.value = !1;
      }
    }
    return (V, E) => (e.openBlock(), e.createElementBlock("div", Z$, [
      e.createElementVNode("header", eN, [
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
              onClick: E[0] || (E[0] = (M) => e.unref(Ae)(e.unref(Ue).contacts))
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
        e.createElementVNode("div", tN, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value,
            "data-test": "mm-org-import",
            onClick: H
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
          ], 8, lN),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value,
            "data-test": "mm-org-sync",
            onClick: $
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
          ], 8, nN)
        ])
      ]),
      f.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", aN, [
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
      L.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", oN, [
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
            e.renderList(L.value.warnings, (M, K) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: K },
              e.toDisplayString(M),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      o.value ? (e.openBlock(), e.createElementBlock("p", sN, [
        E[8] || (E[8] = e.createElementVNode(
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
      L.value ? (e.openBlock(), e.createElementBlock("section", rN, [
        e.createElementVNode("div", iN, [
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
            e.toDisplayString(e.unref(We)(L.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(V.$t("操作人 {name}", { name: T(L.value.by) })),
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
            cN,
            e.toDisplayString(V.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        L.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          dN,
          e.toDisplayString(e.unref(be)(L.value.error, V.$t("同步出错"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", mN, [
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
                  "aria-expanded": r.value === M.key,
                  onClick: (K) => r.value = r.value === M.key ? "" : M.key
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
                ], 8, uN)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        r.value && L.value[r.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          pN,
          e.toDisplayString(L.value[r.value].map(T).join(V.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        vN,
        e.toDisplayString(V.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", kN, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": V.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            yN,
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
              class: e.normalizeClass({ on: N.value === M.id }),
              "data-test": `mm-org-dept-${M.id}`,
              onClick: (K) => N.value = M.id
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
                e.toDisplayString(V.$t("{n} 人", { n: A(M.id) })) + " · " + e.toDisplayString(V.$t("负责人 {names}", { names: R(M) || "—" })),
                1
                /* TEXT */
              )
            ], 10, fN))),
            128
            /* KEYED_FRAGMENT */
          )),
          l.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            $N,
            e.toDisplayString(V.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, gN),
        e.createElementVNode("div", NN, [
          e.createElementVNode("table", VN, [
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
              S.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", EN, [
                e.createElementVNode(
                  "td",
                  bN,
                  e.toDisplayString(V.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(S.value, (M) => (e.openBlock(), e.createElementBlock("tr", {
                  key: M.id,
                  "data-test": `mm-org-row-${M.id}`
                }, [
                  e.createElementVNode("td", null, [
                    e.createVNode(rt, {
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
                    e.toDisplayString(M.leaderId ? T(M.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    h(M.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", h(M.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(h(M.id) === 1 ? V.$t("第一负责人") : V.$t("负责人 {n}", { n: h(M.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  B.value === M.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": E[1] || (E[1] = (K) => k.wecomUserId = K),
                          class: "mm-so__in mono",
                          placeholder: V.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, _N), [
                          [e.vModelText, k.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": E[2] || (E[2] = (K) => k.mobile = K),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: V.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, BN), [
                          [e.vModelText, k.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", wN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: d.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (K) => v(M)
                        }, e.toDisplayString(V.$t("保存")), 9, SN),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: E[3] || (E[3] = (K) => B.value = "")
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
                        title: _(M)
                      }, e.toDisplayString(M.wecomUserId && y(M) ? M.wecomUserId : "—"), 9, DN),
                      e.createElementVNode(
                        "td",
                        CN,
                        e.toDisplayString(M.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", TN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${M.id}`,
                          onClick: (K) => p(M)
                        }, e.toDisplayString(V.$t("编辑")), 9, IN)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, hN))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), AN = /* @__PURE__ */ pe(MN, [["__scopeId", "data-v-2128e70b"]]), zN = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, jN = { class: "mm-sp__head" }, LN = {
  key: 0,
  class: "ss-note danger"
}, FN = { class: "mm-sr__cols" }, ON = { class: "mm-sr__card" }, PN = { class: "ss-muted" }, UN = { class: "mm-sr__card" }, RN = { class: "ss-muted" }, qN = {
  key: 1,
  class: "ss-note warn"
}, HN = { class: "ss-actions" }, KN = ["disabled"], WN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = Me.useDialog(), a = $e.useNotificationStore(), d = e.ref(!1), o = e.ref(""), m = e.reactive({ adminIds: [], projectCreatorIds: [] }), r = (k, p) => k.length === p.length && k.every((v) => p.includes(v)), N = e.computed(() => !r(m.adminIds, n.settings.adminIds) || !r(m.projectCreatorIds, n.settings.projectCreatorIds)), f = e.computed(() => ke.value?.me.person?.id || ""), y = e.computed(() => !!f.value && n.settings.adminIds.includes(f.value) && !m.adminIds.includes(f.value));
    function _() {
      m.adminIds = [...n.settings.adminIds], m.projectCreatorIds = [...n.settings.projectCreatorIds];
    }
    e.watch(() => n.settings, _, { immediate: !0 });
    async function B() {
      if (!(y.value && !await u.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        d.value = !0, o.value = "";
        try {
          const k = await ae("settings.save", { patch: { adminIds: m.adminIds, projectCreatorIds: m.projectCreatorIds } });
          a.success(t.t("角色权限已保存")), i("saved", k);
        } catch (k) {
          o.value = se.errorMessage(k);
        } finally {
          d.value = !1;
        }
      }
    }
    return (k, p) => (e.openBlock(), e.createElementBlock("div", zN, [
      e.createElementVNode("header", jN, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", LN, [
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
      e.createElementVNode("div", FN, [
        e.createElementVNode("section", ON, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(k.$t("管理员（{n}）", { n: m.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            PN,
            e.toDisplayString(k.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: m.adminIds,
            "onUpdate:modelValue": p[0] || (p[0] = (v) => m.adminIds = v),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", UN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(k.$t("可新建项目的人（{n}）", { n: m.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            RN,
            e.toDisplayString(k.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: m.projectCreatorIds,
            "onUpdate:modelValue": p[1] || (p[1] = (v) => m.projectCreatorIds = v),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", qN, [
        p[3] || (p[3] = e.createElementVNode(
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
      e.createElementVNode("div", HN, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: d.value || !N.value || !m.adminIds.length,
          "data-test": "mm-roles-save",
          onClick: B
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-save-line")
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
        ], 8, KN),
        N.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: _
          },
          e.toDisplayString(k.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), GN = /* @__PURE__ */ pe(WN, [["__scopeId", "data-v-cae13c9f"]]), xN = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, YN = ["aria-label"], JN = ["aria-checked"], QN = ["aria-checked"], XN = {
  key: 0,
  class: "ss-muted"
}, ZN = { class: "mm-asr__tag" }, eV = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, tV = { class: "mm-asr__facts" }, lV = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, nV = { class: "mm-asr__act" }, aV = ["disabled"], oV = { key: 0 }, sV = ["disabled"], rV = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, iV = { class: "ss-table-wrap" }, cV = { class: "ss-table mm-asr__table" }, dV = { class: "num" }, mV = { class: "num" }, uV = { class: "num" }, pV = { class: "num" }, vV = { class: "num" }, kV = ["data-test"], gV = { class: "num" }, yV = { class: "num" }, fV = { class: "num" }, $V = { class: "num" }, NV = { class: "num" }, VV = { class: "mm-asr__cell-act" }, EV = { class: "ss-chip ok" }, bV = ["disabled", "data-test", "onClick"], hV = ["disabled", "data-test", "onClick"], _V = {
  key: 2,
  class: "ss-muted"
}, BV = { class: "ss-muted mm-asr__src" }, wV = { class: "ss-field mm-asr__pref" }, SV = { value: "auto" }, DV = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, CV = { class: "ss-field" }, TV = { value: "dashscope" }, IV = { value: "siliconflow" }, MV = { value: "custom" }, AV = { class: "ss-field" }, zV = { class: "ss-field" }, jV = { id: "mm-asr-models" }, LV = ["value"], FV = { class: "ss-field" }, OV = {
  key: 0,
  class: "mm-asr__set"
}, PV = { class: "mm-asr__secret" }, UV = ["type", "placeholder"], RV = ["title"], qV = { class: "ss-note info" }, HV = { class: "mm-asr__act" }, KV = ["disabled"], WV = ["disabled"], GV = ["disabled"], xV = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, YV = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, JV = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, QV = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(l, { expose: s, emit: n }) {
    const i = n, u = $e.useNotificationStore(), a = e.ref(null), d = e.ref(!1), o = e.ref(!1), m = e.ref(""), r = e.ref(""), N = e.ref(""), f = e.ref(""), y = e.ref(null), _ = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), B = e.ref("local"), k = e.ref("auto"), p = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), v = e.ref(!1), H = e.ref(""), L = e.ref(!1), S = e.computed(() => a.value?.asr.presets ?? []), T = e.computed(() => S.value.find((Q) => Q.id === p.provider)), A = e.computed(() => T.value?.models ?? []), R = e.computed(() => T.value?.keyUrl || ""), h = e.computed(() => !!a.value?.models.asrReady), $ = e.computed(() => a.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), V = e.computed(() => {
      const Q = a.value?.recommend, j = a.value?.hardware;
      if (!Q?.downgradeReason || !j) return "";
      const D = Q.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: j.memGb }) : Q.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: j.cores }) : t.t("磁盘只剩 {n} GB", { n: j.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: D });
    }), E = e.computed(() => {
      const Q = a.value;
      if (!Q) return [];
      const j = Q.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: j ? t.t("约 {n} 分钟", { n: j.firered }) : "—", size: "1.2 GB", ready: !!Q.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: j ? t.t("约 {n} 分钟", { n: j.sensevoice }) : "—", size: "228 MB", ready: !!Q.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: Q.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function M(Q) {
      B.value = Q.asr.mode, k.value = Q.asr.localModel;
      const j = Q.asr.cloud, D = j?.provider ?? "dashscope", x = Q.asr.presets.find((re) => re.id === D);
      Object.assign(p, { provider: D, baseUrl: j?.baseUrl ?? x?.baseUrl ?? "", model: j?.model ?? x?.models[0] ?? "", apiKey: "" });
    }
    function K(Q) {
      if (!Q) return;
      const j = Q.activeId && _.has(Q.activeId) ? Q.activeId : (Q.queue || []).find((x) => _.has(x)) || "", D = !!N.value;
      N.value = j, j ? (f.value = Q.line || t.t("正在下载…"), y.value = typeof Q.percent == "number" ? Q.percent : null, r.value = "") : (y.value = null, Q.error ? (r.value = be(Q.error, t.t("下载失败")), f.value = "") : D && (f.value = Q.line || t.t("下载完成")));
    }
    async function J() {
      d.value = !0;
      try {
        const Q = await ae("setup.status");
        a.value = Q, Q && (M(Q), K(Q.modelDownload)), Q?.modelDownload?.error || (r.value = "");
      } catch (Q) {
        r.value = se.errorMessage(Q);
      } finally {
        d.value = !1;
      }
    }
    async function W(Q, j) {
      o.value = !0, m.value = Q, r.value = "";
      try {
        await j();
      } catch (D) {
        r.value = se.errorMessage(D);
      } finally {
        o.value = !1, m.value = "";
      }
    }
    function C(Q) {
      if (H.value = "", Q === "cloud") {
        B.value = "cloud";
        return;
      }
      B.value = "local", a.value?.asr.mode !== "local" && b();
    }
    function b() {
      return W("mode", async () => {
        const Q = await ae("asr.mode.save", { mode: B.value === "cloud" ? "cloud" : "local", localModel: k.value });
        a.value && Q && (a.value.asr = Q), i("changed");
      });
    }
    function Y() {
      const Q = T.value;
      p.baseUrl = Q?.baseUrl ?? "", p.model = Q?.models[0] ?? "", H.value = "";
    }
    function oe() {
      return { provider: p.provider, baseUrl: p.baseUrl.trim(), model: p.model.trim(), apiKey: p.apiKey.trim() };
    }
    function de() {
      return H.value = "", W("test", async () => {
        const Q = await ae("asr.cloud.test", oe());
        L.value = !!Q?.ok, H.value = Q?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: Q.ms ?? 0 }) : be(Q?.error, t.t("连接失败"));
      });
    }
    function ie() {
      return W("save", async () => {
        await ae("asr.cloud.save", oe());
        const Q = await ae("asr.mode.save", { mode: "cloud", localModel: k.value });
        a.value && Q && (a.value.asr = Q), p.apiKey = "", v.value = !1, u.success(t.t("已改为在线接口转写")), i("changed");
      });
    }
    async function ee() {
      if (await He(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。"), { danger: !0 }))
        return W("clear", async () => {
          const Q = await ae("asr.cloud.save", { clear: !0 });
          a.value && Q && (a.value.asr = Q, M(a.value)), i("changed");
        });
    }
    async function F() {
      if (v.value) {
        v.value = !1;
        return;
      }
      if (!p.apiKey && a.value?.asr.cloud?.hasKey)
        try {
          p.apiKey = (await ae("asr.cloud.reveal"))?.apiKey || "";
        } catch (Q) {
          r.value = se.errorMessage(Q);
          return;
        }
      v.value = !0;
    }
    function z() {
      Ae(R.value);
    }
    const c = () => window.electronAPI?.pyExt;
    async function U(Q, j = !1) {
      const D = j ? [...Q] : Q.filter((re) => !(re === "asr-meeting-firered2" && a.value?.models.fireRed) && !(re === "asr-meeting-sensevoice" && a.value?.models.senseVoice));
      if (!D.length) {
        f.value = t.t("下载完成"), i("changed");
        return;
      }
      r.value = "", N.value = D[0], y.value = 0, f.value = t.t("开始下载…");
      try {
        const re = await ae("model.download.start", { ids: D, ...j ? { force: !0 } : {} });
        K(re);
        return;
      } catch (re) {
        if (!/未知操作|unexpected action/i.test(zt(re))) {
          N.value = "", y.value = null, r.value = se.errorMessage(re);
          return;
        }
      }
      const x = c();
      if (!x?.install) {
        N.value = "", y.value = null, r.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const re of D) {
          N.value = re, f.value = t.t("开始下载…"), j && x.remove && await x.remove(re);
          const me = await x.install(re);
          if (!me?.ok) {
            r.value = be(me?.error, t.t("下载失败"));
            break;
          }
          await J();
        }
        r.value || (f.value = t.t("下载完成")), i("changed");
      } catch (re) {
        r.value = se.errorMessage(re);
      } finally {
        N.value = "", y.value = null;
      }
    }
    let I = null, ne = null;
    return e.onMounted(() => {
      J(), ne = Re((j) => {
        if (j.type !== "model_download") return;
        const D = N.value;
        K(j.status), D && !N.value && J().then(() => i("changed"));
      });
      const Q = c();
      Q?.onInstallProgress && (I = Q.onInstallProgress((j) => {
        j?.id && j.id === N.value && j.line && (f.value = String(j.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        I?.();
      } catch {
      }
      try {
        ne?.();
      } catch {
      }
    }), s({ reload: J }), (Q, j) => (e.openBlock(), e.createElementBlock("section", xN, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": Q.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": B.value !== "cloud",
          class: e.normalizeClass({ on: B.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: j[0] || (j[0] = (D) => C("local"))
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
        ], 10, JN),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": B.value === "cloud",
          class: e.normalizeClass({ on: B.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: j[1] || (j[1] = (D) => C("cloud"))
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
        ], 10, QN)
      ], 8, YN),
      d.value && !a.value ? (e.openBlock(), e.createElementBlock("p", XN, [
        j[12] || (j[12] = e.createElementVNode(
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
      ])) : a.value && B.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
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
                e.createElementVNode("span", ZN, [
                  j[13] || (j[13] = e.createElementVNode(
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
                  eV,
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
              e.createElementVNode("ul", tV, [
                e.createElementVNode("li", null, [
                  j[14] || (j[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(Q.$t("约 {n} MB", { n: a.value.recommend.sizeMb })),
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
                    e.toDisplayString(Q.$t("1 小时录音约 {n} 分钟", { n: a.value.recommend.estMinPerHour })),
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
                    e.toDisplayString(Q.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              a.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", lV, [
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
              e.createElementVNode("div", nV, [
                h.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!N.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: j[3] || (j[3] = (D) => U(a.value.recommend.installIds, !0))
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
                ], 8, sV)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!N.value,
                      "data-test": "mm-asr-best-install",
                      onClick: j[2] || (j[2] = (D) => U(a.value.recommend.installIds))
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
                    ], 8, aV),
                    a.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      oV,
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
          e.createElementVNode("details", rV, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(Q.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", iV, [
              e.createElementVNode("table", cV, [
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
                      dV,
                      e.toDisplayString(Q.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      mV,
                      e.toDisplayString(Q.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      uV,
                      e.toDisplayString(Q.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      pV,
                      e.toDisplayString(Q.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      vV,
                      e.toDisplayString(Q.$t("体积")),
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
                    e.renderList(E.value, (D) => (e.openBlock(), e.createElementBlock("tr", {
                      key: D.key,
                      "data-test": `mm-asr-row-${D.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(D.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(D.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        gV,
                        e.toDisplayString(D.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        yV,
                        e.toDisplayString(D.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        fV,
                        e.toDisplayString(D.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        $V,
                        e.toDisplayString(D.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        NV,
                        e.toDisplayString(D.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", VV, [
                        D.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              EV,
                              e.toDisplayString(Q.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            D.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!N.value,
                              "data-test": `mm-asr-reinstall-${D.key}`,
                              onClick: (x) => U([D.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(N.value === D.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                            ], 8, bV)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : D.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!N.value,
                          "data-test": `mm-asr-install-${D.key}`,
                          onClick: (x) => U([D.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(N.value === D.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                        ], 8, hV)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          _V,
                          e.toDisplayString(Q.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, kV))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              BV,
              e.toDisplayString(Q.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", wV, [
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
                  "onUpdate:modelValue": j[4] || (j[4] = (D) => k.value = D),
                  "data-test": "mm-asr-pref",
                  onChange: j[5] || (j[5] = (D) => b())
                },
                [
                  e.createElementVNode(
                    "option",
                    SV,
                    e.toDisplayString(Q.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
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
      )) : a.value && B.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", DV, [
        e.createElementVNode("label", CV, [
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
              "onUpdate:modelValue": j[6] || (j[6] = (D) => p.provider = D),
              "data-test": "mm-asr-cloud-provider",
              onChange: Y
            },
            [
              e.createElementVNode(
                "option",
                TV,
                e.toDisplayString(Q.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                IV,
                e.toDisplayString(Q.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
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
                MV,
                e.toDisplayString(Q.$t("其他（OpenAI 兼容接口）")),
                1
                /* TEXT */
              )
            ],
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [e.vModelSelect, p.provider]
          ])
        ]),
        e.createElementVNode("label", AV, [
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
              "onUpdate:modelValue": j[7] || (j[7] = (D) => p.baseUrl = D),
              type: "url",
              spellcheck: "false",
              placeholder: "https://…/v1",
              "data-test": "mm-asr-cloud-url"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, p.baseUrl]
          ])
        ]),
        e.createElementVNode("label", zV, [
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
              "onUpdate:modelValue": j[8] || (j[8] = (D) => p.model = D),
              type: "text",
              spellcheck: "false",
              list: "mm-asr-models",
              "data-test": "mm-asr-cloud-model"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, p.model]
          ]),
          e.createElementVNode("datalist", jV, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(A.value, (D) => (e.openBlock(), e.createElementBlock("option", {
                key: D,
                value: D
              }, null, 8, LV))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", FV, [
          e.createElementVNode("span", null, [
            j[23] || (j[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            a.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              OV,
              e.toDisplayString(Q.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", PV, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": j[9] || (j[9] = (D) => p.apiKey = D),
              type: v.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: a.value.asr.cloud?.hasKey ? Q.$t("已保存，点右边的眼睛查看") : Q.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, UV), [
              [e.vModelDynamic, p.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: v.value ? Q.$t("隐藏") : Q.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: F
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
            ], 8, RV)
          ]),
          R.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(z, ["prevent"])
            },
            e.toDisplayString(Q.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", qV, [
          j[24] || (j[24] = e.createElementVNode(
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
        e.createElementVNode("div", HV, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value,
            "data-test": "mm-asr-cloud-test",
            onClick: de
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
              e.toDisplayString(Q.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, KV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !p.model.trim() || !(p.apiKey.trim() || a.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: ie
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
              e.toDisplayString(Q.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, WV),
          a.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: o.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: ee
          }, e.toDisplayString(Q.$t("清除在线接口")), 9, GV)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      N.value && y.value !== null ? (e.openBlock(), e.createElementBlock("div", xV, [
        e.createElementVNode(
          "i",
          {
            style: e.normalizeStyle({ width: `${y.value}%` })
          },
          null,
          4
          /* STYLE */
        )
      ])) : e.createCommentVNode("v-if", !0),
      f.value ? (e.openBlock(), e.createElementBlock(
        "p",
        YV,
        e.toDisplayString(f.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock("p", JV, [
        j[25] || (j[25] = e.createElementVNode(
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
    ]));
  }
}), jl = /* @__PURE__ */ pe(QV, [["__scopeId", "data-v-5f4daf08"]]), XV = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, ZV = { class: "mm-sp__head" }, eE = {
  key: 0,
  class: "ss-note danger"
}, tE = { class: "mm-sa__block" }, lE = { class: "ss-muted" }, nE = { class: "ss-field" }, aE = ["placeholder"], oE = { class: "ss-muted" }, sE = {
  key: 0,
  class: "mm-sa__hw",
  "data-test": "mm-ai-hotword"
}, rE = {
  class: "ss-chip ok",
  "data-test": "mm-ai-hotword-ready"
}, iE = { class: "ss-muted" }, cE = { class: "ss-chip warn" }, dE = { class: "ss-muted" }, mE = ["disabled"], uE = {
  key: 2,
  class: "mm-sa__hwbar"
}, pE = {
  key: 3,
  class: "ss-muted mono",
  "data-test": "mm-ai-hotword-log"
}, vE = {
  key: 4,
  class: "ss-note danger"
}, kE = { class: "mm-sa__block" }, gE = { class: "mm-sa__range" }, yE = { class: "ss-muted" }, fE = { class: "mm-sa__block" }, $E = { class: "ss-field" }, NE = ["placeholder"], VE = { class: "ss-field" }, EE = ["placeholder"], bE = { class: "ss-field" }, hE = ["placeholder"], _E = { class: "ss-actions" }, BE = ["disabled"], wE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = $e.useNotificationStore(), a = e.ref(!1), d = e.ref(""), o = e.reactive({ voiceprintThreshold: 0.55, glossary: "", planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function m(v) {
      const H = v.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(H.voiceprintThreshold) ? H.voiceprintThreshold : 0.55,
        glossary: H.glossary ?? "",
        planPrompt: H.planPrompt ?? "",
        summaryPrompt: H.summaryPrompt ?? "",
        organizePrompt: H.organizePrompt ?? ""
      };
    }
    const r = e.reactive({ loaded: !1, ready: !1, id: "asr-meeting-seaco-hotword", sizeMb: 337, installing: !1, pct: null, line: "", error: "" });
    function N(v) {
      if (!v) return !1;
      const H = v.activeId === r.id || (v.queue || []).includes(r.id), L = r.installing;
      return r.installing = H, H ? (r.line = v.line || t.t("正在下载…"), r.pct = typeof v.percent == "number" ? v.percent : null, r.error = "") : L && (r.pct = null, v.error ? (r.error = be(v.error, t.t("下载失败")), r.line = "") : r.line = v.line || t.t("下载完成")), L && !H;
    }
    async function f() {
      try {
        const v = await ae("setup.status");
        r.ready = !!v?.models?.hotword, v?.recommend?.hotwordInstallId && (r.id = v.recommend.hotwordInstallId), v?.recommend?.hotwordSizeMb && (r.sizeMb = v.recommend.hotwordSizeMb), N(v?.modelDownload), r.loaded = !0;
      } catch {
        r.loaded = !1;
      }
    }
    async function y() {
      r.error = "", r.installing = !0, r.pct = 0, r.line = t.t("开始下载…");
      try {
        N(await ae("model.download.start", { ids: [r.id] }));
      } catch (v) {
        r.installing = !1, r.error = se.errorMessage(v);
      }
    }
    let _ = null;
    e.onMounted(() => {
      f(), _ = Re((v) => {
        v.type === "model_download" && N(v.status) && f();
      });
    }), e.onBeforeUnmount(() => {
      try {
        _?.();
      } catch {
      }
    });
    const B = e.computed(() => JSON.stringify(m(n.settings)) !== JSON.stringify({ ...o, voiceprintThreshold: Number(o.voiceprintThreshold) }));
    function k() {
      Object.assign(o, m(n.settings));
    }
    e.watch(() => n.settings, k, { immediate: !0 });
    async function p() {
      a.value = !0, d.value = "";
      try {
        const v = Math.max(0, Math.min(1, Number(o.voiceprintThreshold) || 0.55)), H = {
          voiceprintThreshold: Math.round(v * 100) / 100,
          glossary: o.glossary.trim(),
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: o.planPrompt.trim(),
          summaryPrompt: o.summaryPrompt.trim(),
          organizePrompt: o.organizePrompt.trim()
        }, L = await ae("settings.save", { patch: { ai: H } });
        u.success(t.t("AI 能力配置已保存")), i("saved", L);
      } catch (v) {
        d.value = se.errorMessage(v);
      } finally {
        a.value = !1;
      }
    }
    return (v, H) => (e.openBlock(), e.createElementBlock("div", XV, [
      e.createElementVNode("header", ZV, [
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
      d.value ? (e.openBlock(), e.createElementBlock("p", eE, [
        H[5] || (H[5] = e.createElementVNode(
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
      e.createElementVNode("section", tE, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(v.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(jl),
        e.createElementVNode(
          "p",
          lE,
          e.toDisplayString(v.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", nE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(v.$t("转写术语表（热词）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": H[0] || (H[0] = (L) => o.glossary = L),
            rows: "4",
            "data-test": "mm-ai-glossary",
            placeholder: v.$t("一行一个，例如：漏扫率、错分率、签收率、D仓、中班")
          }, null, 8, aE), [
            [e.vModelText, o.glossary]
          ])
        ]),
        e.createElementVNode(
          "p",
          oE,
          e.toDisplayString(v.$t("公司自己的指标名、仓号、班次、产品名、客户名等。语音识别常把这类词听成读音相近的别的词（「漏扫率」听成「漏水率」）：下好热词增强模型后，转写时就按这张表识别；连上大模型时，校对还会再按它改一遍。")),
          1
          /* TEXT */
        ),
        r.loaded ? (e.openBlock(), e.createElementBlock("div", sE, [
          r.ready ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("span", rE, [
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
                iE,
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
                cE,
                e.toDisplayString(v.$t("热词增强模型未下载")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                dE,
                e.toDisplayString(v.$t("下载后（约 {n} MB），本机转写时就按术语表识别行业词，比只靠大模型校对准；录音不出这台电脑。", { n: r.sizeMb })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn sm",
                disabled: r.installing,
                "data-test": "mm-ai-hotword-install",
                onClick: y
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(r.installing ? "ri-loader-4-line spin" : "ri-download-2-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createTextVNode(
                  e.toDisplayString(r.installing ? v.$t("正在下载…") : v.$t("下载")),
                  1
                  /* TEXT */
                )
              ], 8, mE)
            ],
            64
            /* STABLE_FRAGMENT */
          )),
          r.installing && r.pct !== null ? (e.openBlock(), e.createElementBlock("div", uE, [
            e.createElementVNode(
              "i",
              {
                style: e.normalizeStyle({ width: `${r.pct}%` })
              },
              null,
              4
              /* STYLE */
            )
          ])) : e.createCommentVNode("v-if", !0),
          r.line ? (e.openBlock(), e.createElementBlock(
            "small",
            pE,
            e.toDisplayString(r.line),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          r.error ? (e.openBlock(), e.createElementBlock("p", vE, [
            H[7] || (H[7] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(be)(r.error, v.$t("下载失败"))),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode("section", kE, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(v.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", gE, [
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
              "onUpdate:modelValue": H[1] || (H[1] = (L) => o.voiceprintThreshold = L),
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
          yE,
          e.toDisplayString(v.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", fE, [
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
        e.createElementVNode("label", $E, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(v.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": H[2] || (H[2] = (L) => o.organizePrompt = L),
            rows: "4",
            placeholder: v.$t("留空使用内置")
          }, null, 8, NE), [
            [e.vModelText, o.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", VE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(v.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": H[3] || (H[3] = (L) => o.planPrompt = L),
            rows: "4",
            placeholder: v.$t("留空使用内置")
          }, null, 8, EE), [
            [e.vModelText, o.planPrompt]
          ])
        ]),
        e.createElementVNode("label", bE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(v.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": H[4] || (H[4] = (L) => o.summaryPrompt = L),
            rows: "4",
            placeholder: v.$t("留空使用内置")
          }, null, 8, hE), [
            [e.vModelText, o.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", _E, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !B.value,
          "data-test": "mm-ai-save",
          onClick: p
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
            e.toDisplayString(v.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, BE),
        B.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: k
          },
          e.toDisplayString(v.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), SE = /* @__PURE__ */ pe(wE, [["__scopeId", "data-v-49f1bad8"]]), DE = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, CE = { class: "mm-pf__head" }, TE = ["disabled", "title"], IE = { class: "ss-muted" }, ME = {
  key: 1,
  class: "ss-note danger"
}, AE = {
  key: 2,
  class: "mm-pf__empty"
}, zE = {
  key: 3,
  class: "ss-table-wrap"
}, jE = { class: "ss-table" }, LE = { class: "num" }, FE = ["data-test"], OE = { class: "nowrap" }, PE = { class: "nowrap" }, UE = { class: "mm-pf__err" }, RE = { class: "num" }, qE = ["disabled", "data-test", "onClick"], HE = {
  key: 4,
  class: "ss-muted"
}, KE = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(l) {
    const s = e.ref([]), n = e.ref(0), i = e.ref(!1), u = e.ref(""), a = e.ref(""), d = e.ref(null), o = e.computed(() => !!ke.value?.pushChannel || !!ke.value?.wecomConnected);
    async function m() {
      try {
        const f = await ae("notice.push.failed");
        s.value = f?.items ?? [], n.value = f?.total ?? 0, a.value = "";
      } catch (f) {
        a.value = se.errorMessage(f);
      } finally {
        i.value = !0;
      }
    }
    async function r(f) {
      u.value = f || "all", a.value = "", d.value = null;
      try {
        d.value = await ae("notice.push.retry", f ? { ids: [f] } : { all: !0 }), await Promise.all([m(), _e().catch(() => null)]);
      } catch (y) {
        a.value = se.errorMessage(y);
      } finally {
        u.value = "";
      }
    }
    let N = null;
    return e.onMounted(() => {
      m(), N = Re((f) => {
        f.type === "changed" && f.scope === "notice" && !u.value && m();
      });
    }), e.onBeforeUnmount(() => N?.()), (f, y) => (e.openBlock(), e.createElementBlock("section", DE, [
      e.createElementVNode("div", CE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(f.$t("推送失败记录")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(f.$t("{n} 条", { n: n.value })),
            1
            /* TEXT */
          )
        ]),
        y[1] || (y[1] = e.createElementVNode(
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
          disabled: !!u.value || !o.value,
          title: o.value ? "" : f.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: y[0] || (y[0] = (_) => r())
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
            e.toDisplayString(f.$t("全部重发")),
            1
            /* TEXT */
          )
        ], 8, TE)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        IE,
        e.toDisplayString(f.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
        1
        /* TEXT */
      ),
      d.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 0,
          class: e.normalizeClass(["ss-note", d.value.failed ? "danger" : "ok"]),
          "data-test": "mm-push-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(d.value.failed ? "ri-error-warning-line" : "ri-checkbox-circle-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(f.$t("重发成功 {a} 条，仍失败 {b} 条", { a: d.value.sent, b: d.value.failed })),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", ME, [
        y[2] || (y[2] = e.createElementVNode(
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
      !s.value.length && i.value ? (e.openBlock(), e.createElementBlock(
        "p",
        AE,
        e.toDisplayString(f.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : s.value.length ? (e.openBlock(), e.createElementBlock("div", zE, [
        e.createElementVNode("table", jE, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(f.$t("时间")),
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
                e.toDisplayString(f.$t("通知")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(f.$t("失败原因")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                LE,
                e.toDisplayString(f.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(s.value, (_) => (e.openBlock(), e.createElementBlock("tr", {
                key: _.id,
                "data-test": `mm-push-row-${_.id}`
              }, [
                e.createElementVNode(
                  "td",
                  OE,
                  e.toDisplayString(e.unref(Pe)(_.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  PE,
                  e.toDisplayString(_.toName),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(_.title),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  UE,
                  e.toDisplayString(e.unref(be)(_.error, f.$t("发送失败"))),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", RE, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!u.value || !o.value,
                    "data-test": `mm-push-retry-${_.id}`,
                    onClick: (B) => r(_.id)
                  }, e.toDisplayString(u.value === _.id ? f.$t("发送中…") : f.$t("重发")), 9, qE)
                ])
              ], 8, FE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      n.value > s.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        HE,
        e.toDisplayString(f.$t("只列出最近 {n} 条", { n: s.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), WE = /* @__PURE__ */ pe(KE, [["__scopeId", "data-v-39a58994"]]), GE = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, xE = { class: "mm-sp__head" }, YE = {
  key: 0,
  class: "ss-note danger"
}, JE = { class: "mm-sw__form" }, QE = { class: "ss-grid" }, XE = { class: "ss-field" }, ZE = { class: "ss-field" }, eb = { class: "ss-field" }, tb = {
  key: 0,
  class: "mm-sw__set"
}, lb = { class: "mm-sw__secret" }, nb = ["type", "placeholder"], ab = ["title", "disabled"], ob = { class: "ss-field" }, sb = ["placeholder"], rb = { class: "ss-muted" }, ib = { class: "ss-actions" }, cb = ["disabled"], db = ["disabled"], mb = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, ub = { class: "mm-sw__h" }, pb = { class: "mm-sw__steps" }, vb = { class: "ss-field" }, kb = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, gb = ["placeholder"], yb = { class: "ss-muted" }, fb = { class: "ss-actions" }, $b = ["disabled"], Nb = ["disabled"], Vb = ["disabled"], Eb = { class: "mm-sw__events" }, bb = { class: "ss-table-wrap" }, hb = { class: "ss-table" }, _b = { class: "num" }, Bb = { class: "wrap" }, wb = { class: "wrap" }, Sb = { class: "ss-muted" }, Db = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = t.t("标题 + 摘要 + 按钮"), a = [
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
    ], d = Me.useDialog(), o = $e.useNotificationStore(), m = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(null), y = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), _ = e.computed(() => !!ke.value?.wecomConnected), B = e.computed(() => ke.value?.pushChannel ?? (_.value ? "app" : null)), k = e.ref(""), p = e.ref(!1);
    async function v() {
      if (!p.value && !y.secret && n.settings.wecom.hasSecret)
        try {
          const E = await ae("wecom.secret.reveal");
          y.secret = E?.secret || "";
        } catch (E) {
          N.value = se.errorMessage(E);
          return;
        }
      p.value = !p.value;
    }
    const H = e.ref(null), L = e.computed(() => !y.corpId.trim() && !y.agentId.trim()), S = e.computed(() => L.value ? !!(n.settings.wecom.corpId || n.settings.wecom.agentId || n.settings.wecom.hasSecret) : !!y.corpId.trim() && !!y.agentId.trim() && (n.settings.wecom.hasSecret || !!y.secret));
    e.watch(() => n.settings.wecom, (E) => {
      Object.assign(y, { corpId: E?.corpId ?? "", agentId: E?.agentId ?? "", secret: y.secret, cardBaseUrl: E?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function T() {
      if (!(L.value && !await d.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        m.value = !0, r.value = "save", N.value = "", f.value = null;
        try {
          const E = { corpId: y.corpId.trim(), agentId: y.agentId.trim(), cardBaseUrl: y.cardBaseUrl.trim() };
          y.secret && (E.secret = y.secret), await ae("wecom.save", E), L.value && (y.secret = "", p.value = !1), o.success(L.value ? t.t("已断开企微") : t.t("企微配置已保存")), i("saved"), await _e().catch(() => null);
        } catch (E) {
          N.value = se.errorMessage(E);
        } finally {
          m.value = !1, r.value = "";
        }
      }
    }
    async function A(E, M) {
      m.value = !0, r.value = E, N.value = "", H.value = null;
      try {
        await M();
      } catch (K) {
        H.value = { ok: !1, error: se.errorMessage(K) };
      } finally {
        m.value = !1, r.value = "";
      }
    }
    function R() {
      return A("hook", async () => {
        await ae("wecom.webhook.save", { url: k.value.trim() }), k.value = "", o.success(t.t("群机器人已保存")), i("saved"), await _e().catch(() => null);
      });
    }
    function h() {
      return A("hookTest", async () => {
        const E = await ae("wecom.webhook.test");
        H.value = { ok: !!E?.ok, error: E?.error };
      });
    }
    async function $() {
      await d.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await A("hook", async () => {
        await ae("wecom.webhook.save", { url: "" }), o.success(t.t("已移除群机器人")), i("saved"), await _e().catch(() => null);
      });
    }
    async function V() {
      m.value = !0, r.value = "test", N.value = "", f.value = null;
      try {
        const E = await ae("wecom.test");
        f.value = { ok: !!E?.ok, error: E?.error }, await _e().catch(() => null);
      } catch (E) {
        f.value = { ok: !1, error: se.errorMessage(E) };
      } finally {
        m.value = !1, r.value = "";
      }
    }
    return (E, M) => (e.openBlock(), e.createElementBlock("div", GE, [
      e.createElementVNode("header", xE, [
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
            class: e.normalizeClass(["ss-chip", B.value ? "ok" : "warn"]),
            "data-test": "mm-wecom-state"
          },
          e.toDisplayString(B.value === "app" ? E.$t("企微已连接") : B.value === "webhook" ? E.$t("群机器人已连接") : E.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", YE, [
        M[8] || (M[8] = e.createElementVNode(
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
      f.value ? (e.openBlock(), e.createElementBlock(
        "p",
        {
          key: 1,
          class: e.normalizeClass(["ss-note", f.value.ok ? "ok" : "danger"]),
          "data-test": "mm-wecom-test-result"
        },
        [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(f.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(f.value.ok ? E.$t("连接正常") : e.unref(be)(f.value.error, E.$t("连接失败"))),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", JE, [
        e.createElementVNode("div", QE, [
          e.createElementVNode("label", XE, [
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
                "onUpdate:modelValue": M[0] || (M[0] = (K) => y.corpId = K),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-corp"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, y.corpId]
            ])
          ]),
          e.createElementVNode("label", ZE, [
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
                "onUpdate:modelValue": M[1] || (M[1] = (K) => y.agentId = K),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-agent"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, y.agentId]
            ])
          ]),
          e.createElementVNode("label", eb, [
            e.createElementVNode("span", null, [
              M[11] || (M[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              l.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                tb,
                e.toDisplayString(E.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", lb, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": M[2] || (M[2] = (K) => y.secret = K),
                type: p.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: l.settings.wecom.hasSecret ? E.$t("已保存，点右边的眼睛查看") : E.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, nb), [
                [e.vModelDynamic, y.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: p.value ? E.$t("隐藏") : E.$t("查看"),
                disabled: m.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: v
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
              ], 8, ab)
            ])
          ])
        ]),
        e.createElementVNode("label", ob, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(E.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": M[3] || (M[3] = (K) => y.cardBaseUrl = K),
            type: "url",
            placeholder: E.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, sb), [
            [e.vModelText, y.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          rb,
          e.toDisplayString(E.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", ib, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: m.value || !S.value,
            "data-test": "mm-wecom-save",
            onClick: T
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(m.value && r.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, cb),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: m.value || !l.settings.wecom.hasSecret && !_.value,
            "data-test": "mm-wecom-test",
            onClick: V
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(m.value && r.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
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
          ], 8, db),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: M[4] || (M[4] = (K) => e.unref(Ae)(e.unref(Ue).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(E.$t("打开企微·我的企业")) + " ",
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
            onClick: M[5] || (M[5] = (K) => e.unref(Ae)(e.unref(Ue).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(E.$t("打开企微·应用管理")) + " ",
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
      e.createElementVNode("section", mb, [
        e.createElementVNode("h4", ub, [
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
          M[15] || (M[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: M[6] || (M[6] = (K) => e.unref(Ae)(e.unref(Ue).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(E.$t("查看企微官方说明")) + " ",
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
        e.createElementVNode("ol", pb, [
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
        e.createElementVNode("label", vb, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(E.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              kb,
              e.toDisplayString(E.$t("已配置")) + " " + e.toDisplayString(l.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": M[7] || (M[7] = (K) => k.value = K),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: l.settings.wecom.hasWebhook ? E.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, gb), [
            [e.vModelText, k.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          yb,
          e.toDisplayString(E.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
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
              e.toDisplayString(H.value.ok ? E.$t("已发到群里，请到企微群里看一眼") : e.unref(be)(H.value.error, E.$t("发送失败"))),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", fb, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: m.value || !k.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: R
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(m.value && r.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, $b),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: m.value || !l.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: h
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(m.value && r.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
          ], 8, Nb),
          l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: m.value,
            "data-test": "mm-webhook-remove",
            onClick: $
          }, [
            M[16] || (M[16] = e.createElementVNode(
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
          ], 8, Vb)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(WE),
      e.createElementVNode("section", Eb, [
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
        e.createElementVNode("div", bb, [
          e.createElementVNode("table", hb, [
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
                e.renderList(a, (K, J) => e.createElementVNode("tr", { key: J }, [
                  e.createElementVNode(
                    "td",
                    _b,
                    e.toDisplayString(J + 1),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    null,
                    e.toDisplayString(K.event),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    Bb,
                    e.toDisplayString(K.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    wb,
                    e.toDisplayString(K.card),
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
          Sb,
          e.toDisplayString(E.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), Cb = /* @__PURE__ */ pe(Db, [["__scopeId", "data-v-b3023ea9"]]), Tb = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, Ib = {
  class: "mm-spa",
  "data-test": "mm-params"
}, Mb = { class: "mm-sp__head" }, Ab = {
  key: 0,
  class: "ss-note danger"
}, zb = { class: "mm-spa__list" }, jb = { class: "mm-spa__num" }, Lb = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], Fb = {
  key: 1,
  class: "ss-note warn"
}, Ob = { class: "ss-actions" }, Pb = ["disabled"], Ub = /* @__PURE__ */ e.defineComponent({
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
    ], i = l, u = s, a = $e.useNotificationStore(), d = e.ref(!1), o = e.ref(""), m = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), r = e.computed(() => n.some((B) => Number(m[B.key]) !== i.settings[B.key])), N = e.computed(() => {
      for (const B of n) {
        const k = Number(m[B.key]);
        if (!Number.isInteger(k) || k < B.min || k > B.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: B.title, a: B.min, b: B.max });
      }
      return "";
    });
    function f() {
      for (const B of n) m[B.key] = i.settings[B.key];
    }
    function y() {
      for (const B of n) m[B.key] = Tb[B.key];
    }
    e.watch(() => i.settings, f, { immediate: !0 });
    async function _() {
      d.value = !0, o.value = "";
      try {
        const B = Object.fromEntries(n.map((p) => [p.key, Number(m[p.key])])), k = await ae("settings.save", { patch: B });
        a.success(t.t("参数已保存")), u("saved", k);
      } catch (B) {
        o.value = se.errorMessage(B);
      } finally {
        d.value = !1;
      }
    }
    return (B, k) => (e.openBlock(), e.createElementBlock("div", Ib, [
      e.createElementVNode("header", Mb, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(B.$t("参数设置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(B.$t("催办与提醒周期。提醒只推消息，不改任何状态；逾期是任务上的标记，不是状态。")),
            1
            /* TEXT */
          )
        ])
      ]),
      o.value ? (e.openBlock(), e.createElementBlock("p", Ab, [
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
      e.createElementVNode("ul", zb, [
        (e.openBlock(), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(n, (p) => e.createElementVNode("li", {
            key: p.key
          }, [
            e.createElementVNode("div", null, [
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
                e.toDisplayString(p.hint),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("label", jb, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (v) => m[p.key] = v,
                type: "number",
                min: p.min,
                max: p.max,
                step: "1",
                "aria-label": p.title,
                "data-test": `mm-param-${p.key}`
              }, null, 8, Lb), [
                [
                  e.vModelText,
                  m[p.key],
                  void 0,
                  { number: !0 }
                ]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(p.unit),
                1
                /* TEXT */
              )
            ])
          ])),
          64
          /* STABLE_FRAGMENT */
        ))
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", Fb, [
        k[1] || (k[1] = e.createElementVNode(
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
      e.createElementVNode("div", Ob, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: d.value || !r.value || !!N.value,
          "data-test": "mm-params-save",
          onClick: _
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(d.value ? "ri-loader-4-line spin" : "ri-save-line")
            },
            null,
            2
            /* CLASS */
          ),
          e.createTextVNode(
            e.toDisplayString(B.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, Pb),
        r.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: f
          },
          e.toDisplayString(B.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: y
          },
          e.toDisplayString(B.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), Rb = /* @__PURE__ */ pe(Ub, [["__scopeId", "data-v-ae3507ae"]]), Ll = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Ll) throw new Error("宿主模块未就绪：npm:qrcode");
const Fl = Ll.default, qb = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, Hb = { class: "mm-sp__head" }, Kb = {
  key: 0,
  class: "ss-note danger"
}, Wb = { class: "mm-sm__svc" }, Gb = { class: "mm-sm__addr" }, xb = {
  key: 0,
  class: "mono"
}, Yb = {
  key: 1,
  class: "muted"
}, Jb = { class: "ss-muted" }, Qb = { class: "mm-sm__tools" }, Xb = { class: "mm-sm__qr" }, Zb = { class: "mm-search" }, eh = ["placeholder", "aria-label"], th = { class: "ss-table-wrap" }, lh = { class: "ss-table" }, nh = { class: "num" }, ah = { key: 0 }, oh = {
  colspan: "4",
  class: "mm-sm__empty"
}, sh = { class: "mm-sm__link" }, rh = { class: "mono" }, ih = ["src", "alt"], ch = {
  key: 1,
  class: "ss-muted"
}, dh = { class: "num" }, mh = ["disabled", "title", "data-test", "onClick"], uh = ["disabled", "data-test", "onClick"], ph = { class: "mm-sm__foot" }, vh = ["aria-label"], kh = ["disabled", "aria-label"], gh = ["onClick"], yh = ["disabled", "aria-label"], fh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(l) {
    const s = l, n = Me.useDialog(), i = $e.useNotificationStore(), u = e.ref({ running: !!ke.value?.mobile.running, url: ke.value?.mobile.url }), a = e.ref(""), d = e.ref(""), o = e.ref(""), m = e.ref(1), r = e.ref(!1), N = e.reactive({}), f = e.reactive({}), y = (S) => s.depts.find((T) => T.id === S)?.name || "", _ = e.computed(() => s.people.filter((S) => !S.left && Kt(S, y(S.deptId), o.value))), B = e.computed(() => Dl(_.value, m.value, 10));
    e.watch(o, () => {
      m.value = 1;
    });
    async function k() {
      try {
        const S = await ae("mobile.status");
        S && (u.value = { running: !!S.running, url: S.url });
      } catch (S) {
        d.value = se.errorMessage(S);
      }
    }
    async function p(S) {
      !N[S] || f[S] || (f[S] = await Fl.toDataURL(N[S], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function v(S) {
      a.value = S.id, d.value = "";
      try {
        if (!N[S.id]) {
          const T = St(await ae("mobile.link", { personId: S.id }));
          if (!T) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[S.id] = T;
        }
        r.value && await p(S.id), await Dt(N[S.id]) && i.success(t.t("已复制 {name} 的专属链接", { name: S.name }));
      } catch (T) {
        d.value = se.errorMessage(T);
      } finally {
        a.value = "";
      }
    }
    async function H(S) {
      if (await n.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: S.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        a.value = S.id, d.value = "";
        try {
          const A = St(await ae("mobile.link", { personId: S.id, reset: !0 }));
          if (!A) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[S.id] = A, delete f[S.id], r.value && await p(S.id), i.success(t.t("已重置 {name} 的专属链接", { name: S.name }));
        } catch (A) {
          d.value = se.errorMessage(A);
        } finally {
          a.value = "";
        }
      }
    }
    e.watch(r, (S) => {
      S && Object.keys(N).forEach((T) => {
        p(T);
      });
    });
    let L = null;
    return e.onMounted(() => {
      k(), L = Re((S) => {
        S.type === "mobile" && (u.value = { running: S.running, url: S.url }, S.running || (Object.keys(N).forEach((T) => delete N[T]), Object.keys(f).forEach((T) => delete f[T])));
      });
    }), e.onBeforeUnmount(() => L?.()), (S, T) => (e.openBlock(), e.createElementBlock("div", qb, [
      e.createElementVNode("header", Hb, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(S.$t("手机端")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(S.$t("在本机开一个手机页服务，同一局域网里的手机用浏览器打开。每个人一个带令牌的专属链接（等同企微免登），功能与电脑端一致，另有声纹采集页；企微卡片的按钮也跳到这里。")),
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
          e.toDisplayString(u.value.running ? S.$t("运行中") : S.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      d.value ? (e.openBlock(), e.createElementBlock("p", Kb, [
        T[5] || (T[5] = e.createElementVNode(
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
      e.createElementVNode("section", Wb, [
        e.createElementVNode("div", Gb, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(S.$t("局域网地址")),
            1
            /* TEXT */
          ),
          u.value.running && u.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            xb,
            e.toDisplayString(u.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            Yb,
            e.toDisplayString(S.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: T[0] || (T[0] = (A) => e.unref(dt)("home"))
        }, [
          T[6] || (T[6] = e.createElementVNode(
            "i",
            { class: "ri-home-4-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(S.$t("到首页开关服务、扫码")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode(
        "p",
        Jb,
        e.toDisplayString(S.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Qb, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(S.$t("每人专属链接")),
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
        e.createElementVNode("label", Xb, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": T[1] || (T[1] = (A) => r.value = A),
              type: "checkbox",
              "data-test": "mm-mobile-qr"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelCheckbox, r.value]
          ]),
          e.createTextVNode(
            e.toDisplayString(S.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", Zb, [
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
            "onUpdate:modelValue": T[2] || (T[2] = (A) => o.value = A),
            type: "search",
            placeholder: S.$t("搜索员工"),
            "aria-label": S.$t("搜索员工")
          }, null, 8, eh), [
            [e.vModelText, o.value]
          ])
        ])
      ]),
      e.createElementVNode("div", th, [
        e.createElementVNode("table", lh, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(S.$t("员工")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(S.$t("部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                null,
                e.toDisplayString(S.$t("专属链接")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "th",
                nh,
                e.toDisplayString(S.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            B.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", ah, [
              e.createElementVNode(
                "td",
                oh,
                e.toDisplayString(S.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(B.value.rows, (A) => (e.openBlock(), e.createElementBlock("tr", {
                key: A.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(rt, {
                    name: A.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(y(A.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", sh, [
                  N[A.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        rh,
                        e.toDisplayString(N[A.id]),
                        1
                        /* TEXT */
                      ),
                      r.value && f[A.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: f[A.id],
                        alt: S.$t("{name} 的专属链接二维码", { name: A.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, ih)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", ch, "—"))
                ]),
                e.createElementVNode("td", dh, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !u.value.running || a.value === A.id,
                    title: u.value.running ? "" : S.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${A.id}`,
                    onClick: (R) => v(A)
                  }, e.toDisplayString(N[A.id] ? S.$t("复制链接") : S.$t("生成并复制")), 9, mh),
                  N[A.id] ? (e.openBlock(), e.createElementBlock(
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
                        disabled: a.value === A.id,
                        "data-test": `mm-mobile-reset-${A.id}`,
                        onClick: (R) => H(A)
                      }, e.toDisplayString(S.$t("重置")), 9, uh)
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
      e.createElementVNode("footer", ph, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(S.$t("共 {n} 人", { n: _.value.length })),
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
        B.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": S.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: B.value.page <= 1,
            "aria-label": S.$t("上一页"),
            onClick: T[3] || (T[3] = (A) => m.value = B.value.page - 1)
          }, [...T[10] || (T[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, kh),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(B.value.pages, (A) => (e.openBlock(), e.createElementBlock("button", {
              key: A,
              type: "button",
              class: e.normalizeClass({ on: A === B.value.page }),
              onClick: (R) => m.value = A
            }, e.toDisplayString(A), 11, gh))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: B.value.page >= B.value.pages,
            "aria-label": S.$t("下一页"),
            onClick: T[4] || (T[4] = (A) => m.value = B.value.page + 1)
          }, [...T[11] || (T[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, yh)
        ], 8, vh)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), $h = /* @__PURE__ */ pe(fh, [["__scopeId", "data-v-cee4d1a1"]]), Nh = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, Vh = { class: "mm-sp__head" }, Eh = {
  key: 0,
  class: "ss-note danger"
}, bh = { class: "ss-note warn" }, hh = { class: "mm-sd__cards" }, _h = { class: "mm-sd__card" }, Bh = ["disabled"], wh = { class: "mm-sd__card" }, Sh = ["disabled"], Dh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = s, i = Me.useDialog(), u = $e.useNotificationStore(), a = e.ref(!1), d = e.ref(""), o = e.ref("");
    async function m(f, y) {
      a.value = !0, d.value = f, o.value = "";
      try {
        await ae(f === "load" ? "demo.load" : "demo.clear"), await _e().catch(() => null), u.success(y), n("changed");
      } catch (_) {
        o.value = se.errorMessage(_);
      } finally {
        a.value = !1, d.value = "";
      }
    }
    async function r() {
      await i.confirm({
        title: t.t("载入演示数据"),
        message: t.t("载入演示组织和示例项目？工作台里已有正式数据时，请先确认不会和演示数据混在一起。"),
        confirmLabel: t.t("载入")
      }) && await m("load", t.t("演示数据已载入"));
    }
    async function N() {
      await i.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await m("clear", t.t("数据已清空"));
    }
    return (f, y) => (e.openBlock(), e.createElementBlock("div", Nh, [
      e.createElementVNode("header", Vh, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(f.$t("演示数据")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(f.$t("一键载入演示组织（20 人、6 个部门）和 3 个项目，以及若干会议、任务、异议，与原型同名，用来演示完整闭环或培训；也可以一键清空。")),
            1
            /* TEXT */
          )
        ])
      ]),
      o.value ? (e.openBlock(), e.createElementBlock("p", Eh, [
        y[0] || (y[0] = e.createElementVNode(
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
      e.createElementVNode("p", bh, [
        y[1] || (y[1] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(f.$t("演示数据和正式数据在同一个工作台里。正式使用前请先清空演示数据；清空不能撤销。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("div", hh, [
        e.createElementVNode("section", _h, [
          y[2] || (y[2] = e.createElementVNode(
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
              e.toDisplayString(f.$t("载入演示数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(f.$t("载入后右上角「当前身份」可以切到任意演示人员，看每个角色的按钮")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value,
            "data-test": "mm-demo-load",
            onClick: r
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(a.value && d.value === "load" ? "ri-loader-4-line spin" : "ri-download-2-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(f.$t("载入")),
              1
              /* TEXT */
            )
          ], 8, Bh)
        ]),
        e.createElementVNode("section", wh, [
          y[3] || (y[3] = e.createElementVNode(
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
              e.toDisplayString(f.$t("清空数据")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(f.$t("删除全部项目、会议（含上传的文件）、任务和通知；组织、声纹与系统设置保留")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn danger",
            disabled: a.value,
            "data-test": "mm-demo-clear",
            onClick: N
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(a.value && d.value === "clear" ? "ri-loader-4-line spin" : "ri-delete-bin-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(f.$t("清空")),
              1
              /* TEXT */
            )
          ], 8, Sh)
        ])
      ])
    ]));
  }
}), Ch = /* @__PURE__ */ pe(Dh, [["__scopeId", "data-v-2c906f2d"]]), Th = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, Ih = { class: "mm-pagehead" }, Mh = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, Ah = ["aria-label"], zh = ["aria-current", "data-test", "onClick"], jh = {
  key: 0,
  class: "ss-note danger"
}, Lh = {
  key: 1,
  class: "ss-muted"
}, Fh = /* @__PURE__ */ e.defineComponent({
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
    ], i = e.ref("voiceprint"), u = e.ref(null), a = e.ref(null), { paneStyle: d } = Vl(u);
    e.watch(i, () => {
      a.value && (a.value.scrollTop = 0);
    }), e.watch(Yt, (T) => {
      T && n.some((A) => A.key === T) && (i.value = T), T && (Yt.value = "");
    }, { immediate: !0 });
    const o = e.ref(null), m = e.ref([]), r = e.ref([]), N = e.ref(0), f = e.ref(""), y = e.computed(() => !!ke.value?.me.isAdmin);
    async function _() {
      try {
        o.value = await ae("settings.get"), f.value = "";
      } catch (T) {
        f.value = se.errorMessage(T);
      }
    }
    async function B() {
      try {
        const T = await ae("people.list");
        m.value = T?.people ?? [], r.value = T?.depts ?? [];
      } catch (T) {
        f.value = se.errorMessage(T);
      }
    }
    let k = 0;
    async function p() {
      k = Date.now(), N.value += 1, await Promise.all([_(), B(), _e().catch(() => null)]);
    }
    async function v(T) {
      T && typeof T == "object" && "adminIds" in T ? o.value = T : await _(), await _e().catch(() => null);
    }
    let H = null, L = null;
    e.onMounted(() => {
      y.value && p(), L = Re((T) => {
        T.type !== "changed" || !["all", "org", "settings"].includes(T.scope) || (H && clearTimeout(H), H = setTimeout(() => {
          H = null, y.value && p();
        }, 300));
      });
    }), e.watch(y, (T) => {
      T && !o.value && p();
    });
    function S() {
      H || !y.value || Date.now() - k < 800 || (H = setTimeout(() => {
        H = null, p();
      }, 300));
    }
    return s({ refresh: S }), e.onBeforeUnmount(() => {
      L?.(), H && clearTimeout(H);
    }), (T, A) => (e.openBlock(), e.createElementBlock("div", Th, [
      e.createElementVNode("header", Ih, [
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
      y.value ? (e.openBlock(), e.createElementBlock(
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
              style: e.normalizeStyle(e.unref(d)),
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
                  e.renderList(n, (R) => e.createElementVNode("button", {
                    key: R.key,
                    type: "button",
                    class: e.normalizeClass({ on: i.value === R.key }),
                    "aria-current": i.value === R.key ? "page" : void 0,
                    "data-test": `mm-settings-menu-${R.key}`,
                    onClick: (h) => i.value = R.key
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
                  ], 10, zh)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, Ah),
              e.createElementVNode(
                "section",
                {
                  ref_key: "panelEl",
                  ref: a,
                  class: "mm-settings__panel",
                  "data-test": "mm-settings-panel"
                },
                [
                  f.value ? (e.openBlock(), e.createElementBlock("p", jh, [
                    A[0] || (A[0] = e.createElementVNode(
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
                  !o.value && !f.value ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Lh,
                    e.toDisplayString(T.$t("加载中…")),
                    1
                    /* TEXT */
                  )) : o.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      i.value === "voiceprint" ? (e.openBlock(), e.createBlock(X$, {
                        key: 0,
                        people: m.value,
                        depts: r.value,
                        "refresh-seq": N.value
                      }, null, 8, ["people", "depts", "refresh-seq"])) : i.value === "org" ? (e.openBlock(), e.createBlock(AN, {
                        key: 1,
                        people: m.value,
                        depts: r.value,
                        onChanged: p
                      }, null, 8, ["people", "depts"])) : i.value === "roles" ? (e.openBlock(), e.createBlock(GN, {
                        key: 2,
                        settings: o.value,
                        people: m.value,
                        depts: r.value,
                        onSaved: v
                      }, null, 8, ["settings", "people", "depts"])) : i.value === "ai" ? (e.openBlock(), e.createBlock(SE, {
                        key: 3,
                        settings: o.value,
                        onSaved: v
                      }, null, 8, ["settings"])) : i.value === "wecom" ? (e.openBlock(), e.createBlock(Cb, {
                        key: 4,
                        settings: o.value,
                        onSaved: v
                      }, null, 8, ["settings"])) : i.value === "params" ? (e.openBlock(), e.createBlock(Rb, {
                        key: 5,
                        settings: o.value,
                        onSaved: v
                      }, null, 8, ["settings"])) : i.value === "mobile" ? (e.openBlock(), e.createBlock($h, {
                        key: 6,
                        people: m.value,
                        depts: r.value
                      }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(Ch, {
                        key: 7,
                        onChanged: p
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
        Mh,
        e.toDisplayString(T.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Oh = /* @__PURE__ */ pe(Fh, [["__scopeId", "data-v-bdf827d5"]]), Ph = { class: "mm-mob__bar" }, Uh = { class: "mm-mob__visual" }, Rh = ["title"], qh = ["src", "alt"], Hh = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Kh = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, Wh = { class: "mm-mob__info" }, Gh = { class: "mm-mob__top" }, xh = { class: "mm-mob__title" }, Yh = { class: "mm-mob__pill" }, Jh = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, Qh = {
  key: 1,
  class: "muted"
}, Xh = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, Zh = {
  key: 0,
  class: "mm-mob__desc"
}, e_ = { class: "mm-mob__note" }, t_ = { class: "mm-mob__ops" }, l_ = ["disabled"], n_ = ["disabled"], a_ = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, o_ = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, s_ = { class: "mm-card__head" }, r_ = ["disabled"], i_ = ["disabled"], c_ = {
  key: 0,
  class: "ss-note danger"
}, d_ = { class: "mm-mob__addr" }, m_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, u_ = {
  key: 1,
  class: "muted"
}, p_ = {
  key: 1,
  class: "mm-mob__qr"
}, v_ = ["src", "alt"], k_ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, g_ = { class: "mm-mob__qr-text" }, y_ = { class: "mm-mob__qr-acts" }, f_ = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, $_ = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, N_ = { class: "mm-mob__note" }, V_ = { class: "mm-mob-modal__box" }, E_ = { class: "mm-mob-modal__head" }, b_ = ["src", "alt"], h_ = {
  key: 0,
  class: "mono"
}, __ = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(l) {
    const s = $e.useNotificationStore(), n = e.ref({ ...ke.value?.mobile ?? {}, running: !!ke.value?.mobile.running }), i = e.ref(!1), u = e.ref(""), a = e.ref(""), d = e.ref(""), o = e.ref(!1), m = e.computed(() => ke.value?.me?.person ?? null), r = e.computed(() => !!ke.value?.me?.isAdmin);
    async function N() {
      if (a.value = "", d.value = "", o.value = !1, !(!n.value.running || !m.value))
        try {
          const p = St(await ae("mobile.link", {}));
          if (!p) return;
          a.value = p, d.value = await Fl.toDataURL(p, { margin: 1, width: 264 }).catch(() => "");
        } catch (p) {
          u.value = se.errorMessage(p);
        }
    }
    async function f() {
      try {
        const p = await ae("mobile.status");
        p && (n.value = { ...p, running: !!p.running });
      } catch (p) {
        u.value = se.errorMessage(p);
      }
    }
    async function y(p) {
      i.value = !0, u.value = "";
      try {
        const v = await ae(p ? "mobile.start" : "mobile.stop");
        v && typeof v == "object" && "running" in v ? n.value = { ...v, running: !!v.running } : await f(), s.success(p ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (v) {
        u.value = se.errorMessage(v);
      } finally {
        i.value = !1;
      }
    }
    async function _() {
      a.value && await Dt(a.value) && s.success(t.t("已复制专属链接"));
    }
    function B(p) {
      p.key === "Escape" && o.value && (o.value = !1);
    }
    e.watch(() => [n.value.running, n.value.url, m.value?.id], () => {
      N();
    });
    let k = null;
    return e.onMounted(() => {
      f().then(N), k = Re((p) => {
        p.type === "mobile" && (n.value = { ...n.value, running: p.running, url: p.url }, ke.value && (ke.value.mobile = { ...ke.value.mobile, running: p.running, url: p.url }), f());
      }), document.addEventListener("keydown", B);
    }), e.onBeforeUnmount(() => {
      k?.(), document.removeEventListener("keydown", B);
    }), (p, v) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", Ph, [
              e.createElementVNode("div", Uh, [
                n.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    d.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: p.$t("用手机扫码打开"),
                      onClick: v[0] || (v[0] = (H) => o.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: d.value,
                        alt: p.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, qh),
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
                    ], 8, Rh)) : (e.openBlock(), e.createElementBlock("span", Hh, [...v[10] || (v[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", Kh, [...v[11] || (v[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", Wh, [
                e.createElementVNode("div", Gh, [
                  e.createElementVNode("span", xh, [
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
                      e.toDisplayString(p.$t("手机端")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                        "data-test": "mm-mobile-state"
                      },
                      e.toDisplayString(n.value.running ? p.$t("运行中") : p.$t("未开启")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("span", Yh, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(p.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      Jh,
                      e.toDisplayString(n.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      Qh,
                      e.toDisplayString(r.value ? p.$t("服务未开启") : p.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  n.value.publicBase && !(n.value.running && n.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", Xh, [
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
                      e.toDisplayString(p.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                n.value.running ? (e.openBlock(), e.createElementBlock("p", Zh, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(p.$t("用手机扫码打开")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(m.value ? p.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: m.value.name }) : p.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  e_,
                  e.toDisplayString(p.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", t_, [
                n.value.running && a.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-copy",
                      onClick: _
                    }, [
                      v[14] || (v[14] = e.createElementVNode(
                        "i",
                        { class: "ri-file-copy-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(p.$t("复制链接")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-open",
                      onClick: v[1] || (v[1] = (H) => e.unref(Ae)(a.value))
                    }, [
                      v[15] || (v[15] = e.createElementVNode(
                        "i",
                        { class: "ri-external-link-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(p.$t("在浏览器打开")),
                        1
                        /* TEXT */
                      )
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0),
                r.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    n.value.running ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: i.value,
                      "data-test": "mm-mobile-stop",
                      onClick: v[3] || (v[3] = (H) => y(!1))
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
                        e.toDisplayString(p.$t("停止服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, n_)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: i.value,
                      "data-test": "mm-mobile-start",
                      onClick: v[2] || (v[2] = (H) => y(!0))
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
                        e.toDisplayString(p.$t("开启手机页服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, l_))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", a_, [
              v[16] || (v[16] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", o_, [
              v[17] || (v[17] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(p.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                r.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(p.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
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
            e.createElementVNode("header", s_, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(p.$t("手机端")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                  "data-test": "mm-mobile-state"
                },
                e.toDisplayString(n.value.running ? p.$t("运行中") : p.$t("未开启")),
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
              r.value ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  n.value.running ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: i.value,
                    "data-test": "mm-mobile-stop",
                    onClick: v[5] || (v[5] = (H) => y(!1))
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
                      e.toDisplayString(p.$t("停止服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, i_)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: i.value,
                    "data-test": "mm-mobile-start",
                    onClick: v[4] || (v[4] = (H) => y(!0))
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
                      e.toDisplayString(p.$t("开启手机页服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, r_))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", c_, [
              v[19] || (v[19] = e.createElementVNode(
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
            e.createElementVNode("div", d_, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(p.$t("局域网地址")),
                1
                /* TEXT */
              ),
              n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                m_,
                e.toDisplayString(n.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                u_,
                e.toDisplayString(r.value ? p.$t("服务未开启") : p.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            n.value.running ? (e.openBlock(), e.createElementBlock("div", p_, [
              d.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: d.value,
                alt: p.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, v_)) : (e.openBlock(), e.createElementBlock("span", k_, [...v[20] || (v[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", g_, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(p.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(m.value ? p.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: m.value.name }) : p.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", y_, [
                  a.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: _
                    },
                    e.toDisplayString(p.$t("复制链接")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  a.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: v[6] || (v[6] = (H) => e.unref(Ae)(a.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(p.$t("在浏览器打开")) + " ",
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", f_, [
              v[22] || (v[22] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(p.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                r.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(p.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : n.value.publicBase ? (e.openBlock(), e.createElementBlock("p", $_, [
              v[23] || (v[23] = e.createElementVNode(
                "i",
                { class: "ri-global-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(p.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              N_,
              e.toDisplayString(p.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
              1
              /* TEXT */
            )
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value && d.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            class: "mm-mob-modal",
            role: "dialog",
            "aria-modal": "true",
            onClick: v[8] || (v[8] = e.withModifiers((H) => o.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", V_, [
              e.createElementVNode("div", E_, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(p.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-mob-modal__close",
                  onClick: v[7] || (v[7] = (H) => o.value = !1)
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
                src: d.value,
                alt: p.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, b_),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(m.value ? p.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: m.value.name }) : ""),
                1
                /* TEXT */
              ),
              n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                h_,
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
}), Ol = /* @__PURE__ */ pe(__, [["__scopeId", "data-v-4b081dd9"]]), B_ = ["aria-label"], w_ = { class: "mm-sw2" }, S_ = { class: "mm-sw2__head" }, D_ = { class: "mm-sw2__title" }, C_ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, T_ = { class: "mm-bar" }, I_ = { class: "mm-sw2__body" }, M_ = ["aria-label"], A_ = ["data-test", "onClick"], z_ = { class: "mm-sw2__num" }, j_ = {
  key: 0,
  class: "ri-check-line"
}, L_ = { class: "mm-sw2__stxt" }, F_ = { class: "mm-sw2__panel" }, O_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, P_ = { class: "ss-muted" }, U_ = ["placeholder"], R_ = { class: "mm-sw2__people" }, q_ = ["disabled", "data-test", "onClick"], H_ = {
  key: 0,
  class: "ss-muted"
}, K_ = {
  key: 0,
  class: "ss-note danger"
}, W_ = {
  key: 0,
  class: "ss-note danger"
}, G_ = {
  key: 1,
  class: "ss-note"
}, x_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, Y_ = { class: "ss-muted" }, J_ = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, Q_ = { class: "mm-sw2__items" }, X_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, Z_ = ["disabled"], eB = ["disabled"], tB = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, lB = ["disabled"], nB = ["disabled"], aB = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, oB = {
  key: 1,
  class: "ss-note danger"
}, sB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, rB = { class: "ss-muted" }, iB = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, cB = { class: "mm-sw2__opts" }, dB = ["disabled"], mB = { class: "mm-sw2__row" }, uB = ["disabled"], pB = { class: "mm-sw2__links" }, vB = { class: "mm-sw2__form" }, kB = { class: "mm-sw2__secret" }, gB = ["type", "placeholder"], yB = ["title", "disabled"], fB = ["disabled"], $B = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, NB = { class: "mm-sw2__ol" }, VB = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, EB = { class: "mono" }, bB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, hB = { class: "ss-muted" }, _B = { class: "mm-sw2__box" }, BB = { class: "mm-sw2__boxhead" }, wB = { class: "mm-sw2__ol" }, SB = { class: "mm-sw2__row" }, DB = ["placeholder"], CB = ["disabled"], TB = ["disabled"], IB = { class: "mm-sw2__box" }, MB = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, AB = { class: "mm-sw2__row" }, zB = { class: "mm-sw2__who" }, jB = ["placeholder"], LB = ["disabled"], FB = { class: "ss-muted" }, OB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, PB = { class: "ss-muted" }, UB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, RB = { class: "ss-muted" }, qB = {
  key: 0,
  class: "ss-note warn"
}, HB = { class: "mm-sw2__consent" }, KB = { class: "mm-sw2__row" }, WB = ["disabled"], GB = ["disabled"], xB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, YB = { class: "ss-muted" }, JB = ["disabled"], QB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, XB = { class: "mm-sw2__sum" }, ZB = ["onClick"], ew = { class: "ss-muted" }, tw = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, lw = { class: "mm-sw2__foot" }, nw = ["disabled"], aw = ["disabled"], ow = /* @__PURE__ */ e.defineComponent({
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
    ], i = [...n.map((O) => O.key), "finish"], u = s, a = e.ref(null), d = e.ref("models"), o = e.computed(() => i.indexOf(d.value)), m = e.reactive(/* @__PURE__ */ new Set()), r = e.ref(""), N = e.ref(""), f = e.ref(!1), y = e.ref(""), _ = e.ref(""), B = e.ref(""), k = e.ref(null), p = e.reactive({ corpId: "", agentId: "", secret: "" }), v = e.ref(""), H = e.ref(null), L = e.ref(""), S = e.ref(!1), T = e.ref(null), A = e.ref(null), R = e.ref(null), h = e.ref(!1), $ = e.ref(!1), V = e.ref(!1), E = e.ref([]), M = e.ref([]), K = e.ref(""), J = e.computed(() => {
      const O = K.value.trim(), Z = O ? E.value.filter((Ee) => Ee.name.includes(O)) : E.value, ce = [];
      for (const Ee of M.value) {
        const qe = Z.filter((kt) => kt.deptId === Ee.id);
        qe.length && ce.push({ id: Ee.id, name: Ee.name, people: qe });
      }
      const ve = Z.filter((Ee) => !M.value.some((qe) => qe.id === Ee.deptId));
      return ve.length && ce.push({ id: "_", name: t.t("其他"), people: ve }), ce;
    }), W = e.computed(() => /60020|可信 IP|trusted IP/i.test(N.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(N.value)?.[1] ?? "" : "");
    async function C() {
      try {
        await navigator.clipboard.writeText(W.value);
      } catch {
      }
    }
    const b = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function Y() {
      try {
        a.value = await ae("setup.status"), r.value = "", V.value = !1, L.value = a.value.me.mobile || "", !p.corpId && a.value.wecom?.corpId && (p.corpId = a.value.wecom.corpId), !p.agentId && a.value.wecom?.agentId && (p.agentId = a.value.wecom.agentId), Se(a.value.modelDownload);
      } catch (O) {
        const Z = zt(O);
        b.test(Z) || Z.includes(t.t("当前身份无效，请先选择身份")) ? await oe() : r.value = se.errorMessage(O);
      }
    }
    async function oe() {
      try {
        const O = await ae("people.list");
        M.value = O?.depts ?? [], E.value = O?.people ?? [];
      } catch {
      }
      K.value = "", V.value = !0;
    }
    function de(O) {
      return D("identity", async () => {
        await ae("identity.set", { personId: O }), Nt(), await _e().catch(() => null), V.value = !1, await Y();
      });
    }
    async function ie() {
      if (!$.value && !p.secret && a.value?.wecom?.hasSecret)
        try {
          const O = await ae("wecom.secret.reveal");
          p.secret = O?.secret || "";
        } catch (O) {
          N.value = se.errorMessage(O);
          return;
        }
      $.value = !$.value;
    }
    function ee(O) {
      const Z = a.value;
      if (!Z) return !1;
      switch (O) {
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
          return !!R.value?.ok;
      }
    }
    function F(O) {
      return O === "finish" ? "todo" : ee(O) ? "done" : m.has(O) ? "skipped" : "todo";
    }
    const z = e.computed(() => n.filter((O) => ee(O.key)).length);
    function c(O) {
      const Z = a.value;
      if (!Z) return "";
      switch (O) {
        case "models": {
          const ce = Z.asr?.mode === "cloud" ? t.t("在线接口") : Z.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return ee(O) ? t.t("{m} 和声纹模型已就绪", { m: ce }) : t.t("推荐 {m}", { m: ce });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: U.value, n: Z.org.people });
        case "push":
          return Z.push.channel === "app" ? t.t("企微自建应用") : Z.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return Z.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return Z.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return R.value ? R.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const U = e.computed(() => {
      const O = a.value?.org.source;
      return O === "wecom" ? t.t("企微通讯录") : O === "import" ? t.t("导入的通讯录") : O === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), I = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[a.value?.recommend.tier || "ok"]), ne = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[a.value?.recommend.tier || "ok"]), Q = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: a.value?.me.deptName || "",
      name: a.value?.me.name || ""
    }));
    let j = 0;
    async function D(O, Z) {
      j++, f.value = !0, y.value = O, N.value = "";
      try {
        await Z();
      } catch (ce) {
        N.value = se.errorMessage(ce);
      } finally {
        j = Math.max(0, j - 1), f.value = j > 0, j || (y.value = "");
      }
    }
    function x(O) {
      O && (d.value = O, N.value = "");
    }
    function re() {
      d.value !== "finish" && m.add(d.value), x(i[o.value + 1]);
    }
    e.watch(d, (O) => {
      O === "mobile" && a.value && !a.value.mobile.running && D("mobile", async () => {
        await ae("mobile.start"), await Y(), await _e().catch(() => null);
      });
    });
    const me = () => window.electronAPI?.pyExt;
    let ye = null, he = null;
    const Ve = e.computed(() => a.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function Se(O) {
      if (!O) return;
      const Z = [a.value?.recommend.speakerInstallId || "speaker-campplus", Ve.value], ce = Z.find((Ee) => O.activeId === Ee) || Z.find((Ee) => (O.queue || []).includes(Ee)) || "", ve = !!_.value;
      _.value = ce, ce ? (B.value = O.activeId === ce ? O.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), N.value = "") : ve && (O.error ? (N.value = be(O.error, t.t("下载失败")), B.value = "") : B.value = O.line || t.t("下载完成"));
    }
    async function ge(O, Z = !1) {
      _.value = O, B.value = t.t("开始下载…"), N.value = "";
      try {
        const ve = await ae("model.download.start", { ids: [O], ...Z ? { force: !0 } : {} });
        Se(ve);
        return;
      } catch (ve) {
        if (!/未知操作|unexpected action/i.test(zt(ve))) {
          _.value = "", N.value = se.errorMessage(ve);
          return;
        }
      }
      const ce = me();
      if (!ce?.install) {
        _.value = "", N.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        Z && ce.remove && await ce.remove(O);
        const ve = await ce.install(O);
        ve?.ok ? B.value = t.t("下载完成") : N.value = be(ve?.error, t.t("下载失败")), await Y();
      } catch (ve) {
        N.value = se.errorMessage(ve);
      } finally {
        _.value = "";
      }
    }
    function Te() {
      return D("demo", async () => {
        const O = a.value?.org.source !== "demo" ? await ae("org.sync", { source: "demo" }) : null;
        if (O?.error) throw new Error(O.error);
        h.value = !0, await _e().catch(() => null), O?.needIdentity ? await oe() : await Y();
      });
    }
    function Ie() {
      return D("import", async () => {
        const O = await ae("org.importFile");
        O && (k.value = O, await _e().catch(() => null), O.needIdentity ? await oe() : await Y());
      });
    }
    function Be() {
      return D("app", async () => {
        const O = { corpId: p.corpId.trim(), agentId: p.agentId.trim() };
        p.secret && (O.secret = p.secret), await ae("wecom.save", O);
        const Z = await ae("org.sync");
        if (Z?.error) throw new Error(Z.error);
        await _e().catch(() => null), Z?.needIdentity ? await oe() : await Y();
      });
    }
    function we() {
      return D("hook", async () => {
        H.value = null, await ae("wecom.webhook.save", { url: v.value.trim() }), v.value = "", await Y(), await _e().catch(() => null);
      });
    }
    function q() {
      return D("hookTest", async () => {
        const O = await ae("wecom.webhook.test");
        H.value = { ok: !!O?.ok, error: O?.error };
      });
    }
    function g() {
      return D("mobileNo", async () => {
        a.value && (await ae("org.person.contact", { personId: a.value.me.id, mobile: L.value.trim() }), await Y());
      });
    }
    function w() {
      return D("voice", async () => {
        if (!(!T.value || !a.value)) {
          A.value = null;
          try {
            const O = await ae("voiceprint.enrollData", { personId: a.value.me.id, consent: !0, data: T.value.data, ext: T.value.ext });
            A.value = { ok: !0, seconds: O?.seconds };
          } catch (O) {
            A.value = { ok: !1, error: se.errorMessage(O) };
          }
          await Y();
        }
      });
    }
    function G() {
      return D("voice", async () => {
        if (a.value) {
          A.value = null;
          try {
            const O = await ae("voiceprint.import", { personId: a.value.me.id, consent: !0 });
            O && (A.value = { ok: !0, seconds: O.seconds });
          } catch (O) {
            A.value = { ok: !1, error: se.errorMessage(O) };
          }
          await Y();
        }
      });
    }
    function ue() {
      return D("llm", async () => {
        R.value = await ae("setup.llmTest");
      });
    }
    function De() {
      return D("finish", async () => {
        await ae("setup.finish"), await _e().catch(() => null), u("done");
      });
    }
    return e.onMounted(() => {
      Y(), he = Re((Z) => {
        if (Z.type !== "model_download") return;
        const ce = _.value;
        Se(Z.status), ce && !_.value && Y();
      });
      const O = me();
      O?.onInstallProgress && (ye = O.onInstallProgress((Z) => {
        Z?.id && Z.id === _.value && Z.line && (B.value = String(Z.line).slice(0, 200));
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
    }), (O, Z) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": O.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", w_, [
        e.createElementVNode("header", S_, [
          e.createElementVNode("div", D_, [
            e.createElementVNode(
              "h2",
              null,
              e.toDisplayString(O.$t("配置引导")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              null,
              e.toDisplayString(O.$t("把泰途会议智能管理要用到的配置一步步配好。每一步都可以先跳过，之后点右上角「配置引导」继续。")),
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
              onClick: Z[0] || (Z[0] = (ce) => u("close"))
            },
            e.toDisplayString(O.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", C_, [
          e.createElementVNode("i", T_, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(z.value / n.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(O.$t("已完成 {a} / {b}", { a: z.value, b: n.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", I_, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": O.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(n, (ce, ve) => e.createElementVNode("button", {
                key: ce.key,
                type: "button",
                class: e.normalizeClass({ on: d.value === ce.key, ok: F(ce.key) === "done", skip: F(ce.key) === "skipped" }),
                "data-test": `mm-setup-step-${ce.key}`,
                onClick: (Ee) => x(ce.key)
              }, [
                e.createElementVNode("span", z_, [
                  F(ce.key) === "done" ? (e.openBlock(), e.createElementBlock("i", j_)) : (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(ve + 1),
                        1
                        /* TEXT */
                      )
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ]),
                e.createElementVNode("span", L_, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(ce.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(c(ce.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, A_)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, M_),
          e.createElementVNode("section", F_, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            V.value ? (e.openBlock(), e.createElementBlock("div", O_, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(O.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                P_,
                e.toDisplayString(O.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: E.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": Z[1] || (Z[1] = (ce) => K.value = ce),
                class: "mm-sw2__search",
                type: "search",
                placeholder: O.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, U_), [
                [e.vModelText, K.value]
              ]),
              e.createElementVNode("div", R_, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(J.value, (ce) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: ce.id
                    },
                    [
                      e.createElementVNode(
                        "h5",
                        null,
                        e.toDisplayString(ce.name),
                        1
                        /* TEXT */
                      ),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(ce.people, (ve) => (e.openBlock(), e.createElementBlock("button", {
                          key: ve.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: f.value,
                          "data-test": `mm-setup-me-${ve.id}`,
                          onClick: (Ee) => de(ve.id)
                        }, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(ve.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(ve.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, q_))),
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
                J.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  H_,
                  e.toDisplayString(O.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              N.value ? (e.openBlock(), e.createElementBlock("p", K_, [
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
                r.value ? (e.openBlock(), e.createElementBlock("p", W_, [
                  Z[24] || (Z[24] = e.createElementVNode(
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
                !a.value && !r.value ? (e.openBlock(), e.createElementBlock("p", G_, [
                  Z[25] || (Z[25] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(O.$t("正在检测…")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                a.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createCommentVNode(" 1 电脑配置与语音模型 "),
                    d.value === "models" ? (e.openBlock(), e.createElementBlock("div", x_, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(O.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        Y_,
                        e.toDisplayString(O.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", J_, [
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(O.$t("处理器")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(a.value.hardware.cpu || a.value.hardware.arch),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "em",
                            null,
                            e.toDisplayString(O.$t("{n} 核", { n: a.value.hardware.cores })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(O.$t("内存")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(O.$t("{n} GB", { n: a.value.hardware.memGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(O.$t("模型所在磁盘剩余")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "b",
                            null,
                            e.toDisplayString(a.value.hardware.freeDiskGb === null ? "—" : O.$t("{n} GB", { n: a.value.hardware.freeDiskGb })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("div", null, [
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(O.$t("评级")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("b", null, [
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["ss-chip", ne.value])
                              },
                              e.toDisplayString(I.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(jl, {
                        "data-test": "mm-setup-asr",
                        onChanged: Y
                      }),
                      e.createElementVNode("ul", Q_, [
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(O.$t("声纹模型 CAM++")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(O.$t("用来按声音认出是谁在发言")),
                              1
                              /* TEXT */
                            )
                          ]),
                          a.value.models.speaker ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createElementVNode(
                                "span",
                                X_,
                                e.toDisplayString(O.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!_.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: Z[2] || (Z[2] = (ce) => ge(a.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(_.value === a.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, Z_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!_.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: Z[3] || (Z[3] = (ce) => ge(a.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(_.value === a.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, eB))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(O.$t("重叠说话检测模型")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(O.$t("可选，1.5 MB：两人同时说话时分开认人；不装也能正常处理")),
                              1
                              /* TEXT */
                            )
                          ]),
                          a.value.models.overlap ? (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            { key: 0 },
                            [
                              e.createElementVNode(
                                "span",
                                tB,
                                e.toDisplayString(O.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!_.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: Z[4] || (Z[4] = (ce) => ge(Ve.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(_.value === Ve.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, lB)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!_.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: Z[5] || (Z[5] = (ce) => ge(Ve.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(_.value === Ve.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, nB))
                        ]),
                        e.createElementVNode("li", null, [
                          e.createElementVNode("div", null, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(O.$t("本机语音运行组件")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(O.$t("随应用自带的 Python 和 ffmpeg")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode(
                            "span",
                            {
                              class: e.normalizeClass(["ss-chip", a.value.models.python && a.value.models.ffmpeg ? "ok" : "bad"])
                            },
                            e.toDisplayString(a.value.models.python && a.value.models.ffmpeg ? O.$t("正常") : O.$t("缺失")),
                            3
                            /* TEXT, CLASS */
                          )
                        ])
                      ]),
                      B.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        aB,
                        e.toDisplayString(B.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      a.value.models.python && a.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", oB, [
                        Z[26] || (Z[26] = e.createElementVNode(
                          "i",
                          { class: "ri-error-warning-line" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(O.$t("本机语音运行组件不完整，录音没法处理。请重新安装应用，或到应用的 设置 → 语音 里修复。")),
                          1
                          /* TEXT */
                        )
                      ]))
                    ])) : d.value === "org" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createCommentVNode(" 2 组织架构 "),
                        e.createElementVNode("div", sB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            rB,
                            e.toDisplayString(O.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", iB, [
                            Z[27] || (Z[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(O.$t("现在：{src} · {n} 人 · {d} 个部门", { src: U.value, n: a.value.org.people, d: a.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", cB, [
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(O.$t("先用演示组织")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(O.$t("20 人、6 个部门，和原型同名，适合演示和培训。右上角「当前身份」能切到任意人推进流程。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: Te
                              }, e.toDisplayString(a.value.org.source === "demo" ? O.$t("就用演示组织") : O.$t("换回演示组织")), 9, dB)
                            ]),
                            e.createElementVNode("article", null, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(O.$t("导入通讯录表格（推荐）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(O.$t("企业微信管理后台 → 通讯录 → 批量导入/导出 → 导出成员，把导出的表格直接导进来。自己整理的表格也行：至少要有「姓名」「部门」，「手机」「账号」「是否部门负责人」「直属上级」有就更好。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", mB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: f.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: Ie
                                }, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(y.value === "import" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createTextVNode(
                                    e.toDisplayString(O.$t("选择表格导入")),
                                    1
                                    /* TEXT */
                                  )
                                ], 8, uB),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: Z[6] || (Z[6] = (ce) => e.unref(Ae)(e.unref(Ue).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(O.$t("去企微后台导出")) + " ",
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
                                e.toDisplayString(O.$t("企业微信自建应用")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "small",
                                null,
                                e.toDisplayString(O.$t("有自建应用（CorpID、AgentID、Secret，且本机出口 IP 在企业可信 IP 里）时，直接从企微同步通讯录，通知按人发卡片。")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("div", pB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: Z[7] || (Z[7] = (ce) => e.unref(Ae)(e.unref(Ue).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(O.$t("打开企微·我的企业（查 CorpID）")) + " ",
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
                                  onClick: Z[8] || (Z[8] = (ce) => e.unref(Ae)(e.unref(Ue).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(O.$t("打开企微·应用管理")) + " ",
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
                              e.createElementVNode("div", vB, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": Z[9] || (Z[9] = (ce) => p.corpId = ce),
                                    type: "text",
                                    placeholder: "CorpID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-corp"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, p.corpId]
                                ]),
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": Z[10] || (Z[10] = (ce) => p.agentId = ce),
                                    type: "text",
                                    placeholder: "AgentID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-agent"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, p.agentId]
                                ]),
                                e.createElementVNode("span", kB, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": Z[11] || (Z[11] = (ce) => p.secret = ce),
                                    type: $.value ? "text" : "password",
                                    placeholder: a.value.wecom?.hasSecret ? O.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, gB), [
                                    [e.vModelDynamic, p.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: $.value ? O.$t("隐藏") : O.$t("查看"),
                                    disabled: f.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: ie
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
                                  ], 8, yB)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || !p.corpId.trim() || !p.agentId.trim() || !p.secret && !a.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: Be
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(y.value === "app" ? "ri-loader-4-line spin" : "ri-refresh-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(O.$t("保存并同步通讯录")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, fB),
                              e.createElementVNode("details", $B, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(O.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", NB, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(O.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: Z[12] || (Z[12] = (ce) => e.unref(Ae)(e.unref(Ue).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(O.$t("去打开")) + " ",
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
                                    e.toDisplayString(O.$t("应用详情 → 开发者接口 → 网页授权及 JS-SDK → 设置可信域名：填公司备案的域名，下载 WW_verify 开头的验证文件，放到网站根目录后点验证")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "li",
                                    null,
                                    e.toDisplayString(O.$t("同一页「企业可信 IP」：填这台电脑所在网络的公网出口 IP。不知道就先点上面的「保存并同步通讯录」，失败时这里会显示要填的 IP")),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(O.$t("「我的企业」页面底部复制企业 ID（CorpID），应用详情里复制 AgentId 和 Secret，填到上面，再点「保存并同步通讯录」")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: Z[13] || (Z[13] = (ce) => e.unref(Ae)(e.unref(Ue).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(O.$t("去打开")) + " ",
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
                          W.value ? (e.openBlock(), e.createElementBlock("p", VB, [
                            Z[34] || (Z[34] = e.createElementVNode(
                              "i",
                              { class: "ri-global-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createElementVNode("span", null, [
                              e.createTextVNode(
                                e.toDisplayString(O.$t("企业微信要求把这个 IP 加进应用的「企业可信 IP」：")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "b",
                                EB,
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
                                onClick: C
                              },
                              e.toDisplayString(O.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: Z[14] || (Z[14] = (ce) => e.unref(Ae)(e.unref(Ue).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(O.$t("去应用管理填写")) + " ",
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
                                  e.toDisplayString(O.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: k.value.people, d: k.value.depts, a: k.value.added.length, c: k.value.changed.length, l: k.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(k.value.warnings || [], (ce, ve) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: ve },
                                    e.toDisplayString(ce),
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
                    )) : d.value === "push" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 2 },
                      [
                        e.createCommentVNode(" 3 通知推送 "),
                        e.createElementVNode("div", bB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            hB,
                            e.toDisplayString(O.$t("发言待确认、新任务、到期提醒这些通知发到哪里。不配也能用，通知只进系统内的消息中心。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            {
                              class: e.normalizeClass(["ss-note", a.value.push.channel ? "ok" : "warn"]),
                              "data-test": "mm-setup-push-now"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(a.value.push.channel ? "ri-checkbox-circle-line" : "ri-information-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(a.value.push.channel === "app" ? O.$t("已连接企业微信自建应用：通知按人发卡片") : a.value.push.channel === "webhook" ? O.$t("已连接企微群机器人：通知发到群里") : O.$t("还没配置：通知只进消息中心")),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode("article", _B, [
                            e.createElementVNode("div", BB, [
                              e.createElementVNode(
                                "strong",
                                null,
                                e.toDisplayString(O.$t("企微群机器人（推荐，最省事）")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-link",
                                "data-test": "mm-setup-link-webhook-doc",
                                onClick: Z[15] || (Z[15] = (ce) => e.unref(Ae)(e.unref(Ue).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(O.$t("查看企微官方说明")) + " ",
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
                            e.createElementVNode("ol", wB, [
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(O.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(O.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "li",
                                null,
                                e.toDisplayString(O.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
                                1
                                /* TEXT */
                              )
                            ]),
                            e.createElementVNode("div", SB, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": Z[16] || (Z[16] = (ce) => v.value = ce),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: a.value.push.hasWebhook ? O.$t("已配置 {m}，要换地址再粘贴", { m: a.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, DB), [
                                [e.vModelText, v.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: f.value || !v.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: we
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(y.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
                              ], 8, CB),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || !a.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: q
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(y.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(O.$t("测试发送")),
                                  1
                                  /* TEXT */
                                )
                              ], 8, TB)
                            ]),
                            H.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", H.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(H.value.ok ? O.$t("已发到群里，请到企微群里看一眼") : e.unref(be)(H.value.error, O.$t("发送失败"))),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", IB, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(O.$t("让群消息真正提醒到人")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(O.$t("群机器人按手机号或企微账号提醒本人（对方企微里会有提醒）。导入的通讯录里带了就不用管；演示时可以把你自己的手机号填上，群里就会提醒到你。")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "p",
                              MB,
                              e.toDisplayString(O.$t("现在能提醒到本人的：{a} / {b} 人", { a: a.value.org.mentionable, b: a.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", AB, [
                              e.createElementVNode(
                                "span",
                                zB,
                                e.toDisplayString(a.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": Z[17] || (Z[17] = (ce) => L.value = ce),
                                type: "tel",
                                placeholder: O.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, jB), [
                                [e.vModelText, L.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || L.value.trim() === (a.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: g
                              }, e.toDisplayString(O.$t("保存")), 9, LB)
                            ]),
                            e.createElementVNode(
                              "p",
                              FB,
                              e.toDisplayString(O.$t("其他人的手机号、企微账号在「系统设置 → 通讯录」里逐个填。")),
                              1
                              /* TEXT */
                            )
                          ])
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : d.value === "mobile" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 3 },
                      [
                        e.createCommentVNode(" 4 手机端 "),
                        e.createElementVNode("div", OB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            PB,
                            e.toDisplayString(O.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(Ol)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : d.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", UB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            RB,
                            e.toDisplayString(O.$t("采集过声纹的人，上传会议录音后会被自动认出来。先录你自己的；其他同事可以扫码在手机上自己录，或管理员在「系统设置 → 声纹库」代为导入。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            {
                              class: e.normalizeClass(["ss-note", a.value.me.voiceprint ? "ok" : "info"]),
                              "data-test": "mm-setup-voice-now"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(a.value.me.voiceprint ? "ri-checkbox-circle-line" : "ri-mic-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                " " + e.toDisplayString(a.value.me.voiceprint ? O.$t("{name} 的声纹已采集（重新录会覆盖）", { name: a.value.me.name }) : O.$t("{name} 还没有采集声纹", { name: a.value.me.name })) + " · " + e.toDisplayString(O.$t("全公司已采集 {a} / {b} 人", { a: a.value.voiceprints.collected, b: a.value.voiceprints.total })),
                                1
                                /* TEXT */
                              )
                            ],
                            2
                            /* CLASS */
                          ),
                          a.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", qB, [
                            Z[36] || (Z[36] = e.createElementVNode(
                              "i",
                              { class: "ri-alert-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(O.$t("还没有下载声纹模型：请先在第 1 步下载。")),
                              1
                              /* TEXT */
                            )
                          ])),
                          e.createElementVNode("label", HB, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": Z[18] || (Z[18] = (ce) => S.value = ce),
                                type: "checkbox",
                                "data-test": "mm-setup-consent"
                              },
                              null,
                              512
                              /* NEED_PATCH */
                            ), [
                              [e.vModelCheckbox, S.value]
                            ]),
                            e.createElementVNode(
                              "span",
                              null,
                              e.toDisplayString(O.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(zl, {
                            script: Q.value,
                            disabled: f.value || !a.value.models.speaker,
                            onRecorded: Z[19] || (Z[19] = (ce) => T.value = ce),
                            onReset: Z[20] || (Z[20] = (ce) => T.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", KB, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: f.value || !S.value || !T.value || !a.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: w
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(y.value === "voice" ? "ri-loader-4-line spin" : "ri-upload-2-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(O.$t("提交声纹")),
                                1
                                /* TEXT */
                              )
                            ], 8, WB),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: f.value || !S.value || !a.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: G
                            }, e.toDisplayString(O.$t("改用已有的录音文件")), 9, GB)
                          ]),
                          A.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", A.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(A.value.ok ? O.$t("声纹已采集（{s} 秒）", { s: A.value.seconds }) : e.unref(be)(A.value.error, O.$t("声纹采集失败"))),
                            3
                            /* TEXT, CLASS */
                          )) : e.createCommentVNode("v-if", !0)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : d.value === "ai" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 5 },
                      [
                        e.createCommentVNode(" 6 大模型 "),
                        e.createElementVNode("div", xB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            YB,
                            e.toDisplayString(O.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: f.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: ue
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y.value === "llm" ? "ri-loader-4-line spin" : "ri-flashlight-line")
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
                          ], 8, JB),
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
                                " " + e.toDisplayString(R.value.ok ? O.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: R.value.reply, s: ((R.value.ms || 0) / 1e3).toFixed(1) }) : O.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                    )) : d.value === "finish" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 6 },
                      [
                        e.createCommentVNode(" 完成 "),
                        e.createElementVNode("div", QB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", XB, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(n, (ce) => e.createElementVNode(
                                "li",
                                {
                                  key: ce.key,
                                  class: e.normalizeClass(F(ce.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(F(ce.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createElementVNode(
                                    "strong",
                                    null,
                                    e.toDisplayString(ce.title),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "span",
                                    null,
                                    e.toDisplayString(c(ce.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  F(ce.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (ve) => x(ce.key)
                                  }, e.toDisplayString(O.$t("去配置")), 9, ZB)) : e.createCommentVNode("v-if", !0)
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
                            ew,
                            e.toDisplayString(O.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    N.value ? (e.openBlock(), e.createElementBlock("p", tw, [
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
        e.createElementVNode("footer", lw, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: Z[21] || (Z[21] = (ce) => x(i[o.value - 1]))
          }, e.toDisplayString(O.$t("上一步")), 9, nw),
          Z[38] || (Z[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          d.value !== "finish" && F(d.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: re
            },
            e.toDisplayString(O.$t("先跳过")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          d.value !== "finish" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 1,
              type: "button",
              class: "ss-btn primary",
              "data-test": "mm-setup-next",
              onClick: Z[22] || (Z[22] = (ce) => x(i[o.value + 1]))
            },
            e.toDisplayString(O.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: f.value,
            "data-test": "mm-setup-done",
            onClick: De
          }, e.toDisplayString(O.$t("完成")), 9, aw))
        ])
      ])
    ], 8, B_));
  }
}), sw = /* @__PURE__ */ pe(ow, [["__scopeId", "data-v-9478ed7b"]]), rw = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, iw = { class: "mm-head" }, cw = { class: "mm-head__top" }, dw = { class: "mm-head__sub" }, mw = ["title"], uw = ["aria-expanded", "title"], pw = ["aria-label"], vw = ["disabled", "title"], kw = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, gw = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, yw = { class: "mm-id__tip" }, fw = ["placeholder"], $w = {
  key: 1,
  class: "mm-id__state"
}, Nw = {
  key: 2,
  class: "mm-id__state danger"
}, Vw = {
  key: 3,
  class: "mm-id__list"
}, Ew = ["disabled", "data-test", "onClick"], bw = { class: "mm-id__name" }, hw = {
  key: 0,
  class: "mm-id__tag"
}, _w = {
  key: 0,
  class: "mm-id__state"
}, Bw = {
  class: "mm-tabs",
  role: "tablist"
}, ww = ["aria-selected", "data-test", "onClick"], Sw = {
  key: 0,
  class: "mm-badge"
}, Dw = {
  key: 0,
  class: "ss-note danger"
}, Cw = {
  key: 1,
  class: "ss-note"
}, Tw = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, Iw = ["disabled"], Mw = {
  key: 1,
  class: "ss-note warn"
}, vl = "totalclaw:meeting-mgmt-tab:v1", Aw = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(l) {
    const s = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], n = $e.useNotificationStore(), i = ke, u = e.computed(() => i.value?.me ?? null), a = e.computed(() => Oe.value.tab), d = e.ref(""), o = e.ref(!1), m = e.ref(0), r = e.ref(null), N = e.reactive({}), f = e.ref(!1), y = e.computed(() => !!u.value?.isAdmin || (i.value?.settings.adminIds.length ?? 0) === 0), _ = e.computed(() => !!i.value && (i.value.canSwitchIdentity ?? (y.value || !!tt.value))), B = e.computed(() => s.filter((j) => j.key !== "settings" || !!u.value?.isAdmin)), k = e.computed(() => `${u.value?.person?.id || "none"}:${m.value}`);
    function p(j) {
      const D = i.value?.badges;
      return D ? j === "home" ? D.home : j === "meetings" ? D.meetings : j === "tasks" ? D.tasks : 0 : 0;
    }
    function v(j, D) {
      N[j] = typeof D == "string" ? D : "";
    }
    const H = e.computed(() => {
      if (a.value === "settings") return t.t("管理员");
      const j = N[a.value];
      return j || (u.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), L = e.ref(null), S = e.ref(!1), T = e.ref(""), A = e.ref(!1), R = e.ref(""), h = e.ref(!1), $ = e.ref({ depts: [], people: [] }), V = e.computed(() => Nl($.value, T.value)), E = e.computed(() => $.value.people.find((j) => j.id === tt.value)?.name || ""), M = (j) => (i.value?.settings.adminIds || []).includes(j);
    async function K() {
      if (_.value) {
        S.value = !0, T.value = "", A.value = !0, R.value = "";
        try {
          $.value = await Je();
        } catch (j) {
          R.value = se.errorMessage(j);
        } finally {
          A.value = !1;
        }
      }
    }
    function J() {
      if (S.value) {
        S.value = !1;
        return;
      }
      K();
    }
    async function W(j) {
      if (!h.value) {
        if (j === u.value?.person?.id) {
          S.value = !1;
          return;
        }
        h.value = !0;
        try {
          await ae("identity.set", { personId: j }), await _e(), S.value = !1;
          const D = u.value?.person?.name || "";
          n.success(t.t("当前身份已切换为 {name}", { name: D }));
        } catch (D) {
          R.value = se.errorMessage(D), n.error(se.errorMessage(D));
        } finally {
          h.value = !1;
        }
      }
    }
    const C = e.ref(null), b = e.ref(!1);
    function Y(j) {
      j.key === "Escape" && b.value && (b.value = !1);
    }
    function oe(j) {
      if (b.value && j.target instanceof Element && !C.value?.contains(j.target) && !j.target.closest(".mm-mob-modal") && (b.value = !1), !S.value) return;
      const D = L.value;
      D && j.target instanceof Node && D.contains(j.target) || (S.value = !1);
    }
    async function de() {
      d.value = "";
      try {
        await _e();
      } catch (j) {
        d.value = se.errorMessage(j);
      }
    }
    async function ie() {
      if (!o.value) {
        o.value = !0;
        try {
          await ae("demo.load"), Nt(), await _e(), m.value += 1, n.success(t.t("演示数据已载入"));
        } catch (j) {
          n.error(se.errorMessage(j));
        } finally {
          o.value = !1;
        }
      }
    }
    let ee = null;
    function F() {
      ee || (ee = setTimeout(() => {
        ee = null, _e().catch(() => {
        });
        try {
          r.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const z = e.computed(() => !!i.value && !u.value?.person && i.value.org.peopleCount > 0 && !!i.value.canSwitchIdentity);
    e.watch(() => i.value?.setupPending, (j) => {
      j && !xt.value && (xt.value = !0, f.value = !0);
    }, { immediate: !0 }), e.watch(z, (j) => {
      j && (f.value = !0);
    }, { immediate: !0 });
    function c() {
      f.value = !1, Nt(), m.value += 1, n.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => u.value, (j) => {
      j?.isAdmin && j.person?.id && Wl(j.person.id);
    }, { immediate: !0 }), e.watch(() => u.value?.person?.id, () => {
      for (const j of Object.keys(N)) delete N[j];
    }), e.watch([a, () => u.value?.isAdmin, i], () => {
      i.value && a.value === "settings" && !u.value?.isAdmin && dt("home");
    }), e.watch(a, (j) => {
      try {
        localStorage.setItem(vl, j);
      } catch {
      }
    });
    const U = Et.useRoute(), I = Et.useRouter();
    function ne() {
      const j = U?.query || {}, D = Rl(j.mmOpen);
      if (!D) return;
      Ce(D);
      const x = {};
      for (const [re, me] of Object.entries(j)) re !== "mmOpen" && re !== "mmN" && (x[re] = me);
      try {
        Promise.resolve(I?.replace?.({ path: U.path, query: x })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [U?.query?.mmOpen, U?.query?.mmN], ne, { immediate: !0 });
    let Q = null;
    return e.onMounted(() => {
      if (Oe.value.seq === 0)
        try {
          const j = localStorage.getItem(vl);
          j && s.some((D) => D.key === j) && j !== "home" && dt(j);
        } catch {
        }
      de(), Q = Re((j) => {
        j && (j.type === "changed" ? ((j.scope === "org" || j.scope === "all") && Nt(), F()) : j.type === "mobile" && i.value && (i.value = { ...i.value, mobile: { running: j.running, url: j.url } }));
      }), document.addEventListener("mousedown", oe), document.addEventListener("keydown", Y);
    }), e.onBeforeUnmount(() => {
      Q?.(), ee && clearTimeout(ee), document.removeEventListener("mousedown", oe), document.removeEventListener("keydown", Y);
    }), (j, D) => (e.openBlock(), e.createElementBlock("div", rw, [
      e.createElementVNode("section", iw, [
        e.createElementVNode("div", cw, [
          e.createVNode(Ul),
          D[13] || (D[13] = e.createElementVNode(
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
            dw,
            e.toDisplayString(j.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
            1
            /* TEXT */
          ),
          D[14] || (D[14] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(i) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(i).wecomConnected || e.unref(i).pushChannel === "webhook" }]),
            title: e.unref(i).wecomConnected ? j.$t("通讯录与消息卡片走企业微信") : e.unref(i).pushChannel === "webhook" ? j.$t("通知发到企微群（群机器人）") : j.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(i).wecomConnected ? j.$t("企微已连接") : e.unref(i).pushChannel === "webhook" ? j.$t("群机器人已连接") : j.$t("未连接企微")), 11, mw)) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 手机端：原来在首页底部的横条，收进这个按钮（点开是同一张卡：服务开关、地址、本人专属二维码） "),
          e.unref(i) ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              ref_key: "mobRoot",
              ref: C,
              class: "mm-mobbtn"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", { on: b.value }]),
                "aria-expanded": b.value,
                title: e.unref(i).mobile?.running ? j.$t("手机页服务运行中，点开扫码") : j.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: D[0] || (D[0] = (x) => b.value = !b.value)
              }, [
                D[9] || (D[9] = e.createElementVNode(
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
                    class: e.normalizeClass(["mm-mobbtn__dot", { on: e.unref(i).mobile?.running }]),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 10, uw),
              b.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": j.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(Ol)
              ], 8, pw)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(i) && (u.value?.isAdmin || z.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: D[1] || (D[1] = (x) => f.value = !0)
          }, [
            D[10] || (D[10] = e.createElementVNode(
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
                class: e.normalizeClass(["mm-id__pill", { switchable: _.value }]),
                disabled: !e.unref(i),
                title: _.value ? j.$t("切换当前身份") : j.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: J
              }, [
                u.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(H.value) + " · " + e.toDisplayString(u.value.person.name),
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
                _.value ? (e.openBlock(), e.createElementBlock("i", kw)) : e.createCommentVNode("v-if", !0)
              ], 10, vw),
              S.value ? (e.openBlock(), e.createElementBlock("div", gw, [
                e.createElementVNode(
                  "p",
                  yw,
                  e.toDisplayString(j.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(tt) && e.unref(tt) !== u.value?.person?.id && E.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: D[2] || (D[2] = (x) => W(e.unref(tt)))
                }, [
                  D[11] || (D[11] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(j.$t("回到 {name}（管理员）", { name: E.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": D[3] || (D[3] = (x) => T.value = x),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: j.$t("搜索姓名")
                }, null, 8, fw), [
                  [e.vModelText, T.value]
                ]),
                A.value ? (e.openBlock(), e.createElementBlock("p", $w, [
                  D[12] || (D[12] = e.createElementVNode(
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
                ])) : R.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Nw,
                  e.toDisplayString(R.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", Vw, [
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
                          e.renderList(x.people, (re) => (e.openBlock(), e.createElementBlock("button", {
                            key: re.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: re.id === u.value?.person?.id }]),
                            disabled: h.value,
                            "data-test": `mm-identity-${re.id}`,
                            onClick: (me) => W(re.id)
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
                              bw,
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
                            M(re.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              hw,
                              e.toDisplayString(j.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, Ew))),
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
                    _w,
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
        e.createElementVNode("nav", Bw, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(B.value, (x) => (e.openBlock(), e.createElementBlock("button", {
              key: x.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: a.value === x.key }]),
              "aria-selected": a.value === x.key,
              "data-test": `mm-tab-${x.key}`,
              onClick: (re) => e.unref(dt)(x.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(x.title),
                1
                /* TEXT */
              ),
              p(x.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                Sw,
                e.toDisplayString(p(x.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, ww))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      d.value && !e.unref(i) ? (e.openBlock(), e.createElementBlock("p", Dw, [
        D[15] || (D[15] = e.createElementVNode(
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
            onClick: de
          },
          e.toDisplayString(j.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(i) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(i).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", Tw, [
            D[17] || (D[17] = e.createElementVNode(
              "i",
              { class: "ri-team-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(y.value ? j.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : j.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            y.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn sm primary",
              disabled: o.value,
              "data-test": "mm-demo-load",
              onClick: ie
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
                e.toDisplayString(j.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, Iw)) : e.createCommentVNode("v-if", !0)
          ])) : u.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Mw, [
            D[18] || (D[18] = e.createElementVNode(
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
            _.value ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                onClick: K
              },
              e.toDisplayString(j.$t("选择身份")),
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
                a.value === "home" ? (e.openBlock(), e.createBlock(
                  Co,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: D[4] || (D[4] = (x) => v("home", x))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "meetings" ? (e.openBlock(), e.createBlock(
                  hp,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: D[5] || (D[5] = (x) => v("meetings", x))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "tasks" ? (e.openBlock(), e.createBlock(
                  gg,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: D[6] || (D[6] = (x) => v("tasks", x))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "projects" ? (e.openBlock(), e.createBlock(
                  b1,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: D[7] || (D[7] = (x) => v("projects", x))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.createCommentVNode("v-if", !0),
            a.value === "settings" ? (e.openBlock(), e.createBlock(
              Oh,
              {
                key: 1,
                ref_key: "tabRef",
                ref: r
              },
              null,
              512
              /* NEED_PATCH */
            )) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock("p", Cw, [
        D[16] || (D[16] = e.createElementVNode(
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
      f.value ? (e.openBlock(), e.createBlock(sw, {
        key: 3,
        onClose: D[8] || (D[8] = (x) => f.value = !1),
        onDone: c
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), jw = /* @__PURE__ */ pe(Aw, [["__scopeId", "data-v-af0caf2f"]]), Wt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Wt) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Wt.default;
const zw = /* @__PURE__ */ Pl({
  __proto__: null
}, [Wt]);
export {
  jw as default
};
