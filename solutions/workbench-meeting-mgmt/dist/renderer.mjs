function Ol(l, s) {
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
const Pl = kl.default, Ot = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Ot) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Ot.default;
const Pt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/humanize.ts"];
if (!Pt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/humanize.ts");
Pt.default;
const se = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!se) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
se.default;
function be(l, s) {
  return l == null || l === "" ? s || "" : Pt.humanizeErrorMessage(l, s || t.t("操作失败，请稍后重试"));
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
  return n.invoke(l, Ot.toPlain(s ?? {}));
}
function Re(l) {
  const s = window.electronAPI?.workbenches?.meetingMgmt;
  return s?.onEvent ? s.onEvent(l) : () => {
  };
}
const Pe = {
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
const bt = e.ref(""), Ue = e.ref({ tab: "home", seq: 0 });
function dt(l) {
  Ue.value = { tab: l, seq: Ue.value.seq + 1 };
}
const Yt = e.ref("");
function Ce(l) {
  const s = l.kind === "task" ? "tasks" : l.kind === "meeting" || l.kind === "meeting_plan" ? "meetings" : "projects";
  Ue.value = { tab: s, link: l, seq: Ue.value.seq + 1 };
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
function Oe(l) {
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
}, zn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], jn = { class: "mm-item__main" }, Ln = ["title"], Fn = ["title"], Un = { class: "mm-item__foot" }, On = ["title"], Pn = { class: "mm-bar" }, Rn = {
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
    const s = l, n = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, i = (c) => c.replace(/["\\]/g, "\\$&"), u = (c, R) => R ? Math.max(0, Math.min(100, Math.round(c / R * 100))) : 0, a = (c) => Math.max(0, Math.min(100, Math.round(Number(c) || 0))), d = (c, R, M) => R ? { pct: u(c, R), text: `${c}/${R}`, title: t.t("任务完成 {a}/{b}", { a: c, b: R }), bad: M > 0 } : void 0, o = e.computed(() => s.tree.map((c) => ({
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
    const N = e.ref(""), f = e.ref(""), y = /* @__PURE__ */ new Map(), h = e.computed(() => s.tree.find((c) => c.id === N.value)), B = e.computed(() => {
      const c = h.value;
      if (!c) return [];
      const R = c.meetings.map((M) => ({
        key: `m:${M.id}`,
        id: M.id,
        kind: "meeting",
        title: M.title,
        note: `${Vt(M.time)} · ${M.note}`,
        icon: "ri-vidicon-line",
        tone: m(M),
        tags: r(M),
        progress: d(M.done, M.total, M.overdue),
        late: M.overdue > 0
      }));
      if (c.otherTasks.length) {
        const M = c.otherTasks.filter((ne) => ne.overdue).length;
        R.push({
          key: `o:${c.id}`,
          id: c.id,
          kind: "other",
          title: t.t("其他任务"),
          note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: c.otherTasks.length }),
          icon: "ri-stack-line",
          tone: M ? "bad" : "muted",
          tags: [],
          progress: d(c.otherTasks.filter((ne) => ne.status === "done").length, c.otherTasks.length, M),
          late: M > 0
        });
      }
      return R;
    }), p = e.computed(() => f.value.startsWith("m:") ? h.value?.meetings.find((c) => `m:${c.id}` === f.value) : void 0), v = e.computed(() => !!h.value && f.value === `o:${h.value.id}`), g = e.computed(() => p.value?.tasks ?? (v.value ? h.value.otherTasks : [])), F = e.computed(() => {
      const c = p.value;
      return c ? c.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : c.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务") : "";
    }), z = e.computed(() => p.value?.title ?? (v.value ? t.t("其他任务") : h.value?.name ?? ""));
    function w() {
      const c = B.value.map((M) => M.key);
      if (c.includes(f.value)) return;
      const R = y.get(N.value);
      f.value = R && c.includes(R) ? R : c[0] ?? "";
    }
    e.watch(() => s.tree, (c) => {
      c.some((R) => R.id === N.value) || (N.value = c[0]?.id ?? ""), w();
    }, { immediate: !0 });
    const D = e.ref(null), I = e.ref(null), q = e.ref(null);
    function _(c) {
      c !== N.value && (N.value = c, f.value = "", w(), e.nextTick(() => {
        I.value?.scrollTo?.({ top: 0 }), q.value?.scrollTo?.({ top: 0 });
      }));
    }
    function $(c) {
      c !== f.value && (f.value = c, y.set(N.value, c), e.nextTick(() => q.value?.scrollTo?.({ top: 0 })));
    }
    const V = e.ref(/* @__PURE__ */ new Set());
    function E(c) {
      const R = new Set(V.value);
      R.has(c) ? R.delete(c) : R.add(c), V.value = R;
    }
    function A(c) {
      return c.status === "done" ? "ok" : c.overdue ? "bad" : c.objectionStage || c.status === "to_accept" ? "warn" : c.status === "in_progress" ? "brand" : "muted";
    }
    function K(c) {
      return c.status === "done" ? "ri-checkbox-circle-fill" : c.overdue ? "ri-error-warning-fill" : c.objectionStage ? "ri-question-answer-line" : "ri-checkbox-blank-circle-line";
    }
    function J(c) {
      const R = [];
      return c.objectionStage ? R.push({ text: t.t("异议中"), tone: "warn" }) : R.push({ text: st[c.status] || c.status, tone: c.status === "done" ? "ok" : c.status === "to_accept" ? "warn" : c.status === "in_progress" ? "brand" : "" }), c.overdue && R.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, c.overdueDays) }), tone: "bad" }), c.mine ? R.push({ text: t.t("我的"), tone: "brand" }) : c.byMe && R.push({ text: t.t("我派发"), tone: "" }), R;
    }
    const W = [
      { label: t.t("录音处理"), statuses: ["pending_upload", "processing", "failed"] },
      { label: t.t("发言确认"), statuses: ["pending_assign", "pending_confirm"] },
      { label: t.t("纪要定稿"), statuses: ["pending_review", "finalized", "ended"] },
      { label: t.t("执行方案"), statuses: ["pending_owner", "plan_confirm"] },
      { label: t.t("任务派发"), statuses: ["dispatched"] }
    ], T = [
      { label: t.t("待接收"), status: "to_accept" },
      { label: t.t("未开始"), status: "not_started" },
      { label: t.t("进行中"), status: "in_progress" },
      { label: t.t("已完成"), status: "done" }
    ];
    function b(c) {
      const R = c.status, M = W.findIndex((ne) => ne.statuses.includes(R));
      return W.map((ne, Q) => ({
        label: ne.label,
        state: R === "dispatched" ? "done" : R === "ended" ? Q <= M ? "done" : "skip" : Q < M ? "done" : Q === M ? R === "failed" ? "bad" : "cur" : "todo"
      }));
    }
    function Y(c) {
      const R = T.findIndex((M) => M.status === c.status);
      return T.map((M, ne) => ({
        label: M.label,
        state: c.status === "done" || ne < R ? "done" : ne === R ? c.overdue || c.objectionStage ? "bad" : "cur" : "todo"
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
      const R = c.due ? Zl(c.due).md : "—";
      return [
        { label: t.t("接收人"), value: c.mine ? t.t("{p0}（我）", { p0: c.assigneeName }) : c.assigneeName },
        ...c.deptName ? [{ label: t.t("部门"), value: c.deptName }] : [],
        { label: t.t("任务负责人"), value: c.byMe ? t.t("{p0}（我）", { p0: c.ownerNames }) : c.ownerNames },
        { label: t.t("截止"), value: c.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: R, n: Math.max(1, c.overdueDays) }) : R, tone: c.overdue ? "bad" : void 0 },
        c.status === "done" ? { label: t.t("完成时间"), value: c.doneAt ? Vt(c.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${a(c.percent)}%`, pct: a(c.percent), tone: c.overdue ? "bad" : void 0 },
        ...c.status !== "done" && c.status !== "to_accept" ? [{ label: t.t("最近更新"), value: fl(c.lastProgressAt) }] : []
      ];
    }
    function ee(c, R) {
      e.nextTick(() => {
        const M = c?.querySelector(`[data-key="${i(R)}"]`);
        M?.focus(), M?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function U(c, R) {
      const M = R === 0 ? o.value : B.value, ne = R === 0 ? `p:${N.value}` : f.value, Q = M.findIndex((x) => x.key === ne), L = (x) => {
        x && (R === 0 ? _(x.id) : $(x.key), ee(R === 0 ? D.value : I.value, x.key));
      };
      let C = !0;
      if (c.key === "ArrowDown") L(M[Math.min(M.length - 1, Q + 1)]);
      else if (c.key === "ArrowUp") L(M[Math.max(0, Q - 1)]);
      else if (c.key === "Home") L(M[0]);
      else if (c.key === "End") L(M[M.length - 1]);
      else if (c.key === "ArrowRight")
        R === 0 && f.value ? ee(I.value, f.value) : R === 1 && e.nextTick(() => q.value?.querySelector("button")?.focus());
      else if (c.key === "ArrowLeft")
        R === 1 && ee(D.value, `p:${N.value}`);
      else if (c.key === "Enter") {
        const x = M[Q];
        x?.kind === "project" ? Ce({ kind: "project", id: x.id }) : x?.kind === "meeting" && Ce({ kind: "meeting", id: x.id });
      } else C = !1;
      C && c.preventDefault();
    }
    function j(c) {
      c.key !== "ArrowLeft" || !f.value || (c.preventDefault(), ee(I.value, f.value));
    }
    return (c, R) => (e.openBlock(), e.createElementBlock(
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
                R[5] || (R[5] = e.createElementVNode(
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
                ref: D,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": c.$t("项目"),
                onKeydown: R[0] || (R[0] = (M) => U(M, 0))
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(o.value, (M) => (e.openBlock(), e.createElementBlock("div", {
                    key: M.key,
                    class: e.normalizeClass(["mm-item", { on: M.id === N.value, late: M.late }]),
                    role: "option",
                    "aria-selected": M.id === N.value,
                    tabindex: M.id === N.value ? 0 : -1,
                    "data-key": M.key,
                    "data-test": `mm-pcol-p-${M.id}`,
                    title: c.$t("双击打开项目"),
                    onClick: (ne) => _(M.id),
                    onDblclick: (ne) => e.unref(Ce)({ kind: "project", id: M.id })
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-item__ico", M.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(M.icon)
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
                        title: M.title
                      }, e.toDisplayString(M.title), 9, bn),
                      e.createElementVNode("small", {
                        title: M.note
                      }, e.toDisplayString(M.note), 9, hn),
                      e.createElementVNode("span", _n, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(M.tags, (ne) => (e.openBlock(), e.createElementBlock(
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
                        M.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: M.progress.title
                        }, [
                          e.createElementVNode("span", wn, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: M.progress.bad }),
                                style: e.normalizeStyle({ width: `${M.progress.pct}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(M.progress.text),
                            1
                            /* TEXT */
                          )
                        ], 8, Bn)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    R[6] || (R[6] = e.createElementVNode(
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
                R[8] || (R[8] = e.createElementVNode(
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
                  e.toDisplayString(h.value?.meetings.length ?? 0),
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
                h.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "ss-link mm-pcol__link",
                  "data-test": "mm-pcol-open-project",
                  onClick: R[1] || (R[1] = (M) => e.unref(Ce)({ kind: "project", id: h.value.id }))
                }, [
                  e.createTextVNode(
                    e.toDisplayString(c.$t("打开项目")),
                    1
                    /* TEXT */
                  ),
                  R[7] || (R[7] = e.createElementVNode(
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
              h.value ? (e.openBlock(), e.createElementBlock("p", Tn, [
                R[10] || (R[10] = e.createElementVNode(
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
                  title: h.value.name
                }, e.toDisplayString(h.value.name), 9, In),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(c.$t("负责人 {p0}", { p0: h.value.isOwner ? c.$t("{p0}（我）", { p0: h.value.ownerName }) : h.value.ownerName })),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", {
                ref_key: "col2",
                ref: I,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": c.$t("会议"),
                onKeydown: R[2] || (R[2] = (M) => U(M, 1))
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
                  e.renderList(B.value, (M) => (e.openBlock(), e.createElementBlock("div", {
                    key: M.key,
                    class: e.normalizeClass(["mm-item", [M.kind, { on: M.key === f.value, late: M.late }]]),
                    role: "option",
                    "aria-selected": M.key === f.value,
                    tabindex: M.key === f.value ? 0 : -1,
                    "data-key": M.key,
                    "data-test": M.kind === "other" ? `mm-pcol-o-${N.value}` : `mm-pcol-m-${M.id}`,
                    title: M.kind === "meeting" ? c.$t("双击打开会议") : void 0,
                    onClick: (ne) => $(M.key),
                    onDblclick: (ne) => M.kind === "meeting" && e.unref(Ce)({ kind: "meeting", id: M.id })
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-item__ico", M.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(M.icon)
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
                        title: M.title
                      }, e.toDisplayString(M.title), 9, Ln),
                      e.createElementVNode("small", {
                        title: M.note
                      }, e.toDisplayString(M.note), 9, Fn),
                      e.createElementVNode("span", Un, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(M.tags, (ne) => (e.openBlock(), e.createElementBlock(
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
                        M.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: M.progress.title
                        }, [
                          e.createElementVNode("span", Pn, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: M.progress.bad }),
                                style: e.normalizeStyle({ width: `${M.progress.pct}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(M.progress.text),
                            1
                            /* TEXT */
                          )
                        ], 8, On)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    R[11] || (R[11] = e.createElementVNode(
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
                R[12] || (R[12] = e.createElementVNode(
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
                  title: z.value
                }, e.toDisplayString(z.value), 9, Hn)
              ]),
              e.createElementVNode(
                "div",
                {
                  ref_key: "col3",
                  ref: q,
                  class: "mm-pcol__body prog",
                  onKeydown: j
                },
                [
                  p.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("div", Kn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(r(p.value), (M) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: M.text,
                              class: e.normalizeClass(["mm-tag", M.tone])
                            },
                            e.toDisplayString(M.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        R[14] || (R[14] = e.createElementVNode(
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
                          onClick: R[3] || (R[3] = (M) => e.unref(Ce)({ kind: "meeting", id: p.value.id }))
                        }, [
                          e.createTextVNode(
                            e.toDisplayString(c.$t("打开会议")),
                            1
                            /* TEXT */
                          ),
                          R[13] || (R[13] = e.createElementVNode(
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
                          e.renderList(b(p.value), (M, ne) => (e.openBlock(), e.createElementBlock("li", {
                            key: M.label,
                            class: e.normalizeClass(M.state),
                            "aria-current": M.state === "cur" ? "step" : void 0
                          }, [
                            e.createElementVNode("span", xn, [
                              M.state === "done" ? (e.openBlock(), e.createElementBlock("i", Yn)) : (e.openBlock(), e.createElementBlock(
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
                              e.toDisplayString(M.label),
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
                          class: e.normalizeClass(["mm-prog__note", m(p.value)]),
                          "data-test": "mm-prog-note"
                        },
                        [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(n[m(p.value)] || "ri-information-line"),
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
                      e.createElementVNode("dl", Qn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(oe(p.value), (M) => (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            {
                              key: M.label
                            },
                            [
                              e.createElementVNode(
                                "dt",
                                null,
                                e.toDisplayString(M.label),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "dd",
                                {
                                  class: e.normalizeClass(M.tone)
                                },
                                [
                                  M.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Xn, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: M.tone === "bad" }),
                                        style: e.normalizeStyle({ width: `${M.pct}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ])) : e.createCommentVNode("v-if", !0),
                                  e.createTextVNode(
                                    e.toDisplayString(M.value),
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
                  )) : v.value && h.value ? (e.openBlock(), e.createElementBlock("p", Zn, [
                    R[15] || (R[15] = e.createElementVNode(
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
                  ])) : h.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode(
                        "p",
                        {
                          class: e.normalizeClass(["mm-prog__note", h.value.overdue ? "bad" : ""]),
                          "data-test": "mm-prog-note"
                        },
                        [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(h.value.overdue ? n.bad : "ri-information-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(h.value.note),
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
                          e.renderList(de(h.value), (M) => (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            {
                              key: M.label
                            },
                            [
                              e.createElementVNode(
                                "dt",
                                null,
                                e.toDisplayString(M.label),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "dd",
                                {
                                  class: e.normalizeClass(M.tone)
                                },
                                [
                                  M.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", ta, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: M.tone === "bad" }),
                                        style: e.normalizeStyle({ width: `${M.pct}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ])) : e.createCommentVNode("v-if", !0),
                                  e.createTextVNode(
                                    e.toDisplayString(M.value),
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
                  p.value || v.value ? (e.openBlock(), e.createElementBlock("section", la, [
                    e.createElementVNode("h5", null, [
                      e.createTextVNode(
                        e.toDisplayString(p.value ? c.$t("派发的任务") : c.$t("任务")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(g.value.length),
                        1
                        /* TEXT */
                      )
                    ]),
                    g.value.length ? (e.openBlock(), e.createElementBlock("ul", aa, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(g.value, (M) => (e.openBlock(), e.createElementBlock("li", {
                          key: M.id,
                          class: e.normalizeClass(["mm-ptask", [A(M), { open: V.value.has(M.id) }]]),
                          "data-test": `mm-prog-t-${M.id}`
                        }, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-ptask__row",
                            "aria-expanded": V.value.has(M.id),
                            "data-test": `mm-prog-ttoggle-${M.id}`,
                            onClick: (ne) => E(M.id)
                          }, [
                            e.createElementVNode("span", ra, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(K(M))
                                },
                                null,
                                2
                                /* CLASS */
                              )
                            ]),
                            e.createElementVNode("span", ia, [
                              e.createElementVNode("strong", {
                                title: M.title
                              }, e.toDisplayString(M.title), 9, ca),
                              e.createElementVNode("small", {
                                title: M.note
                              }, e.toDisplayString(M.note), 9, da),
                              e.createElementVNode("span", ma, [
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(J(M), (ne) => (e.openBlock(), e.createElementBlock(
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
                                M.status !== "done" ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 0,
                                  class: "mm-item__prog",
                                  title: c.$t("进度 {n}%", { n: a(M.percent) })
                                }, [
                                  e.createElementVNode("span", pa, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: M.overdue }),
                                        style: e.normalizeStyle({ width: `${a(M.percent)}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ]),
                                  e.createElementVNode(
                                    "small",
                                    null,
                                    e.toDisplayString(a(M.percent)) + "%",
                                    1
                                    /* TEXT */
                                  )
                                ], 8, ua)) : e.createCommentVNode("v-if", !0)
                              ])
                            ]),
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(["mm-ptask__caret", V.value.has(M.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"]),
                                "aria-hidden": "true"
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, sa),
                          V.value.has(M.id) ? (e.openBlock(), e.createElementBlock("div", {
                            key: 0,
                            class: "mm-ptask__det",
                            "data-test": `mm-prog-tdet-${M.id}`
                          }, [
                            e.createElementVNode("ol", {
                              class: "mm-steps sm",
                              "aria-label": c.$t("进度阶段"),
                              "data-test": `mm-prog-tsteps-${M.id}`
                            }, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(Y(M), (ne, Q) => (e.openBlock(), e.createElementBlock("li", {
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
                                e.renderList(ie(M), (ne) => (e.openBlock(), e.createElementBlock(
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
                                "data-test": `mm-prog-topen-${M.id}`,
                                onClick: (ne) => e.unref(Ce)({ kind: "task", id: M.id })
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(c.$t("打开任务")),
                                  1
                                  /* TEXT */
                                ),
                                R[16] || (R[16] = e.createElementVNode(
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
                      e.toDisplayString(F.value),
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
          R[4] || (R[4] = e.createElementVNode(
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
}, Ua = {
  key: 1,
  class: "ss-note"
}, Oa = {
  class: "mm-card",
  "data-test": "mm-home-todos"
}, Pa = { class: "mm-card__head" }, Ra = {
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
    const i = n, u = e.ref(null), a = e.ref(""), d = e.reactive({}), o = e.ref({ projectId: "", meetingId: "" }), m = e.ref({ projectId: "", meetingId: "" }), r = e.computed(() => u.value?.todos ?? []), N = e.computed(() => u.value?.followups ?? []), f = e.computed(() => u.value?.projectTree ?? []), y = e.computed(() => el(r.value, o.value)), h = e.computed(() => el(N.value, m.value)), B = e.computed(() => nn(y.value)), p = e.computed(() => on(h.value));
    function v(K, J) {
      return d[K] ? J : J.slice(0, ct);
    }
    function g(K) {
      d[K] = !d[K];
    }
    async function F() {
      try {
        u.value = await ae("home.get"), a.value = "";
      } catch (K) {
        a.value = se.errorMessage(K);
      }
    }
    const z = e.ref(Date.now());
    let w = null;
    const D = e.reactive({}), I = e.ref(""), q = e.ref("");
    let _ = null;
    const $ = (K) => K.targets.map((J) => J.name).join(t.t("、"));
    function V(K) {
      return !!K.nextNudgeAt && K.nextNudgeAt > z.value;
    }
    function E(K) {
      return V(K) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((K.nextNudgeAt - z.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: $(K) });
    }
    async function A(K) {
      if (!(V(K) || D[K.id])) {
        D[K.id] = !0, I.value = "";
        try {
          await ae("followup.nudge", { id: K.id }), q.value = t.t("已催办 {p0}：{p1}", { p0: $(K), p1: K.title }), _ && clearTimeout(_), _ = setTimeout(() => {
            q.value = "";
          }, 5e3), z.value = Date.now(), await F();
        } catch (J) {
          q.value = "", I.value = se.errorMessage(J);
        } finally {
          D[K.id] = !1;
        }
      }
    }
    return e.watch(() => sn(u.value), (K) => {
      K && i("role", K);
    }, { immediate: !0 }), e.onMounted(() => {
      F(), w = setInterval(() => {
        z.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      w && clearInterval(w), _ && clearTimeout(_);
    }), s({ refresh: F }), (K, J) => (e.openBlock(), e.createElementBlock("div", La, [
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
            onClick: F
          },
          e.toDisplayString(K.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !u.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Ua, [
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
          e.createElementVNode("section", Oa, [
            e.createElementVNode("header", Pa, [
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
                    e.renderList(v(`t:${W.key}`, W.items), (T) => (e.openBlock(), e.createElementBlock("article", {
                      key: T.id,
                      class: e.normalizeClass(["mm-todo", { urgent: T.urgency === "urgent" }]),
                      "data-test": `mm-todo-${T.id}`,
                      onClick: (b) => e.unref(Ce)(T.link)
                    }, [
                      e.createElementVNode("div", Ja, [
                        e.createElementVNode("span", Qa, [
                          e.createElementVNode("span", {
                            class: "mm-todo__type",
                            "data-test": `mm-todo-module-${T.id}`
                          }, e.toDisplayString(e.unref(ll)[T.group] || e.unref(ll).task), 9, Xa),
                          e.createElementVNode("strong", {
                            title: T.title
                          }, e.toDisplayString(T.title), 9, Za)
                        ]),
                        T.subtitle ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          title: T.subtitle
                        }, e.toDisplayString(T.subtitle), 9, eo)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", to, [
                        T.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", T.urgency])
                          },
                          e.toDisplayString(T.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", T.urgency === "urgent" ? "primary" : "soft"]),
                          onClick: e.withModifiers((b) => e.unref(Ce)(T.link), ["stop"])
                        }, e.toDisplayString(e.unref(Hl)[T.type]), 11, lo)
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
                    onClick: (T) => g(`t:${W.key}`)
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
                e.toDisplayString(h.value.length),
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
            I.value ? (e.openBlock(), e.createElementBlock("p", io, [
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
                e.toDisplayString(I.value),
                1
                /* TEXT */
              )
            ])) : q.value ? (e.openBlock(), e.createElementBlock("p", co, [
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
                e.toDisplayString(q.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            p.value.length ? (e.openBlock(), e.createElementBlock("div", uo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(p.value, (W) => (e.openBlock(), e.createElementBlock("section", {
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
                    e.renderList(v(`f:${W.key}`, W.items), (T) => (e.openBlock(), e.createElementBlock("article", {
                      key: T.id,
                      class: e.normalizeClass(["mm-todo", { urgent: T.urgency === "urgent" }]),
                      "data-test": `mm-follow-${T.id}`,
                      onClick: (b) => e.unref(Ce)(T.link)
                    }, [
                      e.createElementVNode("div", yo, [
                        e.createElementVNode("strong", {
                          title: T.title
                        }, e.toDisplayString(T.title), 9, fo),
                        e.createElementVNode("small", {
                          title: T.subtitle
                        }, e.toDisplayString(T.subtitle), 9, $o),
                        T.nudge ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          class: "mm-nudged",
                          "data-test": `mm-follow-nudged-${T.id}`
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
                            e.toDisplayString(K.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: T.nudge.count, p0: e.unref(fl)(T.nudge.at), p1: T.nudge.byName })),
                            1
                            /* TEXT */
                          )
                        ], 8, No)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Vo, [
                        T.hint ? (e.openBlock(), e.createElementBlock(
                          "span",
                          {
                            key: 0,
                            class: e.normalizeClass(["mm-todo__hint", T.urgency])
                          },
                          e.toDisplayString(T.hint),
                          3
                          /* TEXT, CLASS */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode("button", {
                          type: "button",
                          class: e.normalizeClass(["mm-btn sm", V(T) ? "" : T.urgency === "urgent" ? "primary" : "soft"]),
                          disabled: V(T) || !!D[T.id],
                          title: E(T),
                          "data-test": `mm-follow-nudge-${T.id}`,
                          onClick: e.withModifiers((b) => A(T), ["stop"])
                        }, e.toDisplayString(V(T) ? K.$t("已催办") : K.$t("催办")), 11, Eo)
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
                    onClick: (T) => g(`f:${W.key}`)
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
    const f = ol(N), y = N.getBoundingClientRect(), h = f ? y.top - f.getBoundingClientRect().top + f.scrollTop : y.top + window.scrollY, B = f ? f.clientHeight : window.innerHeight, p = f && parseFloat(getComputedStyle(f).paddingBottom) || 0, v = window.devicePixelRatio || 1, g = y.top * v, F = (Math.ceil(g - 1e-3) - g) / v;
    a.value = F > 0.01 ? Math.round(F * 1e3) / 1e3 : 0, u.value = Math.max(n, Math.floor(B - h - a.value - p - i));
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
}, Uo = { class: "mm-up__line" }, Oo = ["disabled"], Po = { class: "ss-muted" }, Ro = {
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
      const I = o.value.process;
      return n.live ? { stage: n.live.stage, progress: n.live.progress, text: n.live.text } : { stage: I?.stage || "extract", progress: I?.progress || 0, text: I?.log?.length ? I.log[I.log.length - 1].text : "" };
    }), N = e.computed(() => Math.max(0, Math.min(100, Math.round(r.value.progress || 0)))), f = e.computed(() => {
      const I = o.value.files || [];
      if (I.length && I.every((_) => _.kind === "transcript")) return ["parse", "organize"];
      const q = I.some((_) => _.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return q.includes(r.value.stage) ? q : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), y = e.computed(() => Math.max(0, f.value.indexOf(r.value.stage))), h = e.computed(() => o.value.process?.startedAt || 0), B = e.computed(() => Math.max(vn(o.value.process, n.live?.at) || 0, n.waitFrom || 0)), p = e.computed(() => !!B.value && n.now - B.value > kn), v = e.computed(() => Math.floor((n.now - B.value) / 6e4)), g = e.computed(() => !!o.value.process?.queued), F = e.computed(() => !!n.detail.my.isHost && !!n.detail.can?.cancel);
    async function z() {
      if (!a.value && await He(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        a.value = !0, d.value = "";
        try {
          await ae("meeting.process.cancel", { id: o.value.id }), u.success(t.t("已取消处理")), i("changed");
        } catch (I) {
          d.value = se.errorMessage(I);
        } finally {
          a.value = !1;
        }
      }
    }
    async function w() {
      if (!a.value) {
        a.value = !0, d.value = "";
        try {
          await ae("meeting.pickFiles", { id: o.value.id }) && u.success(t.t("文件已上传，开始处理")), i("changed");
        } catch (I) {
          d.value = se.errorMessage(I);
        } finally {
          a.value = !1;
        }
      }
    }
    async function D() {
      if (!a.value) {
        a.value = !0, d.value = "";
        try {
          await ae("meeting.retry", { id: o.value.id }), i("changed");
        } catch (I) {
          d.value = se.errorMessage(I);
        } finally {
          a.value = !1;
        }
      }
    }
    return (I, q) => (e.openBlock(), e.createElementBlock("section", Io, [
      e.createCommentVNode(" 待上传 "),
      o.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", Mo, [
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
              disabled: a.value,
              "data-test": "mm-pick-files",
              onClick: w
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
                e.toDisplayString(a.value ? I.$t("正在拷入文件…") : I.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, Ao),
            e.createElementVNode("ul", zo, [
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
              jo,
              e.toDisplayString(I.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", Lo, [
            q[4] || (q[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(I.$t("等待主持人 {name} 上传会议文件", { name: m.value })),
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
          g.value ? (e.openBlock(), e.createElementBlock("div", Fo, [
            e.createElementVNode("p", Uo, [
              e.createElementVNode("b", null, [
                q[5] || (q[5] = e.createElementVNode(
                  "i",
                  { class: "ri-time-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(I.$t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, l.detail.queue?.ahead || 0) })),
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
              F.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: a.value,
                "data-test": "mm-process-cancel",
                onClick: z
              }, [
                q[6] || (q[6] = e.createElementVNode(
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
              ], 8, Oo)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              Po,
              e.toDisplayString(I.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", Ro, [
            e.createElementVNode("ol", qo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(f.value, (_, $) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: _,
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
                      e.toDisplayString(e.unref(ot)[_]),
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
              q[9] || (q[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              h.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Go,
                e.toDisplayString(I.$t("已用时 {t}", { t: e.unref(Ql)(l.now - h.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              F.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: a.value,
                "data-test": "mm-process-cancel",
                onClick: z
              }, [
                q[8] || (q[8] = e.createElementVNode(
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
              ], 8, xo)) : e.createCommentVNode("v-if", !0)
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", Yo, [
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
                e.toDisplayString(I.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: v.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: q[0] || (q[0] = (_) => i("wait"))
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
                  onClick: q[1] || (q[1] = (_) => i("log"))
                },
                e.toDisplayString(I.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              Jo,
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
          e.createElementVNode("p", Qo, [
            q[11] || (q[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            o.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              Xo,
              e.toDisplayString(I.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              Zo,
              e.toDisplayString(I.$t("处理失败（{stage}）：{error}", { stage: e.unref(ot)[o.value.process?.stage || "extract"], error: e.unref(be)(o.value.process?.error, I.$t("未知原因")) })),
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
              onClick: D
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
                e.toDisplayString(I.$t("重试")),
                1
                /* TEXT */
              )
            ], 8, ts)) : e.createCommentVNode("v-if", !0),
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: a.value,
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
                e.toDisplayString(I.$t("换文件重新上传")),
                1
                /* TEXT */
              )
            ], 8, ls)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: q[2] || (q[2] = (_) => i("log"))
            }, [
              q[13] || (q[13] = e.createElementVNode(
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
            l.detail.my.isHost ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "span",
              ns,
              e.toDisplayString(I.$t("等待主持人 {name} 重试", { name: m.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      d.value ? (e.openBlock(), e.createElementBlock("p", as, [
        q[14] || (q[14] = e.createElementVNode(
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
    const n = l, i = s, u = e.ref(null), a = e.ref(null), d = e.ref(null), o = e.ref(!1), m = e.ref(""), r = e.ref(0), N = e.ref(null), f = e.ref(!1), y = e.ref({}), h = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, B = `${h}-list`, p = e.computed(() => n.placeholder || t.t("搜索姓名、拼音或部门")), v = e.computed(() => n.people ?? N.value ?? { depts: [], people: [] }), g = (C) => v.value.depts.find((x) => x.id === C)?.name || "";
    let F = null;
    const z = e.ref(!1);
    function w() {
      F || z.value || Promise.resolve().then(() => Pw).then((C) => {
        F = C.pinyin, z.value = !0;
      }).catch(() => {
      });
    }
    const D = /* @__PURE__ */ new Map();
    function I(C) {
      if (z.value, !F || !/[㐀-鿿]/.test(C)) return "";
      const x = D.get(C);
      if (x !== void 0) return x;
      let re = "";
      try {
        const me = F(C, { toneType: "none", type: "array" }).map((ye) => String(ye).toLowerCase());
        re = `${me.join("")} ${me.map((ye) => ye[0] || "").join("")}`;
      } catch {
        re = "";
      }
      return D.set(C, re), re;
    }
    function q(C, x, re, me, ye = "") {
      const he = g(re) || ye, Ve = fe(x), Se = n.hint?.(C) || "";
      return z.value, {
        value: C,
        label: x,
        sub: [he, me].filter(Boolean).join(" · "),
        hint: Se,
        initial: Ve.text,
        color: Ve.color,
        deptId: re,
        search: `${x} ${he} ${me || ""} ${I(x)}`.toLowerCase()
      };
    }
    const _ = e.computed(() => {
      const C = n.only ? new Set(n.only) : null, x = new Set(n.exclude ?? []);
      return v.value.people.filter((re) => !re.left && (!C || C.has(re.id)) && !x.has(re.id)).map((re) => q(re.id, re.name, re.deptId, re.title));
    }), $ = e.computed(() => (n.extras ?? []).map((C) => {
      const x = fe(C.label);
      return { value: C.value, label: C.label, sub: C.sub || "", hint: "", initial: x.text, color: x.color, deptId: "", search: `${C.label} ${C.sub || ""} ${I(C.label)}`.toLowerCase() };
    })), V = e.computed(() => {
      const C = new Set(n.exclude ?? []);
      return (n.pinned ?? []).filter((x) => !C.has(x)).map((x) => {
        const re = v.value.people.find((ye) => ye.id === x);
        if (re) return q(re.id, re.name, re.deptId, re.title);
        const me = n.names?.[x];
        return q(x, me?.name || x, "", void 0, me?.deptName || "");
      });
    });
    function E(C, x) {
      return x ? x.split(/\s+/).filter(Boolean).every((re) => C.search.includes(re)) : !0;
    }
    const A = e.computed(() => {
      const C = m.value.trim().toLowerCase(), x = [], re = $.value.filter((ge) => E(ge, C));
      re.length && x.push({ key: "__extras", label: n.extrasLabel || t.t("本场发言人"), options: re });
      const me = V.value.filter((ge) => E(ge, C));
      me.length && x.push({ key: "__pinned", label: n.pinnedLabel || t.t("本场参会人"), options: me });
      const ye = new Set(n.pinned ?? []), he = _.value.filter((ge) => !ye.has(ge.value) && E(ge, C)), Ve = /* @__PURE__ */ new Set();
      for (const ge of v.value.depts) {
        Ve.add(ge.id);
        const Te = he.filter((Ie) => Ie.deptId === ge.id);
        Te.length && x.push({ key: ge.id, label: ge.name, options: Te });
      }
      const Se = he.filter((ge) => !Ve.has(ge.deptId));
      return Se.length && x.push({ key: "__other", label: t.t("其他"), options: Se }), x;
    }), K = e.computed(() => A.value.flatMap((C) => C.options)), J = e.computed(() => n.multiple ? n.values.filter(Boolean) : n.modelValue ? [n.modelValue] : []), W = (C) => J.value.includes(C), T = e.computed(() => n.multiple ? null : Y(n.modelValue)), b = e.computed(() => J.value.map(Y).filter((C) => !!C));
    function Y(C) {
      return C ? $.value.find((x) => x.value === C) ?? V.value.find((x) => x.value === C) ?? _.value.find((x) => x.value === C) ?? (() => {
        const x = v.value.people.find((me) => me.id === C), re = n.names?.[C];
        return x || re ? q(C, x?.name || re.name, x?.deptId || "", x?.title, re?.deptName || "") : null;
      })() : null;
    }
    const oe = (C) => `${h}-${C.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function de() {
      const C = u.value;
      if (!C) return;
      const x = C.getBoundingClientRect(), re = window.innerHeight || 800, me = re - x.bottom - 12, ye = x.top - 12, he = me < 220 && ye > me, Ve = Math.max(160, Math.min(340, he ? ye : me));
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
      w(), !n.people && !N.value && !f.value && (f.value = !0, Je().then((x) => {
        N.value = x;
      }).catch(() => {
      }).finally(() => {
        f.value = !1;
      })), m.value = "", o.value = !0;
      const C = K.value.findIndex((x) => W(x.value));
      r.value = C >= 0 ? C : 0, de(), window.addEventListener("scroll", ie, !0), window.addEventListener("resize", ie), e.nextTick(Q);
    }
    function U() {
      o.value && (o.value = !1, m.value = "", window.removeEventListener("scroll", ie, !0), window.removeEventListener("resize", ie));
    }
    function j(C) {
      if (!n.disabled) {
        if (C.target !== a.value && C.preventDefault(), o.value && C.target !== a.value) {
          U();
          return;
        }
        a.value?.focus(), ee();
      }
    }
    function c() {
      U();
    }
    function R(C) {
      if (!C) return;
      const x = J.value;
      x.includes(C) ? i("update:values", x.filter((re) => re !== C)) : (!n.max || x.length < n.max) && i("update:values", [...x, C]), m.value = "";
    }
    function M() {
      if (n.multiple) {
        i("update:values", []);
        return;
      }
      ne("");
    }
    function ne(C) {
      if (n.multiple) {
        R(C);
        return;
      }
      C !== n.modelValue && (i("update:modelValue", C), i("change", C)), U(), a.value?.blur();
    }
    function Q() {
      const C = K.value[r.value];
      if (!C || !d.value) return;
      d.value.querySelector(`#${CSS.escape(oe(C))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function L(C) {
      if (n.multiple && C.key === "Backspace" && !m.value && J.value.length) {
        R(J.value[J.value.length - 1]);
        return;
      }
      if (!o.value && (C.key === "ArrowDown" || C.key === "Enter")) {
        C.preventDefault(), ee();
        return;
      }
      if (!o.value) return;
      const x = K.value.length;
      if (C.key === "ArrowDown")
        C.preventDefault(), x && (r.value = (r.value + 1) % x), e.nextTick(Q);
      else if (C.key === "ArrowUp")
        C.preventDefault(), x && (r.value = (r.value - 1 + x) % x), e.nextTick(Q);
      else if (C.key === "Enter") {
        C.preventDefault();
        const re = K.value[r.value];
        re && ne(re.value);
      } else C.key === "Escape" ? (C.preventDefault(), C.stopPropagation(), U()) : C.key === "Tab" && U();
    }
    return e.watch(() => K.value.length, (C) => {
      r.value >= C && (r.value = Math.max(0, C - 1));
    }), e.watch(() => n.disabled, (C) => {
      C && U();
    }), e.onMounted(() => {
      !n.people && J.value.length && (f.value = !0, Je().then((C) => {
        N.value = C;
      }).catch(() => {
      }).finally(() => {
        f.value = !1;
      }));
    }), e.onBeforeUnmount(U), (C, x) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: u,
        class: e.normalizeClass(["mm-pss", { open: o.value, disabled: l.disabled, multi: l.multiple }]),
        onMousedown: j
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
              "aria-label": C.$t("移除 {name}", { name: re.label }),
              "data-test": l.dataTest ? `${l.dataTest}-chip-x-${re.value}` : void 0,
              onMousedown: x[0] || (x[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (me) => R(re.value)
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
        !l.multiple && !o.value && T.value ? (e.openBlock(), e.createElementBlock("span", {
          key: 1,
          class: "mm-pss__value",
          "data-test": l.dataTest ? `${l.dataTest}-value` : void 0
        }, [
          e.createElementVNode(
            "span",
            {
              class: "mm-pss__av",
              style: e.normalizeStyle({ background: T.value.color })
            },
            e.toDisplayString(T.value.initial),
            5
            /* TEXT, STYLE */
          ),
          e.createElementVNode(
            "span",
            ds,
            e.toDisplayString(T.value.label),
            1
            /* TEXT */
          ),
          T.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            ms,
            e.toDisplayString(T.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, cs)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: a,
          "onUpdate:modelValue": x[1] || (x[1] = (re) => m.value = re),
          class: e.normalizeClass(["mm-pss__input", { ghost: !l.multiple && !o.value && !!T.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": l.ariaLabel || p.value,
          "aria-expanded": o.value,
          "aria-autocomplete": "list",
          "aria-controls": B,
          "aria-activedescendant": o.value && K.value[r.value] ? oe(K.value[r.value]) : void 0,
          placeholder: l.multiple ? J.value.length ? "" : p.value : !o.value && T.value ? "" : p.value,
          disabled: l.disabled,
          "data-test": l.dataTest,
          onFocus: ee,
          onInput: x[2] || (x[2] = (re) => r.value = 0),
          onKeydown: L,
          onBlur: c
        }, null, 42, us), [
          [e.vModelText, m.value]
        ]),
        l.clearable && J.value.length && !l.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": C.$t("清除"),
          "data-test": l.dataTest ? `${l.dataTest}-clear` : void 0,
          onMousedown: x[3] || (x[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: M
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
              e.renderList(A.value, (re) => (e.openBlock(), e.createElementBlock(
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
              e.toDisplayString(f.value ? C.$t("正在加载人员…") : m.value.trim() ? C.$t("没有找到「{q}」", { q: m.value.trim() }) : C.$t("没有可选的人员")),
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
}, Ds = ["data-test"], Cs = { class: "mm-sa__who" }, Ts = { class: "mm-sa__label" }, Is = ["data-test"], Ms = { class: "mm-sa__sample" }, As = ["data-test"], zs = ["src"], js = { class: "mm-sa__ops" }, Ls = ["disabled", "data-test", "onClick"], Fs = ["disabled", "title", "data-test", "onClick"], Us = ["data-test"], Os = ["data-test"], Ps = {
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
    ], d = e.reactive({}), o = e.reactive({}), m = e.reactive({}), r = e.reactive({}), N = e.reactive({}), f = e.reactive({}), y = e.ref(""), h = e.ref(""), B = e.ref(null), p = $e.useNotificationStore(), v = e.ref(""), g = e.ref("");
    let F = !1;
    const z = e.computed(() => n.detail.meeting), w = e.computed(() => z.value.status !== "pending_assign"), D = e.ref(!w.value || !!n.inDialog), I = e.computed(() => n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(z.value.status)), q = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        q.value = await Je();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      F = !0, Y();
    }), e.watch(() => z.value.id, () => {
      Y();
      for (const U of [d, o, m, f, r, N]) Object.keys(U).forEach((j) => {
        delete U[j];
      });
      v.value = "", g.value = "";
    });
    function _(U) {
      return z.value.segments.filter((j) => j.speakerLabel === U).map((j) => j.id).join(",");
    }
    e.watch(() => z.value.speakers.map((U) => `${U.label}:${_(U.label)}`).join("|"), () => {
      for (const U of Object.keys(d)) o[U] !== _(U) && (delete d[U], delete o[U]);
    });
    const $ = e.computed(() => z.value.files.some((U) => (U.kind === "audio" || U.kind === "video") && !!U.path)), V = e.computed(() => n.detail.names[z.value.hostId]?.name || ""), E = (U) => n.detail.names[U]?.name || U;
    function A(U) {
      return !!U.personId || U.kind === "external" || U.kind === "ignored";
    }
    function K(U) {
      return r[U] || "person";
    }
    const J = e.computed(() => {
      const U = z.value.speakers.map((j) => {
        const c = z.value.segments.filter((ne) => ne.speakerLabel === j.label).sort((ne, Q) => ne.start - Q.start), R = c.filter((ne) => ne.text.trim()).slice(0, 2).map((ne) => ne.text.length > 60 ? `${ne.text.slice(0, 60)}…` : ne.text), M = c.reduce((ne, Q) => ne + Math.max(0, Q.end - Q.start), 0);
        return { ...j, count: c.length, seconds: M, samples: R };
      });
      return [...U.filter((j) => !A(j)), ...U.filter((j) => A(j))];
    }), W = e.computed(() => J.value.filter((U) => !A(U)));
    function T(U, j) {
      return z.value.speakers.find((c) => c.personId === U && c.label !== j)?.label || "";
    }
    function b(U) {
      v.value = U.label, m[U.label] = U.personId || "", r[U.label] = U.kind === "external" ? "external" : U.kind === "ignored" ? "ignored" : "person", N[U.label] = U.externalName || "";
    }
    e.watch(() => z.value.speakers.map((U) => U.label).join("|"), () => {
      for (const U of z.value.speakers) N[U.label] === void 0 && !/^S\d+$/.test(U.label) && (N[U.label] = U.externalName || U.label);
    }, { immediate: !0 });
    function Y(U) {
      u.value?.querySelectorAll("audio").forEach((j) => {
        j !== U && j.pause();
      });
    }
    async function oe(U) {
      if (f[U]) return;
      Y();
      const j = z.value.id;
      if (d[U] && o[U] !== _(U) && (delete d[U], delete o[U]), d[U]) {
        const c = d[U];
        d[U] = "", setTimeout(() => {
          !F && z.value.id === j && (d[U] = c);
        }, 0);
        return;
      }
      f[U] = !0, g.value = "";
      try {
        const c = await ae("meeting.speaker.clip", { id: j, label: U });
        if (F || z.value.id !== j) return;
        if (!c?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        Y(), d[U] = c.dataUrl, o[U] = _(U);
      } catch (c) {
        !F && z.value.id === j && (g.value = se.errorMessage(c));
      } finally {
        delete f[U];
      }
    }
    async function de(U) {
      if (!$.value || h.value) return;
      const j = z.value.segments.filter((c) => c.speakerLabel === U).sort((c, R) => c.start - R.start).map((c) => c.id);
      if (j.length) {
        h.value = U, g.value = "";
        try {
          const c = await ae("meeting.exportClips", { id: z.value.id, segmentIds: j, withText: !1 });
          if (!c) return;
          B.value = c, p.success(t.t("已导出：{name}", { name: c.name }));
        } catch (c) {
          g.value = se.errorMessage(c);
        } finally {
          h.value = "";
        }
      }
    }
    async function ie(U, j) {
      const c = (N[U] || "").trim();
      if (!(j === "external" && !c)) {
        y.value = U, g.value = "";
        try {
          await ae("meeting.speaker.mark", { id: z.value.id, label: U, kind: j, ...j === "external" ? { name: c } : {} }), v.value = "", i("changed");
        } catch (R) {
          g.value = se.errorMessage(R);
        } finally {
          y.value = "";
        }
      }
    }
    async function ee(U) {
      const j = m[U];
      if (!j) return;
      let c;
      const R = qt(z.value, j, ke.value?.me?.person?.id);
      if (R) {
        const M = n.detail.names[j]?.name || q.value.people.find((Q) => Q.id === j)?.name || j, ne = await Ht(M, R, "speaker", z.value.status === "pending_review");
        if (ne === null) return;
        c = ne;
      }
      y.value = U, g.value = "";
      try {
        await ae("meeting.speaker.assign", { id: z.value.id, label: U, personId: j, ...c === void 0 ? {} : { reconfirm: c } }), v.value = "", i("changed");
      } catch (M) {
        g.value = se.errorMessage(M);
      } finally {
        y.value = "";
      }
    }
    return (U, j) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: u,
        class: e.normalizeClass(["mm-sa", { quiet: w.value, flat: l.inDialog }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", hs, [
          l.inDialog ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "h4",
            _s,
            e.toDisplayString(w.value ? U.$t("更正发言人") : U.$t("指认发言人")),
            1
            /* TEXT */
          )),
          e.createElementVNode(
            "span",
            Bs,
            e.toDisplayString(w.value ? U.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : W.value.length ? U.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: W.value.length }) : U.$t("发言人都已认出")),
            1
            /* TEXT */
          ),
          j[3] || (j[3] = e.createElementVNode(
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
            "aria-expanded": D.value,
            "data-test": "mm-speaker-toggle",
            onClick: j[0] || (j[0] = (c) => D.value = !D.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(D.value ? U.$t("收起") : U.$t("展开")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(D.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
              },
              null,
              2
              /* CLASS */
            )
          ], 8, ws)) : e.createCommentVNode("v-if", !0)
        ]),
        !l.detail.my.isHost && !w.value ? (e.openBlock(), e.createElementBlock("p", Ss, [
          j[4] || (j[4] = e.createElementVNode(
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
        D.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(J.value, (c) => (e.openBlock(), e.createElementBlock("article", {
                key: c.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !A(c), ignored: c.kind === "ignored" }]),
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
                    e.toDisplayString(U.$t("{n} 段 · 约 {t}", { n: c.count, t: e.unref(je)(c.seconds) })),
                    1
                    /* TEXT */
                  ),
                  c.uncertain ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sa__unsure-chip",
                    "data-test": `mm-speaker-uncertain-${c.label}`
                  }, e.toDisplayString(U.$t("零散短句")), 9, Is)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Ms, [
                  c.uncertain && !A(c) ? (e.openBlock(), e.createElementBlock("p", {
                    key: 0,
                    class: "ss-note warn mm-sa__unsure",
                    "data-test": `mm-speaker-uncertain-hint-${c.label}`
                  }, [
                    j[5] || (j[5] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(U.$t("这些是声音太短、和本场谁都不像的零散短句，系统分不清是谁，可能来自不同的人。请逐段试听，在下面的纪要里逐段改发言人；都是杂音就整组标「无效」。")),
                      1
                      /* TEXT */
                    )
                  ], 8, As)) : e.createCommentVNode("v-if", !0),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.samples, (R, M) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: M },
                      e.toDisplayString(R),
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
                    onPlay: j[1] || (j[1] = (R) => Y(R.target))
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
                    onClick: (R) => oe(c.label)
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
                      e.toDisplayString(U.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ls)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !$.value || !!h.value || !c.count,
                    title: $.value ? U.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: c.count }) : U.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${c.label}`,
                    onClick: (R) => de(c.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(h.value === c.label ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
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
                  ], 8, Fs),
                  A(c) && v.value !== c.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      c.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${c.label}`
                      }, e.toDisplayString(U.$t("外部人员 · {name}", { name: c.externalName || c.label })), 9, Us)) : c.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${c.label}`
                      }, e.toDisplayString(U.$t("无效 / 杂音")), 9, Os)) : (e.openBlock(), e.createElementBlock("span", Ps, [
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
                              " · " + e.toDisplayString(U.$t("声纹 {p}", { p: c.score.toFixed(2) })),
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
                              " · " + e.toDisplayString(U.$t("昵称匹配")),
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
                        e.toDisplayString(U.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      l.detail.my.isHost && I.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${c.label}`,
                        onClick: (R) => b(c)
                      }, e.toDisplayString(U.$t("更正")), 9, qs)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : l.detail.my.isHost && I.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      e.createElementVNode("div", {
                        class: "mm-sa__modes",
                        role: "radiogroup",
                        "aria-label": U.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(a, (R) => e.createElementVNode("button", {
                            key: R.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": K(c.label) === R.key,
                            class: e.normalizeClass({ on: K(c.label) === R.key }),
                            "data-test": `mm-speaker-mode-${R.key}-${c.label}`,
                            onClick: (M) => r[c.label] = R.key
                          }, e.toDisplayString(R.title), 11, Ks)),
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
                            "onUpdate:modelValue": (R) => m[c.label] = R,
                            class: "mm-sa__select",
                            people: q.value,
                            pinned: z.value.attendeeIds,
                            "pinned-label": U.$t("本场参会人"),
                            names: l.detail.names,
                            hint: (R) => T(R, c.label) ? U.$t("（已指认给 {l}）", { l: T(R, c.label) }) : "",
                            "aria-label": U.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${c.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !m[c.label] || y.value === c.label,
                            "data-test": `mm-speaker-save-${c.label}`,
                            onClick: (R) => ee(c.label)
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
                              e.toDisplayString(U.$t("确认")),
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
                            "onUpdate:modelValue": (R) => N[c.label] = R,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: U.$t("称呼，例如「客户 王总」"),
                            "aria-label": U.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${c.label}`,
                            onKeydown: e.withKeys((R) => ie(c.label, "external"), ["enter"])
                          }, null, 40, Gs), [
                            [e.vModelText, N[c.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(N[c.label] || "").trim() || y.value === c.label,
                            "data-test": `mm-speaker-ext-save-${c.label}`,
                            onClick: (R) => ie(c.label, "external")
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
                              e.toDisplayString(U.$t("确认")),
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
                            e.toDisplayString(U.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: y.value === c.label,
                            "data-test": `mm-speaker-ign-save-${c.label}`,
                            onClick: (R) => ie(c.label, "ignored")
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
                              e.toDisplayString(U.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, Js)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      v.value === c.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: j[2] || (j[2] = (R) => v.value = "")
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
                    Qs,
                    e.toDisplayString(U.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Ds))),
              128
              /* KEYED_FRAGMENT */
            )),
            B.value ? (e.openBlock(), e.createElementBlock("p", Xs, [
              j[6] || (j[6] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(U.$t("已导出 {name}（{n} 段，时长 {t}）", { name: B.value.name, n: B.value.segments, t: e.unref(je)(B.value.durationSec) })),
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
            g.value ? (e.openBlock(), e.createElementBlock("p", er, [
              j[7] || (j[7] = e.createElementVNode(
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
            e.createElementVNode(
              "small",
              tr,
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
}, gr = ["disabled"], yr = { class: "mm-side__cols" }, fr = { class: "mm-side__col" }, $r = {
  key: 0,
  class: "ss-muted"
}, Nr = {
  key: 1,
  class: "mm-decisions"
}, Vr = {
  key: 0,
  class: "mm-side__col",
  "data-test": "mm-summary"
}, Er = { class: "mm-summary" }, br = {
  key: 0,
  class: "ss-muted"
}, hr = {
  key: 1,
  class: "ss-muted"
}, _r = {
  key: 2,
  class: "ss-muted"
}, Br = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, wr = { class: "mm-mde__no" }, Sr = ["onUpdate:modelValue", "aria-label", "data-test"], Dr = ["aria-label", "onClick"], Cr = ["onUpdate:modelValue", "aria-label", "data-test"], Tr = { class: "ss-actions" }, Ir = ["disabled"], Mr = ["disabled"], Ar = {
  key: 3,
  class: "ss-note"
}, zr = {
  key: 4,
  class: "ss-note danger"
}, jr = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesDraftSide",
  props: {
    detail: {},
    wide: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = e.computed(() => n.detail.meeting), a = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(u.value.status)), d = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(u.value.status)), o = e.computed(() => n.detail.my.isHost && !a.value && n.detail.projectStatus === "active"), m = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref("");
    let y = 0;
    const h = e.reactive({ decisions: [], summary: ["", "", ""] });
    function B() {
      h.decisions = u.value.decisions.map((F) => ({ key: ++y, id: F.id, text: F.text })), h.summary = [0, 1, 2].map((F) => u.value.summaryLines[F] || ""), N.value = "", f.value = "", m.value = !0;
    }
    function p() {
      h.decisions.push({ key: ++y, text: "" });
    }
    async function v() {
      r.value = "save", N.value = "";
      try {
        await ae("meeting.minutes.save", {
          id: u.value.id,
          decisions: h.decisions.map((F) => ({ ...F.id ? { id: F.id } : {}, text: F.text })),
          summaryLines: h.summary.map((F) => F.trim()).filter(Boolean)
        }), m.value = !1, i("changed");
      } catch (F) {
        N.value = se.errorMessage(F);
      } finally {
        r.value = "";
      }
    }
    async function g() {
      r.value = "ai", N.value = "", f.value = "";
      try {
        const F = await ae("meeting.minutes.reorganize", { id: u.value.id });
        f.value = F?.note || t.t("已重新整理"), i("changed");
      } catch (F) {
        N.value = se.errorMessage(F);
      } finally {
        r.value = "";
      }
    }
    return (F, z) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-side", { wide: l.wide }]),
        "data-test": "mm-decisions"
      },
      [
        e.createElementVNode("h5", null, [
          e.createTextVNode(
            e.toDisplayString(F.$t("AI 识别的决议事项")) + " ",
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
          z[2] || (z[2] = e.createElementVNode(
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
                onClick: B
              }, [
                z[1] || (z[1] = e.createElementVNode(
                  "i",
                  { class: "ri-pencil-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(F.$t("编辑")),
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
                onClick: g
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
                  e.toDisplayString(F.$t("AI 重新整理")),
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
          z[3] || (z[3] = e.createElementVNode(
            "i",
            { class: "ri-refresh-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(F.$t("发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!r.value || !u.value.segments.length,
            "data-test": "mm-minutes-stale-reorganize",
            onClick: g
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
              e.toDisplayString(F.$t("AI 重新整理")),
              1
              /* TEXT */
            )
          ], 8, gr)
        ])) : e.createCommentVNode("v-if", !0),
        m.value ? (e.openBlock(), e.createElementBlock("div", Br, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(h.decisions, (w, D) => (e.openBlock(), e.createElementBlock("div", {
              key: w.key,
              class: "mm-mde__row"
            }, [
              e.createElementVNode(
                "span",
                wr,
                e.toDisplayString(D + 1),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": (I) => w.text = I,
                rows: "2",
                "aria-label": F.$t("决议 {n}", { n: D + 1 }),
                "data-test": `mm-decision-input-${D}`
              }, null, 8, Sr), [
                [e.vModelText, w.text]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-mde__del",
                "aria-label": F.$t("删除这条决议"),
                onClick: (I) => h.decisions.splice(D, 1)
              }, [...z[4] || (z[4] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Dr)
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
            z[5] || (z[5] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(F.$t("加一条决议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "h6",
            null,
            e.toDisplayString(F.$t("纪要摘要（最多 3 行）")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(h.summary, (w, D) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
              key: D,
              "onUpdate:modelValue": (I) => h.summary[D] = I,
              type: "text",
              maxlength: "200",
              "aria-label": F.$t("摘要第 {n} 行", { n: D + 1 }),
              "data-test": `mm-summary-input-${D}`
            }, null, 8, Cr)), [
              [e.vModelText, h.summary[D]]
            ])),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("div", Tr, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !!r.value,
              "data-test": "mm-minutes-save",
              onClick: v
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
                e.toDisplayString(F.$t("保存")),
                1
                /* TEXT */
              )
            ], 8, Ir),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!r.value,
              onClick: z[0] || (z[0] = (w) => m.value = !1)
            }, e.toDisplayString(F.$t("取消")), 9, Mr)
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" 纪要内容页签里铺满宽度：决议在左、摘要在右（窄了上下排） "),
            e.createElementVNode("div", yr, [
              e.createElementVNode("div", fr, [
                u.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", Nr, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u.value.decisions, (w, D) => (e.openBlock(), e.createElementBlock("li", {
                      key: w.id
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(D + 1),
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
                  $r,
                  e.toDisplayString(a.value ? F.$t("处理完成后在这里列出会上形成的决议") : F.$t("没有识别到决议事项")),
                  1
                  /* TEXT */
                ))
              ]),
              u.value.summaryLines.length && (!a.value || d.value) ? (e.openBlock(), e.createElementBlock("div", Vr, [
                e.createElementVNode(
                  "h6",
                  null,
                  e.toDisplayString(a.value ? F.$t("纪要摘要（草稿）") : F.$t("纪要摘要")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", Er, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u.value.summaryLines, (w, D) => (e.openBlock(), e.createElementBlock(
                      "li",
                      { key: D },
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
            d.value ? (e.openBlock(), e.createElementBlock(
              "small",
              br,
              e.toDisplayString(F.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
              1
              /* TEXT */
            )) : a.value ? (e.openBlock(), e.createElementBlock(
              "small",
              hr,
              e.toDisplayString(F.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
              1
              /* TEXT */
            )) : o.value ? (e.openBlock(), e.createElementBlock(
              "small",
              _r,
              e.toDisplayString(F.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        f.value ? (e.openBlock(), e.createElementBlock("p", Ar, [
          z[6] || (z[6] = e.createElementVNode(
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
        N.value ? (e.openBlock(), e.createElementBlock("p", zr, [
          z[7] || (z[7] = e.createElementVNode(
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
}), Lr = /* @__PURE__ */ pe(jr, [["__scopeId", "data-v-40fe5195"]]), Fr = ["data-test"], Ur = ["placeholder", "aria-label", "data-test"], Or = ["disabled", "data-test"], Pr = {
  key: 1,
  class: "ss-note danger"
}, Rr = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = e.computed(() => n.detail.meeting), a = e.computed(() => u.value.segments.find((v) => v.id === n.segmentId)?.speakerLabel || ""), d = e.ref(`label:${a.value}`), o = e.ref(""), m = e.ref(!1), r = e.ref(""), N = e.ref({ depts: [], people: [] }), f = e.computed(() => {
      const v = u.value.speakers.map((g) => ({
        value: `label:${g.label}`,
        label: g.kind === "external" ? t.t("{name}（外部人员）", { name: g.externalName || g.label }) : g.kind === "ignored" ? t.t("无效 / 杂音") : g.personId ? t.t("{p0}（{p1}）", { p0: ut(n.detail, g.label), p1: g.label }) : g.label,
        sub: g.personId && n.detail.names[g.personId]?.deptName || ""
      }));
      return v.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), u.value.speakers.some((g) => g.kind === "ignored") || v.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), v;
    }), y = e.computed(() => u.value.speakers.filter((v) => !v.kind).map((v) => v.personId).filter(Boolean)), h = e.computed({
      get: () => d.value.startsWith("person:") ? d.value.slice(7) : d.value,
      set: (v) => {
        d.value = v ? /^(label|external|ignored):/.test(v) ? v : `person:${v}` : "";
      }
    }), B = e.computed(() => !d.value || d.value === `label:${a.value}` ? !1 : d.value === "external:" ? !!o.value.trim() : !0);
    async function p() {
      if (!B.value || m.value) return;
      const v = d.value.indexOf(":"), [g, F] = [d.value.slice(0, v), d.value.slice(v + 1)], z = g === "label" ? { label: F } : g === "external" ? { external: o.value.trim() } : g === "ignored" ? { ignored: !0 } : { personId: F }, w = g === "person" ? F : g === "label" ? u.value.speakers.find((q) => q.label === F && !q.kind)?.personId : void 0;
      let D;
      const I = qt(u.value, w, ke.value?.me?.person?.id);
      if (I && w) {
        const q = n.detail.names[w]?.name || N.value.people.find(($) => $.id === w)?.name || w, _ = await Ht(q, I, "speaker", u.value.status === "pending_review");
        if (_ === null) return;
        D = _;
      }
      m.value = !0, r.value = "";
      try {
        await ae("meeting.segment.speaker", { id: u.value.id, segmentId: n.segmentId, ...z, ...D === void 0 ? {} : { reconfirm: D } }), i("done", !0);
      } catch (q) {
        r.value = se.errorMessage(q);
      } finally {
        m.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        N.value = await Je();
      } catch (v) {
        r.value = se.errorMessage(v);
      }
    }), (v, g) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${l.segmentId}`
    }, [
      e.createVNode(vt, {
        modelValue: h.value,
        "onUpdate:modelValue": g[0] || (g[0] = (F) => h.value = F),
        class: "mm-ssp__select",
        people: N.value,
        extras: f.value,
        "extras-label": v.$t("本场发言人 / 非员工"),
        exclude: y.value,
        "aria-label": v.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${l.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      d.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": g[1] || (g[1] = (F) => o.value = F),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: v.$t("称呼，例如「客户 王总」"),
        "aria-label": v.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${l.segmentId}`,
        onKeydown: e.withKeys(p, ["enter"])
      }, null, 40, Ur)), [
        [e.vModelText, o.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: m.value || !B.value,
        "data-test": `mm-seg-speaker-save-${l.segmentId}`,
        onClick: p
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
          e.toDisplayString(v.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, Or),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: g[2] || (g[2] = (F) => i("done", !1))
        },
        e.toDisplayString(v.$t("取消")),
        1
        /* TEXT */
      ),
      r.value ? (e.openBlock(), e.createElementBlock("p", Pr, [
        g[3] || (g[3] = e.createElementVNode(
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
    ], 8, Fr));
  }
}), sl = /* @__PURE__ */ pe(Rr, [["__scopeId", "data-v-5d7b2c4b"]]);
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
function qr(l) {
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
function Hr(l) {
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
function Kr(l, s = Date.now()) {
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
function Wr(l, s) {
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
function Ut(l, s, n = "") {
  if (!s) return n;
  const i = l?.[s];
  return i ? typeof i == "string" ? i : i.name || n || s : n || s;
}
const Gr = /* @__PURE__ */ new Set([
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
function xr(l) {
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
function Yr(l) {
  return (l ?? []).filter((s) => Gr.has(s.action)).sort((s, n) => n.at - s.at);
}
function Jr(l) {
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
function Qr(l, s) {
  const n = {}, i = l.title.trim(), u = l.standard.trim(), a = l.due.trim();
  return i && i !== s.title && (n.title = i), u && u !== s.standard && (n.standard = u), a && a !== s.due && (n.due = a), Object.keys(n).length ? n : void 0;
}
function Xr(l) {
  return { title: l.title, standard: l.standard, due: l.objection?.suggestedDue || l.due };
}
function Zr(l, s) {
  return s?.review || s?.reply || s?.escalate || s?.arbitrate || Xe(l) ? "objection" : "detail";
}
function ei(l, s, n, i = {}) {
  return s ? i.arbitrate ? t.t("项目负责人") : i.review ? t.t("任务负责人") : i.accept || i.object || i.progress || i.complete || i.change || i.reply || i.escalate || l.assigneeId === s ? t.t("部门负责人") : (l.ownerIds?.length ? l.ownerIds : [l.ownerId]).includes(s) ? t.t("任务负责人") : n && n === s ? t.t("项目负责人") : t.t("项目成员") : "";
}
function ti(l, s) {
  return !l || !s ? "" : l.ownerId === s ? t.t("项目负责人") : l.memberIds.includes(s) ? t.t("项目成员") : "";
}
const Sl = ["active", "closing", "archived"];
function li(l) {
  const s = Sl.indexOf(l);
  return s < 0 ? 0 : s;
}
function ni(l) {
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
function ai(l) {
  const s = l ?? [], n = new Set(s.filter((i) => i.kind === "objection").map((i) => i.id));
  return s.filter((i) => !(i.kind === "task" && n.has(i.id)));
}
function oi(l) {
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
function si(l, s) {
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
function ri(l, s) {
  const n = [];
  for (const i of l) {
    const u = s(i.speakerLabel), a = n.find((d) => d.name === u);
    a ? a.count += 1 : n.push({ name: u, count: 1 });
  }
  return n;
}
function ii(l, s, n) {
  return n ? l.filter((i) => s(i.speakerLabel) === n) : l;
}
function ci(l) {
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
function di(l) {
  if (!l) return "";
  const s = window.electronAPI?.getPathForFile;
  try {
    return (s ? s(l) : l.path) || "";
  } catch {
    return "";
  }
}
function mi(l, s) {
  const n = $e.useNotificationStore(), i = t.t("这场会议是文字记录导入的，没有录音可以导出"), u = e.ref(!1), a = e.ref(/* @__PURE__ */ new Set()), d = e.ref(""), o = e.ref(!1), m = e.ref(""), r = e.ref(""), N = e.ref(null), f = e.computed(() => [...l().meeting.segments].sort((q, _) => q.start - _.start)), y = (q) => ut(l(), q), h = e.computed(() => ri(f.value, y)), B = e.computed(() => f.value.filter((q) => a.value.has(q.id))), p = e.computed(() => ci(B.value));
  e.watch(() => l().meeting.segments.map((q) => q.id).join(","), () => {
    const q = new Set(l().meeting.segments.map(($) => $.id)), _ = new Set([...a.value].filter(($) => q.has($)));
    _.size !== a.value.size && (a.value = _);
  }), e.watch(() => l().meeting.id, () => {
    a.value = /* @__PURE__ */ new Set(), d.value = "", u.value = !1, N.value = null, r.value = "";
  });
  function v() {
    u.value = !u.value, u.value || (d.value = "");
  }
  function g(q) {
    const _ = new Set(a.value);
    _.has(q) ? _.delete(q) : _.add(q), a.value = _;
  }
  function F(q) {
    const _ = new Set(a.value);
    for (const $ of q) _.add($);
    a.value = _;
  }
  function z() {
    a.value = /* @__PURE__ */ new Set();
  }
  async function w(q, _) {
    if (!(!s() || m.value || !q.length)) {
      m.value = _, r.value = "";
      try {
        const $ = await ae("meeting.exportClips", { id: l().meeting.id, segmentIds: q, withText: o.value });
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
    speakers: h,
    selectedList: B,
    selectedSec: p,
    togglePicking: v,
    togglePick: g,
    selectAll: F,
    clearSelection: z,
    exportOne: (q) => w([q], q),
    exportSelected: () => w(B.value.map((q) => q.id), "many")
  };
}
const ui = ["data-view"], pi = { class: "mm-min__bar" }, vi = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, ki = ["aria-selected"], gi = ["aria-selected"], yi = { class: "ss-muted" }, fi = ["title"], $i = ["disabled"], Ni = ["disabled", "title"], Vi = ["disabled"], Ei = {
  key: 0,
  class: "mm-min__note",
  "data-test": "mm-clip-no-audio"
}, bi = {
  key: 1,
  class: "mm-min__clipbar",
  "data-test": "mm-clip-bar"
}, hi = ["aria-label"], _i = { value: "" }, Bi = ["value"], wi = ["disabled"], Si = {
  class: "mm-min__count",
  "data-test": "mm-clip-count"
}, Di = ["disabled"], Ci = {
  key: 0,
  class: "mm-min__why",
  "data-test": "mm-clip-note"
}, Ti = {
  key: 3,
  class: "ss-note danger",
  "data-test": "mm-clip-error"
}, Ii = {
  key: 1,
  class: "mm-min__empty"
}, Mi = ["data-test"], Ai = ["aria-expanded", "onClick"], zi = {
  key: 0,
  class: "mm-topic__body"
}, ji = { class: "mm-seg__body" }, Li = { class: "mm-seg__who" }, Fi = { class: "mm-seg__name" }, Ui = {
  key: 0,
  class: "mm-mini"
}, Oi = ["title", "data-test", "onClick"], Pi = { key: 2 }, Ri = {
  key: 3,
  class: "mm-mini brand"
}, qi = ["title"], Hi = ["title"], Ki = ["title", "data-test"], Wi = ["data-test"], Gi = { class: "ss-actions" }, xi = ["disabled", "data-test", "onClick"], Yi = {
  key: 2,
  class: "mm-seg__text"
}, Ji = {
  key: 3,
  class: "mm-seg__return"
}, Qi = ["placeholder", "data-test"], Xi = ["disabled", "data-test", "onClick"], Zi = {
  key: 0,
  class: "mm-seg__ops"
}, ec = ["data-test", "onClick"], tc = ["data-test", "onClick"], lc = ["data-test", "onClick"], nc = ["data-test", "onClick"], ac = ["data-test", "onClick"], oc = {
  class: "mm-min__empty",
  "data-test": "mm-speeches-empty"
}, sc = {
  key: 4,
  class: "mm-timeline"
}, rc = ["data-test"], ic = ["aria-expanded", "data-test", "onClick"], cc = ["data-test"], dc = ["data-test"], mc = { class: "mm-ctx__body" }, uc = { class: "mm-seg__who" }, pc = { class: "mm-seg__name" }, vc = ["title", "data-test", "onClick"], kc = { key: 1 }, gc = { class: "mm-ctx__text" }, yc = ["checked", "aria-label", "data-test", "onChange"], fc = { class: "mm-seg__body" }, $c = { class: "mm-seg__who" }, Nc = { class: "mm-seg__name" }, Vc = {
  key: 0,
  class: "mm-mini"
}, Ec = ["title", "data-test", "onClick"], bc = { key: 2 }, hc = {
  key: 3,
  class: "mm-mini brand"
}, _c = ["title"], Bc = ["title"], wc = ["title", "data-test"], Sc = ["disabled", "title", "data-test", "onClick"], Dc = ["data-test"], Cc = { class: "ss-actions" }, Tc = ["disabled", "data-test", "onClick"], Ic = {
  key: 2,
  class: "mm-seg__text"
}, Mc = ["data-test"], Ac = {
  key: 4,
  class: "mm-seg__return"
}, zc = ["placeholder", "data-test"], jc = ["disabled", "data-test", "onClick"], Lc = {
  key: 1,
  class: "mm-seg__ops"
}, Fc = ["data-test", "onClick"], Uc = ["data-test", "onClick"], Oc = ["data-test", "onClick"], Pc = ["data-test", "onClick"], Rc = ["data-test", "onClick"], qc = {
  key: 5,
  class: "ss-note danger"
}, Hc = /* @__PURE__ */ e.defineComponent({
  __name: "MinutesPanel",
  props: {
    detail: {},
    anchor: { default: "" },
    anchorSeq: { default: 0 },
    view: { default: "topics" }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = $e.useNotificationStore(), a = Me.useDialog(), d = e.ref("all"), o = e.ref(/* @__PURE__ */ new Set()), m = e.ref(/* @__PURE__ */ new Set()), r = e.ref(""), N = e.ref(""), f = e.ref(""), y = e.ref(""), h = e.ref(""), B = e.ref(!1), p = e.ref(!1), v = e.ref(""), g = e.computed(() => n.detail.meeting), F = e.computed(() => ke.value?.me?.person?.id), z = e.computed(() => new Map(g.value.segments.map((P) => [P.id, P]))), w = e.computed(() => pn(n.detail)), D = e.computed(() => [...g.value.segments].sort((P, te) => P.start - te.start)), I = e.computed(() => g.value.confirmations.find((P) => P.personId === F.value)), q = e.computed(() => g.value.segments.filter((P) => pt(n.detail, P.speakerLabel, F.value)).length), _ = e.computed(() => un(n.detail, F.value, 2)), $ = e.computed(() => {
      const P = w.value.map((te, X) => ({ ...te, origIndex: X }));
      return d.value !== "mine" ? P : P.map((te) => {
        const X = te.segmentIds.filter((le) => L(le));
        return { ...te, segmentIds: X, speakers: X.length ? [U(X[0])] : [] };
      }).filter((te) => te.segmentIds.length > 0);
    }), V = e.computed(() => d.value === "mine" ? D.value.filter((P) => L(P.id)) : D.value), E = e.computed(() => de.picking && de.speakerFilter && d.value === "all" ? ii(V.value, (P) => ut(n.detail, P), de.speakerFilter) : V.value), A = e.computed(() => g.value.segments.filter((P) => P.originalText !== void 0 && P.originalText !== P.text).length), K = e.ref(!1), J = e.computed(() => g.value.status === "pending_review" && n.detail.my.isHost && n.detail.projectStatus === "active"), W = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(g.value.status)), T = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], b = e.computed(() => T.includes(g.value.status)), Y = e.computed(() => b.value && n.detail.my.isHost && n.detail.projectStatus === "active"), oe = e.computed(() => g.value.files.some((P) => (P.kind === "audio" || P.kind === "video") && !!P.path)), de = e.reactive(mi(() => n.detail, () => oe.value)), ie = e.computed(() => {
      if (d.value === "mine")
        return g.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: q.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: q.value });
      const P = (g.value.topics || []).length, te = n.view === "speeches" ? t.t("按时间顺序 · 共 {n} 段", { n: g.value.segments.length }) : P ? t.t("AI 整理 · {n} 个议题", { n: P }) : t.t("AI 整理");
      return J.value ? `${te} · ${t.t("悬停段落可修改、退回或改发言人")}` : g.value.status === "pending_confirm" && n.detail.my.isHost ? `${te} · ${t.t("悬停段落可补全文字或改发言人")}` : g.value.status === "pending_confirm" && I.value ? `${te} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : W.value ? `${te} · ${t.t("发言人认错了：悬停段落可改发言人")}` : Y.value ? `${te} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : b.value ? `${te} · ${t.t("纪要已定稿")}` : te;
    });
    function ee(P) {
      return z.value.get(P)?.speakerLabel || "";
    }
    function U(P) {
      return ut(n.detail, ee(P));
    }
    function j(P) {
      return dn(n.detail, ee(P));
    }
    const c = e.computed(() => n.detail.projectStatus === "active");
    function R(P) {
      return c.value && g.value.status === "pending_confirm" && !!I.value && L(P);
    }
    function M(P) {
      const te = z.value.get(P)?.disputed;
      return !!te && te.by === F.value;
    }
    function ne(P) {
      return W.value && !!z.value.get(P)?.disputed;
    }
    function Q(P) {
      return me(P) || ye(P) || W.value || R(P) || ne(P);
    }
    function L(P) {
      return pt(n.detail, ee(P), F.value);
    }
    function C(P) {
      return _.value.get(P) || [];
    }
    function x(P) {
      return m.value.has(P);
    }
    function re(P) {
      const te = new Set(m.value);
      te.has(P) ? te.delete(P) : te.add(P), m.value = te;
    }
    function me(P) {
      return J.value || Y.value ? !0 : n.detail.projectStatus !== "active" ? !1 : g.value.status === "pending_assign" ? n.detail.my.isHost : g.value.status !== "pending_confirm" ? !1 : n.detail.my.isHost || L(P);
    }
    function ye(P) {
      if (!J.value) return !1;
      const te = Ye(g.value, ee(P));
      return !!te && g.value.confirmations.some((X) => X.personId === te);
    }
    function he(P) {
      return {
        class: ["mm-seg", {
          own: L(P),
          hoverable: Q(P),
          hl: n.anchor === P,
          picking: n.view === "speeches" && de.picking,
          picked: n.view === "speeches" && de.picked.has(P),
          editing: r.value === P || f.value === P || h.value === P,
          ignored: cn(g.value, ee(P)),
          disputed: !!z.value.get(P)?.disputed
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
    let Be = null, we = 0, H = !1;
    function k() {
      we++, Be?.pause(), ge.value = "", Te.value = "";
    }
    function S(P) {
      return Te.value === P ? "ri-loader-4-line spin" : ge.value === P ? "ri-pause-fill" : "ri-play-fill";
    }
    async function G(P) {
      if (ge.value === P && Be) {
        k();
        return;
      }
      k();
      const te = we;
      Te.value = P, v.value = "";
      try {
        const X = z.value.get(P), le = `${g.value.id}:${P}:${X ? `${X.start}:${X.end}` : ""}`;
        let Ne = Ie.get(le);
        if (!Ne) {
          const Ze = await ae("meeting.segment.audio", { id: g.value.id, segmentId: P });
          if (H || te !== we) return;
          if (Ne = Ze?.dataUrl || "", !Ne) throw new Error(t.t("这段没有可播放的原声"));
          Ie.size >= 30 && Ie.delete(Ie.keys().next().value), Ie.set(le, Ne);
        }
        if (H || te !== we) return;
        if (Be || (Be = new Audio(), Be.onended = () => {
          ge.value = "";
        }), Be.src = Ne, await Be.play(), H || te !== we) {
          Be.pause();
          return;
        }
        ge.value = P;
      } catch (X) {
        !H && te === we && (v.value = se.errorMessage(X));
      } finally {
        !H && te === we && (Te.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      H = !0, k(), Be = null;
    }), e.watch(
      [() => g.value.id, () => g.value.status, () => F.value || "", () => n.detail.my.isHost, () => I.value?.status || "", () => q.value > 0],
      ([P, te, X], le) => {
        d.value = n.view === "speeches" && mn(n.detail, F.value) ? "mine" : "all", !le || le[0] !== P || le[2] !== X ? (m.value = /* @__PURE__ */ new Set(), r.value = "", f.value = "", h.value = "", le && le[0] !== P && k()) : le[1] !== te && (r.value = "", f.value = "", h.value = "");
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
      if (!P || !z.value.has(P)) return;
      d.value === "mine" && !L(P) && (d.value = "all");
      const te = $.value.find((Ne) => Ne.segmentIds.includes(P));
      te && !o.value.has(te.id) && (o.value = /* @__PURE__ */ new Set([...o.value, te.id])), await e.nextTick();
      const X = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(P) : P.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${X}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function ue() {
      if (!p.value) {
        p.value = !0, v.value = "";
        try {
          const P = await ae("meeting.exportAudio", { id: g.value.id });
          P && u.success(t.t("已导出：{name}", { name: P.name }));
        } catch (P) {
          v.value = se.errorMessage(P), u.error(se.errorMessage(P));
        } finally {
          p.value = !1;
        }
      }
    }
    function De(P) {
      r.value = "", f.value = "", h.value = P;
    }
    function O(P) {
      h.value = "", P && i("changed");
    }
    function Z(P) {
      h.value = "", f.value = "", r.value = P, N.value = z.value.get(P)?.text || "";
    }
    function ce(P) {
      r.value = "", h.value = "", f.value = P, y.value = "";
    }
    async function ve(P) {
      const te = N.value.trim();
      if (!te || B.value) return;
      let X;
      const le = Ye(g.value, ee(P)), Ne = te !== (z.value.get(P)?.text || "") && n.detail.my.isHost ? qt(g.value, le, F.value) : null;
      if (Ne && le) {
        const Ze = await Ht(n.detail.names[le]?.name || le, Ne, "text", g.value.status === "pending_review");
        if (Ze === null) return;
        X = Ze;
      }
      B.value = !0, v.value = "";
      try {
        await ae("meeting.segment.edit", { id: g.value.id, segmentId: P, text: te, ...X === void 0 ? {} : { reconfirm: X } }), r.value = "", i("changed");
      } catch (Ze) {
        v.value = se.errorMessage(Ze);
      } finally {
        B.value = !1;
      }
    }
    async function Ee(P) {
      if (B.value) return;
      const te = M(P);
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
      B.value = !0, v.value = "";
      try {
        await ae("meeting.segment.dispute", { id: g.value.id, segmentId: P, ...te ? { withdraw: !0 } : { note: X } }), u.success(te ? t.t("已撤回") : t.t("已退回主持人处理")), i("changed");
      } catch (le) {
        v.value = se.errorMessage(le);
      } finally {
        B.value = !1;
      }
    }
    async function qe(P) {
      if (B.value) return;
      const te = Ye(g.value, ee(P)), X = te && n.detail.names[te]?.name || "";
      if (await He(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: X }))) {
        B.value = !0, v.value = "";
        try {
          await ae("meeting.segment.dispute.keep", { id: g.value.id, segmentId: P }), i("changed");
        } catch (le) {
          v.value = se.errorMessage(le);
        } finally {
          B.value = !1;
        }
      }
    }
    async function kt(P) {
      const te = Ye(g.value, ee(P));
      if (!te || B.value) return;
      const X = n.detail.names[te]?.name || "";
      if (await He(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: X }))) {
        B.value = !0, v.value = "";
        try {
          await ae("meeting.review.return", { id: g.value.id, personId: te, note: y.value.trim() }), f.value = "", i("changed");
        } catch (le) {
          v.value = se.errorMessage(le);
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
      e.createElementVNode("div", pi, [
        l.view === "speeches" && q.value > 0 ? (e.openBlock(), e.createElementBlock("div", vi, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: d.value === "mine" }),
            "aria-selected": d.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: te[0] || (te[0] = (X) => d.value = "mine")
          }, e.toDisplayString(P.$t("我的发言 {n}", { n: q.value })), 11, ki),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: d.value === "all" }),
            "aria-selected": d.value === "all",
            "data-test": "mm-minutes-all",
            onClick: te[1] || (te[1] = (X) => d.value = "all")
          }, e.toDisplayString(P.$t("全部发言")), 11, gi)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          yi,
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
        l.view === "speeches" && g.value.segments.length ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            A.value ? (e.openBlock(), e.createElementBlock("label", {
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
                e.toDisplayString(P.$t("对照转写原文（{n} 段改过）", { n: A.value })),
                1
                /* TEXT */
              )
            ], 8, fi)) : e.createCommentVNode("v-if", !0),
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
                }, null, 8, $i), [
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
            ], 10, Ni),
            oe.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn sm",
              disabled: p.value,
              "data-test": "mm-minutes-export-audio",
              onClick: ue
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
                e.toDisplayString(P.$t("导出录音")),
                1
                /* TEXT */
              )
            ], 8, Vi)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      l.view === "speeches" && g.value.segments.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          oe.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Ei, [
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
          de.picking ? (e.openBlock(), e.createElementBlock("div", bi, [
            d.value === "all" ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
              key: 0,
              "onUpdate:modelValue": te[5] || (te[5] = (X) => de.speakerFilter = X),
              class: "mm-min__sel",
              "aria-label": P.$t("按发言人筛选"),
              "data-test": "mm-clip-speaker"
            }, [
              e.createElementVNode(
                "option",
                _i,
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
                }, e.toDisplayString(P.$t("{name}（{n} 段）", { name: X.name, n: X.count })), 9, Bi))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, hi)), [
              [e.vModelSelect, de.speakerFilter]
            ]) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              disabled: !E.value.length,
              "data-test": "mm-clip-all",
              onClick: te[6] || (te[6] = (X) => de.selectAll(E.value.map((le) => le.id)))
            }, e.toDisplayString(de.speakerFilter && d.value === "all" ? P.$t("全选 {name} 的 {n} 段", { name: de.speakerFilter, n: E.value.length }) : P.$t("全选 {n} 段", { n: E.value.length })), 9, wi),
            e.createElementVNode(
              "span",
              Si,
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
            ], 8, Di)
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
                Ci,
                e.toDisplayString(de.result.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          de.error ? (e.openBlock(), e.createElementBlock("p", Ti, [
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
      g.value.segments.length ? l.view === "topics" ? (e.openBlock(), e.createElementBlock(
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
              ], 8, Ai),
              Ve(X.id) ? (e.openBlock(), e.createElementBlock("div", zi, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(X.segmentIds, (le) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: le },
                    [
                      z.value.get(le) ? (e.openBlock(), e.createElementBlock(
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
                              style: e.normalizeStyle({ background: e.unref(fe)(U(le)).color })
                            },
                            e.toDisplayString(e.unref(fe)(U(le)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", ji, [
                            e.createElementVNode("div", Li, [
                              e.createElementVNode(
                                "span",
                                Fi,
                                e.toDisplayString(U(le)),
                                1
                                /* TEXT */
                              ),
                              j(le) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Ui,
                                e.toDisplayString(j(le)),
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
                                    class: e.normalizeClass(S(le))
                                  },
                                  null,
                                  2
                                  /* CLASS */
                                ),
                                e.createElementVNode(
                                  "time",
                                  null,
                                  e.toDisplayString(e.unref(je)(z.value.get(le).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Oi)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Pi,
                                e.toDisplayString(e.unref(je)(z.value.get(le).start)),
                                1
                                /* TEXT */
                              )),
                              L(le) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Ri,
                                e.toDisplayString(P.$t("本人")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              z.value.get(le).originalText !== void 0 && z.value.get(le).originalText !== z.value.get(le).text ? (e.openBlock(), e.createElementBlock("span", {
                                key: 4,
                                class: "mm-mini",
                                title: P.$t("原文：{t}", { t: z.value.get(le).originalText || "" })
                              }, e.toDisplayString(P.$t("已修改")), 9, qi)) : e.createCommentVNode("v-if", !0),
                              z.value.get(le).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: P.$t("识别时是 {l}", { l: z.value.get(le).originalSpeakerLabel })
                              }, e.toDisplayString(P.$t("已改发言人")), 9, Hi)) : e.createCommentVNode("v-if", !0),
                              z.value.get(le).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: z.value.get(le).disputed.note || "",
                                "data-test": `mm-seg-disputed-${le}`
                              }, e.toDisplayString(P.$t("发言人说不是本人")), 9, Ki)) : e.createCommentVNode("v-if", !0)
                            ]),
                            h.value === le && W.value ? (e.openBlock(), e.createBlock(sl, {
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
                                }, null, 8, Wi), [
                                  [e.vModelText, N.value]
                                ]),
                                e.createElementVNode("div", Gi, [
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
                                  ], 8, xi),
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
                              Yi,
                              e.toDisplayString(z.value.get(le).text),
                              1
                              /* TEXT */
                            )),
                            f.value === le && ye(le) ? (e.openBlock(), e.createElementBlock("div", Ji, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": te[11] || (te[11] = (Ne) => y.value = Ne),
                                type: "text",
                                placeholder: P.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${le}`
                              }, null, 8, Qi), [
                                [e.vModelText, y.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: B.value,
                                "data-test": `mm-seg-return-ok-${le}`,
                                onClick: (Ne) => kt(le)
                              }, e.toDisplayString(P.$t("确认退回")), 9, Xi),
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
                          r.value !== le && f.value !== le && h.value !== le && Q(le) ? (e.openBlock(), e.createElementBlock("div", Zi, [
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
                            ], 8, ec)) : e.createCommentVNode("v-if", !0),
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
                            ], 8, tc)) : e.createCommentVNode("v-if", !0),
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
                            ], 8, lc)) : e.createCommentVNode("v-if", !0),
                            R(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${le}`,
                              onClick: (Ne) => Ee(le)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(M(le) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(M(le) ? P.$t("撤回「不是我」") : P.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, nc)) : e.createCommentVNode("v-if", !0),
                            ye(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${le}`,
                              onClick: (Ne) => ce(le)
                            }, e.toDisplayString(P.$t("退回给发言人")), 9, ac)) : e.createCommentVNode("v-if", !0)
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
            ], 10, Mi))),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : E.value.length ? (e.openBlock(), e.createElementBlock("div", sc, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(E.value, (X) => (e.openBlock(), e.createElementBlock(
            e.Fragment,
            {
              key: X.id
            },
            [
              d.value === "mine" && C(X.id).length ? (e.openBlock(), e.createElementBlock("div", {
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
                    e.toDisplayString(x(X.id) ? P.$t("收起前情（{n} 条上文）", { n: C(X.id).length }) : P.$t("展开前情（{n} 条上文）", { n: C(X.id).length })),
                    1
                    /* TEXT */
                  )
                ], 8, ic),
                x(X.id) ? (e.openBlock(), e.createElementBlock("div", {
                  key: 0,
                  class: "mm-ctx__list",
                  "data-test": `mm-ctx-list-${X.id}`
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(C(X.id), (le) => (e.openBlock(), e.createElementBlock("div", {
                      key: le.id,
                      class: "mm-ctx__item",
                      "data-test": `mm-ctx-seg-${le.id}`
                    }, [
                      e.createElementVNode(
                        "span",
                        {
                          class: "mm-av xs",
                          style: e.normalizeStyle({ background: e.unref(fe)(U(le.id)).color })
                        },
                        e.toDisplayString(e.unref(fe)(U(le.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", mc, [
                        e.createElementVNode("div", uc, [
                          e.createElementVNode(
                            "span",
                            pc,
                            e.toDisplayString(U(le.id)),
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
                                class: e.normalizeClass(S(le.id))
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
                          ], 10, vc)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            kc,
                            e.toDisplayString(e.unref(je)(le.start)),
                            1
                            /* TEXT */
                          ))
                        ]),
                        e.createElementVNode(
                          "p",
                          gc,
                          e.toDisplayString(le.text),
                          1
                          /* TEXT */
                        )
                      ])
                    ], 8, dc))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, cc)) : e.createCommentVNode("v-if", !0)
              ], 8, rc)) : e.createCommentVNode("v-if", !0),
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
                  }, null, 40, yc)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    {
                      class: "mm-av",
                      style: e.normalizeStyle({ background: e.unref(fe)(U(X.id)).color })
                    },
                    e.toDisplayString(e.unref(fe)(U(X.id)).text),
                    5
                    /* TEXT, STYLE */
                  ),
                  e.createElementVNode("div", fc, [
                    e.createElementVNode("div", $c, [
                      e.createElementVNode(
                        "span",
                        Nc,
                        e.toDisplayString(U(X.id)),
                        1
                        /* TEXT */
                      ),
                      j(X.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Vc,
                        e.toDisplayString(j(X.id)),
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
                            class: e.normalizeClass(S(X.id))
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
                      ], 10, Ec)) : (e.openBlock(), e.createElementBlock(
                        "time",
                        bc,
                        e.toDisplayString(e.unref(je)(X.start)),
                        1
                        /* TEXT */
                      )),
                      L(X.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        hc,
                        e.toDisplayString(P.$t("本人")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      X.originalText !== void 0 && X.originalText !== X.text ? (e.openBlock(), e.createElementBlock("span", {
                        key: 4,
                        class: "mm-mini",
                        title: P.$t("原文：{t}", { t: X.originalText || "" })
                      }, e.toDisplayString(P.$t("已修改")), 9, _c)) : e.createCommentVNode("v-if", !0),
                      X.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                        key: 5,
                        class: "mm-mini",
                        title: P.$t("识别时是 {l}", { l: X.originalSpeakerLabel })
                      }, e.toDisplayString(P.$t("已改发言人")), 9, Bc)) : e.createCommentVNode("v-if", !0),
                      X.disputed ? (e.openBlock(), e.createElementBlock("span", {
                        key: 6,
                        class: "mm-mini warn",
                        title: X.disputed.note || "",
                        "data-test": `mm-seg-disputed-${X.id}`
                      }, e.toDisplayString(P.$t("发言人说不是本人")), 9, wc)) : e.createCommentVNode("v-if", !0),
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
                      ], 8, Sc)) : e.createCommentVNode("v-if", !0)
                    ]),
                    h.value === X.id && W.value ? (e.openBlock(), e.createBlock(sl, {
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
                        }, null, 8, Dc), [
                          [e.vModelText, N.value]
                        ]),
                        e.createElementVNode("div", Cc, [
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
                          ], 8, Tc),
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
                      Ic,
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
                    ], 8, Mc)) : e.createCommentVNode("v-if", !0),
                    f.value === X.id && ye(X.id) ? (e.openBlock(), e.createElementBlock("div", Ac, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": te[15] || (te[15] = (le) => y.value = le),
                        type: "text",
                        placeholder: P.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                        "data-test": `mm-seg-return-note-${X.id}`
                      }, null, 8, zc), [
                        [e.vModelText, y.value]
                      ]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm danger",
                        disabled: B.value,
                        "data-test": `mm-seg-return-ok-${X.id}`,
                        onClick: (le) => kt(X.id)
                      }, e.toDisplayString(P.$t("确认退回")), 9, jc),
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
                  r.value !== X.id && f.value !== X.id && h.value !== X.id && Q(X.id) ? (e.openBlock(), e.createElementBlock("div", Lc, [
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
                    ], 8, Fc)) : e.createCommentVNode("v-if", !0),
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
                    ], 8, Uc)) : e.createCommentVNode("v-if", !0),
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
                    ], 8, Oc)) : e.createCommentVNode("v-if", !0),
                    R(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 3,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-dispute-${X.id}`,
                      onClick: (le) => Ee(X.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(M(X.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(M(X.id) ? P.$t("撤回「不是我」") : P.$t("这段不是我")),
                        1
                        /* TEXT */
                      )
                    ], 8, Pc)) : e.createCommentVNode("v-if", !0),
                    ye(X.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 4,
                      type: "button",
                      class: "mm-op danger",
                      "data-test": `mm-seg-return-${X.id}`,
                      onClick: (le) => ce(X.id)
                    }, e.toDisplayString(P.$t("退回给发言人")), 9, Rc)) : e.createCommentVNode("v-if", !0)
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
            oc,
            e.toDisplayString(P.$t("{name} 没有发言", { name: de.speakerFilter })),
            1
            /* TEXT */
          )
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Ii,
        e.toDisplayString(P.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      v.value ? (e.openBlock(), e.createElementBlock("p", qc, [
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
    ], 10, ui));
  }
}), dl = /* @__PURE__ */ pe(Hc, [["__scopeId", "data-v-4c6420bf"]]), Mt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!Mt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
Mt.default;
const Kc = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, Wc = {
  key: 0,
  class: "mm-plan__empty"
}, Gc = { class: "mm-plan__head" }, xc = { class: "ss-muted" }, Yc = {
  key: 0,
  class: "ss-chip ok"
}, Jc = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, Qc = ["disabled"], Xc = {
  key: 1,
  class: "ss-note"
}, Zc = {
  key: 2,
  class: "ss-note"
}, ed = { class: "mm-plan__summary" }, td = { class: "mm-plan__sumhead" }, ld = ["innerHTML"], nd = {
  key: 2,
  class: "ss-muted"
}, ad = { class: "mm-plan__sumhead" }, od = { class: "ss-muted" }, sd = ["aria-label"], rd = ["aria-selected"], id = { class: "n" }, cd = ["aria-selected", "data-test", "onClick"], dd = { class: "n" }, md = ["title"], ud = {
  key: 4,
  class: "mm-plan__none"
}, pd = ["data-test"], vd = { class: "mm-plan__dhead" }, kd = {
  class: "mm-plan__dico",
  "aria-hidden": "true"
}, gd = { class: "ss-muted" }, yd = {
  key: 0,
  class: "mm-plan__dlead"
}, fd = ["data-test", "onClick"], $d = { class: "ss-table-wrap" }, Nd = {
  key: 0,
  class: "c-ops"
}, Vd = { key: 0 }, Ed = ["data-test"], bd = { class: "num" }, hd = { class: "wrap" }, _d = ["onUpdate:modelValue", "placeholder"], Bd = {
  key: 1,
  class: "mm-plan__title"
}, wd = {
  key: 2,
  class: "mm-plan__from"
}, Sd = { class: "mm-plan__to" }, Dd = {
  key: 0,
  class: "mm-plan__warn"
}, Cd = { key: 0 }, Td = ["title"], Id = { key: 2 }, Md = ["onUpdate:modelValue", "data-test"], Ad = {
  key: 2,
  class: "mm-plan__warn"
}, zd = { class: "wrap" }, jd = ["onUpdate:modelValue", "placeholder"], Ld = { key: 1 }, Fd = {
  key: 0,
  class: "mm-plan__ops"
}, Ud = ["onUpdate:modelValue", "aria-label", "title"], Od = { value: "" }, Pd = ["value"], Rd = ["title", "onClick"], qd = {
  key: 5,
  class: "mm-plan__problems"
}, Hd = {
  key: 6,
  class: "ss-actions"
}, Kd = ["disabled"], Wd = ["disabled"], Gd = ["disabled"], xd = {
  key: 2,
  class: "ss-note danger"
}, Yd = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = $e.useNotificationStore(), a = e.ref({ depts: [], people: [] }), d = e.ref([]), o = e.ref(""), m = e.ref(!1), r = e.ref(!1), N = e.ref(!1), f = e.ref([]), y = e.ref(""), h = e.ref(""), B = ht(Date.now()), p = e.computed(() => n.detail.meeting), v = e.computed(() => p.value.plan), g = e.computed(() => p.value.status === "plan_confirm" && n.detail.my.isPlanOwner), F = e.computed(() => n.detail.my.isHost && (p.value.status === "pending_owner" || p.value.status === "plan_confirm"));
    function z(j) {
      return n.detail.names[j]?.name || a.value.people.find((c) => c.id === j)?.name || j;
    }
    function w(j) {
      return a.value.depts.find((c) => c.id === j)?.name || j || "-";
    }
    function D(j) {
      const c = n.detail.deptLeaders;
      if (c && j in c) {
        const ne = c[j];
        return ne ? { name: ne.name, remembered: !!ne.remembered } : null;
      }
      const R = a.value.depts.find((ne) => ne.id === j)?.leaderIds?.[0], M = R ? a.value.people.find((ne) => ne.id === R) : void 0;
      return M && !M.left ? { name: M.name, remembered: !1 } : null;
    }
    function I(j) {
      return D(j)?.name || "";
    }
    function q(j) {
      return j ? a.value.people.filter((c) => c.deptId === j && !c.left).map((c) => c.id) : [];
    }
    function _(j) {
      return j.assigneeId ? z(j.assigneeId) : I(j.deptId);
    }
    function $(j, c) {
      c ? j.assigneeId = c : delete j.assigneeId, m.value = !0;
    }
    function V(j) {
      return j ? p.value.decisions.findIndex((c) => c.id === j) + 1 : 0;
    }
    function E() {
      d.value = (v.value?.items || []).map((j) => ({ ...j })), o.value = v.value?.summary || "", m.value = !1, r.value = !1, N.value = !1;
    }
    e.watch(v, () => {
      m.value || E();
    }, { immediate: !0, deep: !0 });
    const A = e.computed(() => {
      const j = v.value;
      return j ? j.ownerIds?.length ? j.ownerIds : j.ownerId ? [j.ownerId] : [] : [];
    }), K = e.computed(() => A.value.map((j) => z(j)).filter(Boolean).join(t.t("、"))), J = e.computed(() => f.value.length === A.value.length && f.value.every((j) => A.value.includes(j)));
    e.watch(() => A.value.join(","), () => {
      f.value = [...A.value];
    }, { immediate: !0 });
    const W = e.computed(() => {
      const j = [];
      return d.value.length || j.push(t.t("至少保留一项任务")), d.value.forEach((c, R) => {
        const M = R + 1;
        c.deptId || j.push(t.t("第 {n} 项没有选责任部门", { n: M })), c.title.trim() || j.push(t.t("第 {n} 项没有填执行事项", { n: M })), /^\d{4}-\d{2}-\d{2}$/.test(c.due || "") || j.push(t.t("第 {n} 项没有设完成时间", { n: M })), c.deptId && !c.assigneeId && a.value.depts.length && !I(c.deptId) && j.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: M }));
      }), j;
    });
    function T(j = "") {
      d.value.push({ id: `new-${Date.now().toString(36)}-${d.value.length}`, deptId: j, title: "", standard: "", due: "" }), m.value = !0;
    }
    const b = e.ref(""), Y = e.computed(() => {
      const j = /* @__PURE__ */ new Map();
      d.value.forEach((R, M) => {
        const ne = R.deptId || "";
        let Q = j.get(ne);
        if (!Q) {
          const L = ne ? D(ne) : null;
          Q = {
            key: ne,
            name: ne ? w(ne) : t.t("未选部门"),
            lead: L ? L.remembered ? t.t("默认下发：{name}（上次选的）", { name: L.name }) : t.t("默认下发：{name}", { name: L.name }) : t.t("没有默认下发人，请逐项选人"),
            warn: !1,
            rows: []
          }, j.set(ne, Q);
        }
        Q.rows.push({ x: R, i: M }), (!R.deptId || !R.title.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(R.due || "") || !R.assigneeId && a.value.depts.length && !I(R.deptId)) && (Q.warn = !0);
      });
      const c = [...j.values()];
      return [...c.filter((R) => R.key), ...c.filter((R) => !R.key)];
    }), oe = e.computed(() => b.value ? Y.value.filter((j) => (j.key || "-") === b.value) : Y.value);
    e.watch(Y, (j) => {
      b.value && !j.some((c) => (c.key || "-") === b.value) && (b.value = "");
    });
    function de(j) {
      d.value.splice(j, 1), m.value = !0;
    }
    async function ie() {
      if (!(!f.value.length || y.value)) {
        y.value = "owner", h.value = "";
        try {
          const j = [...f.value];
          await ae("meeting.plan.owner", { id: p.value.id, ownerIds: j }), u.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: j.map((c) => z(c)).join(t.t("、")) })), i("changed");
        } catch (j) {
          h.value = se.errorMessage(j);
        } finally {
          y.value = "";
        }
      }
    }
    async function ee(j = !1) {
      if (N.value = !0, W.value.length)
        return h.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      y.value = "save", h.value = "";
      try {
        return await ae("meeting.plan.save", { id: p.value.id, items: d.value.map((c) => ({ ...c, title: c.title.trim(), standard: c.standard.trim() })), summary: o.value }), m.value = !1, r.value = !1, j || u.success(t.t("方案已保存")), i("changed"), !0;
      } catch (c) {
        return h.value = se.errorMessage(c), !1;
      } finally {
        y.value = "";
      }
    }
    async function U() {
      if (N.value = !0, W.value.length) {
        h.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (await He(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: d.value.length })) && !(m.value && !await ee(!0))) {
        y.value = "confirm", h.value = "";
        try {
          await ae("meeting.plan.confirm", { id: p.value.id }), u.success(t.t("方案已确认，任务已下发")), i("changed");
        } catch (j) {
          h.value = se.errorMessage(j);
        } finally {
          y.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        a.value = await Je();
      } catch (j) {
        h.value = se.errorMessage(j);
      }
    }), (j, c) => (e.openBlock(), e.createElementBlock("section", Kc, [
      v.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", Gc, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(j.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              xc,
              e.toDisplayString(j.$t("生成于 {t}", { t: e.unref(Oe)(v.value.generatedAt) })),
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
                class: e.normalizeClass(["ss-chip", A.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString(A.value.length ? j.$t("任务负责人：{name}", { name: K.value }) : j.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            v.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              Yc,
              e.toDisplayString(j.$t("{t} 已确认", { t: e.unref(Oe)(v.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          F.value ? (e.openBlock(), e.createElementBlock("div", Jc, [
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
              e.toDisplayString(p.value.status === "pending_owner" ? j.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : j.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(vt, {
              values: f.value,
              "onUpdate:values": c[0] || (c[0] = (R) => f.value = R),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: a.value,
              "aria-label": j.$t("任务负责人"),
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
                e.toDisplayString(j.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, Qc)
          ])) : p.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", Xc, [
            c[13] || (c[13] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(j.$t("等待主持人 {name} 指定任务负责人", { name: z(p.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : p.value.status === "plan_confirm" && !l.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", Zc, [
            c[14] || (c[14] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(j.$t("等待任务负责人 {name} 确认方案", { name: K.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 方案概述 "),
          e.createElementVNode("div", ed, [
            e.createElementVNode("div", td, [
              e.createElementVNode(
                "b",
                null,
                e.toDisplayString(j.$t("方案概述")),
                1
                /* TEXT */
              ),
              g.value && !r.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: c[1] || (c[1] = (R) => r.value = !0)
                },
                e.toDisplayString(j.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            r.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": c[2] || (c[2] = (R) => o.value = R),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: c[3] || (c[3] = (R) => m.value = !0)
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
                }, null, 8, ld)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              nd,
              e.toDisplayString(j.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", ad, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(j.$t("任务清单 · {n} 项", { n: d.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              od,
              e.toDisplayString(j.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，部门没有负责人时默认是上次给这个部门选的人，可以改成任何人")),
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
            "aria-label": j.$t("按部门查看"),
            "data-test": "mm-plan-depts"
          }, [
            e.createElementVNode("button", {
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-plan__dtab", { on: !b.value }]),
              "aria-selected": !b.value,
              "data-test": "mm-plan-dtab-all",
              onClick: c[4] || (c[4] = (R) => b.value = "")
            }, [
              e.createTextVNode(
                e.toDisplayString(j.$t("全部")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                id,
                e.toDisplayString(d.value.length),
                1
                /* TEXT */
              )
            ], 10, rd),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(Y.value, (R) => (e.openBlock(), e.createElementBlock("button", {
                key: R.key || "-",
                type: "button",
                role: "tab",
                class: e.normalizeClass(["mm-plan__dtab", { on: b.value === (R.key || "-") }]),
                "aria-selected": b.value === (R.key || "-"),
                "data-test": `mm-plan-dtab-${R.key || "none"}`,
                onClick: (M) => b.value = R.key || "-"
              }, [
                e.createTextVNode(
                  e.toDisplayString(R.name),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  dd,
                  e.toDisplayString(R.rows.length),
                  1
                  /* TEXT */
                ),
                g.value && R.warn ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "dot",
                  title: j.$t("这个部门还有没填完的任务")
                }, null, 8, md)) : e.createCommentVNode("v-if", !0)
              ], 10, cd))),
              128
              /* KEYED_FRAGMENT */
            ))
          ], 8, sd)) : e.createCommentVNode("v-if", !0),
          d.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            ud,
            e.toDisplayString(j.$t("AI 没有从决议里拆出任务")),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(oe.value, (R) => (e.openBlock(), e.createElementBlock("section", {
              key: R.key || "-",
              class: "mm-plan__dcard",
              "data-test": `mm-plan-dept-${R.key || "none"}`
            }, [
              e.createElementVNode("header", vd, [
                e.createElementVNode(
                  "span",
                  kd,
                  e.toDisplayString(R.name.slice(0, 1)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(R.name),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  gd,
                  e.toDisplayString(j.$t("{n} 项", { n: R.rows.length })),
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
                R.key ? (e.openBlock(), e.createElementBlock(
                  "span",
                  yd,
                  e.toDisplayString(R.lead),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                g.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-link",
                  "data-test": `mm-plan-add-${R.key || "none"}`,
                  onClick: (M) => T(R.key)
                }, [
                  c[15] || (c[15] = e.createElementVNode(
                    "i",
                    { class: "ri-add-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(j.$t("加一项")),
                    1
                    /* TEXT */
                  )
                ], 8, fd)) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("div", $d, [
                e.createElementVNode(
                  "table",
                  {
                    class: e.normalizeClass(["ss-table mm-plan__table", { edit: g.value }])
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
                      g.value ? (e.openBlock(), e.createElementBlock("col", Nd)) : e.createCommentVNode("v-if", !0)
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
                          e.toDisplayString(j.$t("执行事项")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(j.$t("下发给")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(j.$t("完成时间")),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "th",
                          null,
                          e.toDisplayString(j.$t("交付标准")),
                          1
                          /* TEXT */
                        ),
                        g.value ? (e.openBlock(), e.createElementBlock("th", Vd)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    e.createElementVNode("tbody", null, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(R.rows, (M) => (e.openBlock(), e.createElementBlock("tr", {
                          key: M.x.id,
                          "data-test": `mm-plan-item-${M.i}`
                        }, [
                          e.createElementVNode(
                            "td",
                            bd,
                            e.toDisplayString(M.i + 1),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("td", hd, [
                            g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                              key: 0,
                              "onUpdate:modelValue": (ne) => M.x.title = ne,
                              type: "text",
                              class: "wide",
                              placeholder: j.$t("执行事项"),
                              onInput: c[5] || (c[5] = (ne) => m.value = !0)
                            }, null, 40, _d)), [
                              [e.vModelText, M.x.title]
                            ]) : (e.openBlock(), e.createElementBlock(
                              "span",
                              Bd,
                              e.toDisplayString(M.x.title),
                              1
                              /* TEXT */
                            )),
                            V(M.x.decisionId) ? (e.openBlock(), e.createElementBlock(
                              "small",
                              wd,
                              e.toDisplayString(j.$t("来自决议 {n}", { n: V(M.x.decisionId) })),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("td", Sd, [
                            g.value ? (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              { key: 0 },
                              [
                                e.createCommentVNode(" 不选 = 部门默认下发人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                                e.createVNode(vt, {
                                  "model-value": M.x.assigneeId || "",
                                  people: a.value,
                                  pinned: q(M.x.deptId),
                                  "pinned-label": j.$t("本部门"),
                                  placeholder: D(M.x.deptId) ? D(M.x.deptId).remembered ? j.$t("默认：{name}（上次选的）", { name: D(M.x.deptId).name }) : j.$t("默认：{name}", { name: D(M.x.deptId).name }) : j.$t("选择下发给谁"),
                                  "aria-label": j.$t("下发给"),
                                  clearable: "",
                                  "data-test": `mm-plan-to-${M.i}`,
                                  "onUpdate:modelValue": (ne) => $(M.x, ne)
                                }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                                M.x.deptId && !M.x.assigneeId && !I(M.x.deptId) && a.value.depts.length ? (e.openBlock(), e.createElementBlock(
                                  "small",
                                  Dd,
                                  e.toDisplayString(j.$t("部门没有负责人，请选人")),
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
                                _(M.x) ? (e.openBlock(), e.createElementBlock(
                                  "span",
                                  Cd,
                                  e.toDisplayString(_(M.x)),
                                  1
                                  /* TEXT */
                                )) : M.x.deptId ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 1,
                                  class: "mm-plan__warn",
                                  title: j.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                                }, e.toDisplayString(j.$t("部门没有负责人")), 9, Td)) : (e.openBlock(), e.createElementBlock("span", Id, "-"))
                              ],
                              64
                              /* STABLE_FRAGMENT */
                            ))
                          ]),
                          e.createElementVNode("td", null, [
                            g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                              key: 0,
                              "onUpdate:modelValue": (ne) => M.x.due = ne,
                              type: "date",
                              "data-test": `mm-plan-due-${M.i}`,
                              onChange: c[6] || (c[6] = (ne) => m.value = !0)
                            }, null, 40, Md)), [
                              [e.vModelText, M.x.due]
                            ]) : (e.openBlock(), e.createElementBlock(
                              "span",
                              {
                                key: 1,
                                class: e.normalizeClass(["mm-plan__due", { late: M.x.due && M.x.due < e.unref(B) }])
                              },
                              e.toDisplayString(M.x.due || "-"),
                              3
                              /* TEXT, CLASS */
                            )),
                            g.value && M.x.due && M.x.due < e.unref(B) ? (e.openBlock(), e.createElementBlock(
                              "small",
                              Ad,
                              e.toDisplayString(j.$t("早于今天")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("td", zd, [
                            g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                              key: 0,
                              "onUpdate:modelValue": (ne) => M.x.standard = ne,
                              type: "text",
                              class: "wide",
                              placeholder: j.$t("交付标准"),
                              onInput: c[7] || (c[7] = (ne) => m.value = !0)
                            }, null, 40, jd)), [
                              [e.vModelText, M.x.standard]
                            ]) : (e.openBlock(), e.createElementBlock(
                              "span",
                              Ld,
                              e.toDisplayString(M.x.standard || "-"),
                              1
                              /* TEXT */
                            ))
                          ]),
                          g.value ? (e.openBlock(), e.createElementBlock("td", Fd, [
                            e.createCommentVNode(" 换部门：这一项会挪到对应部门的卡片里 "),
                            e.withDirectives(e.createElementVNode("select", {
                              "onUpdate:modelValue": (ne) => M.x.deptId = ne,
                              "aria-label": j.$t("责任部门"),
                              title: j.$t("换部门"),
                              onChange: c[8] || (c[8] = (ne) => m.value = !0)
                            }, [
                              e.createElementVNode(
                                "option",
                                Od,
                                e.toDisplayString(j.$t("选择部门")),
                                1
                                /* TEXT */
                              ),
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(a.value.depts, (ne) => (e.openBlock(), e.createElementBlock("option", {
                                  key: ne.id,
                                  value: ne.id
                                }, e.toDisplayString(ne.name), 9, Pd))),
                                128
                                /* KEYED_FRAGMENT */
                              ))
                            ], 40, Ud), [
                              [e.vModelSelect, M.x.deptId]
                            ]),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link mm-plan__del",
                              title: j.$t("删除这项任务"),
                              onClick: (ne) => de(M.i)
                            }, [...c[23] || (c[23] = [
                              e.createElementVNode(
                                "i",
                                { class: "ri-delete-bin-line" },
                                null,
                                -1
                                /* CACHED */
                              )
                            ])], 8, Rd)
                          ])) : e.createCommentVNode("v-if", !0)
                        ], 8, Ed))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ])
                  ],
                  2
                  /* CLASS */
                )
              ])
            ], 8, pd))),
            128
            /* KEYED_FRAGMENT */
          )),
          g.value && W.value.length && N.value ? (e.openBlock(), e.createElementBlock("ul", qd, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(W.value, (R) => (e.openBlock(), e.createElementBlock(
                "li",
                { key: R },
                e.toDisplayString(R),
                1
                /* TEXT */
              ))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : e.createCommentVNode("v-if", !0),
          g.value ? (e.openBlock(), e.createElementBlock("div", Hd, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: c[9] || (c[9] = (R) => T(b.value && b.value !== "-" ? b.value : ""))
            }, [
              c[24] || (c[24] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(j.$t("添加任务")),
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
              onClick: c[10] || (c[10] = (R) => ee())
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
                e.toDisplayString(j.$t("保存修改")),
                1
                /* TEXT */
              )
            ], 8, Kd)) : e.createCommentVNode("v-if", !0),
            m.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!y.value,
              onClick: E
            }, e.toDisplayString(j.$t("放弃修改")), 9, Wd)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!y.value,
              "data-test": "mm-plan-confirm",
              onClick: U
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
                e.toDisplayString(j.$t("确认方案并下发")),
                1
                /* TEXT */
              )
            ], 8, Gd)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Wc,
        e.toDisplayString(j.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      h.value ? (e.openBlock(), e.createElementBlock("p", xd, [
        c[26] || (c[26] = e.createElementVNode(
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
    ]));
  }
}), Jd = /* @__PURE__ */ pe(Yd, [["__scopeId", "data-v-c08a4664"]]), Qd = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, Xd = {
  key: 0,
  class: "ss-note danger"
}, Zd = {
  key: 1,
  class: "ss-note"
}, em = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, tm = { class: "mm-dt__titlerow" }, lm = { class: "mm-steps" }, nm = ["data-test"], am = {
  key: 0,
  class: "mm-dt__procline"
}, om = { class: "mm-dt__procbar" }, sm = { class: "mm-dt__inforow" }, rm = { class: "mm-dt__info" }, im = { key: 0 }, cm = {
  class: "mm-dt__people",
  "data-test": "mm-meeting-attendees"
}, dm = { class: "mm-dt__plabel" }, mm = { key: 0 }, um = ["aria-label"], pm = ["title"], vm = ["title"], km = {
  key: 0,
  class: "ss-note warn"
}, gm = { class: "mm-banner__icon" }, ym = { class: "mm-banner__text" }, fm = { key: 0 }, $m = {
  key: 0,
  class: "mm-banner__ops"
}, Nm = ["disabled", "data-test", "onClick"], Vm = {
  key: 0,
  class: "ri-loader-4-line spin"
}, Em = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, bm = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, hm = {
  key: 5,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, _m = {
  key: 6,
  class: "ss-note",
  role: "status",
  "aria-live": "polite",
  "data-test": "mm-busy-note"
}, Bm = {
  key: 7,
  class: "ss-note danger"
}, wm = {
  class: "mm-dt__tabs",
  role: "tablist"
}, Sm = ["aria-selected", "data-test", "onClick"], Dm = {
  key: 0,
  class: "mm-dt__extra"
}, Cm = { class: "mm-dt__grid" }, Tm = { class: "mm-dt__main" }, Im = { class: "mm-dt__sub" }, Mm = {
  key: 0,
  class: "ss-muted"
}, Am = {
  key: 0,
  class: "mm-dt__empty"
}, zm = {
  key: 1,
  class: "ss-table-wrap"
}, jm = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, Lm = { class: "num" }, Fm = ["data-test"], Um = { class: "mm-person" }, Om = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, Pm = { class: "num" }, Rm = ["title"], qm = {
  key: 1,
  class: "ss-chip ok"
}, Hm = ["title"], Km = {
  key: 3,
  class: "ss-chip warn"
}, Wm = {
  key: 4,
  class: "mm-dt__note"
}, Gm = {
  key: 5,
  class: "mm-dt__note"
}, xm = {
  key: 6,
  class: "mm-dt__proxy"
}, Ym = ["disabled", "data-test", "onClick"], Jm = ["disabled", "data-test", "onClick"], Qm = {
  key: 2,
  class: "ss-muted"
}, Xm = { class: "mm-dt__sub mm-dt__sub--gap" }, Zm = {
  key: 3,
  class: "mm-dt__empty"
}, eu = { class: "mm-dt__sub" }, tu = ["disabled"], lu = ["disabled"], nu = ["disabled", "title"], au = {
  key: 0,
  class: "mm-dt__empty"
}, ou = {
  key: 1,
  class: "ss-table-wrap"
}, su = { class: "ss-table" }, ru = { class: "num" }, iu = { class: "num" }, cu = ["disabled", "data-test", "onClick"], du = {
  key: 1,
  class: "ss-muted"
}, mu = { class: "mm-dt__sub" }, uu = {
  key: 0,
  class: "ss-muted"
}, pu = ["disabled"], vu = {
  key: 2,
  class: "ss-note danger"
}, ku = {
  key: 3,
  class: "mm-dt__empty"
}, gu = {
  key: 4,
  class: "mm-log"
}, yu = {
  key: 0,
  class: "mm-dt__empty"
}, fu = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, $u = ["onClick"], Nu = { class: "mm-tasks__main" }, Vu = { class: "mm-tasks__bar" }, Eu = { class: "mm-tasks__pct" }, bu = {
  key: 0,
  class: "ss-chip bad"
}, ml = 12, hu = /* @__PURE__ */ e.defineComponent({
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
    e.watch(r, (k) => {
      if (y && clearInterval(y), y = null, f.value = 0, !k) return;
      const S = Date.now();
      y = setInterval(() => {
        f.value = Math.floor((Date.now() - S) / 1e3);
      }, 1e3);
    });
    const h = e.computed(() => {
      const k = r.value ? N[r.value] : "";
      return k && f.value >= 2 ? t.t("{text}…已等 {n} 秒", { text: k, n: f.value }) : "";
    }), B = e.ref("minutes"), p = e.ref(""), v = e.ref(0), g = e.ref(null), F = e.ref(Date.now()), z = e.ref(0), w = e.computed(() => o.value?.meeting), D = e.computed(() => ke.value?.me?.person?.id), I = e.computed(() => ke.value?.settings?.confirmTimeoutHours ?? 24), q = e.computed(() => ql(w.value.status)), _ = e.computed(() => _t[w.value.status] || "muted"), $ = e.computed(() => {
      const k = w.value.status;
      return k === "pending_confirm" && o.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: o.value.confirm.done, b: o.value.confirm.total }) : Tt[k];
    }), V = e.computed(() => g.value?.stage || w.value.process?.stage || "extract"), E = e.computed(() => Math.max(0, Math.min(100, Math.round(g.value?.progress ?? w.value.process?.progress ?? 0)))), A = e.computed(() => w.value.confirmations.find((k) => k.personId === D.value)), K = e.computed(() => w.value.files.some((k) => (k.kind === "audio" || k.kind === "video") && !!k.path)), J = e.computed(() => !!o.value?.my.isHost && o.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(w.value.status) && K.value), W = (k) => k && o.value?.names[k]?.name || "", T = e.computed(() => {
      const k = [...new Set(w.value.files.map((S) => S.kind))].map((S) => Xt[S]).join(" / ");
      return k ? `${jt[w.value.source]} ${k}` : jt[w.value.source];
    }), b = e.computed(() => {
      const k = w.value.attendeeIds;
      return [...k.filter((S) => S === w.value.hostId), ...k.filter((S) => S !== w.value.hostId)];
    }), Y = e.computed(() => b.value.length > ml ? b.value.slice(0, ml - 1) : b.value), oe = e.computed(() => b.value.slice(Y.value.length)), de = e.computed(() => {
      const k = o.value?.confirm;
      return k?.total ? k.done >= k.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: k.done, b: k.total }) : "";
    });
    function ie(k) {
      return !!o.value?.my.isHost && o.value.projectStatus === "active" && w.value.status === "pending_confirm" && k.status === "pending" && !!o.value.names[k.personId]?.left;
    }
    const ee = e.computed(() => {
      const k = o.value;
      if (!k?.my.isHost || k.projectStatus !== "active" || k.meeting.status !== "pending_confirm") return "";
      const S = k.meeting.confirmations.filter((G) => G.status === "pending" && k.names[G.personId]?.left).map((G) => W(G.personId));
      return S.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: S.join(t.t("、")) }) : "";
    }), U = e.computed(() => {
      const k = o.value, S = k?.disputes || 0;
      return !S || !k ? "" : k.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: S }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: S });
    }), j = e.computed(() => {
      const k = o.value?.meeting.process;
      return !k?.restoredAt || o.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: be(k.error, t.t("未知原因")) });
    });
    function c(k) {
      return w.value.segments.filter((S) => Ye(w.value, S.speakerLabel) === k).length;
    }
    function R(k) {
      return k.objection ? "warn" : k.status === "done" ? "ok" : k.status === "cancelled" ? "muted" : k.status === "to_accept" ? "brand" : "muted";
    }
    const M = e.computed(() => {
      if (!o.value) return [];
      const k = o.value.confirm, S = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: k?.total ? `${k.done}/${k.total}` : "" },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (w.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(w.value.status)) && S.push({ key: "plan", title: t.t("执行方案") }), (w.value.status === "dispatched" || o.value?.tasks.length) && S.push({ key: "tasks", title: t.t("关联任务"), extra: o.value?.tasks.length ? String(o.value.tasks.length) : "" }), S;
    });
    e.watch(M, (k) => {
      k.length && !k.some((S) => S.key === B.value) && (B.value = "minutes");
    });
    const ne = e.ref(!1), Q = e.computed(() => !!o.value && o.value.my.isHost && o.value.projectStatus === "active" && (o.value.meeting.status === "pending_confirm" || o.value.meeting.status === "pending_review"));
    e.watch(() => o.value?.meeting.status, (k, S) => {
      !ne.value || !S || k === S || (S === "pending_assign" || !(k === "pending_confirm" || k === "pending_review")) && (ne.value = !1);
    }), e.watch(() => i.meetingId, () => {
      ne.value = !1;
    });
    const L = e.computed(() => {
      const k = C.value;
      return !k || !Q.value ? k : { ...k, actions: [...k.actions, { key: "openSpeakers", label: t.t("更正发言人"), kind: "plain" }] };
    }), C = e.computed(() => {
      const k = o.value;
      if (!k) return null;
      const S = k.meeting, G = k.my, ue = W(S.hostId), De = k.projectStatus !== "active", O = (ce, ve, Ee = "primary") => De ? [] : [{ key: ce, label: ve, kind: Ee }], Z = (ce, ve) => ({ tone: "muted", icon: "ri-time-line", title: ce, desc: ve, actions: [] });
      switch (S.status) {
        case "pending_upload":
          return G.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: O("pick", t.t("选择文件")) } : Z(t.t("等待主持人 {name} 上传会议文件", { name: ue }));
        case "processing": {
          const ce = k.queue?.ahead || 0, ve = G.isHost && k.can?.cancel ? O("cancel", t.t("取消处理"), "plain") : [];
          return S.process?.queued || ce > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, ce) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: ve } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: ot[V.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: ve };
        }
        case "failed":
          return G.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: be(S.process?.error), actions: O("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: ue }), desc: be(S.process?.error), actions: [] };
        case "pending_assign": {
          const ce = S.speakers.filter((ve) => !ve.personId && !ve.kind).length;
          return G.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ce }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: O("openSpeakers", t.t("指认发言人")) } : Z(t.t("等待主持人 {name} 指认发言人", { name: ue }));
        }
        case "pending_confirm": {
          const ce = k.confirm;
          if (A.value?.status === "pending") {
            const ve = S.segments.filter((qe) => G.myLabels.includes(qe.speakerLabel) || Ye(S, qe.speakerLabel) === D.value).length, Ee = A.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: A.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: Ee ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: ve }), desc: Ee || t.t("在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」"), actions: O("confirm", t.t("确认我的发言")) };
          }
          return A.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ce.done, b: ce.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ce.done, b: ce.total }), desc: G.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: B.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return G.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: k.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: O("approve", t.t("审核通过")) } : Z(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: ue }));
        case "finalized":
          return G.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: S.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: S.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: De ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : Z(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: ue }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: S.finalizedAt ? t.t("纪要于 {t} 定稿", { t: Oe(S.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return G.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: B.value === "plan" ? [] : O("goPlan", t.t("去指定")) } : Z(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: ue }));
        case "plan_confirm":
          return G.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: B.value === "plan" ? [] : O("goPlan", t.t("去确认方案")) } : Z(t.t("等待任务负责人 {name} 确认方案", { name: (S.plan?.ownerIds?.length ? S.plan.ownerIds : S.plan?.ownerId ? [S.plan.ownerId] : []).map((ce) => W(ce)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: k.tasks.length || S.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: B.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function x() {
      const k = i.meetingId;
      try {
        const S = await ae("meeting.get", { id: k });
        if (k !== i.meetingId) return;
        o.value = S, m.value = "", S?.meeting?.status !== "processing" && (g.value = null);
      } catch (S) {
        m.value = se.errorMessage(S);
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
    async function he(k) {
      if (!(!o.value || r.value)) {
        r.value = "exportAudio", m.value = "";
        try {
          const S = await ae("meeting.exportAudio", { id: o.value.meeting.id, ...k ? { fileId: k } : {} });
          S && a.success(t.t("已导出：{name}", { name: S.name }));
        } catch (S) {
          m.value = se.errorMessage(S), a.error(se.errorMessage(S));
        } finally {
          r.value = "";
        }
      }
    }
    async function Ve(k) {
      r.value = "approve", m.value = "", B.value = "minutes";
      try {
        const S = await ae("meeting.minutes.reorganize", { id: k });
        a.success(S?.note || t.t("纪要已重新整理，请核对后再审核通过")), await x(), u("changed");
      } catch (S) {
        m.value = se.errorMessage(S), a.error(se.errorMessage(S));
      } finally {
        r.value = "";
      }
    }
    async function Se(k) {
      if (k === "goPlan") {
        B.value = "plan";
        return;
      }
      if (k === "goTasks") {
        B.value = "tasks";
        return;
      }
      if (k === "openSpeakers") {
        ne.value = !0;
        return;
      }
      if (k === "goConfirm") {
        Be("confirm");
        return;
      }
      if (!o.value || r.value) return;
      const S = o.value.meeting.id, G = o.value.my.confirmRev;
      if (k === "approve") {
        if (o.value.meeting.minutesStale) {
          const ue = await To();
          if (ue === null) return;
          if (ue === "reorganize") {
            await Ve(S);
            return;
          }
        } else if (!await He(t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) return;
      }
      if (!(k === "none" && !await He(t.t("确定无需生成任务？会议将直接结束。"))) && !(k === "reprocess" && !await He(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(k === "cancel" && !await He(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        r.value = k, m.value = "";
        try {
          k === "pick" ? await ae("meeting.pickFiles", { id: S }) && a.success(t.t("文件已上传，开始处理")) : k === "retry" ? await ae("meeting.retry", { id: S }) : k === "reprocess" ? (await ae("meeting.reprocess", { id: S }), a.success(t.t("已开始重新转写"))) : k === "cancel" ? (await ae("meeting.process.cancel", { id: S }), a.success(t.t("已取消处理"))) : k === "confirm" ? (await ae("meeting.confirm", { id: S, ...typeof G == "number" ? { rev: G } : {} }), a.success(t.t("已确认你的发言"))) : k === "approve" ? (await ae("meeting.review.approve", { id: S }), a.success(t.t("纪要已定稿，已通知参会人"))) : k === "generate" ? (await ae("meeting.decide", { id: S, decision: "generate" }), a.success(t.t("执行方案已生成，下一步指定任务负责人")), B.value = "plan") : k === "none" && await ae("meeting.decide", { id: S, decision: "none" }), await x(), u("changed");
        } catch (ue) {
          if (m.value = se.errorMessage(ue), a.error(se.errorMessage(ue)), k === "confirm") {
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
    async function ge(k, S) {
      if (!o.value || r.value) return;
      const G = W(k), ue = await d.prompt({
        title: S === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: S === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: G }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: G }),
        confirmLabel: S === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (ue !== null) {
        r.value = "proxy", m.value = "";
        try {
          await ae("meeting.confirm.proxy", { id: o.value.meeting.id, personId: k, mode: S, note: ue.trim() }), a.success(S === "skip" ? t.t("已跳过 {name}", { name: G }) : t.t("已代 {name} 确认", { name: G })), await x(), u("changed");
        } catch (De) {
          m.value = se.errorMessage(De);
        } finally {
          r.value = "";
        }
      }
    }
    let Te = !1, Ie = !1;
    e.watch(() => i.focus?.seq, () => {
      const k = i.focus;
      if (!k) return;
      const S = ["minutes", "confirm", "files", "plan", "tasks"], G = (De) => De === "transcript" ? "confirm" : De && S.includes(De) ? De : null, ue = G(k.tab) ?? G(k.anchor);
      ue && (B.value = ue, Te = !0), k.anchor && !G(k.anchor) && (B.value = "confirm", Te = !0, p.value = k.anchor, v.value = k.seq);
    }, { immediate: !0 }), e.watch(o, (k) => {
      !k || Ie || (Ie = !0, !Te && (B.value = k.meeting.status === "pending_confirm" && A.value?.status === "pending" ? "confirm" : "minutes"));
    }), e.watch(() => i.meetingId, () => {
      Ie = !1, Te = !1;
    });
    function Be(k) {
      B.value = k, Te = !0;
    }
    e.watch(() => rn(o.value, D.value), (k) => {
      k && u("role", k);
    }, { immediate: !0 });
    let we = null;
    e.watch(() => o.value?.meeting.status === "processing", (k) => {
      k && !we && (we = setInterval(() => {
        F.value = Date.now();
      }, 1e3)), !k && we && (clearInterval(we), we = null);
    }, { immediate: !0 });
    let H = null;
    return e.onMounted(() => {
      x(), H = Re((k) => {
        if (k?.type === "changed") {
          (k.scope === "all" || k.scope === "meeting" && (!k.id || k.id === i.meetingId)) && ye();
          return;
        }
        k?.type !== "process" || k.meetingId !== i.meetingId || (g.value = { stage: k.stage, progress: k.progress, text: k.text, at: Date.now() }, F.value = Date.now(), (k.stage === "done" || o.value && o.value.meeting.status !== "processing") && x());
      });
    }), e.onBeforeUnmount(() => {
      H?.(), me && clearTimeout(me), we && clearInterval(we), y && clearInterval(y);
    }), s({ refresh: x }), (k, S) => (e.openBlock(), e.createElementBlock("section", Qd, [
      m.value && !o.value ? (e.openBlock(), e.createElementBlock("p", Xd, [
        S[8] || (S[8] = e.createElementVNode(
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
          e.toDisplayString(k.$t("重试")),
          1
          /* TEXT */
        )
      ])) : o.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Zd, [
        S[9] || (S[9] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(k.$t("正在加载会议…")),
          1
          /* TEXT */
        )
      ])),
      o.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） "),
          e.createElementVNode("div", em, [
            e.createElementVNode("div", tm, [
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
                e.toDisplayString($.value),
                3
                /* TEXT, CLASS */
              ),
              S[11] || (S[11] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", lm, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(gl), (G, ue) => (e.openBlock(), e.createElementBlock("li", {
                    key: G.key,
                    class: e.normalizeClass({ done: ue < q.value || w.value.status === "dispatched" && ue === q.value, cur: ue === q.value && w.value.status !== "dispatched", bad: ue === q.value && w.value.status === "failed" }),
                    "data-test": `mm-step-${G.key}`
                  }, [
                    S[10] || (S[10] = e.createElementVNode(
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
                  ], 10, nm))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            w.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", am, [
              e.createElementVNode("span", om, [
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
                e.toDisplayString(k.$t("处理中 · {stage} {p}%", { stage: e.unref(ot)[V.value], p: E.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("div", sm, [
            e.createElementVNode("p", rm, [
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
                e.toDisplayString(e.unref(Oe)(w.value.time)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.$t("主持人 {name}", { name: W(w.value.hostId) })),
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
              w.value.durationSec ? (e.openBlock(), e.createElementBlock(
                "span",
                im,
                e.toDisplayString(e.unref(Jl)(w.value.durationSec)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 参会人（2026-12-02 从右栏挪到基本信息这一行）：主持人排第一、带圈；多了收成「+N」 "),
            e.createElementVNode("div", cm, [
              e.createElementVNode("span", dm, [
                e.createTextVNode(
                  e.toDisplayString(k.$t("参会人 {n}", { n: w.value.attendeeIds.length })),
                  1
                  /* TEXT */
                ),
                de.value ? (e.openBlock(), e.createElementBlock(
                  "small",
                  mm,
                  " · " + e.toDisplayString(de.value),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", {
                class: "mm-avatars",
                role: "list",
                "aria-label": k.$t("参会人")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Y.value, (G) => (e.openBlock(), e.createElementBlock("span", {
                    key: G,
                    role: "listitem",
                    class: e.normalizeClass(["mm-av sm", { host: G === w.value.hostId }]),
                    style: e.normalizeStyle({ background: e.unref(fe)(W(G)).color }),
                    title: G === w.value.hostId ? k.$t("{name}（主持人）", { name: W(G) }) : W(G)
                  }, e.toDisplayString(e.unref(fe)(W(G)).text), 15, pm))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                oe.value.length ? (e.openBlock(), e.createElementBlock("span", {
                  key: 0,
                  role: "listitem",
                  class: "mm-av sm more",
                  title: oe.value.map((G) => W(G)).join(e.unref(t.t)("、")),
                  "data-test": "mm-meeting-attendees-more"
                }, "+" + e.toDisplayString(oe.value.length), 9, vm)) : e.createCommentVNode("v-if", !0)
              ], 8, um)
            ])
          ]),
          o.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", km, [
            S[12] || (S[12] = e.createElementVNode(
              "i",
              { class: "ri-lock-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(o.value.projectStatus === "archived" ? k.$t("项目已归档，会议只读") : k.$t("项目结项中，会议只读")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 当前环节的操作横幅 "),
          L.value ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              class: e.normalizeClass(["mm-banner", L.value.tone]),
              "data-test": "mm-meeting-banner"
            },
            [
              e.createElementVNode("span", gm, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(L.value.icon)
                  },
                  null,
                  2
                  /* CLASS */
                )
              ]),
              e.createElementVNode("div", ym, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(L.value.title),
                  1
                  /* TEXT */
                ),
                L.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  fm,
                  e.toDisplayString(L.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              L.value.actions.length ? (e.openBlock(), e.createElementBlock("div", $m, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(L.value.actions, (G) => (e.openBlock(), e.createElementBlock("button", {
                    key: G.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", G.kind]),
                    disabled: !!r.value,
                    "data-test": `mm-action-${G.key}`,
                    onClick: (ue) => Se(G.key)
                  }, [
                    r.value === G.key ? (e.openBlock(), e.createElementBlock("i", Vm)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(G.label),
                      1
                      /* TEXT */
                    )
                  ], 10, Nm))),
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
            onClose: S[0] || (S[0] = (G) => ne.value = !1)
          }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
          j.value ? (e.openBlock(), e.createElementBlock("p", Em, [
            S[13] || (S[13] = e.createElementVNode(
              "i",
              { class: "ri-history-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(j.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          U.value ? (e.openBlock(), e.createElementBlock("p", bm, [
            S[14] || (S[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(U.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          ee.value ? (e.openBlock(), e.createElementBlock("p", hm, [
            S[15] || (S[15] = e.createElementVNode(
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
                onClick: S[1] || (S[1] = (G) => Be("confirm"))
              },
              e.toDisplayString(k.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          h.value ? (e.openBlock(), e.createElementBlock("p", _m, [
            S[16] || (S[16] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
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
          m.value ? (e.openBlock(), e.createElementBlock("p", Bm, [
            S[17] || (S[17] = e.createElementVNode(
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
          e.createElementVNode("nav", wm, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(M.value, (G) => (e.openBlock(), e.createElementBlock("button", {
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
                  Dm,
                  e.toDisplayString(G.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, Sm))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Cm, [
            e.createElementVNode("div", Tm, [
              e.createCommentVNode(" 纪要内容 "),
              B.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  w.value.status === "pending_upload" || w.value.status === "processing" || w.value.status === "failed" ? (e.openBlock(), e.createBlock(ss, {
                    key: 0,
                    detail: o.value,
                    live: g.value,
                    now: F.value,
                    "wait-from": z.value,
                    onChanged: re,
                    onLog: S[2] || (S[2] = (G) => B.value = "files"),
                    onWait: S[3] || (S[3] = (G) => z.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  e.createCommentVNode(" 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） "),
                  w.value.segments.length || !["pending_upload", "processing", "failed"].includes(w.value.status) ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createVNode(Lr, {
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
                  e.createElementVNode("div", Im, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(k.$t("确认进度")),
                      1
                      /* TEXT */
                    ),
                    de.value ? (e.openBlock(), e.createElementBlock(
                      "span",
                      Mm,
                      e.toDisplayString(de.value),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  w.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", zm, [
                    e.createElementVNode("table", jm, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(k.$t("发言人")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(k.$t("部门")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            Lm,
                            e.toDisplayString(k.$t("发言段数")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(k.$t("状态")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(k.$t("确认时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(k.$t("催办")),
                            1
                            /* TEXT */
                          )
                        ])
                      ]),
                      e.createElementVNode("tbody", null, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(w.value.confirmations, (G) => (e.openBlock(), e.createElementBlock("tr", {
                            key: G.personId,
                            "data-test": `mm-confirm-${G.personId}`
                          }, [
                            e.createElementVNode("td", null, [
                              e.createElementVNode("span", Um, [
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
                                Om,
                                e.toDisplayString(k.$t("已离职")),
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
                              Pm,
                              e.toDisplayString(c(G.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              G.status === "confirmed" && G.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: k.$t("{name} 于 {t} 操作", { name: W(G.proxy.by), t: e.unref(Oe)(G.proxy.at) })
                              }, e.toDisplayString(G.proxy.mode === "skip" ? k.$t("已跳过（离职）") : k.$t("主持人代确认")), 9, Rm)) : G.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                qm,
                                e.toDisplayString(k.$t("已确认")),
                                1
                                /* TEXT */
                              )) : G.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: G.returnNote || ""
                              }, e.toDisplayString(k.$t("被退回")), 9, Hm)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                Km,
                                e.toDisplayString(k.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              G.returnedAt && G.returnNote && G.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Wm,
                                e.toDisplayString(G.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              G.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Gm,
                                e.toDisplayString(G.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              ie(G) ? (e.openBlock(), e.createElementBlock("span", xm, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!r.value,
                                  "data-test": `mm-proxy-confirm-${G.personId}`,
                                  onClick: (ue) => ge(G.personId, "confirm")
                                }, e.toDisplayString(k.$t("代为确认")), 9, Ym),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!r.value,
                                  "data-test": `mm-proxy-skip-${G.personId}`,
                                  onClick: (ue) => ge(G.personId, "skip")
                                }, e.toDisplayString(k.$t("跳过")), 9, Jm)
                              ])) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(G.confirmedAt ? e.unref(Oe)(G.confirmedAt) : "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(G.remindedAt ? k.$t("已催办 {t}", { t: e.unref(Oe)(G.remindedAt) }) : "-"),
                              1
                              /* TEXT */
                            )
                          ], 8, Fm))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Am,
                    e.toDisplayString(k.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  w.value.confirmations.length ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Qm,
                    e.toDisplayString(k.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: I.value })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("div", Xm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(k.$t("发言")),
                      1
                      /* TEXT */
                    )
                  ]),
                  w.value.segments.length ? (e.openBlock(), e.createBlock(dl, {
                    key: 4,
                    view: "speeches",
                    detail: o.value,
                    anchor: p.value,
                    "anchor-seq": v.value,
                    onChanged: re
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Zm,
                    e.toDisplayString(k.$t("还没有转写内容")),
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
                  e.createElementVNode("div", eu, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(k.$t("上传的文件")),
                      1
                      /* TEXT */
                    ),
                    S[18] || (S[18] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    o.value.my.isHost && o.value.projectStatus === "active" && (w.value.status === "pending_upload" || w.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      onClick: S[4] || (S[4] = (G) => Se("pick"))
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
                        e.toDisplayString(k.$t("上传文件")),
                        1
                        /* TEXT */
                      )
                    ], 8, tu)) : e.createCommentVNode("v-if", !0),
                    K.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      "data-test": "mm-files-export-audio",
                      onClick: S[5] || (S[5] = (G) => he())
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
                        e.toDisplayString(k.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, lu)) : e.createCommentVNode("v-if", !0),
                    J.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      "data-test": "mm-reprocess",
                      title: k.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: S[6] || (S[6] = (G) => Se("reprocess"))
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
                        e.toDisplayString(k.$t("用当前模型重新转写")),
                        1
                        /* TEXT */
                      )
                    ], 8, nu)) : e.createCommentVNode("v-if", !0)
                  ]),
                  w.value.files.length ? (e.openBlock(), e.createElementBlock("div", ou, [
                    e.createElementVNode("table", su, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(k.$t("文件")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(k.$t("类型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            ru,
                            e.toDisplayString(k.$t("大小")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(k.$t("上传时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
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
                          e.renderList(w.value.files, (G) => (e.openBlock(), e.createElementBlock("tr", {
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
                              iu,
                              e.toDisplayString(e.unref(Yl)(G.size)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Oe)(G.uploadedAt)),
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
                              }, e.toDisplayString(k.$t("导出")), 9, cu)) : (e.openBlock(), e.createElementBlock("span", du, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    au,
                    e.toDisplayString(k.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", mu, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(k.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    w.value.process ? (e.openBlock(), e.createElementBlock("span", uu, [
                      e.createTextVNode(
                        e.toDisplayString(k.$t("{stage} · {p}%", { stage: e.unref(ot)[w.value.process.stage], p: Math.round(w.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      w.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(k.$t("完成于 {t}", { t: e.unref(Oe)(w.value.process.finishedAt) })),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0),
                    S[19] || (S[19] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    o.value.my.isHost && o.value.projectStatus === "active" && w.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm primary",
                      disabled: !!r.value,
                      "data-test": "mm-files-retry",
                      onClick: S[7] || (S[7] = (G) => Se("retry"))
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
                        e.toDisplayString(k.$t("重试")),
                        1
                        /* TEXT */
                      )
                    ], 8, pu)) : e.createCommentVNode("v-if", !0)
                  ]),
                  w.value.process?.error ? (e.openBlock(), e.createElementBlock("p", vu, [
                    S[20] || (S[20] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(be)(w.value.process.error, k.$t("处理失败"))),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  w.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", gu, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(w.value.process.log, (G, ue) => (e.openBlock(), e.createElementBlock("li", { key: ue }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Oe)(G.at)),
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
                    ku,
                    e.toDisplayString(k.$t("还没有处理记录")),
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
                  e.createVNode(Jd, {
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
                  o.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", fu, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o.value.tasks, (G) => (e.openBlock(), e.createElementBlock("li", {
                        key: G.id,
                        onClick: (ue) => e.unref(Ce)({ kind: "task", id: G.id })
                      }, [
                        e.createElementVNode("div", Nu, [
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
                            e.toDisplayString(G.deptName) + " · " + e.toDisplayString(G.assigneeName) + " · " + e.toDisplayString(k.$t("截止 {d}", { d: G.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", Vu, [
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
                          Eu,
                          e.toDisplayString(Math.round(G.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        G.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          bu,
                          e.toDisplayString(k.$t("逾期 {n} 天", { n: G.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", R(G)])
                          },
                          e.toDisplayString(e.unref(yl)(G.objection) || e.unref(st)[G.status]),
                          3
                          /* TEXT, CLASS */
                        ),
                        S[21] || (S[21] = e.createElementVNode(
                          "i",
                          {
                            class: "ri-arrow-right-s-line",
                            "aria-hidden": "true"
                          },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, $u))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    yu,
                    e.toDisplayString(k.$t("这场会议还没有派发任务")),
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
}), _u = /* @__PURE__ */ pe(hu, [["__scopeId", "data-v-6d1a258d"]]), Bu = ["aria-label"], wu = { class: "mm-cd" }, Su = { class: "mm-cd__head" }, Du = ["title"], Cu = { class: "mm-cd__body" }, Tu = {
  key: 0,
  class: "ss-note danger"
}, Iu = {
  key: 1,
  class: "ss-note warn"
}, Mu = { class: "ss-field" }, Au = { value: "" }, zu = ["value"], ju = { class: "ss-field" }, Lu = ["placeholder"], Fu = { class: "mm-cd__row" }, Uu = { class: "ss-field" }, Ou = { class: "ss-field" }, Pu = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, Ru = ["aria-checked", "data-test", "onClick"], qu = { class: "ss-field" }, Hu = { class: "ss-muted" }, Ku = { class: "ss-field" }, Wu = { class: "ss-muted" }, Gu = {
  key: 0,
  class: "mm-cd__chips"
}, xu = ["title", "onClick"], Yu = { class: "mm-cd__picker" }, Ju = { class: "mm-cd__search" }, Qu = ["placeholder"], Xu = { class: "mm-cd__groups" }, Zu = { class: "mm-cd__ghead" }, ep = ["onClick"], tp = ["data-test"], lp = ["checked", "disabled", "onChange"], np = {
  key: 0,
  class: "mm-cd__none"
}, ap = { class: "ss-muted" }, op = {
  key: 2,
  class: "ss-note danger"
}, sp = { class: "mm-cd__foot" }, rp = { class: "ss-muted" }, ip = ["disabled"], cp = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = ["offline", "tencent", "zoom"], a = $e.useNotificationStore(), d = e.ref([]), o = e.ref({ depts: [], people: [] }), m = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(!1), y = e.ref(""), h = e.ref(/* @__PURE__ */ new Set());
    function B() {
      const _ = /* @__PURE__ */ new Date();
      return _.setMinutes(0, 0, 0), _.setHours(_.getHours() + 1), _.getTime();
    }
    const p = e.reactive({
      projectId: n.projectId || "",
      title: "",
      time: Gl(B()),
      source: "offline",
      hostId: ke.value?.me?.person?.id || ""
    }), v = e.computed(() => Nl(o.value, y.value)), g = e.computed(() => {
      const _ = new Set(h.value);
      return p.hostId && _.add(p.hostId), o.value.people.filter(($) => _.has($.id));
    }), F = e.computed(() => g.value.length);
    function z(_) {
      if (_ === p.hostId) return;
      const $ = new Set(h.value);
      $.has(_) ? $.delete(_) : $.add(_), h.value = $;
    }
    function w(_) {
      const $ = new Set(h.value), V = _.every((E) => $.has(E.id));
      for (const E of _)
        E.id !== p.hostId && (V ? $.delete(E.id) : $.add(E.id));
      h.value = $;
    }
    function D() {
      f.value || i("close");
    }
    function I(_) {
      _.key === "Escape" && D();
    }
    async function q() {
      if (f.value) return;
      N.value = "";
      const _ = xl(p.time);
      if (!p.projectId) {
        N.value = t.t("请选择所属项目");
        return;
      }
      if (!p.title.trim()) {
        N.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(_)) {
        N.value = t.t("请填写会议时间");
        return;
      }
      if (!p.hostId) {
        N.value = t.t("请选择主持人");
        return;
      }
      const $ = [.../* @__PURE__ */ new Set([p.hostId, ...h.value])];
      if ($.length < 2) {
        N.value = t.t("请至少再选一位参会人");
        return;
      }
      f.value = !0;
      try {
        const V = await ae("meeting.create", {
          projectId: p.projectId,
          title: p.title.trim(),
          time: _,
          source: p.source,
          hostId: p.hostId,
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
      document.addEventListener("keydown", I);
      try {
        const [_, $] = await Promise.all([
          ae("project.list", { status: "active" }),
          Je()
        ]);
        d.value = (Array.isArray(_) ? _ : []).filter((V) => !V.status || V.status === "active"), o.value = $, !p.projectId && d.value.length === 1 && (p.projectId = d.value[0].id);
      } catch (_) {
        r.value = se.errorMessage(_);
      } finally {
        m.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", I)), (_, $) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": _.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(D, ["self"])
      }, [
        e.createElementVNode("section", wu, [
          e.createElementVNode("header", Su, [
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
              onClick: D
            }, [...$[5] || ($[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Du)
          ]),
          e.createElementVNode("div", Cu, [
            r.value ? (e.openBlock(), e.createElementBlock("p", Tu, [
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
            ])) : m.value && !d.value.length ? (e.openBlock(), e.createElementBlock("p", Iu, [
              $[7] || ($[7] = e.createElementVNode(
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
            e.createElementVNode("label", Mu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(_.$t("所属项目")) + " ",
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
                    Au,
                    e.toDisplayString(_.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(d.value, (V) => (e.openBlock(), e.createElementBlock("option", {
                      key: V.id,
                      value: V.id
                    }, e.toDisplayString(V.name), 9, zu))),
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
            e.createElementVNode("label", ju, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(_.$t("会议主题")) + " ",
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
                placeholder: _.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, Lu), [
                [e.vModelText, p.title]
              ])
            ]),
            e.createElementVNode("div", Fu, [
              e.createElementVNode("label", Uu, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(_.$t("会议时间")) + " ",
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
              e.createElementVNode("div", Ou, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(_.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Pu, [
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
                    }, e.toDisplayString(e.unref(jt)[V]), 11, Ru)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", qu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(_.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  Hu,
                  e.toDisplayString(_.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(vt, {
                modelValue: p.hostId,
                "onUpdate:modelValue": $[3] || ($[3] = (V) => p.hostId = V),
                people: o.value,
                "aria-label": _.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", Ku, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(_.$t("参会人")) + " ",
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
                  Wu,
                  e.toDisplayString(_.$t("已选 {n} 人（主持人自动参会）", { n: F.value })),
                  1
                  /* TEXT */
                )
              ]),
              g.value.length ? (e.openBlock(), e.createElementBlock("div", Gu, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(g.value, (V) => (e.openBlock(), e.createElementBlock("span", {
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
                      title: _.$t("移除"),
                      onClick: (E) => z(V.id)
                    }, [...$[12] || ($[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, xu)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Yu, [
                e.createElementVNode("label", Ju, [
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
                    placeholder: _.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Qu), [
                    [e.vModelText, y.value]
                  ])
                ]),
                e.createElementVNode("div", Xu, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v.value, (V) => (e.openBlock(), e.createElementBlock("div", {
                      key: V.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", Zu, [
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
                        }, e.toDisplayString(V.people.every((E) => h.value.has(E.id)) ? _.$t("取消全选") : _.$t("全选")), 9, ep)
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
                            checked: h.value.has(E.id) || E.id === p.hostId,
                            disabled: E.id === p.hostId,
                            onChange: (A) => z(E.id)
                          }, null, 40, lp),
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
                        ], 8, tp))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  m.value && !v.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    np,
                    e.toDisplayString(y.value.trim() ? _.$t("没有找到这个人") : _.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", ap, [
                $[15] || ($[15] = e.createElementVNode(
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
            N.value ? (e.openBlock(), e.createElementBlock("p", op, [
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
          e.createElementVNode("footer", sp, [
            e.createElementVNode(
              "span",
              rp,
              e.toDisplayString(_.$t("创建后在会议详情里上传录音、录屏或文字记录")),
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
                onClick: D
              },
              e.toDisplayString(_.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: f.value,
              "data-test": "mm-create-submit",
              onClick: q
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
                e.toDisplayString(_.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, ip)
          ])
        ])
      ], 8, Bu)
    ]));
  }
}), dp = /* @__PURE__ */ pe(cp, [["__scopeId", "data-v-020d76f8"]]), mp = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, up = { class: "mm-meetings__head" }, pp = { class: "mm-search" }, vp = ["placeholder"], kp = {
  key: 0,
  class: "ss-note danger"
}, gp = {
  class: "mm-mlist",
  "data-test": "mm-meeting-list-pane"
}, yp = { class: "mm-chips" }, fp = ["data-test", "onClick"], $p = {
  key: 0,
  class: "mm-mlist__state"
}, Np = {
  key: 1,
  class: "mm-mlist__empty"
}, Vp = {
  key: 0,
  class: "mm-mlist__group"
}, Ep = ["data-test", "onClick", "onKeydown"], bp = { class: "mm-mcard__title" }, hp = { class: "mm-mcard__name" }, _p = ["title"], Bp = ["disabled", "title", "aria-label", "data-test", "onClick"], wp = { class: "mm-mcard__meta" }, Sp = {
  key: 1,
  class: "mm-placeholder"
}, Dp = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], u = n, a = $e.useNotificationStore(), d = e.ref("all"), o = e.ref(""), m = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(!1), y = e.ref(At.value), h = e.ref(null), B = e.ref(null), p = e.reactive({ all: [], todo: [], processing: [], final: [] }), v = e.ref(null), { paneStyle: g } = Vl(v), F = e.computed(() => ({ all: p.all.length, todo: p.todo.length, processing: p.processing.length, final: p.final.length })), z = e.computed(() => p[d.value]), w = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: z.value.filter((J) => J.needsMe) },
      { key: "other", title: t.t("其他"), items: z.value.filter((J) => !J.needsMe) }
    ]);
    let D = 0, I = "";
    async function q() {
      const J = ++D;
      m.value = !0;
      try {
        const W = o.value.trim(), T = await Promise.all(i.map((Y) => ae("meeting.list", { filter: Y.key, ...W ? { q: W } : {} })));
        if (J !== D) return;
        i.forEach((Y, oe) => {
          p[Y.key] = Array.isArray(T[oe]) ? T[oe] : [];
        }), N.value = "";
        const b = !p.all.some((Y) => Y.id === y.value) && !W && y.value !== I;
        if (!y.value || b) {
          const Y = p.all.find((oe) => oe.needsMe) || p.all[0];
          Y ? $(Y.id) : y.value = "";
        }
      } catch (W) {
        J === D && (N.value = se.errorMessage(W));
      } finally {
        J === D && (m.value = !1);
      }
    }
    async function _() {
      await Promise.all([q(), B.value?.refresh?.()]);
    }
    function $(J) {
      J !== y.value && (h.value = null), y.value = J, At.value = J;
    }
    e.watch(y, (J) => {
      J || u("role", "");
    });
    function V(J) {
      f.value = !1, d.value = "all", o.value = "", $(J), q();
    }
    async function E(J) {
      if (r.value) return;
      const W = J.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: J.title, n: J.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: J.title });
      if (await He(W, { danger: !0, okText: t.t("删除") })) {
        r.value = J.id;
        try {
          await ae("meeting.delete", { id: J.id }), y.value === J.id && (y.value = "", At.value = ""), I === J.id && (I = ""), a.success(t.t("已删除会议")), await Promise.all([q(), _e().catch(() => {
          })]);
        } catch (T) {
          const b = se.errorMessage(T);
          N.value = b, a.error(b);
        } finally {
          r.value = "";
        }
      }
    }
    function A() {
      const J = Ue.value;
      J.tab !== "meetings" || !J.link || J.link.kind !== "meeting" && J.link.kind !== "meeting_plan" || (p.all.some((W) => W.id === J.link.id) || (d.value = "all", o.value = ""), I = J.link.id, $(J.link.id), h.value = { tab: J.link.kind === "meeting_plan" ? "plan" : void 0, anchor: J.link.anchor, seq: J.seq });
    }
    e.watch(() => Ue.value.seq, A);
    let K = null;
    return e.watch(o, () => {
      K && clearTimeout(K), K = setTimeout(() => {
        K = null, q();
      }, 250);
    }), e.onMounted(() => {
      A(), Qt.value && (Qt.value = !1, f.value = !0), q();
    }), e.onBeforeUnmount(() => {
      K && clearTimeout(K);
    }), s({ refresh: _ }), (J, W) => (e.openBlock(), e.createElementBlock("div", mp, [
      e.createElementVNode("header", up, [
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
        e.createElementVNode("label", pp, [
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
            "onUpdate:modelValue": W[0] || (W[0] = (T) => o.value = T),
            type: "search",
            placeholder: J.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, vp), [
            [e.vModelText, o.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: W[1] || (W[1] = (T) => f.value = !0)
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
      N.value ? (e.openBlock(), e.createElementBlock("p", kp, [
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
            onClick: _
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
          ref: v,
          class: "mm-meetings__grid",
          style: e.normalizeStyle(e.unref(g))
        },
        [
          e.createElementVNode("aside", gp, [
            e.createElementVNode("div", yp, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (T) => e.createElementVNode("button", {
                  key: T.key,
                  type: "button",
                  class: e.normalizeClass(["mm-chip", { on: d.value === T.key }]),
                  "data-test": `mm-meeting-filter-${T.key}`,
                  onClick: (b) => d.value = T.key
                }, [
                  e.createTextVNode(
                    e.toDisplayString(T.title) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(F.value[T.key]),
                    1
                    /* TEXT */
                  )
                ], 10, fp)),
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            m.value && !p.all.length ? (e.openBlock(), e.createElementBlock("p", $p, [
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
            ])) : z.value.length ? (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 2 },
              e.renderList(w.value, (T) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: T.key
                },
                [
                  T.items.length ? (e.openBlock(), e.createElementBlock("div", Vp, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(T.title),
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
                    e.renderList(T.items, (b) => (e.openBlock(), e.createElementBlock("div", {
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
                      e.createElementVNode("span", bp, [
                        e.createElementVNode(
                          "span",
                          hp,
                          e.toDisplayString(b.title),
                          1
                          /* TEXT */
                        ),
                        b.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "mm-mcard__dot",
                          title: J.$t("需要我处理")
                        }, null, 8, _p)) : e.createCommentVNode("v-if", !0),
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
                        ], 8, Bp)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("span", wp, [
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
                    ], 42, Ep))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              ))),
              128
              /* KEYED_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock("div", Np, [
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
                  onClick: W[2] || (W[2] = (T) => f.value = !0)
                },
                e.toDisplayString(J.$t("新建会议")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]))
          ]),
          y.value ? (e.openBlock(), e.createBlock(_u, {
            key: y.value,
            ref_key: "detailRef",
            ref: B,
            class: "mm-meetings__detail",
            "meeting-id": y.value,
            focus: h.value,
            onChanged: q,
            onRole: W[3] || (W[3] = (T) => u("role", T))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", Sp, [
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
              e.toDisplayString(p.all.length ? J.$t("选择左侧的会议查看详情") : J.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
              1
              /* TEXT */
            )
          ]))
        ],
        4
        /* STYLE */
      ),
      f.value ? (e.openBlock(), e.createBlock(dp, {
        key: 1,
        onClose: W[4] || (W[4] = (T) => f.value = !1),
        onCreated: V
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Cp = /* @__PURE__ */ pe(Dp, [["__scopeId", "data-v-b1d5d294"]]), Tp = ["title"], Ip = { class: "mm-pc__name" }, Mp = { class: "mm-pc__dept" }, Ap = /* @__PURE__ */ e.defineComponent({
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
        Ip,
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
            Mp,
            e.toDisplayString(l.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Tp));
  }
}), rt = /* @__PURE__ */ pe(Ap, [["__scopeId", "data-v-4f4c03f2"]]), zp = {
  class: "mm-tt__head",
  "data-test": "mm-tt-head"
}, jp = { key: 0 }, Lp = {
  key: 0,
  class: "mm-tt__empty"
}, Fp = { class: "mm-tt__title" }, Up = { key: 0 }, Op = { class: "mm-tt__prog" }, Pp = {
  key: 0,
  class: "mm-tt__ops"
}, Rp = ["data-test", "onClick"], qp = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, u = e.computed(() => Hr(n.tasks));
    return (a, d) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        class: e.normalizeClass(["mm-tt", { ops: l.actions }])
      },
      [
        e.createCommentVNode(" 表头：各列可由调用方放筛选（任务页：任务名称 / 部门负责人 / 截止 / 状态） "),
        e.createElementVNode("div", zp, [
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
            jp,
            e.toDisplayString(a.$t("操作")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        u.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "p",
          Lp,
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
              e.createElementVNode("span", Fp, [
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
                    Up,
                    e.toDisplayString(a.$t("逾期 {n} 天", { n: o.overdueDays })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              ),
              e.createElementVNode("span", Op, [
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
              l.actions ? (e.openBlock(), e.createElementBlock("span", Pp, [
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
                ], 8, Rp)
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
}), Hp = /* @__PURE__ */ pe(qp, [["__scopeId", "data-v-6cb6c005"]]), Kp = ["disabled", "aria-expanded", "aria-label", "title", "data-test"], Wp = { class: "mm-fm__k" }, Gp = { class: "mm-fm__v" }, xp = { class: "mm-fm__k" }, Yp = ["data-test"], Jp = ["aria-label", "dir", "data-test"], Qp = {
  key: 0,
  class: "mm-fm-pop__search"
}, Xp = ["placeholder", "aria-label", "data-test"], Zp = ["aria-label"], ev = { key: 0 }, tv = ["aria-selected", "data-test"], lv = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, nv = ["aria-selected", "title", "data-test", "onClick"], av = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, ov = {
  key: 1,
  class: "mm-fm-pop__none"
}, sv = 8, ft = 6, et = 8, rv = /* @__PURE__ */ e.defineComponent({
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
    const i = l, u = n, a = e.ref(!1), d = e.ref(""), o = e.ref(null), m = e.ref(null), r = e.ref(null), N = e.ref("ltr"), f = e.computed(() => i.options ? i.options.find((E) => E.id === i.modelValue) : void 0), y = e.computed(() => i.active !== void 0 ? i.active : !!i.modelValue), h = e.computed(() => i.options ? i.modelValue ? f.value?.label ?? i.modelValue : i.allText || t.t("全部") : i.value || i.allText || t.t("全部")), B = e.computed(() => y.value ? t.t("{label}：{value}", { label: i.label, value: h.value }) : i.label), p = e.computed(() => {
      const E = i.options ?? [], A = d.value.trim();
      return A ? E.filter((K) => bl(K.label, A)) : E;
    }), v = e.computed(() => r.value ? { top: `${r.value.top}px`, left: `${r.value.left}px`, maxHeight: `${r.value.maxH}px` } : { visibility: "hidden", top: "0px", left: "0px" });
    function g() {
      const E = o.value, A = m.value;
      if (!E || !A) return;
      const K = E.getBoundingClientRect(), J = window.innerWidth, W = window.innerHeight, T = A.offsetWidth, b = A.scrollHeight;
      let oe = N.value === "rtl" ? K.right - T : K.left;
      oe = Math.min(Math.max(et, oe), Math.max(et, J - T - et));
      const de = W - K.bottom - ft - et, ie = K.top - ft - et, ee = b > de && ie > de, U = Math.max(120, ee ? ie : de), j = ee ? Math.max(et, K.top - ft - Math.min(b, U)) : K.bottom + ft;
      r.value = { top: Math.round(j), left: Math.round(oe), maxH: Math.floor(U) };
    }
    function F() {
      const E = m.value;
      if (!E) return;
      E.querySelector('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: !0 });
    }
    async function z() {
      a.value || i.disabled || (N.value = o.value?.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(o.value ?? document.body).direction === "rtl" ? "rtl" : "ltr", d.value = "", r.value = null, a.value = !0, u("open"), await e.nextTick(), g(), await e.nextTick(), F(), document.addEventListener("mousedown", I, !0), document.addEventListener("keydown", q, !0), window.addEventListener("resize", g), window.addEventListener("scroll", _, !0));
    }
    function w(E = !0) {
      a.value && (a.value = !1, r.value = null, document.removeEventListener("mousedown", I, !0), document.removeEventListener("keydown", q, !0), window.removeEventListener("resize", g), window.removeEventListener("scroll", _, !0), u("close"), E && o.value?.focus({ preventScroll: !0 }));
    }
    function D() {
      a.value ? w() : z();
    }
    function I(E) {
      const A = E.target;
      A && (m.value?.contains(A) || o.value?.contains(A)) || w(!1);
    }
    function q(E) {
      E.key !== "Escape" || !a.value || (E.preventDefault(), E.stopPropagation(), w());
    }
    function _(E) {
      const A = E.target;
      A && m.value?.contains(A) || g();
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
      const A = [...m.value?.querySelectorAll('[role="option"]') ?? []];
      if (!A.length || E.target?.tagName === "INPUT" && (E.key === "Home" || E.key === "End")) return;
      E.preventDefault();
      const J = A.indexOf(document.activeElement), W = E.key === "Home" ? 0 : E.key === "End" ? A.length - 1 : E.key === "ArrowDown" ? J < 0 ? 0 : Math.min(A.length - 1, J + 1) : J <= 0 ? 0 : J - 1;
      A[W]?.focus();
    }
    return e.watch([p, () => i.value], () => {
      a.value && e.nextTick(g);
    }), e.watch(() => i.disabled, (E) => {
      E && w(!1);
    }), e.onBeforeUnmount(() => w(!1)), s({ close: w, show: z }), (E, A) => (e.openBlock(), e.createElementBlock(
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
          onClick: D
        }, [
          l.variant === "chip" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode(
                "span",
                Wp,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Gp,
                e.toDisplayString(h.value),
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
                xp,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              y.value ? (e.openBlock(), e.createElementBlock("span", {
                key: 0,
                class: "mm-fm__badge",
                "data-test": `${l.dataTest}-value`
              }, e.toDisplayString(h.value), 9, Yp)) : e.createCommentVNode("v-if", !0),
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
        ], 8, Kp),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          a.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            ref_key: "popEl",
            ref: m,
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
                l.options.length > sv ? (e.openBlock(), e.createElementBlock("label", Qp, [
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
                    "onUpdate:modelValue": A[0] || (A[0] = (K) => d.value = K),
                    type: "search",
                    placeholder: E.$t("搜索"),
                    "aria-label": E.$t("搜索"),
                    "data-test": `${l.dataTest}-search`
                  }, null, 8, Xp), [
                    [e.vModelText, d.value]
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  class: "mm-fm-pop__list",
                  role: "listbox",
                  "aria-label": l.label
                }, [
                  d.value.trim() ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("li", ev, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "option",
                      class: e.normalizeClass(["mm-fm-pop__opt", { on: !l.modelValue }]),
                      "aria-selected": !l.modelValue,
                      "data-test": `${l.dataTest}-opt-all`,
                      onClick: A[1] || (A[1] = (K) => $(""))
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.allText || E.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      l.modelValue ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", lv))
                    ], 10, tv)
                  ])),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p.value, (K) => (e.openBlock(), e.createElementBlock("li", {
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
                        l.modelValue === K.id ? (e.openBlock(), e.createElementBlock("i", av)) : e.createCommentVNode("v-if", !0)
                      ], 10, nv)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, Zp),
                d.value.trim() && !p.value.length ? (e.openBlock(), e.createElementBlock(
                  "p",
                  ov,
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
          ], 44, Jp)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), Ge = /* @__PURE__ */ pe(rv, [["__scopeId", "data-v-76f85d7e"]]), iv = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, cv = {
  key: 0,
  class: "ss-note danger"
}, dv = { class: "mm-ob__title" }, mv = { class: "ss-chip" }, uv = { class: "mm-ob__sides" }, pv = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, vv = {
  key: 0,
  class: "strong"
}, kv = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, gv = {
  key: 0,
  class: "strong"
}, yv = {
  key: 1,
  class: "muted"
}, fv = { key: 2 }, $v = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, Nv = { class: "sub" }, Vv = { class: "mm-ob__btns" }, Ev = ["disabled"], bv = ["disabled"], hv = ["disabled"], _v = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, Bv = { class: "sub" }, wv = { class: "mm-ob__btns" }, Sv = ["disabled"], Dv = ["disabled"], Cv = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, Tv = { class: "sub" }, Iv = { class: "mm-ob__btns" }, Mv = ["disabled"], Av = ["disabled"], zv = ["disabled"], jv = {
  key: 3,
  class: "ss-note info"
}, Lv = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, Fv = { class: "ss-muted" }, Uv = { class: "ss-field" }, Ov = { class: "ss-field" }, Pv = { class: "ss-field" }, Rv = { class: "ss-field" }, qv = ["placeholder"], Hv = { class: "ss-actions" }, Kv = ["disabled"], Wv = {
  key: 2,
  class: "ss-empty"
}, Gv = {
  key: 3,
  class: "mm-ob__hist"
}, xv = { class: "ss-chip" }, Yv = { class: "mm-ob__log" }, Jv = {
  key: 0,
  class: "ss-muted"
}, Qv = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, Xv = /* @__PURE__ */ e.defineComponent({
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
    }, a = Me.useDialog(), d = $e.useNotificationStore(), o = e.ref(!1), m = e.ref(""), r = e.ref(""), N = e.ref(""), f = e.reactive({ title: "", standard: "", due: "" }), y = e.computed(() => Xe(n.task) ? n.task.objection : null), h = e.computed(() => Ut(n.names, y.value?.raisedBy, n.task.assigneeName)), B = e.computed(() => {
      const _ = y.value?.review;
      return _ ? _.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), p = e.computed(() => !!(n.can.review || n.can.reply || n.can.escalate || n.can.arbitrate)), v = e.computed(() => {
      const _ = y.value?.stage;
      return _ === "review" ? t.t("等待任务负责人 {name} 复核", { name: n.task.ownerName }) : _ === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: h.value }) : _ === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), g = e.computed(() => [...n.task.objectionHistory ?? []].sort((_, $) => ($.resolvedAt || $.raisedAt) - (_.resolvedAt || _.raisedAt))), F = e.computed(() => Yr(n.task.events));
    e.watch(() => [n.task.id, y.value?.stage], () => {
      r.value = "", m.value = "";
    });
    function z(_) {
      Object.assign(f, Xr(n.task)), N.value = "", r.value = _;
    }
    async function w(_, $, V) {
      o.value = !0, m.value = "";
      try {
        return await ae(_, $), d.success(V), r.value = "", i("changed"), !0;
      } catch (E) {
        return m.value = se.errorMessage(E), !1;
      } finally {
        o.value = !1;
      }
    }
    async function D() {
      const _ = n.task.id, $ = N.value.trim(), V = Qr(f, n.task);
      switch (r.value) {
        case "review_adopt":
          await w("task.objection.review", { id: _, decision: "adopt", note: $, changes: V }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await w("task.objection.review", { id: _, decision: "reject", note: $ }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await w("task.objection.arbitrate", { id: _, decision: "keep", note: $ }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await w("task.objection.arbitrate", { id: _, decision: "adjust", note: $, changes: V }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function I(_) {
      await a.confirm(_ === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await w("task.objection.reply", { id: n.task.id, decision: _ }, _ === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function q(_) {
      const $ = await a.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if ($ === null) return;
      const V = $.trim() || t.t("删除该任务");
      _ === "review" ? await w("task.objection.review", { id: n.task.id, decision: "adopt", note: V, changes: { cancel: !0 } }, t.t("任务已删除")) : await w("task.objection.arbitrate", { id: n.task.id, decision: "adjust", note: V, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (_, $) => (e.openBlock(), e.createElementBlock("div", iv, [
      m.value ? (e.openBlock(), e.createElementBlock("p", cv, [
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
          e.createElementVNode("h4", dv, [
            e.createTextVNode(
              e.toDisplayString(_.$t("当前分歧：{t}", { t: e.unref(Lt)[y.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              mv,
              e.toDisplayString(y.value.kind === "change" ? _.$t("执行中申请变更") : _.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", uv, [
            e.createElementVNode("article", pv, [
              e.createElementVNode("header", null, [
                e.createElementVNode(
                  "i",
                  {
                    class: "av",
                    style: e.normalizeStyle({ background: e.unref(fe)(h.value).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(fe)(h.value).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(h.value),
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
                e.toDisplayString(y.value.reason),
                1
                /* TEXT */
              ),
              y.value.suggestion || y.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", vv, [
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
                      e.toDisplayString(y.value.suggestion ? _.$t("，") : "") + e.toDisplayString(_.$t("建议截止调整为 {d}", { d: e.unref(Rt)(y.value.suggestedDue) })),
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
            e.createElementVNode("article", kv, [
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
                gv,
                e.toDisplayString(y.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                yv,
                e.toDisplayString(_.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              y.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                fv,
                e.toDisplayString(e.unref(nt)(y.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          l.can.review ? (e.openBlock(), e.createElementBlock("section", $v, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(_.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Nv,
              e.toDisplayString(_.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Vv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-reject",
                onClick: $[0] || ($[0] = (V) => z("review_reject"))
              }, e.toDisplayString(_.$t("驳回并说明")), 9, Ev),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adopt",
                onClick: $[1] || ($[1] = (V) => z("review_adopt"))
              }, e.toDisplayString(_.$t("采纳并调整")), 9, bv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-review",
              onClick: $[2] || ($[2] = (V) => q("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(_.$t("更多：删除该任务")) + " ",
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
            ], 8, hv)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          l.can.reply || l.can.escalate ? (e.openBlock(), e.createElementBlock("section", _v, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(_.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Bv,
              e.toDisplayString(_.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", wv, [
              l.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-accept-reject",
                onClick: $[3] || ($[3] = (V) => I("accept"))
              }, e.toDisplayString(_.$t("接受驳回")), 9, Sv)) : e.createCommentVNode("v-if", !0),
              l.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-escalate",
                onClick: $[4] || ($[4] = (V) => I("escalate"))
              }, e.toDisplayString(_.$t("提交裁决")), 9, Dv)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          l.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", Cv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(_.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Tv,
              e.toDisplayString(_.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Iv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-keep",
                onClick: $[5] || ($[5] = (V) => z("arb_keep"))
              }, e.toDisplayString(_.$t("维持原方案")), 9, Mv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adjust",
                onClick: $[6] || ($[6] = (V) => z("arb_adjust"))
              }, e.toDisplayString(_.$t("按异议调整")), 9, Av)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: $[7] || ($[7] = (V) => q("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(_.$t("更多：删除该任务")) + " ",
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
            ], 8, zv)
          ])) : e.createCommentVNode("v-if", !0),
          p.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", jv, [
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
          r.value ? (e.openBlock(), e.createElementBlock("section", Lv, [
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
                  Fv,
                  e.toDisplayString(_.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", Uv, [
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
                e.createElementVNode("label", Ov, [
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
                e.createElementVNode("label", Pv, [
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
            e.createElementVNode("label", Rv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(r.value === "review_reject" ? _.$t("驳回理由") : _.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": $[11] || ($[11] = (V) => N.value = V),
                rows: "3",
                placeholder: r.value === "review_reject" ? _.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, qv), [
                [e.vModelText, N.value]
              ])
            ]),
            e.createElementVNode("div", Hv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: o.value || r.value === "review_reject" && !N.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: D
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
                  e.toDisplayString(_.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, Kv),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: $[12] || ($[12] = (V) => r.value = "")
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
        Wv,
        e.toDisplayString(_.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      g.value.length ? (e.openBlock(), e.createElementBlock("section", Gv, [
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
            e.renderList(g.value, (V) => (e.openBlock(), e.createElementBlock("li", {
              key: V.id
            }, [
              e.createElementVNode(
                "span",
                xv,
                e.toDisplayString(V.kind === "change" ? _.$t("变更申请") : _.$t("异议")) + " · " + e.toDisplayString(e.unref(Lt)[V.target]),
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
                e.toDisplayString(e.unref(Jr)(V.outcome)),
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
      e.createElementVNode("section", Yv, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(_.$t("变更记录")),
          1
          /* TEXT */
        ),
        F.value.length ? (e.openBlock(), e.createElementBlock("ol", Qv, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(F.value, (V, E) => (e.openBlock(), e.createElementBlock("li", { key: E }, [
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
                    e.toDisplayString(e.unref(Ut)(l.names, V.by, V.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(xr)(V)),
                    1
                    /* TEXT */
                  ),
                  V.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(_.$t("：")) + e.toDisplayString(V.note),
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
          Jv,
          e.toDisplayString(_.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Zv = /* @__PURE__ */ pe(Xv, [["__scopeId", "data-v-16692f6c"]]), ek = ["aria-label"], tk = ["aria-label"], lk = {
  key: 0,
  class: "mm-td__loading"
}, nk = {
  key: 1,
  class: "ss-note danger"
}, ak = { class: "mm-td__head" }, ok = { class: "mm-td__meta" }, sk = {
  class: "mm-td__tabs",
  role: "tablist"
}, rk = ["aria-selected", "data-test", "onClick"], ik = ["aria-label"], ck = { class: "mm-td__body" }, dk = {
  key: 0,
  class: "mm-td__dl"
}, mk = { class: "pre" }, uk = { class: "pre" }, pk = { class: "mm-td__prog" }, vk = { class: "mm-td__log" }, kk = {
  key: 0,
  class: "ss-empty"
}, gk = {
  key: 1,
  class: "mm-tl"
}, yk = {
  key: 0,
  class: "mm-tl__note"
}, fk = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, $k = { class: "mm-td__range" }, Nk = { class: "mm-td__status" }, Vk = { class: "mm-tag brand" }, Ek = { class: "ss-field" }, bk = ["placeholder"], hk = { class: "ss-actions" }, _k = ["disabled"], Bk = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, wk = { class: "ss-muted" }, Sk = { class: "ss-field" }, Dk = ["placeholder"], Ck = { class: "ss-actions" }, Tk = ["disabled"], Ik = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, Mk = { class: "ss-muted" }, Ak = ["aria-label"], zk = ["value"], jk = { class: "ss-field" }, Lk = ["placeholder"], Fk = { class: "ss-field" }, Uk = ["placeholder"], Ok = {
  key: 0,
  class: "ss-field"
}, Pk = ["min"], Rk = { class: "ss-actions" }, qk = ["disabled"], Hk = {
  key: 0,
  class: "mm-td__foot"
}, Kk = ["disabled"], Wk = ["disabled"], Gk = ["disabled"], xk = ["disabled"], Yk = ["disabled"], Jk = /* @__PURE__ */ e.defineComponent({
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
    ], a = $e.useNotificationStore(), d = e.ref(null), o = e.ref(!1), m = e.ref(!1), r = e.ref(""), N = e.ref("detail"), f = e.ref(""), y = e.reactive({ percent: 0, note: "" }), h = e.ref(""), B = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), p = e.computed(() => d.value?.task ?? null), v = e.computed(() => d.value?.can ?? {}), g = e.computed(() => !!p.value && Xe(p.value)), F = e.computed(() => !!(v.value.accept || v.value.object || v.value.progress || v.value.complete || v.value.change)), z = e.computed(() => [...p.value?.progressLog ?? []].sort((T, b) => b.at - T.at)), w = e.computed(() => v.value.object ? t.t("提出异议") : t.t("申请变更")), D = (T) => T === "done" ? "ok" : T === "in_progress" ? "brand" : T === "to_accept" ? "warn" : "";
    let I = 0, q = !1;
    e.onBeforeUnmount(() => {
      q = !0;
    });
    async function _(T) {
      const b = n.taskId;
      if (!b) return;
      const Y = ++I;
      o.value = !0, r.value = "";
      try {
        const oe = await ae("task.get", { id: b });
        if (q || Y !== I || b !== n.taskId) return;
        d.value = oe, i("role", ei(oe.task, ke.value?.me.person?.id, oe.project?.ownerId, oe.can)), T && (N.value = Zr(oe.task, oe.can), f.value = "");
      } catch (oe) {
        if (q || Y !== I) return;
        r.value = se.errorMessage(oe), T && (d.value = null);
      } finally {
        !q && Y === I && (o.value = !1);
      }
    }
    e.watch(() => n.taskId, () => {
      d.value = null, f.value = "", r.value = "", _(!0);
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      _(!1);
    });
    function $(T) {
      const b = p.value;
      b && (T === "progress" && Object.assign(y, { percent: Ke(b.percent), note: "" }), T === "complete" && (h.value = ""), T === "raise" && Object.assign(B, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), f.value = T);
    }
    async function V(T, b, Y) {
      if (m.value) return;
      const oe = n.taskId;
      m.value = !0, r.value = "";
      try {
        if (await ae(T, b), q) return;
        a.success(Y), f.value = "", n.taskId === oe ? await E() : i("changed");
      } catch (de) {
        !q && n.taskId === oe && (r.value = se.errorMessage(de));
      } finally {
        q || (m.value = !1);
      }
    }
    async function E() {
      await _(!1), i("changed");
    }
    function A() {
      return V("task.accept", { id: n.taskId }, t.t("已接收任务"));
    }
    function K() {
      const T = Math.max(0, Math.min(100, Math.round(Number(y.percent) || 0)));
      return V("task.progress", { id: n.taskId, percent: T, note: y.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function J() {
      return V("task.complete", { id: n.taskId, note: h.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function W() {
      const T = {
        id: n.taskId,
        target: B.target,
        reason: B.reason.trim(),
        suggestion: B.suggestion.trim()
      };
      return B.target === "time" && B.suggestedDue && (T.suggestedDue = B.suggestedDue), V("task.objection.raise", T, t.t("已提交，等待任务负责人复核")).then(() => {
        r.value || (N.value = "objection");
      });
    }
    return (T, b) => (e.openBlock(), e.createElementBlock("aside", {
      class: e.normalizeClass(["mm-td", { flat: l.inDialog }]),
      "aria-label": T.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": T.$t("关闭"),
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
      ])], 8, tk),
      o.value && !d.value ? (e.openBlock(), e.createElementBlock("p", lk, [
        b[19] || (b[19] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(T.$t("加载中…")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock("p", nk, [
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
      d.value && p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", ak, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(El)(p.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(qr)(p.value)),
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
            e.createElementVNode("p", ok, [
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
                e.toDisplayString(T.$t("任务负责人 {name}", { name: p.value.ownerName })),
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
                    e.toDisplayString(T.$t("截止 {d}", { d: e.unref(Rt)(p.value.due) })),
                    1
                    /* TEXT */
                  ),
                  g.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(T.$t("（处理期间照常计时）")),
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
                        " · " + e.toDisplayString(T.$t("逾期 {n} 天", { n: p.value.overdueDays })),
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
          e.createElementVNode("nav", sk, [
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
                Y.key === "objection" && g.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": T.$t("有处理中的异议")
                }, null, 8, ik)) : e.createCommentVNode("v-if", !0)
              ], 10, rk)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", ck, [
            e.createCommentVNode(" 详情 "),
            N.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", dk, [
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(T.$t("来源会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[1] || (b[1] = (Y) => e.unref(Ce)({ kind: "meeting", id: p.value.meetingId }))
                  },
                  e.toDisplayString(p.value.meetingTitle || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(T.$t("所属项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[2] || (b[2] = (Y) => e.unref(Ce)({ kind: "project", id: p.value.projectId }))
                  },
                  e.toDisplayString(p.value.projectName || "—"),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(T.$t("责任部门")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(rt, {
                  name: p.value.assigneeName,
                  dept: p.value.deptName
                }, null, 8, ["name", "dept"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(T.$t("任务负责人")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", null, [
                e.createVNode(rt, {
                  name: p.value.ownerName
                }, null, 8, ["name"])
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(T.$t("执行事项")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                mk,
                e.toDisplayString(p.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(T.$t("交付标准")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                uk,
                e.toDisplayString(p.value.standard || "—"),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(T.$t("完成时间")),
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
                        e.toDisplayString(T.$t("（逾期 {n} 天）", { n: p.value.overdueDays })),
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
                e.toDisplayString(T.$t("当前进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("dd", pk, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: p.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Ke)(p.value.percent)}%` })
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
                  e.toDisplayString(e.unref(Ke)(p.value.percent)) + "%",
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "dt",
                null,
                e.toDisplayString(T.$t("下发时间")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "dd",
                null,
                e.toDisplayString(e.unref(We)(p.value.createdAt)),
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
                    e.toDisplayString(T.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(We)(p.value.acceptedAt)),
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
                    e.toDisplayString(T.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(We)(p.value.doneAt)),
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
                e.createElementVNode("div", vk, [
                  z.value.length ? (e.openBlock(), e.createElementBlock("ol", gk, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(z.value, (Y, oe) => (e.openBlock(), e.createElementBlock("li", { key: oe }, [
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
                              e.toDisplayString(e.unref(Ut)(d.value.names, Y.by, Y.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(T.$t("更新进度到 {n}%", { n: e.unref(Ke)(Y.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", D(Y.status)])
                              },
                              e.toDisplayString(e.unref(st)[Y.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          Y.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            yk,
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
                    kk,
                    e.toDisplayString(T.$t("还没有进度记录")),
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
                e.createVNode(Zv, {
                  task: p.value,
                  can: d.value.can,
                  names: d.value.names,
                  onChanged: E
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            f.value === "progress" ? (e.openBlock(), e.createElementBlock("section", fk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(T.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", $k, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(T.$t("完成百分比")),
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
              e.createElementVNode("p", Nk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(T.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Vk,
                  e.toDisplayString(e.unref(st).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(p.value.status === "not_started" ? T.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : T.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", Ek, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(T.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": b[5] || (b[5] = (Y) => y.note = Y),
                  rows: "3",
                  placeholder: T.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, bk), [
                  [e.vModelText, y.note]
                ])
              ]),
              e.createElementVNode("div", hk, [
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
                    e.toDisplayString(T.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, _k),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[6] || (b[6] = (Y) => f.value = "")
                  },
                  e.toDisplayString(T.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            f.value === "complete" ? (e.openBlock(), e.createElementBlock("section", Bk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(T.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                wk,
                e.toDisplayString(T.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Sk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(T.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": b[7] || (b[7] = (Y) => h.value = Y),
                  rows: "3",
                  placeholder: T.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, Dk), [
                  [e.vModelText, h.value]
                ])
              ]),
              e.createElementVNode("div", Ck, [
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
                    e.toDisplayString(T.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, Tk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[8] || (b[8] = (Y) => f.value = "")
                  },
                  e.toDisplayString(T.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            f.value === "raise" ? (e.openBlock(), e.createElementBlock("section", Ik, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(w.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Mk,
                e.toDisplayString(T.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: p.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("div", {
                class: "mm-td__radios",
                role: "radiogroup",
                "aria-label": T.$t("分歧点")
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
                      }, null, 8, zk), [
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
              ], 8, Ak),
              e.createElementVNode("label", jk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(T.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": b[10] || (b[10] = (Y) => B.reason = Y),
                  rows: "3",
                  placeholder: T.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, Lk), [
                  [e.vModelText, B.reason]
                ])
              ]),
              e.createElementVNode("label", Fk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(T.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": b[11] || (b[11] = (Y) => B.suggestion = Y),
                  rows: "2",
                  placeholder: T.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, Uk), [
                  [e.vModelText, B.suggestion]
                ])
              ]),
              B.target === "time" ? (e.openBlock(), e.createElementBlock("label", Ok, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(T.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": b[12] || (b[12] = (Y) => B.suggestedDue = Y),
                  type: "date",
                  min: e.unref(wl)(),
                  "data-test": "mm-raise-due"
                }, null, 8, Pk), [
                  [e.vModelText, B.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Rk, [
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
                    e.toDisplayString(T.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, qk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: b[13] || (b[13] = (Y) => f.value = "")
                  },
                  e.toDisplayString(T.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          F.value && !f.value ? (e.openBlock(), e.createElementBlock("footer", Hk, [
            v.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: m.value,
              "data-test": "mm-task-accept",
              onClick: A
            }, [
              b[25] || (b[25] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(T.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, Kk)) : e.createCommentVNode("v-if", !0),
            v.value.object ? (e.openBlock(), e.createElementBlock("button", {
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
                e.toDisplayString(T.$t("提出异议")),
                1
                /* TEXT */
              )
            ], 8, Wk)) : e.createCommentVNode("v-if", !0),
            v.value.progress ? (e.openBlock(), e.createElementBlock("button", {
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
                e.toDisplayString(T.$t("更新进度")),
                1
                /* TEXT */
              )
            ], 8, Gk)) : e.createCommentVNode("v-if", !0),
            v.value.complete ? (e.openBlock(), e.createElementBlock("button", {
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
                e.toDisplayString(T.$t("标记完成")),
                1
                /* TEXT */
              )
            ], 8, xk)) : e.createCommentVNode("v-if", !0),
            v.value.change ? (e.openBlock(), e.createElementBlock("button", {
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
                e.toDisplayString(T.$t("申请变更")),
                1
                /* TEXT */
              )
            ], 8, Yk)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, ek));
  }
}), Qk = /* @__PURE__ */ pe(Jk, [["__scopeId", "data-v-65cdd2a9"]]), Xk = ["aria-label"], Zk = /* @__PURE__ */ e.defineComponent({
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
            e.createVNode(Qk, {
              "task-id": l.taskId,
              "refresh-seq": l.refreshSeq,
              "in-dialog": "",
              onClose: r[0] || (r[0] = (N) => n("close")),
              onChanged: r[1] || (r[1] = (N) => n("changed")),
              onRole: r[2] || (r[2] = (N) => n("role", N))
            }, null, 8, ["task-id", "refresh-seq"])
          ], 8, Xk)
        ],
        32
        /* NEED_HYDRATION */
      )
    ]));
  }
}), eg = /* @__PURE__ */ pe(Zk, [["__scopeId", "data-v-669c4a70"]]), tg = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, lg = { class: "mm-pagehead" }, ng = {
  key: 0,
  class: "ss-note danger"
}, ag = { class: "mm-tasks__card" }, og = { class: "mm-tasks__main" }, sg = {
  class: "mm-tasks__bar",
  "data-test": "mm-tasks-filters"
}, rg = ["aria-label"], ig = ["aria-selected", "title", "data-test", "onClick"], cg = ["disabled", "aria-label", "title"], dg = {
  key: 0,
  class: "mm-tasks__hint",
  "data-test": "mm-tasks-due-hidden"
}, mg = { class: "mm-fm-pop__field" }, ug = ["placeholder", "aria-label"], pg = { class: "mm-fm-pop__foot" }, vg = ["aria-label"], kg = ["aria-selected", "data-test", "onClick"], gg = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, yg = { class: "mm-fm-pop__cap" }, fg = ["aria-label"], $g = ["max", "aria-label"], Ng = ["min", "aria-label"], Vg = /* @__PURE__ */ e.defineComponent({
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
      const ee = a.find((U) => U.key === ie);
      return ee ? ee.key === "any" ? { dueFrom: "", dueTo: "" } : Kr(ee.days) : null;
    }
    function o() {
      return { projectId: "", meetingId: "", name: "", assigneeId: "", ownerId: "", status: "", ...d("any") };
    }
    const m = e.ref("all"), r = e.reactive(o()), N = e.ref([]), f = e.ref(""), y = e.ref(0), h = e.ref(!1), B = e.ref(!1), p = e.ref(""), v = n, g = e.computed(() => ({ projects: F.value, ...Wr(N.value, r) })), F = e.computed(() => {
      const ie = /* @__PURE__ */ new Map();
      for (const ee of N.value) {
        const U = ie.get(ee.projectId) ?? { id: ee.projectId, label: ee.projectName || ee.projectId, count: 0 };
        U.count += 1, ie.set(ee.projectId, U);
      }
      return [...ie.values()];
    }), z = e.computed(() => wt(N.value, r)), w = e.computed(() => !r.dueFrom && !r.dueTo ? 0 : wt(N.value, r, ["due"]).length - z.value.length), D = e.computed({
      get() {
        const ie = a.find((ee) => {
          const U = d(ee.key);
          return U.dueFrom === r.dueFrom && U.dueTo === r.dueTo;
        });
        return ie ? ie.key : "custom";
      },
      set(ie) {
        const ee = d(ie);
        ee && Object.assign(r, ee);
      }
    }), I = e.computed(() => {
      const ie = a.find((j) => j.key === D.value);
      if (ie) return ie.label;
      const ee = `${(/* @__PURE__ */ new Date()).getFullYear()}-`, U = (j) => j.startsWith(ee) ? j.slice(ee.length) : j;
      return `${r.dueFrom ? U(r.dueFrom) : "…"} ~ ${r.dueTo ? U(r.dueTo) : "…"}`;
    }), q = e.computed(() => JSON.stringify(r) !== JSON.stringify(o())), _ = e.computed(() => h.value && !B.value ? t.t("加载中…") : N.value.length ? t.t("没有符合筛选条件的任务") : u[m.value]);
    function $() {
      Object.assign(r, o());
    }
    e.watch(g, (ie) => {
      r.projectId && !ie.projects.some((ee) => ee.id === r.projectId) && (r.projectId = ""), r.meetingId && !ie.meetings.some((ee) => ee.id === r.meetingId) && (r.meetingId = ""), r.assigneeId && !ie.assignees.some((ee) => ee.id === r.assigneeId) && (r.assigneeId = ""), r.ownerId && !ie.owners.some((ee) => ee.id === r.ownerId) && (r.ownerId = ""), r.status && !ie.statuses.some((ee) => ee.id === r.status) && (r.status = "");
    });
    let V = 0;
    async function E() {
      const ie = ++V;
      h.value = !0;
      try {
        const ee = await ae("task.list", { view: m.value });
        if (ie !== V) return;
        N.value = Array.isArray(ee) ? ee : [], B.value = !0, p.value = "";
      } catch (ee) {
        ie === V && (p.value = se.errorMessage(ee));
      } finally {
        ie === V && (h.value = !1);
      }
    }
    async function A() {
      y.value += 1, await E();
    }
    e.watch(m, () => {
      E();
    });
    function K(ie) {
      bt.value = ie, v("role", ie);
    }
    e.watch(f, (ie) => {
      ie || K("");
    });
    function J() {
      const ie = Ue.value;
      ie.tab !== "tasks" || ie.link?.kind !== "task" || (f.value = ie.link.id);
    }
    e.watch(() => Ue.value.seq, J);
    let W = null, T = null, b = 0;
    function Y() {
      W && clearTimeout(W), W = setTimeout(() => {
        W = null, b = Date.now(), A();
      }, 250);
    }
    function oe() {
      W || Date.now() - b < 800 || Y();
    }
    s({ refresh: oe });
    let de = !1;
    return e.onMounted(async () => {
      J(), b = Date.now(), await A(), !de && (T = Re((ie) => {
        ie.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(ie.scope) || Y();
      }));
    }), e.onBeforeUnmount(() => {
      de = !0, T?.(), T = null, W && clearTimeout(W), bt.value = "";
    }), (ie, ee) => (e.openBlock(), e.createElementBlock("div", tg, [
      e.createElementVNode("header", lg, [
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
      p.value ? (e.openBlock(), e.createElementBlock("p", ng, [
        ee[13] || (ee[13] = e.createElementVNode(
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
      e.createElementVNode("section", ag, [
        e.createElementVNode("div", og, [
          e.createCommentVNode(`
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        `),
          e.createElementVNode("div", sg, [
            e.createElementVNode("div", {
              class: "mm-seg",
              role: "tablist",
              "aria-label": ie.$t("任务视图")
            }, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (U) => e.createElementVNode("button", {
                  key: U.key,
                  type: "button",
                  role: "tab",
                  "aria-selected": m.value === U.key,
                  class: e.normalizeClass({ on: m.value === U.key }),
                  title: U.hint,
                  "data-test": `mm-tasks-view-${U.key}`,
                  onClick: (j) => m.value = U.key
                }, e.toDisplayString(U.title), 11, ig)),
                64
                /* STABLE_FRAGMENT */
              ))
            ], 8, rg),
            e.createVNode(Ge, {
              modelValue: r.projectId,
              "onUpdate:modelValue": ee[0] || (ee[0] = (U) => r.projectId = U),
              label: ie.$t("项目"),
              options: g.value.projects,
              "data-test": "mm-tasks-project"
            }, null, 8, ["modelValue", "label", "options"]),
            e.createVNode(Ge, {
              modelValue: r.meetingId,
              "onUpdate:modelValue": ee[1] || (ee[1] = (U) => r.meetingId = U),
              label: ie.$t("会议"),
              options: g.value.meetings,
              disabled: !g.value.meetings.length,
              "data-test": "mm-tasks-meeting"
            }, null, 8, ["modelValue", "label", "options", "disabled"]),
            e.createVNode(Ge, {
              modelValue: r.ownerId,
              "onUpdate:modelValue": ee[2] || (ee[2] = (U) => r.ownerId = U),
              label: ie.$t("派发人"),
              options: g.value.owners,
              disabled: !g.value.owners.length,
              hint: ie.$t("任务负责人（确认方案、把任务派发出去的人）"),
              "data-test": "mm-tasks-owner"
            }, null, 8, ["modelValue", "label", "options", "disabled", "hint"]),
            q.value ? (e.openBlock(), e.createElementBlock("button", {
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
              disabled: h.value,
              "aria-label": ie.$t("刷新"),
              title: ie.$t("刷新"),
              onClick: A
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(h.value ? "ri-loader-4-line spin" : "ri-refresh-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, cg)
          ]),
          w.value ? (e.openBlock(), e.createElementBlock("p", dg, [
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
              e.toDisplayString(ie.$t("另有 {n} 项任务的截止日期不在所选范围", { n: w.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                "data-test": "mm-tasks-due-clear",
                onClick: ee[3] || (ee[3] = (U) => D.value = "any")
              },
              e.toDisplayString(ie.$t("不限日期")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createVNode(Hp, {
            tasks: z.value,
            "selected-id": f.value,
            actions: "",
            "empty-text": _.value,
            onSelect: ee[10] || (ee[10] = (U) => f.value = U.id),
            onView: ee[11] || (ee[11] = (U) => f.value = U.id)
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
                  e.createElementVNode("label", mg, [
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
                      "onUpdate:modelValue": ee[4] || (ee[4] = (U) => r.name = U),
                      type: "search",
                      placeholder: ie.$t("任务名称（支持模糊匹配）"),
                      "aria-label": ie.$t("任务名称"),
                      "data-test": "mm-tasks-name"
                    }, null, 8, ug), [
                      [e.vModelText, r.name]
                    ])
                  ]),
                  e.createElementVNode("p", pg, [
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
                        onClick: ee[5] || (ee[5] = (U) => r.name = "")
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
                "onUpdate:modelValue": ee[6] || (ee[6] = (U) => r.assigneeId = U),
                variant: "head",
                label: ie.$t("部门负责人"),
                options: g.value.assignees,
                hint: ie.$t("部门负责人（接收并执行任务的人）"),
                "data-test": "mm-tasks-assignee"
              }, null, 8, ["modelValue", "label", "options", "hint"])
            ]),
            "head-due": e.withCtx(() => [
              e.createVNode(Ge, {
                variant: "head",
                label: ie.$t("截止"),
                active: !!(r.dueFrom || r.dueTo),
                value: I.value,
                "data-test": "mm-tasks-due"
              }, {
                default: e.withCtx(({ close: U }) => [
                  e.createElementVNode("ul", {
                    class: "mm-fm-pop__list",
                    role: "listbox",
                    "aria-label": ie.$t("截止日期范围")
                  }, [
                    (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(a, (j) => e.createElementVNode("li", {
                        key: j.key
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          role: "option",
                          class: e.normalizeClass(["mm-fm-pop__opt", { on: D.value === j.key }]),
                          "aria-selected": D.value === j.key,
                          "data-test": `mm-tasks-due-preset-${j.key}`,
                          onClick: (c) => {
                            D.value = j.key, U();
                          }
                        }, [
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(j.label),
                            1
                            /* TEXT */
                          ),
                          D.value === j.key ? (e.openBlock(), e.createElementBlock("i", gg)) : e.createCommentVNode("v-if", !0)
                        ], 10, kg)
                      ])),
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ], 8, vg),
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
                    yg,
                    e.toDisplayString(D.value === "custom" ? ie.$t("自定义（已选）") : ie.$t("自定义")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("div", {
                    class: "mm-fm-pop__range",
                    role: "group",
                    "aria-label": ie.$t("截止日期范围")
                  }, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": ee[7] || (ee[7] = (j) => r.dueFrom = j),
                      type: "date",
                      max: r.dueTo || void 0,
                      "aria-label": ie.$t("开始日期"),
                      "data-test": "mm-tasks-due-from"
                    }, null, 8, $g), [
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
                      "onUpdate:modelValue": ee[8] || (ee[8] = (j) => r.dueTo = j),
                      type: "date",
                      min: r.dueFrom || void 0,
                      "aria-label": ie.$t("结束日期"),
                      "data-test": "mm-tasks-due-to"
                    }, null, 8, Ng), [
                      [e.vModelText, r.dueTo]
                    ])
                  ], 8, fg)
                ]),
                _: 1
                /* STABLE */
              }, 8, ["label", "active", "value"])
            ]),
            "head-status": e.withCtx(() => [
              e.createVNode(Ge, {
                modelValue: r.status,
                "onUpdate:modelValue": ee[9] || (ee[9] = (U) => r.status = U),
                variant: "head",
                label: ie.$t("状态"),
                options: g.value.statuses,
                "data-test": "mm-tasks-status"
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            _: 1
            /* STABLE */
          }, 8, ["tasks", "selected-id", "empty-text"])
        ])
      ]),
      f.value ? (e.openBlock(), e.createBlock(eg, {
        key: f.value,
        "task-id": f.value,
        "refresh-seq": y.value,
        onClose: ee[12] || (ee[12] = (U) => f.value = ""),
        onChanged: A,
        onRole: K
      }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Eg = /* @__PURE__ */ pe(Vg, [["__scopeId", "data-v-f95668b4"]]), bg = { day: 30, week: 12, month: 4 }, hg = 864e5;
function at(l) {
  const s = new Date(l);
  return new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime();
}
function _g(l) {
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
  return Math.round((s - l) / hg);
}
function Bg(l) {
  return l.status === "done" ? "ok" : l.objection && l.objection.stage !== "resolved" ? "warn" : l.overdue ? "bad" : l.status === "to_accept" ? "muted" : "brand";
}
function wg(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth(), 1).getTime();
  const i = (n.getDay() + 6) % 7;
  return Le(at(l), -i);
}
function Sg(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime();
  const i = (7 - (n.getDay() + 6) % 7) % 7;
  return Le(at(l), i);
}
function Il(l, s, n, i) {
  const u = at(n), a = s.filter((p) => p.status !== "cancelled"), d = (p) => {
    const v = at(p.createdAt || n), g = _g(p.due);
    let F = g !== null ? Le(g, 1) : Math.max(Le(u, 1), Le(v, 1));
    F <= v && (F = Le(v, 1));
    const z = p.status === "done" && p.doneAt ? at(p.doneAt) : void 0, w = p.overdue && g !== null && p.status !== "done" && u >= F ? Le(u, 1) : void 0;
    return { id: p.id, title: p.title, start: v, end: F, noDue: g === null, doneDay: z, lateUntil: w, percent: Math.max(0, Math.min(100, Math.round(p.percent || 0))), tone: Bg(p), task: p };
  }, o = (p, v) => p.start - v.start || p.end - v.end || p.title.localeCompare(v.title), m = (p, v) => {
    const g = v.map(d).sort(o), F = [
      ...g.flatMap((z) => [z.start, z.end, ...z.lateUntil ? [z.lateUntil] : []]),
      ...p ? [p.day, Le(p.day, 1)] : []
    ];
    return {
      meeting: p,
      tasks: g,
      span: g.length ? { start: Math.min(...F), end: Math.max(...F) } : null,
      done: v.filter((z) => z.status === "done").length,
      overdue: v.filter((z) => z.overdue && z.status !== "done").length
    };
  }, r = new Set(l.map((p) => p.id)), N = [...l].sort((p, v) => p.time - v.time || p.title.localeCompare(v.title)).map((p) => m({ ...p, day: at(p.time) }, a.filter((v) => v.meetingId === p.id))), f = a.filter((p) => !r.has(p.meetingId));
  f.length && N.push(m(null, f));
  const y = [u, Le(u, 1), ...N.flatMap((p) => [...p.span ? [p.span.start, p.span.end] : [], ...p.meeting ? [p.meeting.day] : []])], h = wg(Le(Math.min(...y), -2), i), B = Sg(Le(Math.max(...y), 3), i);
  return { from: h, to: B, days: Tl(h, B), today: u, groups: N };
}
function Dg(l, s, n) {
  const i = Il(l, s, n, "day");
  return i.days <= 50 ? "day" : i.days <= 220 ? "week" : "month";
}
function Cg(l, s) {
  const n = [];
  let i = l;
  for (; i < s; ) {
    const u = new Date(i), a = Math.min(new Date(u.getFullYear(), u.getMonth() + 1, 1).getTime(), s);
    n.push({ start: i, end: a, label: `${u.getFullYear()}-${String(u.getMonth() + 1).padStart(2, "0")}` }), i = a;
  }
  return n;
}
function Tg(l, s, n) {
  if (n === "month") return [];
  const i = [];
  for (let u = l; u < s; u = Le(u, n === "day" ? 1 : 7)) {
    const a = new Date(u);
    i.push(n === "day" ? { at: u, label: String(a.getDate()), weekend: a.getDay() === 0 || a.getDay() === 6 } : { at: u, label: `${a.getMonth() + 1}/${a.getDate()}` });
  }
  return i;
}
const Ig = {
  class: "mm-gantt",
  "data-test": "mm-gantt"
}, Mg = { class: "mm-gantt__bar" }, Ag = {
  class: "ss-muted",
  "data-test": "mm-gantt-summary"
}, zg = ["aria-label"], jg = ["aria-label"], Lg = ["aria-selected", "data-test", "onClick"], Fg = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-gantt-empty"
}, Ug = { class: "mm-gantt__row head" }, Og = { class: "mm-gantt__label head" }, Pg = { class: "mm-gantt__track head" }, Rg = { class: "mm-gantt__months" }, qg = {
  key: 0,
  class: "mm-gantt__ticks"
}, Hg = { class: "mm-gantt__body" }, Kg = ["title"], Wg = ["data-test"], Gg = { class: "mm-gantt__label" }, xg = ["aria-expanded", "aria-label", "disabled", "onClick"], Yg = ["title", "onClick"], Jg = {
  key: 1,
  class: "mm-gantt__name static"
}, Qg = { class: "mm-gantt__track" }, Xg = ["title", "aria-label"], Zg = ["data-test"], ey = { class: "mm-gantt__label" }, ty = ["title", "onClick"], ly = { class: "mm-gantt__track" }, ny = ["title", "aria-label", "data-test", "onClick"], ay = ["title", "data-test"], oy = ["title"], $t = 260, sy = /* @__PURE__ */ e.defineComponent({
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
    ], i = () => s.now ?? Date.now(), u = e.ref(Dg(s.meetings, s.tasks, i())), a = e.computed(() => Il(s.meetings, s.tasks, i(), u.value)), d = e.computed(() => bg[u.value]), o = e.computed(() => a.value.days * d.value), m = e.computed(() => Cg(a.value.from, a.value.to)), r = e.computed(() => Tg(a.value.from, a.value.to, u.value)), N = ($) => Tl(a.value.from, $) * d.value, f = e.computed(() => s.tasks.filter(($) => $.status !== "cancelled")), y = e.computed(() => f.value.length), h = e.computed(() => f.value.filter(($) => $.status === "done").length), B = e.computed(() => f.value.filter(($) => $.overdue && $.status !== "done").length), p = e.reactive(/* @__PURE__ */ new Set()), v = ($) => $.meeting?.id || "__other", g = ($) => $.tasks.length > 0 && !p.has(v($));
    function F($) {
      const V = v($);
      p.has(V) ? p.delete(V) : p.add(V);
    }
    function z($) {
      return $ === "failed" ? "bad" : $ === "dispatched" || $ === "ended" ? "ok" : "brand";
    }
    function w($) {
      return $.task.status === "done" ? Bt($.task) : `${$.percent}% · ${Bt($.task)}`;
    }
    function D($) {
      const V = [
        $.title,
        t.t("负责人 {name}", { name: [$.task.assigneeName, $.task.deptName].filter(Boolean).join(" · ") }),
        t.t("下发 {d}", { d: xe($.task.createdAt) }) + " · " + ($.noDue ? t.t("没有截止日") : t.t("截止 {d}", { d: $.task.due })),
        `${w($)}${$.task.overdue && $.task.status !== "done" ? ` · ${t.t("逾期 {n} 天", { n: $.task.overdueDays })}` : ""}`
      ];
      return $.doneDay !== void 0 && V.push(t.t("完成于 {d}", { d: xe($.task.doneAt) })), V.join(`
`);
    }
    const I = e.ref(null);
    function q($ = !1) {
      const V = I.value;
      if (!V) return;
      const E = typeof getComputedStyle == "function" && getComputedStyle(V).direction === "rtl", A = Math.max(0, N(a.value.today) - (V.clientWidth - $t) / 3) * (E ? -1 : 1);
      $ && typeof V.scrollTo == "function" ? V.scrollTo({ left: A, behavior: "smooth" }) : V.scrollLeft = A;
    }
    function _($) {
      u.value = $, e.nextTick(() => q());
    }
    return e.onMounted(() => {
      e.nextTick(() => q());
    }), e.watch(I, ($) => {
      $ && e.nextTick(() => q());
    }), ($, V) => (e.openBlock(), e.createElementBlock("div", Ig, [
      e.createElementVNode("div", Mg, [
        e.createElementVNode(
          "span",
          Ag,
          e.toDisplayString($.$t("{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）", { m: l.meetings.length, t: y.value, d: h.value, o: B.value })),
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
        ], 8, zg),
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
              onClick: (A) => _(E.key)
            }, e.toDisplayString(E.label), 11, Lg)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, jg),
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
      a.value.groups.length ? (e.openBlock(), e.createElementBlock(
        "div",
        {
          key: 1,
          ref_key: "frame",
          ref: I,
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
              e.createElementVNode("div", Ug, [
                e.createElementVNode(
                  "div",
                  Og,
                  e.toDisplayString($.$t("会议 / 任务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Pg, [
                  e.createElementVNode("div", Rg, [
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
                  r.value.length ? (e.openBlock(), e.createElementBlock("div", qg, [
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
              e.createElementVNode("div", Hg, [
                e.createElementVNode("div", {
                  class: "mm-gantt__today",
                  style: e.normalizeStyle({ insetInlineStart: `${$t + N(a.value.today) + d.value / 2}px` }),
                  title: $.$t("今天"),
                  "aria-hidden": "true"
                }, null, 12, Kg),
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
                        e.createElementVNode("div", Gg, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-gantt__fold",
                            "aria-expanded": g(E),
                            "aria-label": g(E) ? $.$t("收起") : $.$t("展开"),
                            disabled: !E.tasks.length,
                            onClick: (A) => F(E)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g(E) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, xg),
                          E.meeting ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "mm-gantt__name",
                            title: $.$t("打开会议：{t}", { t: E.meeting.title }),
                            onClick: (A) => e.unref(Ce)({ kind: "meeting", id: E.meeting.id })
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
                          ], 8, Yg)) : (e.openBlock(), e.createElementBlock("span", Jg, [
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
                        e.createElementVNode("div", Qg, [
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
                            class: e.normalizeClass(["mm-gantt__dia", z(E.meeting.status)]),
                            style: e.normalizeStyle({ insetInlineStart: `${N(E.meeting.day) + d.value / 2}px` }),
                            title: `${E.meeting.title} · ${e.unref(nt)(E.meeting.time)}`,
                            role: "img",
                            "aria-label": $.$t("{t}，{d} 开会", { t: E.meeting.title, d: e.unref(xe)(E.meeting.time) })
                          }, null, 14, Xg)) : e.createCommentVNode("v-if", !0)
                        ])
                      ], 8, Wg),
                      e.createCommentVNode(" 任务行 "),
                      g(E) ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        e.renderList(E.tasks, (A) => (e.openBlock(), e.createElementBlock("div", {
                          key: A.id,
                          class: "mm-gantt__row task",
                          "data-test": `mm-gantt-t-${A.id}`
                        }, [
                          e.createElementVNode("div", ey, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-gantt__name task",
                              title: $.$t("打开任务：{t}", { t: A.title }),
                              onClick: (K) => e.unref(Ce)({ kind: "task", id: A.id })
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
                            ], 8, ty)
                          ]),
                          e.createElementVNode("div", ly, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: e.normalizeClass(["mm-gantt__task", [A.tone, { nodue: A.noDue }]]),
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.start)}px`, width: `${Math.max(d.value, N(A.end) - N(A.start))}px` }),
                              title: D(A),
                              "aria-label": D(A),
                              "data-test": `mm-gantt-bar-${A.id}`,
                              onClick: (K) => e.unref(Ce)({ kind: "task", id: A.id })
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
                            ], 14, ny),
                            A.lateUntil ? (e.openBlock(), e.createElementBlock("i", {
                              key: 0,
                              class: "mm-gantt__late",
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.end)}px`, width: `${N(A.lateUntil) - N(A.end)}px` }),
                              title: $.$t("逾期 {n} 天", { n: A.task.overdueDays }),
                              "data-test": `mm-gantt-late-${A.id}`
                            }, null, 12, ay)) : e.createCommentVNode("v-if", !0),
                            A.doneDay !== void 0 ? (e.openBlock(), e.createElementBlock("i", {
                              key: 1,
                              class: "mm-gantt__done",
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.doneDay) + d.value / 2}px` }),
                              title: $.$t("完成于 {d}", { d: e.unref(xe)(A.task.doneAt) }),
                              "aria-hidden": "true"
                            }, null, 12, oy)) : e.createCommentVNode("v-if", !0),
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
                        ], 8, Zg))),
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
        Fg,
        e.toDisplayString($.$t("这个项目还没有会议和任务")),
        1
        /* TEXT */
      ))
    ]));
  }
}), ry = /* @__PURE__ */ pe(sy, [["__scopeId", "data-v-1efd3c33"]]), iy = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, cy = { class: "mm-rv__head" }, dy = { class: "mm-rv__meta" }, my = { key: 0 }, uy = { key: 1 }, py = {
  key: 2,
  class: "ok"
}, vy = ["aria-label"], ky = { key: 0 }, gy = { class: "mm-rv__hint" }, yy = ["innerHTML"], fy = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(l) {
    const s = l, n = e.computed(() => s.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), i = e.computed(() => Mt.renderMarkdown(s.report.markdown || ""));
    return (u, a) => (e.openBlock(), e.createElementBlock("article", iy, [
      e.createElementVNode("header", cy, [
        e.createElementVNode("div", dy, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(l.report.kind === "summary" ? u.$t("项目总结报告") : u.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          l.report.periodFrom && l.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            my,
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
            uy,
            e.toDisplayString(u.$t("修改于 {t}", { t: e.unref(We)(l.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          l.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            py,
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
          n.value.cancelled ? (e.openBlock(), e.createElementBlock("li", ky, [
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
        ], 8, vy),
        e.createElementVNode("p", gy, [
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
      }, null, 8, yy)
    ]));
  }
}), Ml = /* @__PURE__ */ pe(fy, [["__scopeId", "data-v-776da457"]]), $y = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, Ny = { class: "mm-prp__bar" }, Vy = { class: "ss-muted" }, Ey = ["disabled"], by = {
  key: 0,
  class: "ss-note warn"
}, hy = {
  key: 1,
  class: "ss-note danger"
}, _y = {
  key: 2,
  class: "ss-empty"
}, By = { class: "mm-prp__stack" }, wy = ["disabled", "aria-label"], Sy = ["aria-label"], Dy = ["tabindex", "aria-selected", "data-id", "data-test", "onClick"], Cy = ["disabled", "aria-label"], Ty = /* @__PURE__ */ e.defineComponent({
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
      const _ = [...n.project.weeklyReports ?? []];
      return r.value && !_.some(($) => $.id === r.value.id) && _.push(r.value), _.sort(($, V) => V.generatedAt - $.generatedAt);
    }), y = e.computed(() => f.value.find((_) => _.id === m.value) ?? f.value[0] ?? null), h = e.computed(() => ke.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [n.project.id, n.focusReportId], () => {
      m.value = n.focusReportId && f.value.some((_) => _.id === n.focusReportId) ? n.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => n.project.id, () => {
      r.value = null, d.value = "";
    });
    const B = e.ref(null), p = e.reactive({ left: !1, right: !1 });
    function v() {
      const _ = B.value;
      if (!_) {
        p.left = !1, p.right = !1;
        return;
      }
      const $ = _.scrollWidth - _.clientWidth, V = Math.abs(_.scrollLeft), E = getComputedStyle(_).direction === "rtl", A = V <= 1, K = V >= $ - 1;
      p.left = $ > 1 && (E ? !K : !A), p.right = $ > 1 && (E ? !A : !K);
    }
    function g(_) {
      const $ = B.value;
      $ && $.scrollBy({ left: _ * Math.max(160, $.clientWidth * 0.8), behavior: "smooth" });
    }
    function F(_) {
      const $ = B.value;
      !$ || $.scrollWidth <= $.clientWidth || Math.abs(_.deltaY) <= Math.abs(_.deltaX) || ($.scrollLeft += _.deltaY, _.preventDefault());
    }
    function z(_) {
      e.nextTick(() => {
        B.value?.querySelector(`[data-id="${CSS.escape(_)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    }
    function w(_) {
      m.value = _, z(_);
    }
    function D(_) {
      const $ = f.value;
      if (!$.length) return;
      const V = B.value ? getComputedStyle(B.value).direction === "rtl" : !1, E = Math.max(0, $.findIndex((K) => K.id === y.value?.id));
      let A = E;
      if (_.key === "ArrowRight") A = V ? E - 1 : E + 1;
      else if (_.key === "ArrowLeft") A = V ? E + 1 : E - 1;
      else if (_.key === "Home") A = 0;
      else if (_.key === "End") A = $.length - 1;
      else return;
      _.preventDefault(), A = Math.max(0, Math.min($.length - 1, A)), w($[A].id), e.nextTick(() => B.value?.querySelector(`[data-id="${CSS.escape($[A].id)}"]`)?.focus());
    }
    const I = typeof ResizeObserver < "u" ? new ResizeObserver(() => v()) : null;
    e.watch(B, (_, $) => {
      $ && I?.unobserve($), _ && I?.observe(_), v();
    }), e.onMounted(v), e.watch(() => f.value.length, () => {
      e.nextTick(v);
    }), e.watch(() => y.value?.id, (_) => {
      _ && z(_);
    });
    async function q() {
      a.value = !0, d.value = "", o.value = 0;
      const _ = Date.now();
      N = setInterval(() => {
        o.value = Math.floor((Date.now() - _) / 1e3);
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
      N && clearInterval(N), I?.disconnect();
    }), (_, $) => (e.openBlock(), e.createElementBlock("div", $y, [
      e.createElementVNode("div", Ny, [
        e.createElementVNode(
          "p",
          Vy,
          e.toDisplayString(l.canGenerate ? _.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: h.value }) : _.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: h.value })),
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
          onClick: q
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
            e.toDisplayString(a.value ? _.$t("生成中… {s} 秒", { s: o.value }) : _.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, Ey)) : e.createCommentVNode("v-if", !0)
      ]),
      a.value && o.value > 60 ? (e.openBlock(), e.createElementBlock("p", by, [
        $[3] || ($[3] = e.createElementVNode(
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
      d.value ? (e.openBlock(), e.createElementBlock("p", hy, [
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
          e.createElementVNode("div", By, [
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
                  onClick: $[0] || ($[0] = (V) => g(-1))
                }, [...$[5] || ($[5] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-left-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, wy)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  ref_key: "listEl",
                  ref: B,
                  class: "mm-prp__list",
                  role: "listbox",
                  "aria-orientation": "horizontal",
                  "aria-label": _.$t("进度报告列表"),
                  onScrollPassive: v,
                  onWheel: F,
                  onKeydown: D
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
                        onClick: (E) => w(V.id)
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
                          e.toDisplayString(_.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Ke)(V.stats?.completionRate), n: V.stats?.overdue ?? 0 })),
                          1
                          /* TEXT */
                        )
                      ], 10, Dy)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, Sy),
                p.left || p.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !p.right,
                  "aria-label": _.$t("向右滚动"),
                  "data-test": "mm-report-next",
                  onClick: $[1] || ($[1] = (V) => g(1))
                }, [...$[6] || ($[6] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, Cy)) : e.createCommentVNode("v-if", !0)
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
        _y,
        e.toDisplayString(_.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Iy = /* @__PURE__ */ pe(Ty, [["__scopeId", "data-v-04251c77"]]), My = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, Ay = {
  key: 0,
  class: "ss-note danger"
}, zy = {
  key: 1,
  class: "ss-empty"
}, jy = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, Ly = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, Fy = ["disabled"], Uy = {
  key: 0,
  class: "ss-note info"
}, Oy = {
  key: 1,
  class: "mm-psm__bar"
}, Py = { class: "ss-muted" }, Ry = ["disabled"], qy = ["disabled"], Hy = ["disabled"], Ky = { class: "ss-muted" }, Wy = ["disabled"], Gy = ["disabled"], xy = {
  key: 2,
  class: "ss-note info"
}, Yy = {
  key: 3,
  class: "ss-note ok"
}, Jy = ["aria-label"], Qy = /* @__PURE__ */ e.defineComponent({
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
    const h = e.computed(() => n.project.summary ?? null), B = e.computed(() => n.members?.find((D) => D.id === h.value?.approvedBy)?.name || ""), p = e.computed(() => {
      const D = n.project.closeCheck?.at, I = D ? Math.max(0, Math.floor((f.value - D) / 1e3)) : 0;
      return D ? I > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(I / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: I }) : t.t("生成完会自动显示在这里");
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
    async function v(D, I, q, _) {
      d.value = !0, o.value = D, m.value = "";
      try {
        return await ae(I, q), a.success(_), i("changed"), !0;
      } catch ($) {
        return m.value = se.errorMessage($), !1;
      } finally {
        d.value = !1, o.value = "";
      }
    }
    function g() {
      N.value = h.value?.markdown ?? "", r.value = !0;
    }
    async function F() {
      await v("save", "project.summary.save", { id: n.project.id, markdown: N.value }, t.t("总结报告已保存")) && (r.value = !1);
    }
    async function z(D) {
      D && !await u.confirm({
        title: t.t("重新生成总结报告"),
        message: h.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!h.value?.editedAt
      }) || await v("regen", "project.summary.regenerate", { id: n.project.id }, t.t("总结报告已重新生成"));
    }
    async function w() {
      await u.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await v("approve", "project.summary.approve", { id: n.project.id }, t.t("项目已归档"));
    }
    return (D, I) => (e.openBlock(), e.createElementBlock("div", My, [
      m.value ? (e.openBlock(), e.createElementBlock("p", Ay, [
        I[4] || (I[4] = e.createElementVNode(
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
        zy,
        e.toDisplayString(D.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : h.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          l.generating ? (e.openBlock(), e.createElementBlock("p", Uy, [
            I[8] || (I[8] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(D.$t("AI 正在重新生成总结报告，生成完会自动刷新")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          l.project.status === "closing" && l.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", Oy, [
            r.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  Ky,
                  e.toDisplayString(D.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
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
                  disabled: d.value,
                  onClick: I[2] || (I[2] = (q) => r.value = !1)
                }, e.toDisplayString(D.$t("取消")), 9, Wy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: d.value || !N.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: F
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
                    e.toDisplayString(D.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, Gy)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Py,
                  e.toDisplayString(D.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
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
                  disabled: d.value || l.generating,
                  "data-test": "mm-summary-edit",
                  onClick: g
                }, [
                  I[9] || (I[9] = e.createElementVNode(
                    "i",
                    { class: "ri-edit-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(D.$t("在线修改")),
                    1
                    /* TEXT */
                  )
                ], 8, Ry),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: d.value || l.generating,
                  "data-test": "mm-summary-regen",
                  onClick: I[1] || (I[1] = (q) => z(!0))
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
                    e.toDisplayString(D.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, qy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: d.value || l.generating,
                  "data-test": "mm-summary-approve",
                  onClick: w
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
                    e.toDisplayString(D.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, Hy)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : l.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", xy, [
            I[12] || (I[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(D.$t("总结报告待项目负责人审核，审核通过后项目归档。")),
              1
              /* TEXT */
            )
          ])) : l.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", Yy, [
            I[13] || (I[13] = e.createElementVNode(
              "i",
              { class: "ri-archive-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(D.$t("项目已归档，全部内容只读。")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          r.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": I[3] || (I[3] = (q) => N.value = q),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": D.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, Jy)), [
            [e.vModelText, N.value]
          ]) : (e.openBlock(), e.createBlock(Ml, {
            key: 5,
            report: h.value,
            "approver-name": B.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          l.generating || d.value && o.value === "regen" ? (e.openBlock(), e.createElementBlock("div", jy, [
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
                e.toDisplayString(D.$t("AI 正在生成项目总结报告…")),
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
          ])) : (e.openBlock(), e.createElementBlock("div", Ly, [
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
                e.toDisplayString(D.$t("总结报告还没有生成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(l.isOwner ? D.$t("上次生成可能没成功，点「重新生成」再试一次") : D.$t("等项目负责人重新生成")),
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
              onClick: I[0] || (I[0] = (q) => z(!1))
            }, [
              I[6] || (I[6] = e.createElementVNode(
                "i",
                { class: "ri-refresh-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(D.$t("重新生成")),
                1
                /* TEXT */
              )
            ], 8, Fy)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), Xy = /* @__PURE__ */ pe(Qy, [["__scopeId", "data-v-a7ff6e93"]]), Al = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!Al) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const Ct = Al.default, Zy = { class: "mm-pp" }, ef = {
  key: 0,
  class: "mm-pp__chosen"
}, tf = ["aria-label", "onClick"], lf = { key: 1 }, nf = { class: "mm-pp__search" }, af = ["placeholder"], of = ["aria-multiselectable"], sf = { class: "mm-pp__dept" }, rf = ["aria-selected", "disabled", "data-test", "onClick"], cf = { key: 0 }, df = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, mf = {
  key: 0,
  class: "mm-pp__empty"
}, uf = /* @__PURE__ */ e.defineComponent({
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
    }), d = (y) => a.value.includes(y), o = (y) => n.depts.find((h) => h.id === y)?.name || "", m = e.computed(() => n.people.filter((y) => !y.left)), r = e.computed(() => a.value.map((y) => n.people.find((h) => h.id === y)).filter((y) => !!y)), N = e.computed(() => {
      const y = [], h = /* @__PURE__ */ new Map();
      for (const B of m.value) {
        if (!Kt(B, o(B.deptId), u.value)) continue;
        const p = h.get(B.deptId) ?? [];
        p.push(B), h.set(B.deptId, p);
      }
      for (const B of n.depts) {
        const p = h.get(B.id);
        p?.length && y.push({ id: B.id, name: B.name, people: p }), h.delete(B.id);
      }
      for (const [B, p] of h) y.push({ id: B, name: o(B) || "—", people: p });
      return y;
    });
    function f(y) {
      if (!n.multiple) {
        i("update:modelValue", y);
        return;
      }
      if (d(y)) {
        if (n.locked?.includes(y)) return;
        i("update:modelValue", a.value.filter((h) => h !== y));
      } else
        i("update:modelValue", [...a.value, y]);
    }
    return (y, h) => (e.openBlock(), e.createElementBlock("div", Zy, [
      l.multiple && r.value.length ? (e.openBlock(), e.createElementBlock("div", ef, [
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
              lf,
              e.toDisplayString(l.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": y.$t("移除 {name}", { name: B.name }),
              onClick: (p) => f(B.id)
            }, [...h[1] || (h[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, tf))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", nf, [
        h[2] || (h[2] = e.createElementVNode(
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
          "onUpdate:modelValue": h[0] || (h[0] = (B) => u.value = B),
          type: "search",
          placeholder: y.$t("搜索姓名、部门")
        }, null, 8, af), [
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
              sf,
              e.toDisplayString(B.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(B.people, (p) => (e.openBlock(), e.createElementBlock("button", {
                key: p.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: d(p.id) }]),
                "aria-selected": d(p.id),
                disabled: l.locked?.includes(p.id) && d(p.id),
                "data-test": `mm-pp-${p.id}`,
                onClick: (v) => f(p.id)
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
                  cf,
                  e.toDisplayString(p.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                d(p.id) ? (e.openBlock(), e.createElementBlock("b", df)) : e.createCommentVNode("v-if", !0)
              ], 10, rf))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        N.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          mf,
          e.toDisplayString(y.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, of)
    ]));
  }
}), Qe = /* @__PURE__ */ pe(uf, [["__scopeId", "data-v-60f28bb6"]]), pf = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, vf = { class: "ss-muted" }, kf = {
  key: 0,
  class: "ss-muted"
}, gf = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, yf = ["disabled"], ff = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, u = e.ref([]), a = e.ref([]), d = e.ref([]), o = e.ref(!1), m = e.ref(""), r = e.computed(() => d.value.length !== n.memberIds.length || d.value.some((y) => !n.memberIds.includes(y))), N = e.computed(() => n.memberIds.filter((y) => !d.value.includes(y)).map((y) => u.value.find((h) => h.id === y)?.name || n.members?.find((h) => h.id === y)?.name || y));
    e.watch(() => n.open, async (y) => {
      if (y) {
        d.value = [...n.memberIds], m.value = "";
        try {
          const h = await ae("people.list"), B = (n.members ?? []).filter((p) => !(h?.people ?? []).some((v) => v.id === p.id)).map((p) => ({ ...p, left: !1 }));
          u.value = [...h?.people ?? [], ...B], a.value = h?.depts ?? [];
        } catch (h) {
          m.value = se.errorMessage(h);
        }
      }
    }, { immediate: !0 });
    async function f() {
      o.value = !0, m.value = "";
      try {
        const y = [.../* @__PURE__ */ new Set([n.ownerId, ...d.value])], h = await ae("project.members", { id: n.projectId, memberIds: y });
        i("saved", h);
      } catch (y) {
        m.value = se.errorMessage(y);
      } finally {
        o.value = !1;
      }
    }
    return (y, h) => (e.openBlock(), e.createBlock(Ct, {
      open: l.open,
      title: y.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: h[2] || (h[2] = (B) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: h[1] || (h[1] = (B) => i("close"))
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
        ], 8, yf)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", pf, [
          e.createElementVNode(
            "p",
            vf,
            e.toDisplayString(y.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: d.value,
            "onUpdate:modelValue": h[0] || (h[0] = (B) => d.value = B),
            people: u.value,
            depts: a.value,
            locked: [l.ownerId],
            "locked-hint": y.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          N.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            kf,
            e.toDisplayString(y.$t("将移除：{names}", { names: N.value.join(y.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          m.value ? (e.openBlock(), e.createElementBlock("p", gf, [
            h[3] || (h[3] = e.createElementVNode(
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
}), $f = /* @__PURE__ */ pe(ff, [["__scopeId", "data-v-a1802897"]]), Nf = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, Vf = {
  key: 0,
  class: "mm-pd__loading"
}, Ef = {
  key: 1,
  class: "ss-note danger"
}, bf = { class: "mm-pd__head" }, hf = { class: "mm-pd__titlerow" }, _f = ["title"], Bf = ["aria-label"], wf = ["aria-current"], Sf = ["aria-label", "aria-expanded"], Df = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, Cf = ["disabled"], Tf = ["disabled"], If = { class: "mm-pd__metarow" }, Mf = { class: "mm-pd__meta" }, Af = ["aria-label"], zf = ["title", "aria-label"], jf = ["title"], Lf = {
  key: 0,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, Ff = ["aria-label"], Uf = { class: "ss-muted" }, Of = { class: "mm-block-list" }, Pf = { class: "t" }, Rf = ["onClick"], qf = {
  class: "mm-pd__tabs",
  role: "tablist"
}, Hf = ["aria-selected", "data-test", "onClick"], Kf = { key: 0 }, ul = 10, Wf = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = Me.useDialog(), a = $e.useNotificationStore(), d = e.ref(null), o = e.ref(!1), m = e.ref(!1), r = e.ref(""), N = e.ref("gantt"), f = e.ref(""), y = e.ref(null), h = e.ref(!1), B = e.ref(!1), p = e.ref(null), v = e.computed(() => d.value?.project ?? null), g = e.computed(() => v.value ? li(v.value.status) : 0), F = e.computed(() => !!v.value && v.value.ownerId === ke.value?.me.person?.id), z = e.computed(() => [
      { key: "gantt", title: t.t("甘特图"), count: void 0 },
      { key: "reports", title: t.t("进度报告"), count: v.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]), w = t.listSeparator(), D = e.computed(() => {
      const W = d.value?.members ?? [], T = v.value?.ownerId;
      return [...W.filter((b) => b.id === T), ...W.filter((b) => b.id !== T)];
    }), I = e.computed(() => D.value.length > ul ? D.value.slice(0, ul - 1) : D.value), q = e.computed(() => D.value.slice(I.value.length));
    let _ = 0, $ = !1;
    async function V() {
      const W = n.projectId;
      if (!W) return;
      const T = ++_;
      o.value = !0;
      try {
        const b = await ae("project.get", { id: W });
        if ($ || T !== _ || W !== n.projectId) return;
        d.value = b, i("role", ti(b.project, ke.value?.me.person?.id)), r.value = "";
      } catch (b) {
        !$ && T === _ && (r.value = se.errorMessage(b));
      } finally {
        !$ && T === _ && (o.value = !1);
      }
    }
    e.watch(() => n.projectId, () => {
      d.value = null, y.value = null, h.value = !1, B.value = !1, f.value = "", N.value = "gantt", V();
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      V();
    }), e.watch(() => n.focus?.seq, () => {
      n.focus && (N.value = n.focus.tab, f.value = n.focus.reportId || "");
    }, { immediate: !0 });
    async function E() {
      if (!v.value || m.value) return;
      const W = v.value.id;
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
          b?.ok ? (y.value = null, a.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), N.value = "summary") : y.value = ai(b?.items), await V(), i("changed");
        } catch (b) {
          !$ && n.projectId === W && (r.value = se.errorMessage(b));
        } finally {
          $ || (m.value = !1);
        }
      }
    }
    async function A() {
      await V(), i("changed");
    }
    async function K() {
      B.value = !1, a.success(t.t("成员已更新")), await V(), i("changed");
    }
    function J(W) {
      h.value && p.value && !p.value.contains(W.target) && (h.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", J)), e.onBeforeUnmount(() => {
      $ = !0, document.removeEventListener("click", J);
    }), (W, T) => (e.openBlock(), e.createElementBlock("section", Nf, [
      o.value && !d.value ? (e.openBlock(), e.createElementBlock("p", Vf, [
        T[5] || (T[5] = e.createElementVNode(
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
      r.value ? (e.openBlock(), e.createElementBlock("p", Ef, [
        T[6] || (T[6] = e.createElementVNode(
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
      d.value && v.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", bf, [
            e.createElementVNode("div", hf, [
              e.createElementVNode("h3", {
                title: v.value.desc || void 0
              }, e.toDisplayString(v.value.name), 9, _f),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(ni)(v.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(mt)[v.value.status]),
                3
                /* TEXT, CLASS */
              ),
              T[11] || (T[11] = e.createElementVNode(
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
                          class: e.normalizeClass(["mm-steps__line", { done: Y <= g.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: Y < g.value, on: Y === g.value }]),
                        "aria-current": Y === g.value ? "step" : void 0
                      }, [
                        T[7] || (T[7] = e.createElementVNode(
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
                      ], 10, wf)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, Bf),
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
                    "aria-expanded": h.value,
                    "data-test": "mm-project-more",
                    onClick: T[0] || (T[0] = e.withModifiers((b) => h.value = !h.value, ["stop"]))
                  }, [...T[8] || (T[8] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, Sf),
                  h.value ? (e.openBlock(), e.createElementBlock("div", Df, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !d.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: T[1] || (T[1] = (b) => {
                        h.value = !1, B.value = !0;
                      })
                    }, [
                      T[9] || (T[9] = e.createElementVNode(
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
                    ], 8, Cf),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: T[2] || (T[2] = (b) => {
                        h.value = !1, V();
                      })
                    }, [
                      T[10] || (T[10] = e.createElementVNode(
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
              d.value.can.close && v.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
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
              ], 8, Tf)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 负责人 / 成员数 / 创建时间 + 成员头像（2026-12-02 从概览挪上来） "),
            e.createElementVNode("div", If, [
              e.createElementVNode(
                "p",
                Mf,
                e.toDisplayString(W.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: d.value.ownerName, n: d.value.members.length, date: e.unref(Ft)(v.value.createdAt) })),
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
                  e.renderList(I.value, (b) => (e.openBlock(), e.createElementBlock("i", {
                    key: b.id,
                    role: "listitem",
                    class: e.normalizeClass({ owner: b.id === v.value.ownerId }),
                    style: e.normalizeStyle({ background: e.unref(fe)(b.name).color }),
                    title: b.id === v.value.ownerId ? W.$t("{name}（负责人）", { name: b.name }) : b.name,
                    "aria-label": b.name
                  }, e.toDisplayString(e.unref(fe)(b.name).text), 15, zf))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                q.value.length ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  role: "listitem",
                  class: "more",
                  title: q.value.map((b) => b.name).join(e.unref(w)),
                  "data-test": "mm-project-members-more"
                }, "+" + e.toDisplayString(q.value.length), 9, jf)) : e.createCommentVNode("v-if", !0)
              ], 8, Af)) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          y.value ? (e.openBlock(), e.createElementBlock("section", Lf, [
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
                onClick: T[3] || (T[3] = (b) => y.value = null)
              }, [...T[12] || (T[12] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Ff)
            ]),
            e.createElementVNode(
              "p",
              Uf,
              e.toDisplayString(W.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", Of, [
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
                  e.createElementVNode("span", Pf, [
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
                    T[13] || (T[13] = e.createElementVNode(
                      "i",
                      { class: "ri-arrow-right-s-line" },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 8, Rf)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("nav", qf, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(z.value, (b) => (e.openBlock(), e.createElementBlock("button", {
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
                  Kf,
                  e.toDisplayString(b.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, Hf))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          N.value === "gantt" ? (e.openBlock(), e.createBlock(ry, {
            key: 1,
            meetings: d.value.meetings,
            tasks: d.value.tasks
          }, null, 8, ["meetings", "tasks"])) : N.value === "reports" ? (e.openBlock(), e.createBlock(Iy, {
            key: 2,
            project: v.value,
            "focus-report-id": f.value,
            "can-generate": d.value.can.generateReport ?? v.value.status !== "archived",
            onChanged: A
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(Xy, {
            key: 3,
            project: v.value,
            can: d.value.can,
            members: d.value.members,
            generating: !!d.value.summaryGenerating,
            "is-owner": F.value,
            onChanged: A
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      d.value && v.value ? (e.openBlock(), e.createBlock($f, {
        key: 3,
        open: B.value,
        "project-id": v.value.id,
        "owner-id": v.value.ownerId,
        "member-ids": v.value.memberIds,
        members: d.value.members,
        onClose: T[4] || (T[4] = (b) => B.value = !1),
        onSaved: K
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Gf = /* @__PURE__ */ pe(Wf, [["__scopeId", "data-v-eaf6aae5"]]), xf = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, Yf = { class: "ss-field" }, Jf = ["placeholder"], Qf = { class: "ss-field" }, Xf = ["placeholder"], Zf = { class: "mm-pcd__cols" }, e1 = { class: "mm-pcd__f" }, t1 = { class: "mm-pcd__f" }, l1 = { class: "ss-muted" }, n1 = {
  key: 0,
  class: "ss-note danger"
}, a1 = ["disabled"], o1 = /* @__PURE__ */ e.defineComponent({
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
        const h = await ae("people.list");
        u.value = h?.people ?? [], a.value = h?.depts ?? [];
      } catch (h) {
        o.value = se.errorMessage(h);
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
      onClose: y[5] || (y[5] = (h) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: y[4] || (y[4] = (h) => i("close"))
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
        ], 8, a1)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", xf, [
          e.createElementVNode("label", Yf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(f.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": y[0] || (y[0] = (h) => m.name = h),
              type: "text",
              maxlength: "60",
              placeholder: f.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, Jf), [
              [e.vModelText, m.name]
            ])
          ]),
          e.createElementVNode("label", Qf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(f.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": y[1] || (y[1] = (h) => m.desc = h),
              rows: "3",
              placeholder: f.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, Xf), [
              [e.vModelText, m.desc]
            ])
          ]),
          e.createElementVNode("div", Zf, [
            e.createElementVNode("div", e1, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(f.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: m.ownerId,
                "onUpdate:modelValue": y[2] || (y[2] = (h) => m.ownerId = h),
                people: u.value,
                depts: a.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", t1, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(f.$t("项目成员（{n} 人）", { n: r.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: m.memberIds,
                "onUpdate:modelValue": y[3] || (y[3] = (h) => m.memberIds = h),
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
            l1,
            e.toDisplayString(f.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          o.value ? (e.openBlock(), e.createElementBlock("p", n1, [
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
}), s1 = /* @__PURE__ */ pe(o1, [["__scopeId", "data-v-ed67c1d7"]]), r1 = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, i1 = { class: "mm-pagehead" }, c1 = { class: "mm-search" }, d1 = ["placeholder", "aria-label"], m1 = { class: "mm-pagehead__right" }, u1 = ["aria-label"], p1 = ["aria-selected", "data-test", "onClick"], v1 = {
  key: 0,
  class: "ss-note danger"
}, k1 = { class: "mm-projects__grid" }, g1 = { class: "mm-plist" }, y1 = {
  key: 0,
  class: "mm-plist__empty"
}, f1 = {
  key: 1,
  class: "mm-plist__empty"
}, $1 = ["data-test", "onClick"], N1 = { class: "mm-pcard__top" }, V1 = {
  key: 0,
  class: "mm-pcard__over"
}, E1 = { class: "mm-pcard__bot" }, b1 = { class: "mm-bar" }, h1 = { class: "owner" }, _1 = { class: "mm-plist__foot" }, B1 = { class: "mm-projects__detail" }, w1 = {
  key: 1,
  class: "mm-projects__none"
}, S1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = ["active", "closing", "archived"], u = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, a = $e.useNotificationStore(), d = e.ref([]), o = e.ref("active"), m = e.ref(""), r = e.ref(""), N = e.ref(0), f = e.ref(null), y = e.ref(!1), h = e.ref(!1), B = e.ref(""), p = n;
    function v(b) {
      bt.value = b, p("role", b);
    }
    e.watch(r, (b) => {
      b || v("");
    });
    const g = e.computed(() => Object.fromEntries(i.map((b) => [b, d.value.filter((Y) => Y.status === b).length]))), F = e.computed(() => {
      const b = m.value.trim().toLowerCase();
      return d.value.filter((Y) => Y.status === o.value && (!b || `${Y.name} ${Y.ownerName}`.toLowerCase().includes(b)));
    }), z = (b) => typeof b.rate == "number" && Number.isFinite(b.rate) ? Ke(b.rate) : Bl(b.done, b.total);
    async function w() {
      h.value = !0;
      try {
        const b = await ae("project.list", {});
        d.value = Array.isArray(b) ? b : [], B.value = "", I();
      } catch (b) {
        B.value = se.errorMessage(b);
      } finally {
        h.value = !1;
      }
    }
    let D = !0;
    function I() {
      const b = d.value.find((Y) => Y.id === r.value);
      if (b) {
        b.status !== o.value && (o.value = b.status);
        return;
      }
      if (!(r.value && f.value)) {
        if (D && !g.value[o.value]) {
          const Y = i.find((oe) => g.value[oe] > 0);
          Y && (o.value = Y);
        }
        D = !1, r.value = F.value[0]?.id ?? "";
      }
    }
    e.watch(o, () => {
      F.value.some((b) => b.id === r.value) || (r.value = F.value[0]?.id ?? "");
    });
    function q(b) {
      r.value = b, f.value = null;
    }
    async function _(b) {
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
      const b = Ue.value;
      if (b.tab !== "projects") return;
      const Y = oi(b.link);
      if (!Y) return;
      let oe = Y.projectId || "", de = Y.reportId;
      if (b.link?.kind === "report" && !b.link.anchor && (oe = await _(b.link.id), oe === b.link.id && (de = void 0)), !oe) {
        a.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const ie = d.value.find((ee) => ee.id === oe);
      ie && (o.value = ie.status), m.value = "", r.value = oe, f.value = { tab: Y.tab, reportId: de, seq: b.seq };
    }
    e.watch(() => Ue.value.seq, () => {
      $();
    });
    async function V(b) {
      y.value = !1, a.success(t.t("项目已创建")), o.value = "active", m.value = "", await w(), b?.id && q(b.id);
    }
    let E = null, A = null, K = 0;
    function J() {
      E && clearTimeout(E), E = setTimeout(() => {
        E = null, K = Date.now(), w(), N.value += 1;
      }, 250);
    }
    function W() {
      E || Date.now() - K < 800 || J();
    }
    s({ refresh: W });
    let T = !1;
    return e.onMounted(async () => {
      K = Date.now(), await w(), !T && (await $(), !T && (A = Re((b) => {
        b.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(b.scope) || J();
      })));
    }), e.onBeforeUnmount(() => {
      T = !0, A?.(), A = null, E && clearTimeout(E), bt.value = "";
    }), (b, Y) => (e.openBlock(), e.createElementBlock("div", r1, [
      e.createCommentVNode(" 顶栏（2026-12-02）：去掉「项目」标题；搜索对齐左侧项目列表，状态筛选对齐右侧详情 "),
      e.createElementVNode("header", i1, [
        e.createElementVNode("label", c1, [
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
          }, null, 8, d1), [
            [e.vModelText, m.value]
          ])
        ]),
        e.createElementVNode("div", m1, [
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
                  e.toDisplayString(g.value[oe]),
                  1
                  /* TEXT */
                )
              ], 10, p1)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, u1),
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
      B.value ? (e.openBlock(), e.createElementBlock("p", v1, [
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
      e.createElementVNode("div", k1, [
        e.createElementVNode("aside", g1, [
          h.value && !d.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            y1,
            e.toDisplayString(b.$t("加载中…")),
            1
            /* TEXT */
          )) : F.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            f1,
            e.toDisplayString(m.value ? b.$t("没有匹配的项目") : u[o.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(F.value, (oe) => (e.openBlock(), e.createElementBlock("button", {
              key: oe.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: oe.id === r.value }]),
              "data-test": `mm-project-card-${oe.id}`,
              onClick: (de) => q(oe.id)
            }, [
              e.createElementVNode("span", N1, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(oe.name),
                  1
                  /* TEXT */
                ),
                oe.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  V1,
                  e.toDisplayString(b.$t("逾期 {n}", { n: oe.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", E1, [
                e.createElementVNode("i", b1, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${z(oe)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(z(oe)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  h1,
                  e.toDisplayString(oe.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, $1))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            _1,
            e.toDisplayString(b.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", B1, [
          r.value ? (e.openBlock(), e.createBlock(Gf, {
            key: 0,
            "project-id": r.value,
            "refresh-seq": N.value,
            focus: f.value,
            onChanged: w,
            onRole: v
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", w1, [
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
      e.createVNode(s1, {
        open: y.value,
        onClose: Y[3] || (Y[3] = (oe) => y.value = !1),
        onCreated: V
      }, null, 8, ["open"])
    ]));
  }
}), D1 = /* @__PURE__ */ pe(S1, [["__scopeId", "data-v-952ccf24"]]), C1 = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, T1 = { class: "mm-rec__tip" }, I1 = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, M1 = { class: "mm-rec__bar" }, A1 = ["disabled"], z1 = {
  key: 0,
  class: "mm-rec__dot"
}, j1 = { class: "mm-rec__meter" }, L1 = {
  key: 0,
  class: "ss-note warn"
}, F1 = ["src"], U1 = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, pl = 10, O1 = 15, P1 = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(l, { emit: s }) {
    const n = s, i = e.ref("idle"), u = e.ref(0), a = e.ref(0), d = e.ref(""), o = e.ref("");
    let m = null, r = null, N = [], f = null, y = 0, h = null, B = 0;
    function p() {
      f && (clearInterval(f), f = null), y && (cancelAnimationFrame(y), y = 0);
      try {
        m?.getTracks().forEach((w) => w.stop());
      } catch {
      }
      m = null;
      try {
        h?.close();
      } catch {
      }
      h = null, a.value = 0;
    }
    function v() {
      for (const w of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(w)) return w;
        } catch {
        }
      return "";
    }
    async function g() {
      d.value = "", o.value && (URL.revokeObjectURL(o.value), o.value = ""), n("reset");
      try {
        m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (D) {
        d.value = D?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: D?.message || "-" }), p();
        return;
      }
      const w = v();
      try {
        r = w ? new MediaRecorder(m, { mimeType: w }) : new MediaRecorder(m);
      } catch (D) {
        d.value = t.t("这台电脑不支持录音：{p0}", { p0: D?.message || "-" }), p();
        return;
      }
      N = [], r.ondataavailable = (D) => {
        D.data && D.data.size && N.push(D.data);
      }, r.onstop = () => void z(r?.mimeType || w);
      try {
        h = new AudioContext();
        const D = h.createAnalyser();
        D.fftSize = 1024, h.createMediaStreamSource(m).connect(D);
        const I = new Uint8Array(D.fftSize), q = () => {
          D.getByteTimeDomainData(I);
          let _ = 0;
          for (const $ of I) _ = Math.max(_, Math.abs($ - 128));
          a.value = Math.min(100, Math.round(_ / 128 * 140)), y = requestAnimationFrame(q);
        };
        q();
      } catch {
      }
      B = Date.now(), u.value = 0, i.value = "recording", r.start(250), f = setInterval(() => {
        u.value = Math.floor((Date.now() - B) / 1e3), u.value >= O1 && F();
      }, 200);
    }
    function F() {
      r && r.state !== "inactive" && r.stop(), f && (clearInterval(f), f = null);
    }
    async function z(w) {
      const D = Math.round((Date.now() - B) / 100) / 10;
      p(), i.value = "done", u.value = Math.round(D);
      const I = new Blob(N, { type: w || "audio/webm" });
      if (!I.size) {
        d.value = t.t("没有录到声音，请重录");
        return;
      }
      o.value = URL.createObjectURL(I);
      const q = new Uint8Array(await I.arrayBuffer());
      let _ = "";
      for (let V = 0; V < q.length; V += 32768) _ += String.fromCharCode(...q.subarray(V, V + 32768));
      const $ = /ogg/.test(w) ? "ogg" : /mp4/.test(w) ? "m4a" : "webm";
      n("recorded", { data: btoa(_), ext: $, seconds: D });
    }
    return e.onBeforeUnmount(() => {
      try {
        r && r.state !== "inactive" && r.stop();
      } catch {
      }
      p(), o.value && URL.revokeObjectURL(o.value);
    }), (w, D) => (e.openBlock(), e.createElementBlock("div", C1, [
      e.createElementVNode(
        "p",
        T1,
        e.toDisplayString(w.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        I1,
        e.toDisplayString(l.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", M1, [
        i.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", i.value === "idle" ? "primary" : ""]),
          disabled: l.disabled,
          "data-test": "mm-rec-start",
          onClick: g
        }, [
          D[0] || (D[0] = e.createElementVNode(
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
        ], 10, A1)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: F
        }, [
          D[1] || (D[1] = e.createElementVNode(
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
            class: e.normalizeClass(["mm-rec__time", { live: i.value === "recording", short: u.value > 0 && u.value < pl && i.value !== "recording" }])
          },
          [
            i.value === "recording" ? (e.openBlock(), e.createElementBlock("i", z1)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(w.$t("{s} 秒", { s: u.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", j1, [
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
      i.value === "done" && u.value < pl ? (e.openBlock(), e.createElementBlock("p", L1, [
        D[2] || (D[2] = e.createElementVNode(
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
      o.value ? (e.openBlock(), e.createElementBlock("audio", {
        key: 1,
        src: o.value,
        controls: "",
        class: "mm-rec__audio",
        "data-test": "mm-rec-preview"
      }, null, 8, F1)) : e.createCommentVNode("v-if", !0),
      d.value ? (e.openBlock(), e.createElementBlock("p", U1, [
        D[3] || (D[3] = e.createElementVNode(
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
}), zl = /* @__PURE__ */ pe(P1, [["__scopeId", "data-v-f9d93abd"]]), R1 = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, q1 = { class: "mm-sp__head" }, H1 = { class: "ss-actions" }, K1 = ["disabled"], W1 = ["disabled", "title"], G1 = {
  key: 0,
  class: "ss-note warn"
}, x1 = { class: "ss-muted mm-sv__tip" }, Y1 = {
  key: 2,
  class: "ss-note danger"
}, J1 = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, Q1 = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, X1 = { class: "mm-sv__num" }, Z1 = { class: "mm-sv__bar" }, e$ = { class: "mm-bar" }, t$ = { class: "mm-sv__tools" }, l$ = {
  class: "mm-subtabs",
  role: "tablist"
}, n$ = ["aria-selected", "data-test", "onClick"], a$ = { class: "mm-search" }, o$ = ["placeholder", "aria-label"], s$ = { class: "ss-table-wrap" }, r$ = { class: "ss-table mm-sv__table" }, i$ = { class: "mm-sv__ck" }, c$ = ["checked", "disabled", "aria-label", "title"], d$ = { class: "num" }, m$ = { key: 0 }, u$ = {
  colspan: "7",
  class: "mm-sv__empty"
}, p$ = ["data-test"], v$ = { class: "mm-sv__ck" }, k$ = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], g$ = ["data-test"], y$ = { class: "mm-sv__st" }, f$ = ["title"], $$ = ["title", "data-test"], N$ = ["title", "data-test"], V$ = { class: "mono" }, E$ = ["data-test"], b$ = { class: "mono" }, h$ = { class: "num" }, _$ = ["disabled", "data-test", "onClick"], B$ = ["disabled", "onClick"], w$ = ["disabled", "data-test", "onClick"], S$ = ["disabled", "data-test", "title", "onClick"], D$ = ["disabled", "data-test", "onClick"], C$ = ["disabled", "data-test", "onClick"], T$ = ["disabled", "data-test", "onClick"], I$ = ["disabled", "data-test", "onClick"], M$ = ["disabled", "data-test", "onClick"], A$ = ["onClick"], z$ = { class: "mm-sv__foot" }, j$ = ["aria-label"], L$ = ["disabled", "aria-label"], F$ = ["aria-current", "onClick"], U$ = ["disabled", "aria-label"], O$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, P$ = { class: "mm-sv__f" }, R$ = { class: "mm-sv__f" }, q$ = {
  key: 0,
  class: "ss-muted"
}, H$ = { class: "mm-sv__consent" }, K$ = {
  key: 0,
  class: "ss-note danger"
}, W$ = ["disabled"], G$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, x$ = { class: "mm-sv__f" }, Y$ = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, J$ = { class: "mm-sv__consent" }, Q$ = ["disabled"], X$ = { key: 0 }, Z$ = { key: 1 }, eN = {
  key: 1,
  class: "ss-note danger"
}, tN = ["disabled"], lN = 8, nN = /* @__PURE__ */ e.defineComponent({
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
    ], n = l, i = Me.useDialog(), u = $e.useNotificationStore(), a = e.ref([]), d = e.ref(!1), o = e.ref(!1), m = e.ref(""), r = e.ref({}), N = e.ref(null), f = e.ref("all"), y = e.ref(""), h = e.ref(1), B = e.ref(!1), p = e.reactive({ personId: "", path: "", consent: !1 }), v = e.ref(""), g = e.ref(null), F = e.ref(!1), z = e.reactive({ personId: "", consent: !1, recorded: null }), w = e.ref(""), D = e.computed(() => !!ke.value?.pushChannel || !!ke.value?.wecomConnected), I = e.computed(() => ke.value?.me.person?.id || ""), q = e.computed(() => !!ke.value?.me.isAdmin);
    function _(H) {
      const k = H.collectedBy && H.collectedBy !== H.person.id ? t.t("{name} 代为采集", { name: H.collectedByName || H.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: H.consentBy && H.consentBy !== H.person.id ? H.consentByName || H.consentBy : t.t("本人"), by: k });
    }
    function $(H) {
      const k = H.quality;
      return k ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: k.speechSec, snr: k.snrDb, lv: k.levelDb }) : "";
    }
    function V(H) {
      return (H.samples || []).map((k) => t.t("{title}（{s} 秒）", { title: k.meetingTitle || k.meetingId, s: k.seconds })).join(`
`);
    }
    const E = e.computed(() => ke.value?.pushChannel === "webhook"), A = e.computed(() => a.value.filter((H) => H.status === "collected").length), K = e.computed(() => Bl(A.value, a.value.length)), J = (H) => H === "all" ? a.value.length : a.value.filter((k) => k.status === H).length, W = e.computed(() => a.value.filter((H) => f.value === "all" || H.status === f.value).filter((H) => Kt(H.person, H.deptName, y.value)).sort((H, k) => H.status === k.status ? (k.enrolledAt || 0) - (H.enrolledAt || 0) : H.status === "missing" ? -1 : 1)), T = e.computed(() => Dl(W.value, h.value, lN)), b = e.ref(/* @__PURE__ */ new Set()), Y = e.ref(null), oe = e.computed(() => b.value.size > 0), de = e.computed(() => W.value.filter((H) => !H.left).map((H) => H.person.id)), ie = e.computed(() => Cl(b.value, de.value));
    e.watch([ie, Y], ([H, k]) => {
      k && (k.indeterminate = H === "some");
    }, { immediate: !0 });
    const ee = e.computed(() => cl(a.value, b.value)), U = e.computed(() => a.value.filter((H) => !H.left && H.status === "missing").length), j = e.computed(() => oe.value ? t.t("复制所选 {n} 人的链接", { n: ee.value.rows.length }) : U.value ? t.t("复制采集链接（未采集 {n} 人）", { n: U.value }) : t.t("复制采集链接")), c = e.computed(() => oe.value ? E.value ? t.t("发到企微群（所选 {n} 人）", { n: ee.value.rows.length }) : t.t("推送给所选 {n} 人", { n: ee.value.rows.length }) : E.value ? t.t("发送到企微群（未采集 {n} 人）", { n: U.value }) : t.t("推送到企微（未采集 {n} 人）", { n: U.value }));
    function R(H) {
      if (H.left) return;
      const k = new Set(b.value);
      k.has(H.person.id) ? k.delete(H.person.id) : k.add(H.person.id), b.value = k;
    }
    function M() {
      b.value = si(b.value, de.value);
    }
    function ne() {
      b.value = /* @__PURE__ */ new Set();
    }
    async function Q() {
      d.value = !0;
      try {
        const H = await ae("voiceprint.list");
        if (a.value = Array.isArray(H) ? H : [], b.value.size) {
          const k = new Set(a.value.filter((G) => !G.left).map((G) => G.person.id)), S = new Set([...b.value].filter((G) => k.has(G)));
          S.size !== b.value.size && (b.value = S);
        }
        m.value = "";
      } catch (H) {
        m.value = se.errorMessage(H);
      } finally {
        d.value = !1;
      }
    }
    e.watch(() => n.refreshSeq, () => {
      Q();
    }, { immediate: !0 }), e.watch(() => z.personId, () => {
      z.consent = !1;
    });
    const L = (H) => a.value.find((k) => k.person.id === H)?.person.name || n.people.find((k) => k.id === H)?.name || H, C = e.computed(() => {
      const H = a.value.find((G) => G.person.id === z.personId), k = H?.person || n.people.find((G) => G.id === z.personId), S = H?.deptName || n.depts.find((G) => G.id === k?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: S,
        name: k?.name || ""
      });
    });
    async function x() {
      const H = await ae("voiceprint.link"), k = {};
      if (H && typeof H == "object" && Array.isArray(H.links))
        for (const ue of H.links) ue?.personId && ue.url && (k[ue.personId] = ue.url);
      const S = ke.value?.me.person?.id, G = St(H);
      if (S && G && !k[S] && (k[S] = G), !Object.keys(k).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return r.value = k, k;
    }
    async function re() {
      o.value = !0, m.value = "";
      try {
        const H = await x(), k = cl(a.value, b.value, { fallbackAll: !0 }), S = k.rows.filter((ue) => H[ue.person.id]);
        if (!S.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const G = S.map((ue) => `${ue.person.name}${ue.deptName ? ` · ${ue.deptName}` : ""}${t.t("：")}${H[ue.person.id]}`).join(`
`);
        await Dt(G) ? u.success(k.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: S.length }) : k.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: S.length }) : t.t("已复制 {n} 人的采集链接", { n: S.length })) : m.value = t.t("复制失败，请重试");
      } catch (H) {
        m.value = se.errorMessage(H);
      } finally {
        o.value = !1;
      }
    }
    async function me(H) {
      o.value = !0, m.value = "";
      try {
        const S = (r.value[H.person.id] ? r.value : await x())[H.person.id];
        if (!S) throw new Error(t.t("没拿到 {name} 的采集链接", { name: H.person.name }));
        await Dt(S) && u.success(t.t("已复制 {name} 的采集链接", { name: H.person.name }));
      } catch (k) {
        m.value = se.errorMessage(k);
      } finally {
        o.value = !1;
      }
    }
    async function ye() {
      const H = ee.value, k = H.mode === "picked", S = k && H.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: H.collected }) : "";
      if (await i.confirm({
        title: E.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: k ? (E.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: H.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: H.rows.length })) + S : E.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        o.value = !0, m.value = "", N.value = null;
        try {
          const ue = await ae(
            "voiceprint.send",
            k ? { personIds: H.rows.map((De) => De.person.id) } : void 0
          );
          N.value = { sent: Number(ue?.sent) || 0, failed: Array.isArray(ue?.failed) ? ue.failed : [] }, ue?.skipped ? u.success(t.t("所有人都已采集过声纹，不用再发")) : N.value.failed.length || u.success(ue?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (ue) {
          m.value = se.errorMessage(ue);
        } finally {
          o.value = !1;
        }
      }
    }
    async function he(H) {
      if (await i.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: H.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        o.value = !0, m.value = "";
        try {
          await ae("voiceprint.delete", { personId: H.person.id }), u.success(t.t("已删除并撤回授权")), await Q();
        } catch (S) {
          m.value = se.errorMessage(S);
        } finally {
          o.value = !1;
        }
      }
    }
    async function Ve(H) {
      if (await i.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: H.person.name, n: H.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        o.value = !0, m.value = "";
        try {
          await ae("voiceprint.samples.clear", { personId: H.person.id }), u.success(t.t("已删除补充样本")), await Q();
        } catch (S) {
          m.value = se.errorMessage(S);
        } finally {
          o.value = !1;
        }
      }
    }
    async function Se(H) {
      const k = !H.autoLearn;
      if (!(!k && !await i.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: H.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        o.value = !0, m.value = "";
        try {
          await ae("voiceprint.autoLearn.set", { enabled: k, ...H.person.id !== I.value ? { personId: H.person.id } : {} }), u.success(k ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await Q();
        } catch (S) {
          m.value = se.errorMessage(S);
        } finally {
          o.value = !1;
        }
      }
    }
    function ge(H) {
      Object.assign(p, { personId: H, path: "", consent: !1 }), v.value = "", g.value && (g.value.value = ""), B.value = !0;
    }
    function Te(H) {
      const k = H.target.files?.[0];
      p.path = di(k), v.value = k && !p.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function Ie() {
      o.value = !0, v.value = "";
      try {
        await ae("voiceprint.enroll", { personId: p.personId, path: p.path, consent: !0 }), B.value = !1, u.success(t.t("声纹已采集")), await Q();
      } catch (H) {
        v.value = se.errorMessage(H);
      } finally {
        o.value = !1;
      }
    }
    function Be(H) {
      Object.assign(z, { personId: H, consent: !1, recorded: null }), w.value = "", F.value = !0;
    }
    async function we() {
      if (!(!z.recorded || !z.personId)) {
        o.value = !0, w.value = "";
        try {
          const H = await ae("voiceprint.enrollData", {
            personId: z.personId,
            consent: !0,
            data: z.recorded.data,
            ext: z.recorded.ext
          });
          F.value = !1, u.success(H?.seconds ? t.t("声纹已采集（{s} 秒）", { s: H.seconds }) : t.t("声纹已采集")), await Q();
        } catch (H) {
          w.value = se.errorMessage(H);
        } finally {
          o.value = !1;
        }
      }
    }
    return (H, k) => (e.openBlock(), e.createElementBlock("div", R1, [
      e.createElementVNode("header", q1, [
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
        e.createElementVNode("div", H1, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value || oe.value && !ee.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: re
          }, [
            k[16] || (k[16] = e.createElementVNode(
              "i",
              { class: "ri-link" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(j.value),
              1
              /* TEXT */
            )
          ], 8, K1),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !D.value || oe.value && !ee.value.rows.length,
            title: D.value ? "" : H.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: ye
          }, [
            k[17] || (k[17] = e.createElementVNode(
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
          ], 8, W1)
        ])
      ]),
      D.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", G1, [
        k[18] || (k[18] = e.createElementVNode(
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
        x1,
        e.toDisplayString(H.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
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
            " " + e.toDisplayString(H.$t("已推送 {a} 人", { a: N.value.sent })),
            1
            /* TEXT */
          ),
          N.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(H.$t("，{b} 人失败：{names}", { b: N.value.failed.length, names: N.value.failed.slice(0, 6).map((S) => H.$t("{p0}（{p1}）", { p0: L(S.personId), p1: e.unref(be)(S.error, H.$t("发送失败")) })).join(H.$t("；")) })),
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
      m.value ? (e.openBlock(), e.createElementBlock("p", Y1, [
        k[19] || (k[19] = e.createElementVNode(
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
      oe.value ? (e.openBlock(), e.createElementBlock("div", J1, [
        k[20] || (k[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(H.$t("已选 {n} 人", { n: ee.value.rows.length })),
            1
            /* TEXT */
          ),
          ee.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(H.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: ee.value.collected })),
                1
                /* TEXT */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        k[21] || (k[21] = e.createElementVNode(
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
          e.toDisplayString(H.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Q1, [
        e.createElementVNode("div", X1, [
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
            "/ " + e.toDisplayString(H.$t("{n} 人", { n: a.value.length })),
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
        e.createElementVNode("div", Z1, [
          e.createElementVNode("i", e$, [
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
            e.toDisplayString(H.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: K.value, n: a.value.length - A.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", t$, [
        e.createElementVNode("nav", l$, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(s, (S) => e.createElementVNode("button", {
              key: S.key,
              type: "button",
              role: "tab",
              "aria-selected": f.value === S.key,
              class: e.normalizeClass({ on: f.value === S.key }),
              "data-test": `mm-vp-filter-${S.key}`,
              onClick: (G) => {
                f.value = S.key, h.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(S.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(J(S.key)),
                1
                /* TEXT */
              )
            ], 10, n$)),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        k[25] || (k[25] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", a$, [
          k[22] || (k[22] = e.createElementVNode(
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
            "onUpdate:modelValue": k[0] || (k[0] = (S) => y.value = S),
            type: "search",
            placeholder: H.$t("搜索员工"),
            "aria-label": H.$t("搜索员工"),
            onInput: k[1] || (k[1] = (S) => h.value = 1)
          }, null, 40, o$), [
            [e.vModelText, y.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: k[2] || (k[2] = (S) => Be(""))
        }, [
          k[23] || (k[23] = e.createElementVNode(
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
          onClick: k[3] || (k[3] = (S) => ge(""))
        }, [
          k[24] || (k[24] = e.createElementVNode(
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
      e.createElementVNode("div", s$, [
        e.createElementVNode("table", r$, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", i$, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: Y,
                  type: "checkbox",
                  checked: ie.value === "all",
                  disabled: !de.value.length,
                  "aria-label": H.$t("全选当前筛选结果"),
                  title: H.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: de.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: M
                }, null, 40, c$)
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
                d$,
                e.toDisplayString(H.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            T.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", m$, [
              e.createElementVNode(
                "td",
                u$,
                e.toDisplayString(d.value ? H.$t("加载中…") : H.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(T.value.rows, (S) => (e.openBlock(), e.createElementBlock("tr", {
                key: S.person.id,
                class: e.normalizeClass({ picked: b.value.has(S.person.id) }),
                "data-test": `mm-vp-row-${S.person.id}`
              }, [
                e.createElementVNode("td", v$, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: b.value.has(S.person.id),
                    disabled: !!S.left,
                    "aria-label": H.$t("选择 {name}", { name: S.person.name }),
                    title: S.left ? H.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${S.person.id}`,
                    onChange: (G) => R(S)
                  }, null, 40, k$)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(rt, {
                    name: S.person.name
                  }, null, 8, ["name"]),
                  S.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${S.person.id}`
                  }, e.toDisplayString(H.$t("已离职")), 9, g$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(S.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", y$, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", S.status === "collected" ? "ok" : "warn"]),
                      title: $(S)
                    }, e.toDisplayString(S.status === "collected" ? H.$t("已采集") : H.$t("未采集")), 11, f$),
                    S.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: H.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${S.person.id}`
                    }, e.toDisplayString(H.$t("建议重录")), 9, $$)) : e.createCommentVNode("v-if", !0),
                    S.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: H.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${S.person.id}`
                    }, [
                      k[26] || (k[26] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(S.extraCount ? H.$t("会议补充 {n} 条", { n: S.extraCount }) : H.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, N$)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", V$, [
                  e.createTextVNode(
                    e.toDisplayString(S.consentAt ? e.unref(We)(S.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  S.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${S.person.id}`
                  }, e.toDisplayString(_(S)), 9, E$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  b$,
                  e.toDisplayString(S.enrolledAt ? e.unref(We)(S.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", h$, [
                  S.status === "collected" && S.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: o.value,
                    "data-test": `mm-vp-del-${S.person.id}`,
                    onClick: (G) => he(S)
                  }, e.toDisplayString(H.$t("删除（已离职）")), 9, _$)) : S.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      S.person.id === I.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (G) => Se(S)
                          }, e.toDisplayString(S.autoLearn ? H.$t("关闭会议补充") : H.$t("开启会议补充")), 9, B$),
                          k[27] || (k[27] = e.createElementVNode(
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
                      )) : q.value && S.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-learn-off-${S.person.id}`,
                            onClick: (G) => Se(S)
                          }, e.toDisplayString(H.$t("关闭会议补充")), 9, w$),
                          k[28] || (k[28] = e.createElementVNode(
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
                      S.extraCount && (S.person.id === I.value || q.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-samples-clear-${S.person.id}`,
                            title: V(S),
                            onClick: (G) => Ve(S)
                          }, e.toDisplayString(H.$t("删除补充样本")), 9, S$),
                          k[29] || (k[29] = e.createElementVNode(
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
                      S.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 3 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-copy-${S.person.id}`,
                            onClick: (G) => me(S)
                          }, e.toDisplayString(H.$t("复制重录链接")), 9, D$),
                          k[30] || (k[30] = e.createElementVNode(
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
                        "data-test": `mm-vp-rec-${S.person.id}`,
                        onClick: (G) => Be(S.person.id)
                      }, e.toDisplayString(H.$t("现场重录")), 9, C$),
                      k[31] || (k[31] = e.createElementVNode(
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
                        "data-test": `mm-vp-del-${S.person.id}`,
                        onClick: (G) => he(S)
                      }, e.toDisplayString(H.$t("删除（撤回授权）")), 9, T$)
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
                        "data-test": `mm-vp-rec-${S.person.id}`,
                        onClick: (G) => Be(S.person.id)
                      }, e.toDisplayString(H.$t("现场录音")), 9, I$),
                      k[32] || (k[32] = e.createElementVNode(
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
                        "data-test": `mm-vp-copy-${S.person.id}`,
                        onClick: (G) => me(S)
                      }, e.toDisplayString(H.$t("复制链接")), 9, M$),
                      k[33] || (k[33] = e.createElementVNode(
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
                        onClick: (G) => ge(S.person.id)
                      }, e.toDisplayString(H.$t("代为采集")), 9, A$)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, p$))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", z$, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(H.$t("共 {n} 人", { n: W.value.length })),
          1
          /* TEXT */
        ),
        k[36] || (k[36] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        T.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": H.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: T.value.page <= 1,
            "aria-label": H.$t("上一页"),
            onClick: k[4] || (k[4] = (S) => h.value = T.value.page - 1)
          }, [...k[34] || (k[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, L$),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(T.value.pages, (S) => (e.openBlock(), e.createElementBlock("button", {
              key: S,
              type: "button",
              class: e.normalizeClass({ on: S === T.value.page }),
              "aria-current": S === T.value.page ? "page" : void 0,
              onClick: (G) => h.value = S
            }, e.toDisplayString(S), 11, F$))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: T.value.page >= T.value.pages,
            "aria-label": H.$t("下一页"),
            onClick: k[5] || (k[5] = (S) => h.value = T.value.page + 1)
          }, [...k[35] || (k[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, U$)
        ], 8, j$)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(Ct, {
        open: B.value,
        title: H.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: H.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: k[9] || (k[9] = (S) => B.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: k[8] || (k[8] = (S) => B.value = !1)
            },
            e.toDisplayString(H.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !p.personId || !p.path || !p.consent,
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
              e.toDisplayString(H.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, W$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", O$, [
            e.createElementVNode("div", P$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(H.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: p.personId,
                "onUpdate:modelValue": k[6] || (k[6] = (S) => p.personId = S),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", R$, [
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
                  ref: g,
                  type: "file",
                  accept: ".mp3,.m4a,.wav,.aac,.amr,.flac,.ogg,.opus,.wma,.webm,.caf,.aiff,audio/*",
                  "data-test": "mm-vp-file",
                  onChange: Te
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              p.path ? (e.openBlock(), e.createElementBlock(
                "small",
                q$,
                e.toDisplayString(p.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", H$, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": k[7] || (k[7] = (S) => p.consent = S),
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
                e.toDisplayString(H.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            v.value ? (e.openBlock(), e.createElementBlock("p", K$, [
              k[37] || (k[37] = e.createElementVNode(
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
      e.createVNode(Ct, {
        open: F.value,
        title: H.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: H.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: k[15] || (k[15] = (S) => F.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: k[14] || (k[14] = (S) => F.value = !1)
            },
            e.toDisplayString(H.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !z.personId || !z.recorded || !z.consent,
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
              e.toDisplayString(H.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, tN)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", G$, [
            e.createElementVNode("div", x$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(H.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: z.personId,
                "onUpdate:modelValue": k[10] || (k[10] = (S) => z.personId = S),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              z.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                Y$,
                e.toDisplayString(H.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            F.value ? (e.openBlock(), e.createBlock(zl, {
              key: 0,
              script: C.value,
              disabled: o.value,
              onRecorded: k[11] || (k[11] = (S) => z.recorded = S),
              onReset: k[12] || (k[12] = (S) => z.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", J$, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": k[13] || (k[13] = (S) => z.consent = S),
                type: "checkbox",
                disabled: !z.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, Q$), [
                [e.vModelCheckbox, z.consent]
              ]),
              z.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                Z$,
                e.toDisplayString(z.personId === I.value ? H.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : H.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                X$,
                e.toDisplayString(H.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            w.value ? (e.openBlock(), e.createElementBlock("p", eN, [
              k[38] || (k[38] = e.createElementVNode(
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
}), aN = /* @__PURE__ */ pe(nN, [["__scopeId", "data-v-69ad4877"]]), oN = {
  class: "mm-so",
  "data-test": "mm-org"
}, sN = { class: "mm-sp__head" }, rN = { class: "ss-actions" }, iN = ["disabled"], cN = ["disabled"], dN = {
  key: 0,
  class: "ss-note warn"
}, mN = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, uN = {
  key: 2,
  class: "ss-note danger"
}, pN = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, vN = { class: "mm-so__lasthead" }, kN = {
  key: 0,
  class: "ss-chip bad"
}, gN = {
  key: 0,
  class: "ss-note danger"
}, yN = { class: "mm-so__diff" }, fN = ["disabled", "aria-expanded", "onClick"], $N = {
  key: 1,
  class: "mm-so__names"
}, NN = {
  key: 4,
  class: "ss-muted"
}, VN = { class: "mm-so__cols" }, EN = ["aria-label"], bN = { class: "mm-so__cap" }, hN = ["data-test", "onClick"], _N = {
  key: 0,
  class: "ss-muted"
}, BN = { class: "ss-table-wrap" }, wN = { class: "ss-table" }, SN = { key: 0 }, DN = {
  colspan: "7",
  class: "mm-so__empty"
}, CN = ["data-test"], TN = ["placeholder"], IN = ["placeholder"], MN = { class: "mm-so__ops" }, AN = ["disabled", "onClick"], zN = ["title"], jN = { class: "mono" }, LN = { class: "mm-so__ops" }, FN = ["data-test", "onClick"], UN = /* @__PURE__ */ e.defineComponent({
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
    ], i = l, u = s, a = $e.useNotificationStore(), d = e.ref(!1), o = e.ref(""), m = e.ref(null), r = e.ref(""), N = e.ref(""), f = e.computed(() => !!ke.value?.wecomConnected), y = (V) => ke.value?.org.source !== "demo" || !!V.wecomIdManual, h = (V) => V.mobile || V.wecomUserId && y(V) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), B = e.ref(""), p = e.reactive({ mobile: "", wecomUserId: "" });
    function v(V) {
      B.value = V.id, p.mobile = V.mobile || "", p.wecomUserId = V.wecomUserId && y(V) ? V.wecomUserId : "";
    }
    async function g(V) {
      d.value = !0, o.value = "";
      try {
        const E = { personId: V.id, mobile: p.mobile.trim() };
        (p.wecomUserId.trim() || y(V)) && (E.wecomUserId = p.wecomUserId.trim()), await ae("org.person.contact", E), B.value = "", a.success(t.t("已保存")), u("changed");
      } catch (E) {
        o.value = se.errorMessage(E);
      } finally {
        d.value = !1;
      }
    }
    async function F() {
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
    const z = e.computed(() => m.value ?? ke.value?.org.lastSync ?? null), w = e.computed(() => i.people.filter((V) => V.deptId === N.value && !V.left)), D = (V) => i.people.find((E) => E.id === V)?.name || V, I = (V) => i.people.filter((E) => E.deptId === V && !E.left).length, q = (V) => V.leaderIds.map(D).join(t.t("、")), _ = (V) => {
      const E = i.depts.find((A) => A.id === N.value);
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
    return (V, E) => (e.openBlock(), e.createElementBlock("div", oN, [
      e.createElementVNode("header", sN, [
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
              onClick: E[0] || (E[0] = (A) => e.unref(Ae)(e.unref(Pe).contacts))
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
        e.createElementVNode("div", rN, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value,
            "data-test": "mm-org-import",
            onClick: F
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
          ], 8, iN),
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
          ], 8, cN)
        ])
      ]),
      f.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", dN, [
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
      z.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", mN, [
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
            e.renderList(z.value.warnings, (A, K) => (e.openBlock(), e.createElementBlock(
              "p",
              { key: K },
              e.toDisplayString(A),
              1
              /* TEXT */
            ))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      o.value ? (e.openBlock(), e.createElementBlock("p", uN, [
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
      z.value ? (e.openBlock(), e.createElementBlock("section", pN, [
        e.createElementVNode("div", vN, [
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
            e.toDisplayString(e.unref(We)(z.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(V.$t("操作人 {name}", { name: D(z.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", z.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(z.value.source === "wecom" ? V.$t("企微通讯录") : z.value.source === "import" ? V.$t("导入的通讯录") : V.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          z.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            kN,
            e.toDisplayString(V.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        z.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          gN,
          e.toDisplayString(e.unref(be)(z.value.error, V.$t("同步出错"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", yN, [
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
                  disabled: !z.value[A.key].length,
                  "aria-expanded": r.value === A.key,
                  onClick: (K) => r.value = r.value === A.key ? "" : A.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(z.value[A.key].length),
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
                ], 8, fN)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        r.value && z.value[r.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          $N,
          e.toDisplayString(z.value[r.value].map(D).join(V.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        NN,
        e.toDisplayString(V.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", VN, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": V.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            bN,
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
              onClick: (K) => N.value = A.id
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
                e.toDisplayString(V.$t("{n} 人", { n: I(A.id) })) + " · " + e.toDisplayString(V.$t("负责人 {names}", { names: q(A) || "—" })),
                1
                /* TEXT */
              )
            ], 10, hN))),
            128
            /* KEYED_FRAGMENT */
          )),
          l.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            _N,
            e.toDisplayString(V.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, EN),
        e.createElementVNode("div", BN, [
          e.createElementVNode("table", wN, [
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
              w.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", SN, [
                e.createElementVNode(
                  "td",
                  DN,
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
                    e.createVNode(rt, {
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
                    e.toDisplayString(A.leaderId ? D(A.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    _(A.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", _(A.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(_(A.id) === 1 ? V.$t("第一负责人") : V.$t("负责人 {n}", { n: _(A.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  B.value === A.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": E[1] || (E[1] = (K) => p.wecomUserId = K),
                          class: "mm-so__in mono",
                          placeholder: V.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, TN), [
                          [e.vModelText, p.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": E[2] || (E[2] = (K) => p.mobile = K),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: V.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, IN), [
                          [e.vModelText, p.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", MN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: d.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (K) => g(A)
                        }, e.toDisplayString(V.$t("保存")), 9, AN),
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
                        title: h(A)
                      }, e.toDisplayString(A.wecomUserId && y(A) ? A.wecomUserId : "—"), 9, zN),
                      e.createElementVNode(
                        "td",
                        jN,
                        e.toDisplayString(A.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", LN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${A.id}`,
                          onClick: (K) => v(A)
                        }, e.toDisplayString(V.$t("编辑")), 9, FN)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, CN))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), ON = /* @__PURE__ */ pe(UN, [["__scopeId", "data-v-2128e70b"]]), PN = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, RN = { class: "mm-sp__head" }, qN = {
  key: 0,
  class: "ss-note danger"
}, HN = { class: "mm-sr__cols" }, KN = { class: "mm-sr__card" }, WN = { class: "ss-muted" }, GN = { class: "mm-sr__card" }, xN = { class: "ss-muted" }, YN = {
  key: 1,
  class: "ss-note warn"
}, JN = { class: "ss-actions" }, QN = ["disabled"], XN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = Me.useDialog(), a = $e.useNotificationStore(), d = e.ref(!1), o = e.ref(""), m = e.reactive({ adminIds: [], projectCreatorIds: [] }), r = (p, v) => p.length === v.length && p.every((g) => v.includes(g)), N = e.computed(() => !r(m.adminIds, n.settings.adminIds) || !r(m.projectCreatorIds, n.settings.projectCreatorIds)), f = e.computed(() => ke.value?.me.person?.id || ""), y = e.computed(() => !!f.value && n.settings.adminIds.includes(f.value) && !m.adminIds.includes(f.value));
    function h() {
      m.adminIds = [...n.settings.adminIds], m.projectCreatorIds = [...n.settings.projectCreatorIds];
    }
    e.watch(() => n.settings, h, { immediate: !0 });
    async function B() {
      if (!(y.value && !await u.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        d.value = !0, o.value = "";
        try {
          const p = await ae("settings.save", { patch: { adminIds: m.adminIds, projectCreatorIds: m.projectCreatorIds } });
          a.success(t.t("角色权限已保存")), i("saved", p);
        } catch (p) {
          o.value = se.errorMessage(p);
        } finally {
          d.value = !1;
        }
      }
    }
    return (p, v) => (e.openBlock(), e.createElementBlock("div", PN, [
      e.createElementVNode("header", RN, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", qN, [
        v[2] || (v[2] = e.createElementVNode(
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
      e.createElementVNode("div", HN, [
        e.createElementVNode("section", KN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(p.$t("管理员（{n}）", { n: m.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            WN,
            e.toDisplayString(p.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: m.adminIds,
            "onUpdate:modelValue": v[0] || (v[0] = (g) => m.adminIds = g),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", GN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(p.$t("可新建项目的人（{n}）", { n: m.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            xN,
            e.toDisplayString(p.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: m.projectCreatorIds,
            "onUpdate:modelValue": v[1] || (v[1] = (g) => m.projectCreatorIds = g),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", YN, [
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
      e.createElementVNode("div", JN, [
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
            e.toDisplayString(p.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, QN),
        N.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: h
          },
          e.toDisplayString(p.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), ZN = /* @__PURE__ */ pe(XN, [["__scopeId", "data-v-cae13c9f"]]), eV = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, tV = ["aria-label"], lV = ["aria-checked"], nV = ["aria-checked"], aV = {
  key: 0,
  class: "ss-muted"
}, oV = { class: "mm-asr__tag" }, sV = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, rV = { class: "mm-asr__facts" }, iV = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, cV = { class: "mm-asr__act" }, dV = ["disabled"], mV = { key: 0 }, uV = ["disabled"], pV = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, vV = { class: "ss-table-wrap" }, kV = { class: "ss-table mm-asr__table" }, gV = { class: "num" }, yV = { class: "num" }, fV = { class: "num" }, $V = { class: "num" }, NV = { class: "num" }, VV = ["data-test"], EV = { class: "num" }, bV = { class: "num" }, hV = { class: "num" }, _V = { class: "num" }, BV = { class: "num" }, wV = { class: "mm-asr__cell-act" }, SV = { class: "ss-chip ok" }, DV = ["disabled", "data-test", "onClick"], CV = ["disabled", "data-test", "onClick"], TV = {
  key: 2,
  class: "ss-muted"
}, IV = { class: "ss-muted mm-asr__src" }, MV = { class: "ss-field mm-asr__pref" }, AV = { value: "auto" }, zV = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, jV = { class: "ss-field" }, LV = { value: "dashscope" }, FV = { value: "siliconflow" }, UV = { value: "custom" }, OV = { class: "ss-field" }, PV = { class: "ss-field" }, RV = { id: "mm-asr-models" }, qV = ["value"], HV = { class: "ss-field" }, KV = {
  key: 0,
  class: "mm-asr__set"
}, WV = { class: "mm-asr__secret" }, GV = ["type", "placeholder"], xV = ["title"], YV = { class: "ss-note info" }, JV = { class: "mm-asr__act" }, QV = ["disabled"], XV = ["disabled"], ZV = ["disabled"], eE = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, tE = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, lE = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, nE = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(l, { expose: s, emit: n }) {
    const i = n, u = $e.useNotificationStore(), a = e.ref(null), d = e.ref(!1), o = e.ref(!1), m = e.ref(""), r = e.ref(""), N = e.ref(""), f = e.ref(""), y = e.ref(null), h = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), B = e.ref("local"), p = e.ref("auto"), v = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), g = e.ref(!1), F = e.ref(""), z = e.ref(!1), w = e.computed(() => a.value?.asr.presets ?? []), D = e.computed(() => w.value.find((Q) => Q.id === v.provider)), I = e.computed(() => D.value?.models ?? []), q = e.computed(() => D.value?.keyUrl || ""), _ = e.computed(() => !!a.value?.models.asrReady), $ = e.computed(() => a.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), V = e.computed(() => {
      const Q = a.value?.recommend, L = a.value?.hardware;
      if (!Q?.downgradeReason || !L) return "";
      const C = Q.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: L.memGb }) : Q.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: L.cores }) : t.t("磁盘只剩 {n} GB", { n: L.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: C });
    }), E = e.computed(() => {
      const Q = a.value;
      if (!Q) return [];
      const L = Q.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: L ? t.t("约 {n} 分钟", { n: L.firered }) : "—", size: "1.2 GB", ready: !!Q.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: L ? t.t("约 {n} 分钟", { n: L.sensevoice }) : "—", size: "228 MB", ready: !!Q.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: Q.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function A(Q) {
      B.value = Q.asr.mode, p.value = Q.asr.localModel;
      const L = Q.asr.cloud, C = L?.provider ?? "dashscope", x = Q.asr.presets.find((re) => re.id === C);
      Object.assign(v, { provider: C, baseUrl: L?.baseUrl ?? x?.baseUrl ?? "", model: L?.model ?? x?.models[0] ?? "", apiKey: "" });
    }
    function K(Q) {
      if (!Q) return;
      const L = Q.activeId && h.has(Q.activeId) ? Q.activeId : (Q.queue || []).find((x) => h.has(x)) || "", C = !!N.value;
      N.value = L, L ? (f.value = Q.line || t.t("正在下载…"), y.value = typeof Q.percent == "number" ? Q.percent : null, r.value = "") : (y.value = null, Q.error ? (r.value = be(Q.error, t.t("下载失败")), f.value = "") : C && (f.value = Q.line || t.t("下载完成")));
    }
    async function J() {
      d.value = !0;
      try {
        const Q = await ae("setup.status");
        a.value = Q, Q && (A(Q), K(Q.modelDownload)), Q?.modelDownload?.error || (r.value = "");
      } catch (Q) {
        r.value = se.errorMessage(Q);
      } finally {
        d.value = !1;
      }
    }
    async function W(Q, L) {
      o.value = !0, m.value = Q, r.value = "";
      try {
        await L();
      } catch (C) {
        r.value = se.errorMessage(C);
      } finally {
        o.value = !1, m.value = "";
      }
    }
    function T(Q) {
      if (F.value = "", Q === "cloud") {
        B.value = "cloud";
        return;
      }
      B.value = "local", a.value?.asr.mode !== "local" && b();
    }
    function b() {
      return W("mode", async () => {
        const Q = await ae("asr.mode.save", { mode: B.value === "cloud" ? "cloud" : "local", localModel: p.value });
        a.value && Q && (a.value.asr = Q), i("changed");
      });
    }
    function Y() {
      const Q = D.value;
      v.baseUrl = Q?.baseUrl ?? "", v.model = Q?.models[0] ?? "", F.value = "";
    }
    function oe() {
      return { provider: v.provider, baseUrl: v.baseUrl.trim(), model: v.model.trim(), apiKey: v.apiKey.trim() };
    }
    function de() {
      return F.value = "", W("test", async () => {
        const Q = await ae("asr.cloud.test", oe());
        z.value = !!Q?.ok, F.value = Q?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: Q.ms ?? 0 }) : be(Q?.error, t.t("连接失败"));
      });
    }
    function ie() {
      return W("save", async () => {
        await ae("asr.cloud.save", oe());
        const Q = await ae("asr.mode.save", { mode: "cloud", localModel: p.value });
        a.value && Q && (a.value.asr = Q), v.apiKey = "", g.value = !1, u.success(t.t("已改为在线接口转写")), i("changed");
      });
    }
    async function ee() {
      if (await He(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。"), { danger: !0 }))
        return W("clear", async () => {
          const Q = await ae("asr.cloud.save", { clear: !0 });
          a.value && Q && (a.value.asr = Q, A(a.value)), i("changed");
        });
    }
    async function U() {
      if (g.value) {
        g.value = !1;
        return;
      }
      if (!v.apiKey && a.value?.asr.cloud?.hasKey)
        try {
          v.apiKey = (await ae("asr.cloud.reveal"))?.apiKey || "";
        } catch (Q) {
          r.value = se.errorMessage(Q);
          return;
        }
      g.value = !0;
    }
    function j() {
      Ae(q.value);
    }
    const c = () => window.electronAPI?.pyExt;
    async function R(Q, L = !1) {
      const C = L ? [...Q] : Q.filter((re) => !(re === "asr-meeting-firered2" && a.value?.models.fireRed) && !(re === "asr-meeting-sensevoice" && a.value?.models.senseVoice));
      if (!C.length) {
        f.value = t.t("下载完成"), i("changed");
        return;
      }
      r.value = "", N.value = C[0], y.value = 0, f.value = t.t("开始下载…");
      try {
        const re = await ae("model.download.start", { ids: C, ...L ? { force: !0 } : {} });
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
        for (const re of C) {
          N.value = re, f.value = t.t("开始下载…"), L && x.remove && await x.remove(re);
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
    let M = null, ne = null;
    return e.onMounted(() => {
      J(), ne = Re((L) => {
        if (L.type !== "model_download") return;
        const C = N.value;
        K(L.status), C && !N.value && J().then(() => i("changed"));
      });
      const Q = c();
      Q?.onInstallProgress && (M = Q.onInstallProgress((L) => {
        L?.id && L.id === N.value && L.line && (f.value = String(L.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        M?.();
      } catch {
      }
      try {
        ne?.();
      } catch {
      }
    }), s({ reload: J }), (Q, L) => (e.openBlock(), e.createElementBlock("section", eV, [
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
          onClick: L[0] || (L[0] = (C) => T("local"))
        }, [
          L[10] || (L[10] = e.createElementVNode(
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
        ], 10, lV),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": B.value === "cloud",
          class: e.normalizeClass({ on: B.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: L[1] || (L[1] = (C) => T("cloud"))
        }, [
          L[11] || (L[11] = e.createElementVNode(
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
        ], 10, nV)
      ], 8, tV),
      d.value && !a.value ? (e.openBlock(), e.createElementBlock("p", aV, [
        L[12] || (L[12] = e.createElementVNode(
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
              class: e.normalizeClass(["mm-asr__best", { ready: _.value }]),
              "data-test": "mm-asr-best"
            },
            [
              e.createElementVNode("header", null, [
                e.createElementVNode("span", oV, [
                  L[13] || (L[13] = e.createElementVNode(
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
                _.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  sV,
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
              e.createElementVNode("ul", rV, [
                e.createElementVNode("li", null, [
                  L[14] || (L[14] = e.createElementVNode(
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
                  L[15] || (L[15] = e.createElementVNode(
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
                  L[16] || (L[16] = e.createElementVNode(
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
              a.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", iV, [
                L[17] || (L[17] = e.createElementVNode(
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
              e.createElementVNode("div", cV, [
                _.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!N.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: L[3] || (L[3] = (C) => R(a.value.recommend.installIds, !0))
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
                ], 8, uV)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!N.value,
                      "data-test": "mm-asr-best-install",
                      onClick: L[2] || (L[2] = (C) => R(a.value.recommend.installIds))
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
                    ], 8, dV),
                    a.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      mV,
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
          e.createElementVNode("details", pV, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(Q.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", vV, [
              e.createElementVNode("table", kV, [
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
                      gV,
                      e.toDisplayString(Q.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      yV,
                      e.toDisplayString(Q.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      fV,
                      e.toDisplayString(Q.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      $V,
                      e.toDisplayString(Q.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      NV,
                      e.toDisplayString(Q.$t("体积")),
                      1
                      /* TEXT */
                    ),
                    L[18] || (L[18] = e.createElementVNode(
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
                    e.renderList(E.value, (C) => (e.openBlock(), e.createElementBlock("tr", {
                      key: C.key,
                      "data-test": `mm-asr-row-${C.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(C.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(C.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        EV,
                        e.toDisplayString(C.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        bV,
                        e.toDisplayString(C.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        hV,
                        e.toDisplayString(C.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        _V,
                        e.toDisplayString(C.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        BV,
                        e.toDisplayString(C.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", wV, [
                        C.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              SV,
                              e.toDisplayString(Q.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            C.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!N.value,
                              "data-test": `mm-asr-reinstall-${C.key}`,
                              onClick: (x) => R([C.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(N.value === C.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                            ], 8, DV)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : C.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!N.value,
                          "data-test": `mm-asr-install-${C.key}`,
                          onClick: (x) => R([C.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(N.value === C.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                        ], 8, CV)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          TV,
                          e.toDisplayString(Q.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, VV))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              IV,
              e.toDisplayString(Q.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", MV, [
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
                  "onUpdate:modelValue": L[4] || (L[4] = (C) => p.value = C),
                  "data-test": "mm-asr-pref",
                  onChange: L[5] || (L[5] = (C) => b())
                },
                [
                  e.createElementVNode(
                    "option",
                    AV,
                    e.toDisplayString(Q.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
                    1
                    /* TEXT */
                  ),
                  L[19] || (L[19] = e.createElementVNode(
                    "option",
                    { value: "firered" },
                    "FireRedASR2",
                    -1
                    /* CACHED */
                  )),
                  L[20] || (L[20] = e.createElementVNode(
                    "option",
                    { value: "sensevoice" },
                    "SenseVoice",
                    -1
                    /* CACHED */
                  )),
                  L[21] || (L[21] = e.createElementVNode(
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
      )) : a.value && B.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", zV, [
        e.createElementVNode("label", jV, [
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
              "onUpdate:modelValue": L[6] || (L[6] = (C) => v.provider = C),
              "data-test": "mm-asr-cloud-provider",
              onChange: Y
            },
            [
              e.createElementVNode(
                "option",
                LV,
                e.toDisplayString(Q.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                FV,
                e.toDisplayString(Q.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
                1
                /* TEXT */
              ),
              L[22] || (L[22] = e.createElementVNode(
                "option",
                { value: "openai" },
                "OpenAI",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "option",
                UV,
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
        e.createElementVNode("label", OV, [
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
              "onUpdate:modelValue": L[7] || (L[7] = (C) => v.baseUrl = C),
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
        e.createElementVNode("label", PV, [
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
              "onUpdate:modelValue": L[8] || (L[8] = (C) => v.model = C),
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
          e.createElementVNode("datalist", RV, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.value, (C) => (e.openBlock(), e.createElementBlock("option", {
                key: C,
                value: C
              }, null, 8, qV))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", HV, [
          e.createElementVNode("span", null, [
            L[23] || (L[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            a.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              KV,
              e.toDisplayString(Q.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", WV, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": L[9] || (L[9] = (C) => v.apiKey = C),
              type: g.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: a.value.asr.cloud?.hasKey ? Q.$t("已保存，点右边的眼睛查看") : Q.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, GV), [
              [e.vModelDynamic, v.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: g.value ? Q.$t("隐藏") : Q.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: U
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
            ], 8, xV)
          ]),
          q.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(j, ["prevent"])
            },
            e.toDisplayString(Q.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", YV, [
          L[24] || (L[24] = e.createElementVNode(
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
        F.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", z.value ? "ok" : "danger"]),
            "data-test": "mm-asr-cloud-test-msg"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(z.value ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(F.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", JV, [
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
          ], 8, QV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !v.model.trim() || !(v.apiKey.trim() || a.value.asr.cloud?.hasKey),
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
          ], 8, XV),
          a.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: o.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: ee
          }, e.toDisplayString(Q.$t("清除在线接口")), 9, ZV)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      N.value && y.value !== null ? (e.openBlock(), e.createElementBlock("div", eE, [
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
        tE,
        e.toDisplayString(f.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock("p", lE, [
        L[25] || (L[25] = e.createElementVNode(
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
}), jl = /* @__PURE__ */ pe(nE, [["__scopeId", "data-v-5f4daf08"]]), aE = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, oE = { class: "mm-sp__head" }, sE = {
  key: 0,
  class: "ss-note danger"
}, rE = { class: "mm-sa__block" }, iE = { class: "ss-muted" }, cE = { class: "ss-field" }, dE = ["placeholder"], mE = { class: "ss-muted" }, uE = {
  key: 0,
  class: "mm-sa__hw",
  "data-test": "mm-ai-hotword"
}, pE = {
  class: "ss-chip ok",
  "data-test": "mm-ai-hotword-ready"
}, vE = { class: "ss-muted" }, kE = { class: "ss-chip warn" }, gE = { class: "ss-muted" }, yE = ["disabled"], fE = {
  key: 2,
  class: "mm-sa__hwbar"
}, $E = {
  key: 3,
  class: "ss-muted mono",
  "data-test": "mm-ai-hotword-log"
}, NE = {
  key: 4,
  class: "ss-note danger"
}, VE = { class: "mm-sa__block" }, EE = { class: "mm-sa__range" }, bE = { class: "ss-muted" }, hE = { class: "mm-sa__block" }, _E = { class: "ss-field" }, BE = ["placeholder"], wE = { class: "ss-field" }, SE = ["placeholder"], DE = { class: "ss-field" }, CE = ["placeholder"], TE = { class: "ss-actions" }, IE = ["disabled"], ME = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, u = $e.useNotificationStore(), a = e.ref(!1), d = e.ref(""), o = e.reactive({ voiceprintThreshold: 0.55, glossary: "", planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function m(g) {
      const F = g.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(F.voiceprintThreshold) ? F.voiceprintThreshold : 0.55,
        glossary: F.glossary ?? "",
        planPrompt: F.planPrompt ?? "",
        summaryPrompt: F.summaryPrompt ?? "",
        organizePrompt: F.organizePrompt ?? ""
      };
    }
    const r = e.reactive({ loaded: !1, ready: !1, id: "asr-meeting-seaco-hotword", sizeMb: 337, installing: !1, pct: null, line: "", error: "" });
    function N(g) {
      if (!g) return !1;
      const F = g.activeId === r.id || (g.queue || []).includes(r.id), z = r.installing;
      return r.installing = F, F ? (r.line = g.line || t.t("正在下载…"), r.pct = typeof g.percent == "number" ? g.percent : null, r.error = "") : z && (r.pct = null, g.error ? (r.error = be(g.error, t.t("下载失败")), r.line = "") : r.line = g.line || t.t("下载完成")), z && !F;
    }
    async function f() {
      try {
        const g = await ae("setup.status");
        r.ready = !!g?.models?.hotword, g?.recommend?.hotwordInstallId && (r.id = g.recommend.hotwordInstallId), g?.recommend?.hotwordSizeMb && (r.sizeMb = g.recommend.hotwordSizeMb), N(g?.modelDownload), r.loaded = !0;
      } catch {
        r.loaded = !1;
      }
    }
    async function y() {
      r.error = "", r.installing = !0, r.pct = 0, r.line = t.t("开始下载…");
      try {
        N(await ae("model.download.start", { ids: [r.id] }));
      } catch (g) {
        r.installing = !1, r.error = se.errorMessage(g);
      }
    }
    let h = null;
    e.onMounted(() => {
      f(), h = Re((g) => {
        g.type === "model_download" && N(g.status) && f();
      });
    }), e.onBeforeUnmount(() => {
      try {
        h?.();
      } catch {
      }
    });
    const B = e.computed(() => JSON.stringify(m(n.settings)) !== JSON.stringify({ ...o, voiceprintThreshold: Number(o.voiceprintThreshold) }));
    function p() {
      Object.assign(o, m(n.settings));
    }
    e.watch(() => n.settings, p, { immediate: !0 });
    async function v() {
      a.value = !0, d.value = "";
      try {
        const g = Math.max(0, Math.min(1, Number(o.voiceprintThreshold) || 0.55)), F = {
          voiceprintThreshold: Math.round(g * 100) / 100,
          glossary: o.glossary.trim(),
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: o.planPrompt.trim(),
          summaryPrompt: o.summaryPrompt.trim(),
          organizePrompt: o.organizePrompt.trim()
        }, z = await ae("settings.save", { patch: { ai: F } });
        u.success(t.t("AI 能力配置已保存")), i("saved", z);
      } catch (g) {
        d.value = se.errorMessage(g);
      } finally {
        a.value = !1;
      }
    }
    return (g, F) => (e.openBlock(), e.createElementBlock("div", aE, [
      e.createElementVNode("header", oE, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(g.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(g.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      d.value ? (e.openBlock(), e.createElementBlock("p", sE, [
        F[5] || (F[5] = e.createElementVNode(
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
      e.createElementVNode("section", rE, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(g.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(jl),
        e.createElementVNode(
          "p",
          iE,
          e.toDisplayString(g.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", cE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("转写术语表（热词）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": F[0] || (F[0] = (z) => o.glossary = z),
            rows: "4",
            "data-test": "mm-ai-glossary",
            placeholder: g.$t("一行一个，例如：漏扫率、错分率、签收率、D仓、中班")
          }, null, 8, dE), [
            [e.vModelText, o.glossary]
          ])
        ]),
        e.createElementVNode(
          "p",
          mE,
          e.toDisplayString(g.$t("公司自己的指标名、仓号、班次、产品名、客户名等。语音识别常把这类词听成读音相近的别的词（「漏扫率」听成「漏水率」）：下好热词增强模型后，转写时就按这张表识别；连上大模型时，校对还会再按它改一遍。")),
          1
          /* TEXT */
        ),
        r.loaded ? (e.openBlock(), e.createElementBlock("div", uE, [
          r.ready ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("span", pE, [
                F[6] || (F[6] = e.createElementVNode(
                  "i",
                  { class: "ri-check-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(g.$t("热词增强模型已就绪")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "small",
                vE,
                e.toDisplayString(g.$t("转写时按术语表识别行业词，不用等大模型校对；术语表为空时不起作用。")),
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
                kE,
                e.toDisplayString(g.$t("热词增强模型未下载")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                gE,
                e.toDisplayString(g.$t("下载后（约 {n} MB），本机转写时就按术语表识别行业词，比只靠大模型校对准；录音不出这台电脑。", { n: r.sizeMb })),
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
                  e.toDisplayString(r.installing ? g.$t("正在下载…") : g.$t("下载")),
                  1
                  /* TEXT */
                )
              ], 8, yE)
            ],
            64
            /* STABLE_FRAGMENT */
          )),
          r.installing && r.pct !== null ? (e.openBlock(), e.createElementBlock("div", fE, [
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
            $E,
            e.toDisplayString(r.line),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          r.error ? (e.openBlock(), e.createElementBlock("p", NE, [
            F[7] || (F[7] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(be)(r.error, g.$t("下载失败"))),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode("section", VE, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(g.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", EE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": F[1] || (F[1] = (z) => o.voiceprintThreshold = z),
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
          bE,
          e.toDisplayString(g.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", hE, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(g.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(g.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", _E, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": F[2] || (F[2] = (z) => o.organizePrompt = z),
            rows: "4",
            placeholder: g.$t("留空使用内置")
          }, null, 8, BE), [
            [e.vModelText, o.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", wE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": F[3] || (F[3] = (z) => o.planPrompt = z),
            rows: "4",
            placeholder: g.$t("留空使用内置")
          }, null, 8, SE), [
            [e.vModelText, o.planPrompt]
          ])
        ]),
        e.createElementVNode("label", DE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": F[4] || (F[4] = (z) => o.summaryPrompt = z),
            rows: "4",
            placeholder: g.$t("留空使用内置")
          }, null, 8, CE), [
            [e.vModelText, o.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", TE, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !B.value,
          "data-test": "mm-ai-save",
          onClick: v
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
            e.toDisplayString(g.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, IE),
        B.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: p
          },
          e.toDisplayString(g.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), AE = /* @__PURE__ */ pe(ME, [["__scopeId", "data-v-49f1bad8"]]), zE = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, jE = { class: "mm-pf__head" }, LE = ["disabled", "title"], FE = { class: "ss-muted" }, UE = {
  key: 1,
  class: "ss-note danger"
}, OE = {
  key: 2,
  class: "mm-pf__empty"
}, PE = {
  key: 3,
  class: "ss-table-wrap"
}, RE = { class: "ss-table" }, qE = { class: "num" }, HE = ["data-test"], KE = { class: "nowrap" }, WE = { class: "nowrap" }, GE = { class: "mm-pf__err" }, xE = { class: "num" }, YE = ["disabled", "data-test", "onClick"], JE = {
  key: 4,
  class: "ss-muted"
}, QE = /* @__PURE__ */ e.defineComponent({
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
    }), e.onBeforeUnmount(() => N?.()), (f, y) => (e.openBlock(), e.createElementBlock("section", zE, [
      e.createElementVNode("div", jE, [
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
          onClick: y[0] || (y[0] = (h) => r())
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
        ], 8, LE)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        FE,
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
      a.value ? (e.openBlock(), e.createElementBlock("p", UE, [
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
        OE,
        e.toDisplayString(f.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : s.value.length ? (e.openBlock(), e.createElementBlock("div", PE, [
        e.createElementVNode("table", RE, [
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
                qE,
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
              e.renderList(s.value, (h) => (e.openBlock(), e.createElementBlock("tr", {
                key: h.id,
                "data-test": `mm-push-row-${h.id}`
              }, [
                e.createElementVNode(
                  "td",
                  KE,
                  e.toDisplayString(e.unref(Oe)(h.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  WE,
                  e.toDisplayString(h.toName),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(h.title),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  GE,
                  e.toDisplayString(e.unref(be)(h.error, f.$t("发送失败"))),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", xE, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!u.value || !o.value,
                    "data-test": `mm-push-retry-${h.id}`,
                    onClick: (B) => r(h.id)
                  }, e.toDisplayString(u.value === h.id ? f.$t("发送中…") : f.$t("重发")), 9, YE)
                ])
              ], 8, HE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      n.value > s.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        JE,
        e.toDisplayString(f.$t("只列出最近 {n} 条", { n: s.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), XE = /* @__PURE__ */ pe(QE, [["__scopeId", "data-v-39a58994"]]), ZE = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, eb = { class: "mm-sp__head" }, tb = {
  key: 0,
  class: "ss-note danger"
}, lb = { class: "mm-sw__form" }, nb = { class: "ss-grid" }, ab = { class: "ss-field" }, ob = { class: "ss-field" }, sb = { class: "ss-field" }, rb = {
  key: 0,
  class: "mm-sw__set"
}, ib = { class: "mm-sw__secret" }, cb = ["type", "placeholder"], db = ["title", "disabled"], mb = { class: "ss-field" }, ub = ["placeholder"], pb = { class: "ss-muted" }, vb = { class: "ss-actions" }, kb = ["disabled"], gb = ["disabled"], yb = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, fb = { class: "mm-sw__h" }, $b = { class: "mm-sw__steps" }, Nb = { class: "ss-field" }, Vb = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, Eb = ["placeholder"], bb = { class: "ss-muted" }, hb = { class: "ss-actions" }, _b = ["disabled"], Bb = ["disabled"], wb = ["disabled"], Sb = { class: "mm-sw__events" }, Db = { class: "ss-table-wrap" }, Cb = { class: "ss-table" }, Tb = { class: "num" }, Ib = { class: "wrap" }, Mb = { class: "wrap" }, Ab = { class: "ss-muted" }, zb = /* @__PURE__ */ e.defineComponent({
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
    ], d = Me.useDialog(), o = $e.useNotificationStore(), m = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(null), y = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), h = e.computed(() => !!ke.value?.wecomConnected), B = e.computed(() => ke.value?.pushChannel ?? (h.value ? "app" : null)), p = e.ref(""), v = e.ref(!1);
    async function g() {
      if (!v.value && !y.secret && n.settings.wecom.hasSecret)
        try {
          const E = await ae("wecom.secret.reveal");
          y.secret = E?.secret || "";
        } catch (E) {
          N.value = se.errorMessage(E);
          return;
        }
      v.value = !v.value;
    }
    const F = e.ref(null), z = e.computed(() => !y.corpId.trim() && !y.agentId.trim()), w = e.computed(() => z.value ? !!(n.settings.wecom.corpId || n.settings.wecom.agentId || n.settings.wecom.hasSecret) : !!y.corpId.trim() && !!y.agentId.trim() && (n.settings.wecom.hasSecret || !!y.secret));
    e.watch(() => n.settings.wecom, (E) => {
      Object.assign(y, { corpId: E?.corpId ?? "", agentId: E?.agentId ?? "", secret: y.secret, cardBaseUrl: E?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function D() {
      if (!(z.value && !await d.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        m.value = !0, r.value = "save", N.value = "", f.value = null;
        try {
          const E = { corpId: y.corpId.trim(), agentId: y.agentId.trim(), cardBaseUrl: y.cardBaseUrl.trim() };
          y.secret && (E.secret = y.secret), await ae("wecom.save", E), z.value && (y.secret = "", v.value = !1), o.success(z.value ? t.t("已断开企微") : t.t("企微配置已保存")), i("saved"), await _e().catch(() => null);
        } catch (E) {
          N.value = se.errorMessage(E);
        } finally {
          m.value = !1, r.value = "";
        }
      }
    }
    async function I(E, A) {
      m.value = !0, r.value = E, N.value = "", F.value = null;
      try {
        await A();
      } catch (K) {
        F.value = { ok: !1, error: se.errorMessage(K) };
      } finally {
        m.value = !1, r.value = "";
      }
    }
    function q() {
      return I("hook", async () => {
        await ae("wecom.webhook.save", { url: p.value.trim() }), p.value = "", o.success(t.t("群机器人已保存")), i("saved"), await _e().catch(() => null);
      });
    }
    function _() {
      return I("hookTest", async () => {
        const E = await ae("wecom.webhook.test");
        F.value = { ok: !!E?.ok, error: E?.error };
      });
    }
    async function $() {
      await d.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await I("hook", async () => {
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
    return (E, A) => (e.openBlock(), e.createElementBlock("div", ZE, [
      e.createElementVNode("header", eb, [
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
      N.value ? (e.openBlock(), e.createElementBlock("p", tb, [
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
      e.createElementVNode("section", lb, [
        e.createElementVNode("div", nb, [
          e.createElementVNode("label", ab, [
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
                "onUpdate:modelValue": A[0] || (A[0] = (K) => y.corpId = K),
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
          e.createElementVNode("label", ob, [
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
                "onUpdate:modelValue": A[1] || (A[1] = (K) => y.agentId = K),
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
          e.createElementVNode("label", sb, [
            e.createElementVNode("span", null, [
              A[11] || (A[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              l.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                rb,
                e.toDisplayString(E.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", ib, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": A[2] || (A[2] = (K) => y.secret = K),
                type: v.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: l.settings.wecom.hasSecret ? E.$t("已保存，点右边的眼睛查看") : E.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, cb), [
                [e.vModelDynamic, y.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: v.value ? E.$t("隐藏") : E.$t("查看"),
                disabled: m.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: g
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
              ], 8, db)
            ])
          ])
        ]),
        e.createElementVNode("label", mb, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(E.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[3] || (A[3] = (K) => y.cardBaseUrl = K),
            type: "url",
            placeholder: E.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, ub), [
            [e.vModelText, y.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          pb,
          e.toDisplayString(E.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", vb, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: m.value || !w.value,
            "data-test": "mm-wecom-save",
            onClick: D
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
          ], 8, kb),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: m.value || !l.settings.wecom.hasSecret && !h.value,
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
          ], 8, gb),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: A[4] || (A[4] = (K) => e.unref(Ae)(e.unref(Pe).profile))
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
            onClick: A[5] || (A[5] = (K) => e.unref(Ae)(e.unref(Pe).apps))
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
      e.createElementVNode("section", yb, [
        e.createElementVNode("h4", fb, [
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
            onClick: A[6] || (A[6] = (K) => e.unref(Ae)(e.unref(Pe).webhookDoc))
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
        e.createElementVNode("ol", $b, [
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
        e.createElementVNode("label", Nb, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(E.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              Vb,
              e.toDisplayString(E.$t("已配置")) + " " + e.toDisplayString(l.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[7] || (A[7] = (K) => p.value = K),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: l.settings.wecom.hasWebhook ? E.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, Eb), [
            [e.vModelText, p.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          bb,
          e.toDisplayString(E.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
          1
          /* TEXT */
        ),
        F.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", F.value.ok ? "ok" : "danger"]),
            "data-test": "mm-webhook-result"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(F.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(F.value.ok ? E.$t("已发到群里，请到企微群里看一眼") : e.unref(be)(F.value.error, E.$t("发送失败"))),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", hb, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: m.value || !p.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: q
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
          ], 8, _b),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: m.value || !l.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: _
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
          ], 8, Bb),
          l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: m.value,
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
          ], 8, wb)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(XE),
      e.createElementVNode("section", Sb, [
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
        e.createElementVNode("div", Db, [
          e.createElementVNode("table", Cb, [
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
                e.renderList(a, (K, J) => e.createElementVNode("tr", { key: J }, [
                  e.createElementVNode(
                    "td",
                    Tb,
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
                    Ib,
                    e.toDisplayString(K.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    Mb,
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
          Ab,
          e.toDisplayString(E.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), jb = /* @__PURE__ */ pe(zb, [["__scopeId", "data-v-b3023ea9"]]), Lb = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, Fb = {
  class: "mm-spa",
  "data-test": "mm-params"
}, Ub = { class: "mm-sp__head" }, Ob = {
  key: 0,
  class: "ss-note danger"
}, Pb = { class: "mm-spa__list" }, Rb = { class: "mm-spa__num" }, qb = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], Hb = {
  key: 1,
  class: "ss-note warn"
}, Kb = { class: "ss-actions" }, Wb = ["disabled"], Gb = /* @__PURE__ */ e.defineComponent({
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
        const p = Number(m[B.key]);
        if (!Number.isInteger(p) || p < B.min || p > B.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: B.title, a: B.min, b: B.max });
      }
      return "";
    });
    function f() {
      for (const B of n) m[B.key] = i.settings[B.key];
    }
    function y() {
      for (const B of n) m[B.key] = Lb[B.key];
    }
    e.watch(() => i.settings, f, { immediate: !0 });
    async function h() {
      d.value = !0, o.value = "";
      try {
        const B = Object.fromEntries(n.map((v) => [v.key, Number(m[v.key])])), p = await ae("settings.save", { patch: B });
        a.success(t.t("参数已保存")), u("saved", p);
      } catch (B) {
        o.value = se.errorMessage(B);
      } finally {
        d.value = !1;
      }
    }
    return (B, p) => (e.openBlock(), e.createElementBlock("div", Fb, [
      e.createElementVNode("header", Ub, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", Ob, [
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
      e.createElementVNode("ul", Pb, [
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
            e.createElementVNode("label", Rb, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (g) => m[v.key] = g,
                type: "number",
                min: v.min,
                max: v.max,
                step: "1",
                "aria-label": v.title,
                "data-test": `mm-param-${v.key}`
              }, null, 8, qb), [
                [
                  e.vModelText,
                  m[v.key],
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
      N.value ? (e.openBlock(), e.createElementBlock("p", Hb, [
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
      e.createElementVNode("div", Kb, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: d.value || !r.value || !!N.value,
          "data-test": "mm-params-save",
          onClick: h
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
        ], 8, Wb),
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
}), xb = /* @__PURE__ */ pe(Gb, [["__scopeId", "data-v-ae3507ae"]]), Ll = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Ll) throw new Error("宿主模块未就绪：npm:qrcode");
const Fl = Ll.default, Yb = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, Jb = { class: "mm-sp__head" }, Qb = {
  key: 0,
  class: "ss-note danger"
}, Xb = { class: "mm-sm__svc" }, Zb = { class: "mm-sm__addr" }, eh = {
  key: 0,
  class: "mono"
}, th = {
  key: 1,
  class: "muted"
}, lh = { class: "ss-muted" }, nh = { class: "mm-sm__tools" }, ah = { class: "mm-sm__qr" }, oh = { class: "mm-search" }, sh = ["placeholder", "aria-label"], rh = { class: "ss-table-wrap" }, ih = { class: "ss-table" }, ch = { class: "num" }, dh = { key: 0 }, mh = {
  colspan: "4",
  class: "mm-sm__empty"
}, uh = { class: "mm-sm__link" }, ph = { class: "mono" }, vh = ["src", "alt"], kh = {
  key: 1,
  class: "ss-muted"
}, gh = { class: "num" }, yh = ["disabled", "title", "data-test", "onClick"], fh = ["disabled", "data-test", "onClick"], $h = { class: "mm-sm__foot" }, Nh = ["aria-label"], Vh = ["disabled", "aria-label"], Eh = ["onClick"], bh = ["disabled", "aria-label"], hh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(l) {
    const s = l, n = Me.useDialog(), i = $e.useNotificationStore(), u = e.ref({ running: !!ke.value?.mobile.running, url: ke.value?.mobile.url }), a = e.ref(""), d = e.ref(""), o = e.ref(""), m = e.ref(1), r = e.ref(!1), N = e.reactive({}), f = e.reactive({}), y = (w) => s.depts.find((D) => D.id === w)?.name || "", h = e.computed(() => s.people.filter((w) => !w.left && Kt(w, y(w.deptId), o.value))), B = e.computed(() => Dl(h.value, m.value, 10));
    e.watch(o, () => {
      m.value = 1;
    });
    async function p() {
      try {
        const w = await ae("mobile.status");
        w && (u.value = { running: !!w.running, url: w.url });
      } catch (w) {
        d.value = se.errorMessage(w);
      }
    }
    async function v(w) {
      !N[w] || f[w] || (f[w] = await Fl.toDataURL(N[w], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function g(w) {
      a.value = w.id, d.value = "";
      try {
        if (!N[w.id]) {
          const D = St(await ae("mobile.link", { personId: w.id }));
          if (!D) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[w.id] = D;
        }
        r.value && await v(w.id), await Dt(N[w.id]) && i.success(t.t("已复制 {name} 的专属链接", { name: w.name }));
      } catch (D) {
        d.value = se.errorMessage(D);
      } finally {
        a.value = "";
      }
    }
    async function F(w) {
      if (await n.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: w.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        a.value = w.id, d.value = "";
        try {
          const I = St(await ae("mobile.link", { personId: w.id, reset: !0 }));
          if (!I) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[w.id] = I, delete f[w.id], r.value && await v(w.id), i.success(t.t("已重置 {name} 的专属链接", { name: w.name }));
        } catch (I) {
          d.value = se.errorMessage(I);
        } finally {
          a.value = "";
        }
      }
    }
    e.watch(r, (w) => {
      w && Object.keys(N).forEach((D) => {
        v(D);
      });
    });
    let z = null;
    return e.onMounted(() => {
      p(), z = Re((w) => {
        w.type === "mobile" && (u.value = { running: w.running, url: w.url }, w.running || (Object.keys(N).forEach((D) => delete N[D]), Object.keys(f).forEach((D) => delete f[D])));
      });
    }), e.onBeforeUnmount(() => z?.()), (w, D) => (e.openBlock(), e.createElementBlock("div", Yb, [
      e.createElementVNode("header", Jb, [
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
      d.value ? (e.openBlock(), e.createElementBlock("p", Qb, [
        D[5] || (D[5] = e.createElementVNode(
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
      e.createElementVNode("section", Xb, [
        e.createElementVNode("div", Zb, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(w.$t("局域网地址")),
            1
            /* TEXT */
          ),
          u.value.running && u.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            eh,
            e.toDisplayString(u.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            th,
            e.toDisplayString(w.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: D[0] || (D[0] = (I) => e.unref(dt)("home"))
        }, [
          D[6] || (D[6] = e.createElementVNode(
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
        lh,
        e.toDisplayString(w.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", nh, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(w.$t("每人专属链接")),
          1
          /* TEXT */
        ),
        D[8] || (D[8] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", ah, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": D[1] || (D[1] = (I) => r.value = I),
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
            e.toDisplayString(w.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", oh, [
          D[7] || (D[7] = e.createElementVNode(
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
            "onUpdate:modelValue": D[2] || (D[2] = (I) => o.value = I),
            type: "search",
            placeholder: w.$t("搜索员工"),
            "aria-label": w.$t("搜索员工")
          }, null, 8, sh), [
            [e.vModelText, o.value]
          ])
        ])
      ]),
      e.createElementVNode("div", rh, [
        e.createElementVNode("table", ih, [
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
                ch,
                e.toDisplayString(w.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            B.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", dh, [
              e.createElementVNode(
                "td",
                mh,
                e.toDisplayString(w.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(B.value.rows, (I) => (e.openBlock(), e.createElementBlock("tr", {
                key: I.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(rt, {
                    name: I.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(y(I.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", uh, [
                  N[I.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        ph,
                        e.toDisplayString(N[I.id]),
                        1
                        /* TEXT */
                      ),
                      r.value && f[I.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: f[I.id],
                        alt: w.$t("{name} 的专属链接二维码", { name: I.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, vh)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", kh, "—"))
                ]),
                e.createElementVNode("td", gh, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !u.value.running || a.value === I.id,
                    title: u.value.running ? "" : w.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${I.id}`,
                    onClick: (q) => g(I)
                  }, e.toDisplayString(N[I.id] ? w.$t("复制链接") : w.$t("生成并复制")), 9, yh),
                  N[I.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      D[9] || (D[9] = e.createElementVNode(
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
                        disabled: a.value === I.id,
                        "data-test": `mm-mobile-reset-${I.id}`,
                        onClick: (q) => F(I)
                      }, e.toDisplayString(w.$t("重置")), 9, fh)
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
      e.createElementVNode("footer", $h, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(w.$t("共 {n} 人", { n: h.value.length })),
          1
          /* TEXT */
        ),
        D[12] || (D[12] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        B.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": w.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: B.value.page <= 1,
            "aria-label": w.$t("上一页"),
            onClick: D[3] || (D[3] = (I) => m.value = B.value.page - 1)
          }, [...D[10] || (D[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Vh),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(B.value.pages, (I) => (e.openBlock(), e.createElementBlock("button", {
              key: I,
              type: "button",
              class: e.normalizeClass({ on: I === B.value.page }),
              onClick: (q) => m.value = I
            }, e.toDisplayString(I), 11, Eh))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: B.value.page >= B.value.pages,
            "aria-label": w.$t("下一页"),
            onClick: D[4] || (D[4] = (I) => m.value = B.value.page + 1)
          }, [...D[11] || (D[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, bh)
        ], 8, Nh)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), _h = /* @__PURE__ */ pe(hh, [["__scopeId", "data-v-cee4d1a1"]]), Bh = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, wh = { class: "mm-sp__head" }, Sh = {
  key: 0,
  class: "ss-note danger"
}, Dh = { class: "ss-note warn" }, Ch = { class: "mm-sd__cards" }, Th = { class: "mm-sd__card" }, Ih = ["disabled"], Mh = { class: "mm-sd__card" }, Ah = ["disabled"], zh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = s, i = Me.useDialog(), u = $e.useNotificationStore(), a = e.ref(!1), d = e.ref(""), o = e.ref("");
    async function m(f, y) {
      a.value = !0, d.value = f, o.value = "";
      try {
        await ae(f === "load" ? "demo.load" : "demo.clear"), await _e().catch(() => null), u.success(y), n("changed");
      } catch (h) {
        o.value = se.errorMessage(h);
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
    return (f, y) => (e.openBlock(), e.createElementBlock("div", Bh, [
      e.createElementVNode("header", wh, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", Sh, [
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
      e.createElementVNode("p", Dh, [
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
      e.createElementVNode("div", Ch, [
        e.createElementVNode("section", Th, [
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
          ], 8, Ih)
        ]),
        e.createElementVNode("section", Mh, [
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
          ], 8, Ah)
        ])
      ])
    ]));
  }
}), jh = /* @__PURE__ */ pe(zh, [["__scopeId", "data-v-2c906f2d"]]), Lh = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, Fh = { class: "mm-pagehead" }, Uh = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, Oh = ["aria-label"], Ph = ["aria-current", "data-test", "onClick"], Rh = {
  key: 0,
  class: "ss-note danger"
}, qh = {
  key: 1,
  class: "ss-muted"
}, Hh = /* @__PURE__ */ e.defineComponent({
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
    }), e.watch(Yt, (D) => {
      D && n.some((I) => I.key === D) && (i.value = D), D && (Yt.value = "");
    }, { immediate: !0 });
    const o = e.ref(null), m = e.ref([]), r = e.ref([]), N = e.ref(0), f = e.ref(""), y = e.computed(() => !!ke.value?.me.isAdmin);
    async function h() {
      try {
        o.value = await ae("settings.get"), f.value = "";
      } catch (D) {
        f.value = se.errorMessage(D);
      }
    }
    async function B() {
      try {
        const D = await ae("people.list");
        m.value = D?.people ?? [], r.value = D?.depts ?? [];
      } catch (D) {
        f.value = se.errorMessage(D);
      }
    }
    let p = 0;
    async function v() {
      p = Date.now(), N.value += 1, await Promise.all([h(), B(), _e().catch(() => null)]);
    }
    async function g(D) {
      D && typeof D == "object" && "adminIds" in D ? o.value = D : await h(), await _e().catch(() => null);
    }
    let F = null, z = null;
    e.onMounted(() => {
      y.value && v(), z = Re((D) => {
        D.type !== "changed" || !["all", "org", "settings"].includes(D.scope) || (F && clearTimeout(F), F = setTimeout(() => {
          F = null, y.value && v();
        }, 300));
      });
    }), e.watch(y, (D) => {
      D && !o.value && v();
    });
    function w() {
      F || !y.value || Date.now() - p < 800 || (F = setTimeout(() => {
        F = null, v();
      }, 300));
    }
    return s({ refresh: w }), e.onBeforeUnmount(() => {
      z?.(), F && clearTimeout(F);
    }), (D, I) => (e.openBlock(), e.createElementBlock("div", Lh, [
      e.createElementVNode("header", Fh, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(D.$t("系统设置")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(D.$t("仅管理员可见")),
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
                "aria-label": D.$t("设置项")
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
                    onClick: (_) => i.value = q.key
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
                  ], 10, Ph)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, Oh),
              e.createElementVNode(
                "section",
                {
                  ref_key: "panelEl",
                  ref: a,
                  class: "mm-settings__panel",
                  "data-test": "mm-settings-panel"
                },
                [
                  f.value ? (e.openBlock(), e.createElementBlock("p", Rh, [
                    I[0] || (I[0] = e.createElementVNode(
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
                    qh,
                    e.toDisplayString(D.$t("加载中…")),
                    1
                    /* TEXT */
                  )) : o.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      i.value === "voiceprint" ? (e.openBlock(), e.createBlock(aN, {
                        key: 0,
                        people: m.value,
                        depts: r.value,
                        "refresh-seq": N.value
                      }, null, 8, ["people", "depts", "refresh-seq"])) : i.value === "org" ? (e.openBlock(), e.createBlock(ON, {
                        key: 1,
                        people: m.value,
                        depts: r.value,
                        onChanged: v
                      }, null, 8, ["people", "depts"])) : i.value === "roles" ? (e.openBlock(), e.createBlock(ZN, {
                        key: 2,
                        settings: o.value,
                        people: m.value,
                        depts: r.value,
                        onSaved: g
                      }, null, 8, ["settings", "people", "depts"])) : i.value === "ai" ? (e.openBlock(), e.createBlock(AE, {
                        key: 3,
                        settings: o.value,
                        onSaved: g
                      }, null, 8, ["settings"])) : i.value === "wecom" ? (e.openBlock(), e.createBlock(jb, {
                        key: 4,
                        settings: o.value,
                        onSaved: g
                      }, null, 8, ["settings"])) : i.value === "params" ? (e.openBlock(), e.createBlock(xb, {
                        key: 5,
                        settings: o.value,
                        onSaved: g
                      }, null, 8, ["settings"])) : i.value === "mobile" ? (e.openBlock(), e.createBlock(_h, {
                        key: 6,
                        people: m.value,
                        depts: r.value
                      }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(jh, {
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
        Uh,
        e.toDisplayString(D.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Kh = /* @__PURE__ */ pe(Hh, [["__scopeId", "data-v-bdf827d5"]]), Wh = { class: "mm-mob__bar" }, Gh = { class: "mm-mob__visual" }, xh = ["title"], Yh = ["src", "alt"], Jh = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Qh = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, Xh = { class: "mm-mob__info" }, Zh = { class: "mm-mob__top" }, e_ = { class: "mm-mob__title" }, t_ = { class: "mm-mob__pill" }, l_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, n_ = {
  key: 1,
  class: "muted"
}, a_ = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, o_ = {
  key: 0,
  class: "mm-mob__desc"
}, s_ = { class: "mm-mob__note" }, r_ = { class: "mm-mob__ops" }, i_ = ["disabled"], c_ = ["disabled"], d_ = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, m_ = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, u_ = { class: "mm-card__head" }, p_ = ["disabled"], v_ = ["disabled"], k_ = {
  key: 0,
  class: "ss-note danger"
}, g_ = { class: "mm-mob__addr" }, y_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, f_ = {
  key: 1,
  class: "muted"
}, $_ = {
  key: 1,
  class: "mm-mob__qr"
}, N_ = ["src", "alt"], V_ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, E_ = { class: "mm-mob__qr-text" }, b_ = { class: "mm-mob__qr-acts" }, h_ = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, __ = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, B_ = { class: "mm-mob__note" }, w_ = { class: "mm-mob-modal__box" }, S_ = { class: "mm-mob-modal__head" }, D_ = ["src", "alt"], C_ = {
  key: 0,
  class: "mono"
}, T_ = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(l) {
    const s = $e.useNotificationStore(), n = e.ref({ ...ke.value?.mobile ?? {}, running: !!ke.value?.mobile.running }), i = e.ref(!1), u = e.ref(""), a = e.ref(""), d = e.ref(""), o = e.ref(!1), m = e.computed(() => ke.value?.me?.person ?? null), r = e.computed(() => !!ke.value?.me?.isAdmin);
    async function N() {
      if (a.value = "", d.value = "", o.value = !1, !(!n.value.running || !m.value))
        try {
          const v = St(await ae("mobile.link", {}));
          if (!v) return;
          a.value = v, d.value = await Fl.toDataURL(v, { margin: 1, width: 264 }).catch(() => "");
        } catch (v) {
          u.value = se.errorMessage(v);
        }
    }
    async function f() {
      try {
        const v = await ae("mobile.status");
        v && (n.value = { ...v, running: !!v.running });
      } catch (v) {
        u.value = se.errorMessage(v);
      }
    }
    async function y(v) {
      i.value = !0, u.value = "";
      try {
        const g = await ae(v ? "mobile.start" : "mobile.stop");
        g && typeof g == "object" && "running" in g ? n.value = { ...g, running: !!g.running } : await f(), s.success(v ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (g) {
        u.value = se.errorMessage(g);
      } finally {
        i.value = !1;
      }
    }
    async function h() {
      a.value && await Dt(a.value) && s.success(t.t("已复制专属链接"));
    }
    function B(v) {
      v.key === "Escape" && o.value && (o.value = !1);
    }
    e.watch(() => [n.value.running, n.value.url, m.value?.id], () => {
      N();
    });
    let p = null;
    return e.onMounted(() => {
      f().then(N), p = Re((v) => {
        v.type === "mobile" && (n.value = { ...n.value, running: v.running, url: v.url }, ke.value && (ke.value.mobile = { ...ke.value.mobile, running: v.running, url: v.url }), f());
      }), document.addEventListener("keydown", B);
    }), e.onBeforeUnmount(() => {
      p?.(), document.removeEventListener("keydown", B);
    }), (v, g) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", Wh, [
              e.createElementVNode("div", Gh, [
                n.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    d.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: v.$t("用手机扫码打开"),
                      onClick: g[0] || (g[0] = (F) => o.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: d.value,
                        alt: v.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, Yh),
                      g[9] || (g[9] = e.createElementVNode(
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
                    ], 8, xh)) : (e.openBlock(), e.createElementBlock("span", Jh, [...g[10] || (g[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", Qh, [...g[11] || (g[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", Xh, [
                e.createElementVNode("div", Zh, [
                  e.createElementVNode("span", e_, [
                    g[12] || (g[12] = e.createElementVNode(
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
                  e.createElementVNode("span", t_, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(v.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      l_,
                      e.toDisplayString(n.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      n_,
                      e.toDisplayString(r.value ? v.$t("服务未开启") : v.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  n.value.publicBase && !(n.value.running && n.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", a_, [
                    g[13] || (g[13] = e.createElementVNode(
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
                n.value.running ? (e.openBlock(), e.createElementBlock("p", o_, [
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
                    e.toDisplayString(m.value ? v.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: m.value.name }) : v.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  s_,
                  e.toDisplayString(v.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", r_, [
                n.value.running && a.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-copy",
                      onClick: h
                    }, [
                      g[14] || (g[14] = e.createElementVNode(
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
                      onClick: g[1] || (g[1] = (F) => e.unref(Ae)(a.value))
                    }, [
                      g[15] || (g[15] = e.createElementVNode(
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
                      onClick: g[3] || (g[3] = (F) => y(!1))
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
                    ], 8, c_)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: i.value,
                      "data-test": "mm-mobile-start",
                      onClick: g[2] || (g[2] = (F) => y(!0))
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
                    ], 8, i_))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", d_, [
              g[16] || (g[16] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", m_, [
              g[17] || (g[17] = e.createElementVNode(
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
                r.value ? (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("header", u_, [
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
              g[18] || (g[18] = e.createElementVNode(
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
                    onClick: g[5] || (g[5] = (F) => y(!1))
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
                  ], 8, v_)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: i.value,
                    "data-test": "mm-mobile-start",
                    onClick: g[4] || (g[4] = (F) => y(!0))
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
                  ], 8, p_))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", k_, [
              g[19] || (g[19] = e.createElementVNode(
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
            e.createElementVNode("div", g_, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(v.$t("局域网地址")),
                1
                /* TEXT */
              ),
              n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                y_,
                e.toDisplayString(n.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                f_,
                e.toDisplayString(r.value ? v.$t("服务未开启") : v.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            n.value.running ? (e.openBlock(), e.createElementBlock("div", $_, [
              d.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: d.value,
                alt: v.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, N_)) : (e.openBlock(), e.createElementBlock("span", V_, [...g[20] || (g[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", E_, [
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
                  e.toDisplayString(m.value ? v.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: m.value.name }) : v.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", b_, [
                  a.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: h
                    },
                    e.toDisplayString(v.$t("复制链接")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  a.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: g[6] || (g[6] = (F) => e.unref(Ae)(a.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(v.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    g[21] || (g[21] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", h_, [
              g[22] || (g[22] = e.createElementVNode(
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
                r.value ? (e.openBlock(), e.createElementBlock(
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
            ])) : n.value.publicBase ? (e.openBlock(), e.createElementBlock("p", __, [
              g[23] || (g[23] = e.createElementVNode(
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
              B_,
              e.toDisplayString(v.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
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
            onClick: g[8] || (g[8] = e.withModifiers((F) => o.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", w_, [
              e.createElementVNode("div", S_, [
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
                  onClick: g[7] || (g[7] = (F) => o.value = !1)
                }, [...g[24] || (g[24] = [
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
                alt: v.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, D_),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(m.value ? v.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: m.value.name }) : ""),
                1
                /* TEXT */
              ),
              n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                C_,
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
}), Ul = /* @__PURE__ */ pe(T_, [["__scopeId", "data-v-4b081dd9"]]), I_ = ["aria-label"], M_ = { class: "mm-sw2" }, A_ = { class: "mm-sw2__head" }, z_ = { class: "mm-sw2__title" }, j_ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, L_ = { class: "mm-bar" }, F_ = { class: "mm-sw2__body" }, U_ = ["aria-label"], O_ = ["data-test", "onClick"], P_ = { class: "mm-sw2__num" }, R_ = {
  key: 0,
  class: "ri-check-line"
}, q_ = { class: "mm-sw2__stxt" }, H_ = { class: "mm-sw2__panel" }, K_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, W_ = { class: "ss-muted" }, G_ = ["placeholder"], x_ = { class: "mm-sw2__people" }, Y_ = ["disabled", "data-test", "onClick"], J_ = {
  key: 0,
  class: "ss-muted"
}, Q_ = {
  key: 0,
  class: "ss-note danger"
}, X_ = {
  key: 0,
  class: "ss-note danger"
}, Z_ = {
  key: 1,
  class: "ss-note"
}, eB = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, tB = { class: "ss-muted" }, lB = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, nB = { class: "mm-sw2__items" }, aB = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, oB = ["disabled"], sB = ["disabled"], rB = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, iB = ["disabled"], cB = ["disabled"], dB = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, mB = {
  key: 1,
  class: "ss-note danger"
}, uB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, pB = { class: "ss-muted" }, vB = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, kB = { class: "mm-sw2__opts" }, gB = ["disabled"], yB = { class: "mm-sw2__row" }, fB = ["disabled"], $B = { class: "mm-sw2__links" }, NB = { class: "mm-sw2__form" }, VB = { class: "mm-sw2__secret" }, EB = ["type", "placeholder"], bB = ["title", "disabled"], hB = ["disabled"], _B = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, BB = { class: "mm-sw2__ol" }, wB = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, SB = { class: "mono" }, DB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, CB = { class: "ss-muted" }, TB = { class: "mm-sw2__box" }, IB = { class: "mm-sw2__boxhead" }, MB = { class: "mm-sw2__ol" }, AB = { class: "mm-sw2__row" }, zB = ["placeholder"], jB = ["disabled"], LB = ["disabled"], FB = { class: "mm-sw2__box" }, UB = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, OB = { class: "mm-sw2__row" }, PB = { class: "mm-sw2__who" }, RB = ["placeholder"], qB = ["disabled"], HB = { class: "ss-muted" }, KB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, WB = { class: "ss-muted" }, GB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, xB = { class: "ss-muted" }, YB = {
  key: 0,
  class: "ss-note warn"
}, JB = { class: "mm-sw2__consent" }, QB = { class: "mm-sw2__row" }, XB = ["disabled"], ZB = ["disabled"], ew = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, tw = { class: "ss-muted" }, lw = ["disabled"], nw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, aw = { class: "mm-sw2__sum" }, ow = ["onClick"], sw = { class: "ss-muted" }, rw = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, iw = { class: "mm-sw2__foot" }, cw = ["disabled"], dw = ["disabled"], mw = /* @__PURE__ */ e.defineComponent({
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
    ], i = [...n.map((O) => O.key), "finish"], u = s, a = e.ref(null), d = e.ref("models"), o = e.computed(() => i.indexOf(d.value)), m = e.reactive(/* @__PURE__ */ new Set()), r = e.ref(""), N = e.ref(""), f = e.ref(!1), y = e.ref(""), h = e.ref(""), B = e.ref(""), p = e.ref(null), v = e.reactive({ corpId: "", agentId: "", secret: "" }), g = e.ref(""), F = e.ref(null), z = e.ref(""), w = e.ref(!1), D = e.ref(null), I = e.ref(null), q = e.ref(null), _ = e.ref(!1), $ = e.ref(!1), V = e.ref(!1), E = e.ref([]), A = e.ref([]), K = e.ref(""), J = e.computed(() => {
      const O = K.value.trim(), Z = O ? E.value.filter((Ee) => Ee.name.includes(O)) : E.value, ce = [];
      for (const Ee of A.value) {
        const qe = Z.filter((kt) => kt.deptId === Ee.id);
        qe.length && ce.push({ id: Ee.id, name: Ee.name, people: qe });
      }
      const ve = Z.filter((Ee) => !A.value.some((qe) => qe.id === Ee.deptId));
      return ve.length && ce.push({ id: "_", name: t.t("其他"), people: ve }), ce;
    }), W = e.computed(() => /60020|可信 IP|trusted IP/i.test(N.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(N.value)?.[1] ?? "" : "");
    async function T() {
      try {
        await navigator.clipboard.writeText(W.value);
      } catch {
      }
    }
    const b = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function Y() {
      try {
        a.value = await ae("setup.status"), r.value = "", V.value = !1, z.value = a.value.me.mobile || "", !v.corpId && a.value.wecom?.corpId && (v.corpId = a.value.wecom.corpId), !v.agentId && a.value.wecom?.agentId && (v.agentId = a.value.wecom.agentId), Se(a.value.modelDownload);
      } catch (O) {
        const Z = zt(O);
        b.test(Z) || Z.includes(t.t("当前身份无效，请先选择身份")) ? await oe() : r.value = se.errorMessage(O);
      }
    }
    async function oe() {
      try {
        const O = await ae("people.list");
        A.value = O?.depts ?? [], E.value = O?.people ?? [];
      } catch {
      }
      K.value = "", V.value = !0;
    }
    function de(O) {
      return C("identity", async () => {
        await ae("identity.set", { personId: O }), Nt(), await _e().catch(() => null), V.value = !1, await Y();
      });
    }
    async function ie() {
      if (!$.value && !v.secret && a.value?.wecom?.hasSecret)
        try {
          const O = await ae("wecom.secret.reveal");
          v.secret = O?.secret || "";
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
          return Z.org.people > 0 && (Z.org.source !== "demo" || _.value);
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
    function U(O) {
      return O === "finish" ? "todo" : ee(O) ? "done" : m.has(O) ? "skipped" : "todo";
    }
    const j = e.computed(() => n.filter((O) => ee(O.key)).length);
    function c(O) {
      const Z = a.value;
      if (!Z) return "";
      switch (O) {
        case "models": {
          const ce = Z.asr?.mode === "cloud" ? t.t("在线接口") : Z.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return ee(O) ? t.t("{m} 和声纹模型已就绪", { m: ce }) : t.t("推荐 {m}", { m: ce });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: R.value, n: Z.org.people });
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
    const R = e.computed(() => {
      const O = a.value?.org.source;
      return O === "wecom" ? t.t("企微通讯录") : O === "import" ? t.t("导入的通讯录") : O === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), M = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[a.value?.recommend.tier || "ok"]), ne = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[a.value?.recommend.tier || "ok"]), Q = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: a.value?.me.deptName || "",
      name: a.value?.me.name || ""
    }));
    let L = 0;
    async function C(O, Z) {
      L++, f.value = !0, y.value = O, N.value = "";
      try {
        await Z();
      } catch (ce) {
        N.value = se.errorMessage(ce);
      } finally {
        L = Math.max(0, L - 1), f.value = L > 0, L || (y.value = "");
      }
    }
    function x(O) {
      O && (d.value = O, N.value = "");
    }
    function re() {
      d.value !== "finish" && m.add(d.value), x(i[o.value + 1]);
    }
    e.watch(d, (O) => {
      O === "mobile" && a.value && !a.value.mobile.running && C("mobile", async () => {
        await ae("mobile.start"), await Y(), await _e().catch(() => null);
      });
    });
    const me = () => window.electronAPI?.pyExt;
    let ye = null, he = null;
    const Ve = e.computed(() => a.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function Se(O) {
      if (!O) return;
      const Z = [a.value?.recommend.speakerInstallId || "speaker-campplus", Ve.value], ce = Z.find((Ee) => O.activeId === Ee) || Z.find((Ee) => (O.queue || []).includes(Ee)) || "", ve = !!h.value;
      h.value = ce, ce ? (B.value = O.activeId === ce ? O.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), N.value = "") : ve && (O.error ? (N.value = be(O.error, t.t("下载失败")), B.value = "") : B.value = O.line || t.t("下载完成"));
    }
    async function ge(O, Z = !1) {
      h.value = O, B.value = t.t("开始下载…"), N.value = "";
      try {
        const ve = await ae("model.download.start", { ids: [O], ...Z ? { force: !0 } : {} });
        Se(ve);
        return;
      } catch (ve) {
        if (!/未知操作|unexpected action/i.test(zt(ve))) {
          h.value = "", N.value = se.errorMessage(ve);
          return;
        }
      }
      const ce = me();
      if (!ce?.install) {
        h.value = "", N.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        Z && ce.remove && await ce.remove(O);
        const ve = await ce.install(O);
        ve?.ok ? B.value = t.t("下载完成") : N.value = be(ve?.error, t.t("下载失败")), await Y();
      } catch (ve) {
        N.value = se.errorMessage(ve);
      } finally {
        h.value = "";
      }
    }
    function Te() {
      return C("demo", async () => {
        const O = a.value?.org.source !== "demo" ? await ae("org.sync", { source: "demo" }) : null;
        if (O?.error) throw new Error(O.error);
        _.value = !0, await _e().catch(() => null), O?.needIdentity ? await oe() : await Y();
      });
    }
    function Ie() {
      return C("import", async () => {
        const O = await ae("org.importFile");
        O && (p.value = O, await _e().catch(() => null), O.needIdentity ? await oe() : await Y());
      });
    }
    function Be() {
      return C("app", async () => {
        const O = { corpId: v.corpId.trim(), agentId: v.agentId.trim() };
        v.secret && (O.secret = v.secret), await ae("wecom.save", O);
        const Z = await ae("org.sync");
        if (Z?.error) throw new Error(Z.error);
        await _e().catch(() => null), Z?.needIdentity ? await oe() : await Y();
      });
    }
    function we() {
      return C("hook", async () => {
        F.value = null, await ae("wecom.webhook.save", { url: g.value.trim() }), g.value = "", await Y(), await _e().catch(() => null);
      });
    }
    function H() {
      return C("hookTest", async () => {
        const O = await ae("wecom.webhook.test");
        F.value = { ok: !!O?.ok, error: O?.error };
      });
    }
    function k() {
      return C("mobileNo", async () => {
        a.value && (await ae("org.person.contact", { personId: a.value.me.id, mobile: z.value.trim() }), await Y());
      });
    }
    function S() {
      return C("voice", async () => {
        if (!(!D.value || !a.value)) {
          I.value = null;
          try {
            const O = await ae("voiceprint.enrollData", { personId: a.value.me.id, consent: !0, data: D.value.data, ext: D.value.ext });
            I.value = { ok: !0, seconds: O?.seconds };
          } catch (O) {
            I.value = { ok: !1, error: se.errorMessage(O) };
          }
          await Y();
        }
      });
    }
    function G() {
      return C("voice", async () => {
        if (a.value) {
          I.value = null;
          try {
            const O = await ae("voiceprint.import", { personId: a.value.me.id, consent: !0 });
            O && (I.value = { ok: !0, seconds: O.seconds });
          } catch (O) {
            I.value = { ok: !1, error: se.errorMessage(O) };
          }
          await Y();
        }
      });
    }
    function ue() {
      return C("llm", async () => {
        q.value = await ae("setup.llmTest");
      });
    }
    function De() {
      return C("finish", async () => {
        await ae("setup.finish"), await _e().catch(() => null), u("done");
      });
    }
    return e.onMounted(() => {
      Y(), he = Re((Z) => {
        if (Z.type !== "model_download") return;
        const ce = h.value;
        Se(Z.status), ce && !h.value && Y();
      });
      const O = me();
      O?.onInstallProgress && (ye = O.onInstallProgress((Z) => {
        Z?.id && Z.id === h.value && Z.line && (B.value = String(Z.line).slice(0, 200));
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
      e.createElementVNode("div", M_, [
        e.createElementVNode("header", A_, [
          e.createElementVNode("div", z_, [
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
        e.createElementVNode("div", j_, [
          e.createElementVNode("i", L_, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(j.value / n.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(O.$t("已完成 {a} / {b}", { a: j.value, b: n.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", F_, [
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
                class: e.normalizeClass({ on: d.value === ce.key, ok: U(ce.key) === "done", skip: U(ce.key) === "skipped" }),
                "data-test": `mm-setup-step-${ce.key}`,
                onClick: (Ee) => x(ce.key)
              }, [
                e.createElementVNode("span", P_, [
                  U(ce.key) === "done" ? (e.openBlock(), e.createElementBlock("i", R_)) : (e.openBlock(), e.createElementBlock(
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
                e.createElementVNode("span", q_, [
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
              ], 10, O_)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, U_),
          e.createElementVNode("section", H_, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            V.value ? (e.openBlock(), e.createElementBlock("div", K_, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(O.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                W_,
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
              }, null, 8, G_), [
                [e.vModelText, K.value]
              ]),
              e.createElementVNode("div", x_, [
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
                        ], 8, Y_))),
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
                  J_,
                  e.toDisplayString(O.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              N.value ? (e.openBlock(), e.createElementBlock("p", Q_, [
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
                r.value ? (e.openBlock(), e.createElementBlock("p", X_, [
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
                !a.value && !r.value ? (e.openBlock(), e.createElementBlock("p", Z_, [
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
                    d.value === "models" ? (e.openBlock(), e.createElementBlock("div", eB, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(O.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        tB,
                        e.toDisplayString(O.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", lB, [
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
                              e.toDisplayString(M.value),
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
                      e.createElementVNode("ul", nB, [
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
                                aB,
                                e.toDisplayString(O.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!h.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: Z[2] || (Z[2] = (ce) => ge(a.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(h.value === a.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, oB)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!h.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: Z[3] || (Z[3] = (ce) => ge(a.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(h.value === a.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, sB))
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
                                rB,
                                e.toDisplayString(O.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!h.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: Z[4] || (Z[4] = (ce) => ge(Ve.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(h.value === Ve.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, iB)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!h.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: Z[5] || (Z[5] = (ce) => ge(Ve.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(h.value === Ve.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, cB))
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
                        dB,
                        e.toDisplayString(B.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      a.value.models.python && a.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", mB, [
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
                        e.createElementVNode("div", uB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            pB,
                            e.toDisplayString(O.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", vB, [
                            Z[27] || (Z[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(O.$t("现在：{src} · {n} 人 · {d} 个部门", { src: R.value, n: a.value.org.people, d: a.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", kB, [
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
                              }, e.toDisplayString(a.value.org.source === "demo" ? O.$t("就用演示组织") : O.$t("换回演示组织")), 9, gB)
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
                              e.createElementVNode("div", yB, [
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
                                ], 8, fB),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: Z[6] || (Z[6] = (ce) => e.unref(Ae)(e.unref(Pe).contacts))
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
                              e.createElementVNode("div", $B, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: Z[7] || (Z[7] = (ce) => e.unref(Ae)(e.unref(Pe).profile))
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
                                  onClick: Z[8] || (Z[8] = (ce) => e.unref(Ae)(e.unref(Pe).apps))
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
                              e.createElementVNode("div", NB, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": Z[9] || (Z[9] = (ce) => v.corpId = ce),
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
                                    "onUpdate:modelValue": Z[10] || (Z[10] = (ce) => v.agentId = ce),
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
                                e.createElementVNode("span", VB, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": Z[11] || (Z[11] = (ce) => v.secret = ce),
                                    type: $.value ? "text" : "password",
                                    placeholder: a.value.wecom?.hasSecret ? O.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, EB), [
                                    [e.vModelDynamic, v.secret]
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
                                  ], 8, bB)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || !v.corpId.trim() || !v.agentId.trim() || !v.secret && !a.value.push.appConfigured,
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
                              ], 8, hB),
                              e.createElementVNode("details", _B, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(O.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", BB, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(O.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: Z[12] || (Z[12] = (ce) => e.unref(Ae)(e.unref(Pe).apps))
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
                                      onClick: Z[13] || (Z[13] = (ce) => e.unref(Ae)(e.unref(Pe).profile))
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
                          W.value ? (e.openBlock(), e.createElementBlock("p", wB, [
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
                                SB,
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
                                onClick: T
                              },
                              e.toDisplayString(O.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: Z[14] || (Z[14] = (ce) => e.unref(Ae)(e.unref(Pe).apps))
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
                                  e.toDisplayString(O.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: p.value.people, d: p.value.depts, a: p.value.added.length, c: p.value.changed.length, l: p.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(p.value.warnings || [], (ce, ve) => (e.openBlock(), e.createElementBlock(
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
                        e.createElementVNode("div", DB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            CB,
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
                          e.createElementVNode("article", TB, [
                            e.createElementVNode("div", IB, [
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
                                onClick: Z[15] || (Z[15] = (ce) => e.unref(Ae)(e.unref(Pe).webhookDoc))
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
                            e.createElementVNode("ol", MB, [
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
                            e.createElementVNode("div", AB, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": Z[16] || (Z[16] = (ce) => g.value = ce),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: a.value.push.hasWebhook ? O.$t("已配置 {m}，要换地址再粘贴", { m: a.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, zB), [
                                [e.vModelText, g.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: f.value || !g.value.trim(),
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
                              ], 8, jB),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || !a.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: H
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
                              ], 8, LB)
                            ]),
                            F.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", F.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(F.value.ok ? O.$t("已发到群里，请到企微群里看一眼") : e.unref(be)(F.value.error, O.$t("发送失败"))),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", FB, [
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
                              UB,
                              e.toDisplayString(O.$t("现在能提醒到本人的：{a} / {b} 人", { a: a.value.org.mentionable, b: a.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", OB, [
                              e.createElementVNode(
                                "span",
                                PB,
                                e.toDisplayString(a.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": Z[17] || (Z[17] = (ce) => z.value = ce),
                                type: "tel",
                                placeholder: O.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, RB), [
                                [e.vModelText, z.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || z.value.trim() === (a.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: k
                              }, e.toDisplayString(O.$t("保存")), 9, qB)
                            ]),
                            e.createElementVNode(
                              "p",
                              HB,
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
                        e.createElementVNode("div", KB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            WB,
                            e.toDisplayString(O.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(Ul)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : d.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", GB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            xB,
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
                          a.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", YB, [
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
                          e.createElementVNode("label", JB, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": Z[18] || (Z[18] = (ce) => w.value = ce),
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
                              e.toDisplayString(O.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(zl, {
                            script: Q.value,
                            disabled: f.value || !a.value.models.speaker,
                            onRecorded: Z[19] || (Z[19] = (ce) => D.value = ce),
                            onReset: Z[20] || (Z[20] = (ce) => D.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", QB, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: f.value || !w.value || !D.value || !a.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: S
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
                            ], 8, XB),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: f.value || !w.value || !a.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: G
                            }, e.toDisplayString(O.$t("改用已有的录音文件")), 9, ZB)
                          ]),
                          I.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", I.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(I.value.ok ? O.$t("声纹已采集（{s} 秒）", { s: I.value.seconds }) : e.unref(be)(I.value.error, O.$t("声纹采集失败"))),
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
                        e.createElementVNode("div", ew, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            tw,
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
                          ], 8, lw),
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
                                " " + e.toDisplayString(q.value.ok ? O.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: q.value.reply, s: ((q.value.ms || 0) / 1e3).toFixed(1) }) : O.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                        e.createElementVNode("div", nw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", aw, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(n, (ce) => e.createElementVNode(
                                "li",
                                {
                                  key: ce.key,
                                  class: e.normalizeClass(U(ce.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(U(ce.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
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
                                  U(ce.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (ve) => x(ce.key)
                                  }, e.toDisplayString(O.$t("去配置")), 9, ow)) : e.createCommentVNode("v-if", !0)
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
                            sw,
                            e.toDisplayString(O.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    N.value ? (e.openBlock(), e.createElementBlock("p", rw, [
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
        e.createElementVNode("footer", iw, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: Z[21] || (Z[21] = (ce) => x(i[o.value - 1]))
          }, e.toDisplayString(O.$t("上一步")), 9, cw),
          Z[38] || (Z[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          d.value !== "finish" && U(d.value) !== "done" ? (e.openBlock(), e.createElementBlock(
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
          }, e.toDisplayString(O.$t("完成")), 9, dw))
        ])
      ])
    ], 8, I_));
  }
}), uw = /* @__PURE__ */ pe(mw, [["__scopeId", "data-v-9478ed7b"]]), pw = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, vw = { class: "mm-head" }, kw = { class: "mm-head__top" }, gw = { class: "mm-head__sub" }, yw = ["title"], fw = ["aria-expanded", "title"], $w = ["aria-label"], Nw = ["disabled", "title"], Vw = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, Ew = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, bw = { class: "mm-id__tip" }, hw = ["placeholder"], _w = {
  key: 1,
  class: "mm-id__state"
}, Bw = {
  key: 2,
  class: "mm-id__state danger"
}, ww = {
  key: 3,
  class: "mm-id__list"
}, Sw = ["disabled", "data-test", "onClick"], Dw = { class: "mm-id__name" }, Cw = {
  key: 0,
  class: "mm-id__tag"
}, Tw = {
  key: 0,
  class: "mm-id__state"
}, Iw = {
  class: "mm-tabs",
  role: "tablist"
}, Mw = ["aria-selected", "data-test", "onClick"], Aw = {
  key: 0,
  class: "mm-badge"
}, zw = {
  key: 0,
  class: "ss-note danger"
}, jw = {
  key: 1,
  class: "ss-note"
}, Lw = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, Fw = ["disabled"], Uw = {
  key: 1,
  class: "ss-note warn"
}, vl = "totalclaw:meeting-mgmt-tab:v1", Ow = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(l) {
    const s = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], n = $e.useNotificationStore(), i = ke, u = e.computed(() => i.value?.me ?? null), a = e.computed(() => Ue.value.tab), d = e.ref(""), o = e.ref(!1), m = e.ref(0), r = e.ref(null), N = e.reactive({}), f = e.ref(!1), y = e.computed(() => !!u.value?.isAdmin || (i.value?.settings.adminIds.length ?? 0) === 0), h = e.computed(() => !!i.value && (i.value.canSwitchIdentity ?? (y.value || !!tt.value))), B = e.computed(() => s.filter((L) => L.key !== "settings" || !!u.value?.isAdmin)), p = e.computed(() => `${u.value?.person?.id || "none"}:${m.value}`);
    function v(L) {
      const C = i.value?.badges;
      return C ? L === "home" ? C.home : L === "meetings" ? C.meetings : L === "tasks" ? C.tasks : 0 : 0;
    }
    function g(L, C) {
      N[L] = typeof C == "string" ? C : "";
    }
    const F = e.computed(() => {
      if (a.value === "settings") return t.t("管理员");
      const L = N[a.value];
      return L || (u.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), z = e.ref(null), w = e.ref(!1), D = e.ref(""), I = e.ref(!1), q = e.ref(""), _ = e.ref(!1), $ = e.ref({ depts: [], people: [] }), V = e.computed(() => Nl($.value, D.value)), E = e.computed(() => $.value.people.find((L) => L.id === tt.value)?.name || ""), A = (L) => (i.value?.settings.adminIds || []).includes(L);
    async function K() {
      if (h.value) {
        w.value = !0, D.value = "", I.value = !0, q.value = "";
        try {
          $.value = await Je();
        } catch (L) {
          q.value = se.errorMessage(L);
        } finally {
          I.value = !1;
        }
      }
    }
    function J() {
      if (w.value) {
        w.value = !1;
        return;
      }
      K();
    }
    async function W(L) {
      if (!_.value) {
        if (L === u.value?.person?.id) {
          w.value = !1;
          return;
        }
        _.value = !0;
        try {
          await ae("identity.set", { personId: L }), await _e(), w.value = !1;
          const C = u.value?.person?.name || "";
          n.success(t.t("当前身份已切换为 {name}", { name: C }));
        } catch (C) {
          q.value = se.errorMessage(C), n.error(se.errorMessage(C));
        } finally {
          _.value = !1;
        }
      }
    }
    const T = e.ref(null), b = e.ref(!1);
    function Y(L) {
      L.key === "Escape" && b.value && (b.value = !1);
    }
    function oe(L) {
      if (b.value && L.target instanceof Element && !T.value?.contains(L.target) && !L.target.closest(".mm-mob-modal") && (b.value = !1), !w.value) return;
      const C = z.value;
      C && L.target instanceof Node && C.contains(L.target) || (w.value = !1);
    }
    async function de() {
      d.value = "";
      try {
        await _e();
      } catch (L) {
        d.value = se.errorMessage(L);
      }
    }
    async function ie() {
      if (!o.value) {
        o.value = !0;
        try {
          await ae("demo.load"), Nt(), await _e(), m.value += 1, n.success(t.t("演示数据已载入"));
        } catch (L) {
          n.error(se.errorMessage(L));
        } finally {
          o.value = !1;
        }
      }
    }
    let ee = null;
    function U() {
      ee || (ee = setTimeout(() => {
        ee = null, _e().catch(() => {
        });
        try {
          r.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const j = e.computed(() => !!i.value && !u.value?.person && i.value.org.peopleCount > 0 && !!i.value.canSwitchIdentity);
    e.watch(() => i.value?.setupPending, (L) => {
      L && !xt.value && (xt.value = !0, f.value = !0);
    }, { immediate: !0 }), e.watch(j, (L) => {
      L && (f.value = !0);
    }, { immediate: !0 });
    function c() {
      f.value = !1, Nt(), m.value += 1, n.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => u.value, (L) => {
      L?.isAdmin && L.person?.id && Wl(L.person.id);
    }, { immediate: !0 }), e.watch(() => u.value?.person?.id, () => {
      for (const L of Object.keys(N)) delete N[L];
    }), e.watch([a, () => u.value?.isAdmin, i], () => {
      i.value && a.value === "settings" && !u.value?.isAdmin && dt("home");
    }), e.watch(a, (L) => {
      try {
        localStorage.setItem(vl, L);
      } catch {
      }
    });
    const R = Et.useRoute(), M = Et.useRouter();
    function ne() {
      const L = R?.query || {}, C = Rl(L.mmOpen);
      if (!C) return;
      Ce(C);
      const x = {};
      for (const [re, me] of Object.entries(L)) re !== "mmOpen" && re !== "mmN" && (x[re] = me);
      try {
        Promise.resolve(M?.replace?.({ path: R.path, query: x })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [R?.query?.mmOpen, R?.query?.mmN], ne, { immediate: !0 });
    let Q = null;
    return e.onMounted(() => {
      if (Ue.value.seq === 0)
        try {
          const L = localStorage.getItem(vl);
          L && s.some((C) => C.key === L) && L !== "home" && dt(L);
        } catch {
        }
      de(), Q = Re((L) => {
        L && (L.type === "changed" ? ((L.scope === "org" || L.scope === "all") && Nt(), U()) : L.type === "mobile" && i.value && (i.value = { ...i.value, mobile: { running: L.running, url: L.url } }));
      }), document.addEventListener("mousedown", oe), document.addEventListener("keydown", Y);
    }), e.onBeforeUnmount(() => {
      Q?.(), ee && clearTimeout(ee), document.removeEventListener("mousedown", oe), document.removeEventListener("keydown", Y);
    }), (L, C) => (e.openBlock(), e.createElementBlock("div", pw, [
      e.createElementVNode("section", vw, [
        e.createElementVNode("div", kw, [
          e.createVNode(Pl),
          C[13] || (C[13] = e.createElementVNode(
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
            e.toDisplayString(L.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            gw,
            e.toDisplayString(L.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
            1
            /* TEXT */
          ),
          C[14] || (C[14] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(i) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(i).wecomConnected || e.unref(i).pushChannel === "webhook" }]),
            title: e.unref(i).wecomConnected ? L.$t("通讯录与消息卡片走企业微信") : e.unref(i).pushChannel === "webhook" ? L.$t("通知发到企微群（群机器人）") : L.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(i).wecomConnected ? L.$t("企微已连接") : e.unref(i).pushChannel === "webhook" ? L.$t("群机器人已连接") : L.$t("未连接企微")), 11, yw)) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 手机端：原来在首页底部的横条，收进这个按钮（点开是同一张卡：服务开关、地址、本人专属二维码） "),
          e.unref(i) ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              ref_key: "mobRoot",
              ref: T,
              class: "mm-mobbtn"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["ss-btn sm", { on: b.value }]),
                "aria-expanded": b.value,
                title: e.unref(i).mobile?.running ? L.$t("手机页服务运行中，点开扫码") : L.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: C[0] || (C[0] = (x) => b.value = !b.value)
              }, [
                C[9] || (C[9] = e.createElementVNode(
                  "i",
                  { class: "ri-smartphone-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(L.$t("手机端")),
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
              ], 10, fw),
              b.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": L.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(Ul)
              ], 8, $w)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(i) && (u.value?.isAdmin || j.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: C[1] || (C[1] = (x) => f.value = !0)
          }, [
            C[10] || (C[10] = e.createElementVNode(
              "i",
              { class: "ri-settings-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(L.$t("配置引导")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "div",
            {
              ref_key: "idRoot",
              ref: z,
              class: "mm-id"
            },
            [
              e.createElementVNode("button", {
                type: "button",
                class: e.normalizeClass(["mm-id__pill", { switchable: h.value }]),
                disabled: !e.unref(i),
                title: h.value ? L.$t("切换当前身份") : L.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: J
              }, [
                u.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(F.value) + " · " + e.toDisplayString(u.value.person.name),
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
                      e.toDisplayString(L.$t("选择身份")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )),
                h.value ? (e.openBlock(), e.createElementBlock("i", Vw)) : e.createCommentVNode("v-if", !0)
              ], 10, Nw),
              w.value ? (e.openBlock(), e.createElementBlock("div", Ew, [
                e.createElementVNode(
                  "p",
                  bw,
                  e.toDisplayString(L.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(tt) && e.unref(tt) !== u.value?.person?.id && E.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: C[2] || (C[2] = (x) => W(e.unref(tt)))
                }, [
                  C[11] || (C[11] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("回到 {name}（管理员）", { name: E.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": C[3] || (C[3] = (x) => D.value = x),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: L.$t("搜索姓名")
                }, null, 8, hw), [
                  [e.vModelText, D.value]
                ]),
                I.value ? (e.openBlock(), e.createElementBlock("p", _w, [
                  C[12] || (C[12] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("正在加载人员…")),
                    1
                    /* TEXT */
                  )
                ])) : q.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Bw,
                  e.toDisplayString(q.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", ww, [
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
                            disabled: _.value,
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
                              Dw,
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
                            A(re.id) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              Cw,
                              e.toDisplayString(L.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, Sw))),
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
                    Tw,
                    e.toDisplayString(L.$t("找不到人员请联系管理员同步通讯录")),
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
        e.createElementVNode("nav", Iw, [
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
              v(x.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                Aw,
                e.toDisplayString(v(x.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, Mw))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      d.value && !e.unref(i) ? (e.openBlock(), e.createElementBlock("p", zw, [
        C[15] || (C[15] = e.createElementVNode(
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
          e.toDisplayString(L.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(i) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(i).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", Lw, [
            C[17] || (C[17] = e.createElementVNode(
              "i",
              { class: "ri-team-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(y.value ? L.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : L.$t("还没有组织人员，请联系管理员同步通讯录。")),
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
                e.toDisplayString(L.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, Fw)) : e.createCommentVNode("v-if", !0)
          ])) : u.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Uw, [
            C[18] || (C[18] = e.createElementVNode(
              "i",
              { class: "ri-user-search-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(L.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
              1
              /* TEXT */
            ),
            h.value ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                onClick: K
              },
              e.toDisplayString(L.$t("选择身份")),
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
                a.value === "home" ? (e.openBlock(), e.createBlock(
                  Co,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: C[4] || (C[4] = (x) => g("home", x))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "meetings" ? (e.openBlock(), e.createBlock(
                  Cp,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: C[5] || (C[5] = (x) => g("meetings", x))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "tasks" ? (e.openBlock(), e.createBlock(
                  Eg,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: C[6] || (C[6] = (x) => g("tasks", x))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "projects" ? (e.openBlock(), e.createBlock(
                  D1,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: C[7] || (C[7] = (x) => g("projects", x))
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
              Kh,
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
      )) : (e.openBlock(), e.createElementBlock("p", jw, [
        C[16] || (C[16] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(L.$t("正在加载工作台…")),
          1
          /* TEXT */
        )
      ])),
      f.value ? (e.openBlock(), e.createBlock(uw, {
        key: 3,
        onClose: C[8] || (C[8] = (x) => f.value = !1),
        onDone: c
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Rw = /* @__PURE__ */ pe(Ow, [["__scopeId", "data-v-af0caf2f"]]), Wt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Wt) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Wt.default;
const Pw = /* @__PURE__ */ Ol({
  __proto__: null
}, [Wt]);
export {
  Rw as default
};
