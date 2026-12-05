function Pl(l, s) {
  for (var n = 0; n < s.length; n++) {
    const i = s[n];
    if (typeof i != "string" && !Array.isArray(i)) {
      for (const d in i)
        if (d !== "default" && !(d in l)) {
          const a = Object.getOwnPropertyDescriptor(i, d);
          a && Object.defineProperty(l, d, a.get ? a : {
            enumerable: !0,
            get: () => i[d]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(l, Symbol.toStringTag, { value: "Module" }));
}
const e = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue"];
if (!e) throw new Error("宿主模块未就绪：npm:vue");
e.default;
const Vt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:vue-router"];
if (!Vt) throw new Error("宿主模块未就绪：npm:vue-router");
Vt.default;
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
const re = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!re) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
re.default;
function he(l, s) {
  return l == null || l === "" ? s || "" : Ut.humanizeErrorMessage(l, s || t.t("操作失败，请稍后重试"));
}
const Gt = "⟪totalclaw-ipc-meta⟫";
function zt(l) {
  const s = l, n = [typeof l == "string" ? l : s?.message, s?.sourceMessage, s?.stack].filter((d) => typeof d == "string" && !!d), i = [];
  for (const d of n) {
    const a = d.indexOf(Gt);
    if (i.push(a >= 0 ? d.slice(0, a) : d), !(a < 0))
      try {
        const c = JSON.parse(d.slice(a + Gt.length).split(/\r?\n/, 1)[0] || "")?.sourceMessage;
        typeof c == "string" && c && i.push(c);
      } catch {
      }
  }
  return i.join(`
`);
}
async function ne(l, s) {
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
  const l = await ne("boot");
  return ke.value = l, l;
}
const ht = e.ref(""), Oe = e.ref({ tab: "home", seq: 0 });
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
  const s = Math.max(0, Math.floor(l || 0)), n = Math.floor(s / 3600), i = Math.floor(s % 3600 / 60), d = s % 60, a = (c) => String(c).padStart(2, "0");
  return n ? `${n}:${a(i)}:${a(d)}` : `${a(i)}:${a(d)}`;
}
function fl(l, s = Date.now()) {
  if (!l) return "";
  const n = s - l;
  if (n < 6e4) return t.t("刚刚");
  if (n < 36e5) return t.t("{n} 分钟前", { n: Math.floor(n / 6e4) });
  const i = new Date(l), d = (m) => String(m).padStart(2, "0"), a = new Date(s), c = new Date(s - 864e5), o = `${d(i.getHours())}:${d(i.getMinutes())}`;
  return i.toDateString() === a.toDateString() ? t.t("今天 {t}", { t: o }) : i.toDateString() === c.toDateString() ? t.t("昨天 {t}", { t: o }) : `${d(i.getMonth() + 1)}-${d(i.getDate())} ${o}`;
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
  const s = ne("people.list").then((n) => ({ depts: n?.depts ?? [], people: n?.people ?? [] }));
  return lt = { at: Date.now(), data: s }, s.catch(() => {
    lt = null;
  }), s;
}
function Nt() {
  lt = null;
}
function Nl(l, s = "", n) {
  const i = s.trim().toLowerCase(), d = l.people.filter((m) => !m.left && !0 && (!i || m.name.toLowerCase().includes(i) || (m.title || "").toLowerCase().includes(i))), a = [], c = /* @__PURE__ */ new Set();
  for (const m of l.depts) {
    const r = d.filter((N) => N.deptId === m.id);
    c.add(m.id), r.length && a.push({ id: m.id, name: m.name, people: r });
  }
  const o = d.filter((m) => !c.has(m.deptId));
  return o.length && a.push({ id: "", name: t.t("其他"), people: o }), a;
}
const Fe = (l) => String(l).padStart(2, "0");
function Pe(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${s.getFullYear()}-${Fe(s.getMonth() + 1)}-${Fe(s.getDate())} ${Fe(s.getHours())}:${Fe(s.getMinutes())}`;
}
function Et(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${Fe(s.getMonth() + 1)}-${Fe(s.getDate())}`;
}
function bt(l) {
  const s = new Date(l);
  return `${s.getFullYear()}-${Fe(s.getMonth() + 1)}-${Fe(s.getDate())}`;
}
function Gl(l) {
  const s = new Date(l);
  return `${bt(l)}T${Fe(s.getHours())}:${Fe(s.getMinutes())}`;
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
  if (l === bt(s)) return { day: t.t("今天"), md: i };
  if (l === bt(s + 864e5)) return { day: t.t("明天"), md: i };
  const d = new Date(+n[1], +n[2] - 1, +n[3]).getDay();
  return { day: Xl()[d], md: i };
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
  const n = Array.isArray(l) ? l : [], i = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
  for (const o of n) {
    if (o.projectId) {
      const m = i.get(o.projectId) ?? { id: o.projectId, label: o.projectName || o.projectId, count: 0 };
      m.count += 1, i.set(o.projectId, m);
    }
    if (o.meetingId && (!s || o.projectId === s)) {
      const m = d.get(o.meetingId) ?? { id: o.meetingId, label: "", title: o.meetingTitle || o.meetingId, projectName: o.projectName || "", count: 0 };
      m.count += 1, d.set(o.meetingId, m);
    }
  }
  const a = [...d.values()].map((o) => ({ ...o, label: s || !o.projectName ? o.title : `${o.title} · ${o.projectName}` })), c = /* @__PURE__ */ new Map();
  for (const o of a) {
    const m = (c.get(o.label) ?? 0) + 1;
    c.set(o.label, m), m > 1 && (o.label = `${o.label} (${m})`);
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
    const i = s.filter((d) => (d.urgency || "week") === n).sort((d, a) => (d.at || 0) - (a.at || 0));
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
    const d = nl.indexOf(i);
    return d < 0 ? nl.length : d;
  };
  return [...s.entries()].map(([i, d]) => ({
    key: i,
    title: an[i] || i,
    urgent: d.some((a) => a.urgency === "urgent"),
    items: [...d].sort((a, c) => tl[a.urgency] - tl[c.urgency] || (a.since || 0) - (c.since || 0))
  })).sort((i, d) => Number(d.urgent) - Number(i.urgent) || n(i.key) - n(d.key));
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
  return n.status !== "pending_confirm" || !n.segments.some((d) => pt(l, d.speakerLabel, s)) ? !1 : l.my.isHost ? (s ? n.confirmations.find((d) => d.personId === s) : void 0)?.status === "pending" : !0;
}
function un(l, s, n = 2) {
  const i = l.meeting.segments.map((a, c) => ({ s: a, idx: c })).sort((a, c) => a.s.start - c.s.start || a.idx - c.idx).map((a) => a.s), d = /* @__PURE__ */ new Map();
  for (let a = 0; a < i.length; a++) {
    const c = i[a];
    if (!pt(l, c.speakerLabel, s)) continue;
    const o = [];
    for (let m = a - 1; m >= 0 && o.length < n; m--) {
      const r = i[m];
      if (pt(l, r.speakerLabel, s)) break;
      o.unshift(r);
    }
    o.length && d.set(c.id, o);
  }
  return d;
}
function pn(l) {
  const s = l.meeting, n = new Map(s.segments.map((o) => [o.id, o])), i = /* @__PURE__ */ new Set(), d = [], a = (o) => {
    const m = [];
    for (const r of o) {
      const N = n.get(r);
      if (!N) continue;
      const y = ut(l, N.speakerLabel);
      m.includes(y) || m.push(y);
    }
    return m;
  };
  for (const o of s.topics || []) {
    const m = (o.segmentIds || []).filter((r) => n.has(r) && !i.has(r));
    m.forEach((r) => i.add(r)), d.push({ id: o.id, title: o.title, segmentIds: m, speakers: a(m) });
  }
  const c = s.segments.filter((o) => !i.has(o.id)).sort((o, m) => o.start - m.start).map((o) => o.id);
  return c.length && d.push({ id: "__rest", title: d.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: c, speakers: a(c) }), d;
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
}, fn = { class: "mm-pcol__head" }, $n = { class: "mm-pcol__n" }, Nn = ["aria-label"], En = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], Vn = { class: "mm-item__main" }, hn = ["title"], bn = ["title"], _n = { class: "mm-item__foot" }, Bn = ["title"], wn = { class: "mm-bar" }, Sn = {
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
}, $a = { class: "mm-steps__label" }, Na = { class: "mm-facts" }, Ea = {
  key: 0,
  class: "mm-bar wide"
}, Va = { class: "mm-ptask__act" }, ha = ["data-test", "onClick"], ba = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectColumns",
  props: {
    tree: {}
  },
  setup(l) {
    const s = l, n = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, i = ($) => $.replace(/["\\]/g, "\\$&"), d = ($, X) => X ? Math.max(0, Math.min(100, Math.round($ / X * 100))) : 0, a = ($) => Math.max(0, Math.min(100, Math.round(Number($) || 0))), c = ($, X, V) => X ? { pct: d($, X), text: `${$}/${X}`, title: t.t("任务完成 {a}/{b}", { a: $, b: X }), bad: V > 0 } : void 0, o = e.computed(() => s.tree.map(($) => ({
      key: `p:${$.id}`,
      id: $.id,
      kind: "project",
      title: $.name,
      note: $.note,
      icon: "ri-folder-3-line",
      tone: $.overdue ? "bad" : $.status === "closing" ? "warn" : "brand",
      tags: [
        { text: mt[$.status] || $.status, tone: $.status === "active" ? "brand" : "warn" },
        ...$.isOwner ? [{ text: t.t("我负责"), tone: "" }] : []
      ],
      progress: c($.done, $.total, $.overdue),
      late: $.overdue > 0
    })));
    function m($) {
      return $.overdue ? "bad" : _t[$.status] || "";
    }
    function r($) {
      return [
        { text: Tt[$.status] || $.status, tone: _t[$.status] || "" },
        ...$.isHost ? [{ text: t.t("我主持"), tone: "" }] : []
      ];
    }
    const N = e.ref(""), y = e.ref(""), v = /* @__PURE__ */ new Map(), _ = e.computed(() => s.tree.find(($) => $.id === N.value)), b = e.computed(() => {
      const $ = _.value;
      if (!$) return [];
      const X = $.meetings.map((V) => ({
        key: `m:${V.id}`,
        id: V.id,
        kind: "meeting",
        title: V.title,
        note: `${Et(V.time)} · ${V.note}`,
        icon: "ri-vidicon-line",
        tone: m(V),
        tags: r(V),
        progress: c(V.done, V.total, V.overdue),
        late: V.overdue > 0
      }));
      if ($.otherTasks.length) {
        const V = $.otherTasks.filter((q) => q.overdue).length;
        X.push({
          key: `o:${$.id}`,
          id: $.id,
          kind: "other",
          title: t.t("其他任务"),
          note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: $.otherTasks.length }),
          icon: "ri-stack-line",
          tone: V ? "bad" : "muted",
          tags: [],
          progress: c($.otherTasks.filter((q) => q.status === "done").length, $.otherTasks.length, V),
          late: V > 0
        });
      }
      return X;
    }), u = e.computed(() => y.value.startsWith("m:") ? _.value?.meetings.find(($) => `m:${$.id}` === y.value) : void 0), p = e.computed(() => !!_.value && y.value === `o:${_.value.id}`), k = e.computed(() => u.value?.tasks ?? (p.value ? _.value.otherTasks : [])), H = e.computed(() => {
      const $ = u.value;
      return $ ? $.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : $.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务") : "";
    }), L = e.computed(() => u.value?.title ?? (p.value ? t.t("其他任务") : _.value?.name ?? ""));
    function T() {
      const $ = b.value.map((V) => V.key);
      if ($.includes(y.value)) return;
      const X = v.get(N.value);
      y.value = X && $.includes(X) ? X : $[0] ?? "";
    }
    e.watch(() => s.tree, ($) => {
      $.some((X) => X.id === N.value) || (N.value = $[0]?.id ?? ""), T();
    }, { immediate: !0 });
    const M = e.ref(null), z = e.ref(null), U = e.ref(null);
    function w($) {
      $ !== N.value && (N.value = $, y.value = "", T(), e.nextTick(() => {
        z.value?.scrollTo?.({ top: 0 }), U.value?.scrollTo?.({ top: 0 });
      }));
    }
    function f($) {
      $ !== y.value && (y.value = $, v.set(N.value, $), e.nextTick(() => U.value?.scrollTo?.({ top: 0 })));
    }
    const E = e.ref(/* @__PURE__ */ new Set());
    function h($) {
      const X = new Set(E.value);
      X.has($) ? X.delete($) : X.add($), E.value = X;
    }
    function A($) {
      return $.status === "done" ? "ok" : $.overdue ? "bad" : $.objectionStage || $.status === "to_accept" ? "warn" : $.status === "in_progress" ? "brand" : "muted";
    }
    function K($) {
      return $.status === "done" ? "ri-checkbox-circle-fill" : $.overdue ? "ri-error-warning-fill" : $.objectionStage ? "ri-question-answer-line" : "ri-checkbox-blank-circle-line";
    }
    function Y($) {
      const X = [];
      return $.objectionStage ? X.push({ text: t.t("异议中"), tone: "warn" }) : X.push({ text: st[$.status] || $.status, tone: $.status === "done" ? "ok" : $.status === "to_accept" ? "warn" : $.status === "in_progress" ? "brand" : "" }), $.overdue && X.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, $.overdueDays) }), tone: "bad" }), $.mine ? X.push({ text: t.t("我的"), tone: "brand" }) : $.byMe && X.push({ text: t.t("我派发"), tone: "" }), X;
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
    function S($) {
      const X = $.status, V = G.findIndex((q) => q.statuses.includes(X));
      return G.map((q, j) => ({
        label: q.label,
        state: X === "dispatched" ? "done" : X === "ended" ? j <= V ? "done" : "skip" : j < V ? "done" : j === V ? X === "failed" ? "bad" : "cur" : "todo"
      }));
    }
    function J($) {
      const X = I.findIndex((V) => V.status === $.status);
      return I.map((V, q) => ({
        label: V.label,
        state: $.status === "done" || q < X ? "done" : q === X ? $.overdue || $.objectionStage ? "bad" : "cur" : "todo"
      }));
    }
    function ae($) {
      return [
        { label: t.t("时间"), value: Et($.time) },
        { label: t.t("主持人"), value: $.isHost ? t.t("{p0}（我）", { p0: $.hostName }) : $.hostName },
        ...$.total ? [
          { label: t.t("任务完成"), value: `${$.done}/${$.total}`, pct: d($.done, $.total), tone: $.overdue ? "bad" : void 0 },
          { label: t.t("逾期任务"), value: $.overdue ? t.t("{n} 项", { n: $.overdue }) : t.t("没有"), tone: $.overdue ? "bad" : "ok" }
        ] : []
      ];
    }
    function oe($) {
      return [
        { label: t.t("项目负责人"), value: $.isOwner ? t.t("{p0}（我）", { p0: $.ownerName }) : $.ownerName },
        { label: t.t("状态"), value: mt[$.status] || $.status },
        { label: t.t("任务完成"), value: $.total ? `${$.done}/${$.total}` : t.t("还没有派发任务"), pct: $.total ? d($.done, $.total) : void 0, tone: $.overdue ? "bad" : void 0 },
        { label: t.t("逾期任务"), value: $.overdue ? t.t("{n} 项", { n: $.overdue }) : t.t("没有"), tone: $.overdue ? "bad" : "ok" }
      ];
    }
    function ie($) {
      const X = $.due ? Zl($.due).md : "—";
      return [
        { label: t.t("接收人"), value: $.mine ? t.t("{p0}（我）", { p0: $.assigneeName }) : $.assigneeName },
        ...$.deptName ? [{ label: t.t("部门"), value: $.deptName }] : [],
        { label: t.t("任务负责人"), value: $.byMe ? t.t("{p0}（我）", { p0: $.ownerNames }) : $.ownerNames },
        { label: t.t("截止"), value: $.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: X, n: Math.max(1, $.overdueDays) }) : X, tone: $.overdue ? "bad" : void 0 },
        $.status === "done" ? { label: t.t("完成时间"), value: $.doneAt ? Et($.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${a($.percent)}%`, pct: a($.percent), tone: $.overdue ? "bad" : void 0 },
        ...$.status !== "done" && $.status !== "to_accept" ? [{ label: t.t("最近更新"), value: fl($.lastProgressAt) }] : []
      ];
    }
    function ee($, X) {
      e.nextTick(() => {
        const V = $?.querySelector(`[data-key="${i(X)}"]`);
        V?.focus(), V?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function F($, X) {
      const V = X === 0 ? o.value : b.value, q = X === 0 ? `p:${N.value}` : y.value, j = V.findIndex((W) => W.key === q), D = (W) => {
        W && (X === 0 ? w(W.id) : f(W.key), ee(X === 0 ? M.value : z.value, W.key));
      };
      let B = !0;
      if ($.key === "ArrowDown") D(V[Math.min(V.length - 1, j + 1)]);
      else if ($.key === "ArrowUp") D(V[Math.max(0, j - 1)]);
      else if ($.key === "Home") D(V[0]);
      else if ($.key === "End") D(V[V.length - 1]);
      else if ($.key === "ArrowRight")
        X === 0 && y.value ? ee(z.value, y.value) : X === 1 && e.nextTick(() => U.value?.querySelector("button")?.focus());
      else if ($.key === "ArrowLeft")
        X === 1 && ee(M.value, `p:${N.value}`);
      else if ($.key === "Enter") {
        const W = V[j];
        W?.kind === "project" ? Ce({ kind: "project", id: W.id }) : W?.kind === "meeting" && Ce({ kind: "meeting", id: W.id });
      } else B = !1;
      B && $.preventDefault();
    }
    function ce($) {
      $.key !== "ArrowLeft" || !y.value || ($.preventDefault(), ee(z.value, y.value));
    }
    return ($, X) => (e.openBlock(), e.createElementBlock(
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
                X[5] || (X[5] = e.createElementVNode(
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
                  $n,
                  e.toDisplayString(l.tree.length),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", {
                ref_key: "col1",
                ref: M,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": $.$t("项目"),
                onKeydown: X[0] || (X[0] = (V) => F(V, 0))
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(o.value, (V) => (e.openBlock(), e.createElementBlock("div", {
                    key: V.key,
                    class: e.normalizeClass(["mm-item", { on: V.id === N.value, late: V.late }]),
                    role: "option",
                    "aria-selected": V.id === N.value,
                    tabindex: V.id === N.value ? 0 : -1,
                    "data-key": V.key,
                    "data-test": `mm-pcol-p-${V.id}`,
                    title: $.$t("双击打开项目"),
                    onClick: (q) => w(V.id),
                    onDblclick: (q) => e.unref(Ce)({ kind: "project", id: V.id })
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-item__ico", V.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(V.icon)
                          },
                          null,
                          2
                          /* CLASS */
                        )
                      ],
                      2
                      /* CLASS */
                    ),
                    e.createElementVNode("span", Vn, [
                      e.createElementVNode("strong", {
                        title: V.title
                      }, e.toDisplayString(V.title), 9, hn),
                      e.createElementVNode("small", {
                        title: V.note
                      }, e.toDisplayString(V.note), 9, bn),
                      e.createElementVNode("span", _n, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(V.tags, (q) => (e.openBlock(), e.createElementBlock(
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
                        V.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: V.progress.title
                        }, [
                          e.createElementVNode("span", wn, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: V.progress.bad }),
                                style: e.normalizeStyle({ width: `${V.progress.pct}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(V.progress.text),
                            1
                            /* TEXT */
                          )
                        ], 8, Bn)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    X[6] || (X[6] = e.createElementVNode(
                      "i",
                      {
                        class: "ri-arrow-right-s-line mm-item__go",
                        "aria-hidden": "true"
                      },
                      null,
                      -1
                      /* CACHED */
                    ))
                  ], 42, En))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 40, Nn)
            ]),
            e.createCommentVNode(" ② 会议（选中项目的） "),
            e.createElementVNode("section", Sn, [
              e.createElementVNode("header", Dn, [
                X[8] || (X[8] = e.createElementVNode(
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
                  Cn,
                  e.toDisplayString(_.value?.meetings.length ?? 0),
                  1
                  /* TEXT */
                ),
                X[9] || (X[9] = e.createElementVNode(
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
                  onClick: X[1] || (X[1] = (V) => e.unref(Ce)({ kind: "project", id: _.value.id }))
                }, [
                  e.createTextVNode(
                    e.toDisplayString($.$t("打开项目")),
                    1
                    /* TEXT */
                  ),
                  X[7] || (X[7] = e.createElementVNode(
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
                X[10] || (X[10] = e.createElementVNode(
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
                  e.toDisplayString($.$t("负责人 {p0}", { p0: _.value.isOwner ? $.$t("{p0}（我）", { p0: _.value.ownerName }) : _.value.ownerName })),
                  1
                  /* TEXT */
                )
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", {
                ref_key: "col2",
                ref: z,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": $.$t("会议"),
                onKeydown: X[2] || (X[2] = (V) => F(V, 1))
              }, [
                b.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  An,
                  e.toDisplayString($.$t("这个项目还没有和你有关的会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(b.value, (V) => (e.openBlock(), e.createElementBlock("div", {
                    key: V.key,
                    class: e.normalizeClass(["mm-item", [V.kind, { on: V.key === y.value, late: V.late }]]),
                    role: "option",
                    "aria-selected": V.key === y.value,
                    tabindex: V.key === y.value ? 0 : -1,
                    "data-key": V.key,
                    "data-test": V.kind === "other" ? `mm-pcol-o-${N.value}` : `mm-pcol-m-${V.id}`,
                    title: V.kind === "meeting" ? $.$t("双击打开会议") : void 0,
                    onClick: (q) => f(V.key),
                    onDblclick: (q) => V.kind === "meeting" && e.unref(Ce)({ kind: "meeting", id: V.id })
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-item__ico", V.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(V.icon)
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
                        title: V.title
                      }, e.toDisplayString(V.title), 9, Ln),
                      e.createElementVNode("small", {
                        title: V.note
                      }, e.toDisplayString(V.note), 9, Fn),
                      e.createElementVNode("span", On, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(V.tags, (q) => (e.openBlock(), e.createElementBlock(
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
                        V.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: V.progress.title
                        }, [
                          e.createElementVNode("span", Un, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: V.progress.bad }),
                                style: e.normalizeStyle({ width: `${V.progress.pct}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(V.progress.text),
                            1
                            /* TEXT */
                          )
                        ], 8, Pn)) : e.createCommentVNode("v-if", !0)
                      ])
                    ]),
                    X[11] || (X[11] = e.createElementVNode(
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
                X[12] || (X[12] = e.createElementVNode(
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
                  title: L.value
                }, e.toDisplayString(L.value), 9, Hn)
              ]),
              e.createElementVNode(
                "div",
                {
                  ref_key: "col3",
                  ref: U,
                  class: "mm-pcol__body prog",
                  onKeydown: ce
                },
                [
                  u.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("div", Kn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(r(u.value), (V) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: V.text,
                              class: e.normalizeClass(["mm-tag", V.tone])
                            },
                            e.toDisplayString(V.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        X[14] || (X[14] = e.createElementVNode(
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
                          onClick: X[3] || (X[3] = (V) => e.unref(Ce)({ kind: "meeting", id: u.value.id }))
                        }, [
                          e.createTextVNode(
                            e.toDisplayString($.$t("打开会议")),
                            1
                            /* TEXT */
                          ),
                          X[13] || (X[13] = e.createElementVNode(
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
                          e.renderList(S(u.value), (V, q) => (e.openBlock(), e.createElementBlock("li", {
                            key: V.label,
                            class: e.normalizeClass(V.state),
                            "aria-current": V.state === "cur" ? "step" : void 0
                          }, [
                            e.createElementVNode("span", xn, [
                              V.state === "done" ? (e.openBlock(), e.createElementBlock("i", Yn)) : (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 1 },
                                [
                                  e.createTextVNode(
                                    e.toDisplayString(q + 1),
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
                              e.toDisplayString(V.label),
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
                          class: e.normalizeClass(["mm-prog__note", m(u.value)]),
                          "data-test": "mm-prog-note"
                        },
                        [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(n[m(u.value)] || "ri-information-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(u.value.note),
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
                          e.renderList(ae(u.value), (V) => (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            {
                              key: V.label
                            },
                            [
                              e.createElementVNode(
                                "dt",
                                null,
                                e.toDisplayString(V.label),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "dd",
                                {
                                  class: e.normalizeClass(V.tone)
                                },
                                [
                                  V.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Xn, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: V.tone === "bad" }),
                                        style: e.normalizeStyle({ width: `${V.pct}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ])) : e.createCommentVNode("v-if", !0),
                                  e.createTextVNode(
                                    e.toDisplayString(V.value),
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
                    X[15] || (X[15] = e.createElementVNode(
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
                          e.renderList(oe(_.value), (V) => (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            {
                              key: V.label
                            },
                            [
                              e.createElementVNode(
                                "dt",
                                null,
                                e.toDisplayString(V.label),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "dd",
                                {
                                  class: e.normalizeClass(V.tone)
                                },
                                [
                                  V.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", ta, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: V.tone === "bad" }),
                                        style: e.normalizeStyle({ width: `${V.pct}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ])) : e.createCommentVNode("v-if", !0),
                                  e.createTextVNode(
                                    e.toDisplayString(V.value),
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
                  u.value || p.value ? (e.openBlock(), e.createElementBlock("section", la, [
                    e.createElementVNode("h5", null, [
                      e.createTextVNode(
                        e.toDisplayString(u.value ? $.$t("派发的任务") : $.$t("任务")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(k.value.length),
                        1
                        /* TEXT */
                      )
                    ]),
                    k.value.length ? (e.openBlock(), e.createElementBlock("ul", aa, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(k.value, (V) => (e.openBlock(), e.createElementBlock("li", {
                          key: V.id,
                          class: e.normalizeClass(["mm-ptask", [A(V), { open: E.value.has(V.id) }]]),
                          "data-test": `mm-prog-t-${V.id}`
                        }, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-ptask__row",
                            "aria-expanded": E.value.has(V.id),
                            "data-test": `mm-prog-ttoggle-${V.id}`,
                            onClick: (q) => h(V.id)
                          }, [
                            e.createElementVNode("span", ra, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(K(V))
                                },
                                null,
                                2
                                /* CLASS */
                              )
                            ]),
                            e.createElementVNode("span", ia, [
                              e.createElementVNode("strong", {
                                title: V.title
                              }, e.toDisplayString(V.title), 9, ca),
                              e.createElementVNode("small", {
                                title: V.note
                              }, e.toDisplayString(V.note), 9, da),
                              e.createElementVNode("span", ma, [
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(Y(V), (q) => (e.openBlock(), e.createElementBlock(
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
                                V.status !== "done" ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 0,
                                  class: "mm-item__prog",
                                  title: $.$t("进度 {n}%", { n: a(V.percent) })
                                }, [
                                  e.createElementVNode("span", pa, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: V.overdue }),
                                        style: e.normalizeStyle({ width: `${a(V.percent)}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ]),
                                  e.createElementVNode(
                                    "small",
                                    null,
                                    e.toDisplayString(a(V.percent)) + "%",
                                    1
                                    /* TEXT */
                                  )
                                ], 8, ua)) : e.createCommentVNode("v-if", !0)
                              ])
                            ]),
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(["mm-ptask__caret", E.value.has(V.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"]),
                                "aria-hidden": "true"
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, sa),
                          E.value.has(V.id) ? (e.openBlock(), e.createElementBlock("div", {
                            key: 0,
                            class: "mm-ptask__det",
                            "data-test": `mm-prog-tdet-${V.id}`
                          }, [
                            e.createElementVNode("ol", {
                              class: "mm-steps sm",
                              "aria-label": $.$t("进度阶段"),
                              "data-test": `mm-prog-tsteps-${V.id}`
                            }, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(J(V), (q, j) => (e.openBlock(), e.createElementBlock("li", {
                                  key: q.label,
                                  class: e.normalizeClass(q.state),
                                  "aria-current": q.state === "cur" ? "step" : void 0
                                }, [
                                  e.createElementVNode("span", ya, [
                                    q.state === "done" ? (e.openBlock(), e.createElementBlock("i", fa)) : (e.openBlock(), e.createElementBlock(
                                      e.Fragment,
                                      { key: 1 },
                                      [
                                        e.createTextVNode(
                                          e.toDisplayString(j + 1),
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
                                    e.toDisplayString(q.label),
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
                                e.renderList(ie(V), (q) => (e.openBlock(), e.createElementBlock(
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
                                        q.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Ea, [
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
                            ]),
                            e.createElementVNode("div", Va, [
                              e.createElementVNode("button", {
                                type: "button",
                                class: "mm-btn sm soft",
                                "data-test": `mm-prog-topen-${V.id}`,
                                onClick: (q) => e.unref(Ce)({ kind: "task", id: V.id })
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString($.$t("打开任务")),
                                  1
                                  /* TEXT */
                                ),
                                X[16] || (X[16] = e.createElementVNode(
                                  "i",
                                  {
                                    class: "ri-arrow-right-up-line",
                                    "aria-hidden": "true"
                                  },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ], 8, ha)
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
          X[4] || (X[4] = e.createElementVNode(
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
      ],
      2
      /* CLASS */
    ));
  }
}), pe = (l, s) => {
  const n = l.__vccOpts || l;
  for (const [i, d] of s)
    n[i] = d;
  return n;
}, _a = /* @__PURE__ */ pe(ba, [["__scopeId", "data-v-685f0188"]]), Ba = ["data-test"], wa = { class: "mm-select" }, Sa = ["value", "data-test"], Da = { value: "" }, Ca = ["value"], Ta = { class: "mm-select" }, Ia = ["value", "disabled", "data-test"], Ma = { value: "" }, Aa = ["value"], za = ["data-test"], ja = /* @__PURE__ */ e.defineComponent({
  __name: "ScopeSelect",
  props: {
    items: {},
    modelValue: {},
    testId: {}
  },
  emits: ["update:modelValue"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = e.computed(() => Zt(n.items, n.modelValue.projectId));
    function a(o) {
      const m = !!n.modelValue.meetingId && Zt(n.items, o).meetings.some((r) => r.id === n.modelValue.meetingId);
      i("update:modelValue", { projectId: o, meetingId: m ? n.modelValue.meetingId : "" });
    }
    function c(o) {
      i("update:modelValue", { ...n.modelValue, meetingId: o });
    }
    return e.watch(d, (o) => {
      const { projectId: m, meetingId: r } = n.modelValue, N = !!m && !o.projects.some((v) => v.id === m), y = !!r && !o.meetings.some((v) => v.id === r);
      (N || y) && i("update:modelValue", { projectId: N ? "" : m, meetingId: N || y ? "" : r });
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
            e.renderList(d.value.projects, (r) => (e.openBlock(), e.createElementBlock("option", {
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
          disabled: !d.value.meetings.length,
          "data-test": `${l.testId}-meeting`,
          onChange: m[1] || (m[1] = (r) => c(r.target.value))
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
            e.renderList(d.value.meetings, (r) => (e.openBlock(), e.createElementBlock("option", {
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
}, po = ["data-test"], vo = { class: "mm-cat__head" }, ko = { class: "mm-cat__n" }, go = ["data-test", "onClick"], yo = { class: "mm-todo__main" }, fo = ["title"], $o = ["title"], No = ["data-test"], Eo = { class: "mm-todo__side" }, Vo = ["disabled", "title", "data-test", "onClick"], ho = ["data-test", "onClick"], bo = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, _o = { class: "mm-card__head" }, Bo = { class: "mm-card__n" }, wo = { class: "mm-card__sub" }, So = ["aria-label"], ct = 3, Do = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = n, d = e.ref(null), a = e.ref(""), c = e.reactive({}), o = e.ref({ projectId: "", meetingId: "" }), m = e.ref({ projectId: "", meetingId: "" }), r = e.computed(() => d.value?.todos ?? []), N = e.computed(() => d.value?.followups ?? []), y = e.computed(() => d.value?.projectTree ?? []), v = e.computed(() => el(r.value, o.value)), _ = e.computed(() => el(N.value, m.value)), b = e.computed(() => nn(v.value)), u = e.computed(() => on(_.value));
    function p(K, Y) {
      return c[K] ? Y : Y.slice(0, ct);
    }
    function k(K) {
      c[K] = !c[K];
    }
    async function H() {
      try {
        d.value = await ne("home.get"), a.value = "";
      } catch (K) {
        a.value = re.errorMessage(K);
      }
    }
    const L = e.ref(Date.now());
    let T = null;
    const M = e.reactive({}), z = e.ref(""), U = e.ref("");
    let w = null;
    const f = (K) => K.targets.map((Y) => Y.name).join(t.t("、"));
    function E(K) {
      return !!K.nextNudgeAt && K.nextNudgeAt > L.value;
    }
    function h(K) {
      return E(K) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((K.nextNudgeAt - L.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: f(K) });
    }
    async function A(K) {
      if (!(E(K) || M[K.id])) {
        M[K.id] = !0, z.value = "";
        try {
          await ne("followup.nudge", { id: K.id }), U.value = t.t("已催办 {p0}：{p1}", { p0: f(K), p1: K.title }), w && clearTimeout(w), w = setTimeout(() => {
            U.value = "";
          }, 5e3), L.value = Date.now(), await H();
        } catch (Y) {
          U.value = "", z.value = re.errorMessage(Y);
        } finally {
          M[K.id] = !1;
        }
      }
    }
    return e.watch(() => sn(d.value), (K) => {
      K && i("role", K);
    }, { immediate: !0 }), e.onMounted(() => {
      H(), T = setInterval(() => {
        L.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      T && clearInterval(T), w && clearTimeout(w);
    }), s({ refresh: H }), (K, Y) => (e.openBlock(), e.createElementBlock("div", La, [
      a.value ? (e.openBlock(), e.createElementBlock("p", Fa, [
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
      !d.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Oa, [
        Y[4] || (Y[4] = e.createElementVNode(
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
      d.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 1. 待处理：轮到我做的事，按类型拆开；可按具体项目 / 会议筛选 "),
          e.createElementVNode("section", Pa, [
            e.createElementVNode("header", Ua, [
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
                e.toDisplayString(K.$t("待处理")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Ra,
                e.toDisplayString(v.value.length),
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
              Y[6] || (Y[6] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(al, {
                modelValue: o.value,
                "onUpdate:modelValue": Y[0] || (Y[0] = (G) => o.value = G),
                items: r.value,
                "test-id": "mm-todo-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            b.value.length ? (e.openBlock(), e.createElementBlock("div", Ka, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(b.value, (G) => (e.openBlock(), e.createElementBlock("section", {
                  key: G.key,
                  class: e.normalizeClass(["mm-cat", { urgent: G.urgent }]),
                  "data-test": `mm-todo-cat-${G.key}`
                }, [
                  e.createElementVNode("header", Ga, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(G.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      xa,
                      e.toDisplayString(G.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p(`t:${G.key}`, G.items), (I) => (e.openBlock(), e.createElementBlock("article", {
                      key: I.id,
                      class: e.normalizeClass(["mm-todo", { urgent: I.urgency === "urgent" }]),
                      "data-test": `mm-todo-${I.id}`,
                      onClick: (S) => e.unref(Ce)(I.link)
                    }, [
                      e.createElementVNode("div", Ja, [
                        e.createElementVNode("span", Qa, [
                          e.createElementVNode("span", {
                            class: "mm-todo__type",
                            "data-test": `mm-todo-module-${I.id}`
                          }, e.toDisplayString(e.unref(ll)[I.group] || e.unref(ll).task), 9, Xa),
                          e.createElementVNode("strong", {
                            title: I.title
                          }, e.toDisplayString(I.title), 9, Za)
                        ]),
                        I.subtitle ? (e.openBlock(), e.createElementBlock("small", {
                          key: 0,
                          title: I.subtitle
                        }, e.toDisplayString(I.subtitle), 9, eo)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", to, [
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
                          onClick: e.withModifiers((S) => e.unref(Ce)(I.link), ["stop"])
                        }, e.toDisplayString(e.unref(Hl)[I.type]), 11, lo)
                      ])
                    ], 10, Ya))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  G.items.length > ct ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${G.key}`,
                    onClick: (I) => k(`t:${G.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`t:${G.key}`] ? K.$t("收起") : K.$t("展开其余 {n} 项", { n: G.items.length - ct })),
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
                  ], 8, no)) : e.createCommentVNode("v-if", !0)
                ], 10, Wa))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", Ha, [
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
                e.toDisplayString(r.value.length ? K.$t("这个项目 / 会议下没有待处理的事") : K.$t("暂无待办")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 2. 待跟进：我派发出去、等别人处理的事（主持人 → 发言人 / 任务负责人；任务负责人 → 部门负责人），可以催办 "),
          e.createElementVNode("section", ao, [
            e.createElementVNode("header", oo, [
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
              Y[9] || (Y[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createVNode(al, {
                modelValue: m.value,
                "onUpdate:modelValue": Y[1] || (Y[1] = (G) => m.value = G),
                items: N.value,
                "test-id": "mm-follow-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            z.value ? (e.openBlock(), e.createElementBlock("p", io, [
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
            ])) : U.value ? (e.openBlock(), e.createElementBlock("p", co, [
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
                e.toDisplayString(U.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            u.value.length ? (e.openBlock(), e.createElementBlock("div", uo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(u.value, (G) => (e.openBlock(), e.createElementBlock("section", {
                  key: G.key,
                  class: e.normalizeClass(["mm-cat", { urgent: G.urgent }]),
                  "data-test": `mm-follow-cat-${G.key}`
                }, [
                  e.createElementVNode("header", vo, [
                    e.createElementVNode(
                      "strong",
                      null,
                      e.toDisplayString(G.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      ko,
                      e.toDisplayString(G.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p(`f:${G.key}`, G.items), (I) => (e.openBlock(), e.createElementBlock("article", {
                      key: I.id,
                      class: e.normalizeClass(["mm-todo", { urgent: I.urgency === "urgent" }]),
                      "data-test": `mm-follow-${I.id}`,
                      onClick: (S) => e.unref(Ce)(I.link)
                    }, [
                      e.createElementVNode("div", yo, [
                        e.createElementVNode("strong", {
                          title: I.title
                        }, e.toDisplayString(I.title), 9, fo),
                        e.createElementVNode("small", {
                          title: I.subtitle
                        }, e.toDisplayString(I.subtitle), 9, $o),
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
                            e.toDisplayString(K.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: I.nudge.count, p0: e.unref(fl)(I.nudge.at), p1: I.nudge.byName })),
                            1
                            /* TEXT */
                          )
                        ], 8, No)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("div", Eo, [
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
                          disabled: E(I) || !!M[I.id],
                          title: h(I),
                          "data-test": `mm-follow-nudge-${I.id}`,
                          onClick: e.withModifiers((S) => A(I), ["stop"])
                        }, e.toDisplayString(E(I) ? K.$t("已催办") : K.$t("催办")), 11, Vo)
                      ])
                    ], 10, go))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  G.items.length > ct ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-follow-cat-more-${G.key}`,
                    onClick: (I) => k(`f:${G.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`f:${G.key}`] ? K.$t("收起") : K.$t("展开其余 {n} 项", { n: G.items.length - ct })),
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
                  ], 8, ho)) : e.createCommentVNode("v-if", !0)
                ], 10, po))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (e.openBlock(), e.createElementBlock("p", mo, [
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
                e.toDisplayString(N.value.length ? K.$t("这个项目 / 会议下没有要跟进的事") : K.$t("没有要跟进的事：你派发出去的都已处理，或还不到该催的时候")),
                1
                /* TEXT */
              )
            ]))
          ]),
          e.createCommentVNode(" 3. 我的项目：项目 / 会议 / 进展 三栏联动 "),
          e.createElementVNode("section", bo, [
            e.createElementVNode("header", _o, [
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
                e.toDisplayString(K.$t("我的项目")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Bo,
                e.toDisplayString(y.value.length),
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
              Y[20] || (Y[20] = e.createElementVNode(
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
                  Y[14] || (Y[14] = e.createElementVNode(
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
                  Y[15] || (Y[15] = e.createElementVNode(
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
                  Y[16] || (Y[16] = e.createElementVNode(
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
                  Y[17] || (Y[17] = e.createElementVNode(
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
                onClick: Y[2] || (Y[2] = (G) => e.unref(dt)("projects"))
              }, [
                e.createTextVNode(
                  e.toDisplayString(K.$t("全部项目")),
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
            e.createVNode(_a, { tree: y.value }, null, 8, ["tree"])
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
function El(l, s = {}) {
  const n = s.minHeight ?? 480, i = s.bottomGap ?? 20, d = e.ref(0), a = e.ref(0);
  function c() {
    const N = l.value;
    if (!N) return;
    const y = ol(N), v = N.getBoundingClientRect(), _ = y ? v.top - y.getBoundingClientRect().top + y.scrollTop : v.top + window.scrollY, b = y ? y.clientHeight : window.innerHeight, u = y && parseFloat(getComputedStyle(y).paddingBottom) || 0, p = window.devicePixelRatio || 1, k = v.top * p, H = (Math.ceil(k - 1e-3) - k) / p;
    a.value = H > 0.01 ? Math.round(H * 1e3) / 1e3 : 0, d.value = Math.max(n, Math.floor(b - _ - a.value - u - i));
  }
  let o = null;
  function m() {
    o?.disconnect(), o = null;
    const N = l.value;
    if (!N || (c(), typeof ResizeObserver > "u")) return;
    const y = ol(N);
    o = new ResizeObserver(() => c()), y && o.observe(y), N.parentElement && o.observe(N.parentElement);
  }
  e.onMounted(() => {
    m(), window.addEventListener("resize", c);
  }), e.watch(l, () => {
    e.nextTick(m);
  }), e.onBeforeUnmount(() => {
    o?.disconnect(), o = null, window.removeEventListener("resize", c);
  });
  const r = e.computed(() => d.value ? { "--mm-pane-h": `${d.value}px`, paddingTop: a.value ? `${a.value}px` : void 0 } : void 0);
  return { paneH: d, paneNudge: a, paneStyle: r, fit: c };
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
  const i = l.confirmations.find((d) => d.personId === s);
  return i ? i.status === "confirmed" ? "confirmed" : null : l.status === "pending_review" ? "new" : null;
}
async function Ht(l, s, n, i) {
  const d = s === "new" ? t.t("其他发言人都已确认，{name} 不在确认名单里。这次把发言改到他名下，要请他确认吗？", { name: l }) : n === "text" ? t.t("{name} 已经确认过自己的发言。这次改了他的发言内容，要请他重新确认吗？", { name: l }) : t.t("{name} 已经确认过自己的发言。这次把发言改到他名下，要请他重新确认吗？", { name: l }), a = await Me.useDialog().choice({
    title: t.t("要不要重新确认"),
    message: d,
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
    const n = l, i = s, d = $e.useNotificationStore(), a = e.ref(!1), c = e.ref(""), o = e.computed(() => n.detail.meeting), m = e.computed(() => n.detail.names[o.value.hostId]?.name || ""), r = e.computed(() => {
      const z = o.value.process;
      return n.live ? { stage: n.live.stage, progress: n.live.progress, text: n.live.text } : { stage: z?.stage || "extract", progress: z?.progress || 0, text: z?.log?.length ? z.log[z.log.length - 1].text : "" };
    }), N = e.computed(() => Math.max(0, Math.min(100, Math.round(r.value.progress || 0)))), y = e.computed(() => {
      const z = o.value.files || [];
      if (z.length && z.every((w) => w.kind === "transcript")) return ["parse", "organize"];
      const U = z.some((w) => w.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return U.includes(r.value.stage) ? U : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), v = e.computed(() => Math.max(0, y.value.indexOf(r.value.stage))), _ = e.computed(() => o.value.process?.startedAt || 0), b = e.computed(() => Math.max(vn(o.value.process, n.live?.at) || 0, n.waitFrom || 0)), u = e.computed(() => !!b.value && n.now - b.value > kn), p = e.computed(() => Math.floor((n.now - b.value) / 6e4)), k = e.computed(() => !!o.value.process?.queued), H = e.computed(() => !!n.detail.my.isHost && !!n.detail.can?.cancel);
    async function L() {
      if (!a.value && await He(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        a.value = !0, c.value = "";
        try {
          await ne("meeting.process.cancel", { id: o.value.id }), d.success(t.t("已取消处理")), i("changed");
        } catch (z) {
          c.value = re.errorMessage(z);
        } finally {
          a.value = !1;
        }
      }
    }
    async function T() {
      if (!a.value) {
        a.value = !0, c.value = "";
        try {
          await ne("meeting.pickFiles", { id: o.value.id }) && d.success(t.t("文件已上传，开始处理")), i("changed");
        } catch (z) {
          c.value = re.errorMessage(z);
        } finally {
          a.value = !1;
        }
      }
    }
    async function M() {
      if (!a.value) {
        a.value = !0, c.value = "";
        try {
          await ne("meeting.retry", { id: o.value.id }), i("changed");
        } catch (z) {
          c.value = re.errorMessage(z);
        } finally {
          a.value = !1;
        }
      }
    }
    return (z, U) => (e.openBlock(), e.createElementBlock("section", Io, [
      e.createCommentVNode(" 待上传 "),
      o.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", Mo, [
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
              disabled: a.value,
              "data-test": "mm-pick-files",
              onClick: T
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
                e.toDisplayString(a.value ? z.$t("正在拷入文件…") : z.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, Ao),
            e.createElementVNode("ul", zo, [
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
              jo,
              e.toDisplayString(z.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("p", Lo, [
            U[4] || (U[4] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(z.$t("等待主持人 {name} 上传会议文件", { name: m.value })),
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
          k.value ? (e.openBlock(), e.createElementBlock("div", Fo, [
            e.createElementVNode("p", Oo, [
              e.createElementVNode("b", null, [
                U[5] || (U[5] = e.createElementVNode(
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
              U[7] || (U[7] = e.createElementVNode(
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
                U[6] || (U[6] = e.createElementVNode(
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
            e.createElementVNode(
              "small",
              Uo,
              e.toDisplayString(z.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
              1
              /* TEXT */
            )
          ])) : (e.openBlock(), e.createElementBlock("div", Ro, [
            e.createElementVNode("ol", qo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(y.value, (w, f) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: w,
                    class: e.normalizeClass({ done: f < v.value, cur: f === v.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(f < v.value ? "ri-checkbox-circle-fill" : f === v.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(ot)[w]),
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
              U[9] || (U[9] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              _.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Go,
                e.toDisplayString(z.$t("已用时 {t}", { t: e.unref(Ql)(l.now - _.value) })),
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
                U[8] || (U[8] = e.createElementVNode(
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
              ], 8, xo)) : e.createCommentVNode("v-if", !0)
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", Yo, [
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
                e.toDisplayString(z.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: p.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: U[0] || (U[0] = (w) => i("wait"))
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
                  onClick: U[1] || (U[1] = (w) => i("log"))
                },
                e.toDisplayString(z.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              Jo,
              e.toDisplayString(z.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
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
            U[11] || (U[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            o.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              Xo,
              e.toDisplayString(z.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              Zo,
              e.toDisplayString(z.$t("处理失败（{stage}）：{error}", { stage: e.unref(ot)[o.value.process?.stage || "extract"], error: e.unref(he)(o.value.process?.error, z.$t("未知原因")) })),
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
              onClick: M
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
                e.toDisplayString(z.$t("重试")),
                1
                /* TEXT */
              )
            ], 8, ts)) : e.createCommentVNode("v-if", !0),
            l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: a.value,
              onClick: T
            }, [
              U[12] || (U[12] = e.createElementVNode(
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
            ], 8, ls)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn ghost",
              onClick: U[2] || (U[2] = (w) => i("log"))
            }, [
              U[13] || (U[13] = e.createElementVNode(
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
              ns,
              e.toDisplayString(z.$t("等待主持人 {name} 重试", { name: m.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", as, [
        U[14] || (U[14] = e.createElementVNode(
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
}), ss = /* @__PURE__ */ pe(os, [["__scopeId", "data-v-c3cdec41"]]), rs = ["data-test"], is = ["aria-label", "data-test", "onClick"], cs = ["data-test"], ds = { class: "mm-pss__name" }, ms = { key: 0 }, us = ["aria-label", "aria-expanded", "aria-activedescendant", "placeholder", "disabled", "data-test"], ps = ["aria-label", "data-test"], vs = {
  key: 3,
  class: "ri-arrow-down-s-line mm-pss__caret",
  "aria-hidden": "true"
}, ks = ["aria-multiselectable", "data-test"], gs = { class: "mm-pss-pop__group" }, ys = ["id", "aria-selected", "data-test", "onMouseenter", "onClick"], fs = { class: "mm-pss-pop__name" }, $s = { key: 0 }, Ns = { key: 1 }, Es = {
  key: 2,
  class: "ri-check-line mm-pss-pop__check",
  "aria-hidden": "true"
}, Vs = {
  key: 0,
  class: "mm-pss-pop__empty"
}, hs = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, d = e.ref(null), a = e.ref(null), c = e.ref(null), o = e.ref(!1), m = e.ref(""), r = e.ref(0), N = e.ref(null), y = e.ref(!1), v = e.ref({}), _ = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, b = `${_}-list`, u = e.computed(() => n.placeholder || t.t("搜索姓名、拼音或部门")), p = e.computed(() => n.people ?? N.value ?? { depts: [], people: [] }), k = (B) => p.value.depts.find((W) => W.id === B)?.name || "";
    let H = null;
    const L = e.ref(!1);
    function T() {
      H || L.value || Promise.resolve().then(() => Jw).then((B) => {
        H = B.pinyin, L.value = !0;
      }).catch(() => {
      });
    }
    const M = /* @__PURE__ */ new Map();
    function z(B) {
      if (L.value, !H || !/[㐀-鿿]/.test(B)) return "";
      const W = M.get(B);
      if (W !== void 0) return W;
      let se = "";
      try {
        const me = H(B, { toneType: "none", type: "array" }).map((ye) => String(ye).toLowerCase());
        se = `${me.join("")} ${me.map((ye) => ye[0] || "").join("")}`;
      } catch {
        se = "";
      }
      return M.set(B, se), se;
    }
    function U(B, W, se, me, ye = "") {
      const be = k(se) || ye, Ee = fe(W), Se = n.hint?.(B) || "";
      return L.value, {
        value: B,
        label: W,
        sub: [be, me].filter(Boolean).join(" · "),
        hint: Se,
        initial: Ee.text,
        color: Ee.color,
        deptId: se,
        search: `${W} ${be} ${me || ""} ${z(W)}`.toLowerCase()
      };
    }
    const w = e.computed(() => {
      const B = n.only ? new Set(n.only) : null, W = new Set(n.exclude ?? []);
      return p.value.people.filter((se) => !se.left && (!B || B.has(se.id)) && !W.has(se.id)).map((se) => U(se.id, se.name, se.deptId, se.title));
    }), f = e.computed(() => (n.extras ?? []).map((B) => {
      const W = fe(B.label);
      return { value: B.value, label: B.label, sub: B.sub || "", hint: "", initial: W.text, color: W.color, deptId: "", search: `${B.label} ${B.sub || ""} ${z(B.label)}`.toLowerCase() };
    })), E = e.computed(() => {
      const B = new Set(n.exclude ?? []);
      return (n.pinned ?? []).filter((W) => !B.has(W)).map((W) => {
        const se = p.value.people.find((ye) => ye.id === W);
        if (se) return U(se.id, se.name, se.deptId, se.title);
        const me = n.names?.[W];
        return U(W, me?.name || W, "", void 0, me?.deptName || "");
      });
    });
    function h(B, W) {
      return W ? W.split(/\s+/).filter(Boolean).every((se) => B.search.includes(se)) : !0;
    }
    const A = e.computed(() => {
      const B = m.value.trim().toLowerCase(), W = [], se = f.value.filter((ge) => h(ge, B));
      se.length && W.push({ key: "__extras", label: n.extrasLabel || t.t("本场发言人"), options: se });
      const me = E.value.filter((ge) => h(ge, B));
      me.length && W.push({ key: "__pinned", label: n.pinnedLabel || t.t("本场参会人"), options: me });
      const ye = new Set(n.pinned ?? []), be = w.value.filter((ge) => !ye.has(ge.value) && h(ge, B)), Ee = /* @__PURE__ */ new Set();
      for (const ge of p.value.depts) {
        Ee.add(ge.id);
        const Te = be.filter((Ie) => Ie.deptId === ge.id);
        Te.length && W.push({ key: ge.id, label: ge.name, options: Te });
      }
      const Se = be.filter((ge) => !Ee.has(ge.deptId));
      return Se.length && W.push({ key: "__other", label: t.t("其他"), options: Se }), W;
    }), K = e.computed(() => A.value.flatMap((B) => B.options)), Y = e.computed(() => n.multiple ? n.values.filter(Boolean) : n.modelValue ? [n.modelValue] : []), G = (B) => Y.value.includes(B), I = e.computed(() => n.multiple ? null : J(n.modelValue)), S = e.computed(() => Y.value.map(J).filter((B) => !!B));
    function J(B) {
      return B ? f.value.find((W) => W.value === B) ?? E.value.find((W) => W.value === B) ?? w.value.find((W) => W.value === B) ?? (() => {
        const W = p.value.people.find((me) => me.id === B), se = n.names?.[B];
        return W || se ? U(B, W?.name || se.name, W?.deptId || "", W?.title, se?.deptName || "") : null;
      })() : null;
    }
    const ae = (B) => `${_}-${B.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function oe() {
      const B = d.value;
      if (!B) return;
      const W = B.getBoundingClientRect(), se = window.innerHeight || 800, me = se - W.bottom - 12, ye = W.top - 12, be = me < 220 && ye > me, Ee = Math.max(160, Math.min(340, be ? ye : me));
      v.value = {
        position: "fixed",
        left: `${Math.round(W.left)}px`,
        width: `${Math.round(Math.max(W.width, 260))}px`,
        maxHeight: `${Math.round(Ee)}px`,
        ...be ? { bottom: `${Math.round(se - W.top + 4)}px` } : { top: `${Math.round(W.bottom + 4)}px` }
      };
    }
    function ie() {
      o.value && oe();
    }
    function ee() {
      if (n.disabled || o.value) return;
      T(), !n.people && !N.value && !y.value && (y.value = !0, Je().then((W) => {
        N.value = W;
      }).catch(() => {
      }).finally(() => {
        y.value = !1;
      })), m.value = "", o.value = !0;
      const B = K.value.findIndex((W) => G(W.value));
      r.value = B >= 0 ? B : 0, oe(), window.addEventListener("scroll", ie, !0), window.addEventListener("resize", ie), e.nextTick(j);
    }
    function F() {
      o.value && (o.value = !1, m.value = "", window.removeEventListener("scroll", ie, !0), window.removeEventListener("resize", ie));
    }
    function ce(B) {
      if (!n.disabled) {
        if (B.target !== a.value && B.preventDefault(), o.value && B.target !== a.value) {
          F();
          return;
        }
        a.value?.focus(), ee();
      }
    }
    function $() {
      F();
    }
    function X(B) {
      if (!B) return;
      const W = Y.value;
      W.includes(B) ? i("update:values", W.filter((se) => se !== B)) : (!n.max || W.length < n.max) && i("update:values", [...W, B]), m.value = "";
    }
    function V() {
      if (n.multiple) {
        i("update:values", []);
        return;
      }
      q("");
    }
    function q(B) {
      if (n.multiple) {
        X(B);
        return;
      }
      B !== n.modelValue && (i("update:modelValue", B), i("change", B)), F(), a.value?.blur();
    }
    function j() {
      const B = K.value[r.value];
      if (!B || !c.value) return;
      c.value.querySelector(`#${CSS.escape(ae(B))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function D(B) {
      if (n.multiple && B.key === "Backspace" && !m.value && Y.value.length) {
        X(Y.value[Y.value.length - 1]);
        return;
      }
      if (!o.value && (B.key === "ArrowDown" || B.key === "Enter")) {
        B.preventDefault(), ee();
        return;
      }
      if (!o.value) return;
      const W = K.value.length;
      if (B.key === "ArrowDown")
        B.preventDefault(), W && (r.value = (r.value + 1) % W), e.nextTick(j);
      else if (B.key === "ArrowUp")
        B.preventDefault(), W && (r.value = (r.value - 1 + W) % W), e.nextTick(j);
      else if (B.key === "Enter") {
        B.preventDefault();
        const se = K.value[r.value];
        se && q(se.value);
      } else B.key === "Escape" ? (B.preventDefault(), B.stopPropagation(), F()) : B.key === "Tab" && F();
    }
    return e.watch(() => K.value.length, (B) => {
      r.value >= B && (r.value = Math.max(0, B - 1));
    }), e.watch(() => n.disabled, (B) => {
      B && F();
    }), e.onMounted(() => {
      !n.people && Y.value.length && (y.value = !0, Je().then((B) => {
        N.value = B;
      }).catch(() => {
      }).finally(() => {
        y.value = !1;
      }));
    }), e.onBeforeUnmount(F), (B, W) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: d,
        class: e.normalizeClass(["mm-pss", { open: o.value, disabled: l.disabled, multi: l.multiple }]),
        onMousedown: ce
      },
      [
        W[7] || (W[7] = e.createElementVNode(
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
          e.renderList(S.value, (se) => (e.openBlock(), e.createElementBlock("span", {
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
              "aria-label": B.$t("移除 {name}", { name: se.label }),
              "data-test": l.dataTest ? `${l.dataTest}-chip-x-${se.value}` : void 0,
              onMousedown: W[0] || (W[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (me) => X(se.value)
            }, [...W[5] || (W[5] = [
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
        !l.multiple && !o.value && I.value ? (e.openBlock(), e.createElementBlock("span", {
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
            ds,
            e.toDisplayString(I.value.label),
            1
            /* TEXT */
          ),
          I.value.sub ? (e.openBlock(), e.createElementBlock(
            "small",
            ms,
            e.toDisplayString(I.value.sub),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ], 8, cs)) : e.createCommentVNode("v-if", !0),
        e.withDirectives(e.createElementVNode("input", {
          ref_key: "inputEl",
          ref: a,
          "onUpdate:modelValue": W[1] || (W[1] = (se) => m.value = se),
          class: e.normalizeClass(["mm-pss__input", { ghost: !l.multiple && !o.value && !!I.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": l.ariaLabel || u.value,
          "aria-expanded": o.value,
          "aria-autocomplete": "list",
          "aria-controls": b,
          "aria-activedescendant": o.value && K.value[r.value] ? ae(K.value[r.value]) : void 0,
          placeholder: l.multiple ? Y.value.length ? "" : u.value : !o.value && I.value ? "" : u.value,
          disabled: l.disabled,
          "data-test": l.dataTest,
          onFocus: ee,
          onInput: W[2] || (W[2] = (se) => r.value = 0),
          onKeydown: D,
          onBlur: $
        }, null, 42, us), [
          [e.vModelText, m.value]
        ]),
        l.clearable && Y.value.length && !l.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": B.$t("清除"),
          "data-test": l.dataTest ? `${l.dataTest}-clear` : void 0,
          onMousedown: W[3] || (W[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: V
        }, [...W[6] || (W[6] = [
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
            id: b,
            ref_key: "popEl",
            ref: c,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": l.multiple || void 0,
            style: e.normalizeStyle(v.value),
            "data-test": l.dataTest ? `${l.dataTest}-list` : void 0,
            onMousedown: W[4] || (W[4] = e.withModifiers(() => {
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
                    gs,
                    e.toDisplayString(se.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(se.options, (me) => (e.openBlock(), e.createElementBlock("div", {
                      id: ae(me),
                      key: me.value,
                      role: "option",
                      "aria-selected": G(me.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: K.value[r.value]?.value === me.value, sel: G(me.value) }]),
                      "data-test": l.dataTest ? `${l.dataTest}-opt-${me.value}` : void 0,
                      onMouseenter: (ye) => r.value = K.value.indexOf(me),
                      onClick: (ye) => q(me.value)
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
                      G(me.value) ? (e.openBlock(), e.createElementBlock("i", Es)) : e.createCommentVNode("v-if", !0)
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
              Vs,
              e.toDisplayString(y.value ? B.$t("正在加载人员…") : m.value.trim() ? B.$t("没有找到「{q}」", { q: m.value.trim() }) : B.$t("没有可选的人员")),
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
}), vt = /* @__PURE__ */ pe(hs, [["__scopeId", "data-v-93b193b5"]]), bs = { class: "mm-sa__head" }, _s = { key: 0 }, Bs = { class: "ss-muted" }, ws = ["aria-expanded"], Ss = {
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
    const n = l, i = s, d = e.ref(null), a = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], c = e.reactive({}), o = e.reactive({}), m = e.reactive({}), r = e.reactive({}), N = e.reactive({}), y = e.reactive({}), v = e.ref(""), _ = e.ref(""), b = e.ref(null), u = $e.useNotificationStore(), p = e.ref(""), k = e.ref("");
    let H = !1;
    const L = e.computed(() => n.detail.meeting), T = e.computed(() => L.value.status !== "pending_assign"), M = e.ref(!T.value || !!n.inDialog), z = e.computed(() => n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(L.value.status)), U = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        U.value = await Je();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      H = !0, J();
    }), e.watch(() => L.value.id, () => {
      J();
      for (const F of [c, o, m, y, r, N]) Object.keys(F).forEach((ce) => {
        delete F[ce];
      });
      p.value = "", k.value = "";
    });
    function w(F) {
      return L.value.segments.filter((ce) => ce.speakerLabel === F).map((ce) => ce.id).join(",");
    }
    e.watch(() => L.value.speakers.map((F) => `${F.label}:${w(F.label)}`).join("|"), () => {
      for (const F of Object.keys(c)) o[F] !== w(F) && (delete c[F], delete o[F]);
    });
    const f = e.computed(() => L.value.files.some((F) => (F.kind === "audio" || F.kind === "video") && !!F.path)), E = e.computed(() => n.detail.names[L.value.hostId]?.name || ""), h = (F) => n.detail.names[F]?.name || F;
    function A(F) {
      return !!F.personId || F.kind === "external" || F.kind === "ignored";
    }
    function K(F) {
      return r[F] || "person";
    }
    const Y = e.computed(() => {
      const F = L.value.speakers.map((ce) => {
        const $ = L.value.segments.filter((q) => q.speakerLabel === ce.label).sort((q, j) => q.start - j.start), X = $.filter((q) => q.text.trim()).slice(0, 2).map((q) => q.text.length > 60 ? `${q.text.slice(0, 60)}…` : q.text), V = $.reduce((q, j) => q + Math.max(0, j.end - j.start), 0);
        return { ...ce, count: $.length, seconds: V, samples: X };
      });
      return [...F.filter((ce) => !A(ce)), ...F.filter((ce) => A(ce))];
    }), G = e.computed(() => Y.value.filter((F) => !A(F)));
    function I(F, ce) {
      return L.value.speakers.find(($) => $.personId === F && $.label !== ce)?.label || "";
    }
    function S(F) {
      p.value = F.label, m[F.label] = F.personId || "", r[F.label] = F.kind === "external" ? "external" : F.kind === "ignored" ? "ignored" : "person", N[F.label] = F.externalName || "";
    }
    e.watch(() => L.value.speakers.map((F) => F.label).join("|"), () => {
      for (const F of L.value.speakers) N[F.label] === void 0 && !/^S\d+$/.test(F.label) && (N[F.label] = F.externalName || F.label);
    }, { immediate: !0 });
    function J(F) {
      d.value?.querySelectorAll("audio").forEach((ce) => {
        ce !== F && ce.pause();
      });
    }
    async function ae(F) {
      if (y[F]) return;
      J();
      const ce = L.value.id;
      if (c[F] && o[F] !== w(F) && (delete c[F], delete o[F]), c[F]) {
        const $ = c[F];
        c[F] = "", setTimeout(() => {
          !H && L.value.id === ce && (c[F] = $);
        }, 0);
        return;
      }
      y[F] = !0, k.value = "";
      try {
        const $ = await ne("meeting.speaker.clip", { id: ce, label: F });
        if (H || L.value.id !== ce) return;
        if (!$?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        J(), c[F] = $.dataUrl, o[F] = w(F);
      } catch ($) {
        !H && L.value.id === ce && (k.value = re.errorMessage($));
      } finally {
        delete y[F];
      }
    }
    async function oe(F) {
      if (!f.value || _.value) return;
      const ce = L.value.segments.filter(($) => $.speakerLabel === F).sort(($, X) => $.start - X.start).map(($) => $.id);
      if (ce.length) {
        _.value = F, k.value = "";
        try {
          const $ = await ne("meeting.exportClips", { id: L.value.id, segmentIds: ce, withText: !1 });
          if (!$) return;
          b.value = $, u.success(t.t("已导出：{name}", { name: $.name }));
        } catch ($) {
          k.value = re.errorMessage($);
        } finally {
          _.value = "";
        }
      }
    }
    async function ie(F, ce) {
      const $ = (N[F] || "").trim();
      if (!(ce === "external" && !$)) {
        v.value = F, k.value = "";
        try {
          await ne("meeting.speaker.mark", { id: L.value.id, label: F, kind: ce, ...ce === "external" ? { name: $ } : {} }), p.value = "", i("changed");
        } catch (X) {
          k.value = re.errorMessage(X);
        } finally {
          v.value = "";
        }
      }
    }
    async function ee(F) {
      const ce = m[F];
      if (!ce) return;
      let $;
      const X = qt(L.value, ce, ke.value?.me?.person?.id);
      if (X) {
        const V = n.detail.names[ce]?.name || U.value.people.find((j) => j.id === ce)?.name || ce, q = await Ht(V, X, "speaker", L.value.status === "pending_review");
        if (q === null) return;
        $ = q;
      }
      v.value = F, k.value = "";
      try {
        await ne("meeting.speaker.assign", { id: L.value.id, label: F, personId: ce, ...$ === void 0 ? {} : { reconfirm: $ } }), p.value = "", i("changed");
      } catch (V) {
        k.value = re.errorMessage(V);
      } finally {
        v.value = "";
      }
    }
    return (F, ce) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: d,
        class: e.normalizeClass(["mm-sa", { quiet: T.value, flat: l.inDialog }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", bs, [
          l.inDialog ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "h4",
            _s,
            e.toDisplayString(T.value ? F.$t("更正发言人") : F.$t("指认发言人")),
            1
            /* TEXT */
          )),
          e.createElementVNode(
            "span",
            Bs,
            e.toDisplayString(T.value ? F.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : G.value.length ? F.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: G.value.length }) : F.$t("发言人都已认出")),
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
          T.value && !l.inDialog ? (e.openBlock(), e.createElementBlock("button", {
            key: 1,
            type: "button",
            class: "ss-link",
            "aria-expanded": M.value,
            "data-test": "mm-speaker-toggle",
            onClick: ce[0] || (ce[0] = ($) => M.value = !M.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(M.value ? F.$t("收起") : F.$t("展开")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(M.value ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
              },
              null,
              2
              /* CLASS */
            )
          ], 8, ws)) : e.createCommentVNode("v-if", !0)
        ]),
        !l.detail.my.isHost && !T.value ? (e.openBlock(), e.createElementBlock("p", Ss, [
          ce[4] || (ce[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(F.$t("等待主持人 {name} 指认发言人", { name: E.value })),
            1
            /* TEXT */
          )
        ])) : e.createCommentVNode("v-if", !0),
        M.value ? (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(Y.value, ($) => (e.openBlock(), e.createElementBlock("article", {
                key: $.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !A($), ignored: $.kind === "ignored" }]),
                "data-test": `mm-speaker-${$.label}`
              }, [
                e.createElementVNode("div", Cs, [
                  e.createElementVNode(
                    "span",
                    Ts,
                    e.toDisplayString($.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(F.$t("{n} 段 · 约 {t}", { n: $.count, t: e.unref(je)($.seconds) })),
                    1
                    /* TEXT */
                  ),
                  $.uncertain ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sa__unsure-chip",
                    "data-test": `mm-speaker-uncertain-${$.label}`
                  }, e.toDisplayString(F.$t("零散短句")), 9, Is)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Ms, [
                  $.uncertain && !A($) ? (e.openBlock(), e.createElementBlock("p", {
                    key: 0,
                    class: "ss-note warn mm-sa__unsure",
                    "data-test": `mm-speaker-uncertain-hint-${$.label}`
                  }, [
                    ce[5] || (ce[5] = e.createElementVNode(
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
                    e.renderList($.samples, (X, V) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: V },
                      e.toDisplayString(X),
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
                    onPlay: ce[1] || (ce[1] = (X) => J(X.target))
                  }, null, 40, zs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", js, [
                  e.createCommentVNode(" 文字记录导入的会议没有录音，不给「试听」（B-105） "),
                  f.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!y[$.label],
                    "data-test": `mm-speaker-clip-${$.label}`,
                    onClick: (X) => ae($.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(y[$.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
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
                    disabled: !f.value || !!_.value || !$.count,
                    title: f.value ? F.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: $.count }) : F.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${$.label}`,
                    onClick: (X) => oe($.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(_.value === $.label ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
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
                  A($) && p.value !== $.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      $.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${$.label}`
                      }, e.toDisplayString(F.$t("外部人员 · {name}", { name: $.externalName || $.label })), 9, Os)) : $.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${$.label}`
                      }, e.toDisplayString(F.$t("无效 / 杂音")), 9, Ps)) : (e.openBlock(), e.createElementBlock("span", Us, [
                        e.createTextVNode(
                          e.toDisplayString(h($.personId)),
                          1
                          /* TEXT */
                        ),
                        $.matchedBy === "voiceprint" && $.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(F.$t("声纹 {p}", { p: $.score.toFixed(2) })),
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
                              " · " + e.toDisplayString(F.$t("昵称匹配")),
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
                        Rs,
                        e.toDisplayString(F.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      l.detail.my.isHost && z.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${$.label}`,
                        onClick: (X) => S($)
                      }, e.toDisplayString(F.$t("更正")), 9, qs)) : e.createCommentVNode("v-if", !0)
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
                        "aria-label": F.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(a, (X) => e.createElementVNode("button", {
                            key: X.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": K($.label) === X.key,
                            class: e.normalizeClass({ on: K($.label) === X.key }),
                            "data-test": `mm-speaker-mode-${X.key}-${$.label}`,
                            onClick: (V) => r[$.label] = X.key
                          }, e.toDisplayString(X.title), 11, Ks)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, Hs),
                      K($.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(vt, {
                            "model-value": m[$.label] || "",
                            "onUpdate:modelValue": (X) => m[$.label] = X,
                            class: "mm-sa__select",
                            people: U.value,
                            pinned: L.value.attendeeIds,
                            "pinned-label": F.$t("本场参会人"),
                            names: l.detail.names,
                            hint: (X) => I(X, $.label) ? F.$t("（已指认给 {l}）", { l: I(X, $.label) }) : "",
                            "aria-label": F.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${$.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !m[$.label] || v.value === $.label,
                            "data-test": `mm-speaker-save-${$.label}`,
                            onClick: (X) => ee($.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(v.value === $.label ? "ri-loader-4-line spin" : "ri-check-line")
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
                      )) : K($.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (X) => N[$.label] = X,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: F.$t("称呼，例如「客户 王总」"),
                            "aria-label": F.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${$.label}`,
                            onKeydown: e.withKeys((X) => ie($.label, "external"), ["enter"])
                          }, null, 40, Gs), [
                            [e.vModelText, N[$.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(N[$.label] || "").trim() || v.value === $.label,
                            "data-test": `mm-speaker-ext-save-${$.label}`,
                            onClick: (X) => ie($.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(v.value === $.label ? "ri-loader-4-line spin" : "ri-check-line")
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
                            disabled: v.value === $.label,
                            "data-test": `mm-speaker-ign-save-${$.label}`,
                            onClick: (X) => ie($.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(v.value === $.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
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
                      p.value === $.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: ce[2] || (ce[2] = (X) => p.value = "")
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
            b.value ? (e.openBlock(), e.createElementBlock("p", Xs, [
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
                e.toDisplayString(F.$t("已导出 {name}（{n} 段，时长 {t}）", { name: b.value.name, n: b.value.segments, t: e.unref(je)(b.value.durationSec) })),
                1
                /* TEXT */
              ),
              b.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Zs,
                e.toDisplayString(b.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            k.value ? (e.openBlock(), e.createElementBlock("p", er, [
              ce[7] || (ce[7] = e.createElementVNode(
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
              "small",
              tr,
              e.toDisplayString(T.value ? F.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : F.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
    const n = l, i = s, d = e.computed(() => n.detail.meeting.status !== "pending_assign"), a = e.computed(() => d.value ? t.t("更正发言人") : t.t("指认发言人"));
    function c(o) {
      o.key === "Escape" && !o.defaultPrevented && i("close");
    }
    return e.onMounted(() => document.addEventListener("keydown", c)), e.onBeforeUnmount(() => document.removeEventListener("keydown", c)), (o, m) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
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
                class: e.normalizeClass(["mm-sad__icon", { warn: !d.value }]),
                "aria-hidden": "true"
              },
              [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(d.value ? "ri-user-settings-line" : "ri-user-search-line")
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
              key: d.value ? "correct" : "assign",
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
}, Er = {
  key: 3,
  class: "ss-muted"
}, Vr = {
  key: 4,
  class: "ss-muted"
}, hr = {
  key: 2,
  class: "mm-mde",
  "data-test": "mm-minutes-editor"
}, br = ["onUpdate:modelValue", "aria-label", "data-test"], _r = { class: "ss-actions" }, Br = ["disabled"], wr = ["disabled"], Sr = {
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
    const n = l, i = s, d = e.computed(() => n.detail.meeting), a = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(d.value.status)), c = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(d.value.status)), o = e.computed(() => n.detail.my.isHost && !a.value && n.detail.projectStatus === "active"), m = e.ref(!1), r = e.ref(""), N = e.ref(""), y = e.ref(""), v = e.reactive({ summary: ["", "", ""] });
    function _() {
      v.summary = [0, 1, 2].map((p) => d.value.summaryLines[p] || ""), N.value = "", y.value = "", m.value = !0;
    }
    async function b() {
      r.value = "save", N.value = "";
      try {
        await ne("meeting.minutes.save", {
          id: d.value.id,
          summaryLines: v.summary.map((p) => p.trim()).filter(Boolean)
        }), m.value = !1, i("changed");
      } catch (p) {
        N.value = re.errorMessage(p);
      } finally {
        r.value = "";
      }
    }
    async function u() {
      r.value = "ai", N.value = "", y.value = "";
      try {
        const p = await ne("meeting.minutes.reorganize", { id: d.value.id });
        y.value = p?.note || t.t("已重新整理"), i("changed");
      } catch (p) {
        N.value = re.errorMessage(p);
      } finally {
        r.value = "";
      }
    }
    return (p, k) => (e.openBlock(), e.createElementBlock(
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
          k[2] || (k[2] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          (c.value || o.value) && !m.value ? (e.openBlock(), e.createElementBlock(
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
                k[1] || (k[1] = e.createElementVNode(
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
              c.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-link",
                disabled: !!r.value || !d.value.segments.length,
                "data-test": "mm-minutes-reorganize",
                onClick: u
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
        c.value && d.value.minutesStale && !m.value ? (e.openBlock(), e.createElementBlock("p", kr, [
          k[3] || (k[3] = e.createElementVNode(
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
            disabled: !!r.value || !d.value.segments.length,
            "data-test": "mm-minutes-stale-reorganize",
            onClick: u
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
        m.value ? (e.openBlock(), e.createElementBlock("div", hr, [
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
            e.renderList(v.summary, (H, L) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
              key: L,
              "onUpdate:modelValue": (T) => v.summary[L] = T,
              type: "text",
              maxlength: "200",
              "aria-label": p.$t("摘要第 {n} 行", { n: L + 1 }),
              "data-test": `mm-summary-input-${L}`
            }, null, 8, br)), [
              [e.vModelText, v.summary[L]]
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
              onClick: b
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
              onClick: k[0] || (k[0] = (H) => m.value = !1)
            }, e.toDisplayString(p.$t("取消")), 9, wr)
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" 只显示纪要摘要（2026-12-05 用户定：不再列「AI 识别的决议事项」；决议数据还在，生成任务时照常用） "),
            d.value.summaryLines.length && (!a.value || c.value) ? (e.openBlock(), e.createElementBlock("div", yr, [
              e.createElementVNode("ul", fr, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(d.value.summaryLines, (H, L) => (e.openBlock(), e.createElementBlock(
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
            c.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Nr,
              e.toDisplayString(p.$t("AI 初稿，定稿前请核对：摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
              1
              /* TEXT */
            )) : a.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Er,
              e.toDisplayString(p.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
              1
              /* TEXT */
            )) : o.value ? (e.openBlock(), e.createElementBlock(
              "small",
              Vr,
              e.toDisplayString(p.$t("纪要已定稿：发现错字可以编辑修正。")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        y.value ? (e.openBlock(), e.createElementBlock("p", Sr, [
          k[4] || (k[4] = e.createElementVNode(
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
        N.value ? (e.openBlock(), e.createElementBlock("p", Dr, [
          k[5] || (k[5] = e.createElementVNode(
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
    const n = l, i = s, d = e.computed(() => n.detail.meeting), a = e.computed(() => d.value.segments.find((p) => p.id === n.segmentId)?.speakerLabel || ""), c = e.ref(`label:${a.value}`), o = e.ref(""), m = e.ref(!1), r = e.ref(""), N = e.ref({ depts: [], people: [] }), y = e.computed(() => {
      const p = d.value.speakers.map((k) => ({
        value: `label:${k.label}`,
        label: k.kind === "external" ? t.t("{name}（外部人员）", { name: k.externalName || k.label }) : k.kind === "ignored" ? t.t("无效 / 杂音") : k.personId ? t.t("{p0}（{p1}）", { p0: ut(n.detail, k.label), p1: k.label }) : k.label,
        sub: k.personId && n.detail.names[k.personId]?.deptName || ""
      }));
      return p.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), d.value.speakers.some((k) => k.kind === "ignored") || p.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), p;
    }), v = e.computed(() => d.value.speakers.filter((p) => !p.kind).map((p) => p.personId).filter(Boolean)), _ = e.computed({
      get: () => c.value.startsWith("person:") ? c.value.slice(7) : c.value,
      set: (p) => {
        c.value = p ? /^(label|external|ignored):/.test(p) ? p : `person:${p}` : "";
      }
    }), b = e.computed(() => !c.value || c.value === `label:${a.value}` ? !1 : c.value === "external:" ? !!o.value.trim() : !0);
    async function u() {
      if (!b.value || m.value) return;
      const p = c.value.indexOf(":"), [k, H] = [c.value.slice(0, p), c.value.slice(p + 1)], L = k === "label" ? { label: H } : k === "external" ? { external: o.value.trim() } : k === "ignored" ? { ignored: !0 } : { personId: H }, T = k === "person" ? H : k === "label" ? d.value.speakers.find((U) => U.label === H && !U.kind)?.personId : void 0;
      let M;
      const z = qt(d.value, T, ke.value?.me?.person?.id);
      if (z && T) {
        const U = n.detail.names[T]?.name || N.value.people.find((f) => f.id === T)?.name || T, w = await Ht(U, z, "speaker", d.value.status === "pending_review");
        if (w === null) return;
        M = w;
      }
      m.value = !0, r.value = "";
      try {
        await ne("meeting.segment.speaker", { id: d.value.id, segmentId: n.segmentId, ...L, ...M === void 0 ? {} : { reconfirm: M } }), i("done", !0);
      } catch (U) {
        r.value = re.errorMessage(U);
      } finally {
        m.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        N.value = await Je();
      } catch (p) {
        r.value = re.errorMessage(p);
      }
    }), (p, k) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${l.segmentId}`
    }, [
      e.createVNode(vt, {
        modelValue: _.value,
        "onUpdate:modelValue": k[0] || (k[0] = (H) => _.value = H),
        class: "mm-ssp__select",
        people: N.value,
        extras: y.value,
        "extras-label": p.$t("本场发言人 / 非员工"),
        exclude: v.value,
        "aria-label": p.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${l.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      c.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": k[1] || (k[1] = (H) => o.value = H),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: p.$t("称呼，例如「客户 王总」"),
        "aria-label": p.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${l.segmentId}`,
        onKeydown: e.withKeys(u, ["enter"])
      }, null, 40, Mr)), [
        [e.vModelText, o.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: m.value || !b.value,
        "data-test": `mm-seg-speaker-save-${l.segmentId}`,
        onClick: u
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
          onClick: k[2] || (k[2] = (H) => i("done", !1))
        },
        e.toDisplayString(p.$t("取消")),
        1
        /* TEXT */
      ),
      r.value ? (e.openBlock(), e.createElementBlock("p", zr, [
        k[3] || (k[3] = e.createElementVNode(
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
function Vl(l) {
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
    const d = s(n), a = s(i);
    return !d || !a ? +!d - +!a || (i.createdAt || 0) - (n.createdAt || 0) : a.localeCompare(d) || (i.createdAt || 0) - (n.createdAt || 0) || String(n.title).localeCompare(String(i.title));
  });
}
const rl = (l) => String(l || "").toLowerCase().replace(/\s+/g, "");
function hl(l, s) {
  const n = rl(l), i = rl(s);
  if (!i || n.includes(i)) return !0;
  const d = String(s).toLowerCase().split(/\s+/).filter(Boolean);
  if (d.length > 1 && d.every((c) => n.includes(c))) return !0;
  let a = 0;
  for (const c of n) if (c === i[a] && ++a === i.length) return !0;
  return !1;
}
function bl(l) {
  return l.ownerIds?.length ? l.ownerIds : l.ownerId ? [l.ownerId] : [];
}
function Or(l, s = Date.now()) {
  const n = new Date(s), i = (d) => wl(new Date(n.getFullYear(), n.getMonth(), n.getDate() + d).getTime());
  return l >= 0 ? { dueFrom: i(-(l - 1)), dueTo: i(0) } : { dueFrom: i(0), dueTo: i(-l - 1) };
}
function _l(l) {
  return Xe(l) ? `objection_${l.objection.stage}` : l.status;
}
const il = ["to_accept", "objection_review", "objection_dept_reply", "objection_arbitration", "not_started", "in_progress", "done", "cancelled"];
function wt(l, s, n = []) {
  const i = (d) => !n.includes(d);
  return l.filter((d) => {
    if (i("project") && s.projectId && d.projectId !== s.projectId || i("meeting") && s.meetingId && d.meetingId !== s.meetingId || i("name") && s.name.trim() && !hl(d.title, s.name) || i("assignee") && s.assigneeId && d.assigneeId !== s.assigneeId || i("owner") && s.ownerId && !bl(d).includes(s.ownerId) || i("status") && s.status && _l(d) !== s.status) return !1;
    if (i("due") && (s.dueFrom || s.dueTo)) {
      if (!d.due) return !1;
      const a = String(d.due).slice(0, 10);
      if (s.dueFrom && a < s.dueFrom || s.dueTo && a > s.dueTo) return !1;
    }
    return !0;
  });
}
function gt(l, s) {
  const n = /* @__PURE__ */ new Map();
  for (const i of l)
    for (const d of s(i)) {
      if (!d.id) continue;
      const a = n.get(d.id) ?? { id: d.id, label: d.label || d.id, count: 0 };
      a.count += 1, n.set(d.id, a);
    }
  return [...n.values()];
}
function Pr(l, s) {
  const n = wt(l, { ...s, meetingId: "" }, ["name", "assignee", "owner", "due", "status"]), i = wt(l, s, ["name", "assignee", "owner", "due", "status"]), d = (a) => {
    const c = il.indexOf(a);
    return c < 0 ? il.length : c;
  };
  return {
    statuses: gt(i, (a) => [{ id: _l(a), label: Bt(a) }]).sort((a, c) => d(a.id) - d(c.id)),
    meetings: gt(n, (a) => [{ id: a.meetingId, label: a.meetingTitle }]),
    assignees: gt(i, (a) => [{ id: a.assigneeId, label: a.deptName ? `${a.assigneeName} · ${a.deptName}` : a.assigneeName }]),
    owners: gt(i, (a) => {
      if (a.owners?.length) return a.owners.map((o) => ({ id: o.id, label: o.name }));
      const c = bl(a);
      return c.map((o) => ({ id: o, label: c.length === 1 ? a.ownerName : o }));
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
  const n = {}, i = l.title.trim(), d = l.standard.trim(), a = l.due.trim();
  return i && i !== s.title && (n.title = i), d && d !== s.standard && (n.standard = d), a && a !== s.due && (n.due = a), Object.keys(n).length ? n : void 0;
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
    const a = s.find((c) => c.id === l.id)?.objection?.stage === "arbitration" && n.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: a, link: { kind: "task", id: l.id } };
  }
  if (l.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: l.id } };
  const i = s.find((d) => d.id === l.id)?.overdue;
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
  const i = Math.max(1, Math.ceil(l.length / n)), d = Math.min(Math.max(1, s), i);
  return { rows: l.slice((d - 1) * n, d * n), page: d, pages: i };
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
  return i ? [l.name, l.title, s].some((d) => String(d || "").toLowerCase().includes(i)) : !0;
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
    const a = i.filter((c) => s.has(c.person.id));
    return { mode: "picked", rows: a, collected: a.filter((c) => c.status === "collected").length };
  }
  const d = i.filter((a) => a.status === "missing");
  return !d.length && n.fallbackAll ? { mode: "all", rows: i, collected: i.length } : { mode: "missing", rows: d, collected: 0 };
}
function ti(l, s) {
  const n = [];
  for (const i of l) {
    const d = s(i.speakerLabel), a = n.find((c) => c.name === d);
    a ? a.count += 1 : n.push({ name: d, count: 1 });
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
  const n = $e.useNotificationStore(), i = t.t("这场会议是文字记录导入的，没有录音可以导出"), d = e.ref(!1), a = e.ref(/* @__PURE__ */ new Set()), c = e.ref(""), o = e.ref(!1), m = e.ref(""), r = e.ref(""), N = e.ref(null), y = e.computed(() => [...l().meeting.segments].sort((U, w) => U.start - w.start)), v = (U) => ut(l(), U), _ = e.computed(() => ti(y.value, v)), b = e.computed(() => y.value.filter((U) => a.value.has(U.id))), u = e.computed(() => ni(b.value));
  e.watch(() => l().meeting.segments.map((U) => U.id).join(","), () => {
    const U = new Set(l().meeting.segments.map((f) => f.id)), w = new Set([...a.value].filter((f) => U.has(f)));
    w.size !== a.value.size && (a.value = w);
  }), e.watch(() => l().meeting.id, () => {
    a.value = /* @__PURE__ */ new Set(), c.value = "", d.value = !1, N.value = null, r.value = "";
  });
  function p() {
    d.value = !d.value, d.value || (c.value = "");
  }
  function k(U) {
    const w = new Set(a.value);
    w.has(U) ? w.delete(U) : w.add(U), a.value = w;
  }
  function H(U) {
    const w = new Set(a.value);
    for (const f of U) w.add(f);
    a.value = w;
  }
  function L() {
    a.value = /* @__PURE__ */ new Set();
  }
  async function T(U, w) {
    if (!(!s() || m.value || !U.length)) {
      m.value = w, r.value = "";
      try {
        const f = await ne("meeting.exportClips", { id: l().meeting.id, segmentIds: U, withText: o.value });
        if (!f) return;
        N.value = f, n.success(t.t("已导出：{name}", { name: f.name }));
      } catch (f) {
        r.value = re.errorMessage(f), n.error(r.value);
      } finally {
        m.value = "";
      }
    }
  }
  return {
    noAudioText: i,
    picking: d,
    picked: a,
    speakerFilter: c,
    withText: o,
    busy: m,
    error: r,
    result: N,
    transcript: y,
    nameOf: v,
    speakers: _,
    selectedList: b,
    selectedSec: u,
    togglePicking: p,
    togglePick: k,
    selectAll: H,
    clearSelection: L,
    exportOne: (U) => T([U], U),
    exportSelected: () => T(b.value.map((U) => U.id), "many")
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
}, fi = ["aria-label"], $i = { value: "" }, Ni = ["value"], Ei = ["disabled"], Vi = {
  class: "mm-min__count",
  "data-test": "mm-clip-count"
}, hi = ["disabled"], bi = {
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
}, $c = ["title"], Nc = ["title"], Ec = ["title", "data-test"], Vc = ["disabled", "title", "data-test", "onClick"], hc = ["data-test"], bc = { class: "ss-actions" }, _c = ["disabled", "data-test", "onClick"], Bc = {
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
    const n = l, i = s, d = $e.useNotificationStore(), a = Me.useDialog(), c = e.ref("all"), o = e.ref(/* @__PURE__ */ new Set()), m = e.ref(/* @__PURE__ */ new Set()), r = e.ref(""), N = e.ref(""), y = e.ref(""), v = e.ref(""), _ = e.ref(""), b = e.ref(!1), u = e.ref(!1), p = e.ref(""), k = e.computed(() => n.detail.meeting), H = e.computed(() => ke.value?.me?.person?.id), L = e.computed(() => new Map(k.value.segments.map((P) => [P.id, P]))), T = e.computed(() => pn(n.detail)), M = e.computed(() => [...k.value.segments].sort((P, te) => P.start - te.start)), z = e.computed(() => k.value.confirmations.find((P) => P.personId === H.value)), U = e.computed(() => k.value.segments.filter((P) => pt(n.detail, P.speakerLabel, H.value)).length), w = e.computed(() => un(n.detail, H.value, 2)), f = e.computed(() => {
      const P = T.value.map((te, Q) => ({ ...te, origIndex: Q }));
      return c.value !== "mine" ? P : P.map((te) => {
        const Q = te.segmentIds.filter((le) => D(le));
        return { ...te, segmentIds: Q, speakers: Q.length ? [F(Q[0])] : [] };
      }).filter((te) => te.segmentIds.length > 0);
    }), E = e.computed(() => c.value === "mine" ? M.value.filter((P) => D(P.id)) : M.value), h = e.computed(() => oe.picking && oe.speakerFilter && c.value === "all" ? li(E.value, (P) => ut(n.detail, P), oe.speakerFilter) : E.value), A = e.computed(() => k.value.segments.filter((P) => P.originalText !== void 0 && P.originalText !== P.text).length), K = e.ref(!1), Y = e.computed(() => k.value.status === "pending_review" && n.detail.my.isHost && n.detail.projectStatus === "active"), G = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(k.value.status)), I = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], S = e.computed(() => I.includes(k.value.status)), J = e.computed(() => S.value && n.detail.my.isHost && n.detail.projectStatus === "active"), ae = e.computed(() => k.value.files.some((P) => (P.kind === "audio" || P.kind === "video") && !!P.path)), oe = e.reactive(oi(() => n.detail, () => ae.value)), ie = e.computed(() => {
      if (c.value === "mine")
        return k.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: U.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: U.value });
      const P = (k.value.topics || []).length, te = n.view === "speeches" ? t.t("按时间顺序 · 共 {n} 段", { n: k.value.segments.length }) : P ? t.t("AI 整理 · {n} 个议题", { n: P }) : t.t("AI 整理");
      return Y.value ? `${te} · ${t.t("悬停段落可修改、退回或改发言人")}` : k.value.status === "pending_confirm" && n.detail.my.isHost ? `${te} · ${t.t("悬停段落可补全文字或改发言人")}` : k.value.status === "pending_confirm" && z.value ? `${te} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : G.value ? `${te} · ${t.t("发言人认错了：悬停段落可改发言人")}` : J.value ? `${te} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : S.value ? `${te} · ${t.t("纪要已定稿")}` : te;
    });
    function ee(P) {
      return L.value.get(P)?.speakerLabel || "";
    }
    function F(P) {
      return ut(n.detail, ee(P));
    }
    function ce(P) {
      return dn(n.detail, ee(P));
    }
    const $ = e.computed(() => n.detail.projectStatus === "active");
    function X(P) {
      return $.value && k.value.status === "pending_confirm" && !!z.value && D(P);
    }
    function V(P) {
      const te = L.value.get(P)?.disputed;
      return !!te && te.by === H.value;
    }
    function q(P) {
      return G.value && !!L.value.get(P)?.disputed;
    }
    function j(P) {
      return me(P) || ye(P) || G.value || X(P) || q(P);
    }
    function D(P) {
      return pt(n.detail, ee(P), H.value);
    }
    function B(P) {
      return w.value.get(P) || [];
    }
    function W(P) {
      return m.value.has(P);
    }
    function se(P) {
      const te = new Set(m.value);
      te.has(P) ? te.delete(P) : te.add(P), m.value = te;
    }
    function me(P) {
      return Y.value || J.value ? !0 : n.detail.projectStatus !== "active" ? !1 : k.value.status === "pending_assign" ? n.detail.my.isHost : k.value.status !== "pending_confirm" ? !1 : n.detail.my.isHost || D(P);
    }
    function ye(P) {
      if (!Y.value) return !1;
      const te = Ye(k.value, ee(P));
      return !!te && k.value.confirmations.some((Q) => Q.personId === te);
    }
    function be(P) {
      return {
        class: ["mm-seg", {
          own: D(P),
          hoverable: j(P),
          hl: n.anchor === P,
          picking: n.view === "speeches" && oe.picking,
          picked: n.view === "speeches" && oe.picked.has(P),
          editing: r.value === P || y.value === P || _.value === P,
          ignored: cn(k.value, ee(P)),
          disputed: !!L.value.get(P)?.disputed
        }],
        "data-seg": P,
        "data-test": `mm-seg-${P}`
      };
    }
    function Ee(P) {
      return o.value.has(P);
    }
    function Se(P) {
      const te = new Set(o.value);
      te.has(P) ? te.delete(P) : te.add(P), o.value = te;
    }
    const ge = e.ref(""), Te = e.ref(""), Ie = /* @__PURE__ */ new Map();
    let Be = null, we = 0, R = !1;
    function g() {
      we++, Be?.pause(), ge.value = "", Te.value = "";
    }
    function C(P) {
      return Te.value === P ? "ri-loader-4-line spin" : ge.value === P ? "ri-pause-fill" : "ri-play-fill";
    }
    async function x(P) {
      if (ge.value === P && Be) {
        g();
        return;
      }
      g();
      const te = we;
      Te.value = P, p.value = "";
      try {
        const Q = L.value.get(P), le = `${k.value.id}:${P}:${Q ? `${Q.start}:${Q.end}` : ""}`;
        let Ne = Ie.get(le);
        if (!Ne) {
          const Ze = await ne("meeting.segment.audio", { id: k.value.id, segmentId: P });
          if (R || te !== we) return;
          if (Ne = Ze?.dataUrl || "", !Ne) throw new Error(t.t("这段没有可播放的原声"));
          Ie.size >= 30 && Ie.delete(Ie.keys().next().value), Ie.set(le, Ne);
        }
        if (R || te !== we) return;
        if (Be || (Be = new Audio(), Be.onended = () => {
          ge.value = "";
        }), Be.src = Ne, await Be.play(), R || te !== we) {
          Be.pause();
          return;
        }
        ge.value = P;
      } catch (Q) {
        !R && te === we && (p.value = re.errorMessage(Q));
      } finally {
        !R && te === we && (Te.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      R = !0, g(), Be = null;
    }), e.watch(
      [() => k.value.id, () => k.value.status, () => H.value || "", () => n.detail.my.isHost, () => z.value?.status || "", () => U.value > 0],
      ([P, te, Q], le) => {
        c.value = n.view === "speeches" && mn(n.detail, H.value) ? "mine" : "all", !le || le[0] !== P || le[2] !== Q ? (m.value = /* @__PURE__ */ new Set(), r.value = "", y.value = "", _.value = "", le && le[0] !== P && g()) : le[1] !== te && (r.value = "", y.value = "", _.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => f.value.map((P) => P.id).join("|"), c], () => {
      if (c.value === "mine") {
        o.value = new Set(f.value.map((Q) => Q.id));
        return;
      }
      const P = f.value[0]?.id, te = new Set([...o.value].filter((Q) => f.value.some((le) => le.id === Q)));
      !te.size && P && te.add(P), o.value = te;
    }, { immediate: !0 }), e.watch([() => n.anchor, () => n.anchorSeq], async () => {
      const P = n.anchor;
      if (!P || !L.value.has(P)) return;
      c.value === "mine" && !D(P) && (c.value = "all");
      const te = f.value.find((Ne) => Ne.segmentIds.includes(P));
      te && !o.value.has(te.id) && (o.value = /* @__PURE__ */ new Set([...o.value, te.id])), await e.nextTick();
      const Q = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(P) : P.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${Q}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function ue() {
      if (!u.value) {
        u.value = !0, p.value = "";
        try {
          const P = await ne("meeting.exportAudio", { id: k.value.id });
          P && d.success(t.t("已导出：{name}", { name: P.name }));
        } catch (P) {
          p.value = re.errorMessage(P), d.error(re.errorMessage(P));
        } finally {
          u.value = !1;
        }
      }
    }
    function De(P) {
      r.value = "", y.value = "", _.value = P;
    }
    function O(P) {
      _.value = "", P && i("changed");
    }
    function Z(P) {
      _.value = "", y.value = "", r.value = P, N.value = L.value.get(P)?.text || "";
    }
    function de(P) {
      r.value = "", _.value = "", y.value = P, v.value = "";
    }
    async function ve(P) {
      const te = N.value.trim();
      if (!te || b.value) return;
      let Q;
      const le = Ye(k.value, ee(P)), Ne = te !== (L.value.get(P)?.text || "") && n.detail.my.isHost ? qt(k.value, le, H.value) : null;
      if (Ne && le) {
        const Ze = await Ht(n.detail.names[le]?.name || le, Ne, "text", k.value.status === "pending_review");
        if (Ze === null) return;
        Q = Ze;
      }
      b.value = !0, p.value = "";
      try {
        await ne("meeting.segment.edit", { id: k.value.id, segmentId: P, text: te, ...Q === void 0 ? {} : { reconfirm: Q } }), r.value = "", i("changed");
      } catch (Ze) {
        p.value = re.errorMessage(Ze);
      } finally {
        b.value = !1;
      }
    }
    async function Ve(P) {
      if (b.value) return;
      const te = V(P);
      let Q = "";
      if (!te) {
        const le = await a.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (le === null) return;
        Q = le.trim();
      }
      b.value = !0, p.value = "";
      try {
        await ne("meeting.segment.dispute", { id: k.value.id, segmentId: P, ...te ? { withdraw: !0 } : { note: Q } }), d.success(te ? t.t("已撤回") : t.t("已退回主持人处理")), i("changed");
      } catch (le) {
        p.value = re.errorMessage(le);
      } finally {
        b.value = !1;
      }
    }
    async function qe(P) {
      if (b.value) return;
      const te = Ye(k.value, ee(P)), Q = te && n.detail.names[te]?.name || "";
      if (await He(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: Q }))) {
        b.value = !0, p.value = "";
        try {
          await ne("meeting.segment.dispute.keep", { id: k.value.id, segmentId: P }), i("changed");
        } catch (le) {
          p.value = re.errorMessage(le);
        } finally {
          b.value = !1;
        }
      }
    }
    async function kt(P) {
      const te = Ye(k.value, ee(P));
      if (!te || b.value) return;
      const Q = n.detail.names[te]?.name || "";
      if (await He(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: Q }))) {
        b.value = !0, p.value = "";
        try {
          await ne("meeting.review.return", { id: k.value.id, personId: te, note: v.value.trim() }), y.value = "", i("changed");
        } catch (le) {
          p.value = re.errorMessage(le);
        } finally {
          b.value = !1;
        }
      }
    }
    return (P, te) => (e.openBlock(), e.createElementBlock("section", {
      class: e.normalizeClass(["mm-min", `is-${l.view}`]),
      "data-test": "mm-minutes",
      "data-view": l.view
    }, [
      e.createElementVNode("div", ri, [
        l.view === "speeches" && U.value > 0 ? (e.openBlock(), e.createElementBlock("div", ii, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "mine" }),
            "aria-selected": c.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: te[0] || (te[0] = (Q) => c.value = "mine")
          }, e.toDisplayString(P.$t("我的发言 {n}", { n: U.value })), 11, ci),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "all" }),
            "aria-selected": c.value === "all",
            "data-test": "mm-minutes-all",
            onClick: te[1] || (te[1] = (Q) => c.value = "all")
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
        l.view === "speeches" && k.value.segments.length ? (e.openBlock(), e.createElementBlock(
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
                  "onUpdate:modelValue": te[2] || (te[2] = (Q) => K.value = Q),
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
            ], 8, ui)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "label",
              {
                class: e.normalizeClass(["mm-min__check", { off: !ae.value }])
              },
              [
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": te[3] || (te[3] = (Q) => oe.withText = Q),
                  type: "checkbox",
                  disabled: !ae.value,
                  "data-test": "mm-clip-with-text"
                }, null, 8, pi), [
                  [e.vModelCheckbox, oe.withText]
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
              class: e.normalizeClass(["ss-btn sm", { on: oe.picking }]),
              disabled: !ae.value,
              title: ae.value ? "" : oe.noAudioText,
              "data-test": "mm-clip-select-toggle",
              onClick: te[4] || (te[4] = (Q) => oe.togglePicking())
            }, [
              te[17] || (te[17] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-multiple-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(oe.picking ? P.$t("退出选择") : P.$t("选择发言导出")),
                1
                /* TEXT */
              )
            ], 10, vi),
            ae.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn sm",
              disabled: u.value,
              "data-test": "mm-minutes-export-audio",
              onClick: ue
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(u.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
      l.view === "speeches" && k.value.segments.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          ae.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", gi, [
            te[19] || (te[19] = e.createElementVNode(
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
          oe.picking ? (e.openBlock(), e.createElementBlock("div", yi, [
            c.value === "all" ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
              key: 0,
              "onUpdate:modelValue": te[5] || (te[5] = (Q) => oe.speakerFilter = Q),
              class: "mm-min__sel",
              "aria-label": P.$t("按发言人筛选"),
              "data-test": "mm-clip-speaker"
            }, [
              e.createElementVNode(
                "option",
                $i,
                e.toDisplayString(P.$t("全部发言人（{n} 段）", { n: oe.transcript.length })),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(oe.speakers, (Q) => (e.openBlock(), e.createElementBlock("option", {
                  key: Q.name,
                  value: Q.name
                }, e.toDisplayString(P.$t("{name}（{n} 段）", { name: Q.name, n: Q.count })), 9, Ni))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, fi)), [
              [e.vModelSelect, oe.speakerFilter]
            ]) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              disabled: !h.value.length,
              "data-test": "mm-clip-all",
              onClick: te[6] || (te[6] = (Q) => oe.selectAll(h.value.map((le) => le.id)))
            }, e.toDisplayString(oe.speakerFilter && c.value === "all" ? P.$t("全选 {name} 的 {n} 段", { name: oe.speakerFilter, n: h.value.length }) : P.$t("全选 {n} 段", { n: h.value.length })), 9, Ei),
            e.createElementVNode(
              "span",
              Vi,
              e.toDisplayString(P.$t("已选 {n} 段 · 共 {t}", { n: oe.selectedList.length, t: e.unref(je)(oe.selectedSec) })),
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
                onClick: te[7] || (te[7] = (Q) => oe.clearSelection())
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
              disabled: !oe.selectedList.length || !!oe.busy || !ae.value,
              "data-test": "mm-clip-export",
              onClick: te[8] || (te[8] = (Q) => oe.exportSelected())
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
                e.toDisplayString(P.$t("导出所选 {n} 段", { n: oe.selectedList.length })),
                1
                /* TEXT */
              )
            ], 8, hi)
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
                  e.toDisplayString(P.$t("已导出 {name}（{n} 段，时长 {t}）", { name: oe.result.name, n: oe.result.segments, t: e.unref(je)(oe.result.durationSec) })),
                  1
                  /* TEXT */
                ),
                oe.result.textName ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(P.$t("，文字：{name}", { name: oe.result.textName })),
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
                bi,
                e.toDisplayString(oe.result.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          oe.error ? (e.openBlock(), e.createElementBlock("p", _i, [
            te[21] || (te[21] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(he)(oe.error)),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      k.value.segments.length ? l.view === "topics" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 纪要内容：按议题（全部发言） "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(f.value, (Q) => (e.openBlock(), e.createElementBlock("div", {
              key: Q.id,
              class: e.normalizeClass(["mm-topic", { open: Ee(Q.id) }]),
              "data-test": `mm-topic-${Q.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": Ee(Q.id),
                onClick: (le) => Se(Q.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(Ee(Q.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(Q.id === "__rest" ? Q.title : P.$t("议题{n} · {title}", { n: e.unref(en)(Q.origIndex), title: Q.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(P.$t("{n} 段", { n: Q.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !Ee(Q.id) && Q.speakers.length ? (e.openBlock(), e.createElementBlock(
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
              ], 8, Si),
              Ee(Q.id) ? (e.openBlock(), e.createElementBlock("div", Di, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Q.segmentIds, (le) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: le },
                    [
                      L.value.get(le) ? (e.openBlock(), e.createElementBlock(
                        "div",
                        e.mergeProps({
                          key: 0,
                          ref_for: !0
                        }, be(le)),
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
                              ce(le) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Mi,
                                e.toDisplayString(ce(le)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              ae.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: ge.value === le }]),
                                title: ge.value === le ? P.$t("暂停") : P.$t("播放这段原声"),
                                "data-test": `mm-seg-play-${le}`,
                                onClick: (Ne) => x(le)
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(C(le))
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
                              D(le) ? (e.openBlock(), e.createElementBlock(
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
                            _.value === le && G.value ? (e.openBlock(), e.createBlock(sl, {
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
                                    disabled: b.value || !N.value.trim(),
                                    "data-test": `mm-seg-save-${le}`,
                                    onClick: (Ne) => ve(le)
                                  }, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass(b.value ? "ri-loader-4-line spin" : "ri-check-line")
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
                            y.value === le && ye(le) ? (e.openBlock(), e.createElementBlock("div", Hi, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": te[11] || (te[11] = (Ne) => v.value = Ne),
                                type: "text",
                                placeholder: P.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${le}`
                              }, null, 8, Ki), [
                                [e.vModelText, v.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: b.value,
                                "data-test": `mm-seg-return-ok-${le}`,
                                onClick: (Ne) => kt(le)
                              }, e.toDisplayString(P.$t("确认退回")), 9, Wi),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: te[12] || (te[12] = (Ne) => y.value = "")
                                },
                                e.toDisplayString(P.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          r.value !== le && y.value !== le && _.value !== le && j(le) ? (e.openBlock(), e.createElementBlock("div", Gi, [
                            q(le) ? (e.openBlock(), e.createElementBlock("button", {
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
                            G.value ? (e.openBlock(), e.createElementBlock("button", {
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
                            X(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${le}`,
                              onClick: (Ne) => Ve(le)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(V(le) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(V(le) ? P.$t("撤回「不是我」") : P.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, Qi)) : e.createCommentVNode("v-if", !0),
                            ye(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${le}`,
                              onClick: (Ne) => de(le)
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
      )) : h.value.length ? (e.openBlock(), e.createElementBlock("div", ec, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(h.value, (Q) => (e.openBlock(), e.createElementBlock(
            e.Fragment,
            {
              key: Q.id
            },
            [
              c.value === "mine" && B(Q.id).length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-ctx",
                "data-test": `mm-ctx-${Q.id}`
              }, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-ctx__btn",
                  "aria-expanded": W(Q.id),
                  "data-test": `mm-ctx-toggle-${Q.id}`,
                  onClick: (le) => se(Q.id)
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(W(Q.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(W(Q.id) ? P.$t("收起前情（{n} 条上文）", { n: B(Q.id).length }) : P.$t("展开前情（{n} 条上文）", { n: B(Q.id).length })),
                    1
                    /* TEXT */
                  )
                ], 8, lc),
                W(Q.id) ? (e.openBlock(), e.createElementBlock("div", {
                  key: 0,
                  class: "mm-ctx__list",
                  "data-test": `mm-ctx-list-${Q.id}`
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(B(Q.id), (le) => (e.openBlock(), e.createElementBlock("div", {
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
                          ae.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: ge.value === le.id }]),
                            title: ge.value === le.id ? P.$t("暂停") : P.$t("播放这段原声"),
                            "data-test": `mm-ctx-play-${le.id}`,
                            onClick: (Ne) => x(le.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(C(le.id))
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
                e.mergeProps({ ref_for: !0 }, be(Q.id)),
                [
                  oe.picking ? (e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    type: "checkbox",
                    class: "mm-seg__pick",
                    checked: oe.picked.has(Q.id),
                    "aria-label": P.$t("选择这段发言"),
                    "data-test": `mm-clip-pick-${Q.id}`,
                    onChange: (le) => oe.togglePick(Q.id)
                  }, null, 40, mc)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    {
                      class: "mm-av",
                      style: e.normalizeStyle({ background: e.unref(fe)(F(Q.id)).color })
                    },
                    e.toDisplayString(e.unref(fe)(F(Q.id)).text),
                    5
                    /* TEXT, STYLE */
                  ),
                  e.createElementVNode("div", uc, [
                    e.createElementVNode("div", pc, [
                      e.createElementVNode(
                        "span",
                        vc,
                        e.toDisplayString(F(Q.id)),
                        1
                        /* TEXT */
                      ),
                      ce(Q.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        kc,
                        e.toDisplayString(ce(Q.id)),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      ae.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["mm-play", { on: ge.value === Q.id }]),
                        title: ge.value === Q.id ? P.$t("暂停") : P.$t("播放这段原声"),
                        "data-test": `mm-seg-play-${Q.id}`,
                        onClick: (le) => x(Q.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(C(Q.id))
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(je)(Q.start)),
                          1
                          /* TEXT */
                        )
                      ], 10, gc)) : (e.openBlock(), e.createElementBlock(
                        "time",
                        yc,
                        e.toDisplayString(e.unref(je)(Q.start)),
                        1
                        /* TEXT */
                      )),
                      D(Q.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        fc,
                        e.toDisplayString(P.$t("本人")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      Q.originalText !== void 0 && Q.originalText !== Q.text ? (e.openBlock(), e.createElementBlock("span", {
                        key: 4,
                        class: "mm-mini",
                        title: P.$t("原文：{t}", { t: Q.originalText || "" })
                      }, e.toDisplayString(P.$t("已修改")), 9, $c)) : e.createCommentVNode("v-if", !0),
                      Q.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                        key: 5,
                        class: "mm-mini",
                        title: P.$t("识别时是 {l}", { l: Q.originalSpeakerLabel })
                      }, e.toDisplayString(P.$t("已改发言人")), 9, Nc)) : e.createCommentVNode("v-if", !0),
                      Q.disputed ? (e.openBlock(), e.createElementBlock("span", {
                        key: 6,
                        class: "mm-mini warn",
                        title: Q.disputed.note || "",
                        "data-test": `mm-seg-disputed-${Q.id}`
                      }, e.toDisplayString(P.$t("发言人说不是本人")), 9, Ec)) : e.createCommentVNode("v-if", !0),
                      ae.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 7,
                        type: "button",
                        class: "mm-clipone",
                        disabled: !!oe.busy,
                        title: P.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(je)(Q.start), b: e.unref(je)(Q.end) }),
                        "data-test": `mm-clip-one-${Q.id}`,
                        onClick: (le) => oe.exportOne(Q.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(oe.busy === Q.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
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
                      ], 8, Vc)) : e.createCommentVNode("v-if", !0)
                    ]),
                    _.value === Q.id && G.value ? (e.openBlock(), e.createBlock(sl, {
                      key: 0,
                      detail: l.detail,
                      "segment-id": Q.id,
                      onDone: O
                    }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                    r.value === Q.id && me(Q.id) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.withDirectives(e.createElementVNode("textarea", {
                          "onUpdate:modelValue": te[13] || (te[13] = (le) => N.value = le),
                          class: "mm-seg__edit",
                          rows: "3",
                          "data-test": `mm-seg-edit-${Q.id}`
                        }, null, 8, hc), [
                          [e.vModelText, N.value]
                        ]),
                        e.createElementVNode("div", bc, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: b.value || !N.value.trim(),
                            "data-test": `mm-seg-save-${Q.id}`,
                            onClick: (le) => ve(Q.id)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(b.value ? "ri-loader-4-line spin" : "ri-check-line")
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
                      e.toDisplayString(Q.text),
                      1
                      /* TEXT */
                    )),
                    K.value && Q.originalText !== void 0 && Q.originalText !== Q.text ? (e.openBlock(), e.createElementBlock("p", {
                      key: 3,
                      class: "mm-seg__orig",
                      "data-test": `mm-seg-orig-${Q.id}`
                    }, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(P.$t("转写原文")),
                        1
                        /* TEXT */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(Q.originalText || P.$t("（空）")),
                        1
                        /* TEXT */
                      )
                    ], 8, wc)) : e.createCommentVNode("v-if", !0),
                    y.value === Q.id && ye(Q.id) ? (e.openBlock(), e.createElementBlock("div", Sc, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": te[15] || (te[15] = (le) => v.value = le),
                        type: "text",
                        placeholder: P.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                        "data-test": `mm-seg-return-note-${Q.id}`
                      }, null, 8, Dc), [
                        [e.vModelText, v.value]
                      ]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm danger",
                        disabled: b.value,
                        "data-test": `mm-seg-return-ok-${Q.id}`,
                        onClick: (le) => kt(Q.id)
                      }, e.toDisplayString(P.$t("确认退回")), 9, Cc),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: te[16] || (te[16] = (le) => y.value = "")
                        },
                        e.toDisplayString(P.$t("取消")),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0)
                  ]),
                  r.value !== Q.id && y.value !== Q.id && _.value !== Q.id && j(Q.id) ? (e.openBlock(), e.createElementBlock("div", Tc, [
                    q(Q.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-keep-${Q.id}`,
                      onClick: (le) => qe(Q.id)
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
                    G.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-move-${Q.id}`,
                      onClick: (le) => De(Q.id)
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
                    me(Q.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-modify-${Q.id}`,
                      onClick: (le) => Z(Q.id)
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
                    X(Q.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 3,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-dispute-${Q.id}`,
                      onClick: (le) => Ve(Q.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(V(Q.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(V(Q.id) ? P.$t("撤回「不是我」") : P.$t("这段不是我")),
                        1
                        /* TEXT */
                      )
                    ], 8, zc)) : e.createCommentVNode("v-if", !0),
                    ye(Q.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 4,
                      type: "button",
                      class: "mm-op danger",
                      "data-test": `mm-seg-return-${Q.id}`,
                      onClick: (le) => de(Q.id)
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
            e.toDisplayString(P.$t("{name} 没有发言", { name: oe.speakerFilter })),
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
  class: "mm-pchat",
  "data-test": "mm-plan-chat"
}, Pc = { class: "mm-pchat__head" }, Uc = ["data-test"], Rc = { key: 0 }, qc = {
  key: 1,
  class: "mm-pchat__changes"
}, Hc = {
  key: 2,
  class: "mm-pchat__skipped"
}, Kc = {
  key: 0,
  class: "mm-pchat__msg assistant typing",
  "data-test": "mm-plan-chat-busy"
}, Wc = {
  key: 0,
  class: "mm-pchat__chips"
}, Gc = ["disabled", "onClick"], xc = ["placeholder", "aria-label", "disabled"], Yc = ["disabled"], Jc = /* @__PURE__ */ e.defineComponent({
  __name: "PlanChat",
  props: {
    meetingId: {},
    items: {},
    summary: {}
  },
  emits: ["apply"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = e.ref([{
      role: "assistant",
      text: t.t("可以直接说要怎么改，比如「把第 2 项推迟一周」「第 1 项交给张晶晶」「加一项：质控部本周内出处罚公告」「删掉第 3 项」。改完会填进下面的任务清单，确认无误后再保存或确认下发。")
    }]), a = e.ref(""), c = e.ref(!1), o = e.ref(null), m = e.computed(() => {
      const v = [t.t("所有任务的完成时间推迟一周")];
      return n.items.length && v.push(t.t("把第 1 项改到下周五完成")), n.items.length >= 2 && v.push(t.t("第 2 项的交付标准写具体一些")), v;
    });
    function r() {
      e.nextTick(() => {
        const v = o.value;
        v && (v.scrollTop = v.scrollHeight);
      });
    }
    function N(v) {
      v.key !== "Enter" || v.shiftKey || v.isComposing || v.keyCode === 229 || (v.preventDefault(), y(a.value));
    }
    async function y(v) {
      const _ = String(v || "").trim();
      if (!_ || c.value) return;
      const b = d.value.slice(1).slice(-6).map((u) => ({ role: u.role, text: [u.text, ...u.changes || [], ...u.skipped || []].join(`
`) }));
      d.value.push({ role: "user", text: _ }), a.value = "", c.value = !0, r();
      try {
        const u = await ne("meeting.plan.revise", { id: n.meetingId, instruction: _, items: n.items, summary: n.summary, history: b });
        u.ok && u.changes.length ? (i("apply", { items: u.items, summary: u.summary }), d.value.push({ role: "assistant", text: t.t("已按你的话改好，填进了任务清单（还没保存）："), changes: u.changes, skipped: u.skipped })) : u.ok && u.skipped.length ? d.value.push({ role: "assistant", text: t.t("没有改动，这些没照办："), skipped: u.skipped }) : u.ok ? d.value.push({ role: "assistant", text: u.reply || t.t("这句话没改到任何内容") }) : d.value.push({ role: "assistant", text: u.reply });
      } catch (u) {
        d.value.push({ role: "assistant", text: re.errorMessage(u) });
      } finally {
        c.value = !1, r();
      }
    }
    return (v, _) => (e.openBlock(), e.createElementBlock("section", Oc, [
      e.createElementVNode("header", Pc, [
        _[2] || (_[2] = e.createElementVNode(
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
          e.toDisplayString(v.$t("用一句话改方案")),
          1
          /* TEXT */
        ),
        _[3] || (_[3] = e.createElementVNode(
          "span",
          { class: "mm-grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode(
          "small",
          null,
          e.toDisplayString(v.$t("改完填进任务清单，看过再保存")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode(
        "div",
        {
          ref_key: "listEl",
          ref: o,
          class: "mm-pchat__list",
          "data-test": "mm-plan-chat-list",
          "aria-live": "polite"
        },
        [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(d.value, (b, u) => (e.openBlock(), e.createElementBlock("div", {
              key: u,
              class: e.normalizeClass(["mm-pchat__msg", b.role]),
              "data-test": `mm-plan-chat-msg-${u}`
            }, [
              b.text ? (e.openBlock(), e.createElementBlock(
                "p",
                Rc,
                e.toDisplayString(b.text),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              b.changes?.length ? (e.openBlock(), e.createElementBlock("ul", qc, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(b.changes, (p, k) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: k },
                    e.toDisplayString(p),
                    1
                    /* TEXT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              b.skipped?.length ? (e.openBlock(), e.createElementBlock("ul", Hc, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(b.skipped, (p, k) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: k },
                    e.toDisplayString(p),
                    1
                    /* TEXT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ], 10, Uc))),
            128
            /* KEYED_FRAGMENT */
          )),
          c.value ? (e.openBlock(), e.createElementBlock("div", Kc, [
            _[4] || (_[4] = e.createElementVNode(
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
              e.toDisplayString(v.$t("正在按你的话改方案…")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ],
        512
        /* NEED_PATCH */
      ),
      m.value.length ? (e.openBlock(), e.createElementBlock("div", Wc, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(m.value, (b) => (e.openBlock(), e.createElementBlock("button", {
            key: b,
            type: "button",
            class: "mm-pchat__chip",
            disabled: c.value,
            onClick: (u) => y(b)
          }, e.toDisplayString(b), 9, Gc))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode(
        "form",
        {
          class: "mm-pchat__input",
          onSubmit: _[1] || (_[1] = e.withModifiers((b) => y(a.value), ["prevent"]))
        },
        [
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": _[0] || (_[0] = (b) => a.value = b),
            rows: "2",
            placeholder: v.$t("例如：把第 2 项推迟一周，交给张晶晶"),
            "aria-label": v.$t("用一句话改方案"),
            disabled: c.value,
            "data-test": "mm-plan-chat-input",
            onKeydown: N
          }, null, 40, xc), [
            [e.vModelText, a.value]
          ]),
          e.createElementVNode("button", {
            type: "submit",
            class: "ss-btn sm primary",
            disabled: c.value || !a.value.trim(),
            "data-test": "mm-plan-chat-send"
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value ? "ri-loader-4-line spin" : "ri-magic-line"),
                "aria-hidden": "true"
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(v.$t("改方案")),
              1
              /* TEXT */
            )
          ], 8, Yc)
        ],
        32
        /* NEED_HYDRATION */
      )
    ]));
  }
}), Qc = /* @__PURE__ */ pe(Jc, [["__scopeId", "data-v-e3404853"]]), Xc = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, Zc = {
  key: 0,
  class: "mm-plan__empty"
}, ed = { class: "mm-plan__head" }, td = { class: "ss-muted" }, ld = {
  key: 0,
  class: "ss-chip ok"
}, nd = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, ad = ["disabled"], od = {
  key: 1,
  class: "ss-note"
}, sd = {
  key: 2,
  class: "ss-note"
}, rd = { class: "mm-plan__work" }, id = { class: "mm-plan__main" }, cd = { class: "mm-plan__summary" }, dd = { class: "mm-plan__sumhead" }, md = ["innerHTML"], ud = {
  key: 2,
  class: "ss-muted"
}, pd = { class: "mm-plan__sumhead" }, vd = { class: "ss-muted" }, kd = ["aria-label"], gd = ["aria-selected"], yd = { class: "n" }, fd = ["aria-selected", "data-test", "onClick"], $d = { class: "n" }, Nd = ["title"], Ed = {
  key: 1,
  class: "mm-plan__none"
}, Vd = ["data-test"], hd = { class: "mm-plan__dhead" }, bd = {
  class: "mm-plan__dico",
  "aria-hidden": "true"
}, _d = { class: "ss-muted" }, Bd = {
  key: 0,
  class: "mm-plan__dlead"
}, wd = ["data-test", "onClick"], Sd = { class: "ss-table-wrap" }, Dd = {
  key: 0,
  class: "c-ops"
}, Cd = { key: 0 }, Td = ["data-test"], Id = { class: "num" }, Md = { class: "wrap" }, Ad = ["onUpdate:modelValue", "placeholder"], zd = {
  key: 1,
  class: "mm-plan__title"
}, jd = {
  key: 2,
  class: "mm-plan__from"
}, Ld = { class: "mm-plan__to" }, Fd = {
  key: 0,
  class: "mm-plan__warn"
}, Od = { key: 0 }, Pd = ["title"], Ud = { key: 2 }, Rd = ["onUpdate:modelValue", "data-test"], qd = {
  key: 2,
  class: "mm-plan__warn"
}, Hd = { class: "wrap" }, Kd = ["onUpdate:modelValue", "placeholder"], Wd = { key: 1 }, Gd = {
  key: 0,
  class: "mm-plan__ops"
}, xd = ["onUpdate:modelValue", "aria-label", "title"], Yd = { value: "" }, Jd = ["value"], Qd = ["title", "onClick"], Xd = {
  key: 2,
  class: "mm-plan__problems"
}, Zd = {
  key: 3,
  class: "ss-actions"
}, em = ["disabled"], tm = ["disabled"], lm = ["disabled"], nm = {
  key: 2,
  class: "ss-note danger"
}, am = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = $e.useNotificationStore(), a = e.ref({ depts: [], people: [] }), c = e.ref([]), o = e.ref(""), m = e.ref(!1), r = e.ref(!1), N = e.ref(!1), y = e.ref([]), v = e.ref(""), _ = e.ref(""), b = bt(Date.now()), u = e.computed(() => n.detail.meeting), p = e.computed(() => u.value.plan), k = e.computed(() => u.value.status === "plan_confirm" && n.detail.my.isPlanOwner), H = e.computed(() => n.detail.my.isHost && (u.value.status === "pending_owner" || u.value.status === "plan_confirm"));
    function L(V) {
      return n.detail.names[V]?.name || a.value.people.find((q) => q.id === V)?.name || V;
    }
    function T(V) {
      return a.value.depts.find((q) => q.id === V)?.name || V || "-";
    }
    function M(V) {
      const q = n.detail.deptLeaders;
      if (q && V in q) {
        const B = q[V];
        return B ? { name: B.name, remembered: !!B.remembered } : null;
      }
      const j = a.value.depts.find((B) => B.id === V)?.leaderIds?.[0], D = j ? a.value.people.find((B) => B.id === j) : void 0;
      return D && !D.left ? { name: D.name, remembered: !1 } : null;
    }
    function z(V) {
      return M(V)?.name || "";
    }
    function U(V) {
      return V ? a.value.people.filter((q) => q.deptId === V && !q.left).map((q) => q.id) : [];
    }
    function w(V) {
      return V.assigneeId ? L(V.assigneeId) : z(V.deptId);
    }
    function f(V, q) {
      q ? V.assigneeId = q : delete V.assigneeId, m.value = !0;
    }
    function E(V) {
      return V ? u.value.decisions.findIndex((q) => q.id === V) + 1 : 0;
    }
    function h() {
      c.value = (p.value?.items || []).map((V) => ({ ...V })), o.value = p.value?.summary || "", m.value = !1, r.value = !1, N.value = !1;
    }
    e.watch(p, () => {
      m.value || h();
    }, { immediate: !0, deep: !0 });
    const A = e.computed(() => {
      const V = p.value;
      return V ? V.ownerIds?.length ? V.ownerIds : V.ownerId ? [V.ownerId] : [] : [];
    }), K = e.computed(() => A.value.map((V) => L(V)).filter(Boolean).join(t.t("、"))), Y = e.computed(() => y.value.length === A.value.length && y.value.every((V) => A.value.includes(V)));
    e.watch(() => A.value.join(","), () => {
      y.value = [...A.value];
    }, { immediate: !0 });
    const G = e.computed(() => {
      const V = [];
      return c.value.length || V.push(t.t("至少保留一项任务")), c.value.forEach((q, j) => {
        const D = j + 1;
        q.deptId || V.push(t.t("第 {n} 项没有选责任部门", { n: D })), q.title.trim() || V.push(t.t("第 {n} 项没有填执行事项", { n: D })), /^\d{4}-\d{2}-\d{2}$/.test(q.due || "") || V.push(t.t("第 {n} 项没有设完成时间", { n: D })), q.deptId && !q.assigneeId && a.value.depts.length && !z(q.deptId) && V.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: D }));
      }), V;
    }), I = e.ref(/* @__PURE__ */ new Set());
    let S;
    function J(V) {
      const q = new Map(c.value.map((j) => [j.id, JSON.stringify(j)]));
      c.value = V.items.map((j) => ({ ...j })), o.value = V.summary, m.value = !0, N.value = !1, _.value = "", I.value = new Set(c.value.filter((j) => q.get(j.id) !== JSON.stringify(j)).map((j) => j.id)), oe.value && c.value.some((j) => I.value.has(j.id) && (j.deptId || "-") !== oe.value) && (oe.value = ""), S && clearTimeout(S), S = setTimeout(() => {
        I.value = /* @__PURE__ */ new Set();
      }, 4e3);
    }
    function ae(V = "") {
      c.value.push({ id: `new-${Date.now().toString(36)}-${c.value.length}`, deptId: V, title: "", standard: "", due: "" }), m.value = !0;
    }
    const oe = e.ref(""), ie = e.computed(() => {
      const V = /* @__PURE__ */ new Map();
      c.value.forEach((j, D) => {
        const B = j.deptId || "";
        let W = V.get(B);
        if (!W) {
          const se = B ? M(B) : null;
          W = {
            key: B,
            name: B ? T(B) : t.t("未选部门"),
            lead: se ? se.remembered ? t.t("默认下发：{name}（上次选的）", { name: se.name }) : t.t("默认下发：{name}", { name: se.name }) : t.t("没有默认下发人，请逐项选人"),
            warn: !1,
            rows: []
          }, V.set(B, W);
        }
        W.rows.push({ x: j, i: D }), (!j.deptId || !j.title.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(j.due || "") || !j.assigneeId && a.value.depts.length && !z(j.deptId)) && (W.warn = !0);
      });
      const q = [...V.values()];
      return [...q.filter((j) => j.key), ...q.filter((j) => !j.key)];
    }), ee = e.computed(() => oe.value ? ie.value.filter((V) => (V.key || "-") === oe.value) : ie.value);
    e.watch(ie, (V) => {
      oe.value && !V.some((q) => (q.key || "-") === oe.value) && (oe.value = "");
    });
    function F(V) {
      c.value.splice(V, 1), m.value = !0;
    }
    async function ce() {
      if (!(!y.value.length || v.value)) {
        v.value = "owner", _.value = "";
        try {
          const V = [...y.value];
          await ne("meeting.plan.owner", { id: u.value.id, ownerIds: V }), d.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: V.map((q) => L(q)).join(t.t("、")) })), i("changed");
        } catch (V) {
          _.value = re.errorMessage(V);
        } finally {
          v.value = "";
        }
      }
    }
    async function $(V = !1) {
      if (N.value = !0, G.value.length)
        return _.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      v.value = "save", _.value = "";
      try {
        return await ne("meeting.plan.save", { id: u.value.id, items: c.value.map((q) => ({ ...q, title: q.title.trim(), standard: q.standard.trim() })), summary: o.value }), m.value = !1, r.value = !1, V || d.success(t.t("方案已保存")), i("changed"), !0;
      } catch (q) {
        return _.value = re.errorMessage(q), !1;
      } finally {
        v.value = "";
      }
    }
    async function X() {
      if (N.value = !0, G.value.length) {
        _.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (await He(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: c.value.length })) && !(m.value && !await $(!0))) {
        v.value = "confirm", _.value = "";
        try {
          await ne("meeting.plan.confirm", { id: u.value.id }), d.success(t.t("方案已确认，任务已下发")), i("changed");
        } catch (V) {
          _.value = re.errorMessage(V);
        } finally {
          v.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        a.value = await Je();
      } catch (V) {
        _.value = re.errorMessage(V);
      }
    }), (V, q) => (e.openBlock(), e.createElementBlock("section", Xc, [
      p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", ed, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(V.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              td,
              e.toDisplayString(V.$t("生成于 {t}", { t: e.unref(Pe)(p.value.generatedAt) })),
              1
              /* TEXT */
            ),
            q[11] || (q[11] = e.createElementVNode(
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
              e.toDisplayString(A.value.length ? V.$t("任务负责人：{name}", { name: K.value }) : V.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            p.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              ld,
              e.toDisplayString(V.$t("{t} 已确认", { t: e.unref(Pe)(p.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          H.value ? (e.openBlock(), e.createElementBlock("div", nd, [
            q[12] || (q[12] = e.createElementVNode(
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
              e.toDisplayString(u.value.status === "pending_owner" ? V.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : V.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(vt, {
              values: y.value,
              "onUpdate:values": q[0] || (q[0] = (j) => y.value = j),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: a.value,
              "aria-label": V.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !y.value.length || Y.value || !!v.value,
              "data-test": "mm-plan-owner-save",
              onClick: ce
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(v.value === "owner" ? "ri-loader-4-line spin" : "ri-check-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(V.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, ad)
          ])) : u.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", od, [
            q[13] || (q[13] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(V.$t("等待主持人 {name} 指定任务负责人", { name: L(u.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : u.value.status === "plan_confirm" && !l.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", sd, [
            q[14] || (q[14] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(V.$t("等待任务负责人 {name} 确认方案", { name: K.value })),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(`
        用一句话改方案（2026-12-05）：只给能改方案的人（任务负责人、方案待确认）。
        一律上下排：对话在任务清单上方，消息区限高自己滚。不做左右排——工作台最宽 1440px（.mm-wb），
        方案区域在任何屏幕上最宽约 1040px（实测 2200 宽窗口也是），左右排后任务表只剩约 690px，
        而 序号 / 下发给 / 完成时间 / 操作 几列固定就占约 600px，执行事项和交付标准会被挤没。
      `),
          e.createElementVNode("div", rd, [
            k.value ? (e.openBlock(), e.createBlock(Qc, {
              key: u.value.id,
              class: "mm-plan__chat",
              "meeting-id": u.value.id,
              items: c.value,
              summary: o.value,
              onApply: J
            }, null, 8, ["meeting-id", "items", "summary"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("div", id, [
              e.createCommentVNode(" 方案概述 "),
              e.createElementVNode("div", cd, [
                e.createElementVNode("div", dd, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(V.$t("方案概述")),
                    1
                    /* TEXT */
                  ),
                  k.value && !r.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      onClick: q[1] || (q[1] = (j) => r.value = !0)
                    },
                    e.toDisplayString(V.$t("编辑")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ]),
                r.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
                  "textarea",
                  {
                    key: 0,
                    "onUpdate:modelValue": q[2] || (q[2] = (j) => o.value = j),
                    rows: "6",
                    class: "mm-plan__textarea",
                    onInput: q[3] || (q[3] = (j) => m.value = !0)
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
                    }, null, 8, md)
                  ],
                  2112
                  /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                )) : (e.openBlock(), e.createElementBlock(
                  "p",
                  ud,
                  e.toDisplayString(V.$t("（没有概述）")),
                  1
                  /* TEXT */
                ))
              ]),
              e.createCommentVNode(" 任务清单 "),
              e.createElementVNode("div", pd, [
                e.createElementVNode(
                  "b",
                  null,
                  e.toDisplayString(V.$t("任务清单 · {n} 项", { n: c.value.length })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  vd,
                  e.toDisplayString(V.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，部门没有负责人时默认是上次给这个部门选的人，可以改成任何人")),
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
                "aria-label": V.$t("按部门查看"),
                "data-test": "mm-plan-depts"
              }, [
                e.createElementVNode("button", {
                  type: "button",
                  role: "tab",
                  class: e.normalizeClass(["mm-plan__dtab", { on: !oe.value }]),
                  "aria-selected": !oe.value,
                  "data-test": "mm-plan-dtab-all",
                  onClick: q[4] || (q[4] = (j) => oe.value = "")
                }, [
                  e.createTextVNode(
                    e.toDisplayString(V.$t("全部")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    yd,
                    e.toDisplayString(c.value.length),
                    1
                    /* TEXT */
                  )
                ], 10, gd),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(ie.value, (j) => (e.openBlock(), e.createElementBlock("button", {
                    key: j.key || "-",
                    type: "button",
                    role: "tab",
                    class: e.normalizeClass(["mm-plan__dtab", { on: oe.value === (j.key || "-") }]),
                    "aria-selected": oe.value === (j.key || "-"),
                    "data-test": `mm-plan-dtab-${j.key || "none"}`,
                    onClick: (D) => oe.value = j.key || "-"
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(j.name),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      $d,
                      e.toDisplayString(j.rows.length),
                      1
                      /* TEXT */
                    ),
                    k.value && j.warn ? (e.openBlock(), e.createElementBlock("i", {
                      key: 0,
                      class: "dot",
                      title: V.$t("这个部门还有没填完的任务")
                    }, null, 8, Nd)) : e.createCommentVNode("v-if", !0)
                  ], 10, fd))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, kd)) : e.createCommentVNode("v-if", !0),
              c.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "p",
                Ed,
                e.toDisplayString(V.$t("AI 没有从决议里拆出任务")),
                1
                /* TEXT */
              )),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(ee.value, (j) => (e.openBlock(), e.createElementBlock("section", {
                  key: j.key || "-",
                  class: "mm-plan__dcard",
                  "data-test": `mm-plan-dept-${j.key || "none"}`
                }, [
                  e.createElementVNode("header", hd, [
                    e.createElementVNode(
                      "span",
                      bd,
                      e.toDisplayString(j.name.slice(0, 1)),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(j.name),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      _d,
                      e.toDisplayString(V.$t("{n} 项", { n: j.rows.length })),
                      1
                      /* TEXT */
                    ),
                    q[16] || (q[16] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    j.key ? (e.openBlock(), e.createElementBlock(
                      "span",
                      Bd,
                      e.toDisplayString(j.lead),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0),
                    k.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-link",
                      "data-test": `mm-plan-add-${j.key || "none"}`,
                      onClick: (D) => ae(j.key)
                    }, [
                      q[15] || (q[15] = e.createElementVNode(
                        "i",
                        { class: "ri-add-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(V.$t("加一项")),
                        1
                        /* TEXT */
                      )
                    ], 8, wd)) : e.createCommentVNode("v-if", !0)
                  ]),
                  e.createElementVNode("div", Sd, [
                    e.createElementVNode(
                      "table",
                      {
                        class: e.normalizeClass(["ss-table mm-plan__table", { edit: k.value }])
                      },
                      [
                        e.createElementVNode("colgroup", null, [
                          q[17] || (q[17] = e.createElementVNode(
                            "col",
                            { class: "c-no" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          q[18] || (q[18] = e.createElementVNode(
                            "col",
                            null,
                            null,
                            -1
                            /* CACHED */
                          )),
                          q[19] || (q[19] = e.createElementVNode(
                            "col",
                            { class: "c-to" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          q[20] || (q[20] = e.createElementVNode(
                            "col",
                            { class: "c-due" },
                            null,
                            -1
                            /* CACHED */
                          )),
                          q[21] || (q[21] = e.createElementVNode(
                            "col",
                            null,
                            null,
                            -1
                            /* CACHED */
                          )),
                          k.value ? (e.openBlock(), e.createElementBlock("col", Dd)) : e.createCommentVNode("v-if", !0)
                        ]),
                        e.createElementVNode("thead", null, [
                          e.createElementVNode("tr", null, [
                            q[22] || (q[22] = e.createElementVNode(
                              "th",
                              null,
                              "#",
                              -1
                              /* CACHED */
                            )),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(V.$t("执行事项")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(V.$t("下发给")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(V.$t("完成时间")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "th",
                              null,
                              e.toDisplayString(V.$t("交付标准")),
                              1
                              /* TEXT */
                            ),
                            k.value ? (e.openBlock(), e.createElementBlock("th", Cd)) : e.createCommentVNode("v-if", !0)
                          ])
                        ]),
                        e.createElementVNode("tbody", null, [
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(j.rows, (D) => (e.openBlock(), e.createElementBlock("tr", {
                              key: D.x.id,
                              class: e.normalizeClass({ flash: I.value.has(D.x.id) }),
                              "data-test": `mm-plan-item-${D.i}`
                            }, [
                              e.createElementVNode(
                                "td",
                                Id,
                                e.toDisplayString(D.i + 1),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("td", Md, [
                                k.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                                  key: 0,
                                  "onUpdate:modelValue": (B) => D.x.title = B,
                                  type: "text",
                                  class: "wide",
                                  placeholder: V.$t("执行事项"),
                                  onInput: q[5] || (q[5] = (B) => m.value = !0)
                                }, null, 40, Ad)), [
                                  [e.vModelText, D.x.title]
                                ]) : (e.openBlock(), e.createElementBlock(
                                  "span",
                                  zd,
                                  e.toDisplayString(D.x.title),
                                  1
                                  /* TEXT */
                                )),
                                E(D.x.decisionId) ? (e.openBlock(), e.createElementBlock(
                                  "small",
                                  jd,
                                  e.toDisplayString(V.$t("来自决议 {n}", { n: E(D.x.decisionId) })),
                                  1
                                  /* TEXT */
                                )) : e.createCommentVNode("v-if", !0)
                              ]),
                              e.createElementVNode("td", Ld, [
                                k.value ? (e.openBlock(), e.createElementBlock(
                                  e.Fragment,
                                  { key: 0 },
                                  [
                                    e.createCommentVNode(" 不选 = 部门默认下发人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                                    e.createVNode(vt, {
                                      "model-value": D.x.assigneeId || "",
                                      people: a.value,
                                      pinned: U(D.x.deptId),
                                      "pinned-label": V.$t("本部门"),
                                      placeholder: M(D.x.deptId) ? M(D.x.deptId).remembered ? V.$t("默认：{name}（上次选的）", { name: M(D.x.deptId).name }) : V.$t("默认：{name}", { name: M(D.x.deptId).name }) : V.$t("选择下发给谁"),
                                      "aria-label": V.$t("下发给"),
                                      clearable: "",
                                      "data-test": `mm-plan-to-${D.i}`,
                                      "onUpdate:modelValue": (B) => f(D.x, B)
                                    }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                                    D.x.deptId && !D.x.assigneeId && !z(D.x.deptId) && a.value.depts.length ? (e.openBlock(), e.createElementBlock(
                                      "small",
                                      Fd,
                                      e.toDisplayString(V.$t("部门没有负责人，请选人")),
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
                                    w(D.x) ? (e.openBlock(), e.createElementBlock(
                                      "span",
                                      Od,
                                      e.toDisplayString(w(D.x)),
                                      1
                                      /* TEXT */
                                    )) : D.x.deptId ? (e.openBlock(), e.createElementBlock("span", {
                                      key: 1,
                                      class: "mm-plan__warn",
                                      title: V.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                                    }, e.toDisplayString(V.$t("部门没有负责人")), 9, Pd)) : (e.openBlock(), e.createElementBlock("span", Ud, "-"))
                                  ],
                                  64
                                  /* STABLE_FRAGMENT */
                                ))
                              ]),
                              e.createElementVNode("td", null, [
                                k.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                                  key: 0,
                                  "onUpdate:modelValue": (B) => D.x.due = B,
                                  type: "date",
                                  "data-test": `mm-plan-due-${D.i}`,
                                  onChange: q[6] || (q[6] = (B) => m.value = !0)
                                }, null, 40, Rd)), [
                                  [e.vModelText, D.x.due]
                                ]) : (e.openBlock(), e.createElementBlock(
                                  "span",
                                  {
                                    key: 1,
                                    class: e.normalizeClass(["mm-plan__due", { late: D.x.due && D.x.due < e.unref(b) }])
                                  },
                                  e.toDisplayString(D.x.due || "-"),
                                  3
                                  /* TEXT, CLASS */
                                )),
                                k.value && D.x.due && D.x.due < e.unref(b) ? (e.openBlock(), e.createElementBlock(
                                  "small",
                                  qd,
                                  e.toDisplayString(V.$t("早于今天")),
                                  1
                                  /* TEXT */
                                )) : e.createCommentVNode("v-if", !0)
                              ]),
                              e.createElementVNode("td", Hd, [
                                k.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                                  key: 0,
                                  "onUpdate:modelValue": (B) => D.x.standard = B,
                                  type: "text",
                                  class: "wide",
                                  placeholder: V.$t("交付标准"),
                                  onInput: q[7] || (q[7] = (B) => m.value = !0)
                                }, null, 40, Kd)), [
                                  [e.vModelText, D.x.standard]
                                ]) : (e.openBlock(), e.createElementBlock(
                                  "span",
                                  Wd,
                                  e.toDisplayString(D.x.standard || "-"),
                                  1
                                  /* TEXT */
                                ))
                              ]),
                              k.value ? (e.openBlock(), e.createElementBlock("td", Gd, [
                                e.createCommentVNode(" 换部门：这一项会挪到对应部门的卡片里 "),
                                e.withDirectives(e.createElementVNode("select", {
                                  "onUpdate:modelValue": (B) => D.x.deptId = B,
                                  "aria-label": V.$t("责任部门"),
                                  title: V.$t("换部门"),
                                  onChange: q[8] || (q[8] = (B) => m.value = !0)
                                }, [
                                  e.createElementVNode(
                                    "option",
                                    Yd,
                                    e.toDisplayString(V.$t("选择部门")),
                                    1
                                    /* TEXT */
                                  ),
                                  (e.openBlock(!0), e.createElementBlock(
                                    e.Fragment,
                                    null,
                                    e.renderList(a.value.depts, (B) => (e.openBlock(), e.createElementBlock("option", {
                                      key: B.id,
                                      value: B.id
                                    }, e.toDisplayString(B.name), 9, Jd))),
                                    128
                                    /* KEYED_FRAGMENT */
                                  ))
                                ], 40, xd), [
                                  [e.vModelSelect, D.x.deptId]
                                ]),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link mm-plan__del",
                                  title: V.$t("删除这项任务"),
                                  onClick: (B) => F(D.i)
                                }, [...q[23] || (q[23] = [
                                  e.createElementVNode(
                                    "i",
                                    { class: "ri-delete-bin-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  )
                                ])], 8, Qd)
                              ])) : e.createCommentVNode("v-if", !0)
                            ], 10, Td))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ])
                      ],
                      2
                      /* CLASS */
                    )
                  ])
                ], 8, Vd))),
                128
                /* KEYED_FRAGMENT */
              )),
              k.value && G.value.length && N.value ? (e.openBlock(), e.createElementBlock("ul", Xd, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(G.value, (j) => (e.openBlock(), e.createElementBlock(
                    "li",
                    { key: j },
                    e.toDisplayString(j),
                    1
                    /* TEXT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              k.value ? (e.openBlock(), e.createElementBlock("div", Zd, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  "data-test": "mm-plan-add",
                  onClick: q[9] || (q[9] = (j) => ae(oe.value && oe.value !== "-" ? oe.value : ""))
                }, [
                  q[24] || (q[24] = e.createElementVNode(
                    "i",
                    { class: "ri-add-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(V.$t("添加任务")),
                    1
                    /* TEXT */
                  )
                ]),
                q[25] || (q[25] = e.createElementVNode(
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
                  disabled: !!v.value,
                  "data-test": "mm-plan-save",
                  onClick: q[10] || (q[10] = (j) => $())
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(v.value === "save" ? "ri-loader-4-line spin" : "ri-save-3-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(V.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, em)) : e.createCommentVNode("v-if", !0),
                m.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-link",
                  disabled: !!v.value,
                  onClick: h
                }, e.toDisplayString(V.$t("放弃修改")), 9, tm)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary",
                  disabled: !!v.value,
                  "data-test": "mm-plan-confirm",
                  onClick: X
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(v.value === "confirm" ? "ri-loader-4-line spin" : "ri-send-plane-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(V.$t("确认方案并下发")),
                    1
                    /* TEXT */
                  )
                ], 8, lm)
              ])) : e.createCommentVNode("v-if", !0)
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Zc,
        e.toDisplayString(V.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      _.value ? (e.openBlock(), e.createElementBlock("p", nm, [
        q[26] || (q[26] = e.createElementVNode(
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
}), om = /* @__PURE__ */ pe(am, [["__scopeId", "data-v-0710b820"]]), sm = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, rm = {
  key: 0,
  class: "ss-note danger"
}, im = {
  key: 1,
  class: "ss-note"
}, cm = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, dm = { class: "mm-dt__titlerow" }, mm = { class: "mm-steps" }, um = ["data-test"], pm = {
  key: 0,
  class: "mm-dt__procline"
}, vm = { class: "mm-dt__procbar" }, km = { class: "mm-dt__inforow" }, gm = { class: "mm-dt__info" }, ym = { key: 0 }, fm = {
  class: "mm-dt__people",
  "data-test": "mm-meeting-attendees"
}, $m = { class: "mm-dt__plabel" }, Nm = { key: 0 }, Em = ["aria-label"], Vm = ["title"], hm = ["title"], bm = {
  key: 0,
  class: "ss-note warn"
}, _m = { class: "mm-banner__icon" }, Bm = { class: "mm-banner__text" }, wm = { key: 0 }, Sm = {
  key: 0,
  class: "mm-banner__ops"
}, Dm = ["disabled", "data-test", "onClick"], Cm = {
  key: 0,
  class: "ri-loader-4-line spin"
}, Tm = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, Im = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, Mm = {
  key: 5,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, Am = {
  key: 6,
  class: "ss-note",
  role: "status",
  "aria-live": "polite",
  "data-test": "mm-busy-note"
}, zm = {
  key: 7,
  class: "ss-note danger"
}, jm = {
  class: "mm-dt__tabs",
  role: "tablist"
}, Lm = ["aria-selected", "data-test", "onClick"], Fm = {
  key: 0,
  class: "mm-dt__extra"
}, Om = { class: "mm-dt__grid" }, Pm = { class: "mm-dt__main" }, Um = { class: "mm-dt__sub" }, Rm = {
  key: 0,
  class: "ss-muted"
}, qm = {
  key: 0,
  class: "mm-dt__empty"
}, Hm = {
  key: 1,
  class: "ss-table-wrap"
}, Km = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, Wm = { class: "num" }, Gm = ["data-test"], xm = { class: "mm-person" }, Ym = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, Jm = { class: "num" }, Qm = ["title"], Xm = {
  key: 1,
  class: "ss-chip ok"
}, Zm = ["title"], eu = {
  key: 3,
  class: "ss-chip warn"
}, tu = {
  key: 4,
  class: "mm-dt__note"
}, lu = {
  key: 5,
  class: "mm-dt__note"
}, nu = {
  key: 6,
  class: "mm-dt__proxy"
}, au = ["disabled", "data-test", "onClick"], ou = ["disabled", "data-test", "onClick"], su = {
  key: 2,
  class: "ss-muted"
}, ru = { class: "mm-dt__sub mm-dt__sub--gap" }, iu = {
  key: 3,
  class: "mm-dt__empty"
}, cu = { class: "mm-dt__sub" }, du = ["disabled"], mu = ["disabled"], uu = ["disabled", "title"], pu = {
  key: 0,
  class: "mm-dt__empty"
}, vu = {
  key: 1,
  class: "ss-table-wrap"
}, ku = { class: "ss-table" }, gu = { class: "num" }, yu = { class: "num" }, fu = ["disabled", "data-test", "onClick"], $u = {
  key: 1,
  class: "ss-muted"
}, Nu = { class: "mm-dt__sub" }, Eu = {
  key: 0,
  class: "ss-muted"
}, Vu = ["disabled"], hu = {
  key: 2,
  class: "ss-note danger"
}, bu = {
  key: 3,
  class: "mm-dt__empty"
}, _u = {
  key: 4,
  class: "mm-log"
}, Bu = {
  key: 0,
  class: "mm-dt__empty"
}, wu = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, Su = ["onClick"], Du = { class: "mm-tasks__main" }, Cu = { class: "mm-tasks__bar" }, Tu = { class: "mm-tasks__pct" }, Iu = {
  key: 0,
  class: "ss-chip bad"
}, ml = 12, Mu = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingDetail",
  props: {
    meetingId: {},
    focus: {}
  },
  emits: ["changed", "role"],
  setup(l, { expose: s, emit: n }) {
    const i = l, d = n, a = $e.useNotificationStore(), c = Me.useDialog(), o = e.ref(null), m = e.ref(""), r = e.ref(""), N = {
      generate: t.t("AI 正在按纪要拆解执行方案，通常要半分钟左右"),
      approve: t.t("正在定稿并通知参会人"),
      pick: t.t("正在上传文件"),
      reprocess: t.t("正在准备重新转写"),
      retry: t.t("正在重新开始处理"),
      exportAudio: t.t("正在导出录音")
    }, y = e.ref(0);
    let v = null;
    e.watch(r, (g) => {
      if (v && clearInterval(v), v = null, y.value = 0, !g) return;
      const C = Date.now();
      v = setInterval(() => {
        y.value = Math.floor((Date.now() - C) / 1e3);
      }, 1e3);
    });
    const _ = e.computed(() => {
      const g = r.value ? N[r.value] : "";
      return g && y.value >= 2 ? t.t("{text}…已等 {n} 秒", { text: g, n: y.value }) : "";
    }), b = e.ref("minutes"), u = e.ref(""), p = e.ref(0), k = e.ref(null), H = e.ref(Date.now()), L = e.ref(0), T = e.computed(() => o.value?.meeting), M = e.computed(() => ke.value?.me?.person?.id), z = e.computed(() => ke.value?.settings?.confirmTimeoutHours ?? 24), U = e.computed(() => ql(T.value.status)), w = e.computed(() => _t[T.value.status] || "muted"), f = e.computed(() => {
      const g = T.value.status;
      return g === "pending_confirm" && o.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: o.value.confirm.done, b: o.value.confirm.total }) : Tt[g];
    }), E = e.computed(() => k.value?.stage || T.value.process?.stage || "extract"), h = e.computed(() => Math.max(0, Math.min(100, Math.round(k.value?.progress ?? T.value.process?.progress ?? 0)))), A = e.computed(() => T.value.confirmations.find((g) => g.personId === M.value)), K = e.computed(() => T.value.files.some((g) => (g.kind === "audio" || g.kind === "video") && !!g.path)), Y = e.computed(() => !!o.value?.my.isHost && o.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(T.value.status) && K.value), G = (g) => g && o.value?.names[g]?.name || "", I = e.computed(() => {
      const g = [...new Set(T.value.files.map((C) => C.kind))].map((C) => Xt[C]).join(" / ");
      return g ? `${jt[T.value.source]} ${g}` : jt[T.value.source];
    }), S = e.computed(() => {
      const g = T.value.attendeeIds;
      return [...g.filter((C) => C === T.value.hostId), ...g.filter((C) => C !== T.value.hostId)];
    }), J = e.computed(() => S.value.length > ml ? S.value.slice(0, ml - 1) : S.value), ae = e.computed(() => S.value.slice(J.value.length)), oe = e.computed(() => {
      const g = o.value?.confirm;
      return g?.total ? g.done >= g.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: g.done, b: g.total }) : "";
    });
    function ie(g) {
      return !!o.value?.my.isHost && o.value.projectStatus === "active" && T.value.status === "pending_confirm" && g.status === "pending" && !!o.value.names[g.personId]?.left;
    }
    const ee = e.computed(() => {
      const g = o.value;
      if (!g?.my.isHost || g.projectStatus !== "active" || g.meeting.status !== "pending_confirm") return "";
      const C = g.meeting.confirmations.filter((x) => x.status === "pending" && g.names[x.personId]?.left).map((x) => G(x.personId));
      return C.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: C.join(t.t("、")) }) : "";
    }), F = e.computed(() => {
      const g = o.value, C = g?.disputes || 0;
      return !C || !g ? "" : g.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: C }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: C });
    }), ce = e.computed(() => {
      const g = o.value?.meeting.process;
      return !g?.restoredAt || o.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: he(g.error, t.t("未知原因")) });
    });
    function $(g) {
      return T.value.segments.filter((C) => Ye(T.value, C.speakerLabel) === g).length;
    }
    function X(g) {
      return g.objection ? "warn" : g.status === "done" ? "ok" : g.status === "cancelled" ? "muted" : g.status === "to_accept" ? "brand" : "muted";
    }
    const V = e.computed(() => {
      if (!o.value) return [];
      const g = o.value.confirm, C = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: g?.total ? `${g.done}/${g.total}` : "" },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (T.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(T.value.status)) && C.push({ key: "plan", title: t.t("执行方案") }), (T.value.status === "dispatched" || o.value?.tasks.length) && C.push({ key: "tasks", title: t.t("关联任务"), extra: o.value?.tasks.length ? String(o.value.tasks.length) : "" }), C;
    });
    e.watch(V, (g) => {
      g.length && !g.some((C) => C.key === b.value) && (b.value = "minutes");
    });
    const q = e.ref(!1), j = e.computed(() => !!o.value && o.value.my.isHost && o.value.projectStatus === "active" && (o.value.meeting.status === "pending_confirm" || o.value.meeting.status === "pending_review"));
    e.watch(() => o.value?.meeting.status, (g, C) => {
      !q.value || !C || g === C || (C === "pending_assign" || !(g === "pending_confirm" || g === "pending_review")) && (q.value = !1);
    }), e.watch(() => i.meetingId, () => {
      q.value = !1;
    });
    const D = e.computed(() => {
      const g = B.value;
      return !g || !j.value ? g : { ...g, actions: [...g.actions, { key: "openSpeakers", label: t.t("更正发言人"), kind: "plain" }] };
    }), B = e.computed(() => {
      const g = o.value;
      if (!g) return null;
      const C = g.meeting, x = g.my, ue = G(C.hostId), De = g.projectStatus !== "active", O = (de, ve, Ve = "primary") => De ? [] : [{ key: de, label: ve, kind: Ve }], Z = (de, ve) => ({ tone: "muted", icon: "ri-time-line", title: de, desc: ve, actions: [] });
      switch (C.status) {
        case "pending_upload":
          return x.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: O("pick", t.t("选择文件")) } : Z(t.t("等待主持人 {name} 上传会议文件", { name: ue }));
        case "processing": {
          const de = g.queue?.ahead || 0, ve = x.isHost && g.can?.cancel ? O("cancel", t.t("取消处理"), "plain") : [];
          return C.process?.queued || de > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, de) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: ve } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: ot[E.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: ve };
        }
        case "failed":
          return x.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: he(C.process?.error), actions: O("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: ue }), desc: he(C.process?.error), actions: [] };
        case "pending_assign": {
          const de = C.speakers.filter((ve) => !ve.personId && !ve.kind).length;
          return x.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: de }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: O("openSpeakers", t.t("指认发言人")) } : Z(t.t("等待主持人 {name} 指认发言人", { name: ue }));
        }
        case "pending_confirm": {
          const de = g.confirm;
          if (A.value?.status === "pending") {
            const ve = C.segments.filter((qe) => x.myLabels.includes(qe.speakerLabel) || Ye(C, qe.speakerLabel) === M.value).length, Ve = A.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: A.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: Ve ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: ve }), desc: Ve || t.t("在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」"), actions: O("confirm", t.t("确认我的发言")) };
          }
          return A.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: de.done, b: de.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: de.done, b: de.total }), desc: x.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: b.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return x.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: g.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: O("approve", t.t("审核通过")) } : Z(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: ue }));
        case "finalized":
          return x.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: C.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: C.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: De ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : Z(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: ue }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: C.finalizedAt ? t.t("纪要于 {t} 定稿", { t: Pe(C.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return x.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: b.value === "plan" ? [] : O("goPlan", t.t("去指定")) } : Z(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: ue }));
        case "plan_confirm":
          return x.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: b.value === "plan" ? [] : O("goPlan", t.t("去确认方案")) } : Z(t.t("等待任务负责人 {name} 确认方案", { name: (C.plan?.ownerIds?.length ? C.plan.ownerIds : C.plan?.ownerId ? [C.plan.ownerId] : []).map((de) => G(de)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: g.tasks.length || C.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: b.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function W() {
      const g = i.meetingId;
      try {
        const C = await ne("meeting.get", { id: g });
        if (g !== i.meetingId) return;
        o.value = C, m.value = "", C?.meeting?.status !== "processing" && (k.value = null);
      } catch (C) {
        m.value = re.errorMessage(C);
      }
    }
    function se() {
      W(), d("changed");
    }
    let me = null;
    function ye() {
      me && clearTimeout(me), me = setTimeout(() => {
        me = null, W();
      }, 300);
    }
    async function be(g) {
      if (!(!o.value || r.value)) {
        r.value = "exportAudio", m.value = "";
        try {
          const C = await ne("meeting.exportAudio", { id: o.value.meeting.id, ...g ? { fileId: g } : {} });
          C && a.success(t.t("已导出：{name}", { name: C.name }));
        } catch (C) {
          m.value = re.errorMessage(C), a.error(re.errorMessage(C));
        } finally {
          r.value = "";
        }
      }
    }
    async function Ee(g) {
      r.value = "approve", m.value = "", b.value = "minutes";
      try {
        const C = await ne("meeting.minutes.reorganize", { id: g });
        a.success(C?.note || t.t("纪要已重新整理，请核对后再审核通过")), await W(), d("changed");
      } catch (C) {
        m.value = re.errorMessage(C), a.error(re.errorMessage(C));
      } finally {
        r.value = "";
      }
    }
    async function Se(g) {
      if (g === "goPlan") {
        b.value = "plan";
        return;
      }
      if (g === "goTasks") {
        b.value = "tasks";
        return;
      }
      if (g === "openSpeakers") {
        q.value = !0;
        return;
      }
      if (g === "goConfirm") {
        Be("confirm");
        return;
      }
      if (!o.value || r.value) return;
      const C = o.value.meeting.id, x = o.value.my.confirmRev;
      if (g === "approve") {
        if (o.value.meeting.minutesStale) {
          const ue = await To();
          if (ue === null) return;
          if (ue === "reorganize") {
            await Ee(C);
            return;
          }
        } else if (!await He(t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) return;
      }
      if (!(g === "none" && !await He(t.t("确定无需生成任务？会议将直接结束。"))) && !(g === "reprocess" && !await He(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(g === "cancel" && !await He(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        r.value = g, m.value = "";
        try {
          g === "pick" ? await ne("meeting.pickFiles", { id: C }) && a.success(t.t("文件已上传，开始处理")) : g === "retry" ? await ne("meeting.retry", { id: C }) : g === "reprocess" ? (await ne("meeting.reprocess", { id: C }), a.success(t.t("已开始重新转写"))) : g === "cancel" ? (await ne("meeting.process.cancel", { id: C }), a.success(t.t("已取消处理"))) : g === "confirm" ? (await ne("meeting.confirm", { id: C, ...typeof x == "number" ? { rev: x } : {} }), a.success(t.t("已确认你的发言"))) : g === "approve" ? (await ne("meeting.review.approve", { id: C }), a.success(t.t("纪要已定稿，已通知参会人"))) : g === "generate" ? (await ne("meeting.decide", { id: C, decision: "generate" }), a.success(t.t("执行方案已生成，下一步指定任务负责人")), b.value = "plan") : g === "none" && await ne("meeting.decide", { id: C, decision: "none" }), await W(), d("changed");
        } catch (ue) {
          if (m.value = re.errorMessage(ue), a.error(re.errorMessage(ue)), g === "confirm") {
            const De = re.errorMessage(ue);
            W().then(() => {
              m.value = De;
            });
          }
        } finally {
          r.value = "";
        }
      }
    }
    async function ge(g, C) {
      if (!o.value || r.value) return;
      const x = G(g), ue = await c.prompt({
        title: C === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: C === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: x }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: x }),
        confirmLabel: C === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (ue !== null) {
        r.value = "proxy", m.value = "";
        try {
          await ne("meeting.confirm.proxy", { id: o.value.meeting.id, personId: g, mode: C, note: ue.trim() }), a.success(C === "skip" ? t.t("已跳过 {name}", { name: x }) : t.t("已代 {name} 确认", { name: x })), await W(), d("changed");
        } catch (De) {
          m.value = re.errorMessage(De);
        } finally {
          r.value = "";
        }
      }
    }
    let Te = !1, Ie = !1;
    e.watch(() => i.focus?.seq, () => {
      const g = i.focus;
      if (!g) return;
      const C = ["minutes", "confirm", "files", "plan", "tasks"], x = (De) => De === "transcript" ? "confirm" : De && C.includes(De) ? De : null, ue = x(g.tab) ?? x(g.anchor);
      ue && (b.value = ue, Te = !0), g.anchor && !x(g.anchor) && (b.value = "confirm", Te = !0, u.value = g.anchor, p.value = g.seq);
    }, { immediate: !0 }), e.watch(o, (g) => {
      !g || Ie || (Ie = !0, !Te && (b.value = g.meeting.status === "pending_confirm" && A.value?.status === "pending" ? "confirm" : "minutes"));
    }), e.watch(() => i.meetingId, () => {
      Ie = !1, Te = !1;
    });
    function Be(g) {
      b.value = g, Te = !0;
    }
    e.watch(() => rn(o.value, M.value), (g) => {
      g && d("role", g);
    }, { immediate: !0 });
    let we = null;
    e.watch(() => o.value?.meeting.status === "processing", (g) => {
      g && !we && (we = setInterval(() => {
        H.value = Date.now();
      }, 1e3)), !g && we && (clearInterval(we), we = null);
    }, { immediate: !0 });
    let R = null;
    return e.onMounted(() => {
      W(), R = Re((g) => {
        if (g?.type === "changed") {
          (g.scope === "all" || g.scope === "meeting" && (!g.id || g.id === i.meetingId)) && ye();
          return;
        }
        g?.type !== "process" || g.meetingId !== i.meetingId || (k.value = { stage: g.stage, progress: g.progress, text: g.text, at: Date.now() }, H.value = Date.now(), (g.stage === "done" || o.value && o.value.meeting.status !== "processing") && W());
      });
    }), e.onBeforeUnmount(() => {
      R?.(), me && clearTimeout(me), we && clearInterval(we), v && clearInterval(v);
    }), s({ refresh: W }), (g, C) => (e.openBlock(), e.createElementBlock("section", sm, [
      m.value && !o.value ? (e.openBlock(), e.createElementBlock("p", rm, [
        C[8] || (C[8] = e.createElementVNode(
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
            onClick: W
          },
          e.toDisplayString(g.$t("重试")),
          1
          /* TEXT */
        )
      ])) : o.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", im, [
        C[9] || (C[9] = e.createElementVNode(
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
          e.createElementVNode("div", cm, [
            e.createElementVNode("div", dm, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(T.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["ss-chip", w.value]),
                  "data-test": "mm-meeting-status"
                },
                e.toDisplayString(f.value),
                3
                /* TEXT, CLASS */
              ),
              C[11] || (C[11] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("ol", mm, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(gl), (x, ue) => (e.openBlock(), e.createElementBlock("li", {
                    key: x.key,
                    class: e.normalizeClass({ done: ue < U.value || T.value.status === "dispatched" && ue === U.value, cur: ue === U.value && T.value.status !== "dispatched", bad: ue === U.value && T.value.status === "failed" }),
                    "data-test": `mm-step-${x.key}`
                  }, [
                    C[10] || (C[10] = e.createElementVNode(
                      "i",
                      { class: "mm-steps__dot" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(x.label),
                      1
                      /* TEXT */
                    )
                  ], 10, um))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            T.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", pm, [
              e.createElementVNode("span", vm, [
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
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(g.$t("处理中 · {stage} {p}%", { stage: e.unref(ot)[E.value], p: h.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("div", km, [
            e.createElementVNode("p", gm, [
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
                e.toDisplayString(e.unref(Pe)(T.value.time)),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.$t("主持人 {name}", { name: G(T.value.hostId) })),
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
              T.value.durationSec ? (e.openBlock(), e.createElementBlock(
                "span",
                ym,
                e.toDisplayString(e.unref(Jl)(T.value.durationSec)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 参会人（2026-12-02 从右栏挪到基本信息这一行）：主持人排第一、带圈；多了收成「+N」 "),
            e.createElementVNode("div", fm, [
              e.createElementVNode("span", $m, [
                e.createTextVNode(
                  e.toDisplayString(g.$t("参会人 {n}", { n: T.value.attendeeIds.length })),
                  1
                  /* TEXT */
                ),
                oe.value ? (e.openBlock(), e.createElementBlock(
                  "small",
                  Nm,
                  " · " + e.toDisplayString(oe.value),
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
                  e.renderList(J.value, (x) => (e.openBlock(), e.createElementBlock("span", {
                    key: x,
                    role: "listitem",
                    class: e.normalizeClass(["mm-av sm", { host: x === T.value.hostId }]),
                    style: e.normalizeStyle({ background: e.unref(fe)(G(x)).color }),
                    title: x === T.value.hostId ? g.$t("{name}（主持人）", { name: G(x) }) : G(x)
                  }, e.toDisplayString(e.unref(fe)(G(x)).text), 15, Vm))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                ae.value.length ? (e.openBlock(), e.createElementBlock("span", {
                  key: 0,
                  role: "listitem",
                  class: "mm-av sm more",
                  title: ae.value.map((x) => G(x)).join(e.unref(t.t)("、")),
                  "data-test": "mm-meeting-attendees-more"
                }, "+" + e.toDisplayString(ae.value.length), 9, hm)) : e.createCommentVNode("v-if", !0)
              ], 8, Em)
            ])
          ]),
          o.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", bm, [
            C[12] || (C[12] = e.createElementVNode(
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
          D.value ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              class: e.normalizeClass(["mm-banner", D.value.tone]),
              "data-test": "mm-meeting-banner"
            },
            [
              e.createElementVNode("span", _m, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(D.value.icon)
                  },
                  null,
                  2
                  /* CLASS */
                )
              ]),
              e.createElementVNode("div", Bm, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(D.value.title),
                  1
                  /* TEXT */
                ),
                D.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  wm,
                  e.toDisplayString(D.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              D.value.actions.length ? (e.openBlock(), e.createElementBlock("div", Sm, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(D.value.actions, (x) => (e.openBlock(), e.createElementBlock("button", {
                    key: x.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", x.kind]),
                    disabled: !!r.value,
                    "data-test": `mm-action-${x.key}`,
                    onClick: (ue) => Se(x.key)
                  }, [
                    r.value === x.key ? (e.openBlock(), e.createElementBlock("i", Cm)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(x.label),
                      1
                      /* TEXT */
                    )
                  ], 10, Dm))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 指认 / 更正发言人：从提示条右侧按钮打开的弹窗（不再内嵌在纪要内容里） "),
          q.value ? (e.openBlock(), e.createBlock(ur, {
            key: 2,
            detail: o.value,
            onChanged: se,
            onClose: C[0] || (C[0] = (x) => q.value = !1)
          }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
          ce.value ? (e.openBlock(), e.createElementBlock("p", Tm, [
            C[13] || (C[13] = e.createElementVNode(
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
          F.value ? (e.openBlock(), e.createElementBlock("p", Im, [
            C[14] || (C[14] = e.createElementVNode(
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
          ee.value ? (e.openBlock(), e.createElementBlock("p", Mm, [
            C[15] || (C[15] = e.createElementVNode(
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
            b.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: C[1] || (C[1] = (x) => Be("confirm"))
              },
              e.toDisplayString(g.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          _.value ? (e.openBlock(), e.createElementBlock("p", Am, [
            C[16] || (C[16] = e.createElementVNode(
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
          m.value ? (e.openBlock(), e.createElementBlock("p", zm, [
            C[17] || (C[17] = e.createElementVNode(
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
          e.createElementVNode("nav", jm, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(V.value, (x) => (e.openBlock(), e.createElementBlock("button", {
                key: x.key,
                type: "button",
                role: "tab",
                class: e.normalizeClass({ on: b.value === x.key }),
                "aria-selected": b.value === x.key,
                "data-test": `mm-dtab-${x.key}`,
                onClick: (ue) => Be(x.key)
              }, [
                e.createTextVNode(
                  e.toDisplayString(x.title),
                  1
                  /* TEXT */
                ),
                x.extra ? (e.openBlock(), e.createElementBlock(
                  "span",
                  Fm,
                  e.toDisplayString(x.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, Lm))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Om, [
            e.createElementVNode("div", Pm, [
              e.createCommentVNode(" 纪要内容 "),
              b.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  T.value.status === "pending_upload" || T.value.status === "processing" || T.value.status === "failed" ? (e.openBlock(), e.createBlock(ss, {
                    key: 0,
                    detail: o.value,
                    live: k.value,
                    now: H.value,
                    "wait-from": L.value,
                    onChanged: se,
                    onLog: C[2] || (C[2] = (x) => b.value = "files"),
                    onWait: C[3] || (C[3] = (x) => L.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  e.createCommentVNode(" 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） "),
                  T.value.segments.length || !["pending_upload", "processing", "failed"].includes(T.value.status) ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createVNode(Tr, {
                        detail: o.value,
                        wide: "",
                        onChanged: se
                      }, null, 8, ["detail"]),
                      e.createVNode(dl, {
                        view: "topics",
                        detail: o.value,
                        onChanged: se
                      }, null, 8, ["detail"])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                64
                /* STABLE_FRAGMENT */
              )) : b.value === "confirm" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 1 },
                [
                  e.createCommentVNode(" 发言确认 "),
                  e.createCommentVNode(" 发言确认 = 确认进度 + 发言（我的 / 全部、对照转写原文、按发言导出录音）——2026-12-02 合并了原「转写原文」页签 "),
                  e.createElementVNode("div", Um, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(g.$t("确认进度")),
                      1
                      /* TEXT */
                    ),
                    oe.value ? (e.openBlock(), e.createElementBlock(
                      "span",
                      Rm,
                      e.toDisplayString(oe.value),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  T.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", Hm, [
                    e.createElementVNode("table", Km, [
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
                            Wm,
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
                          e.renderList(T.value.confirmations, (x) => (e.openBlock(), e.createElementBlock("tr", {
                            key: x.personId,
                            "data-test": `mm-confirm-${x.personId}`
                          }, [
                            e.createElementVNode("td", null, [
                              e.createElementVNode("span", xm, [
                                e.createElementVNode(
                                  "span",
                                  {
                                    class: "mm-av sm",
                                    style: e.normalizeStyle({ background: e.unref(fe)(G(x.personId)).color })
                                  },
                                  e.toDisplayString(e.unref(fe)(G(x.personId)).text),
                                  5
                                  /* TEXT, STYLE */
                                ),
                                e.createTextVNode(
                                  e.toDisplayString(G(x.personId)),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              o.value.names[x.personId]?.left ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Ym,
                                e.toDisplayString(g.$t("已离职")),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(o.value.names[x.personId]?.deptName || "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              Jm,
                              e.toDisplayString($(x.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              x.status === "confirmed" && x.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: g.$t("{name} 于 {t} 操作", { name: G(x.proxy.by), t: e.unref(Pe)(x.proxy.at) })
                              }, e.toDisplayString(x.proxy.mode === "skip" ? g.$t("已跳过（离职）") : g.$t("主持人代确认")), 9, Qm)) : x.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Xm,
                                e.toDisplayString(g.$t("已确认")),
                                1
                                /* TEXT */
                              )) : x.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: x.returnNote || ""
                              }, e.toDisplayString(g.$t("被退回")), 9, Zm)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                eu,
                                e.toDisplayString(g.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              x.returnedAt && x.returnNote && x.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                tu,
                                e.toDisplayString(x.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              x.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                lu,
                                e.toDisplayString(x.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              ie(x) ? (e.openBlock(), e.createElementBlock("span", nu, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!r.value,
                                  "data-test": `mm-proxy-confirm-${x.personId}`,
                                  onClick: (ue) => ge(x.personId, "confirm")
                                }, e.toDisplayString(g.$t("代为确认")), 9, au),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!r.value,
                                  "data-test": `mm-proxy-skip-${x.personId}`,
                                  onClick: (ue) => ge(x.personId, "skip")
                                }, e.toDisplayString(g.$t("跳过")), 9, ou)
                              ])) : e.createCommentVNode("v-if", !0)
                            ]),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(x.confirmedAt ? e.unref(Pe)(x.confirmedAt) : "-"),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(x.remindedAt ? g.$t("已催办 {t}", { t: e.unref(Pe)(x.remindedAt) }) : "-"),
                              1
                              /* TEXT */
                            )
                          ], 8, Gm))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    qm,
                    e.toDisplayString(g.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  T.value.confirmations.length ? (e.openBlock(), e.createElementBlock(
                    "small",
                    su,
                    e.toDisplayString(g.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: z.value })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("div", ru, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(g.$t("发言")),
                      1
                      /* TEXT */
                    )
                  ]),
                  T.value.segments.length ? (e.openBlock(), e.createBlock(dl, {
                    key: 4,
                    view: "speeches",
                    detail: o.value,
                    anchor: u.value,
                    "anchor-seq": p.value,
                    onChanged: se
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    iu,
                    e.toDisplayString(g.$t("还没有转写内容")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : b.value === "files" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 2 },
                [
                  e.createCommentVNode(" 文件与处理记录 "),
                  e.createElementVNode("div", cu, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(g.$t("上传的文件")),
                      1
                      /* TEXT */
                    ),
                    C[18] || (C[18] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    o.value.my.isHost && o.value.projectStatus === "active" && (T.value.status === "pending_upload" || T.value.status === "failed") ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      onClick: C[4] || (C[4] = (x) => Se("pick"))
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
                    ], 8, du)) : e.createCommentVNode("v-if", !0),
                    K.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      "data-test": "mm-files-export-audio",
                      onClick: C[5] || (C[5] = (x) => be())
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
                    ], 8, mu)) : e.createCommentVNode("v-if", !0),
                    Y.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      "data-test": "mm-reprocess",
                      title: g.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: C[6] || (C[6] = (x) => Se("reprocess"))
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
                    ], 8, uu)) : e.createCommentVNode("v-if", !0)
                  ]),
                  T.value.files.length ? (e.openBlock(), e.createElementBlock("div", vu, [
                    e.createElementVNode("table", ku, [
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
                            gu,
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
                          e.renderList(T.value.files, (x) => (e.openBlock(), e.createElementBlock("tr", {
                            key: x.id
                          }, [
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(x.name),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Xt)[x.kind] || x.kind),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              yu,
                              e.toDisplayString(e.unref(Yl)(x.size)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              null,
                              e.toDisplayString(e.unref(Pe)(x.uploadedAt)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              x.path ? (e.openBlock(), e.createElementBlock("button", {
                                key: 0,
                                type: "button",
                                class: "ss-link",
                                disabled: !!r.value,
                                "data-test": `mm-file-export-${x.id}`,
                                onClick: (ue) => be(x.id)
                              }, e.toDisplayString(g.$t("导出")), 9, fu)) : (e.openBlock(), e.createElementBlock("span", $u, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    pu,
                    e.toDisplayString(g.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", Nu, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(g.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    T.value.process ? (e.openBlock(), e.createElementBlock("span", Eu, [
                      e.createTextVNode(
                        e.toDisplayString(g.$t("{stage} · {p}%", { stage: e.unref(ot)[T.value.process.stage], p: Math.round(T.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      T.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(g.$t("完成于 {t}", { t: e.unref(Pe)(T.value.process.finishedAt) })),
                            1
                            /* TEXT */
                          )
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : e.createCommentVNode("v-if", !0)
                    ])) : e.createCommentVNode("v-if", !0),
                    C[19] || (C[19] = e.createElementVNode(
                      "span",
                      { class: "mm-grow" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    o.value.my.isHost && o.value.projectStatus === "active" && T.value.status === "failed" ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm primary",
                      disabled: !!r.value,
                      "data-test": "mm-files-retry",
                      onClick: C[7] || (C[7] = (x) => Se("retry"))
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
                    ], 8, Vu)) : e.createCommentVNode("v-if", !0)
                  ]),
                  T.value.process?.error ? (e.openBlock(), e.createElementBlock("p", hu, [
                    C[20] || (C[20] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(he)(T.value.process.error, g.$t("处理失败"))),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  T.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", _u, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(T.value.process.log, (x, ue) => (e.openBlock(), e.createElementBlock("li", { key: ue }, [
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(Pe)(x.at)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(x.text),
                          1
                          /* TEXT */
                        )
                      ]))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    bu,
                    e.toDisplayString(g.$t("还没有处理记录")),
                    1
                    /* TEXT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : b.value === "plan" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                [
                  e.createCommentVNode(" 执行方案 "),
                  e.createVNode(om, {
                    detail: o.value,
                    onChanged: se
                  }, null, 8, ["detail"])
                ],
                2112
                /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
              )) : b.value === "tasks" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 4 },
                [
                  e.createCommentVNode(" 关联任务 "),
                  o.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", wu, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o.value.tasks, (x) => (e.openBlock(), e.createElementBlock("li", {
                        key: x.id,
                        onClick: (ue) => e.unref(Ce)({ kind: "task", id: x.id })
                      }, [
                        e.createElementVNode("div", Du, [
                          e.createElementVNode(
                            "strong",
                            null,
                            e.toDisplayString(x.title),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(x.deptName) + " · " + e.toDisplayString(x.assigneeName) + " · " + e.toDisplayString(g.$t("截止 {d}", { d: x.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", Cu, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass({ bad: x.overdue }),
                              style: e.normalizeStyle({ width: `${Math.max(0, Math.min(100, x.percent || 0))}%` })
                            },
                            null,
                            6
                            /* CLASS, STYLE */
                          )
                        ]),
                        e.createElementVNode(
                          "small",
                          Tu,
                          e.toDisplayString(Math.round(x.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        x.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          Iu,
                          e.toDisplayString(g.$t("逾期 {n} 天", { n: x.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", X(x)])
                          },
                          e.toDisplayString(e.unref(yl)(x.objection) || e.unref(st)[x.status]),
                          3
                          /* TEXT, CLASS */
                        ),
                        C[21] || (C[21] = e.createElementVNode(
                          "i",
                          {
                            class: "ri-arrow-right-s-line",
                            "aria-hidden": "true"
                          },
                          null,
                          -1
                          /* CACHED */
                        ))
                      ], 8, Su))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Bu,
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
}), Au = /* @__PURE__ */ pe(Mu, [["__scopeId", "data-v-6d1a258d"]]), zu = ["aria-label"], ju = { class: "mm-cd" }, Lu = { class: "mm-cd__head" }, Fu = ["title"], Ou = { class: "mm-cd__body" }, Pu = {
  key: 0,
  class: "ss-note danger"
}, Uu = {
  key: 1,
  class: "ss-note warn"
}, Ru = { class: "ss-field" }, qu = { value: "" }, Hu = ["value"], Ku = { class: "ss-field" }, Wu = ["placeholder"], Gu = { class: "mm-cd__row" }, xu = { class: "ss-field" }, Yu = { class: "ss-field" }, Ju = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, Qu = ["aria-checked", "data-test", "onClick"], Xu = { class: "ss-field" }, Zu = { class: "ss-muted" }, ep = { class: "ss-field" }, tp = { class: "ss-muted" }, lp = {
  key: 0,
  class: "mm-cd__chips"
}, np = ["title", "onClick"], ap = { class: "mm-cd__picker" }, op = { class: "mm-cd__search" }, sp = ["placeholder"], rp = { class: "mm-cd__groups" }, ip = { class: "mm-cd__ghead" }, cp = ["onClick"], dp = ["data-test"], mp = ["checked", "disabled", "onChange"], up = {
  key: 0,
  class: "mm-cd__none"
}, pp = { class: "ss-muted" }, vp = {
  key: 2,
  class: "ss-note danger"
}, kp = { class: "mm-cd__foot" }, gp = { class: "ss-muted" }, yp = ["disabled"], fp = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = ["offline", "tencent", "zoom"], a = $e.useNotificationStore(), c = e.ref([]), o = e.ref({ depts: [], people: [] }), m = e.ref(!1), r = e.ref(""), N = e.ref(""), y = e.ref(!1), v = e.ref(""), _ = e.ref(/* @__PURE__ */ new Set());
    function b() {
      const w = /* @__PURE__ */ new Date();
      return w.setMinutes(0, 0, 0), w.setHours(w.getHours() + 1), w.getTime();
    }
    const u = e.reactive({
      projectId: n.projectId || "",
      title: "",
      time: Gl(b()),
      source: "offline",
      hostId: ke.value?.me?.person?.id || ""
    }), p = e.computed(() => Nl(o.value, v.value)), k = e.computed(() => {
      const w = new Set(_.value);
      return u.hostId && w.add(u.hostId), o.value.people.filter((f) => w.has(f.id));
    }), H = e.computed(() => k.value.length);
    function L(w) {
      if (w === u.hostId) return;
      const f = new Set(_.value);
      f.has(w) ? f.delete(w) : f.add(w), _.value = f;
    }
    function T(w) {
      const f = new Set(_.value), E = w.every((h) => f.has(h.id));
      for (const h of w)
        h.id !== u.hostId && (E ? f.delete(h.id) : f.add(h.id));
      _.value = f;
    }
    function M() {
      y.value || i("close");
    }
    function z(w) {
      w.key === "Escape" && M();
    }
    async function U() {
      if (y.value) return;
      N.value = "";
      const w = xl(u.time);
      if (!u.projectId) {
        N.value = t.t("请选择所属项目");
        return;
      }
      if (!u.title.trim()) {
        N.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(w)) {
        N.value = t.t("请填写会议时间");
        return;
      }
      if (!u.hostId) {
        N.value = t.t("请选择主持人");
        return;
      }
      const f = [.../* @__PURE__ */ new Set([u.hostId, ..._.value])];
      if (f.length < 2) {
        N.value = t.t("请至少再选一位参会人");
        return;
      }
      y.value = !0;
      try {
        const E = await ne("meeting.create", {
          projectId: u.projectId,
          title: u.title.trim(),
          time: w,
          source: u.source,
          hostId: u.hostId,
          attendeeIds: f
        });
        a.success(t.t("会议已创建，下一步上传会议文件")), i("created", E.id);
      } catch (E) {
        N.value = re.errorMessage(E);
      } finally {
        y.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", z);
      try {
        const [w, f] = await Promise.all([
          ne("project.list", { status: "active" }),
          Je()
        ]);
        c.value = (Array.isArray(w) ? w : []).filter((E) => !E.status || E.status === "active"), o.value = f, !u.projectId && c.value.length === 1 && (u.projectId = c.value[0].id);
      } catch (w) {
        r.value = re.errorMessage(w);
      } finally {
        m.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", z)), (w, f) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": w.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(M, ["self"])
      }, [
        e.createElementVNode("section", ju, [
          e.createElementVNode("header", Lu, [
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(w.$t("创建会议")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-cd__x",
              title: w.$t("关闭"),
              onClick: M
            }, [...f[5] || (f[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Fu)
          ]),
          e.createElementVNode("div", Ou, [
            r.value ? (e.openBlock(), e.createElementBlock("p", Pu, [
              f[6] || (f[6] = e.createElementVNode(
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
            ])) : m.value && !c.value.length ? (e.openBlock(), e.createElementBlock("p", Uu, [
              f[7] || (f[7] = e.createElementVNode(
                "i",
                { class: "ri-information-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(w.$t("没有进行中的项目：先在「项目」里新建项目（结项中、已归档的项目不能新建会议）。")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", Ru, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(w.$t("所属项目")) + " ",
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
                  "onUpdate:modelValue": f[0] || (f[0] = (E) => u.projectId = E),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    qu,
                    e.toDisplayString(w.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (E) => (e.openBlock(), e.createElementBlock("option", {
                      key: E.id,
                      value: E.id
                    }, e.toDisplayString(E.name), 9, Hu))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                512
                /* NEED_PATCH */
              ), [
                [e.vModelSelect, u.projectId]
              ])
            ]),
            e.createElementVNode("label", Ku, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(w.$t("会议主题")) + " ",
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
                "onUpdate:modelValue": f[1] || (f[1] = (E) => u.title = E),
                type: "text",
                maxlength: "80",
                placeholder: w.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, Wu), [
                [e.vModelText, u.title]
              ])
            ]),
            e.createElementVNode("div", Gu, [
              e.createElementVNode("label", xu, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(w.$t("会议时间")) + " ",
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
                    "onUpdate:modelValue": f[2] || (f[2] = (E) => u.time = E),
                    type: "datetime-local",
                    "data-test": "mm-create-time"
                  },
                  null,
                  512
                  /* NEED_PATCH */
                ), [
                  [e.vModelText, u.time]
                ])
              ]),
              e.createElementVNode("div", Yu, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(w.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Ju, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(d, (E) => e.createElementVNode("button", {
                      key: E,
                      type: "button",
                      role: "radio",
                      "aria-checked": u.source === E,
                      class: e.normalizeClass({ on: u.source === E }),
                      "data-test": `mm-create-source-${E}`,
                      onClick: (h) => u.source = E
                    }, e.toDisplayString(e.unref(jt)[E]), 11, Qu)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", Xu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(w.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  Zu,
                  e.toDisplayString(w.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(vt, {
                modelValue: u.hostId,
                "onUpdate:modelValue": f[3] || (f[3] = (E) => u.hostId = E),
                people: o.value,
                "aria-label": w.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", ep, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(w.$t("参会人")) + " ",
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
                  tp,
                  e.toDisplayString(w.$t("已选 {n} 人（主持人自动参会）", { n: H.value })),
                  1
                  /* TEXT */
                )
              ]),
              k.value.length ? (e.openBlock(), e.createElementBlock("div", lp, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(k.value, (E) => (e.openBlock(), e.createElementBlock("span", {
                    key: E.id,
                    class: "mm-cd__chip"
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(E.name) + " ",
                      1
                      /* TEXT */
                    ),
                    E.id !== u.hostId ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      title: w.$t("移除"),
                      onClick: (h) => L(E.id)
                    }, [...f[12] || (f[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, np)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", ap, [
                e.createElementVNode("label", op, [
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
                    "onUpdate:modelValue": f[4] || (f[4] = (E) => v.value = E),
                    type: "search",
                    placeholder: w.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, sp), [
                    [e.vModelText, v.value]
                  ])
                ]),
                e.createElementVNode("div", rp, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p.value, (E) => (e.openBlock(), e.createElementBlock("div", {
                      key: E.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", ip, [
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
                          onClick: (h) => T(E.people)
                        }, e.toDisplayString(E.people.every((h) => _.value.has(h.id)) ? w.$t("取消全选") : w.$t("全选")), 9, cp)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(E.people, (h) => (e.openBlock(), e.createElementBlock("label", {
                          key: h.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${h.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: _.value.has(h.id) || h.id === u.hostId,
                            disabled: h.id === u.hostId,
                            onChange: (A) => L(h.id)
                          }, null, 40, mp),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(fe)(h.name).color })
                            },
                            e.toDisplayString(e.unref(fe)(h.name).text),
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
                        ], 8, dp))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  m.value && !p.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    up,
                    e.toDisplayString(v.value.trim() ? w.$t("没有找到这个人") : w.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", pp, [
                f[15] || (f[15] = e.createElementVNode(
                  "i",
                  { class: "ri-information-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  " " + e.toDisplayString(w.$t("找不到人员请联系管理员同步通讯录")),
                  1
                  /* TEXT */
                )
              ])
            ]),
            N.value ? (e.openBlock(), e.createElementBlock("p", vp, [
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
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("footer", kp, [
            e.createElementVNode(
              "span",
              gp,
              e.toDisplayString(w.$t("创建后在会议详情里上传录音、录屏或文字记录")),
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
                onClick: M
              },
              e.toDisplayString(w.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: y.value,
              "data-test": "mm-create-submit",
              onClick: U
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
                e.toDisplayString(w.$t("创建会议")),
                1
                /* TEXT */
              )
            ], 8, yp)
          ])
        ])
      ], 8, zu)
    ]));
  }
}), $p = /* @__PURE__ */ pe(fp, [["__scopeId", "data-v-020d76f8"]]), Np = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, Ep = { class: "mm-meetings__head" }, Vp = { class: "mm-search" }, hp = ["placeholder"], bp = {
  key: 0,
  class: "ss-note danger"
}, _p = {
  class: "mm-mlist",
  "data-test": "mm-meeting-list-pane"
}, Bp = { class: "mm-chips" }, wp = ["data-test", "onClick"], Sp = {
  key: 0,
  class: "mm-mlist__state"
}, Dp = {
  key: 1,
  class: "mm-mlist__empty"
}, Cp = {
  key: 0,
  class: "mm-mlist__group"
}, Tp = ["data-test", "onClick", "onKeydown"], Ip = { class: "mm-mcard__title" }, Mp = { class: "mm-mcard__name" }, Ap = ["title"], zp = ["disabled", "title", "aria-label", "data-test", "onClick"], jp = { class: "mm-mcard__meta" }, Lp = {
  key: 1,
  class: "mm-placeholder"
}, Fp = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], d = n, a = $e.useNotificationStore(), c = e.ref("all"), o = e.ref(""), m = e.ref(!1), r = e.ref(""), N = e.ref(""), y = e.ref(!1), v = e.ref(At.value), _ = e.ref(null), b = e.ref(null), u = e.reactive({ all: [], todo: [], processing: [], final: [] }), p = e.ref(null), { paneStyle: k } = El(p), H = e.computed(() => ({ all: u.all.length, todo: u.todo.length, processing: u.processing.length, final: u.final.length })), L = e.computed(() => u[c.value]), T = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: L.value.filter((Y) => Y.needsMe) },
      { key: "other", title: t.t("其他"), items: L.value.filter((Y) => !Y.needsMe) }
    ]);
    let M = 0, z = "";
    async function U() {
      const Y = ++M;
      m.value = !0;
      try {
        const G = o.value.trim(), I = await Promise.all(i.map((J) => ne("meeting.list", { filter: J.key, ...G ? { q: G } : {} })));
        if (Y !== M) return;
        i.forEach((J, ae) => {
          u[J.key] = Array.isArray(I[ae]) ? I[ae] : [];
        }), N.value = "";
        const S = !u.all.some((J) => J.id === v.value) && !G && v.value !== z;
        if (!v.value || S) {
          const J = u.all.find((ae) => ae.needsMe) || u.all[0];
          J ? f(J.id) : v.value = "";
        }
      } catch (G) {
        Y === M && (N.value = re.errorMessage(G));
      } finally {
        Y === M && (m.value = !1);
      }
    }
    async function w() {
      await Promise.all([U(), b.value?.refresh?.()]);
    }
    function f(Y) {
      Y !== v.value && (_.value = null), v.value = Y, At.value = Y;
    }
    e.watch(v, (Y) => {
      Y || d("role", "");
    });
    function E(Y) {
      y.value = !1, c.value = "all", o.value = "", f(Y), U();
    }
    async function h(Y) {
      if (r.value) return;
      const G = Y.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: Y.title, n: Y.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: Y.title });
      if (await He(G, { danger: !0, okText: t.t("删除") })) {
        r.value = Y.id;
        try {
          await ne("meeting.delete", { id: Y.id }), v.value === Y.id && (v.value = "", At.value = ""), z === Y.id && (z = ""), a.success(t.t("已删除会议")), await Promise.all([U(), _e().catch(() => {
          })]);
        } catch (I) {
          const S = re.errorMessage(I);
          N.value = S, a.error(S);
        } finally {
          r.value = "";
        }
      }
    }
    function A() {
      const Y = Oe.value;
      Y.tab !== "meetings" || !Y.link || Y.link.kind !== "meeting" && Y.link.kind !== "meeting_plan" || (u.all.some((G) => G.id === Y.link.id) || (c.value = "all", o.value = ""), z = Y.link.id, f(Y.link.id), _.value = { tab: Y.link.kind === "meeting_plan" ? "plan" : void 0, anchor: Y.link.anchor, seq: Y.seq });
    }
    e.watch(() => Oe.value.seq, A);
    let K = null;
    return e.watch(o, () => {
      K && clearTimeout(K), K = setTimeout(() => {
        K = null, U();
      }, 250);
    }), e.onMounted(() => {
      A(), Qt.value && (Qt.value = !1, y.value = !0), U();
    }), e.onBeforeUnmount(() => {
      K && clearTimeout(K);
    }), s({ refresh: w }), (Y, G) => (e.openBlock(), e.createElementBlock("div", Np, [
      e.createElementVNode("header", Ep, [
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
        e.createElementVNode("label", Vp, [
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
            "onUpdate:modelValue": G[0] || (G[0] = (I) => o.value = I),
            type: "search",
            placeholder: Y.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, hp), [
            [e.vModelText, o.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: G[1] || (G[1] = (I) => y.value = !0)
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
      N.value ? (e.openBlock(), e.createElementBlock("p", bp, [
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
          e.toDisplayString(N.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: w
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
          ref: p,
          class: "mm-meetings__grid",
          style: e.normalizeStyle(e.unref(k))
        },
        [
          e.createElementVNode("aside", _p, [
            e.createElementVNode("div", Bp, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (I) => e.createElementVNode("button", {
                  key: I.key,
                  type: "button",
                  class: e.normalizeClass(["mm-chip", { on: c.value === I.key }]),
                  "data-test": `mm-meeting-filter-${I.key}`,
                  onClick: (S) => c.value = I.key
                }, [
                  e.createTextVNode(
                    e.toDisplayString(I.title) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(H.value[I.key]),
                    1
                    /* TEXT */
                  )
                ], 10, wp)),
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            m.value && !u.all.length ? (e.openBlock(), e.createElementBlock("p", Sp, [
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
            ])) : L.value.length ? (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              { key: 2 },
              e.renderList(T.value, (I) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: I.key
                },
                [
                  I.items.length ? (e.openBlock(), e.createElementBlock("div", Cp, [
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
                    e.renderList(I.items, (S) => (e.openBlock(), e.createElementBlock("div", {
                      key: S.id,
                      role: "button",
                      tabindex: "0",
                      class: e.normalizeClass(["mm-mcard", { on: S.id === v.value }]),
                      "data-test": `mm-meeting-${S.id}`,
                      onClick: (J) => f(S.id),
                      onKeydown: [
                        e.withKeys(e.withModifiers((J) => f(S.id), ["self"]), ["enter"]),
                        e.withKeys(e.withModifiers((J) => f(S.id), ["self", "prevent"]), ["space"])
                      ]
                    }, [
                      e.createElementVNode("span", Ip, [
                        e.createElementVNode(
                          "span",
                          Mp,
                          e.toDisplayString(S.title),
                          1
                          /* TEXT */
                        ),
                        S.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "mm-mcard__dot",
                          title: Y.$t("需要我处理")
                        }, null, 8, Ap)) : e.createCommentVNode("v-if", !0),
                        S.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-mcard__del",
                          disabled: r.value === S.id,
                          title: Y.$t("删除会议"),
                          "aria-label": Y.$t("删除会议"),
                          "data-test": `mm-meeting-delete-${S.id}`,
                          onClick: e.withModifiers((J) => h(S), ["stop"])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(r.value === S.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, zp)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("span", jp, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(S.projectName) + " · " + e.toDisplayString(e.unref(Et)(S.time)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["mm-tag", e.unref(_t)[S.status]])
                          },
                          e.toDisplayString(S.confirmText || e.unref(Tt)[S.status]),
                          3
                          /* TEXT, CLASS */
                        )
                      ])
                    ], 42, Tp))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              ))),
              128
              /* KEYED_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock("div", Dp, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(o.value.trim() ? Y.$t("没有找到匹配的会议") : c.value === "all" ? Y.$t("还没有参加过会议") : Y.$t("这个筛选下没有会议")),
                1
                /* TEXT */
              ),
              c.value === "all" && !o.value.trim() ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: G[2] || (G[2] = (I) => y.value = !0)
                },
                e.toDisplayString(Y.$t("新建会议")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]))
          ]),
          v.value ? (e.openBlock(), e.createBlock(Au, {
            key: v.value,
            ref_key: "detailRef",
            ref: b,
            class: "mm-meetings__detail",
            "meeting-id": v.value,
            focus: _.value,
            onChanged: U,
            onRole: G[3] || (G[3] = (I) => d("role", I))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", Lp, [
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
              e.toDisplayString(u.all.length ? Y.$t("选择左侧的会议查看详情") : Y.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
              1
              /* TEXT */
            )
          ]))
        ],
        4
        /* STYLE */
      ),
      y.value ? (e.openBlock(), e.createBlock($p, {
        key: 1,
        onClose: G[4] || (G[4] = (I) => y.value = !1),
        onCreated: E
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Op = /* @__PURE__ */ pe(Fp, [["__scopeId", "data-v-b1d5d294"]]), Pp = ["title"], Up = { class: "mm-pc__name" }, Rp = { class: "mm-pc__dept" }, qp = /* @__PURE__ */ e.defineComponent({
  __name: "PersonChip",
  props: {
    name: {},
    dept: {},
    plain: { type: Boolean }
  },
  setup(l) {
    const s = l, n = e.computed(() => fe(s.name));
    return (i, d) => (e.openBlock(), e.createElementBlock("span", {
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
        Up,
        e.toDisplayString(l.name || "—"),
        1
        /* TEXT */
      ),
      l.dept ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          d[0] || (d[0] = e.createElementVNode(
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
            Rp,
            e.toDisplayString(l.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Pp));
  }
}), rt = /* @__PURE__ */ pe(qp, [["__scopeId", "data-v-4f4c03f2"]]), Hp = {
  class: "mm-tt__head",
  "data-test": "mm-tt-head"
}, Kp = { key: 0 }, Wp = {
  key: 0,
  class: "mm-tt__empty"
}, Gp = { class: "mm-tt__title" }, xp = { key: 0 }, Yp = { class: "mm-tt__prog" }, Jp = {
  key: 0,
  class: "mm-tt__ops"
}, Qp = ["data-test", "onClick"], Xp = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, d = e.computed(() => Fr(n.tasks));
    return (a, c) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        class: e.normalizeClass(["mm-tt", { ops: l.actions }])
      },
      [
        e.createCommentVNode(" 表头：各列可由调用方放筛选（任务页：任务名称 / 部门负责人 / 截止 / 状态） "),
        e.createElementVNode("div", Hp, [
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
            Kp,
            e.toDisplayString(a.$t("操作")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        d.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "p",
          Wp,
          e.toDisplayString(l.emptyText || a.$t("没有任务")),
          1
          /* TEXT */
        )),
        e.createCommentVNode(" 有操作列时整行不能再是 <button>（按钮里不能套按钮）：点行照样打开，键盘走「查看详情」 "),
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(d.value, (o) => (e.openBlock(), e.createBlock(e.resolveDynamicComponent(l.actions ? "div" : "button"), {
            key: o.id,
            type: l.actions ? void 0 : "button",
            class: e.normalizeClass(["mm-tt__row", { on: o.id === l.selectedId, ended: o.status === "done" || o.status === "cancelled" }]),
            "data-test": `mm-task-row-${o.id}`,
            onClick: (m) => i("select", o)
          }, {
            default: e.withCtx(() => [
              e.createElementVNode("span", Gp, [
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
                    xp,
                    e.toDisplayString(a.$t("逾期 {n} 天", { n: o.overdueDays })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              ),
              e.createElementVNode("span", Yp, [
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
                    class: e.normalizeClass(["mm-tag", e.unref(Vl)(o)])
                  },
                  e.toDisplayString(e.unref(Bt)(o)),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              l.actions ? (e.openBlock(), e.createElementBlock("span", Jp, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-link",
                  "data-test": `mm-task-view-${o.id}`,
                  onClick: e.withModifiers((m) => i("view", o), ["stop"])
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
                    e.toDisplayString(a.$t("查看详情")),
                    1
                    /* TEXT */
                  )
                ], 8, Qp)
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
}), Zp = /* @__PURE__ */ pe(Xp, [["__scopeId", "data-v-6cb6c005"]]), ev = ["disabled", "aria-expanded", "aria-label", "title", "data-test"], tv = { class: "mm-fm__k" }, lv = { class: "mm-fm__v" }, nv = { class: "mm-fm__k" }, av = ["data-test"], ov = ["aria-label", "dir", "data-test"], sv = {
  key: 0,
  class: "mm-fm-pop__search"
}, rv = ["placeholder", "aria-label", "data-test"], iv = ["aria-label"], cv = { key: 0 }, dv = ["aria-selected", "data-test"], mv = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, uv = ["aria-selected", "title", "data-test", "onClick"], pv = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, vv = {
  key: 1,
  class: "mm-fm-pop__none"
}, kv = 8, ft = 6, et = 8, gv = /* @__PURE__ */ e.defineComponent({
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
    const i = l, d = n, a = e.ref(!1), c = e.ref(""), o = e.ref(null), m = e.ref(null), r = e.ref(null), N = e.ref("ltr"), y = e.computed(() => i.options ? i.options.find((h) => h.id === i.modelValue) : void 0), v = e.computed(() => i.active !== void 0 ? i.active : !!i.modelValue), _ = e.computed(() => i.options ? i.modelValue ? y.value?.label ?? i.modelValue : i.allText || t.t("全部") : i.value || i.allText || t.t("全部")), b = e.computed(() => v.value ? t.t("{label}：{value}", { label: i.label, value: _.value }) : i.label), u = e.computed(() => {
      const h = i.options ?? [], A = c.value.trim();
      return A ? h.filter((K) => hl(K.label, A)) : h;
    }), p = e.computed(() => r.value ? { top: `${r.value.top}px`, left: `${r.value.left}px`, maxHeight: `${r.value.maxH}px` } : { visibility: "hidden", top: "0px", left: "0px" });
    function k() {
      const h = o.value, A = m.value;
      if (!h || !A) return;
      const K = h.getBoundingClientRect(), Y = window.innerWidth, G = window.innerHeight, I = A.offsetWidth, S = A.scrollHeight;
      let ae = N.value === "rtl" ? K.right - I : K.left;
      ae = Math.min(Math.max(et, ae), Math.max(et, Y - I - et));
      const oe = G - K.bottom - ft - et, ie = K.top - ft - et, ee = S > oe && ie > oe, F = Math.max(120, ee ? ie : oe), ce = ee ? Math.max(et, K.top - ft - Math.min(S, F)) : K.bottom + ft;
      r.value = { top: Math.round(ce), left: Math.round(ae), maxH: Math.floor(F) };
    }
    function H() {
      const h = m.value;
      if (!h) return;
      h.querySelector('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: !0 });
    }
    async function L() {
      a.value || i.disabled || (N.value = o.value?.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(o.value ?? document.body).direction === "rtl" ? "rtl" : "ltr", c.value = "", r.value = null, a.value = !0, d("open"), await e.nextTick(), k(), await e.nextTick(), H(), document.addEventListener("mousedown", z, !0), document.addEventListener("keydown", U, !0), window.addEventListener("resize", k), window.addEventListener("scroll", w, !0));
    }
    function T(h = !0) {
      a.value && (a.value = !1, r.value = null, document.removeEventListener("mousedown", z, !0), document.removeEventListener("keydown", U, !0), window.removeEventListener("resize", k), window.removeEventListener("scroll", w, !0), d("close"), h && o.value?.focus({ preventScroll: !0 }));
    }
    function M() {
      a.value ? T() : L();
    }
    function z(h) {
      const A = h.target;
      A && (m.value?.contains(A) || o.value?.contains(A)) || T(!1);
    }
    function U(h) {
      h.key !== "Escape" || !a.value || (h.preventDefault(), h.stopPropagation(), T());
    }
    function w(h) {
      const A = h.target;
      A && m.value?.contains(A) || k();
    }
    function f(h) {
      d("update:modelValue", h), T();
    }
    function E(h) {
      if (h.key === "Escape") {
        h.preventDefault(), h.stopPropagation(), T();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(h.key)) return;
      const A = [...m.value?.querySelectorAll('[role="option"]') ?? []];
      if (!A.length || h.target?.tagName === "INPUT" && (h.key === "Home" || h.key === "End")) return;
      h.preventDefault();
      const Y = A.indexOf(document.activeElement), G = h.key === "Home" ? 0 : h.key === "End" ? A.length - 1 : h.key === "ArrowDown" ? Y < 0 ? 0 : Math.min(A.length - 1, Y + 1) : Y <= 0 ? 0 : Y - 1;
      A[G]?.focus();
    }
    return e.watch([u, () => i.value], () => {
      a.value && e.nextTick(k);
    }), e.watch(() => i.disabled, (h) => {
      h && T(!1);
    }), e.onBeforeUnmount(() => T(!1)), s({ close: T, show: L }), (h, A) => (e.openBlock(), e.createElementBlock(
      "span",
      {
        class: e.normalizeClass(["mm-fm", [l.variant, { on: v.value, open: a.value }]])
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
          "aria-label": b.value,
          title: l.hint ? v.value ? `${l.hint}
${b.value}` : l.hint : b.value,
          "data-test": l.dataTest,
          onClick: M
        }, [
          l.variant === "chip" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode(
                "span",
                tv,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                lv,
                e.toDisplayString(_.value),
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
                nv,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              v.value ? (e.openBlock(), e.createElementBlock("span", {
                key: 0,
                class: "mm-fm__badge",
                "data-test": `${l.dataTest}-value`
              }, e.toDisplayString(_.value), 9, av)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(v.value ? "ri-filter-3-fill" : "ri-filter-3-line"),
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
        ], 8, ev),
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
            onKeydown: E
          }, [
            l.options ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                l.options.length > kv ? (e.openBlock(), e.createElementBlock("label", sv, [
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
                    "onUpdate:modelValue": A[0] || (A[0] = (K) => c.value = K),
                    type: "search",
                    placeholder: h.$t("搜索"),
                    "aria-label": h.$t("搜索"),
                    "data-test": `${l.dataTest}-search`
                  }, null, 8, rv), [
                    [e.vModelText, c.value]
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  class: "mm-fm-pop__list",
                  role: "listbox",
                  "aria-label": l.label
                }, [
                  c.value.trim() ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("li", cv, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "option",
                      class: e.normalizeClass(["mm-fm-pop__opt", { on: !l.modelValue }]),
                      "aria-selected": !l.modelValue,
                      "data-test": `${l.dataTest}-opt-all`,
                      onClick: A[1] || (A[1] = (K) => f(""))
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.allText || h.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      l.modelValue ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", mv))
                    ], 10, dv)
                  ])),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(u.value, (K) => (e.openBlock(), e.createElementBlock("li", {
                      key: K.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        class: e.normalizeClass(["mm-fm-pop__opt", { on: l.modelValue === K.id }]),
                        "aria-selected": l.modelValue === K.id,
                        title: K.label,
                        "data-test": `${l.dataTest}-opt-${K.id}`,
                        onClick: (Y) => f(K.id)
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
                        l.modelValue === K.id ? (e.openBlock(), e.createElementBlock("i", pv)) : e.createCommentVNode("v-if", !0)
                      ], 10, uv)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, iv),
                c.value.trim() && !u.value.length ? (e.openBlock(), e.createElementBlock(
                  "p",
                  vv,
                  e.toDisplayString(h.$t("没有匹配的选项")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.renderSlot(h.$slots, "default", {
              key: 1,
              close: T
            }, void 0, !0)
          ], 44, ov)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), Ge = /* @__PURE__ */ pe(gv, [["__scopeId", "data-v-76f85d7e"]]), yv = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, fv = {
  key: 0,
  class: "ss-note danger"
}, $v = { class: "mm-ob__title" }, Nv = { class: "ss-chip" }, Ev = { class: "mm-ob__sides" }, Vv = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, hv = {
  key: 0,
  class: "strong"
}, bv = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, _v = {
  key: 0,
  class: "strong"
}, Bv = {
  key: 1,
  class: "muted"
}, wv = { key: 2 }, Sv = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, Dv = { class: "sub" }, Cv = { class: "mm-ob__btns" }, Tv = ["disabled"], Iv = ["disabled"], Mv = ["disabled"], Av = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, zv = { class: "sub" }, jv = { class: "mm-ob__btns" }, Lv = ["disabled"], Fv = ["disabled"], Ov = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, Pv = { class: "sub" }, Uv = { class: "mm-ob__btns" }, Rv = ["disabled"], qv = ["disabled"], Hv = ["disabled"], Kv = {
  key: 3,
  class: "ss-note info"
}, Wv = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, Gv = { class: "ss-muted" }, xv = { class: "ss-field" }, Yv = { class: "ss-field" }, Jv = { class: "ss-field" }, Qv = { class: "ss-field" }, Xv = ["placeholder"], Zv = { class: "ss-actions" }, ek = ["disabled"], tk = {
  key: 2,
  class: "ss-empty"
}, lk = {
  key: 3,
  class: "mm-ob__hist"
}, nk = { class: "ss-chip" }, ak = { class: "mm-ob__log" }, ok = {
  key: 0,
  class: "ss-muted"
}, sk = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, rk = /* @__PURE__ */ e.defineComponent({
  __name: "ObjectionPanel",
  props: {
    task: {},
    can: {},
    names: {}
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, a = Me.useDialog(), c = $e.useNotificationStore(), o = e.ref(!1), m = e.ref(""), r = e.ref(""), N = e.ref(""), y = e.reactive({ title: "", standard: "", due: "" }), v = e.computed(() => Xe(n.task) ? n.task.objection : null), _ = e.computed(() => Ot(n.names, v.value?.raisedBy, n.task.assigneeName)), b = e.computed(() => {
      const w = v.value?.review;
      return w ? w.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), u = e.computed(() => !!(n.can.review || n.can.reply || n.can.escalate || n.can.arbitrate)), p = e.computed(() => {
      const w = v.value?.stage;
      return w === "review" ? t.t("等待任务负责人 {name} 复核", { name: n.task.ownerName }) : w === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: _.value }) : w === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), k = e.computed(() => [...n.task.objectionHistory ?? []].sort((w, f) => (f.resolvedAt || f.raisedAt) - (w.resolvedAt || w.raisedAt))), H = e.computed(() => qr(n.task.events));
    e.watch(() => [n.task.id, v.value?.stage], () => {
      r.value = "", m.value = "";
    });
    function L(w) {
      Object.assign(y, Wr(n.task)), N.value = "", r.value = w;
    }
    async function T(w, f, E) {
      o.value = !0, m.value = "";
      try {
        return await ne(w, f), c.success(E), r.value = "", i("changed"), !0;
      } catch (h) {
        return m.value = re.errorMessage(h), !1;
      } finally {
        o.value = !1;
      }
    }
    async function M() {
      const w = n.task.id, f = N.value.trim(), E = Kr(y, n.task);
      switch (r.value) {
        case "review_adopt":
          await T("task.objection.review", { id: w, decision: "adopt", note: f, changes: E }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await T("task.objection.review", { id: w, decision: "reject", note: f }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await T("task.objection.arbitrate", { id: w, decision: "keep", note: f }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await T("task.objection.arbitrate", { id: w, decision: "adjust", note: f, changes: E }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function z(w) {
      await a.confirm(w === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await T("task.objection.reply", { id: n.task.id, decision: w }, w === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function U(w) {
      const f = await a.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (f === null) return;
      const E = f.trim() || t.t("删除该任务");
      w === "review" ? await T("task.objection.review", { id: n.task.id, decision: "adopt", note: E, changes: { cancel: !0 } }, t.t("任务已删除")) : await T("task.objection.arbitrate", { id: n.task.id, decision: "adjust", note: E, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (w, f) => (e.openBlock(), e.createElementBlock("div", yv, [
      m.value ? (e.openBlock(), e.createElementBlock("p", fv, [
        f[13] || (f[13] = e.createElementVNode(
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
      v.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", $v, [
            e.createTextVNode(
              e.toDisplayString(w.$t("当前分歧：{t}", { t: e.unref(Lt)[v.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Nv,
              e.toDisplayString(v.value.kind === "change" ? w.$t("执行中申请变更") : w.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", Ev, [
            e.createElementVNode("article", Vv, [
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
                  e.toDisplayString(w.$t("部门负责人")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(v.value.reason),
                1
                /* TEXT */
              ),
              v.value.suggestion || v.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", hv, [
                e.createTextVNode(
                  e.toDisplayString(v.value.suggestion),
                  1
                  /* TEXT */
                ),
                v.value.suggestedDue ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(v.value.suggestion ? w.$t("，") : "") + e.toDisplayString(w.$t("建议截止调整为 {d}", { d: e.unref(Rt)(v.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(nt)(v.value.raisedAt)),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("article", bv, [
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
                  e.toDisplayString(b.value),
                  1
                  /* TEXT */
                )
              ]),
              v.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                _v,
                e.toDisplayString(v.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                Bv,
                e.toDisplayString(w.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              v.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                wv,
                e.toDisplayString(e.unref(nt)(v.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          l.can.review ? (e.openBlock(), e.createElementBlock("section", Sv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(w.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Dv,
              e.toDisplayString(w.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Cv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-reject",
                onClick: f[0] || (f[0] = (E) => L("review_reject"))
              }, e.toDisplayString(w.$t("驳回并说明")), 9, Tv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adopt",
                onClick: f[1] || (f[1] = (E) => L("review_adopt"))
              }, e.toDisplayString(w.$t("采纳并调整")), 9, Iv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-review",
              onClick: f[2] || (f[2] = (E) => U("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(w.$t("更多：删除该任务")) + " ",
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
            ], 8, Mv)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          l.can.reply || l.can.escalate ? (e.openBlock(), e.createElementBlock("section", Av, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(w.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              zv,
              e.toDisplayString(w.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", jv, [
              l.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-accept-reject",
                onClick: f[3] || (f[3] = (E) => z("accept"))
              }, e.toDisplayString(w.$t("接受驳回")), 9, Lv)) : e.createCommentVNode("v-if", !0),
              l.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-escalate",
                onClick: f[4] || (f[4] = (E) => z("escalate"))
              }, e.toDisplayString(w.$t("提交裁决")), 9, Fv)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          l.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", Ov, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(w.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Pv,
              e.toDisplayString(w.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", Uv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-keep",
                onClick: f[5] || (f[5] = (E) => L("arb_keep"))
              }, e.toDisplayString(w.$t("维持原方案")), 9, Rv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adjust",
                onClick: f[6] || (f[6] = (E) => L("arb_adjust"))
              }, e.toDisplayString(w.$t("按异议调整")), 9, qv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: f[7] || (f[7] = (E) => U("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(w.$t("更多：删除该任务")) + " ",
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
            ], 8, Hv)
          ])) : e.createCommentVNode("v-if", !0),
          u.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Kv, [
            f[16] || (f[16] = e.createElementVNode(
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
          r.value ? (e.openBlock(), e.createElementBlock("section", Wv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(d[r.value]),
              1
              /* TEXT */
            ),
            r.value === "review_adopt" || r.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Gv,
                  e.toDisplayString(w.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", xv, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(w.$t("任务标题")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": f[8] || (f[8] = (E) => y.title = E),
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
                e.createElementVNode("label", Yv, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(w.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": f[9] || (f[9] = (E) => y.standard = E),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, y.standard]
                  ])
                ]),
                e.createElementVNode("label", Jv, [
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(w.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": f[10] || (f[10] = (E) => y.due = E),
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
            e.createElementVNode("label", Qv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(r.value === "review_reject" ? w.$t("驳回理由") : w.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": f[11] || (f[11] = (E) => N.value = E),
                rows: "3",
                placeholder: r.value === "review_reject" ? w.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, Xv), [
                [e.vModelText, N.value]
              ])
            ]),
            e.createElementVNode("div", Zv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: o.value || r.value === "review_reject" && !N.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: M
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
                  e.toDisplayString(w.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, ek),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: f[12] || (f[12] = (E) => r.value = "")
                },
                e.toDisplayString(w.$t("取消")),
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
        tk,
        e.toDisplayString(w.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      k.value.length ? (e.openBlock(), e.createElementBlock("section", lk, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(w.$t("以往的异议")),
          1
          /* TEXT */
        ),
        e.createElementVNode("ul", null, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(k.value, (E) => (e.openBlock(), e.createElementBlock("li", {
              key: E.id
            }, [
              e.createElementVNode(
                "span",
                nk,
                e.toDisplayString(E.kind === "change" ? w.$t("变更申请") : w.$t("异议")) + " · " + e.toDisplayString(e.unref(Lt)[E.target]),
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
                e.toDisplayString(e.unref(Hr)(E.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(nt)(E.resolvedAt || E.raisedAt)),
                1
                /* TEXT */
              )
            ]))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", ak, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(w.$t("变更记录")),
          1
          /* TEXT */
        ),
        H.value.length ? (e.openBlock(), e.createElementBlock("ol", sk, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(H.value, (E, h) => (e.openBlock(), e.createElementBlock("li", { key: h }, [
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
                    e.toDisplayString(e.unref(Ot)(l.names, E.by, E.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Rr)(E)),
                    1
                    /* TEXT */
                  ),
                  E.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(w.$t("：")) + e.toDisplayString(E.note),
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
                  e.toDisplayString(e.unref(nt)(E.at)),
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
          ok,
          e.toDisplayString(w.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), ik = /* @__PURE__ */ pe(rk, [["__scopeId", "data-v-16692f6c"]]), ck = ["aria-label"], dk = ["aria-label"], mk = {
  key: 0,
  class: "mm-td__loading"
}, uk = {
  key: 1,
  class: "ss-note danger"
}, pk = { class: "mm-td__head" }, vk = { class: "mm-td__meta" }, kk = {
  class: "mm-td__tabs",
  role: "tablist"
}, gk = ["aria-selected", "data-test", "onClick"], yk = ["aria-label"], fk = { class: "mm-td__body" }, $k = {
  key: 0,
  class: "mm-td__dl"
}, Nk = { class: "pre" }, Ek = { class: "pre" }, Vk = { class: "mm-td__prog" }, hk = { class: "mm-td__log" }, bk = {
  key: 0,
  class: "ss-empty"
}, _k = {
  key: 1,
  class: "mm-tl"
}, Bk = {
  key: 0,
  class: "mm-tl__note"
}, wk = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, Sk = { class: "mm-td__range" }, Dk = { class: "mm-td__status" }, Ck = { class: "mm-tag brand" }, Tk = { class: "ss-field" }, Ik = ["placeholder"], Mk = { class: "ss-actions" }, Ak = ["disabled"], zk = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, jk = { class: "ss-muted" }, Lk = { class: "ss-field" }, Fk = ["placeholder"], Ok = { class: "ss-actions" }, Pk = ["disabled"], Uk = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, Rk = { class: "ss-muted" }, qk = ["aria-label"], Hk = ["value"], Kk = { class: "ss-field" }, Wk = ["placeholder"], Gk = { class: "ss-field" }, xk = ["placeholder"], Yk = {
  key: 0,
  class: "ss-field"
}, Jk = ["min"], Qk = { class: "ss-actions" }, Xk = ["disabled"], Zk = {
  key: 0,
  class: "mm-td__foot"
}, eg = ["disabled"], tg = ["disabled"], lg = ["disabled"], ng = ["disabled"], ag = ["disabled"], og = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailPanel",
  props: {
    taskId: {},
    refreshSeq: { default: 0 },
    inDialog: { type: Boolean, default: !1 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], a = $e.useNotificationStore(), c = e.ref(null), o = e.ref(!1), m = e.ref(!1), r = e.ref(""), N = e.ref("detail"), y = e.ref(""), v = e.reactive({ percent: 0, note: "" }), _ = e.ref(""), b = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), u = e.computed(() => c.value?.task ?? null), p = e.computed(() => c.value?.can ?? {}), k = e.computed(() => !!u.value && Xe(u.value)), H = e.computed(() => !!(p.value.accept || p.value.object || p.value.progress || p.value.complete || p.value.change)), L = e.computed(() => [...u.value?.progressLog ?? []].sort((I, S) => S.at - I.at)), T = e.computed(() => p.value.object ? t.t("提出异议") : t.t("申请变更")), M = (I) => I === "done" ? "ok" : I === "in_progress" ? "brand" : I === "to_accept" ? "warn" : "";
    let z = 0, U = !1;
    e.onBeforeUnmount(() => {
      U = !0;
    });
    async function w(I) {
      const S = n.taskId;
      if (!S) return;
      const J = ++z;
      o.value = !0, r.value = "";
      try {
        const ae = await ne("task.get", { id: S });
        if (U || J !== z || S !== n.taskId) return;
        c.value = ae, i("role", xr(ae.task, ke.value?.me.person?.id, ae.project?.ownerId, ae.can)), I && (N.value = Gr(ae.task, ae.can), y.value = "");
      } catch (ae) {
        if (U || J !== z) return;
        r.value = re.errorMessage(ae), I && (c.value = null);
      } finally {
        !U && J === z && (o.value = !1);
      }
    }
    e.watch(() => n.taskId, () => {
      c.value = null, y.value = "", r.value = "", w(!0);
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      w(!1);
    });
    function f(I) {
      const S = u.value;
      S && (I === "progress" && Object.assign(v, { percent: Ke(S.percent), note: "" }), I === "complete" && (_.value = ""), I === "raise" && Object.assign(b, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), y.value = I);
    }
    async function E(I, S, J) {
      if (m.value) return;
      const ae = n.taskId;
      m.value = !0, r.value = "";
      try {
        if (await ne(I, S), U) return;
        a.success(J), y.value = "", n.taskId === ae ? await h() : i("changed");
      } catch (oe) {
        !U && n.taskId === ae && (r.value = re.errorMessage(oe));
      } finally {
        U || (m.value = !1);
      }
    }
    async function h() {
      await w(!1), i("changed");
    }
    function A() {
      return E("task.accept", { id: n.taskId }, t.t("已接收任务"));
    }
    function K() {
      const I = Math.max(0, Math.min(100, Math.round(Number(v.percent) || 0)));
      return E("task.progress", { id: n.taskId, percent: I, note: v.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function Y() {
      return E("task.complete", { id: n.taskId, note: _.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function G() {
      const I = {
        id: n.taskId,
        target: b.target,
        reason: b.reason.trim(),
        suggestion: b.suggestion.trim()
      };
      return b.target === "time" && b.suggestedDue && (I.suggestedDue = b.suggestedDue), E("task.objection.raise", I, t.t("已提交，等待任务负责人复核")).then(() => {
        r.value || (N.value = "objection");
      });
    }
    return (I, S) => (e.openBlock(), e.createElementBlock("aside", {
      class: e.normalizeClass(["mm-td", { flat: l.inDialog }]),
      "aria-label": I.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": I.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: S[0] || (S[0] = (J) => i("close"))
      }, [...S[18] || (S[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, dk),
      o.value && !c.value ? (e.openBlock(), e.createElementBlock("p", mk, [
        S[19] || (S[19] = e.createElementVNode(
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
      r.value ? (e.openBlock(), e.createElementBlock("p", uk, [
        S[20] || (S[20] = e.createElementVNode(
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
      c.value && u.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", pk, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(Vl)(u.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(Lr)(u.value)),
              3
              /* TEXT, CLASS */
            ),
            e.createElementVNode(
              "h3",
              null,
              e.toDisplayString(u.value.title),
              1
              /* TEXT */
            ),
            e.createElementVNode("p", vk, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(u.value.deptName) + " · " + e.toDisplayString(u.value.assigneeName),
                1
                /* TEXT */
              ),
              S[21] || (S[21] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(I.$t("任务负责人 {name}", { name: u.value.ownerName })),
                1
                /* TEXT */
              ),
              S[22] || (S[22] = e.createElementVNode(
                "i",
                { "aria-hidden": "true" },
                "|",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass({ bad: u.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(I.$t("截止 {d}", { d: e.unref(Rt)(u.value.due) })),
                    1
                    /* TEXT */
                  ),
                  k.value ? (e.openBlock(), e.createElementBlock(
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
                  u.value.overdue && u.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(I.$t("逾期 {n} 天", { n: u.value.overdueDays })),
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
          e.createElementVNode("nav", kk, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(d, (J) => e.createElementVNode("button", {
                key: J.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === J.key,
                class: e.normalizeClass({ on: N.value === J.key }),
                "data-test": `mm-td-tab-${J.key}`,
                onClick: (ae) => N.value = J.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(J.title),
                  1
                  /* TEXT */
                ),
                J.key === "objection" && k.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": I.$t("有处理中的异议")
                }, null, 8, yk)) : e.createCommentVNode("v-if", !0)
              ], 10, gk)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", fk, [
            e.createCommentVNode(" 详情 "),
            N.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", $k, [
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
                    onClick: S[1] || (S[1] = (J) => e.unref(Ce)({ kind: "meeting", id: u.value.meetingId }))
                  },
                  e.toDisplayString(u.value.meetingTitle || "—"),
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
                    onClick: S[2] || (S[2] = (J) => e.unref(Ce)({ kind: "project", id: u.value.projectId }))
                  },
                  e.toDisplayString(u.value.projectName || "—"),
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
                e.createVNode(rt, {
                  name: u.value.assigneeName,
                  dept: u.value.deptName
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
                e.createVNode(rt, {
                  name: u.value.ownerName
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
                Nk,
                e.toDisplayString(u.value.title),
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
                Ek,
                e.toDisplayString(u.value.standard || "—"),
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
                  class: e.normalizeClass({ bad: u.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(u.value.due || "—"),
                    1
                    /* TEXT */
                  ),
                  u.value.overdue && u.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(I.$t("（逾期 {n} 天）", { n: u.value.overdueDays })),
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
              e.createElementVNode("dd", Vk, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(["mm-bar", { bad: u.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Ke)(u.value.percent)}%` })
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
                  e.toDisplayString(e.unref(Ke)(u.value.percent)) + "%",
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
                e.toDisplayString(e.unref(We)(u.value.createdAt)),
                1
                /* TEXT */
              ),
              u.value.acceptedAt ? (e.openBlock(), e.createElementBlock(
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
                    e.toDisplayString(e.unref(We)(u.value.acceptedAt)),
                    1
                    /* TEXT */
                  )
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0),
              u.value.doneAt ? (e.openBlock(), e.createElementBlock(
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
                    e.toDisplayString(e.unref(We)(u.value.doneAt)),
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
                e.createElementVNode("div", hk, [
                  L.value.length ? (e.openBlock(), e.createElementBlock("ol", _k, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(L.value, (J, ae) => (e.openBlock(), e.createElementBlock("li", { key: ae }, [
                        S[23] || (S[23] = e.createElementVNode(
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
                              e.toDisplayString(e.unref(Ot)(c.value.names, J.by, J.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(I.$t("更新进度到 {n}%", { n: e.unref(Ke)(J.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", M(J.status)])
                              },
                              e.toDisplayString(e.unref(st)[J.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          J.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            Bk,
                            e.toDisplayString(J.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(nt)(J.at)),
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
                    bk,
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
                e.createVNode(ik, {
                  task: u.value,
                  can: c.value.can,
                  names: c.value.names,
                  onChanged: h
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            y.value === "progress" ? (e.openBlock(), e.createElementBlock("section", wk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(I.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Sk, [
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
                    "onUpdate:modelValue": S[3] || (S[3] = (J) => v.percent = J),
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
                    v.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": S[4] || (S[4] = (J) => v.percent = J),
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
                    v.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                S[24] || (S[24] = e.createElementVNode(
                  "em",
                  null,
                  "%",
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("p", Dk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  Ck,
                  e.toDisplayString(e.unref(st).in_progress),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(u.value.status === "not_started" ? I.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : I.$t("做完了用「标记完成」")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("label", Tk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": S[5] || (S[5] = (J) => v.note = J),
                  rows: "3",
                  placeholder: I.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, Ik), [
                  [e.vModelText, v.note]
                ])
              ]),
              e.createElementVNode("div", Mk, [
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
                    e.toDisplayString(I.$t("提交进度")),
                    1
                    /* TEXT */
                  )
                ], 8, Ak),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: S[6] || (S[6] = (J) => y.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            y.value === "complete" ? (e.openBlock(), e.createElementBlock("section", zk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(I.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                jk,
                e.toDisplayString(I.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: u.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", Lk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": S[7] || (S[7] = (J) => _.value = J),
                  rows: "3",
                  placeholder: I.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, Fk), [
                  [e.vModelText, _.value]
                ])
              ]),
              e.createElementVNode("div", Ok, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: m.value,
                  "data-test": "mm-complete-submit",
                  onClick: Y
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
                    e.toDisplayString(I.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, Pk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: S[8] || (S[8] = (J) => y.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            y.value === "raise" ? (e.openBlock(), e.createElementBlock("section", Uk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(T.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                Rk,
                e.toDisplayString(I.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: u.value.ownerName })),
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
                  e.renderList(e.unref(Lt), (J, ae) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: ae,
                      class: e.normalizeClass({ on: b.target === ae })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": S[9] || (S[9] = (oe) => b.target = oe),
                        type: "radio",
                        value: ae
                      }, null, 8, Hk), [
                        [e.vModelRadio, b.target]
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
              ], 8, qk),
              e.createElementVNode("label", Kk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": S[10] || (S[10] = (J) => b.reason = J),
                  rows: "3",
                  placeholder: I.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, Wk), [
                  [e.vModelText, b.reason]
                ])
              ]),
              e.createElementVNode("label", Gk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": S[11] || (S[11] = (J) => b.suggestion = J),
                  rows: "2",
                  placeholder: I.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, xk), [
                  [e.vModelText, b.suggestion]
                ])
              ]),
              b.target === "time" ? (e.openBlock(), e.createElementBlock("label", Yk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": S[12] || (S[12] = (J) => b.suggestedDue = J),
                  type: "date",
                  min: e.unref(wl)(),
                  "data-test": "mm-raise-due"
                }, null, 8, Jk), [
                  [e.vModelText, b.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Qk, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: m.value || !b.reason.trim() || !b.suggestion.trim(),
                  "data-test": "mm-raise-submit",
                  onClick: G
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
                    e.toDisplayString(I.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, Xk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: S[13] || (S[13] = (J) => y.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          H.value && !y.value ? (e.openBlock(), e.createElementBlock("footer", Zk, [
            p.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: m.value,
              "data-test": "mm-task-accept",
              onClick: A
            }, [
              S[25] || (S[25] = e.createElementVNode(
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
            ], 8, eg)) : e.createCommentVNode("v-if", !0),
            p.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: m.value,
              "data-test": "mm-task-object",
              onClick: S[14] || (S[14] = (J) => f("raise"))
            }, [
              S[26] || (S[26] = e.createElementVNode(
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
            ], 8, tg)) : e.createCommentVNode("v-if", !0),
            p.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: m.value,
              "data-test": "mm-task-progress",
              onClick: S[15] || (S[15] = (J) => f("progress"))
            }, [
              S[27] || (S[27] = e.createElementVNode(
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
            ], 8, lg)) : e.createCommentVNode("v-if", !0),
            p.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: m.value,
              "data-test": "mm-task-complete",
              onClick: S[16] || (S[16] = (J) => f("complete"))
            }, [
              S[28] || (S[28] = e.createElementVNode(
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
            ], 8, ng)) : e.createCommentVNode("v-if", !0),
            p.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: m.value,
              "data-test": "mm-task-change",
              onClick: S[17] || (S[17] = (J) => f("raise"))
            }, [
              S[29] || (S[29] = e.createElementVNode(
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
            ], 8, ag)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, ck));
  }
}), sg = /* @__PURE__ */ pe(og, [["__scopeId", "data-v-65cdd2a9"]]), rg = ["aria-label"], ig = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailDialog",
  props: {
    taskId: {},
    refreshSeq: { default: 0 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: s }) {
    const n = s, i = e.ref(null), d = e.ref(!1);
    let a = null;
    function c() {
      d.value && n("close"), d.value = !1;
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
          onMousedown: r[3] || (r[3] = e.withModifiers((N) => d.value = !0, ["self"])),
          onMouseup: e.withModifiers(c, ["self"])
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
            e.createVNode(sg, {
              "task-id": l.taskId,
              "refresh-seq": l.refreshSeq,
              "in-dialog": "",
              onClose: r[0] || (r[0] = (N) => n("close")),
              onChanged: r[1] || (r[1] = (N) => n("changed")),
              onRole: r[2] || (r[2] = (N) => n("role", N))
            }, null, 8, ["task-id", "refresh-seq"])
          ], 8, rg)
        ],
        32
        /* NEED_HYDRATION */
      )
    ]));
  }
}), cg = /* @__PURE__ */ pe(ig, [["__scopeId", "data-v-669c4a70"]]), dg = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, mg = { class: "mm-pagehead" }, ug = {
  key: 0,
  class: "ss-note danger"
}, pg = { class: "mm-tasks__card" }, vg = { class: "mm-tasks__main" }, kg = {
  class: "mm-tasks__bar",
  "data-test": "mm-tasks-filters"
}, gg = ["aria-label"], yg = ["aria-selected", "title", "data-test", "onClick"], fg = ["disabled", "aria-label", "title"], $g = {
  key: 0,
  class: "mm-tasks__hint",
  "data-test": "mm-tasks-due-hidden"
}, Ng = { class: "mm-fm-pop__field" }, Eg = ["placeholder", "aria-label"], Vg = { class: "mm-fm-pop__foot" }, hg = ["aria-label"], bg = ["aria-selected", "data-test", "onClick"], _g = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Bg = { class: "mm-fm-pop__cap" }, wg = ["aria-label"], Sg = ["max", "aria-label"], Dg = ["min", "aria-label"], Cg = /* @__PURE__ */ e.defineComponent({
  __name: "TasksTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = [
      { key: "received", title: t.t("我接收的"), hint: t.t("下发给我的部门、由我接收和执行的任务") },
      { key: "assigned", title: t.t("我分派的"), hint: t.t("我作为任务负责人确认下发的任务") },
      { key: "all", title: t.t("全部任务"), hint: t.t("我参与的项目里的全部任务") }
    ], d = {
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
    function c(ie) {
      const ee = a.find((F) => F.key === ie);
      return ee ? ee.key === "any" ? { dueFrom: "", dueTo: "" } : Or(ee.days) : null;
    }
    function o() {
      return { projectId: "", meetingId: "", name: "", assigneeId: "", ownerId: "", status: "", ...c("any") };
    }
    const m = e.ref("all"), r = e.reactive(o()), N = e.ref([]), y = e.ref(""), v = e.ref(0), _ = e.ref(!1), b = e.ref(!1), u = e.ref(""), p = n, k = e.computed(() => ({ projects: H.value, ...Pr(N.value, r) })), H = e.computed(() => {
      const ie = /* @__PURE__ */ new Map();
      for (const ee of N.value) {
        const F = ie.get(ee.projectId) ?? { id: ee.projectId, label: ee.projectName || ee.projectId, count: 0 };
        F.count += 1, ie.set(ee.projectId, F);
      }
      return [...ie.values()];
    }), L = e.computed(() => wt(N.value, r)), T = e.computed(() => !r.dueFrom && !r.dueTo ? 0 : wt(N.value, r, ["due"]).length - L.value.length), M = e.computed({
      get() {
        const ie = a.find((ee) => {
          const F = c(ee.key);
          return F.dueFrom === r.dueFrom && F.dueTo === r.dueTo;
        });
        return ie ? ie.key : "custom";
      },
      set(ie) {
        const ee = c(ie);
        ee && Object.assign(r, ee);
      }
    }), z = e.computed(() => {
      const ie = a.find((ce) => ce.key === M.value);
      if (ie) return ie.label;
      const ee = `${(/* @__PURE__ */ new Date()).getFullYear()}-`, F = (ce) => ce.startsWith(ee) ? ce.slice(ee.length) : ce;
      return `${r.dueFrom ? F(r.dueFrom) : "…"} ~ ${r.dueTo ? F(r.dueTo) : "…"}`;
    }), U = e.computed(() => JSON.stringify(r) !== JSON.stringify(o())), w = e.computed(() => _.value && !b.value ? t.t("加载中…") : N.value.length ? t.t("没有符合筛选条件的任务") : d[m.value]);
    function f() {
      Object.assign(r, o());
    }
    e.watch(k, (ie) => {
      r.projectId && !ie.projects.some((ee) => ee.id === r.projectId) && (r.projectId = ""), r.meetingId && !ie.meetings.some((ee) => ee.id === r.meetingId) && (r.meetingId = ""), r.assigneeId && !ie.assignees.some((ee) => ee.id === r.assigneeId) && (r.assigneeId = ""), r.ownerId && !ie.owners.some((ee) => ee.id === r.ownerId) && (r.ownerId = ""), r.status && !ie.statuses.some((ee) => ee.id === r.status) && (r.status = "");
    });
    let E = 0;
    async function h() {
      const ie = ++E;
      _.value = !0;
      try {
        const ee = await ne("task.list", { view: m.value });
        if (ie !== E) return;
        N.value = Array.isArray(ee) ? ee : [], b.value = !0, u.value = "";
      } catch (ee) {
        ie === E && (u.value = re.errorMessage(ee));
      } finally {
        ie === E && (_.value = !1);
      }
    }
    async function A() {
      v.value += 1, await h();
    }
    e.watch(m, () => {
      h();
    });
    function K(ie) {
      ht.value = ie, p("role", ie);
    }
    e.watch(y, (ie) => {
      ie || K("");
    });
    function Y() {
      const ie = Oe.value;
      ie.tab !== "tasks" || ie.link?.kind !== "task" || (y.value = ie.link.id);
    }
    e.watch(() => Oe.value.seq, Y);
    let G = null, I = null, S = 0;
    function J() {
      G && clearTimeout(G), G = setTimeout(() => {
        G = null, S = Date.now(), A();
      }, 250);
    }
    function ae() {
      G || Date.now() - S < 800 || J();
    }
    s({ refresh: ae });
    let oe = !1;
    return e.onMounted(async () => {
      Y(), S = Date.now(), await A(), !oe && (I = Re((ie) => {
        ie.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(ie.scope) || J();
      }));
    }), e.onBeforeUnmount(() => {
      oe = !0, I?.(), I = null, G && clearTimeout(G), ht.value = "";
    }), (ie, ee) => (e.openBlock(), e.createElementBlock("div", dg, [
      e.createElementVNode("header", mg, [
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
      u.value ? (e.openBlock(), e.createElementBlock("p", ug, [
        ee[13] || (ee[13] = e.createElementVNode(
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
      e.createElementVNode("section", pg, [
        e.createElementVNode("div", vg, [
          e.createCommentVNode(`
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        `),
          e.createElementVNode("div", kg, [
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
                  onClick: (ce) => m.value = F.key
                }, e.toDisplayString(F.title), 11, yg)),
                64
                /* STABLE_FRAGMENT */
              ))
            ], 8, gg),
            e.createVNode(Ge, {
              modelValue: r.projectId,
              "onUpdate:modelValue": ee[0] || (ee[0] = (F) => r.projectId = F),
              label: ie.$t("项目"),
              options: k.value.projects,
              "data-test": "mm-tasks-project"
            }, null, 8, ["modelValue", "label", "options"]),
            e.createVNode(Ge, {
              modelValue: r.meetingId,
              "onUpdate:modelValue": ee[1] || (ee[1] = (F) => r.meetingId = F),
              label: ie.$t("会议"),
              options: k.value.meetings,
              disabled: !k.value.meetings.length,
              "data-test": "mm-tasks-meeting"
            }, null, 8, ["modelValue", "label", "options", "disabled"]),
            e.createVNode(Ge, {
              modelValue: r.ownerId,
              "onUpdate:modelValue": ee[2] || (ee[2] = (F) => r.ownerId = F),
              label: ie.$t("派发人"),
              options: k.value.owners,
              disabled: !k.value.owners.length,
              hint: ie.$t("任务负责人（确认方案、把任务派发出去的人）"),
              "data-test": "mm-tasks-owner"
            }, null, 8, ["modelValue", "label", "options", "disabled", "hint"]),
            U.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link mm-tasks__reset",
              "data-test": "mm-tasks-reset",
              onClick: f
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
            ], 8, fg)
          ]),
          T.value ? (e.openBlock(), e.createElementBlock("p", $g, [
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
              e.toDisplayString(ie.$t("另有 {n} 项任务的截止日期不在所选范围", { n: T.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                "data-test": "mm-tasks-due-clear",
                onClick: ee[3] || (ee[3] = (F) => M.value = "any")
              },
              e.toDisplayString(ie.$t("不限日期")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createVNode(Zp, {
            tasks: L.value,
            "selected-id": y.value,
            actions: "",
            "empty-text": w.value,
            onSelect: ee[10] || (ee[10] = (F) => y.value = F.id),
            onView: ee[11] || (ee[11] = (F) => y.value = F.id)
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
                  e.createElementVNode("label", Ng, [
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
                    }, null, 8, Eg), [
                      [e.vModelText, r.name]
                    ])
                  ]),
                  e.createElementVNode("p", Vg, [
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
                options: k.value.assignees,
                hint: ie.$t("部门负责人（接收并执行任务的人）"),
                "data-test": "mm-tasks-assignee"
              }, null, 8, ["modelValue", "label", "options", "hint"])
            ]),
            "head-due": e.withCtx(() => [
              e.createVNode(Ge, {
                variant: "head",
                label: ie.$t("截止"),
                active: !!(r.dueFrom || r.dueTo),
                value: z.value,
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
                      e.renderList(a, (ce) => e.createElementVNode("li", {
                        key: ce.key
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          role: "option",
                          class: e.normalizeClass(["mm-fm-pop__opt", { on: M.value === ce.key }]),
                          "aria-selected": M.value === ce.key,
                          "data-test": `mm-tasks-due-preset-${ce.key}`,
                          onClick: ($) => {
                            M.value = ce.key, F();
                          }
                        }, [
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(ce.label),
                            1
                            /* TEXT */
                          ),
                          M.value === ce.key ? (e.openBlock(), e.createElementBlock("i", _g)) : e.createCommentVNode("v-if", !0)
                        ], 10, bg)
                      ])),
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ], 8, hg),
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
                    Bg,
                    e.toDisplayString(M.value === "custom" ? ie.$t("自定义（已选）") : ie.$t("自定义")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("div", {
                    class: "mm-fm-pop__range",
                    role: "group",
                    "aria-label": ie.$t("截止日期范围")
                  }, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": ee[7] || (ee[7] = (ce) => r.dueFrom = ce),
                      type: "date",
                      max: r.dueTo || void 0,
                      "aria-label": ie.$t("开始日期"),
                      "data-test": "mm-tasks-due-from"
                    }, null, 8, Sg), [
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
                      "onUpdate:modelValue": ee[8] || (ee[8] = (ce) => r.dueTo = ce),
                      type: "date",
                      min: r.dueFrom || void 0,
                      "aria-label": ie.$t("结束日期"),
                      "data-test": "mm-tasks-due-to"
                    }, null, 8, Dg), [
                      [e.vModelText, r.dueTo]
                    ])
                  ], 8, wg)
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
                options: k.value.statuses,
                "data-test": "mm-tasks-status"
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            _: 1
            /* STABLE */
          }, 8, ["tasks", "selected-id", "empty-text"])
        ])
      ]),
      y.value ? (e.openBlock(), e.createBlock(cg, {
        key: y.value,
        "task-id": y.value,
        "refresh-seq": v.value,
        onClose: ee[12] || (ee[12] = (F) => y.value = ""),
        onChanged: A,
        onRole: K
      }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Tg = /* @__PURE__ */ pe(Cg, [["__scopeId", "data-v-f95668b4"]]), Ig = { day: 30, week: 12, month: 4 }, Mg = 864e5;
function at(l) {
  const s = new Date(l);
  return new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime();
}
function Ag(l) {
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
  return Math.round((s - l) / Mg);
}
function zg(l) {
  return l.status === "done" ? "ok" : l.objection && l.objection.stage !== "resolved" ? "warn" : l.overdue ? "bad" : l.status === "to_accept" ? "muted" : "brand";
}
function jg(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth(), 1).getTime();
  const i = (n.getDay() + 6) % 7;
  return Le(at(l), -i);
}
function Lg(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime();
  const i = (7 - (n.getDay() + 6) % 7) % 7;
  return Le(at(l), i);
}
function Il(l, s, n, i) {
  const d = at(n), a = s.filter((u) => u.status !== "cancelled"), c = (u) => {
    const p = at(u.createdAt || n), k = Ag(u.due);
    let H = k !== null ? Le(k, 1) : Math.max(Le(d, 1), Le(p, 1));
    H <= p && (H = Le(p, 1));
    const L = u.status === "done" && u.doneAt ? at(u.doneAt) : void 0, T = u.overdue && k !== null && u.status !== "done" && d >= H ? Le(d, 1) : void 0;
    return { id: u.id, title: u.title, start: p, end: H, noDue: k === null, doneDay: L, lateUntil: T, percent: Math.max(0, Math.min(100, Math.round(u.percent || 0))), tone: zg(u), task: u };
  }, o = (u, p) => u.start - p.start || u.end - p.end || u.title.localeCompare(p.title), m = (u, p) => {
    const k = p.map(c).sort(o), H = [
      ...k.flatMap((L) => [L.start, L.end, ...L.lateUntil ? [L.lateUntil] : []]),
      ...u ? [u.day, Le(u.day, 1)] : []
    ];
    return {
      meeting: u,
      tasks: k,
      span: k.length ? { start: Math.min(...H), end: Math.max(...H) } : null,
      done: p.filter((L) => L.status === "done").length,
      overdue: p.filter((L) => L.overdue && L.status !== "done").length
    };
  }, r = new Set(l.map((u) => u.id)), N = [...l].sort((u, p) => u.time - p.time || u.title.localeCompare(p.title)).map((u) => m({ ...u, day: at(u.time) }, a.filter((p) => p.meetingId === u.id))), y = a.filter((u) => !r.has(u.meetingId));
  y.length && N.push(m(null, y));
  const v = [d, Le(d, 1), ...N.flatMap((u) => [...u.span ? [u.span.start, u.span.end] : [], ...u.meeting ? [u.meeting.day] : []])], _ = jg(Le(Math.min(...v), -2), i), b = Lg(Le(Math.max(...v), 3), i);
  return { from: _, to: b, days: Tl(_, b), today: d, groups: N };
}
function Fg(l, s, n) {
  const i = Il(l, s, n, "day");
  return i.days <= 50 ? "day" : i.days <= 220 ? "week" : "month";
}
function Og(l, s) {
  const n = [];
  let i = l;
  for (; i < s; ) {
    const d = new Date(i), a = Math.min(new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime(), s);
    n.push({ start: i, end: a, label: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` }), i = a;
  }
  return n;
}
function Pg(l, s, n) {
  if (n === "month") return [];
  const i = [];
  for (let d = l; d < s; d = Le(d, n === "day" ? 1 : 7)) {
    const a = new Date(d);
    i.push(n === "day" ? { at: d, label: String(a.getDate()), weekend: a.getDay() === 0 || a.getDay() === 6 } : { at: d, label: `${a.getMonth() + 1}/${a.getDate()}` });
  }
  return i;
}
const Ug = {
  class: "mm-gantt",
  "data-test": "mm-gantt"
}, Rg = { class: "mm-gantt__bar" }, qg = {
  class: "ss-muted",
  "data-test": "mm-gantt-summary"
}, Hg = ["aria-label"], Kg = ["aria-label"], Wg = ["aria-selected", "data-test", "onClick"], Gg = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-gantt-empty"
}, xg = { class: "mm-gantt__row head" }, Yg = { class: "mm-gantt__label head" }, Jg = { class: "mm-gantt__track head" }, Qg = { class: "mm-gantt__months" }, Xg = {
  key: 0,
  class: "mm-gantt__ticks"
}, Zg = { class: "mm-gantt__body" }, ey = ["title"], ty = ["data-test"], ly = { class: "mm-gantt__label" }, ny = ["aria-expanded", "aria-label", "disabled", "onClick"], ay = ["title", "onClick"], oy = {
  key: 1,
  class: "mm-gantt__name static"
}, sy = { class: "mm-gantt__track" }, ry = ["title", "aria-label"], iy = ["data-test"], cy = { class: "mm-gantt__label" }, dy = ["title", "onClick"], my = { class: "mm-gantt__track" }, uy = ["title", "aria-label", "data-test", "onClick"], py = ["title", "data-test"], vy = ["title"], $t = 260, ky = /* @__PURE__ */ e.defineComponent({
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
    ], i = () => s.now ?? Date.now(), d = e.ref(Fg(s.meetings, s.tasks, i())), a = e.computed(() => Il(s.meetings, s.tasks, i(), d.value)), c = e.computed(() => Ig[d.value]), o = e.computed(() => a.value.days * c.value), m = e.computed(() => Og(a.value.from, a.value.to)), r = e.computed(() => Pg(a.value.from, a.value.to, d.value)), N = (f) => Tl(a.value.from, f) * c.value, y = e.computed(() => s.tasks.filter((f) => f.status !== "cancelled")), v = e.computed(() => y.value.length), _ = e.computed(() => y.value.filter((f) => f.status === "done").length), b = e.computed(() => y.value.filter((f) => f.overdue && f.status !== "done").length), u = e.reactive(/* @__PURE__ */ new Set()), p = (f) => f.meeting?.id || "__other", k = (f) => f.tasks.length > 0 && !u.has(p(f));
    function H(f) {
      const E = p(f);
      u.has(E) ? u.delete(E) : u.add(E);
    }
    function L(f) {
      return f === "failed" ? "bad" : f === "dispatched" || f === "ended" ? "ok" : "brand";
    }
    function T(f) {
      return f.task.status === "done" ? Bt(f.task) : `${f.percent}% · ${Bt(f.task)}`;
    }
    function M(f) {
      const E = [
        f.title,
        t.t("负责人 {name}", { name: [f.task.assigneeName, f.task.deptName].filter(Boolean).join(" · ") }),
        t.t("下发 {d}", { d: xe(f.task.createdAt) }) + " · " + (f.noDue ? t.t("没有截止日") : t.t("截止 {d}", { d: f.task.due })),
        `${T(f)}${f.task.overdue && f.task.status !== "done" ? ` · ${t.t("逾期 {n} 天", { n: f.task.overdueDays })}` : ""}`
      ];
      return f.doneDay !== void 0 && E.push(t.t("完成于 {d}", { d: xe(f.task.doneAt) })), E.join(`
`);
    }
    const z = e.ref(null);
    function U(f = !1) {
      const E = z.value;
      if (!E) return;
      const h = typeof getComputedStyle == "function" && getComputedStyle(E).direction === "rtl", A = Math.max(0, N(a.value.today) - (E.clientWidth - $t) / 3) * (h ? -1 : 1);
      f && typeof E.scrollTo == "function" ? E.scrollTo({ left: A, behavior: "smooth" }) : E.scrollLeft = A;
    }
    function w(f) {
      d.value = f, e.nextTick(() => U());
    }
    return e.onMounted(() => {
      e.nextTick(() => U());
    }), e.watch(z, (f) => {
      f && e.nextTick(() => U());
    }), (f, E) => (e.openBlock(), e.createElementBlock("div", Ug, [
      e.createElementVNode("div", Rg, [
        e.createElementVNode(
          "span",
          qg,
          e.toDisplayString(f.$t("{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）", { m: l.meetings.length, t: v.value, d: _.value, o: b.value })),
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
        ], 8, Hg),
        e.createElementVNode("div", {
          class: "mm-gantt__scale",
          role: "tablist",
          "aria-label": f.$t("时间刻度")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n, (h) => e.createElementVNode("button", {
              key: h.key,
              type: "button",
              role: "tab",
              "aria-selected": d.value === h.key,
              class: e.normalizeClass({ on: d.value === h.key }),
              "data-test": `mm-gantt-scale-${h.key}`,
              onClick: (A) => w(h.key)
            }, e.toDisplayString(h.label), 11, Wg)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, Kg),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-gantt-today",
          onClick: E[0] || (E[0] = (h) => U(!0))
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
      a.value.groups.length ? (e.openBlock(), e.createElementBlock(
        "div",
        {
          key: 1,
          ref_key: "frame",
          ref: z,
          class: e.normalizeClass(["mm-gantt__frame", `scale-${d.value}`]),
          style: e.normalizeStyle({ "--lw": `${$t}px`, "--cw": `${o.value}px`, "--px": `${c.value}px` })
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
              e.createElementVNode("div", xg, [
                e.createElementVNode(
                  "div",
                  Yg,
                  e.toDisplayString(f.$t("会议 / 任务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Jg, [
                  e.createElementVNode("div", Qg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(m.value, (h) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: h.start,
                          style: e.normalizeStyle({ insetInlineStart: `${N(h.start)}px`, width: `${N(h.end) - N(h.start)}px` })
                        },
                        e.toDisplayString(h.label),
                        5
                        /* TEXT, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ]),
                  r.value.length ? (e.openBlock(), e.createElementBlock("div", Xg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(r.value, (h) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: h.at,
                          class: e.normalizeClass({ we: h.weekend, today: h.at === a.value.today }),
                          style: e.normalizeStyle({ insetInlineStart: `${N(h.at)}px`, width: `${d.value === "day" ? c.value : c.value * 7}px` })
                        },
                        e.toDisplayString(h.label),
                        7
                        /* TEXT, CLASS, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("div", Zg, [
                e.createElementVNode("div", {
                  class: "mm-gantt__today",
                  style: e.normalizeStyle({ insetInlineStart: `${$t + N(a.value.today) + c.value / 2}px` }),
                  title: f.$t("今天"),
                  "aria-hidden": "true"
                }, null, 12, ey),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.groups, (h) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: h.meeting?.id || "__other"
                    },
                    [
                      e.createCommentVNode(" 会议行：菱形 = 开会那天；浅色条 = 这场会派出去的任务从头到尾的时间段 "),
                      e.createElementVNode("div", {
                        class: "mm-gantt__row meeting",
                        "data-test": `mm-gantt-m-${h.meeting?.id || "other"}`
                      }, [
                        e.createElementVNode("div", ly, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-gantt__fold",
                            "aria-expanded": k(h),
                            "aria-label": k(h) ? f.$t("收起") : f.$t("展开"),
                            disabled: !h.tasks.length,
                            onClick: (A) => H(h)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(k(h) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, ny),
                          h.meeting ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "mm-gantt__name",
                            title: f.$t("打开会议：{t}", { t: h.meeting.title }),
                            onClick: (A) => e.unref(Ce)({ kind: "meeting", id: h.meeting.id })
                          }, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(h.meeting.title),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("small", null, [
                              e.createTextVNode(
                                e.toDisplayString(e.unref(xe)(h.meeting.time)) + " · " + e.toDisplayString(e.unref(Tt)[h.meeting.status] || h.meeting.status),
                                1
                                /* TEXT */
                              ),
                              h.tasks.length ? (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 0 },
                                [
                                  e.createTextVNode(
                                    " · " + e.toDisplayString(f.$t("{d}/{n} 项完成", { d: h.done, n: h.tasks.length })),
                                    1
                                    /* TEXT */
                                  )
                                ],
                                64
                                /* STABLE_FRAGMENT */
                              )) : e.createCommentVNode("v-if", !0)
                            ])
                          ], 8, ay)) : (e.openBlock(), e.createElementBlock("span", oy, [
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
                              e.toDisplayString(f.$t("不属于上面任何一场会议")) + " · " + e.toDisplayString(f.$t("{d}/{n} 项完成", { d: h.done, n: h.tasks.length })),
                              1
                              /* TEXT */
                            )
                          ]))
                        ]),
                        e.createElementVNode("div", sy, [
                          h.span ? (e.openBlock(), e.createElementBlock(
                            "i",
                            {
                              key: 0,
                              class: "mm-gantt__span",
                              style: e.normalizeStyle({ insetInlineStart: `${N(h.span.start)}px`, width: `${N(h.span.end) - N(h.span.start)}px` }),
                              "aria-hidden": "true"
                            },
                            null,
                            4
                            /* STYLE */
                          )) : e.createCommentVNode("v-if", !0),
                          h.meeting ? (e.openBlock(), e.createElementBlock("i", {
                            key: 1,
                            class: e.normalizeClass(["mm-gantt__dia", L(h.meeting.status)]),
                            style: e.normalizeStyle({ insetInlineStart: `${N(h.meeting.day) + c.value / 2}px` }),
                            title: `${h.meeting.title} · ${e.unref(nt)(h.meeting.time)}`,
                            role: "img",
                            "aria-label": f.$t("{t}，{d} 开会", { t: h.meeting.title, d: e.unref(xe)(h.meeting.time) })
                          }, null, 14, ry)) : e.createCommentVNode("v-if", !0)
                        ])
                      ], 8, ty),
                      e.createCommentVNode(" 任务行 "),
                      k(h) ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        e.renderList(h.tasks, (A) => (e.openBlock(), e.createElementBlock("div", {
                          key: A.id,
                          class: "mm-gantt__row task",
                          "data-test": `mm-gantt-t-${A.id}`
                        }, [
                          e.createElementVNode("div", cy, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-gantt__name task",
                              title: f.$t("打开任务：{t}", { t: A.title }),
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
                            ], 8, dy)
                          ]),
                          e.createElementVNode("div", my, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: e.normalizeClass(["mm-gantt__task", [A.tone, { nodue: A.noDue }]]),
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.start)}px`, width: `${Math.max(c.value, N(A.end) - N(A.start))}px` }),
                              title: M(A),
                              "aria-label": M(A),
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
                            ], 14, uy),
                            A.lateUntil ? (e.openBlock(), e.createElementBlock("i", {
                              key: 0,
                              class: "mm-gantt__late",
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.end)}px`, width: `${N(A.lateUntil) - N(A.end)}px` }),
                              title: f.$t("逾期 {n} 天", { n: A.task.overdueDays }),
                              "data-test": `mm-gantt-late-${A.id}`
                            }, null, 12, py)) : e.createCommentVNode("v-if", !0),
                            A.doneDay !== void 0 ? (e.openBlock(), e.createElementBlock("i", {
                              key: 1,
                              class: "mm-gantt__done",
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.doneDay) + c.value / 2}px` }),
                              title: f.$t("完成于 {d}", { d: e.unref(xe)(A.task.doneAt) }),
                              "aria-hidden": "true"
                            }, null, 12, vy)) : e.createCommentVNode("v-if", !0),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-gantt__pct", A.tone]),
                                style: e.normalizeStyle({ insetInlineStart: `${Math.max(N(A.end), A.lateUntil ? N(A.lateUntil) : 0) + 6}px` })
                              },
                              e.toDisplayString(T(A)),
                              7
                              /* TEXT, CLASS, STYLE */
                            )
                          ])
                        ], 8, iy))),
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
        Gg,
        e.toDisplayString(f.$t("这个项目还没有会议和任务")),
        1
        /* TEXT */
      ))
    ]));
  }
}), gy = /* @__PURE__ */ pe(ky, [["__scopeId", "data-v-1efd3c33"]]), yy = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, fy = { class: "mm-rv__head" }, $y = { class: "mm-rv__meta" }, Ny = { key: 0 }, Ey = { key: 1 }, Vy = {
  key: 2,
  class: "ok"
}, hy = ["aria-label"], by = { key: 0 }, _y = { class: "mm-rv__hint" }, By = ["innerHTML"], wy = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(l) {
    const s = l, n = e.computed(() => s.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), i = e.computed(() => Mt.renderMarkdown(s.report.markdown || ""));
    return (d, a) => (e.openBlock(), e.createElementBlock("article", yy, [
      e.createElementVNode("header", fy, [
        e.createElementVNode("div", $y, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(l.report.kind === "summary" ? d.$t("项目总结报告") : d.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          l.report.periodFrom && l.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            Ny,
            e.toDisplayString(d.$t("统计区间 {a} ~ {b}", { a: e.unref(Ft)(l.report.periodFrom), b: e.unref(Ft)(l.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(d.$t("生成于 {t}", { t: e.unref(We)(l.report.generatedAt) })),
            1
            /* TEXT */
          ),
          l.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Ey,
            e.toDisplayString(d.$t("修改于 {t}", { t: e.unref(We)(l.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          l.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Vy,
            e.toDisplayString(d.$t("{who} 于 {t} 审核通过", { who: l.approverName || "—", t: e.unref(We)(l.report.approvedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("ul", {
          class: "mm-rv__stats",
          "aria-label": d.$t("统计（由系统计算）")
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
              e.toDisplayString(d.$t("已完成")),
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
              e.toDisplayString(d.$t("完成率")),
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
              e.toDisplayString(d.$t("按期")),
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
                e.toDisplayString(d.$t("延期")),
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
                e.toDisplayString(d.$t("逾期")),
                1
                /* TEXT */
              )
            ],
            2
            /* CLASS */
          ),
          n.value.cancelled ? (e.openBlock(), e.createElementBlock("li", by, [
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
              e.toDisplayString(d.$t("已取消")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ], 8, hy),
        e.createElementVNode("p", _y, [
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
            e.toDisplayString(d.$t("报告里的数字由系统按任务数据计算，模型只写叙述")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createCommentVNode(" eslint-disable-next-line vue/no-v-html -- renderMarkdown 出口已净化 "),
      e.createElementVNode("div", {
        class: "mm-rv__md",
        innerHTML: i.value
      }, null, 8, By)
    ]));
  }
}), Ml = /* @__PURE__ */ pe(wy, [["__scopeId", "data-v-776da457"]]), Sy = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, Dy = { class: "mm-prp__bar" }, Cy = { class: "ss-muted" }, Ty = ["disabled"], Iy = {
  key: 0,
  class: "ss-note warn"
}, My = {
  key: 1,
  class: "ss-note danger"
}, Ay = {
  key: 2,
  class: "ss-empty"
}, zy = { class: "mm-prp__stack" }, jy = ["disabled", "aria-label"], Ly = ["aria-label"], Fy = ["tabindex", "aria-selected", "data-id", "data-test", "onClick"], Oy = ["disabled", "aria-label"], Py = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectReports",
  props: {
    project: {},
    focusReportId: { default: "" },
    canGenerate: { type: Boolean, default: !1 }
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = $e.useNotificationStore(), a = e.ref(!1), c = e.ref(""), o = e.ref(0), m = e.ref(""), r = e.ref(null);
    let N = null;
    const y = e.computed(() => {
      const w = [...n.project.weeklyReports ?? []];
      return r.value && !w.some((f) => f.id === r.value.id) && w.push(r.value), w.sort((f, E) => E.generatedAt - f.generatedAt);
    }), v = e.computed(() => y.value.find((w) => w.id === m.value) ?? y.value[0] ?? null), _ = e.computed(() => ke.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [n.project.id, n.focusReportId], () => {
      m.value = n.focusReportId && y.value.some((w) => w.id === n.focusReportId) ? n.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => n.project.id, () => {
      r.value = null, c.value = "";
    });
    const b = e.ref(null), u = e.reactive({ left: !1, right: !1 });
    function p() {
      const w = b.value;
      if (!w) {
        u.left = !1, u.right = !1;
        return;
      }
      const f = w.scrollWidth - w.clientWidth, E = Math.abs(w.scrollLeft), h = getComputedStyle(w).direction === "rtl", A = E <= 1, K = E >= f - 1;
      u.left = f > 1 && (h ? !K : !A), u.right = f > 1 && (h ? !A : !K);
    }
    function k(w) {
      const f = b.value;
      f && f.scrollBy({ left: w * Math.max(160, f.clientWidth * 0.8), behavior: "smooth" });
    }
    function H(w) {
      const f = b.value;
      !f || f.scrollWidth <= f.clientWidth || Math.abs(w.deltaY) <= Math.abs(w.deltaX) || (f.scrollLeft += w.deltaY, w.preventDefault());
    }
    function L(w) {
      e.nextTick(() => {
        b.value?.querySelector(`[data-id="${CSS.escape(w)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    }
    function T(w) {
      m.value = w, L(w);
    }
    function M(w) {
      const f = y.value;
      if (!f.length) return;
      const E = b.value ? getComputedStyle(b.value).direction === "rtl" : !1, h = Math.max(0, f.findIndex((K) => K.id === v.value?.id));
      let A = h;
      if (w.key === "ArrowRight") A = E ? h - 1 : h + 1;
      else if (w.key === "ArrowLeft") A = E ? h + 1 : h - 1;
      else if (w.key === "Home") A = 0;
      else if (w.key === "End") A = f.length - 1;
      else return;
      w.preventDefault(), A = Math.max(0, Math.min(f.length - 1, A)), T(f[A].id), e.nextTick(() => b.value?.querySelector(`[data-id="${CSS.escape(f[A].id)}"]`)?.focus());
    }
    const z = typeof ResizeObserver < "u" ? new ResizeObserver(() => p()) : null;
    e.watch(b, (w, f) => {
      f && z?.unobserve(f), w && z?.observe(w), p();
    }), e.onMounted(p), e.watch(() => y.value.length, () => {
      e.nextTick(p);
    }), e.watch(() => v.value?.id, (w) => {
      w && L(w);
    });
    async function U() {
      a.value = !0, c.value = "", o.value = 0;
      const w = Date.now();
      N = setInterval(() => {
        o.value = Math.floor((Date.now() - w) / 1e3);
      }, 1e3);
      try {
        const f = await ne("project.report.generate", { id: n.project.id });
        f?.id && (r.value = f, m.value = f.id), d.success(t.t("进度报告已生成")), i("changed");
      } catch (f) {
        c.value = re.errorMessage(f);
      } finally {
        a.value = !1, N && clearInterval(N), N = null;
      }
    }
    return e.onBeforeUnmount(() => {
      N && clearInterval(N), z?.disconnect();
    }), (w, f) => (e.openBlock(), e.createElementBlock("div", Sy, [
      e.createElementVNode("div", Dy, [
        e.createElementVNode(
          "p",
          Cy,
          e.toDisplayString(l.canGenerate ? w.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: _.value }) : w.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: _.value })),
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
          disabled: a.value,
          "data-test": "mm-report-generate",
          onClick: U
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
            e.toDisplayString(a.value ? w.$t("生成中… {s} 秒", { s: o.value }) : w.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, Ty)) : e.createCommentVNode("v-if", !0)
      ]),
      a.value && o.value > 60 ? (e.openBlock(), e.createElementBlock("p", Iy, [
        f[3] || (f[3] = e.createElementVNode(
          "i",
          { class: "ri-time-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(w.$t("比平时慢，模型还在写叙述；数字已由系统算好，模型不可用时会用模板兜底。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", My, [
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
      y.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          e.createCommentVNode(" 上下结构（2026-12-02）：上面一行日期卡片，超出一行左右滚动选择；下面是选中的报告 "),
          e.createElementVNode("div", zy, [
            e.createElementVNode(
              "div",
              {
                class: e.normalizeClass(["mm-prp__strip", { overflow: u.left || u.right }])
              },
              [
                u.left || u.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !u.left,
                  "aria-label": w.$t("向左滚动"),
                  "data-test": "mm-report-prev",
                  onClick: f[0] || (f[0] = (E) => k(-1))
                }, [...f[5] || (f[5] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-left-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, jy)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  ref_key: "listEl",
                  ref: b,
                  class: "mm-prp__list",
                  role: "listbox",
                  "aria-orientation": "horizontal",
                  "aria-label": w.$t("进度报告列表"),
                  onScrollPassive: p,
                  onWheel: H,
                  onKeydown: M
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(y.value, (E) => (e.openBlock(), e.createElementBlock("li", {
                      key: E.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        tabindex: E.id === v.value?.id ? 0 : -1,
                        "aria-selected": E.id === v.value?.id,
                        class: e.normalizeClass({ on: E.id === v.value?.id }),
                        "data-id": E.id,
                        "data-test": `mm-report-${E.id}`,
                        onClick: (h) => T(E.id)
                      }, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(E.periodFrom && E.periodTo ? `${e.unref(xe)(E.periodFrom)} ~ ${e.unref(xe)(E.periodTo)}` : e.unref(We)(E.generatedAt)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(w.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Ke)(E.stats?.completionRate), n: E.stats?.overdue ?? 0 })),
                          1
                          /* TEXT */
                        )
                      ], 10, Fy)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, Ly),
                u.left || u.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !u.right,
                  "aria-label": w.$t("向右滚动"),
                  "data-test": "mm-report-next",
                  onClick: f[1] || (f[1] = (E) => k(1))
                }, [...f[6] || (f[6] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, Oy)) : e.createCommentVNode("v-if", !0)
              ],
              2
              /* CLASS */
            ),
            v.value ? (e.openBlock(), e.createBlock(Ml, {
              key: 0,
              report: v.value
            }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
          ])
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Ay,
        e.toDisplayString(w.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Uy = /* @__PURE__ */ pe(Py, [["__scopeId", "data-v-04251c77"]]), Ry = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, qy = {
  key: 0,
  class: "ss-note danger"
}, Hy = {
  key: 1,
  class: "ss-empty"
}, Ky = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, Wy = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, Gy = ["disabled"], xy = {
  key: 0,
  class: "ss-note info"
}, Yy = {
  key: 1,
  class: "mm-psm__bar"
}, Jy = { class: "ss-muted" }, Qy = ["disabled"], Xy = ["disabled"], Zy = ["disabled"], ef = { class: "ss-muted" }, tf = ["disabled"], lf = ["disabled"], nf = {
  key: 2,
  class: "ss-note info"
}, af = {
  key: 3,
  class: "ss-note ok"
}, of = ["aria-label"], sf = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, d = Me.useDialog(), a = $e.useNotificationStore(), c = e.ref(!1), o = e.ref(""), m = e.ref(""), r = e.ref(!1), N = e.ref(""), y = e.ref(Date.now());
    let v = null;
    const _ = e.computed(() => n.project.summary ?? null), b = e.computed(() => n.members?.find((M) => M.id === _.value?.approvedBy)?.name || ""), u = e.computed(() => {
      const M = n.project.closeCheck?.at, z = M ? Math.max(0, Math.floor((y.value - M) / 1e3)) : 0;
      return M ? z > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(z / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: z }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => n.project.id, () => {
      r.value = !1, m.value = "";
    }), e.onMounted(() => {
      v = setInterval(() => {
        y.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      v && clearInterval(v);
    });
    async function p(M, z, U, w) {
      c.value = !0, o.value = M, m.value = "";
      try {
        return await ne(z, U), a.success(w), i("changed"), !0;
      } catch (f) {
        return m.value = re.errorMessage(f), !1;
      } finally {
        c.value = !1, o.value = "";
      }
    }
    function k() {
      N.value = _.value?.markdown ?? "", r.value = !0;
    }
    async function H() {
      await p("save", "project.summary.save", { id: n.project.id, markdown: N.value }, t.t("总结报告已保存")) && (r.value = !1);
    }
    async function L(M) {
      M && !await d.confirm({
        title: t.t("重新生成总结报告"),
        message: _.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!_.value?.editedAt
      }) || await p("regen", "project.summary.regenerate", { id: n.project.id }, t.t("总结报告已重新生成"));
    }
    async function T() {
      await d.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await p("approve", "project.summary.approve", { id: n.project.id }, t.t("项目已归档"));
    }
    return (M, z) => (e.openBlock(), e.createElementBlock("div", Ry, [
      m.value ? (e.openBlock(), e.createElementBlock("p", qy, [
        z[4] || (z[4] = e.createElementVNode(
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
        Hy,
        e.toDisplayString(M.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : _.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          l.generating ? (e.openBlock(), e.createElementBlock("p", xy, [
            z[8] || (z[8] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(M.$t("AI 正在重新生成总结报告，生成完会自动刷新")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          l.project.status === "closing" && l.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", Yy, [
            r.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  ef,
                  e.toDisplayString(M.$t("直接改 Markdown 正文；统计数字以系统计算为准，不随正文修改。")),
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
                  onClick: z[2] || (z[2] = (U) => r.value = !1)
                }, e.toDisplayString(M.$t("取消")), 9, tf),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || !N.value.trim(),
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
                    e.toDisplayString(M.$t("保存修改")),
                    1
                    /* TEXT */
                  )
                ], 8, lf)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Jy,
                  e.toDisplayString(M.$t("看一遍总结，需要的话在线修改；审核通过后项目归档，全部只读，并通知项目成员。")),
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
                  onClick: k
                }, [
                  z[9] || (z[9] = e.createElementVNode(
                    "i",
                    { class: "ri-edit-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(M.$t("在线修改")),
                    1
                    /* TEXT */
                  )
                ], 8, Qy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-regen",
                  onClick: z[1] || (z[1] = (U) => L(!0))
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(c.value && o.value === "regen" ? "ri-loader-4-line spin" : "ri-refresh-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(M.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, Xy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-approve",
                  onClick: T
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(c.value && o.value === "approve" ? "ri-loader-4-line spin" : "ri-checkbox-circle-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createTextVNode(
                    e.toDisplayString(M.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, Zy)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : l.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", nf, [
            z[12] || (z[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(M.$t("总结报告待项目负责人审核，审核通过后项目归档。")),
              1
              /* TEXT */
            )
          ])) : l.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", af, [
            z[13] || (z[13] = e.createElementVNode(
              "i",
              { class: "ri-archive-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(M.$t("项目已归档，全部内容只读。")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          r.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": z[3] || (z[3] = (U) => N.value = U),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": M.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, of)), [
            [e.vModelText, N.value]
          ]) : (e.openBlock(), e.createBlock(Ml, {
            key: 5,
            report: _.value,
            "approver-name": b.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          l.generating || c.value && o.value === "regen" ? (e.openBlock(), e.createElementBlock("div", Ky, [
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
                e.toDisplayString(M.$t("AI 正在生成项目总结报告…")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(u.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", Wy, [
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
                e.toDisplayString(M.$t("总结报告还没有生成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(l.isOwner ? M.$t("上次生成可能没成功，点「重新生成」再试一次") : M.$t("等项目负责人重新生成")),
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
              onClick: z[0] || (z[0] = (U) => L(!1))
            }, [
              z[6] || (z[6] = e.createElementVNode(
                "i",
                { class: "ri-refresh-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(M.$t("重新生成")),
                1
                /* TEXT */
              )
            ], 8, Gy)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), rf = /* @__PURE__ */ pe(sf, [["__scopeId", "data-v-a7ff6e93"]]), Al = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!Al) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const Ct = Al.default, cf = { class: "mm-pp" }, df = {
  key: 0,
  class: "mm-pp__chosen"
}, mf = ["aria-label", "onClick"], uf = { key: 1 }, pf = { class: "mm-pp__search" }, vf = ["placeholder"], kf = ["aria-multiselectable"], gf = { class: "mm-pp__dept" }, yf = ["aria-selected", "disabled", "data-test", "onClick"], ff = { key: 0 }, $f = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Nf = {
  key: 0,
  class: "mm-pp__empty"
}, Ef = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, d = e.ref(""), a = e.computed(() => {
      const v = n.modelValue;
      return Array.isArray(v) ? v : v ? [v] : [];
    }), c = (v) => a.value.includes(v), o = (v) => n.depts.find((_) => _.id === v)?.name || "", m = e.computed(() => n.people.filter((v) => !v.left)), r = e.computed(() => a.value.map((v) => n.people.find((_) => _.id === v)).filter((v) => !!v)), N = e.computed(() => {
      const v = [], _ = /* @__PURE__ */ new Map();
      for (const b of m.value) {
        if (!Kt(b, o(b.deptId), d.value)) continue;
        const u = _.get(b.deptId) ?? [];
        u.push(b), _.set(b.deptId, u);
      }
      for (const b of n.depts) {
        const u = _.get(b.id);
        u?.length && v.push({ id: b.id, name: b.name, people: u }), _.delete(b.id);
      }
      for (const [b, u] of _) v.push({ id: b, name: o(b) || "—", people: u });
      return v;
    });
    function y(v) {
      if (!n.multiple) {
        i("update:modelValue", v);
        return;
      }
      if (c(v)) {
        if (n.locked?.includes(v)) return;
        i("update:modelValue", a.value.filter((_) => _ !== v));
      } else
        i("update:modelValue", [...a.value, v]);
    }
    return (v, _) => (e.openBlock(), e.createElementBlock("div", cf, [
      l.multiple && r.value.length ? (e.openBlock(), e.createElementBlock("div", df, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(r.value, (b) => (e.openBlock(), e.createElementBlock("span", {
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
            l.locked?.includes(b.id) ? (e.openBlock(), e.createElementBlock(
              "em",
              uf,
              e.toDisplayString(l.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": v.$t("移除 {name}", { name: b.name }),
              onClick: (u) => y(b.id)
            }, [..._[1] || (_[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, mf))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", pf, [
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
          "onUpdate:modelValue": _[0] || (_[0] = (b) => d.value = b),
          type: "search",
          placeholder: v.$t("搜索姓名、部门")
        }, null, 8, vf), [
          [e.vModelText, d.value]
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
          e.renderList(N.value, (b) => (e.openBlock(), e.createElementBlock("li", {
            key: b.id
          }, [
            e.createElementVNode(
              "p",
              gf,
              e.toDisplayString(b.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(b.people, (u) => (e.openBlock(), e.createElementBlock("button", {
                key: u.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: c(u.id) }]),
                "aria-selected": c(u.id),
                disabled: l.locked?.includes(u.id) && c(u.id),
                "data-test": `mm-pp-${u.id}`,
                onClick: (p) => y(u.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(fe)(u.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(fe)(u.name).text),
                  5
                  /* TEXT, STYLE */
                ),
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(u.name),
                  1
                  /* TEXT */
                ),
                u.title ? (e.openBlock(), e.createElementBlock(
                  "small",
                  ff,
                  e.toDisplayString(u.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                c(u.id) ? (e.openBlock(), e.createElementBlock("b", $f)) : e.createCommentVNode("v-if", !0)
              ], 10, yf))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        N.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          Nf,
          e.toDisplayString(v.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, kf)
    ]));
  }
}), Qe = /* @__PURE__ */ pe(Ef, [["__scopeId", "data-v-60f28bb6"]]), Vf = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, hf = { class: "ss-muted" }, bf = {
  key: 0,
  class: "ss-muted"
}, _f = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, Bf = ["disabled"], wf = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, d = e.ref([]), a = e.ref([]), c = e.ref([]), o = e.ref(!1), m = e.ref(""), r = e.computed(() => c.value.length !== n.memberIds.length || c.value.some((v) => !n.memberIds.includes(v))), N = e.computed(() => n.memberIds.filter((v) => !c.value.includes(v)).map((v) => d.value.find((_) => _.id === v)?.name || n.members?.find((_) => _.id === v)?.name || v));
    e.watch(() => n.open, async (v) => {
      if (v) {
        c.value = [...n.memberIds], m.value = "";
        try {
          const _ = await ne("people.list"), b = (n.members ?? []).filter((u) => !(_?.people ?? []).some((p) => p.id === u.id)).map((u) => ({ ...u, left: !1 }));
          d.value = [..._?.people ?? [], ...b], a.value = _?.depts ?? [];
        } catch (_) {
          m.value = re.errorMessage(_);
        }
      }
    }, { immediate: !0 });
    async function y() {
      o.value = !0, m.value = "";
      try {
        const v = [.../* @__PURE__ */ new Set([n.ownerId, ...c.value])], _ = await ne("project.members", { id: n.projectId, memberIds: v });
        i("saved", _);
      } catch (v) {
        m.value = re.errorMessage(v);
      } finally {
        o.value = !1;
      }
    }
    return (v, _) => (e.openBlock(), e.createBlock(Ct, {
      open: l.open,
      title: v.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: _[2] || (_[2] = (b) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: _[1] || (_[1] = (b) => i("close"))
          },
          e.toDisplayString(v.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: o.value || !r.value,
          "data-test": "mm-pm-save",
          onClick: y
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
            e.toDisplayString(v.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, Bf)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Vf, [
          e.createElementVNode(
            "p",
            hf,
            e.toDisplayString(v.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: c.value,
            "onUpdate:modelValue": _[0] || (_[0] = (b) => c.value = b),
            people: d.value,
            depts: a.value,
            locked: [l.ownerId],
            "locked-hint": v.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          N.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            bf,
            e.toDisplayString(v.$t("将移除：{names}", { names: N.value.join(v.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          m.value ? (e.openBlock(), e.createElementBlock("p", _f, [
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
}), Sf = /* @__PURE__ */ pe(wf, [["__scopeId", "data-v-a1802897"]]), Df = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, Cf = {
  key: 0,
  class: "mm-pd__loading"
}, Tf = {
  key: 1,
  class: "ss-note danger"
}, If = { class: "mm-pd__head" }, Mf = { class: "mm-pd__titlerow" }, Af = ["title"], zf = ["aria-label"], jf = ["aria-current"], Lf = ["aria-label", "aria-expanded"], Ff = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, Of = ["disabled"], Pf = ["disabled"], Uf = { class: "mm-pd__metarow" }, Rf = { class: "mm-pd__meta" }, qf = ["aria-label"], Hf = ["title", "aria-label"], Kf = ["title"], Wf = {
  key: 0,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, Gf = ["aria-label"], xf = { class: "ss-muted" }, Yf = { class: "mm-block-list" }, Jf = { class: "t" }, Qf = ["onClick"], Xf = {
  class: "mm-pd__tabs",
  role: "tablist"
}, Zf = ["aria-selected", "data-test", "onClick"], e1 = { key: 0 }, ul = 10, t1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = Me.useDialog(), a = $e.useNotificationStore(), c = e.ref(null), o = e.ref(!1), m = e.ref(!1), r = e.ref(""), N = e.ref("gantt"), y = e.ref(""), v = e.ref(null), _ = e.ref(!1), b = e.ref(!1), u = e.ref(null), p = e.computed(() => c.value?.project ?? null), k = e.computed(() => p.value ? Jr(p.value.status) : 0), H = e.computed(() => !!p.value && p.value.ownerId === ke.value?.me.person?.id), L = e.computed(() => [
      { key: "gantt", title: t.t("甘特图"), count: void 0 },
      { key: "reports", title: t.t("进度报告"), count: p.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]), T = t.listSeparator(), M = e.computed(() => {
      const G = c.value?.members ?? [], I = p.value?.ownerId;
      return [...G.filter((S) => S.id === I), ...G.filter((S) => S.id !== I)];
    }), z = e.computed(() => M.value.length > ul ? M.value.slice(0, ul - 1) : M.value), U = e.computed(() => M.value.slice(z.value.length));
    let w = 0, f = !1;
    async function E() {
      const G = n.projectId;
      if (!G) return;
      const I = ++w;
      o.value = !0;
      try {
        const S = await ne("project.get", { id: G });
        if (f || I !== w || G !== n.projectId) return;
        c.value = S, i("role", Yr(S.project, ke.value?.me.person?.id)), r.value = "";
      } catch (S) {
        !f && I === w && (r.value = re.errorMessage(S));
      } finally {
        !f && I === w && (o.value = !1);
      }
    }
    e.watch(() => n.projectId, () => {
      c.value = null, v.value = null, _.value = !1, b.value = !1, y.value = "", N.value = "gantt", E();
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      E();
    }), e.watch(() => n.focus?.seq, () => {
      n.focus && (N.value = n.focus.tab, y.value = n.focus.reportId || "");
    }, { immediate: !0 });
    async function h() {
      if (!p.value || m.value) return;
      const G = p.value.id;
      if (!(!await d.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || f || n.projectId !== G)) {
        m.value = !0, r.value = "";
        try {
          const S = await ne("project.close", { id: G });
          if (f) return;
          if (n.projectId !== G) {
            i("changed");
            return;
          }
          S?.ok ? (v.value = null, a.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), N.value = "summary") : v.value = Xr(S?.items), await E(), i("changed");
        } catch (S) {
          !f && n.projectId === G && (r.value = re.errorMessage(S));
        } finally {
          f || (m.value = !1);
        }
      }
    }
    async function A() {
      await E(), i("changed");
    }
    async function K() {
      b.value = !1, a.success(t.t("成员已更新")), await E(), i("changed");
    }
    function Y(G) {
      _.value && u.value && !u.value.contains(G.target) && (_.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", Y)), e.onBeforeUnmount(() => {
      f = !0, document.removeEventListener("click", Y);
    }), (G, I) => (e.openBlock(), e.createElementBlock("section", Df, [
      o.value && !c.value ? (e.openBlock(), e.createElementBlock("p", Cf, [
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
      r.value ? (e.openBlock(), e.createElementBlock("p", Tf, [
        I[6] || (I[6] = e.createElementVNode(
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
      c.value && p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", If, [
            e.createElementVNode("div", Mf, [
              e.createElementVNode("h3", {
                title: p.value.desc || void 0
              }, e.toDisplayString(p.value.name), 9, Af),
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
                  e.renderList(e.unref(Sl), (S, J) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: S },
                    [
                      J > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: J <= k.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: J < k.value, on: J === k.value }]),
                        "aria-current": J === k.value ? "step" : void 0
                      }, [
                        I[7] || (I[7] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(mt)[S]),
                          1
                          /* TEXT */
                        )
                      ], 10, jf)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, zf),
              e.createElementVNode(
                "div",
                {
                  ref_key: "moreEl",
                  ref: u,
                  class: "mm-more"
                },
                [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "mm-more__btn",
                    "aria-label": G.$t("更多"),
                    "aria-expanded": _.value,
                    "data-test": "mm-project-more",
                    onClick: I[0] || (I[0] = e.withModifiers((S) => _.value = !_.value, ["stop"]))
                  }, [...I[8] || (I[8] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, Lf),
                  _.value ? (e.openBlock(), e.createElementBlock("div", Ff, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !c.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: I[1] || (I[1] = (S) => {
                        _.value = !1, b.value = !0;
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
                    ], 8, Of),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: I[2] || (I[2] = (S) => {
                        _.value = !1, E();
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
              c.value.can.close && p.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn primary",
                disabled: m.value,
                "data-test": "mm-project-close",
                onClick: h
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
                  e.toDisplayString(G.$t("发起结项")),
                  1
                  /* TEXT */
                )
              ], 8, Pf)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 负责人 / 成员数 / 创建时间 + 成员头像（2026-12-02 从概览挪上来） "),
            e.createElementVNode("div", Uf, [
              e.createElementVNode(
                "p",
                Rf,
                e.toDisplayString(G.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: c.value.ownerName, n: c.value.members.length, date: e.unref(Ft)(p.value.createdAt) })),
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
                  e.renderList(z.value, (S) => (e.openBlock(), e.createElementBlock("i", {
                    key: S.id,
                    role: "listitem",
                    class: e.normalizeClass({ owner: S.id === p.value.ownerId }),
                    style: e.normalizeStyle({ background: e.unref(fe)(S.name).color }),
                    title: S.id === p.value.ownerId ? G.$t("{name}（负责人）", { name: S.name }) : S.name,
                    "aria-label": S.name
                  }, e.toDisplayString(e.unref(fe)(S.name).text), 15, Hf))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                U.value.length ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  role: "listitem",
                  class: "more",
                  title: U.value.map((S) => S.name).join(e.unref(T)),
                  "data-test": "mm-project-members-more"
                }, "+" + e.toDisplayString(U.value.length), 9, Kf)) : e.createCommentVNode("v-if", !0)
              ], 8, qf)) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          v.value ? (e.openBlock(), e.createElementBlock("section", Wf, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(G.$t("结项检查未通过，还有 {n} 项未完成", { n: v.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": G.$t("关闭"),
                onClick: I[3] || (I[3] = (S) => v.value = null)
              }, [...I[12] || (I[12] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Gf)
            ]),
            e.createElementVNode(
              "p",
              xf,
              e.toDisplayString(G.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", Yf, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(v.value, (S) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${S.kind}-${S.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(yt)(S, c.value.tasks, { canArbitrate: !!c.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(yt)(S, c.value.tasks, { canArbitrate: !!c.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", Jf, [
                    e.createTextVNode(
                      e.toDisplayString(S.title),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "small",
                      null,
                      " · " + e.toDisplayString(S.reason),
                      1
                      /* TEXT */
                    )
                  ]),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    onClick: (J) => e.unref(Ce)(e.unref(yt)(S, c.value.tasks, { canArbitrate: !!c.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(yt)(S, c.value.tasks, { canArbitrate: !!c.value.can.close }).action) + " ",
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
                  ], 8, Qf)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("nav", Xf, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(L.value, (S) => (e.openBlock(), e.createElementBlock("button", {
                key: S.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === S.key,
                class: e.normalizeClass({ on: N.value === S.key }),
                "data-test": `mm-pd-tab-${S.key}`,
                onClick: (J) => N.value = S.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(S.title),
                  1
                  /* TEXT */
                ),
                S.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  e1,
                  e.toDisplayString(S.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, Zf))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          N.value === "gantt" ? (e.openBlock(), e.createBlock(gy, {
            key: 1,
            meetings: c.value.meetings,
            tasks: c.value.tasks
          }, null, 8, ["meetings", "tasks"])) : N.value === "reports" ? (e.openBlock(), e.createBlock(Uy, {
            key: 2,
            project: p.value,
            "focus-report-id": y.value,
            "can-generate": c.value.can.generateReport ?? p.value.status !== "archived",
            onChanged: A
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(rf, {
            key: 3,
            project: p.value,
            can: c.value.can,
            members: c.value.members,
            generating: !!c.value.summaryGenerating,
            "is-owner": H.value,
            onChanged: A
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value && p.value ? (e.openBlock(), e.createBlock(Sf, {
        key: 3,
        open: b.value,
        "project-id": p.value.id,
        "owner-id": p.value.ownerId,
        "member-ids": p.value.memberIds,
        members: c.value.members,
        onClose: I[4] || (I[4] = (S) => b.value = !1),
        onSaved: K
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), l1 = /* @__PURE__ */ pe(t1, [["__scopeId", "data-v-eaf6aae5"]]), n1 = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, a1 = { class: "ss-field" }, o1 = ["placeholder"], s1 = { class: "ss-field" }, r1 = ["placeholder"], i1 = { class: "mm-pcd__cols" }, c1 = { class: "mm-pcd__f" }, d1 = { class: "mm-pcd__f" }, m1 = { class: "ss-muted" }, u1 = {
  key: 0,
  class: "ss-note danger"
}, p1 = ["disabled"], v1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = e.ref([]), a = e.ref([]), c = e.ref(!1), o = e.ref(""), m = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), r = e.computed(() => [.../* @__PURE__ */ new Set([...m.ownerId ? [m.ownerId] : [], ...m.memberIds])]);
    e.watch(() => n.open, async (y) => {
      if (!y) return;
      const v = ke.value?.me.person?.id || "";
      Object.assign(m, { name: "", desc: "", ownerId: v, memberIds: v ? [v] : [] }), o.value = "";
      try {
        const _ = await ne("people.list");
        d.value = _?.people ?? [], a.value = _?.depts ?? [];
      } catch (_) {
        o.value = re.errorMessage(_);
      }
    }, { immediate: !0 }), e.watch(() => m.ownerId, (y) => {
      y && !m.memberIds.includes(y) && (m.memberIds = [y, ...m.memberIds]);
    });
    async function N() {
      c.value = !0, o.value = "";
      try {
        const y = await ne("project.create", { name: m.name.trim(), desc: m.desc.trim(), ownerId: m.ownerId, memberIds: r.value });
        i("created", y);
      } catch (y) {
        o.value = re.errorMessage(y);
      } finally {
        c.value = !1;
      }
    }
    return (y, v) => (e.openBlock(), e.createBlock(Ct, {
      open: l.open,
      title: y.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: v[5] || (v[5] = (_) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: v[4] || (v[4] = (_) => i("close"))
          },
          e.toDisplayString(y.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !m.name.trim() || !m.ownerId,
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
        ], 8, p1)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", n1, [
          e.createElementVNode("label", a1, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(y.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": v[0] || (v[0] = (_) => m.name = _),
              type: "text",
              maxlength: "60",
              placeholder: y.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, o1), [
              [e.vModelText, m.name]
            ])
          ]),
          e.createElementVNode("label", s1, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(y.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": v[1] || (v[1] = (_) => m.desc = _),
              rows: "3",
              placeholder: y.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, r1), [
              [e.vModelText, m.desc]
            ])
          ]),
          e.createElementVNode("div", i1, [
            e.createElementVNode("div", c1, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(y.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: m.ownerId,
                "onUpdate:modelValue": v[2] || (v[2] = (_) => m.ownerId = _),
                people: d.value,
                depts: a.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", d1, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(y.$t("项目成员（{n} 人）", { n: r.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: m.memberIds,
                "onUpdate:modelValue": v[3] || (v[3] = (_) => m.memberIds = _),
                people: d.value,
                depts: a.value,
                locked: m.ownerId ? [m.ownerId] : [],
                "locked-hint": y.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            m1,
            e.toDisplayString(y.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          o.value ? (e.openBlock(), e.createElementBlock("p", u1, [
            v[6] || (v[6] = e.createElementVNode(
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
}), k1 = /* @__PURE__ */ pe(v1, [["__scopeId", "data-v-ed67c1d7"]]), g1 = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, y1 = { class: "mm-pagehead" }, f1 = { class: "mm-search" }, $1 = ["placeholder", "aria-label"], N1 = { class: "mm-pagehead__right" }, E1 = ["aria-label"], V1 = ["aria-selected", "data-test", "onClick"], h1 = {
  key: 0,
  class: "ss-note danger"
}, b1 = { class: "mm-projects__grid" }, _1 = { class: "mm-plist" }, B1 = {
  key: 0,
  class: "mm-plist__empty"
}, w1 = {
  key: 1,
  class: "mm-plist__empty"
}, S1 = ["data-test", "onClick"], D1 = { class: "mm-pcard__top" }, C1 = {
  key: 0,
  class: "mm-pcard__over"
}, T1 = { class: "mm-pcard__bot" }, I1 = { class: "mm-bar" }, M1 = { class: "owner" }, A1 = { class: "mm-plist__foot" }, z1 = { class: "mm-projects__detail" }, j1 = {
  key: 1,
  class: "mm-projects__none"
}, L1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = ["active", "closing", "archived"], d = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, a = $e.useNotificationStore(), c = e.ref([]), o = e.ref("active"), m = e.ref(""), r = e.ref(""), N = e.ref(0), y = e.ref(null), v = e.ref(!1), _ = e.ref(!1), b = e.ref(""), u = n;
    function p(S) {
      ht.value = S, u("role", S);
    }
    e.watch(r, (S) => {
      S || p("");
    });
    const k = e.computed(() => Object.fromEntries(i.map((S) => [S, c.value.filter((J) => J.status === S).length]))), H = e.computed(() => {
      const S = m.value.trim().toLowerCase();
      return c.value.filter((J) => J.status === o.value && (!S || `${J.name} ${J.ownerName}`.toLowerCase().includes(S)));
    }), L = (S) => typeof S.rate == "number" && Number.isFinite(S.rate) ? Ke(S.rate) : Bl(S.done, S.total);
    async function T() {
      _.value = !0;
      try {
        const S = await ne("project.list", {});
        c.value = Array.isArray(S) ? S : [], b.value = "", z();
      } catch (S) {
        b.value = re.errorMessage(S);
      } finally {
        _.value = !1;
      }
    }
    let M = !0;
    function z() {
      const S = c.value.find((J) => J.id === r.value);
      if (S) {
        S.status !== o.value && (o.value = S.status);
        return;
      }
      if (!(r.value && y.value)) {
        if (M && !k.value[o.value]) {
          const J = i.find((ae) => k.value[ae] > 0);
          J && (o.value = J);
        }
        M = !1, r.value = H.value[0]?.id ?? "";
      }
    }
    e.watch(o, () => {
      H.value.some((S) => S.id === r.value) || (r.value = H.value[0]?.id ?? "");
    });
    function U(S) {
      r.value = S, y.value = null;
    }
    async function w(S) {
      if (c.value.some((J) => J.id === S)) return S;
      for (const J of c.value)
        try {
          const ae = await ne("project.get", { id: J.id });
          if (ae?.project?.weeklyReports?.some((oe) => oe.id === S) || ae?.project?.summary?.id === S) return J.id;
        } catch {
        }
      return "";
    }
    async function f() {
      const S = Oe.value;
      if (S.tab !== "projects") return;
      const J = Zr(S.link);
      if (!J) return;
      let ae = J.projectId || "", oe = J.reportId;
      if (S.link?.kind === "report" && !S.link.anchor && (ae = await w(S.link.id), ae === S.link.id && (oe = void 0)), !ae) {
        a.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const ie = c.value.find((ee) => ee.id === ae);
      ie && (o.value = ie.status), m.value = "", r.value = ae, y.value = { tab: J.tab, reportId: oe, seq: S.seq };
    }
    e.watch(() => Oe.value.seq, () => {
      f();
    });
    async function E(S) {
      v.value = !1, a.success(t.t("项目已创建")), o.value = "active", m.value = "", await T(), S?.id && U(S.id);
    }
    let h = null, A = null, K = 0;
    function Y() {
      h && clearTimeout(h), h = setTimeout(() => {
        h = null, K = Date.now(), T(), N.value += 1;
      }, 250);
    }
    function G() {
      h || Date.now() - K < 800 || Y();
    }
    s({ refresh: G });
    let I = !1;
    return e.onMounted(async () => {
      K = Date.now(), await T(), !I && (await f(), !I && (A = Re((S) => {
        S.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(S.scope) || Y();
      })));
    }), e.onBeforeUnmount(() => {
      I = !0, A?.(), A = null, h && clearTimeout(h), ht.value = "";
    }), (S, J) => (e.openBlock(), e.createElementBlock("div", g1, [
      e.createCommentVNode(" 顶栏（2026-12-02）：去掉「项目」标题；搜索对齐左侧项目列表，状态筛选对齐右侧详情 "),
      e.createElementVNode("header", y1, [
        e.createElementVNode("label", f1, [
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
            "onUpdate:modelValue": J[0] || (J[0] = (ae) => m.value = ae),
            type: "search",
            placeholder: S.$t("搜索项目"),
            "aria-label": S.$t("搜索项目"),
            "data-test": "mm-projects-search"
          }, null, 8, $1), [
            [e.vModelText, m.value]
          ])
        ]),
        e.createElementVNode("div", N1, [
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": S.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(i, (ae) => e.createElementVNode("button", {
                key: ae,
                type: "button",
                role: "tab",
                "aria-selected": o.value === ae,
                class: e.normalizeClass({ on: o.value === ae }),
                "data-test": `mm-projects-filter-${ae}`,
                onClick: (oe) => o.value = ae
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(mt)[ae]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(k.value[ae]),
                  1
                  /* TEXT */
                )
              ], 10, V1)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, E1),
          J[6] || (J[6] = e.createElementVNode(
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
            onClick: J[1] || (J[1] = (ae) => v.value = !0)
          }, [
            J[5] || (J[5] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(S.$t("新建项目")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      b.value ? (e.openBlock(), e.createElementBlock("p", h1, [
        J[7] || (J[7] = e.createElementVNode(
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
      e.createElementVNode("div", b1, [
        e.createElementVNode("aside", _1, [
          _.value && !c.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            B1,
            e.toDisplayString(S.$t("加载中…")),
            1
            /* TEXT */
          )) : H.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            w1,
            e.toDisplayString(m.value ? S.$t("没有匹配的项目") : d[o.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(H.value, (ae) => (e.openBlock(), e.createElementBlock("button", {
              key: ae.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: ae.id === r.value }]),
              "data-test": `mm-project-card-${ae.id}`,
              onClick: (oe) => U(ae.id)
            }, [
              e.createElementVNode("span", D1, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(ae.name),
                  1
                  /* TEXT */
                ),
                ae.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  C1,
                  e.toDisplayString(S.$t("逾期 {n}", { n: ae.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", T1, [
                e.createElementVNode("i", I1, [
                  e.createElementVNode(
                    "b",
                    {
                      style: e.normalizeStyle({ width: `${L(ae)}%` })
                    },
                    null,
                    4
                    /* STYLE */
                  )
                ]),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(L(ae)) + "%",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  M1,
                  e.toDisplayString(ae.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, S1))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            A1,
            e.toDisplayString(S.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", z1, [
          r.value ? (e.openBlock(), e.createBlock(l1, {
            key: 0,
            "project-id": r.value,
            "refresh-seq": N.value,
            focus: y.value,
            onChanged: T,
            onRole: p
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", j1, [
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
              e.toDisplayString(c.value.length ? S.$t("选择左侧的一个项目查看详情") : S.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !c.value.length && e.unref(ke)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: J[2] || (J[2] = (ae) => v.value = !0)
            }, [
              J[8] || (J[8] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(S.$t("新建项目")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]))
        ])
      ]),
      e.createVNode(k1, {
        open: v.value,
        onClose: J[3] || (J[3] = (ae) => v.value = !1),
        onCreated: E
      }, null, 8, ["open"])
    ]));
  }
}), F1 = /* @__PURE__ */ pe(L1, [["__scopeId", "data-v-952ccf24"]]), O1 = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, P1 = { class: "mm-rec__tip" }, U1 = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, R1 = { class: "mm-rec__bar" }, q1 = ["disabled"], H1 = {
  key: 0,
  class: "mm-rec__dot"
}, K1 = { class: "mm-rec__meter" }, W1 = {
  key: 0,
  class: "ss-note warn"
}, G1 = ["src"], x1 = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, pl = 10, Y1 = 15, J1 = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(l, { emit: s }) {
    const n = s, i = e.ref("idle"), d = e.ref(0), a = e.ref(0), c = e.ref(""), o = e.ref("");
    let m = null, r = null, N = [], y = null, v = 0, _ = null, b = 0;
    function u() {
      y && (clearInterval(y), y = null), v && (cancelAnimationFrame(v), v = 0);
      try {
        m?.getTracks().forEach((T) => T.stop());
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
      for (const T of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(T)) return T;
        } catch {
        }
      return "";
    }
    async function k() {
      c.value = "", o.value && (URL.revokeObjectURL(o.value), o.value = ""), n("reset");
      try {
        m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (M) {
        c.value = M?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: M?.message || "-" }), u();
        return;
      }
      const T = p();
      try {
        r = T ? new MediaRecorder(m, { mimeType: T }) : new MediaRecorder(m);
      } catch (M) {
        c.value = t.t("这台电脑不支持录音：{p0}", { p0: M?.message || "-" }), u();
        return;
      }
      N = [], r.ondataavailable = (M) => {
        M.data && M.data.size && N.push(M.data);
      }, r.onstop = () => void L(r?.mimeType || T);
      try {
        _ = new AudioContext();
        const M = _.createAnalyser();
        M.fftSize = 1024, _.createMediaStreamSource(m).connect(M);
        const z = new Uint8Array(M.fftSize), U = () => {
          M.getByteTimeDomainData(z);
          let w = 0;
          for (const f of z) w = Math.max(w, Math.abs(f - 128));
          a.value = Math.min(100, Math.round(w / 128 * 140)), v = requestAnimationFrame(U);
        };
        U();
      } catch {
      }
      b = Date.now(), d.value = 0, i.value = "recording", r.start(250), y = setInterval(() => {
        d.value = Math.floor((Date.now() - b) / 1e3), d.value >= Y1 && H();
      }, 200);
    }
    function H() {
      r && r.state !== "inactive" && r.stop(), y && (clearInterval(y), y = null);
    }
    async function L(T) {
      const M = Math.round((Date.now() - b) / 100) / 10;
      u(), i.value = "done", d.value = Math.round(M);
      const z = new Blob(N, { type: T || "audio/webm" });
      if (!z.size) {
        c.value = t.t("没有录到声音，请重录");
        return;
      }
      o.value = URL.createObjectURL(z);
      const U = new Uint8Array(await z.arrayBuffer());
      let w = "";
      for (let E = 0; E < U.length; E += 32768) w += String.fromCharCode(...U.subarray(E, E + 32768));
      const f = /ogg/.test(T) ? "ogg" : /mp4/.test(T) ? "m4a" : "webm";
      n("recorded", { data: btoa(w), ext: f, seconds: M });
    }
    return e.onBeforeUnmount(() => {
      try {
        r && r.state !== "inactive" && r.stop();
      } catch {
      }
      u(), o.value && URL.revokeObjectURL(o.value);
    }), (T, M) => (e.openBlock(), e.createElementBlock("div", O1, [
      e.createElementVNode(
        "p",
        P1,
        e.toDisplayString(T.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        U1,
        e.toDisplayString(l.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", R1, [
        i.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", i.value === "idle" ? "primary" : ""]),
          disabled: l.disabled,
          "data-test": "mm-rec-start",
          onClick: k
        }, [
          M[0] || (M[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(i.value === "idle" ? T.$t("开始录音") : T.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, q1)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: H
        }, [
          M[1] || (M[1] = e.createElementVNode(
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
            class: e.normalizeClass(["mm-rec__time", { live: i.value === "recording", short: d.value > 0 && d.value < pl && i.value !== "recording" }])
          },
          [
            i.value === "recording" ? (e.openBlock(), e.createElementBlock("i", H1)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(T.$t("{s} 秒", { s: d.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", K1, [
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
      i.value === "done" && d.value < pl ? (e.openBlock(), e.createElementBlock("p", W1, [
        M[2] || (M[2] = e.createElementVNode(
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
      }, null, 8, G1)) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", x1, [
        M[3] || (M[3] = e.createElementVNode(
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
}), zl = /* @__PURE__ */ pe(J1, [["__scopeId", "data-v-f9d93abd"]]), Q1 = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, X1 = { class: "mm-sp__head" }, Z1 = { class: "ss-actions" }, e$ = ["disabled"], t$ = ["disabled", "title"], l$ = {
  key: 0,
  class: "ss-note warn"
}, n$ = { class: "ss-muted mm-sv__tip" }, a$ = {
  key: 2,
  class: "ss-note danger"
}, o$ = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, s$ = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, r$ = { class: "mm-sv__num" }, i$ = { class: "mm-sv__bar" }, c$ = { class: "mm-bar" }, d$ = { class: "mm-sv__tools" }, m$ = {
  class: "mm-subtabs",
  role: "tablist"
}, u$ = ["aria-selected", "data-test", "onClick"], p$ = { class: "mm-search" }, v$ = ["placeholder", "aria-label"], k$ = { class: "ss-table-wrap" }, g$ = { class: "ss-table mm-sv__table" }, y$ = { class: "mm-sv__ck" }, f$ = ["checked", "disabled", "aria-label", "title"], $$ = { class: "num" }, N$ = { key: 0 }, E$ = {
  colspan: "7",
  class: "mm-sv__empty"
}, V$ = ["data-test"], h$ = { class: "mm-sv__ck" }, b$ = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], _$ = ["data-test"], B$ = { class: "mm-sv__st" }, w$ = ["title"], S$ = ["title", "data-test"], D$ = ["title", "data-test"], C$ = { class: "mono" }, T$ = ["data-test"], I$ = { class: "mono" }, M$ = { class: "num" }, A$ = ["disabled", "data-test", "onClick"], z$ = ["disabled", "onClick"], j$ = ["disabled", "data-test", "onClick"], L$ = ["disabled", "data-test", "title", "onClick"], F$ = ["disabled", "data-test", "onClick"], O$ = ["disabled", "data-test", "onClick"], P$ = ["disabled", "data-test", "onClick"], U$ = ["disabled", "data-test", "onClick"], R$ = ["disabled", "data-test", "onClick"], q$ = ["onClick"], H$ = { class: "mm-sv__foot" }, K$ = ["aria-label"], W$ = ["disabled", "aria-label"], G$ = ["aria-current", "onClick"], x$ = ["disabled", "aria-label"], Y$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, J$ = { class: "mm-sv__f" }, Q$ = { class: "mm-sv__f" }, X$ = {
  key: 0,
  class: "ss-muted"
}, Z$ = { class: "mm-sv__consent" }, eN = {
  key: 0,
  class: "ss-note danger"
}, tN = ["disabled"], lN = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, nN = { class: "mm-sv__f" }, aN = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, oN = { class: "mm-sv__consent" }, sN = ["disabled"], rN = { key: 0 }, iN = { key: 1 }, cN = {
  key: 1,
  class: "ss-note danger"
}, dN = ["disabled"], mN = 8, uN = /* @__PURE__ */ e.defineComponent({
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
    ], n = l, i = Me.useDialog(), d = $e.useNotificationStore(), a = e.ref([]), c = e.ref(!1), o = e.ref(!1), m = e.ref(""), r = e.ref({}), N = e.ref(null), y = e.ref("all"), v = e.ref(""), _ = e.ref(1), b = e.ref(!1), u = e.reactive({ personId: "", path: "", consent: !1 }), p = e.ref(""), k = e.ref(null), H = e.ref(!1), L = e.reactive({ personId: "", consent: !1, recorded: null }), T = e.ref(""), M = e.computed(() => !!ke.value?.pushChannel || !!ke.value?.wecomConnected), z = e.computed(() => ke.value?.me.person?.id || ""), U = e.computed(() => !!ke.value?.me.isAdmin);
    function w(R) {
      const g = R.collectedBy && R.collectedBy !== R.person.id ? t.t("{name} 代为采集", { name: R.collectedByName || R.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: R.consentBy && R.consentBy !== R.person.id ? R.consentByName || R.consentBy : t.t("本人"), by: g });
    }
    function f(R) {
      const g = R.quality;
      return g ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: g.speechSec, snr: g.snrDb, lv: g.levelDb }) : "";
    }
    function E(R) {
      return (R.samples || []).map((g) => t.t("{title}（{s} 秒）", { title: g.meetingTitle || g.meetingId, s: g.seconds })).join(`
`);
    }
    const h = e.computed(() => ke.value?.pushChannel === "webhook"), A = e.computed(() => a.value.filter((R) => R.status === "collected").length), K = e.computed(() => Bl(A.value, a.value.length)), Y = (R) => R === "all" ? a.value.length : a.value.filter((g) => g.status === R).length, G = e.computed(() => a.value.filter((R) => y.value === "all" || R.status === y.value).filter((R) => Kt(R.person, R.deptName, v.value)).sort((R, g) => R.status === g.status ? (g.enrolledAt || 0) - (R.enrolledAt || 0) : R.status === "missing" ? -1 : 1)), I = e.computed(() => Dl(G.value, _.value, mN)), S = e.ref(/* @__PURE__ */ new Set()), J = e.ref(null), ae = e.computed(() => S.value.size > 0), oe = e.computed(() => G.value.filter((R) => !R.left).map((R) => R.person.id)), ie = e.computed(() => Cl(S.value, oe.value));
    e.watch([ie, J], ([R, g]) => {
      g && (g.indeterminate = R === "some");
    }, { immediate: !0 });
    const ee = e.computed(() => cl(a.value, S.value)), F = e.computed(() => a.value.filter((R) => !R.left && R.status === "missing").length), ce = e.computed(() => ae.value ? t.t("复制所选 {n} 人的链接", { n: ee.value.rows.length }) : F.value ? t.t("复制采集链接（未采集 {n} 人）", { n: F.value }) : t.t("复制采集链接")), $ = e.computed(() => ae.value ? h.value ? t.t("发到企微群（所选 {n} 人）", { n: ee.value.rows.length }) : t.t("推送给所选 {n} 人", { n: ee.value.rows.length }) : h.value ? t.t("发送到企微群（未采集 {n} 人）", { n: F.value }) : t.t("推送到企微（未采集 {n} 人）", { n: F.value }));
    function X(R) {
      if (R.left) return;
      const g = new Set(S.value);
      g.has(R.person.id) ? g.delete(R.person.id) : g.add(R.person.id), S.value = g;
    }
    function V() {
      S.value = ei(S.value, oe.value);
    }
    function q() {
      S.value = /* @__PURE__ */ new Set();
    }
    async function j() {
      c.value = !0;
      try {
        const R = await ne("voiceprint.list");
        if (a.value = Array.isArray(R) ? R : [], S.value.size) {
          const g = new Set(a.value.filter((x) => !x.left).map((x) => x.person.id)), C = new Set([...S.value].filter((x) => g.has(x)));
          C.size !== S.value.size && (S.value = C);
        }
        m.value = "";
      } catch (R) {
        m.value = re.errorMessage(R);
      } finally {
        c.value = !1;
      }
    }
    e.watch(() => n.refreshSeq, () => {
      j();
    }, { immediate: !0 }), e.watch(() => L.personId, () => {
      L.consent = !1;
    });
    const D = (R) => a.value.find((g) => g.person.id === R)?.person.name || n.people.find((g) => g.id === R)?.name || R, B = e.computed(() => {
      const R = a.value.find((x) => x.person.id === L.personId), g = R?.person || n.people.find((x) => x.id === L.personId), C = R?.deptName || n.depts.find((x) => x.id === g?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: C,
        name: g?.name || ""
      });
    });
    async function W() {
      const R = await ne("voiceprint.link"), g = {};
      if (R && typeof R == "object" && Array.isArray(R.links))
        for (const ue of R.links) ue?.personId && ue.url && (g[ue.personId] = ue.url);
      const C = ke.value?.me.person?.id, x = St(R);
      if (C && x && !g[C] && (g[C] = x), !Object.keys(g).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return r.value = g, g;
    }
    async function se() {
      o.value = !0, m.value = "";
      try {
        const R = await W(), g = cl(a.value, S.value, { fallbackAll: !0 }), C = g.rows.filter((ue) => R[ue.person.id]);
        if (!C.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const x = C.map((ue) => `${ue.person.name}${ue.deptName ? ` · ${ue.deptName}` : ""}${t.t("：")}${R[ue.person.id]}`).join(`
`);
        await Dt(x) ? d.success(g.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: C.length }) : g.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: C.length }) : t.t("已复制 {n} 人的采集链接", { n: C.length })) : m.value = t.t("复制失败，请重试");
      } catch (R) {
        m.value = re.errorMessage(R);
      } finally {
        o.value = !1;
      }
    }
    async function me(R) {
      o.value = !0, m.value = "";
      try {
        const C = (r.value[R.person.id] ? r.value : await W())[R.person.id];
        if (!C) throw new Error(t.t("没拿到 {name} 的采集链接", { name: R.person.name }));
        await Dt(C) && d.success(t.t("已复制 {name} 的采集链接", { name: R.person.name }));
      } catch (g) {
        m.value = re.errorMessage(g);
      } finally {
        o.value = !1;
      }
    }
    async function ye() {
      const R = ee.value, g = R.mode === "picked", C = g && R.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: R.collected }) : "";
      if (await i.confirm({
        title: h.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: g ? (h.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: R.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: R.rows.length })) + C : h.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        o.value = !0, m.value = "", N.value = null;
        try {
          const ue = await ne(
            "voiceprint.send",
            g ? { personIds: R.rows.map((De) => De.person.id) } : void 0
          );
          N.value = { sent: Number(ue?.sent) || 0, failed: Array.isArray(ue?.failed) ? ue.failed : [] }, ue?.skipped ? d.success(t.t("所有人都已采集过声纹，不用再发")) : N.value.failed.length || d.success(ue?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (ue) {
          m.value = re.errorMessage(ue);
        } finally {
          o.value = !1;
        }
      }
    }
    async function be(R) {
      if (await i.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: R.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        o.value = !0, m.value = "";
        try {
          await ne("voiceprint.delete", { personId: R.person.id }), d.success(t.t("已删除并撤回授权")), await j();
        } catch (C) {
          m.value = re.errorMessage(C);
        } finally {
          o.value = !1;
        }
      }
    }
    async function Ee(R) {
      if (await i.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: R.person.name, n: R.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        o.value = !0, m.value = "";
        try {
          await ne("voiceprint.samples.clear", { personId: R.person.id }), d.success(t.t("已删除补充样本")), await j();
        } catch (C) {
          m.value = re.errorMessage(C);
        } finally {
          o.value = !1;
        }
      }
    }
    async function Se(R) {
      const g = !R.autoLearn;
      if (!(!g && !await i.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: R.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        o.value = !0, m.value = "";
        try {
          await ne("voiceprint.autoLearn.set", { enabled: g, ...R.person.id !== z.value ? { personId: R.person.id } : {} }), d.success(g ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await j();
        } catch (C) {
          m.value = re.errorMessage(C);
        } finally {
          o.value = !1;
        }
      }
    }
    function ge(R) {
      Object.assign(u, { personId: R, path: "", consent: !1 }), p.value = "", k.value && (k.value.value = ""), b.value = !0;
    }
    function Te(R) {
      const g = R.target.files?.[0];
      u.path = ai(g), p.value = g && !u.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function Ie() {
      o.value = !0, p.value = "";
      try {
        await ne("voiceprint.enroll", { personId: u.personId, path: u.path, consent: !0 }), b.value = !1, d.success(t.t("声纹已采集")), await j();
      } catch (R) {
        p.value = re.errorMessage(R);
      } finally {
        o.value = !1;
      }
    }
    function Be(R) {
      Object.assign(L, { personId: R, consent: !1, recorded: null }), T.value = "", H.value = !0;
    }
    async function we() {
      if (!(!L.recorded || !L.personId)) {
        o.value = !0, T.value = "";
        try {
          const R = await ne("voiceprint.enrollData", {
            personId: L.personId,
            consent: !0,
            data: L.recorded.data,
            ext: L.recorded.ext
          });
          H.value = !1, d.success(R?.seconds ? t.t("声纹已采集（{s} 秒）", { s: R.seconds }) : t.t("声纹已采集")), await j();
        } catch (R) {
          T.value = re.errorMessage(R);
        } finally {
          o.value = !1;
        }
      }
    }
    return (R, g) => (e.openBlock(), e.createElementBlock("div", Q1, [
      e.createElementVNode("header", X1, [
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
        e.createElementVNode("div", Z1, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value || ae.value && !ee.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: se
          }, [
            g[16] || (g[16] = e.createElementVNode(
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
          ], 8, e$),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !M.value || ae.value && !ee.value.rows.length,
            title: M.value ? "" : R.$t("未连接企微"),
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
              e.toDisplayString($.value),
              1
              /* TEXT */
            )
          ], 8, t$)
        ])
      ]),
      M.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", l$, [
        g[18] || (g[18] = e.createElementVNode(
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
        n$,
        e.toDisplayString(R.$t("每人的采集链接都带本人令牌（等同免登），只能本人打开录自己的声纹；复制时按人一条一行。")),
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
            " " + e.toDisplayString(R.$t("已推送 {a} 人", { a: N.value.sent })),
            1
            /* TEXT */
          ),
          N.value.failed.length ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(R.$t("，{b} 人失败：{names}", { b: N.value.failed.length, names: N.value.failed.slice(0, 6).map((C) => R.$t("{p0}（{p1}）", { p0: D(C.personId), p1: e.unref(he)(C.error, R.$t("发送失败")) })).join(R.$t("；")) })),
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
      m.value ? (e.openBlock(), e.createElementBlock("p", a$, [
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
      ae.value ? (e.openBlock(), e.createElementBlock("div", o$, [
        g[20] || (g[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(R.$t("已选 {n} 人", { n: ee.value.rows.length })),
            1
            /* TEXT */
          ),
          ee.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(R.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: ee.value.collected })),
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
            onClick: q
          },
          e.toDisplayString(R.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", s$, [
        e.createElementVNode("div", r$, [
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
            "/ " + e.toDisplayString(R.$t("{n} 人", { n: a.value.length })),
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
        e.createElementVNode("div", i$, [
          e.createElementVNode("i", c$, [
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
            e.toDisplayString(R.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: K.value, n: a.value.length - A.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", d$, [
        e.createElementVNode("nav", m$, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(s, (C) => e.createElementVNode("button", {
              key: C.key,
              type: "button",
              role: "tab",
              "aria-selected": y.value === C.key,
              class: e.normalizeClass({ on: y.value === C.key }),
              "data-test": `mm-vp-filter-${C.key}`,
              onClick: (x) => {
                y.value = C.key, _.value = 1;
              }
            }, [
              e.createTextVNode(
                e.toDisplayString(C.title) + " ",
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(Y(C.key)),
                1
                /* TEXT */
              )
            ], 10, u$)),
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
        e.createElementVNode("label", p$, [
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
            "onUpdate:modelValue": g[0] || (g[0] = (C) => v.value = C),
            type: "search",
            placeholder: R.$t("搜索员工"),
            "aria-label": R.$t("搜索员工"),
            onInput: g[1] || (g[1] = (C) => _.value = 1)
          }, null, 40, v$), [
            [e.vModelText, v.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: g[2] || (g[2] = (C) => Be(""))
        }, [
          g[23] || (g[23] = e.createElementVNode(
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
          onClick: g[3] || (g[3] = (C) => ge(""))
        }, [
          g[24] || (g[24] = e.createElementVNode(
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
      e.createElementVNode("div", k$, [
        e.createElementVNode("table", g$, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", y$, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: J,
                  type: "checkbox",
                  checked: ie.value === "all",
                  disabled: !oe.value.length,
                  "aria-label": R.$t("全选当前筛选结果"),
                  title: R.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: oe.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: V
                }, null, 40, f$)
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
                $$,
                e.toDisplayString(R.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            I.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", N$, [
              e.createElementVNode(
                "td",
                E$,
                e.toDisplayString(c.value ? R.$t("加载中…") : R.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.value.rows, (C) => (e.openBlock(), e.createElementBlock("tr", {
                key: C.person.id,
                class: e.normalizeClass({ picked: S.value.has(C.person.id) }),
                "data-test": `mm-vp-row-${C.person.id}`
              }, [
                e.createElementVNode("td", h$, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: S.value.has(C.person.id),
                    disabled: !!C.left,
                    "aria-label": R.$t("选择 {name}", { name: C.person.name }),
                    title: C.left ? R.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${C.person.id}`,
                    onChange: (x) => X(C)
                  }, null, 40, b$)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(rt, {
                    name: C.person.name
                  }, null, 8, ["name"]),
                  C.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${C.person.id}`
                  }, e.toDisplayString(R.$t("已离职")), 9, _$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(C.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", B$, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", C.status === "collected" ? "ok" : "warn"]),
                      title: f(C)
                    }, e.toDisplayString(C.status === "collected" ? R.$t("已采集") : R.$t("未采集")), 11, w$),
                    C.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: R.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${C.person.id}`
                    }, e.toDisplayString(R.$t("建议重录")), 9, S$)) : e.createCommentVNode("v-if", !0),
                    C.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: R.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${C.person.id}`
                    }, [
                      g[26] || (g[26] = e.createElementVNode(
                        "i",
                        { class: "ri-loop-right-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(C.extraCount ? R.$t("会议补充 {n} 条", { n: C.extraCount }) : R.$t("会议补充已开")),
                        1
                        /* TEXT */
                      )
                    ], 8, D$)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", C$, [
                  e.createTextVNode(
                    e.toDisplayString(C.consentAt ? e.unref(We)(C.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  C.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${C.person.id}`
                  }, e.toDisplayString(w(C)), 9, T$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  I$,
                  e.toDisplayString(C.enrolledAt ? e.unref(We)(C.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", M$, [
                  C.status === "collected" && C.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: o.value,
                    "data-test": `mm-vp-del-${C.person.id}`,
                    onClick: (x) => be(C)
                  }, e.toDisplayString(R.$t("删除（已离职）")), 9, A$)) : C.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      C.person.id === z.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (x) => Se(C)
                          }, e.toDisplayString(C.autoLearn ? R.$t("关闭会议补充") : R.$t("开启会议补充")), 9, z$),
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
                      )) : U.value && C.autoLearn ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-learn-off-${C.person.id}`,
                            onClick: (x) => Se(C)
                          }, e.toDisplayString(R.$t("关闭会议补充")), 9, j$),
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
                      C.extraCount && (C.person.id === z.value || U.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-samples-clear-${C.person.id}`,
                            title: E(C),
                            onClick: (x) => Ee(C)
                          }, e.toDisplayString(R.$t("删除补充样本")), 9, L$),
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
                      C.needsUpdate ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 3 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-copy-${C.person.id}`,
                            onClick: (x) => me(C)
                          }, e.toDisplayString(R.$t("复制重录链接")), 9, F$),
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
                        "data-test": `mm-vp-rec-${C.person.id}`,
                        onClick: (x) => Be(C.person.id)
                      }, e.toDisplayString(R.$t("现场重录")), 9, O$),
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
                        "data-test": `mm-vp-del-${C.person.id}`,
                        onClick: (x) => be(C)
                      }, e.toDisplayString(R.$t("删除（撤回授权）")), 9, P$)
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
                        "data-test": `mm-vp-rec-${C.person.id}`,
                        onClick: (x) => Be(C.person.id)
                      }, e.toDisplayString(R.$t("现场录音")), 9, U$),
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
                        "data-test": `mm-vp-copy-${C.person.id}`,
                        onClick: (x) => me(C)
                      }, e.toDisplayString(R.$t("复制链接")), 9, R$),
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
                        onClick: (x) => ge(C.person.id)
                      }, e.toDisplayString(R.$t("代为采集")), 9, q$)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, V$))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", H$, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(R.$t("共 {n} 人", { n: G.value.length })),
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
        I.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": R.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: I.value.page <= 1,
            "aria-label": R.$t("上一页"),
            onClick: g[4] || (g[4] = (C) => _.value = I.value.page - 1)
          }, [...g[34] || (g[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, W$),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(I.value.pages, (C) => (e.openBlock(), e.createElementBlock("button", {
              key: C,
              type: "button",
              class: e.normalizeClass({ on: C === I.value.page }),
              "aria-current": C === I.value.page ? "page" : void 0,
              onClick: (x) => _.value = C
            }, e.toDisplayString(C), 11, G$))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: I.value.page >= I.value.pages,
            "aria-label": R.$t("下一页"),
            onClick: g[5] || (g[5] = (C) => _.value = I.value.page + 1)
          }, [...g[35] || (g[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, x$)
        ], 8, K$)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(Ct, {
        open: b.value,
        title: R.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: R.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: g[9] || (g[9] = (C) => b.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: g[8] || (g[8] = (C) => b.value = !1)
            },
            e.toDisplayString(R.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !u.personId || !u.path || !u.consent,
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
              e.toDisplayString(R.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, tN)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", Y$, [
            e.createElementVNode("div", J$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(R.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: u.personId,
                "onUpdate:modelValue": g[6] || (g[6] = (C) => u.personId = C),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", Q$, [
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
                  ref: k,
                  type: "file",
                  accept: ".mp3,.m4a,.wav,.aac,.amr,.flac,.ogg,.opus,.wma,.webm,.caf,.aiff,audio/*",
                  "data-test": "mm-vp-file",
                  onChange: Te
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              u.path ? (e.openBlock(), e.createElementBlock(
                "small",
                X$,
                e.toDisplayString(u.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", Z$, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": g[7] || (g[7] = (C) => u.consent = C),
                  type: "checkbox",
                  "data-test": "mm-vp-consent"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [e.vModelCheckbox, u.consent]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(R.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", eN, [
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
        title: R.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: R.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: g[15] || (g[15] = (C) => H.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: g[14] || (g[14] = (C) => H.value = !1)
            },
            e.toDisplayString(R.$t("取消")),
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
              e.toDisplayString(R.$t("提交声纹")),
              1
              /* TEXT */
            )
          ], 8, dN)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", lN, [
            e.createElementVNode("div", nN, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(R.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: L.personId,
                "onUpdate:modelValue": g[10] || (g[10] = (C) => L.personId = C),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              L.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                aN,
                e.toDisplayString(R.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            H.value ? (e.openBlock(), e.createBlock(zl, {
              key: 0,
              script: B.value,
              disabled: o.value,
              onRecorded: g[11] || (g[11] = (C) => L.recorded = C),
              onReset: g[12] || (g[12] = (C) => L.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", oN, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": g[13] || (g[13] = (C) => L.consent = C),
                type: "checkbox",
                disabled: !L.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, sN), [
                [e.vModelCheckbox, L.consent]
              ]),
              L.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                iN,
                e.toDisplayString(L.personId === z.value ? R.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : R.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                rN,
                e.toDisplayString(R.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            T.value ? (e.openBlock(), e.createElementBlock("p", cN, [
              g[38] || (g[38] = e.createElementVNode(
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
}), pN = /* @__PURE__ */ pe(uN, [["__scopeId", "data-v-69ad4877"]]), vN = {
  class: "mm-so",
  "data-test": "mm-org"
}, kN = { class: "mm-sp__head" }, gN = { class: "ss-actions" }, yN = ["disabled"], fN = ["disabled"], $N = {
  key: 0,
  class: "ss-note warn"
}, NN = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, EN = {
  key: 2,
  class: "ss-note danger"
}, VN = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, hN = { class: "mm-so__lasthead" }, bN = {
  key: 0,
  class: "ss-chip bad"
}, _N = {
  key: 0,
  class: "ss-note danger"
}, BN = { class: "mm-so__diff" }, wN = ["disabled", "aria-expanded", "onClick"], SN = {
  key: 1,
  class: "mm-so__names"
}, DN = {
  key: 4,
  class: "ss-muted"
}, CN = { class: "mm-so__cols" }, TN = ["aria-label"], IN = { class: "mm-so__cap" }, MN = ["data-test", "onClick"], AN = {
  key: 0,
  class: "ss-muted"
}, zN = { class: "ss-table-wrap" }, jN = { class: "ss-table" }, LN = { key: 0 }, FN = {
  colspan: "7",
  class: "mm-so__empty"
}, ON = ["data-test"], PN = ["placeholder"], UN = ["placeholder"], RN = { class: "mm-so__ops" }, qN = ["disabled", "onClick"], HN = ["title"], KN = { class: "mono" }, WN = { class: "mm-so__ops" }, GN = ["data-test", "onClick"], xN = /* @__PURE__ */ e.defineComponent({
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
    ], i = l, d = s, a = $e.useNotificationStore(), c = e.ref(!1), o = e.ref(""), m = e.ref(null), r = e.ref(""), N = e.ref(""), y = e.computed(() => !!ke.value?.wecomConnected), v = (E) => ke.value?.org.source !== "demo" || !!E.wecomIdManual, _ = (E) => E.mobile || E.wecomUserId && v(E) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), b = e.ref(""), u = e.reactive({ mobile: "", wecomUserId: "" });
    function p(E) {
      b.value = E.id, u.mobile = E.mobile || "", u.wecomUserId = E.wecomUserId && v(E) ? E.wecomUserId : "";
    }
    async function k(E) {
      c.value = !0, o.value = "";
      try {
        const h = { personId: E.id, mobile: u.mobile.trim() };
        (u.wecomUserId.trim() || v(E)) && (h.wecomUserId = u.wecomUserId.trim()), await ne("org.person.contact", h), b.value = "", a.success(t.t("已保存")), d("changed");
      } catch (h) {
        o.value = re.errorMessage(h);
      } finally {
        c.value = !1;
      }
    }
    async function H() {
      c.value = !0, o.value = "";
      try {
        const E = await ne("org.importFile");
        if (!E) return;
        m.value = E, a.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: E.added.length, b: E.changed.length, c: E.left.length })), d("changed");
      } catch (E) {
        o.value = re.errorMessage(E);
      } finally {
        c.value = !1;
      }
    }
    const L = e.computed(() => m.value ?? ke.value?.org.lastSync ?? null), T = e.computed(() => i.people.filter((E) => E.deptId === N.value && !E.left)), M = (E) => i.people.find((h) => h.id === E)?.name || E, z = (E) => i.people.filter((h) => h.deptId === E && !h.left).length, U = (E) => E.leaderIds.map(M).join(t.t("、")), w = (E) => {
      const h = i.depts.find((A) => A.id === N.value);
      return h ? h.leaderIds.indexOf(E) + 1 : 0;
    };
    e.watch(() => i.depts, (E) => {
      E.some((h) => h.id === N.value) || (N.value = E[0]?.id ?? "");
    }, { immediate: !0 });
    async function f() {
      c.value = !0, o.value = "";
      try {
        const E = await ne("org.sync");
        m.value = E, E?.error ? o.value = he(E.error, t.t("同步出错")) : a.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: E?.added?.length ?? 0, b: E?.changed?.length ?? 0, c: E?.left?.length ?? 0 })), d("changed");
      } catch (E) {
        o.value = re.errorMessage(E);
      } finally {
        c.value = !1;
      }
    }
    return (E, h) => (e.openBlock(), e.createElementBlock("div", vN, [
      e.createElementVNode("header", kN, [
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
              onClick: h[0] || (h[0] = (A) => e.unref(Ae)(e.unref(Ue).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(E.$t("去企微后台导出")) + " ",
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
        e.createElementVNode("div", gN, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-org-import",
            onClick: H
          }, [
            h[5] || (h[5] = e.createElementVNode(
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
          ], 8, yN),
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
          ], 8, fN)
        ])
      ]),
      y.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", $N, [
        h[6] || (h[6] = e.createElementVNode(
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
      L.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", NN, [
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
            e.renderList(L.value.warnings, (A, K) => (e.openBlock(), e.createElementBlock(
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
      o.value ? (e.openBlock(), e.createElementBlock("p", EN, [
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
      L.value ? (e.openBlock(), e.createElementBlock("section", VN, [
        e.createElementVNode("div", hN, [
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
            e.toDisplayString(e.unref(We)(L.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(E.$t("操作人 {name}", { name: M(L.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", L.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(L.value.source === "wecom" ? E.$t("企微通讯录") : L.value.source === "import" ? E.$t("导入的通讯录") : E.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          L.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            bN,
            e.toDisplayString(E.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        L.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          _N,
          e.toDisplayString(e.unref(he)(L.value.error, E.$t("同步出错"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", BN, [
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
                  disabled: !L.value[A.key].length,
                  "aria-expanded": r.value === A.key,
                  onClick: (K) => r.value = r.value === A.key ? "" : A.key
                }, [
                  e.createElementVNode(
                    "b",
                    null,
                    e.toDisplayString(L.value[A.key].length),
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
                ], 8, wN)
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
          SN,
          e.toDisplayString(L.value[r.value].map(M).join(E.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        DN,
        e.toDisplayString(E.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", CN, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": E.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            IN,
            e.toDisplayString(E.$t("部门（{n}）", { n: l.depts.length })),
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
                e.toDisplayString(E.$t("{n} 人", { n: z(A.id) })) + " · " + e.toDisplayString(E.$t("负责人 {names}", { names: U(A) || "—" })),
                1
                /* TEXT */
              )
            ], 10, MN))),
            128
            /* KEYED_FRAGMENT */
          )),
          l.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            AN,
            e.toDisplayString(E.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, TN),
        e.createElementVNode("div", zN, [
          e.createElementVNode("table", jN, [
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
              T.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", LN, [
                e.createElementVNode(
                  "td",
                  FN,
                  e.toDisplayString(E.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(T.value, (A) => (e.openBlock(), e.createElementBlock("tr", {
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
                    e.toDisplayString(A.leaderId ? M(A.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    w(A.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", w(A.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(w(A.id) === 1 ? E.$t("第一负责人") : E.$t("负责人 {n}", { n: w(A.id) })),
                      3
                      /* TEXT, CLASS */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  b.value === A.id ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": h[1] || (h[1] = (K) => u.wecomUserId = K),
                          class: "mm-so__in mono",
                          placeholder: E.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, PN), [
                          [e.vModelText, u.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": h[2] || (h[2] = (K) => u.mobile = K),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: E.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, UN), [
                          [e.vModelText, u.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", RN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: c.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (K) => k(A)
                        }, e.toDisplayString(E.$t("保存")), 9, qN),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: h[3] || (h[3] = (K) => b.value = "")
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
                        title: _(A)
                      }, e.toDisplayString(A.wecomUserId && v(A) ? A.wecomUserId : "—"), 9, HN),
                      e.createElementVNode(
                        "td",
                        KN,
                        e.toDisplayString(A.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", WN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${A.id}`,
                          onClick: (K) => p(A)
                        }, e.toDisplayString(E.$t("编辑")), 9, GN)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, ON))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), YN = /* @__PURE__ */ pe(xN, [["__scopeId", "data-v-2128e70b"]]), JN = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, QN = { class: "mm-sp__head" }, XN = {
  key: 0,
  class: "ss-note danger"
}, ZN = { class: "mm-sr__cols" }, eE = { class: "mm-sr__card" }, tE = { class: "ss-muted" }, lE = { class: "mm-sr__card" }, nE = { class: "ss-muted" }, aE = {
  key: 1,
  class: "ss-note warn"
}, oE = { class: "ss-actions" }, sE = ["disabled"], rE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = Me.useDialog(), a = $e.useNotificationStore(), c = e.ref(!1), o = e.ref(""), m = e.reactive({ adminIds: [], projectCreatorIds: [] }), r = (u, p) => u.length === p.length && u.every((k) => p.includes(k)), N = e.computed(() => !r(m.adminIds, n.settings.adminIds) || !r(m.projectCreatorIds, n.settings.projectCreatorIds)), y = e.computed(() => ke.value?.me.person?.id || ""), v = e.computed(() => !!y.value && n.settings.adminIds.includes(y.value) && !m.adminIds.includes(y.value));
    function _() {
      m.adminIds = [...n.settings.adminIds], m.projectCreatorIds = [...n.settings.projectCreatorIds];
    }
    e.watch(() => n.settings, _, { immediate: !0 });
    async function b() {
      if (!(v.value && !await d.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        c.value = !0, o.value = "";
        try {
          const u = await ne("settings.save", { patch: { adminIds: m.adminIds, projectCreatorIds: m.projectCreatorIds } });
          a.success(t.t("角色权限已保存")), i("saved", u);
        } catch (u) {
          o.value = re.errorMessage(u);
        } finally {
          c.value = !1;
        }
      }
    }
    return (u, p) => (e.openBlock(), e.createElementBlock("div", JN, [
      e.createElementVNode("header", QN, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(u.$t("角色权限")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(u.$t("菜单对所有人相同，按钮按角色显示。系统级角色只有两类：管理员（系统设置、切换当前身份）和可新建项目的人；项目负责人、主持人、发言人、任务负责人、部门负责人都按项目 / 会议自动产生。")),
            1
            /* TEXT */
          )
        ])
      ]),
      o.value ? (e.openBlock(), e.createElementBlock("p", XN, [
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
      e.createElementVNode("div", ZN, [
        e.createElementVNode("section", eE, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(u.$t("管理员（{n}）", { n: m.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            tE,
            e.toDisplayString(u.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: m.adminIds,
            "onUpdate:modelValue": p[0] || (p[0] = (k) => m.adminIds = k),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", lE, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(u.$t("可新建项目的人（{n}）", { n: m.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            nE,
            e.toDisplayString(u.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: m.projectCreatorIds,
            "onUpdate:modelValue": p[1] || (p[1] = (k) => m.projectCreatorIds = k),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      v.value ? (e.openBlock(), e.createElementBlock("p", aE, [
        p[3] || (p[3] = e.createElementVNode(
          "i",
          { class: "ri-alert-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(u.$t("你把自己从管理员里去掉了：保存后将无法再进入系统设置。")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", oE, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !N.value || !m.adminIds.length,
          "data-test": "mm-roles-save",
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
            e.toDisplayString(u.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, sE),
        N.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: _
          },
          e.toDisplayString(u.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), iE = /* @__PURE__ */ pe(rE, [["__scopeId", "data-v-cae13c9f"]]), cE = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, dE = ["aria-label"], mE = ["aria-checked"], uE = ["aria-checked"], pE = {
  key: 0,
  class: "ss-muted"
}, vE = { class: "mm-asr__tag" }, kE = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, gE = { class: "mm-asr__facts" }, yE = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, fE = { class: "mm-asr__act" }, $E = ["disabled"], NE = { key: 0 }, EE = ["disabled"], VE = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, hE = { class: "ss-table-wrap" }, bE = { class: "ss-table mm-asr__table" }, _E = { class: "num" }, BE = { class: "num" }, wE = { class: "num" }, SE = { class: "num" }, DE = { class: "num" }, CE = ["data-test"], TE = { class: "num" }, IE = { class: "num" }, ME = { class: "num" }, AE = { class: "num" }, zE = { class: "num" }, jE = { class: "mm-asr__cell-act" }, LE = { class: "ss-chip ok" }, FE = ["disabled", "data-test", "onClick"], OE = ["disabled", "data-test", "onClick"], PE = {
  key: 2,
  class: "ss-muted"
}, UE = { class: "ss-muted mm-asr__src" }, RE = { class: "ss-field mm-asr__pref" }, qE = { value: "auto" }, HE = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, KE = { class: "ss-field" }, WE = { value: "dashscope" }, GE = { value: "siliconflow" }, xE = { value: "custom" }, YE = { class: "ss-field" }, JE = { class: "ss-field" }, QE = { id: "mm-asr-models" }, XE = ["value"], ZE = { class: "ss-field" }, eV = {
  key: 0,
  class: "mm-asr__set"
}, tV = { class: "mm-asr__secret" }, lV = ["type", "placeholder"], nV = ["title"], aV = { class: "ss-note info" }, oV = { class: "mm-asr__act" }, sV = ["disabled"], rV = ["disabled"], iV = ["disabled"], cV = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, dV = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, mV = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, uV = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(l, { expose: s, emit: n }) {
    const i = n, d = $e.useNotificationStore(), a = e.ref(null), c = e.ref(!1), o = e.ref(!1), m = e.ref(""), r = e.ref(""), N = e.ref(""), y = e.ref(""), v = e.ref(null), _ = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), b = e.ref("local"), u = e.ref("auto"), p = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), k = e.ref(!1), H = e.ref(""), L = e.ref(!1), T = e.computed(() => a.value?.asr.presets ?? []), M = e.computed(() => T.value.find((j) => j.id === p.provider)), z = e.computed(() => M.value?.models ?? []), U = e.computed(() => M.value?.keyUrl || ""), w = e.computed(() => !!a.value?.models.asrReady), f = e.computed(() => a.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), E = e.computed(() => {
      const j = a.value?.recommend, D = a.value?.hardware;
      if (!j?.downgradeReason || !D) return "";
      const B = j.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: D.memGb }) : j.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: D.cores }) : t.t("磁盘只剩 {n} GB", { n: D.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: B });
    }), h = e.computed(() => {
      const j = a.value;
      if (!j) return [];
      const D = j.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: D ? t.t("约 {n} 分钟", { n: D.firered }) : "—", size: "1.2 GB", ready: !!j.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: D ? t.t("约 {n} 分钟", { n: D.sensevoice }) : "—", size: "228 MB", ready: !!j.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: j.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function A(j) {
      b.value = j.asr.mode, u.value = j.asr.localModel;
      const D = j.asr.cloud, B = D?.provider ?? "dashscope", W = j.asr.presets.find((se) => se.id === B);
      Object.assign(p, { provider: B, baseUrl: D?.baseUrl ?? W?.baseUrl ?? "", model: D?.model ?? W?.models[0] ?? "", apiKey: "" });
    }
    function K(j) {
      if (!j) return;
      const D = j.activeId && _.has(j.activeId) ? j.activeId : (j.queue || []).find((W) => _.has(W)) || "", B = !!N.value;
      N.value = D, D ? (y.value = j.line || t.t("正在下载…"), v.value = typeof j.percent == "number" ? j.percent : null, r.value = "") : (v.value = null, j.error ? (r.value = he(j.error, t.t("下载失败")), y.value = "") : B && (y.value = j.line || t.t("下载完成")));
    }
    async function Y() {
      c.value = !0;
      try {
        const j = await ne("setup.status");
        a.value = j, j && (A(j), K(j.modelDownload)), j?.modelDownload?.error || (r.value = "");
      } catch (j) {
        r.value = re.errorMessage(j);
      } finally {
        c.value = !1;
      }
    }
    async function G(j, D) {
      o.value = !0, m.value = j, r.value = "";
      try {
        await D();
      } catch (B) {
        r.value = re.errorMessage(B);
      } finally {
        o.value = !1, m.value = "";
      }
    }
    function I(j) {
      if (H.value = "", j === "cloud") {
        b.value = "cloud";
        return;
      }
      b.value = "local", a.value?.asr.mode !== "local" && S();
    }
    function S() {
      return G("mode", async () => {
        const j = await ne("asr.mode.save", { mode: b.value === "cloud" ? "cloud" : "local", localModel: u.value });
        a.value && j && (a.value.asr = j), i("changed");
      });
    }
    function J() {
      const j = M.value;
      p.baseUrl = j?.baseUrl ?? "", p.model = j?.models[0] ?? "", H.value = "";
    }
    function ae() {
      return { provider: p.provider, baseUrl: p.baseUrl.trim(), model: p.model.trim(), apiKey: p.apiKey.trim() };
    }
    function oe() {
      return H.value = "", G("test", async () => {
        const j = await ne("asr.cloud.test", ae());
        L.value = !!j?.ok, H.value = j?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: j.ms ?? 0 }) : he(j?.error, t.t("连接失败"));
      });
    }
    function ie() {
      return G("save", async () => {
        await ne("asr.cloud.save", ae());
        const j = await ne("asr.mode.save", { mode: "cloud", localModel: u.value });
        a.value && j && (a.value.asr = j), p.apiKey = "", k.value = !1, d.success(t.t("已改为在线接口转写")), i("changed");
      });
    }
    async function ee() {
      if (await He(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。"), { danger: !0 }))
        return G("clear", async () => {
          const j = await ne("asr.cloud.save", { clear: !0 });
          a.value && j && (a.value.asr = j, A(a.value)), i("changed");
        });
    }
    async function F() {
      if (k.value) {
        k.value = !1;
        return;
      }
      if (!p.apiKey && a.value?.asr.cloud?.hasKey)
        try {
          p.apiKey = (await ne("asr.cloud.reveal"))?.apiKey || "";
        } catch (j) {
          r.value = re.errorMessage(j);
          return;
        }
      k.value = !0;
    }
    function ce() {
      Ae(U.value);
    }
    const $ = () => window.electronAPI?.pyExt;
    async function X(j, D = !1) {
      const B = D ? [...j] : j.filter((se) => !(se === "asr-meeting-firered2" && a.value?.models.fireRed) && !(se === "asr-meeting-sensevoice" && a.value?.models.senseVoice));
      if (!B.length) {
        y.value = t.t("下载完成"), i("changed");
        return;
      }
      r.value = "", N.value = B[0], v.value = 0, y.value = t.t("开始下载…");
      try {
        const se = await ne("model.download.start", { ids: B, ...D ? { force: !0 } : {} });
        K(se);
        return;
      } catch (se) {
        if (!/未知操作|unexpected action/i.test(zt(se))) {
          N.value = "", v.value = null, r.value = re.errorMessage(se);
          return;
        }
      }
      const W = $();
      if (!W?.install) {
        N.value = "", v.value = null, r.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const se of B) {
          N.value = se, y.value = t.t("开始下载…"), D && W.remove && await W.remove(se);
          const me = await W.install(se);
          if (!me?.ok) {
            r.value = he(me?.error, t.t("下载失败"));
            break;
          }
          await Y();
        }
        r.value || (y.value = t.t("下载完成")), i("changed");
      } catch (se) {
        r.value = re.errorMessage(se);
      } finally {
        N.value = "", v.value = null;
      }
    }
    let V = null, q = null;
    return e.onMounted(() => {
      Y(), q = Re((D) => {
        if (D.type !== "model_download") return;
        const B = N.value;
        K(D.status), B && !N.value && Y().then(() => i("changed"));
      });
      const j = $();
      j?.onInstallProgress && (V = j.onInstallProgress((D) => {
        D?.id && D.id === N.value && D.line && (y.value = String(D.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        V?.();
      } catch {
      }
      try {
        q?.();
      } catch {
      }
    }), s({ reload: Y }), (j, D) => (e.openBlock(), e.createElementBlock("section", cE, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": j.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": b.value !== "cloud",
          class: e.normalizeClass({ on: b.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: D[0] || (D[0] = (B) => I("local"))
        }, [
          D[10] || (D[10] = e.createElementVNode(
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
              e.toDisplayString(j.$t("本机模型")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(j.$t("推荐 · 录音不出这台电脑")),
              1
              /* TEXT */
            )
          ])
        ], 10, mE),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": b.value === "cloud",
          class: e.normalizeClass({ on: b.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: D[1] || (D[1] = (B) => I("cloud"))
        }, [
          D[11] || (D[11] = e.createElementVNode(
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
              e.toDisplayString(j.$t("在线接口")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(j.$t("填自己的语音识别 API")),
              1
              /* TEXT */
            )
          ])
        ], 10, uE)
      ], 8, dE),
      c.value && !a.value ? (e.openBlock(), e.createElementBlock("p", pE, [
        D[12] || (D[12] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          " " + e.toDisplayString(j.$t("正在检测这台电脑…")),
          1
          /* TEXT */
        )
      ])) : a.value && b.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode(
            "article",
            {
              class: e.normalizeClass(["mm-asr__best", { ready: w.value }]),
              "data-test": "mm-asr-best"
            },
            [
              e.createElementVNode("header", null, [
                e.createElementVNode("span", vE, [
                  D[13] || (D[13] = e.createElementVNode(
                    "i",
                    { class: "ri-medal-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(j.$t("为这台电脑推荐")),
                    1
                    /* TEXT */
                  )
                ]),
                w.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  kE,
                  e.toDisplayString(j.$t("已就绪")),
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
              e.createElementVNode("ul", gE, [
                e.createElementVNode("li", null, [
                  D[14] || (D[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(j.$t("约 {n} MB", { n: a.value.recommend.sizeMb })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  D[15] || (D[15] = e.createElementVNode(
                    "i",
                    { class: "ri-timer-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(j.$t("1 小时录音约 {n} 分钟", { n: a.value.recommend.estMinPerHour })),
                    1
                    /* TEXT */
                  )
                ]),
                e.createElementVNode("li", null, [
                  D[16] || (D[16] = e.createElementVNode(
                    "i",
                    { class: "ri-shield-check-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(j.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              a.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", yE, [
                D[17] || (D[17] = e.createElementVNode(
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
              e.createElementVNode("div", fE, [
                w.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!N.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: D[3] || (D[3] = (B) => X(a.value.recommend.installIds, !0))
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
                    e.toDisplayString(j.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, EE)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!N.value,
                      "data-test": "mm-asr-best-install",
                      onClick: D[2] || (D[2] = (B) => X(a.value.recommend.installIds))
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
                        e.toDisplayString(j.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, $E),
                    a.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      NE,
                      e.toDisplayString(j.$t("会依次下载 SenseVoice（嘈杂片段的兜底）和 FireRedASR2")),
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
          e.createElementVNode("details", VE, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(j.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", hE, [
              e.createElementVNode("table", bE, [
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(j.$t("模型")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      _E,
                      e.toDisplayString(j.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      BE,
                      e.toDisplayString(j.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      wE,
                      e.toDisplayString(j.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      SE,
                      e.toDisplayString(j.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      DE,
                      e.toDisplayString(j.$t("体积")),
                      1
                      /* TEXT */
                    ),
                    D[18] || (D[18] = e.createElementVNode(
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
                    e.renderList(h.value, (B) => (e.openBlock(), e.createElementBlock("tr", {
                      key: B.key,
                      "data-test": `mm-asr-row-${B.key}`
                    }, [
                      e.createElementVNode("td", null, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(B.name),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(B.note),
                          1
                          /* TEXT */
                        )
                      ]),
                      e.createElementVNode(
                        "td",
                        TE,
                        e.toDisplayString(B.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        IE,
                        e.toDisplayString(B.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        ME,
                        e.toDisplayString(B.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        AE,
                        e.toDisplayString(B.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        zE,
                        e.toDisplayString(B.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", jE, [
                        B.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              LE,
                              e.toDisplayString(j.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            B.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!N.value,
                              "data-test": `mm-asr-reinstall-${B.key}`,
                              onClick: (W) => X([B.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(N.value === B.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(j.$t("重新下载")),
                                1
                                /* TEXT */
                              )
                            ], 8, FE)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : B.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!N.value,
                          "data-test": `mm-asr-install-${B.key}`,
                          onClick: (W) => X([B.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(N.value === B.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
                            },
                            null,
                            2
                            /* CLASS */
                          ),
                          e.createTextVNode(
                            e.toDisplayString(j.$t("下载")),
                            1
                            /* TEXT */
                          )
                        ], 8, OE)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          PE,
                          e.toDisplayString(j.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, CE))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              UE,
              e.toDisplayString(j.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", RE, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(j.$t("转写时用")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode(
                "select",
                {
                  "onUpdate:modelValue": D[4] || (D[4] = (B) => u.value = B),
                  "data-test": "mm-asr-pref",
                  onChange: D[5] || (D[5] = (B) => S())
                },
                [
                  e.createElementVNode(
                    "option",
                    qE,
                    e.toDisplayString(j.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
                    1
                    /* TEXT */
                  ),
                  D[19] || (D[19] = e.createElementVNode(
                    "option",
                    { value: "firered" },
                    "FireRedASR2",
                    -1
                    /* CACHED */
                  )),
                  D[20] || (D[20] = e.createElementVNode(
                    "option",
                    { value: "sensevoice" },
                    "SenseVoice",
                    -1
                    /* CACHED */
                  )),
                  D[21] || (D[21] = e.createElementVNode(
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
                [e.vModelSelect, u.value]
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : a.value && b.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", HE, [
        e.createElementVNode("label", KE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(j.$t("服务商")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "select",
            {
              "onUpdate:modelValue": D[6] || (D[6] = (B) => p.provider = B),
              "data-test": "mm-asr-cloud-provider",
              onChange: J
            },
            [
              e.createElementVNode(
                "option",
                WE,
                e.toDisplayString(j.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                GE,
                e.toDisplayString(j.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
                1
                /* TEXT */
              ),
              D[22] || (D[22] = e.createElementVNode(
                "option",
                { value: "openai" },
                "OpenAI",
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "option",
                xE,
                e.toDisplayString(j.$t("其他（OpenAI 兼容接口）")),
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
        e.createElementVNode("label", YE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(j.$t("接口地址")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": D[7] || (D[7] = (B) => p.baseUrl = B),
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
        e.createElementVNode("label", JE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(j.$t("模型")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": D[8] || (D[8] = (B) => p.model = B),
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
          e.createElementVNode("datalist", QE, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(z.value, (B) => (e.openBlock(), e.createElementBlock("option", {
                key: B,
                value: B
              }, null, 8, XE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", ZE, [
          e.createElementVNode("span", null, [
            D[23] || (D[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            a.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              eV,
              e.toDisplayString(j.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", tV, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": D[9] || (D[9] = (B) => p.apiKey = B),
              type: k.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: a.value.asr.cloud?.hasKey ? j.$t("已保存，点右边的眼睛查看") : j.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, lV), [
              [e.vModelDynamic, p.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: k.value ? j.$t("隐藏") : j.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: F
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(k.value ? "ri-eye-off-line" : "ri-eye-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, nV)
          ]),
          U.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(ce, ["prevent"])
            },
            e.toDisplayString(j.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", aV, [
          D[24] || (D[24] = e.createElementVNode(
            "i",
            { class: "ri-information-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(j.$t("选在线接口后，会议录音会按片段（每段不超过 20 秒）上传到这个服务转写，按服务商的价格计费；认人（声纹）仍在本机。API Key 只加密保存在这台电脑。")),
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
        e.createElementVNode("div", oV, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value,
            "data-test": "mm-asr-cloud-test",
            onClick: oe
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
              e.toDisplayString(j.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, sV),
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
              e.toDisplayString(j.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, rV),
          a.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: o.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: ee
          }, e.toDisplayString(j.$t("清除在线接口")), 9, iV)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      N.value && v.value !== null ? (e.openBlock(), e.createElementBlock("div", cV, [
        e.createElementVNode(
          "i",
          {
            style: e.normalizeStyle({ width: `${v.value}%` })
          },
          null,
          4
          /* STYLE */
        )
      ])) : e.createCommentVNode("v-if", !0),
      y.value ? (e.openBlock(), e.createElementBlock(
        "p",
        dV,
        e.toDisplayString(y.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock("p", mV, [
        D[25] || (D[25] = e.createElementVNode(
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
}), jl = /* @__PURE__ */ pe(uV, [["__scopeId", "data-v-5f4daf08"]]), pV = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, vV = { class: "mm-sp__head" }, kV = {
  key: 0,
  class: "ss-note danger"
}, gV = { class: "mm-sa__block" }, yV = { class: "ss-muted" }, fV = { class: "ss-field" }, $V = ["placeholder"], NV = { class: "ss-muted" }, EV = {
  key: 0,
  class: "mm-sa__hw",
  "data-test": "mm-ai-hotword"
}, VV = {
  class: "ss-chip ok",
  "data-test": "mm-ai-hotword-ready"
}, hV = { class: "ss-muted" }, bV = { class: "ss-chip warn" }, _V = { class: "ss-muted" }, BV = ["disabled"], wV = {
  key: 2,
  class: "mm-sa__hwbar"
}, SV = {
  key: 3,
  class: "ss-muted mono",
  "data-test": "mm-ai-hotword-log"
}, DV = {
  key: 4,
  class: "ss-note danger"
}, CV = { class: "mm-sa__block" }, TV = { class: "mm-sa__range" }, IV = { class: "ss-muted" }, MV = { class: "mm-sa__block" }, AV = { class: "ss-field" }, zV = ["placeholder"], jV = { class: "ss-field" }, LV = ["placeholder"], FV = { class: "ss-field" }, OV = ["placeholder"], PV = { class: "ss-actions" }, UV = ["disabled"], RV = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = $e.useNotificationStore(), a = e.ref(!1), c = e.ref(""), o = e.reactive({ voiceprintThreshold: 0.55, glossary: "", planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function m(k) {
      const H = k.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(H.voiceprintThreshold) ? H.voiceprintThreshold : 0.55,
        glossary: H.glossary ?? "",
        planPrompt: H.planPrompt ?? "",
        summaryPrompt: H.summaryPrompt ?? "",
        organizePrompt: H.organizePrompt ?? ""
      };
    }
    const r = e.reactive({ loaded: !1, ready: !1, id: "asr-meeting-seaco-hotword", sizeMb: 337, installing: !1, pct: null, line: "", error: "" });
    function N(k) {
      if (!k) return !1;
      const H = k.activeId === r.id || (k.queue || []).includes(r.id), L = r.installing;
      return r.installing = H, H ? (r.line = k.line || t.t("正在下载…"), r.pct = typeof k.percent == "number" ? k.percent : null, r.error = "") : L && (r.pct = null, k.error ? (r.error = he(k.error, t.t("下载失败")), r.line = "") : r.line = k.line || t.t("下载完成")), L && !H;
    }
    async function y() {
      try {
        const k = await ne("setup.status");
        r.ready = !!k?.models?.hotword, k?.recommend?.hotwordInstallId && (r.id = k.recommend.hotwordInstallId), k?.recommend?.hotwordSizeMb && (r.sizeMb = k.recommend.hotwordSizeMb), N(k?.modelDownload), r.loaded = !0;
      } catch {
        r.loaded = !1;
      }
    }
    async function v() {
      r.error = "", r.installing = !0, r.pct = 0, r.line = t.t("开始下载…");
      try {
        N(await ne("model.download.start", { ids: [r.id] }));
      } catch (k) {
        r.installing = !1, r.error = re.errorMessage(k);
      }
    }
    let _ = null;
    e.onMounted(() => {
      y(), _ = Re((k) => {
        k.type === "model_download" && N(k.status) && y();
      });
    }), e.onBeforeUnmount(() => {
      try {
        _?.();
      } catch {
      }
    });
    const b = e.computed(() => JSON.stringify(m(n.settings)) !== JSON.stringify({ ...o, voiceprintThreshold: Number(o.voiceprintThreshold) }));
    function u() {
      Object.assign(o, m(n.settings));
    }
    e.watch(() => n.settings, u, { immediate: !0 });
    async function p() {
      a.value = !0, c.value = "";
      try {
        const k = Math.max(0, Math.min(1, Number(o.voiceprintThreshold) || 0.55)), H = {
          voiceprintThreshold: Math.round(k * 100) / 100,
          glossary: o.glossary.trim(),
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: o.planPrompt.trim(),
          summaryPrompt: o.summaryPrompt.trim(),
          organizePrompt: o.organizePrompt.trim()
        }, L = await ne("settings.save", { patch: { ai: H } });
        d.success(t.t("AI 能力配置已保存")), i("saved", L);
      } catch (k) {
        c.value = re.errorMessage(k);
      } finally {
        a.value = !1;
      }
    }
    return (k, H) => (e.openBlock(), e.createElementBlock("div", pV, [
      e.createElementVNode("header", vV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(k.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(k.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", kV, [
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
      e.createElementVNode("section", gV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(k.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(jl),
        e.createElementVNode(
          "p",
          yV,
          e.toDisplayString(k.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", fV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(k.$t("转写术语表（热词）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": H[0] || (H[0] = (L) => o.glossary = L),
            rows: "4",
            "data-test": "mm-ai-glossary",
            placeholder: k.$t("一行一个，例如：漏扫率、错分率、签收率、D仓、中班")
          }, null, 8, $V), [
            [e.vModelText, o.glossary]
          ])
        ]),
        e.createElementVNode(
          "p",
          NV,
          e.toDisplayString(k.$t("公司自己的指标名、仓号、班次、产品名、客户名等。语音识别常把这类词听成读音相近的别的词（「漏扫率」听成「漏水率」）：下好热词增强模型后，转写时就按这张表识别；连上大模型时，校对还会再按它改一遍。")),
          1
          /* TEXT */
        ),
        r.loaded ? (e.openBlock(), e.createElementBlock("div", EV, [
          r.ready ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("span", VV, [
                H[6] || (H[6] = e.createElementVNode(
                  "i",
                  { class: "ri-check-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(k.$t("热词增强模型已就绪")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "small",
                hV,
                e.toDisplayString(k.$t("转写时按术语表识别行业词，不用等大模型校对；术语表为空时不起作用。")),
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
                bV,
                e.toDisplayString(k.$t("热词增强模型未下载")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                _V,
                e.toDisplayString(k.$t("下载后（约 {n} MB），本机转写时就按术语表识别行业词，比只靠大模型校对准；录音不出这台电脑。", { n: r.sizeMb })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn sm",
                disabled: r.installing,
                "data-test": "mm-ai-hotword-install",
                onClick: v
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
                  e.toDisplayString(r.installing ? k.$t("正在下载…") : k.$t("下载")),
                  1
                  /* TEXT */
                )
              ], 8, BV)
            ],
            64
            /* STABLE_FRAGMENT */
          )),
          r.installing && r.pct !== null ? (e.openBlock(), e.createElementBlock("div", wV, [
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
            SV,
            e.toDisplayString(r.line),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          r.error ? (e.openBlock(), e.createElementBlock("p", DV, [
            H[7] || (H[7] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(he)(r.error, k.$t("下载失败"))),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ])) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode("section", CV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(k.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", TV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(k.$t("相似度下限")),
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
          IV,
          e.toDisplayString(k.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", MV, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(k.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(k.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", AV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(k.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": H[2] || (H[2] = (L) => o.organizePrompt = L),
            rows: "4",
            placeholder: k.$t("留空使用内置")
          }, null, 8, zV), [
            [e.vModelText, o.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", jV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(k.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": H[3] || (H[3] = (L) => o.planPrompt = L),
            rows: "4",
            placeholder: k.$t("留空使用内置")
          }, null, 8, LV), [
            [e.vModelText, o.planPrompt]
          ])
        ]),
        e.createElementVNode("label", FV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(k.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": H[4] || (H[4] = (L) => o.summaryPrompt = L),
            rows: "4",
            placeholder: k.$t("留空使用内置")
          }, null, 8, OV), [
            [e.vModelText, o.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", PV, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !b.value,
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
            e.toDisplayString(k.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, UV),
        b.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: u
          },
          e.toDisplayString(k.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), qV = /* @__PURE__ */ pe(RV, [["__scopeId", "data-v-49f1bad8"]]), HV = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, KV = { class: "mm-pf__head" }, WV = ["disabled", "title"], GV = { class: "ss-muted" }, xV = {
  key: 1,
  class: "ss-note danger"
}, YV = {
  key: 2,
  class: "mm-pf__empty"
}, JV = {
  key: 3,
  class: "ss-table-wrap"
}, QV = { class: "ss-table" }, XV = { class: "num" }, ZV = ["data-test"], eh = { class: "nowrap" }, th = { class: "nowrap" }, lh = { class: "mm-pf__err" }, nh = { class: "num" }, ah = ["disabled", "data-test", "onClick"], oh = {
  key: 4,
  class: "ss-muted"
}, sh = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(l) {
    const s = e.ref([]), n = e.ref(0), i = e.ref(!1), d = e.ref(""), a = e.ref(""), c = e.ref(null), o = e.computed(() => !!ke.value?.pushChannel || !!ke.value?.wecomConnected);
    async function m() {
      try {
        const y = await ne("notice.push.failed");
        s.value = y?.items ?? [], n.value = y?.total ?? 0, a.value = "";
      } catch (y) {
        a.value = re.errorMessage(y);
      } finally {
        i.value = !0;
      }
    }
    async function r(y) {
      d.value = y || "all", a.value = "", c.value = null;
      try {
        c.value = await ne("notice.push.retry", y ? { ids: [y] } : { all: !0 }), await Promise.all([m(), _e().catch(() => null)]);
      } catch (v) {
        a.value = re.errorMessage(v);
      } finally {
        d.value = "";
      }
    }
    let N = null;
    return e.onMounted(() => {
      m(), N = Re((y) => {
        y.type === "changed" && y.scope === "notice" && !d.value && m();
      });
    }), e.onBeforeUnmount(() => N?.()), (y, v) => (e.openBlock(), e.createElementBlock("section", HV, [
      e.createElementVNode("div", KV, [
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
        v[1] || (v[1] = e.createElementVNode(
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
          disabled: !!d.value || !o.value,
          title: o.value ? "" : y.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: v[0] || (v[0] = (_) => r())
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(d.value === "all" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
        ], 8, WV)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        GV,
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
      a.value ? (e.openBlock(), e.createElementBlock("p", xV, [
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
      !s.value.length && i.value ? (e.openBlock(), e.createElementBlock(
        "p",
        YV,
        e.toDisplayString(y.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : s.value.length ? (e.openBlock(), e.createElementBlock("div", JV, [
        e.createElementVNode("table", QV, [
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
                XV,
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
              e.renderList(s.value, (_) => (e.openBlock(), e.createElementBlock("tr", {
                key: _.id,
                "data-test": `mm-push-row-${_.id}`
              }, [
                e.createElementVNode(
                  "td",
                  eh,
                  e.toDisplayString(e.unref(Pe)(_.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  th,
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
                  lh,
                  e.toDisplayString(e.unref(he)(_.error, y.$t("发送失败"))),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", nh, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!d.value || !o.value,
                    "data-test": `mm-push-retry-${_.id}`,
                    onClick: (b) => r(_.id)
                  }, e.toDisplayString(d.value === _.id ? y.$t("发送中…") : y.$t("重发")), 9, ah)
                ])
              ], 8, ZV))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      n.value > s.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        oh,
        e.toDisplayString(y.$t("只列出最近 {n} 条", { n: s.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), rh = /* @__PURE__ */ pe(sh, [["__scopeId", "data-v-39a58994"]]), ih = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, ch = { class: "mm-sp__head" }, dh = {
  key: 0,
  class: "ss-note danger"
}, mh = { class: "mm-sw__form" }, uh = { class: "ss-grid" }, ph = { class: "ss-field" }, vh = { class: "ss-field" }, kh = { class: "ss-field" }, gh = {
  key: 0,
  class: "mm-sw__set"
}, yh = { class: "mm-sw__secret" }, fh = ["type", "placeholder"], $h = ["title", "disabled"], Nh = { class: "ss-field" }, Eh = ["placeholder"], Vh = { class: "ss-muted" }, hh = { class: "ss-actions" }, bh = ["disabled"], _h = ["disabled"], Bh = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, wh = { class: "mm-sw__h" }, Sh = { class: "mm-sw__steps" }, Dh = { class: "ss-field" }, Ch = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, Th = ["placeholder"], Ih = { class: "ss-muted" }, Mh = { class: "ss-actions" }, Ah = ["disabled"], zh = ["disabled"], jh = ["disabled"], Lh = { class: "mm-sw__events" }, Fh = { class: "ss-table-wrap" }, Oh = { class: "ss-table" }, Ph = { class: "num" }, Uh = { class: "wrap" }, Rh = { class: "wrap" }, qh = { class: "ss-muted" }, Hh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = t.t("标题 + 摘要 + 按钮"), a = [
      { event: t.t("发言待确认 / 未确认催办"), to: t.t("发言人"), card: d },
      { event: t.t("纪要待终审"), to: t.t("主持人"), card: d },
      { event: t.t("正式纪要已生成"), to: t.t("参会人"), card: t.t("会议主题 + 3 行摘要") },
      { event: t.t("执行方案待确认"), to: t.t("任务负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("新任务待接收"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("进度更新 / 到期 / 逾期提醒"), to: t.t("部门负责人（逾期同时通知任务负责人）"), card: d },
      { event: t.t("任务进度有更新 / 任务已完成"), to: t.t("任务负责人（可多位，每位都发）"), card: t.t("任务名 + 进度 / 说明") },
      { event: t.t("异议待复核"), to: t.t("任务负责人"), card: d },
      { event: t.t("调整后方案待确认"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("待裁决"), to: t.t("项目负责人"), card: d },
      { event: t.t("裁决结果"), to: t.t("任务负责人、部门负责人"), card: d },
      { event: t.t("进度汇总报告"), to: t.t("任务负责人、项目负责人"), card: t.t("完成率 + 逾期数") },
      { event: t.t("总结报告待审核"), to: t.t("项目负责人"), card: d },
      { event: t.t("项目已归档"), to: t.t("项目成员"), card: t.t("项目已归档") }
    ], c = Me.useDialog(), o = $e.useNotificationStore(), m = e.ref(!1), r = e.ref(""), N = e.ref(""), y = e.ref(null), v = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), _ = e.computed(() => !!ke.value?.wecomConnected), b = e.computed(() => ke.value?.pushChannel ?? (_.value ? "app" : null)), u = e.ref(""), p = e.ref(!1);
    async function k() {
      if (!p.value && !v.secret && n.settings.wecom.hasSecret)
        try {
          const h = await ne("wecom.secret.reveal");
          v.secret = h?.secret || "";
        } catch (h) {
          N.value = re.errorMessage(h);
          return;
        }
      p.value = !p.value;
    }
    const H = e.ref(null), L = e.computed(() => !v.corpId.trim() && !v.agentId.trim()), T = e.computed(() => L.value ? !!(n.settings.wecom.corpId || n.settings.wecom.agentId || n.settings.wecom.hasSecret) : !!v.corpId.trim() && !!v.agentId.trim() && (n.settings.wecom.hasSecret || !!v.secret));
    e.watch(() => n.settings.wecom, (h) => {
      Object.assign(v, { corpId: h?.corpId ?? "", agentId: h?.agentId ?? "", secret: v.secret, cardBaseUrl: h?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function M() {
      if (!(L.value && !await c.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        m.value = !0, r.value = "save", N.value = "", y.value = null;
        try {
          const h = { corpId: v.corpId.trim(), agentId: v.agentId.trim(), cardBaseUrl: v.cardBaseUrl.trim() };
          v.secret && (h.secret = v.secret), await ne("wecom.save", h), L.value && (v.secret = "", p.value = !1), o.success(L.value ? t.t("已断开企微") : t.t("企微配置已保存")), i("saved"), await _e().catch(() => null);
        } catch (h) {
          N.value = re.errorMessage(h);
        } finally {
          m.value = !1, r.value = "";
        }
      }
    }
    async function z(h, A) {
      m.value = !0, r.value = h, N.value = "", H.value = null;
      try {
        await A();
      } catch (K) {
        H.value = { ok: !1, error: re.errorMessage(K) };
      } finally {
        m.value = !1, r.value = "";
      }
    }
    function U() {
      return z("hook", async () => {
        await ne("wecom.webhook.save", { url: u.value.trim() }), u.value = "", o.success(t.t("群机器人已保存")), i("saved"), await _e().catch(() => null);
      });
    }
    function w() {
      return z("hookTest", async () => {
        const h = await ne("wecom.webhook.test");
        H.value = { ok: !!h?.ok, error: h?.error };
      });
    }
    async function f() {
      await c.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await z("hook", async () => {
        await ne("wecom.webhook.save", { url: "" }), o.success(t.t("已移除群机器人")), i("saved"), await _e().catch(() => null);
      });
    }
    async function E() {
      m.value = !0, r.value = "test", N.value = "", y.value = null;
      try {
        const h = await ne("wecom.test");
        y.value = { ok: !!h?.ok, error: h?.error }, await _e().catch(() => null);
      } catch (h) {
        y.value = { ok: !1, error: re.errorMessage(h) };
      } finally {
        m.value = !1, r.value = "";
      }
    }
    return (h, A) => (e.openBlock(), e.createElementBlock("div", ih, [
      e.createElementVNode("header", ch, [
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
            class: e.normalizeClass(["ss-chip", b.value ? "ok" : "warn"]),
            "data-test": "mm-wecom-state"
          },
          e.toDisplayString(b.value === "app" ? h.$t("企微已连接") : b.value === "webhook" ? h.$t("群机器人已连接") : h.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", dh, [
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
            e.toDisplayString(y.value.ok ? h.$t("连接正常") : e.unref(he)(y.value.error, h.$t("连接失败"))),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", mh, [
        e.createElementVNode("div", uh, [
          e.createElementVNode("label", ph, [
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
                "onUpdate:modelValue": A[0] || (A[0] = (K) => v.corpId = K),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-corp"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, v.corpId]
            ])
          ]),
          e.createElementVNode("label", vh, [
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
                "onUpdate:modelValue": A[1] || (A[1] = (K) => v.agentId = K),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-agent"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, v.agentId]
            ])
          ]),
          e.createElementVNode("label", kh, [
            e.createElementVNode("span", null, [
              A[11] || (A[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              l.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                gh,
                e.toDisplayString(h.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", yh, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": A[2] || (A[2] = (K) => v.secret = K),
                type: p.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: l.settings.wecom.hasSecret ? h.$t("已保存，点右边的眼睛查看") : h.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, fh), [
                [e.vModelDynamic, v.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: p.value ? h.$t("隐藏") : h.$t("查看"),
                disabled: m.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: k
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
              ], 8, $h)
            ])
          ])
        ]),
        e.createElementVNode("label", Nh, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(h.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[3] || (A[3] = (K) => v.cardBaseUrl = K),
            type: "url",
            placeholder: h.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, Eh), [
            [e.vModelText, v.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          Vh,
          e.toDisplayString(h.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", hh, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: m.value || !T.value,
            "data-test": "mm-wecom-save",
            onClick: M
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
              e.toDisplayString(h.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, bh),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: m.value || !l.settings.wecom.hasSecret && !_.value,
            "data-test": "mm-wecom-test",
            onClick: E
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
              e.toDisplayString(h.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, _h),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: A[4] || (A[4] = (K) => e.unref(Ae)(e.unref(Ue).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(h.$t("打开企微·我的企业")) + " ",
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
            onClick: A[5] || (A[5] = (K) => e.unref(Ae)(e.unref(Ue).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString(h.$t("打开企微·应用管理")) + " ",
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
      e.createElementVNode("section", Bh, [
        e.createElementVNode("h4", wh, [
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
          A[15] || (A[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: A[6] || (A[6] = (K) => e.unref(Ae)(e.unref(Ue).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString(h.$t("查看企微官方说明")) + " ",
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
        e.createElementVNode("ol", Sh, [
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
        e.createElementVNode("label", Dh, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(h.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              Ch,
              e.toDisplayString(h.$t("已配置")) + " " + e.toDisplayString(l.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[7] || (A[7] = (K) => u.value = K),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: l.settings.wecom.hasWebhook ? h.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, Th), [
            [e.vModelText, u.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          Ih,
          e.toDisplayString(h.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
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
              e.toDisplayString(H.value.ok ? h.$t("已发到群里，请到企微群里看一眼") : e.unref(he)(H.value.error, h.$t("发送失败"))),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", Mh, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: m.value || !u.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: U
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
              e.toDisplayString(h.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, Ah),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: m.value || !l.settings.wecom.hasWebhook,
            "data-test": "mm-webhook-test",
            onClick: w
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
              e.toDisplayString(h.$t("测试发送")),
              1
              /* TEXT */
            )
          ], 8, zh),
          l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: m.value,
            "data-test": "mm-webhook-remove",
            onClick: f
          }, [
            A[16] || (A[16] = e.createElementVNode(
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
          ], 8, jh)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(rh),
      e.createElementVNode("section", Lh, [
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
        e.createElementVNode("div", Fh, [
          e.createElementVNode("table", Oh, [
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
                e.renderList(a, (K, Y) => e.createElementVNode("tr", { key: Y }, [
                  e.createElementVNode(
                    "td",
                    Ph,
                    e.toDisplayString(Y + 1),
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
                    Uh,
                    e.toDisplayString(K.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    Rh,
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
          qh,
          e.toDisplayString(h.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), Kh = /* @__PURE__ */ pe(Hh, [["__scopeId", "data-v-b3023ea9"]]), Wh = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, Gh = {
  class: "mm-spa",
  "data-test": "mm-params"
}, xh = { class: "mm-sp__head" }, Yh = {
  key: 0,
  class: "ss-note danger"
}, Jh = { class: "mm-spa__list" }, Qh = { class: "mm-spa__num" }, Xh = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], Zh = {
  key: 1,
  class: "ss-note warn"
}, eb = { class: "ss-actions" }, tb = ["disabled"], lb = /* @__PURE__ */ e.defineComponent({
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
    ], i = l, d = s, a = $e.useNotificationStore(), c = e.ref(!1), o = e.ref(""), m = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), r = e.computed(() => n.some((b) => Number(m[b.key]) !== i.settings[b.key])), N = e.computed(() => {
      for (const b of n) {
        const u = Number(m[b.key]);
        if (!Number.isInteger(u) || u < b.min || u > b.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: b.title, a: b.min, b: b.max });
      }
      return "";
    });
    function y() {
      for (const b of n) m[b.key] = i.settings[b.key];
    }
    function v() {
      for (const b of n) m[b.key] = Wh[b.key];
    }
    e.watch(() => i.settings, y, { immediate: !0 });
    async function _() {
      c.value = !0, o.value = "";
      try {
        const b = Object.fromEntries(n.map((p) => [p.key, Number(m[p.key])])), u = await ne("settings.save", { patch: b });
        a.success(t.t("参数已保存")), d("saved", u);
      } catch (b) {
        o.value = re.errorMessage(b);
      } finally {
        c.value = !1;
      }
    }
    return (b, u) => (e.openBlock(), e.createElementBlock("div", Gh, [
      e.createElementVNode("header", xh, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", Yh, [
        u[0] || (u[0] = e.createElementVNode(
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
      e.createElementVNode("ul", Jh, [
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
            e.createElementVNode("label", Qh, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (k) => m[p.key] = k,
                type: "number",
                min: p.min,
                max: p.max,
                step: "1",
                "aria-label": p.title,
                "data-test": `mm-param-${p.key}`
              }, null, 8, Xh), [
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
      N.value ? (e.openBlock(), e.createElementBlock("p", Zh, [
        u[1] || (u[1] = e.createElementVNode(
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
      e.createElementVNode("div", eb, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !r.value || !!N.value,
          "data-test": "mm-params-save",
          onClick: _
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
            e.toDisplayString(b.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, tb),
        r.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: y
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
            onClick: v
          },
          e.toDisplayString(b.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), nb = /* @__PURE__ */ pe(lb, [["__scopeId", "data-v-ae3507ae"]]), Ll = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Ll) throw new Error("宿主模块未就绪：npm:qrcode");
const Fl = Ll.default, ab = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, ob = { class: "mm-sp__head" }, sb = {
  key: 0,
  class: "ss-note danger"
}, rb = { class: "mm-sm__svc" }, ib = { class: "mm-sm__addr" }, cb = {
  key: 0,
  class: "mono"
}, db = {
  key: 1,
  class: "muted"
}, mb = { class: "ss-muted" }, ub = { class: "mm-sm__tools" }, pb = { class: "mm-sm__qr" }, vb = { class: "mm-search" }, kb = ["placeholder", "aria-label"], gb = { class: "ss-table-wrap" }, yb = { class: "ss-table" }, fb = { class: "num" }, $b = { key: 0 }, Nb = {
  colspan: "4",
  class: "mm-sm__empty"
}, Eb = { class: "mm-sm__link" }, Vb = { class: "mono" }, hb = ["src", "alt"], bb = {
  key: 1,
  class: "ss-muted"
}, _b = { class: "num" }, Bb = ["disabled", "title", "data-test", "onClick"], wb = ["disabled", "data-test", "onClick"], Sb = { class: "mm-sm__foot" }, Db = ["aria-label"], Cb = ["disabled", "aria-label"], Tb = ["onClick"], Ib = ["disabled", "aria-label"], Mb = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(l) {
    const s = l, n = Me.useDialog(), i = $e.useNotificationStore(), d = e.ref({ running: !!ke.value?.mobile.running, url: ke.value?.mobile.url }), a = e.ref(""), c = e.ref(""), o = e.ref(""), m = e.ref(1), r = e.ref(!1), N = e.reactive({}), y = e.reactive({}), v = (T) => s.depts.find((M) => M.id === T)?.name || "", _ = e.computed(() => s.people.filter((T) => !T.left && Kt(T, v(T.deptId), o.value))), b = e.computed(() => Dl(_.value, m.value, 10));
    e.watch(o, () => {
      m.value = 1;
    });
    async function u() {
      try {
        const T = await ne("mobile.status");
        T && (d.value = { running: !!T.running, url: T.url });
      } catch (T) {
        c.value = re.errorMessage(T);
      }
    }
    async function p(T) {
      !N[T] || y[T] || (y[T] = await Fl.toDataURL(N[T], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function k(T) {
      a.value = T.id, c.value = "";
      try {
        if (!N[T.id]) {
          const M = St(await ne("mobile.link", { personId: T.id }));
          if (!M) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[T.id] = M;
        }
        r.value && await p(T.id), await Dt(N[T.id]) && i.success(t.t("已复制 {name} 的专属链接", { name: T.name }));
      } catch (M) {
        c.value = re.errorMessage(M);
      } finally {
        a.value = "";
      }
    }
    async function H(T) {
      if (await n.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: T.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        a.value = T.id, c.value = "";
        try {
          const z = St(await ne("mobile.link", { personId: T.id, reset: !0 }));
          if (!z) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[T.id] = z, delete y[T.id], r.value && await p(T.id), i.success(t.t("已重置 {name} 的专属链接", { name: T.name }));
        } catch (z) {
          c.value = re.errorMessage(z);
        } finally {
          a.value = "";
        }
      }
    }
    e.watch(r, (T) => {
      T && Object.keys(N).forEach((M) => {
        p(M);
      });
    });
    let L = null;
    return e.onMounted(() => {
      u(), L = Re((T) => {
        T.type === "mobile" && (d.value = { running: T.running, url: T.url }, T.running || (Object.keys(N).forEach((M) => delete N[M]), Object.keys(y).forEach((M) => delete y[M])));
      });
    }), e.onBeforeUnmount(() => L?.()), (T, M) => (e.openBlock(), e.createElementBlock("div", ab, [
      e.createElementVNode("header", ob, [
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
            class: e.normalizeClass(["ss-chip", d.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(d.value.running ? T.$t("运行中") : T.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", sb, [
        M[5] || (M[5] = e.createElementVNode(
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
      e.createElementVNode("section", rb, [
        e.createElementVNode("div", ib, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(T.$t("局域网地址")),
            1
            /* TEXT */
          ),
          d.value.running && d.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            cb,
            e.toDisplayString(d.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            db,
            e.toDisplayString(T.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: M[0] || (M[0] = (z) => e.unref(dt)("home"))
        }, [
          M[6] || (M[6] = e.createElementVNode(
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
        mb,
        e.toDisplayString(T.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", ub, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(T.$t("每人专属链接")),
          1
          /* TEXT */
        ),
        M[8] || (M[8] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", pb, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": M[1] || (M[1] = (z) => r.value = z),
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
            e.toDisplayString(T.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", vb, [
          M[7] || (M[7] = e.createElementVNode(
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
            "onUpdate:modelValue": M[2] || (M[2] = (z) => o.value = z),
            type: "search",
            placeholder: T.$t("搜索员工"),
            "aria-label": T.$t("搜索员工")
          }, null, 8, kb), [
            [e.vModelText, o.value]
          ])
        ])
      ]),
      e.createElementVNode("div", gb, [
        e.createElementVNode("table", yb, [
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
                fb,
                e.toDisplayString(T.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            b.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", $b, [
              e.createElementVNode(
                "td",
                Nb,
                e.toDisplayString(T.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(b.value.rows, (z) => (e.openBlock(), e.createElementBlock("tr", {
                key: z.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(rt, {
                    name: z.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(v(z.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", Eb, [
                  N[z.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        Vb,
                        e.toDisplayString(N[z.id]),
                        1
                        /* TEXT */
                      ),
                      r.value && y[z.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: y[z.id],
                        alt: T.$t("{name} 的专属链接二维码", { name: z.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, hb)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", bb, "—"))
                ]),
                e.createElementVNode("td", _b, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !d.value.running || a.value === z.id,
                    title: d.value.running ? "" : T.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${z.id}`,
                    onClick: (U) => k(z)
                  }, e.toDisplayString(N[z.id] ? T.$t("复制链接") : T.$t("生成并复制")), 9, Bb),
                  N[z.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      M[9] || (M[9] = e.createElementVNode(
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
                        disabled: a.value === z.id,
                        "data-test": `mm-mobile-reset-${z.id}`,
                        onClick: (U) => H(z)
                      }, e.toDisplayString(T.$t("重置")), 9, wb)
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
      e.createElementVNode("footer", Sb, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(T.$t("共 {n} 人", { n: _.value.length })),
          1
          /* TEXT */
        ),
        M[12] || (M[12] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        b.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": T.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: b.value.page <= 1,
            "aria-label": T.$t("上一页"),
            onClick: M[3] || (M[3] = (z) => m.value = b.value.page - 1)
          }, [...M[10] || (M[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Cb),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.value.pages, (z) => (e.openBlock(), e.createElementBlock("button", {
              key: z,
              type: "button",
              class: e.normalizeClass({ on: z === b.value.page }),
              onClick: (U) => m.value = z
            }, e.toDisplayString(z), 11, Tb))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: b.value.page >= b.value.pages,
            "aria-label": T.$t("下一页"),
            onClick: M[4] || (M[4] = (z) => m.value = b.value.page + 1)
          }, [...M[11] || (M[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, Ib)
        ], 8, Db)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), Ab = /* @__PURE__ */ pe(Mb, [["__scopeId", "data-v-cee4d1a1"]]), zb = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, jb = { class: "mm-sp__head" }, Lb = {
  key: 0,
  class: "ss-note danger"
}, Fb = { class: "ss-note warn" }, Ob = { class: "mm-sd__cards" }, Pb = { class: "mm-sd__card" }, Ub = ["disabled"], Rb = { class: "mm-sd__card" }, qb = ["disabled"], Hb = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = s, i = Me.useDialog(), d = $e.useNotificationStore(), a = e.ref(!1), c = e.ref(""), o = e.ref("");
    async function m(y, v) {
      a.value = !0, c.value = y, o.value = "";
      try {
        await ne(y === "load" ? "demo.load" : "demo.clear"), await _e().catch(() => null), d.success(v), n("changed");
      } catch (_) {
        o.value = re.errorMessage(_);
      } finally {
        a.value = !1, c.value = "";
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
    return (y, v) => (e.openBlock(), e.createElementBlock("div", zb, [
      e.createElementVNode("header", jb, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", Lb, [
        v[0] || (v[0] = e.createElementVNode(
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
      e.createElementVNode("p", Fb, [
        v[1] || (v[1] = e.createElementVNode(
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
      e.createElementVNode("div", Ob, [
        e.createElementVNode("section", Pb, [
          v[2] || (v[2] = e.createElementVNode(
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
            disabled: a.value,
            "data-test": "mm-demo-load",
            onClick: r
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(a.value && c.value === "load" ? "ri-loader-4-line spin" : "ri-download-2-line")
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
          ], 8, Ub)
        ]),
        e.createElementVNode("section", Rb, [
          v[3] || (v[3] = e.createElementVNode(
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
            disabled: a.value,
            "data-test": "mm-demo-clear",
            onClick: N
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(a.value && c.value === "clear" ? "ri-loader-4-line spin" : "ri-delete-bin-line")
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
          ], 8, qb)
        ])
      ])
    ]));
  }
}), Kb = /* @__PURE__ */ pe(Hb, [["__scopeId", "data-v-2c906f2d"]]), Wb = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, Gb = { class: "mm-pagehead" }, xb = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, Yb = ["aria-label"], Jb = ["aria-current", "data-test", "onClick"], Qb = {
  key: 0,
  class: "ss-note danger"
}, Xb = {
  key: 1,
  class: "ss-muted"
}, Zb = /* @__PURE__ */ e.defineComponent({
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
    ], i = e.ref("voiceprint"), d = e.ref(null), a = e.ref(null), { paneStyle: c } = El(d);
    e.watch(i, () => {
      a.value && (a.value.scrollTop = 0);
    }), e.watch(Yt, (M) => {
      M && n.some((z) => z.key === M) && (i.value = M), M && (Yt.value = "");
    }, { immediate: !0 });
    const o = e.ref(null), m = e.ref([]), r = e.ref([]), N = e.ref(0), y = e.ref(""), v = e.computed(() => !!ke.value?.me.isAdmin);
    async function _() {
      try {
        o.value = await ne("settings.get"), y.value = "";
      } catch (M) {
        y.value = re.errorMessage(M);
      }
    }
    async function b() {
      try {
        const M = await ne("people.list");
        m.value = M?.people ?? [], r.value = M?.depts ?? [];
      } catch (M) {
        y.value = re.errorMessage(M);
      }
    }
    let u = 0;
    async function p() {
      u = Date.now(), N.value += 1, await Promise.all([_(), b(), _e().catch(() => null)]);
    }
    async function k(M) {
      M && typeof M == "object" && "adminIds" in M ? o.value = M : await _(), await _e().catch(() => null);
    }
    let H = null, L = null;
    e.onMounted(() => {
      v.value && p(), L = Re((M) => {
        M.type !== "changed" || !["all", "org", "settings"].includes(M.scope) || (H && clearTimeout(H), H = setTimeout(() => {
          H = null, v.value && p();
        }, 300));
      });
    }), e.watch(v, (M) => {
      M && !o.value && p();
    });
    function T() {
      H || !v.value || Date.now() - u < 800 || (H = setTimeout(() => {
        H = null, p();
      }, 300));
    }
    return s({ refresh: T }), e.onBeforeUnmount(() => {
      L?.(), H && clearTimeout(H);
    }), (M, z) => (e.openBlock(), e.createElementBlock("div", Wb, [
      e.createElementVNode("header", Gb, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(M.$t("系统设置")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(M.$t("仅管理员可见")),
          1
          /* TEXT */
        )
      ]),
      v.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 左侧标题和菜单一直留在原处：两栏各自滚动、外层不滚（usePaneFit；窄窗口单列时照旧整体滚） "),
          e.createElementVNode(
            "div",
            {
              ref_key: "gridEl",
              ref: d,
              class: "mm-settings__grid",
              style: e.normalizeStyle(e.unref(c)),
              "data-test": "mm-settings-grid"
            },
            [
              e.createElementVNode("nav", {
                class: "mm-smenu",
                "aria-label": M.$t("设置项")
              }, [
                (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(n, (U) => e.createElementVNode("button", {
                    key: U.key,
                    type: "button",
                    class: e.normalizeClass({ on: i.value === U.key }),
                    "aria-current": i.value === U.key ? "page" : void 0,
                    "data-test": `mm-settings-menu-${U.key}`,
                    onClick: (w) => i.value = U.key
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
                  ], 10, Jb)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, Yb),
              e.createElementVNode(
                "section",
                {
                  ref_key: "panelEl",
                  ref: a,
                  class: "mm-settings__panel",
                  "data-test": "mm-settings-panel"
                },
                [
                  y.value ? (e.openBlock(), e.createElementBlock("p", Qb, [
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
                  !o.value && !y.value ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Xb,
                    e.toDisplayString(M.$t("加载中…")),
                    1
                    /* TEXT */
                  )) : o.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      i.value === "voiceprint" ? (e.openBlock(), e.createBlock(pN, {
                        key: 0,
                        people: m.value,
                        depts: r.value,
                        "refresh-seq": N.value
                      }, null, 8, ["people", "depts", "refresh-seq"])) : i.value === "org" ? (e.openBlock(), e.createBlock(YN, {
                        key: 1,
                        people: m.value,
                        depts: r.value,
                        onChanged: p
                      }, null, 8, ["people", "depts"])) : i.value === "roles" ? (e.openBlock(), e.createBlock(iE, {
                        key: 2,
                        settings: o.value,
                        people: m.value,
                        depts: r.value,
                        onSaved: k
                      }, null, 8, ["settings", "people", "depts"])) : i.value === "ai" ? (e.openBlock(), e.createBlock(qV, {
                        key: 3,
                        settings: o.value,
                        onSaved: k
                      }, null, 8, ["settings"])) : i.value === "wecom" ? (e.openBlock(), e.createBlock(Kh, {
                        key: 4,
                        settings: o.value,
                        onSaved: k
                      }, null, 8, ["settings"])) : i.value === "params" ? (e.openBlock(), e.createBlock(nb, {
                        key: 5,
                        settings: o.value,
                        onSaved: k
                      }, null, 8, ["settings"])) : i.value === "mobile" ? (e.openBlock(), e.createBlock(Ab, {
                        key: 6,
                        people: m.value,
                        depts: r.value
                      }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(Kb, {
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
        xb,
        e.toDisplayString(M.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), e_ = /* @__PURE__ */ pe(Zb, [["__scopeId", "data-v-bdf827d5"]]), t_ = { class: "mm-mob__bar" }, l_ = { class: "mm-mob__visual" }, n_ = ["title"], a_ = ["src", "alt"], o_ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, s_ = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, r_ = { class: "mm-mob__info" }, i_ = { class: "mm-mob__top" }, c_ = { class: "mm-mob__title" }, d_ = { class: "mm-mob__pill" }, m_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, u_ = {
  key: 1,
  class: "muted"
}, p_ = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, v_ = {
  key: 0,
  class: "mm-mob__desc"
}, k_ = { class: "mm-mob__note" }, g_ = { class: "mm-mob__ops" }, y_ = ["disabled"], f_ = ["disabled"], $_ = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, N_ = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, E_ = { class: "mm-card__head" }, V_ = ["disabled"], h_ = ["disabled"], b_ = {
  key: 0,
  class: "ss-note danger"
}, __ = { class: "mm-mob__addr" }, B_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, w_ = {
  key: 1,
  class: "muted"
}, S_ = {
  key: 1,
  class: "mm-mob__qr"
}, D_ = ["src", "alt"], C_ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, T_ = { class: "mm-mob__qr-text" }, I_ = { class: "mm-mob__qr-acts" }, M_ = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, A_ = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, z_ = { class: "mm-mob__note" }, j_ = { class: "mm-mob-modal__box" }, L_ = { class: "mm-mob-modal__head" }, F_ = ["src", "alt"], O_ = {
  key: 0,
  class: "mono"
}, P_ = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(l) {
    const s = $e.useNotificationStore(), n = e.ref({ ...ke.value?.mobile ?? {}, running: !!ke.value?.mobile.running }), i = e.ref(!1), d = e.ref(""), a = e.ref(""), c = e.ref(""), o = e.ref(!1), m = e.computed(() => ke.value?.me?.person ?? null), r = e.computed(() => !!ke.value?.me?.isAdmin);
    async function N() {
      if (a.value = "", c.value = "", o.value = !1, !(!n.value.running || !m.value))
        try {
          const p = St(await ne("mobile.link", {}));
          if (!p) return;
          a.value = p, c.value = await Fl.toDataURL(p, { margin: 1, width: 264 }).catch(() => "");
        } catch (p) {
          d.value = re.errorMessage(p);
        }
    }
    async function y() {
      try {
        const p = await ne("mobile.status");
        p && (n.value = { ...p, running: !!p.running });
      } catch (p) {
        d.value = re.errorMessage(p);
      }
    }
    async function v(p) {
      i.value = !0, d.value = "";
      try {
        const k = await ne(p ? "mobile.start" : "mobile.stop");
        k && typeof k == "object" && "running" in k ? n.value = { ...k, running: !!k.running } : await y(), s.success(p ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (k) {
        d.value = re.errorMessage(k);
      } finally {
        i.value = !1;
      }
    }
    async function _() {
      a.value && await Dt(a.value) && s.success(t.t("已复制专属链接"));
    }
    function b(p) {
      p.key === "Escape" && o.value && (o.value = !1);
    }
    e.watch(() => [n.value.running, n.value.url, m.value?.id], () => {
      N();
    });
    let u = null;
    return e.onMounted(() => {
      y().then(N), u = Re((p) => {
        p.type === "mobile" && (n.value = { ...n.value, running: p.running, url: p.url }, ke.value && (ke.value.mobile = { ...ke.value.mobile, running: p.running, url: p.url }), y());
      }), document.addEventListener("keydown", b);
    }), e.onBeforeUnmount(() => {
      u?.(), document.removeEventListener("keydown", b);
    }), (p, k) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", t_, [
              e.createElementVNode("div", l_, [
                n.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    c.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: p.$t("用手机扫码打开"),
                      onClick: k[0] || (k[0] = (H) => o.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: c.value,
                        alt: p.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, a_),
                      k[9] || (k[9] = e.createElementVNode(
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
                    ], 8, n_)) : (e.openBlock(), e.createElementBlock("span", o_, [...k[10] || (k[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", s_, [...k[11] || (k[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", r_, [
                e.createElementVNode("div", i_, [
                  e.createElementVNode("span", c_, [
                    k[12] || (k[12] = e.createElementVNode(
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
                  e.createElementVNode("span", d_, [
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
                  n.value.publicBase && !(n.value.running && n.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", p_, [
                    k[13] || (k[13] = e.createElementVNode(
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
                n.value.running ? (e.openBlock(), e.createElementBlock("p", v_, [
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
                  k_,
                  e.toDisplayString(p.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", g_, [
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
                      k[14] || (k[14] = e.createElementVNode(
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
                      onClick: k[1] || (k[1] = (H) => e.unref(Ae)(a.value))
                    }, [
                      k[15] || (k[15] = e.createElementVNode(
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
                      onClick: k[3] || (k[3] = (H) => v(!1))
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
                    ], 8, f_)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: i.value,
                      "data-test": "mm-mobile-start",
                      onClick: k[2] || (k[2] = (H) => v(!0))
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
                    ], 8, y_))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            d.value ? (e.openBlock(), e.createElementBlock("p", $_, [
              k[16] || (k[16] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", N_, [
              k[17] || (k[17] = e.createElementVNode(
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
            e.createElementVNode("header", E_, [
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
              k[18] || (k[18] = e.createElementVNode(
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
                    onClick: k[5] || (k[5] = (H) => v(!1))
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
                  ], 8, h_)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: i.value,
                    "data-test": "mm-mobile-start",
                    onClick: k[4] || (k[4] = (H) => v(!0))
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
                  ], 8, V_))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            d.value ? (e.openBlock(), e.createElementBlock("p", b_, [
              k[19] || (k[19] = e.createElementVNode(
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
            e.createElementVNode("div", __, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(p.$t("局域网地址")),
                1
                /* TEXT */
              ),
              n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                B_,
                e.toDisplayString(n.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                w_,
                e.toDisplayString(r.value ? p.$t("服务未开启") : p.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            n.value.running ? (e.openBlock(), e.createElementBlock("div", S_, [
              c.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: c.value,
                alt: p.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, D_)) : (e.openBlock(), e.createElementBlock("span", C_, [...k[20] || (k[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", T_, [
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
                e.createElementVNode("div", I_, [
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
                    onClick: k[6] || (k[6] = (H) => e.unref(Ae)(a.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(p.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    k[21] || (k[21] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", M_, [
              k[22] || (k[22] = e.createElementVNode(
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
            ])) : n.value.publicBase ? (e.openBlock(), e.createElementBlock("p", A_, [
              k[23] || (k[23] = e.createElementVNode(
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
              z_,
              e.toDisplayString(p.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
              1
              /* TEXT */
            )
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
          o.value && c.value ? (e.openBlock(), e.createElementBlock("div", {
            key: 0,
            class: "mm-mob-modal",
            role: "dialog",
            "aria-modal": "true",
            onClick: k[8] || (k[8] = e.withModifiers((H) => o.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", j_, [
              e.createElementVNode("div", L_, [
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
                  onClick: k[7] || (k[7] = (H) => o.value = !1)
                }, [...k[24] || (k[24] = [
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
                alt: p.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, F_),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(m.value ? p.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: m.value.name }) : ""),
                1
                /* TEXT */
              ),
              n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                O_,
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
}), Ol = /* @__PURE__ */ pe(P_, [["__scopeId", "data-v-4b081dd9"]]), U_ = ["aria-label"], R_ = { class: "mm-sw2" }, q_ = { class: "mm-sw2__head" }, H_ = { class: "mm-sw2__title" }, K_ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, W_ = { class: "mm-bar" }, G_ = { class: "mm-sw2__body" }, x_ = ["aria-label"], Y_ = ["data-test", "onClick"], J_ = { class: "mm-sw2__num" }, Q_ = {
  key: 0,
  class: "ri-check-line"
}, X_ = { class: "mm-sw2__stxt" }, Z_ = { class: "mm-sw2__panel" }, eB = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, tB = { class: "ss-muted" }, lB = ["placeholder"], nB = { class: "mm-sw2__people" }, aB = ["disabled", "data-test", "onClick"], oB = {
  key: 0,
  class: "ss-muted"
}, sB = {
  key: 0,
  class: "ss-note danger"
}, rB = {
  key: 0,
  class: "ss-note danger"
}, iB = {
  key: 1,
  class: "ss-note"
}, cB = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, dB = { class: "ss-muted" }, mB = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, uB = { class: "mm-sw2__items" }, pB = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, vB = ["disabled"], kB = ["disabled"], gB = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, yB = ["disabled"], fB = ["disabled"], $B = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, NB = {
  key: 1,
  class: "ss-note danger"
}, EB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, VB = { class: "ss-muted" }, hB = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, bB = { class: "mm-sw2__opts" }, _B = ["disabled"], BB = { class: "mm-sw2__row" }, wB = ["disabled"], SB = { class: "mm-sw2__links" }, DB = { class: "mm-sw2__form" }, CB = { class: "mm-sw2__secret" }, TB = ["type", "placeholder"], IB = ["title", "disabled"], MB = ["disabled"], AB = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, zB = { class: "mm-sw2__ol" }, jB = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, LB = { class: "mono" }, FB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, OB = { class: "ss-muted" }, PB = { class: "mm-sw2__box" }, UB = { class: "mm-sw2__boxhead" }, RB = { class: "mm-sw2__ol" }, qB = { class: "mm-sw2__row" }, HB = ["placeholder"], KB = ["disabled"], WB = ["disabled"], GB = { class: "mm-sw2__box" }, xB = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, YB = { class: "mm-sw2__row" }, JB = { class: "mm-sw2__who" }, QB = ["placeholder"], XB = ["disabled"], ZB = { class: "ss-muted" }, ew = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, tw = { class: "ss-muted" }, lw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, nw = { class: "ss-muted" }, aw = {
  key: 0,
  class: "ss-note warn"
}, ow = { class: "mm-sw2__consent" }, sw = { class: "mm-sw2__row" }, rw = ["disabled"], iw = ["disabled"], cw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, dw = { class: "ss-muted" }, mw = ["disabled"], uw = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, pw = { class: "mm-sw2__sum" }, vw = ["onClick"], kw = { class: "ss-muted" }, gw = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, yw = { class: "mm-sw2__foot" }, fw = ["disabled"], $w = ["disabled"], Nw = /* @__PURE__ */ e.defineComponent({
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
    ], i = [...n.map((O) => O.key), "finish"], d = s, a = e.ref(null), c = e.ref("models"), o = e.computed(() => i.indexOf(c.value)), m = e.reactive(/* @__PURE__ */ new Set()), r = e.ref(""), N = e.ref(""), y = e.ref(!1), v = e.ref(""), _ = e.ref(""), b = e.ref(""), u = e.ref(null), p = e.reactive({ corpId: "", agentId: "", secret: "" }), k = e.ref(""), H = e.ref(null), L = e.ref(""), T = e.ref(!1), M = e.ref(null), z = e.ref(null), U = e.ref(null), w = e.ref(!1), f = e.ref(!1), E = e.ref(!1), h = e.ref([]), A = e.ref([]), K = e.ref(""), Y = e.computed(() => {
      const O = K.value.trim(), Z = O ? h.value.filter((Ve) => Ve.name.includes(O)) : h.value, de = [];
      for (const Ve of A.value) {
        const qe = Z.filter((kt) => kt.deptId === Ve.id);
        qe.length && de.push({ id: Ve.id, name: Ve.name, people: qe });
      }
      const ve = Z.filter((Ve) => !A.value.some((qe) => qe.id === Ve.deptId));
      return ve.length && de.push({ id: "_", name: t.t("其他"), people: ve }), de;
    }), G = e.computed(() => /60020|可信 IP|trusted IP/i.test(N.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(N.value)?.[1] ?? "" : "");
    async function I() {
      try {
        await navigator.clipboard.writeText(G.value);
      } catch {
      }
    }
    const S = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function J() {
      try {
        a.value = await ne("setup.status"), r.value = "", E.value = !1, L.value = a.value.me.mobile || "", !p.corpId && a.value.wecom?.corpId && (p.corpId = a.value.wecom.corpId), !p.agentId && a.value.wecom?.agentId && (p.agentId = a.value.wecom.agentId), Se(a.value.modelDownload);
      } catch (O) {
        const Z = zt(O);
        S.test(Z) || Z.includes(t.t("当前身份无效，请先选择身份")) ? await ae() : r.value = re.errorMessage(O);
      }
    }
    async function ae() {
      try {
        const O = await ne("people.list");
        A.value = O?.depts ?? [], h.value = O?.people ?? [];
      } catch {
      }
      K.value = "", E.value = !0;
    }
    function oe(O) {
      return B("identity", async () => {
        await ne("identity.set", { personId: O }), Nt(), await _e().catch(() => null), E.value = !1, await J();
      });
    }
    async function ie() {
      if (!f.value && !p.secret && a.value?.wecom?.hasSecret)
        try {
          const O = await ne("wecom.secret.reveal");
          p.secret = O?.secret || "";
        } catch (O) {
          N.value = re.errorMessage(O);
          return;
        }
      f.value = !f.value;
    }
    function ee(O) {
      const Z = a.value;
      if (!Z) return !1;
      switch (O) {
        case "models":
          return (Z.models.asrReady || Z.asr?.mode === "cloud" && !!Z.asr.cloud?.hasKey) && Z.models.speaker && Z.models.python && Z.models.ffmpeg;
        case "org":
          return Z.org.people > 0 && (Z.org.source !== "demo" || w.value);
        case "push":
          return !!Z.push.channel;
        case "mobile":
          return Z.mobile.running;
        case "voice":
          return Z.me.voiceprint;
        case "ai":
          return !!U.value?.ok;
      }
    }
    function F(O) {
      return O === "finish" ? "todo" : ee(O) ? "done" : m.has(O) ? "skipped" : "todo";
    }
    const ce = e.computed(() => n.filter((O) => ee(O.key)).length);
    function $(O) {
      const Z = a.value;
      if (!Z) return "";
      switch (O) {
        case "models": {
          const de = Z.asr?.mode === "cloud" ? t.t("在线接口") : Z.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return ee(O) ? t.t("{m} 和声纹模型已就绪", { m: de }) : t.t("推荐 {m}", { m: de });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: X.value, n: Z.org.people });
        case "push":
          return Z.push.channel === "app" ? t.t("企微自建应用") : Z.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return Z.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return Z.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return U.value ? U.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const X = e.computed(() => {
      const O = a.value?.org.source;
      return O === "wecom" ? t.t("企微通讯录") : O === "import" ? t.t("导入的通讯录") : O === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), V = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[a.value?.recommend.tier || "ok"]), q = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[a.value?.recommend.tier || "ok"]), j = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: a.value?.me.deptName || "",
      name: a.value?.me.name || ""
    }));
    let D = 0;
    async function B(O, Z) {
      D++, y.value = !0, v.value = O, N.value = "";
      try {
        await Z();
      } catch (de) {
        N.value = re.errorMessage(de);
      } finally {
        D = Math.max(0, D - 1), y.value = D > 0, D || (v.value = "");
      }
    }
    function W(O) {
      O && (c.value = O, N.value = "");
    }
    function se() {
      c.value !== "finish" && m.add(c.value), W(i[o.value + 1]);
    }
    e.watch(c, (O) => {
      O === "mobile" && a.value && !a.value.mobile.running && B("mobile", async () => {
        await ne("mobile.start"), await J(), await _e().catch(() => null);
      });
    });
    const me = () => window.electronAPI?.pyExt;
    let ye = null, be = null;
    const Ee = e.computed(() => a.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function Se(O) {
      if (!O) return;
      const Z = [a.value?.recommend.speakerInstallId || "speaker-campplus", Ee.value], de = Z.find((Ve) => O.activeId === Ve) || Z.find((Ve) => (O.queue || []).includes(Ve)) || "", ve = !!_.value;
      _.value = de, de ? (b.value = O.activeId === de ? O.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), N.value = "") : ve && (O.error ? (N.value = he(O.error, t.t("下载失败")), b.value = "") : b.value = O.line || t.t("下载完成"));
    }
    async function ge(O, Z = !1) {
      _.value = O, b.value = t.t("开始下载…"), N.value = "";
      try {
        const ve = await ne("model.download.start", { ids: [O], ...Z ? { force: !0 } : {} });
        Se(ve);
        return;
      } catch (ve) {
        if (!/未知操作|unexpected action/i.test(zt(ve))) {
          _.value = "", N.value = re.errorMessage(ve);
          return;
        }
      }
      const de = me();
      if (!de?.install) {
        _.value = "", N.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        Z && de.remove && await de.remove(O);
        const ve = await de.install(O);
        ve?.ok ? b.value = t.t("下载完成") : N.value = he(ve?.error, t.t("下载失败")), await J();
      } catch (ve) {
        N.value = re.errorMessage(ve);
      } finally {
        _.value = "";
      }
    }
    function Te() {
      return B("demo", async () => {
        const O = a.value?.org.source !== "demo" ? await ne("org.sync", { source: "demo" }) : null;
        if (O?.error) throw new Error(O.error);
        w.value = !0, await _e().catch(() => null), O?.needIdentity ? await ae() : await J();
      });
    }
    function Ie() {
      return B("import", async () => {
        const O = await ne("org.importFile");
        O && (u.value = O, await _e().catch(() => null), O.needIdentity ? await ae() : await J());
      });
    }
    function Be() {
      return B("app", async () => {
        const O = { corpId: p.corpId.trim(), agentId: p.agentId.trim() };
        p.secret && (O.secret = p.secret), await ne("wecom.save", O);
        const Z = await ne("org.sync");
        if (Z?.error) throw new Error(Z.error);
        await _e().catch(() => null), Z?.needIdentity ? await ae() : await J();
      });
    }
    function we() {
      return B("hook", async () => {
        H.value = null, await ne("wecom.webhook.save", { url: k.value.trim() }), k.value = "", await J(), await _e().catch(() => null);
      });
    }
    function R() {
      return B("hookTest", async () => {
        const O = await ne("wecom.webhook.test");
        H.value = { ok: !!O?.ok, error: O?.error };
      });
    }
    function g() {
      return B("mobileNo", async () => {
        a.value && (await ne("org.person.contact", { personId: a.value.me.id, mobile: L.value.trim() }), await J());
      });
    }
    function C() {
      return B("voice", async () => {
        if (!(!M.value || !a.value)) {
          z.value = null;
          try {
            const O = await ne("voiceprint.enrollData", { personId: a.value.me.id, consent: !0, data: M.value.data, ext: M.value.ext });
            z.value = { ok: !0, seconds: O?.seconds };
          } catch (O) {
            z.value = { ok: !1, error: re.errorMessage(O) };
          }
          await J();
        }
      });
    }
    function x() {
      return B("voice", async () => {
        if (a.value) {
          z.value = null;
          try {
            const O = await ne("voiceprint.import", { personId: a.value.me.id, consent: !0 });
            O && (z.value = { ok: !0, seconds: O.seconds });
          } catch (O) {
            z.value = { ok: !1, error: re.errorMessage(O) };
          }
          await J();
        }
      });
    }
    function ue() {
      return B("llm", async () => {
        U.value = await ne("setup.llmTest");
      });
    }
    function De() {
      return B("finish", async () => {
        await ne("setup.finish"), await _e().catch(() => null), d("done");
      });
    }
    return e.onMounted(() => {
      J(), be = Re((Z) => {
        if (Z.type !== "model_download") return;
        const de = _.value;
        Se(Z.status), de && !_.value && J();
      });
      const O = me();
      O?.onInstallProgress && (ye = O.onInstallProgress((Z) => {
        Z?.id && Z.id === _.value && Z.line && (b.value = String(Z.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        ye?.();
      } catch {
      }
      try {
        be?.();
      } catch {
      }
    }), (O, Z) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": O.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", R_, [
        e.createElementVNode("header", q_, [
          e.createElementVNode("div", H_, [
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
              onClick: Z[0] || (Z[0] = (de) => d("close"))
            },
            e.toDisplayString(O.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", K_, [
          e.createElementVNode("i", W_, [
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
            e.toDisplayString(O.$t("已完成 {a} / {b}", { a: ce.value, b: n.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", G_, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": O.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(n, (de, ve) => e.createElementVNode("button", {
                key: de.key,
                type: "button",
                class: e.normalizeClass({ on: c.value === de.key, ok: F(de.key) === "done", skip: F(de.key) === "skipped" }),
                "data-test": `mm-setup-step-${de.key}`,
                onClick: (Ve) => W(de.key)
              }, [
                e.createElementVNode("span", J_, [
                  F(de.key) === "done" ? (e.openBlock(), e.createElementBlock("i", Q_)) : (e.openBlock(), e.createElementBlock(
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
                e.createElementVNode("span", X_, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(de.title),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString($(de.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, Y_)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, x_),
          e.createElementVNode("section", Z_, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            E.value ? (e.openBlock(), e.createElementBlock("div", eB, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(O.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                tB,
                e.toDisplayString(O.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: h.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": Z[1] || (Z[1] = (de) => K.value = de),
                class: "mm-sw2__search",
                type: "search",
                placeholder: O.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, lB), [
                [e.vModelText, K.value]
              ]),
              e.createElementVNode("div", nB, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Y.value, (de) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: de.id
                    },
                    [
                      e.createElementVNode(
                        "h5",
                        null,
                        e.toDisplayString(de.name),
                        1
                        /* TEXT */
                      ),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(de.people, (ve) => (e.openBlock(), e.createElementBlock("button", {
                          key: ve.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: y.value,
                          "data-test": `mm-setup-me-${ve.id}`,
                          onClick: (Ve) => oe(ve.id)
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
                        ], 8, aB))),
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
                  oB,
                  e.toDisplayString(O.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              N.value ? (e.openBlock(), e.createElementBlock("p", sB, [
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
                r.value ? (e.openBlock(), e.createElementBlock("p", rB, [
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
                !a.value && !r.value ? (e.openBlock(), e.createElementBlock("p", iB, [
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
                    c.value === "models" ? (e.openBlock(), e.createElementBlock("div", cB, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(O.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        dB,
                        e.toDisplayString(O.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", mB, [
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
                                class: e.normalizeClass(["ss-chip", q.value])
                              },
                              e.toDisplayString(V.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(jl, {
                        "data-test": "mm-setup-asr",
                        onChanged: J
                      }),
                      e.createElementVNode("ul", uB, [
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
                                pB,
                                e.toDisplayString(O.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!_.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: Z[2] || (Z[2] = (de) => ge(a.value.recommend.speakerInstallId, !0))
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
                              ], 8, vB)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!_.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: Z[3] || (Z[3] = (de) => ge(a.value.recommend.speakerInstallId))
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
                          ], 8, kB))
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
                                gB,
                                e.toDisplayString(O.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!_.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: Z[4] || (Z[4] = (de) => ge(Ee.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(_.value === Ee.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, yB)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!_.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: Z[5] || (Z[5] = (de) => ge(Ee.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(_.value === Ee.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, fB))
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
                      b.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        $B,
                        e.toDisplayString(b.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      a.value.models.python && a.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", NB, [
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
                    ])) : c.value === "org" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.createCommentVNode(" 2 组织架构 "),
                        e.createElementVNode("div", EB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            VB,
                            e.toDisplayString(O.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", hB, [
                            Z[27] || (Z[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(O.$t("现在：{src} · {n} 人 · {d} 个部门", { src: X.value, n: a.value.org.people, d: a.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", bB, [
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
                                disabled: y.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: Te
                              }, e.toDisplayString(a.value.org.source === "demo" ? O.$t("就用演示组织") : O.$t("换回演示组织")), 9, _B)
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
                              e.createElementVNode("div", BB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-btn primary sm",
                                  disabled: y.value,
                                  "data-test": "mm-setup-org-import",
                                  onClick: Ie
                                }, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(v.value === "import" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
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
                                ], 8, wB),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: Z[6] || (Z[6] = (de) => e.unref(Ae)(e.unref(Ue).contacts))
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
                              e.createElementVNode("div", SB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: Z[7] || (Z[7] = (de) => e.unref(Ae)(e.unref(Ue).profile))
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
                                  onClick: Z[8] || (Z[8] = (de) => e.unref(Ae)(e.unref(Ue).apps))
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
                              e.createElementVNode("div", DB, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": Z[9] || (Z[9] = (de) => p.corpId = de),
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
                                    "onUpdate:modelValue": Z[10] || (Z[10] = (de) => p.agentId = de),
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
                                e.createElementVNode("span", CB, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": Z[11] || (Z[11] = (de) => p.secret = de),
                                    type: f.value ? "text" : "password",
                                    placeholder: a.value.wecom?.hasSecret ? O.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, TB), [
                                    [e.vModelDynamic, p.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: f.value ? O.$t("隐藏") : O.$t("查看"),
                                    disabled: y.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: ie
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
                                  ], 8, IB)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: y.value || !p.corpId.trim() || !p.agentId.trim() || !p.secret && !a.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: Be
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(v.value === "app" ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, MB),
                              e.createElementVNode("details", AB, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(O.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", zB, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(O.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: Z[12] || (Z[12] = (de) => e.unref(Ae)(e.unref(Ue).apps))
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
                                      onClick: Z[13] || (Z[13] = (de) => e.unref(Ae)(e.unref(Ue).profile))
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
                          G.value ? (e.openBlock(), e.createElementBlock("p", jB, [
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
                                LB,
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
                              e.toDisplayString(O.$t("复制")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              "data-test": "mm-setup-ip-open",
                              onClick: Z[14] || (Z[14] = (de) => e.unref(Ae)(e.unref(Ue).apps))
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
                          u.value ? (e.openBlock(), e.createElementBlock(
                            "div",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", u.value.warnings?.length ? "warn" : "ok"]),
                              "data-test": "mm-setup-import-result"
                            },
                            [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(u.value.warnings?.length ? "ri-alert-line" : "ri-checkbox-circle-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createElementVNode("div", null, [
                                e.createElementVNode(
                                  "p",
                                  null,
                                  e.toDisplayString(O.$t("已导入 {n} 人、{d} 个部门（新增 {a}，变更 {c}，不在表里的 {l} 人标为离职）", { n: u.value.people, d: u.value.depts, a: u.value.added.length, c: u.value.changed.length, l: u.value.left.length })),
                                  1
                                  /* TEXT */
                                ),
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(u.value.warnings || [], (de, ve) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: ve },
                                    e.toDisplayString(de),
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
                        e.createElementVNode("div", FB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            OB,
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
                          e.createElementVNode("article", PB, [
                            e.createElementVNode("div", UB, [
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
                                onClick: Z[15] || (Z[15] = (de) => e.unref(Ae)(e.unref(Ue).webhookDoc))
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
                            e.createElementVNode("ol", RB, [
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
                            e.createElementVNode("div", qB, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": Z[16] || (Z[16] = (de) => k.value = de),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: a.value.push.hasWebhook ? O.$t("已配置 {m}，要换地址再粘贴", { m: a.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, HB), [
                                [e.vModelText, k.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: y.value || !k.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: we
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(v.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
                              ], 8, KB),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: y.value || !a.value.push.hasWebhook,
                                "data-test": "mm-setup-hook-test",
                                onClick: R
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(v.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
                              ], 8, WB)
                            ]),
                            H.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", H.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(H.value.ok ? O.$t("已发到群里，请到企微群里看一眼") : e.unref(he)(H.value.error, O.$t("发送失败"))),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", GB, [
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
                              xB,
                              e.toDisplayString(O.$t("现在能提醒到本人的：{a} / {b} 人", { a: a.value.org.mentionable, b: a.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", YB, [
                              e.createElementVNode(
                                "span",
                                JB,
                                e.toDisplayString(a.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": Z[17] || (Z[17] = (de) => L.value = de),
                                type: "tel",
                                placeholder: O.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, QB), [
                                [e.vModelText, L.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: y.value || L.value.trim() === (a.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: g
                              }, e.toDisplayString(O.$t("保存")), 9, XB)
                            ]),
                            e.createElementVNode(
                              "p",
                              ZB,
                              e.toDisplayString(O.$t("其他人的手机号、企微账号在「系统设置 → 通讯录」里逐个填。")),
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
                        e.createElementVNode("div", ew, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            tw,
                            e.toDisplayString(O.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(Ol)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : c.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", lw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            nw,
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
                          a.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", aw, [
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
                          e.createElementVNode("label", ow, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": Z[18] || (Z[18] = (de) => T.value = de),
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
                              e.toDisplayString(O.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createVNode(zl, {
                            script: j.value,
                            disabled: y.value || !a.value.models.speaker,
                            onRecorded: Z[19] || (Z[19] = (de) => M.value = de),
                            onReset: Z[20] || (Z[20] = (de) => M.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", sw, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: y.value || !T.value || !M.value || !a.value.models.speaker,
                              "data-test": "mm-setup-voice-submit",
                              onClick: C
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(v.value === "voice" ? "ri-loader-4-line spin" : "ri-upload-2-line")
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
                            ], 8, rw),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: y.value || !T.value || !a.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: x
                            }, e.toDisplayString(O.$t("改用已有的录音文件")), 9, iw)
                          ]),
                          z.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", z.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(z.value.ok ? O.$t("声纹已采集（{s} 秒）", { s: z.value.seconds }) : e.unref(he)(z.value.error, O.$t("声纹采集失败"))),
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
                        e.createElementVNode("div", cw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            dw,
                            e.toDisplayString(O.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn primary",
                            disabled: y.value,
                            "data-test": "mm-setup-llm-test",
                            onClick: ue
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(v.value === "llm" ? "ri-loader-4-line spin" : "ri-flashlight-line")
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
                          ], 8, mw),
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
                                " " + e.toDisplayString(U.value.ok ? O.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: U.value.reply, s: ((U.value.ms || 0) / 1e3).toFixed(1) }) : O.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                        e.createElementVNode("div", uw, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", pw, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(n, (de) => e.createElementVNode(
                                "li",
                                {
                                  key: de.key,
                                  class: e.normalizeClass(F(de.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(F(de.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
                                    },
                                    null,
                                    2
                                    /* CLASS */
                                  ),
                                  e.createElementVNode(
                                    "strong",
                                    null,
                                    e.toDisplayString(de.title),
                                    1
                                    /* TEXT */
                                  ),
                                  e.createElementVNode(
                                    "span",
                                    null,
                                    e.toDisplayString($(de.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  F(de.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (ve) => W(de.key)
                                  }, e.toDisplayString(O.$t("去配置")), 9, vw)) : e.createCommentVNode("v-if", !0)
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
                            kw,
                            e.toDisplayString(O.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    N.value ? (e.openBlock(), e.createElementBlock("p", gw, [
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
        e.createElementVNode("footer", yw, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: Z[21] || (Z[21] = (de) => W(i[o.value - 1]))
          }, e.toDisplayString(O.$t("上一步")), 9, fw),
          Z[38] || (Z[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          c.value !== "finish" && F(c.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: se
            },
            e.toDisplayString(O.$t("先跳过")),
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
              onClick: Z[22] || (Z[22] = (de) => W(i[o.value + 1]))
            },
            e.toDisplayString(O.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: y.value,
            "data-test": "mm-setup-done",
            onClick: De
          }, e.toDisplayString(O.$t("完成")), 9, $w))
        ])
      ])
    ], 8, U_));
  }
}), Ew = /* @__PURE__ */ pe(Nw, [["__scopeId", "data-v-9478ed7b"]]), Vw = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, hw = { class: "mm-head" }, bw = { class: "mm-head__top" }, _w = { class: "mm-head__sub" }, Bw = ["title"], ww = ["aria-expanded", "title"], Sw = ["aria-label"], Dw = ["disabled", "title"], Cw = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, Tw = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, Iw = { class: "mm-id__tip" }, Mw = ["placeholder"], Aw = {
  key: 1,
  class: "mm-id__state"
}, zw = {
  key: 2,
  class: "mm-id__state danger"
}, jw = {
  key: 3,
  class: "mm-id__list"
}, Lw = ["disabled", "data-test", "onClick"], Fw = { class: "mm-id__name" }, Ow = {
  key: 0,
  class: "mm-id__tag"
}, Pw = {
  key: 0,
  class: "mm-id__state"
}, Uw = {
  class: "mm-tabs",
  role: "tablist"
}, Rw = ["aria-selected", "data-test", "onClick"], qw = {
  key: 0,
  class: "mm-badge"
}, Hw = {
  key: 0,
  class: "ss-note danger"
}, Kw = {
  key: 1,
  class: "ss-note"
}, Ww = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, Gw = ["disabled"], xw = {
  key: 1,
  class: "ss-note warn"
}, vl = "totalclaw:meeting-mgmt-tab:v1", Yw = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(l) {
    const s = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], n = $e.useNotificationStore(), i = ke, d = e.computed(() => i.value?.me ?? null), a = e.computed(() => Oe.value.tab), c = e.ref(""), o = e.ref(!1), m = e.ref(0), r = e.ref(null), N = e.reactive({}), y = e.ref(!1), v = e.computed(() => !!d.value?.isAdmin || (i.value?.settings.adminIds.length ?? 0) === 0), _ = e.computed(() => !!i.value && (i.value.canSwitchIdentity ?? (v.value || !!tt.value))), b = e.computed(() => s.filter((D) => D.key !== "settings" || !!d.value?.isAdmin)), u = e.computed(() => `${d.value?.person?.id || "none"}:${m.value}`);
    function p(D) {
      const B = i.value?.badges;
      return B ? D === "home" ? B.home : D === "meetings" ? B.meetings : D === "tasks" ? B.tasks : 0 : 0;
    }
    function k(D, B) {
      N[D] = typeof B == "string" ? B : "";
    }
    const H = e.computed(() => {
      if (a.value === "settings") return t.t("管理员");
      const D = N[a.value];
      return D || (d.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), L = e.ref(null), T = e.ref(!1), M = e.ref(""), z = e.ref(!1), U = e.ref(""), w = e.ref(!1), f = e.ref({ depts: [], people: [] }), E = e.computed(() => Nl(f.value, M.value)), h = e.computed(() => f.value.people.find((D) => D.id === tt.value)?.name || ""), A = (D) => (i.value?.settings.adminIds || []).includes(D);
    async function K() {
      if (_.value) {
        T.value = !0, M.value = "", z.value = !0, U.value = "";
        try {
          f.value = await Je();
        } catch (D) {
          U.value = re.errorMessage(D);
        } finally {
          z.value = !1;
        }
      }
    }
    function Y() {
      if (T.value) {
        T.value = !1;
        return;
      }
      K();
    }
    async function G(D) {
      if (!w.value) {
        if (D === d.value?.person?.id) {
          T.value = !1;
          return;
        }
        w.value = !0;
        try {
          await ne("identity.set", { personId: D }), await _e(), T.value = !1;
          const B = d.value?.person?.name || "";
          n.success(t.t("当前身份已切换为 {name}", { name: B }));
        } catch (B) {
          U.value = re.errorMessage(B), n.error(re.errorMessage(B));
        } finally {
          w.value = !1;
        }
      }
    }
    const I = e.ref(null), S = e.ref(!1);
    function J(D) {
      D.key === "Escape" && S.value && (S.value = !1);
    }
    function ae(D) {
      if (S.value && D.target instanceof Element && !I.value?.contains(D.target) && !D.target.closest(".mm-mob-modal") && (S.value = !1), !T.value) return;
      const B = L.value;
      B && D.target instanceof Node && B.contains(D.target) || (T.value = !1);
    }
    async function oe() {
      c.value = "";
      try {
        await _e();
      } catch (D) {
        c.value = re.errorMessage(D);
      }
    }
    async function ie() {
      if (!o.value) {
        o.value = !0;
        try {
          await ne("demo.load"), Nt(), await _e(), m.value += 1, n.success(t.t("演示数据已载入"));
        } catch (D) {
          n.error(re.errorMessage(D));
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
    const ce = e.computed(() => !!i.value && !d.value?.person && i.value.org.peopleCount > 0 && !!i.value.canSwitchIdentity);
    e.watch(() => i.value?.setupPending, (D) => {
      D && !xt.value && (xt.value = !0, y.value = !0);
    }, { immediate: !0 }), e.watch(ce, (D) => {
      D && (y.value = !0);
    }, { immediate: !0 });
    function $() {
      y.value = !1, Nt(), m.value += 1, n.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => d.value, (D) => {
      D?.isAdmin && D.person?.id && Wl(D.person.id);
    }, { immediate: !0 }), e.watch(() => d.value?.person?.id, () => {
      for (const D of Object.keys(N)) delete N[D];
    }), e.watch([a, () => d.value?.isAdmin, i], () => {
      i.value && a.value === "settings" && !d.value?.isAdmin && dt("home");
    }), e.watch(a, (D) => {
      try {
        localStorage.setItem(vl, D);
      } catch {
      }
    });
    const X = Vt.useRoute(), V = Vt.useRouter();
    function q() {
      const D = X?.query || {}, B = Rl(D.mmOpen);
      if (!B) return;
      Ce(B);
      const W = {};
      for (const [se, me] of Object.entries(D)) se !== "mmOpen" && se !== "mmN" && (W[se] = me);
      try {
        Promise.resolve(V?.replace?.({ path: X.path, query: W })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [X?.query?.mmOpen, X?.query?.mmN], q, { immediate: !0 });
    let j = null;
    return e.onMounted(() => {
      if (Oe.value.seq === 0)
        try {
          const D = localStorage.getItem(vl);
          D && s.some((B) => B.key === D) && D !== "home" && dt(D);
        } catch {
        }
      oe(), j = Re((D) => {
        D && (D.type === "changed" ? ((D.scope === "org" || D.scope === "all") && Nt(), F()) : D.type === "mobile" && i.value && (i.value = { ...i.value, mobile: { running: D.running, url: D.url } }));
      }), document.addEventListener("mousedown", ae), document.addEventListener("keydown", J);
    }), e.onBeforeUnmount(() => {
      j?.(), ee && clearTimeout(ee), document.removeEventListener("mousedown", ae), document.removeEventListener("keydown", J);
    }), (D, B) => (e.openBlock(), e.createElementBlock("div", Vw, [
      e.createElementVNode("section", hw, [
        e.createElementVNode("div", bw, [
          e.createVNode(Ul),
          B[13] || (B[13] = e.createElementVNode(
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
            e.toDisplayString(D.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            _w,
            e.toDisplayString(D.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
            1
            /* TEXT */
          ),
          B[14] || (B[14] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          e.unref(i) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(i).wecomConnected || e.unref(i).pushChannel === "webhook" }]),
            title: e.unref(i).wecomConnected ? D.$t("通讯录与消息卡片走企业微信") : e.unref(i).pushChannel === "webhook" ? D.$t("通知发到企微群（群机器人）") : D.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(i).wecomConnected ? D.$t("企微已连接") : e.unref(i).pushChannel === "webhook" ? D.$t("群机器人已连接") : D.$t("未连接企微")), 11, Bw)) : e.createCommentVNode("v-if", !0),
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
                class: e.normalizeClass(["ss-btn sm", { on: S.value }]),
                "aria-expanded": S.value,
                title: e.unref(i).mobile?.running ? D.$t("手机页服务运行中，点开扫码") : D.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: B[0] || (B[0] = (W) => S.value = !S.value)
              }, [
                B[9] || (B[9] = e.createElementVNode(
                  "i",
                  { class: "ri-smartphone-line" },
                  null,
                  -1
                  /* CACHED */
                )),
                e.createTextVNode(
                  e.toDisplayString(D.$t("手机端")),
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
              ], 10, ww),
              S.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": D.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(Ol)
              ], 8, Sw)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(i) && (d.value?.isAdmin || ce.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: B[1] || (B[1] = (W) => y.value = !0)
          }, [
            B[10] || (B[10] = e.createElementVNode(
              "i",
              { class: "ri-settings-4-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(D.$t("配置引导")),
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
                title: _.value ? D.$t("切换当前身份") : D.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: Y
              }, [
                d.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(H.value) + " · " + e.toDisplayString(d.value.person.name),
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
                      e.toDisplayString(D.$t("选择身份")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )),
                _.value ? (e.openBlock(), e.createElementBlock("i", Cw)) : e.createCommentVNode("v-if", !0)
              ], 10, Dw),
              T.value ? (e.openBlock(), e.createElementBlock("div", Tw, [
                e.createElementVNode(
                  "p",
                  Iw,
                  e.toDisplayString(D.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(tt) && e.unref(tt) !== d.value?.person?.id && h.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: B[2] || (B[2] = (W) => G(e.unref(tt)))
                }, [
                  B[11] || (B[11] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(D.$t("回到 {name}（管理员）", { name: h.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": B[3] || (B[3] = (W) => M.value = W),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: D.$t("搜索姓名")
                }, null, 8, Mw), [
                  [e.vModelText, M.value]
                ]),
                z.value ? (e.openBlock(), e.createElementBlock("p", Aw, [
                  B[12] || (B[12] = e.createElementVNode(
                    "i",
                    { class: "ri-loader-4-line spin" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(D.$t("正在加载人员…")),
                    1
                    /* TEXT */
                  )
                ])) : U.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  zw,
                  e.toDisplayString(U.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", jw, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(E.value, (W) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: W.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(W.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(W.people, (se) => (e.openBlock(), e.createElementBlock("button", {
                            key: se.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: se.id === d.value?.person?.id }]),
                            disabled: w.value,
                            "data-test": `mm-identity-${se.id}`,
                            onClick: (me) => G(se.id)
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
                              Fw,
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
                              Ow,
                              e.toDisplayString(D.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, Lw))),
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
                    Pw,
                    e.toDisplayString(D.$t("找不到人员请联系管理员同步通讯录")),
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
        e.createElementVNode("nav", Uw, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.value, (W) => (e.openBlock(), e.createElementBlock("button", {
              key: W.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: a.value === W.key }]),
              "aria-selected": a.value === W.key,
              "data-test": `mm-tab-${W.key}`,
              onClick: (se) => e.unref(dt)(W.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(W.title),
                1
                /* TEXT */
              ),
              p(W.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                qw,
                e.toDisplayString(p(W.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, Rw))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      c.value && !e.unref(i) ? (e.openBlock(), e.createElementBlock("p", Hw, [
        B[15] || (B[15] = e.createElementVNode(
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
          e.toDisplayString(D.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(i) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(i).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", Ww, [
            B[17] || (B[17] = e.createElementVNode(
              "i",
              { class: "ri-team-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(v.value ? D.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : D.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            v.value ? (e.openBlock(), e.createElementBlock("button", {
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
                e.toDisplayString(D.$t("载入演示数据")),
                1
                /* TEXT */
              )
            ], 8, Gw)) : e.createCommentVNode("v-if", !0)
          ])) : d.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", xw, [
            B[18] || (B[18] = e.createElementVNode(
              "i",
              { class: "ri-user-search-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(D.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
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
              e.toDisplayString(D.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: u.value,
            class: "mm-body"
          }, [
            d.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                a.value === "home" ? (e.openBlock(), e.createBlock(
                  Co,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: B[4] || (B[4] = (W) => k("home", W))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "meetings" ? (e.openBlock(), e.createBlock(
                  Op,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: B[5] || (B[5] = (W) => k("meetings", W))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "tasks" ? (e.openBlock(), e.createBlock(
                  Tg,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: B[6] || (B[6] = (W) => k("tasks", W))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "projects" ? (e.openBlock(), e.createBlock(
                  F1,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: B[7] || (B[7] = (W) => k("projects", W))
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
              e_,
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
      )) : (e.openBlock(), e.createElementBlock("p", Kw, [
        B[16] || (B[16] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(D.$t("正在加载工作台…")),
          1
          /* TEXT */
        )
      ])),
      y.value ? (e.openBlock(), e.createBlock(Ew, {
        key: 3,
        onClose: B[8] || (B[8] = (W) => y.value = !1),
        onDone: $
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Qw = /* @__PURE__ */ pe(Yw, [["__scopeId", "data-v-af0caf2f"]]), Wt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Wt) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Wt.default;
const Jw = /* @__PURE__ */ Pl({
  __proto__: null
}, [Wt]);
export {
  Qw as default
};
