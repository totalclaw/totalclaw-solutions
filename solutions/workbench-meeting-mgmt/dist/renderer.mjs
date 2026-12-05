function Ol(l, s) {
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
const vl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/PageBackButton.vue"];
if (!vl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/PageBackButton.vue");
const Pl = vl.default, Ut = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Ut) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Ut.default;
const Rt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/humanize.ts"];
if (!Rt) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/humanize.ts");
Rt.default;
const se = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!se) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
se.default;
function be(l, s) {
  return l == null || l === "" ? s || "" : Rt.humanizeErrorMessage(l, s || t.t("操作失败，请稍后重试"));
}
const Yt = "⟪totalclaw-ipc-meta⟫";
function jt(l) {
  const s = l, n = [typeof l == "string" ? l : s?.message, s?.sourceMessage, s?.stack].filter((d) => typeof d == "string" && !!d), i = [];
  for (const d of n) {
    const a = d.indexOf(Yt);
    if (i.push(a >= 0 ? d.slice(0, a) : d), !(a < 0))
      try {
        const c = JSON.parse(d.slice(a + Yt.length).split(/\r?\n/, 1)[0] || "")?.sourceMessage;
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
  return n.invoke(l, Ut.toPlain(s ?? {}));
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
const ke = e.ref(null), Jt = e.ref(!1);
async function _e() {
  const l = await ne("boot");
  return ke.value = l, l;
}
const bt = e.ref(""), Oe = e.ref({ tab: "home", seq: 0 });
function dt(l) {
  Oe.value = { tab: l, seq: Oe.value.seq + 1 };
}
const Qt = e.ref("");
function Ce(l) {
  const s = l.kind === "task" ? "tasks" : l.kind === "meeting" || l.kind === "meeting_plan" ? "meetings" : "projects";
  Oe.value = { tab: s, link: l, seq: Oe.value.seq + 1 };
}
function Ul(l) {
  const s = Array.isArray(l) ? l[0] : l;
  if (typeof s != "string") return null;
  const n = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(s.trim());
  return n ? { kind: n[1], id: n[2] } : null;
}
const It = {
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
}, kl = [
  { key: "upload", label: t.t("上传"), statuses: ["pending_upload"] },
  { key: "process", label: t.t("处理"), statuses: ["processing", "failed", "pending_assign"] },
  { key: "confirm", label: t.t("发言确认"), statuses: ["pending_confirm"] },
  { key: "review", label: t.t("终审"), statuses: ["pending_review"] },
  { key: "final", label: t.t("定稿"), statuses: ["finalized", "ended"] },
  { key: "plan", label: t.t("方案"), statuses: ["pending_owner", "plan_confirm"] },
  { key: "dispatched", label: t.t("已派发"), statuses: ["dispatched"] }
];
function Rl(l) {
  const s = kl.findIndex((n) => n.statuses.includes(l));
  return s < 0 ? 0 : s;
}
const Lt = {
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
function gl(l) {
  return l ? l.stage === "review" ? t.t("异议处理中 · 待复核") : l.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : l.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const Ft = {
  content: t.t("任务内容"),
  time: t.t("时间节点"),
  requirement: t.t("执行要求")
}, mt = {
  active: t.t("进行中"),
  closing: t.t("结项中"),
  archived: t.t("已归档")
}, ql = {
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
}, Hl = {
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
const Xt = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function fe(l) {
  const s = String(l || "?");
  let n = 0;
  for (const i of s) n = n * 31 + i.charCodeAt(0) >>> 0;
  return { text: s.slice(0, 1), color: Xt[n % Xt.length] };
}
const qt = (l) => l && /^\d{4}-\d{2}-\d{2}$/.test(l) ? l.slice(5) : l || "-";
function Ot(l) {
  if (!l) return "-";
  const s = new Date(l), n = (i) => String(i).padStart(2, "0");
  return `${s.getFullYear()}-${n(s.getMonth() + 1)}-${n(s.getDate())}`;
}
function je(l) {
  const s = Math.max(0, Math.floor(l || 0)), n = Math.floor(s / 3600), i = Math.floor(s % 3600 / 60), d = s % 60, a = (c) => String(c).padStart(2, "0");
  return n ? `${n}:${a(i)}:${a(d)}` : `${a(i)}:${a(d)}`;
}
function yl(l, s = Date.now()) {
  if (!l) return "";
  const n = s - l;
  if (n < 6e4) return t.t("刚刚");
  if (n < 36e5) return t.t("{n} 分钟前", { n: Math.floor(n / 6e4) });
  const i = new Date(l), d = (m) => String(m).padStart(2, "0"), a = new Date(s), c = new Date(s - 864e5), o = `${d(i.getHours())}:${d(i.getMinutes())}`;
  return i.toDateString() === a.toDateString() ? t.t("今天 {t}", { t: o }) : i.toDateString() === c.toDateString() ? t.t("昨天 {t}", { t: o }) : `${d(i.getMonth() + 1)}-${d(i.getDate())} ${o}`;
}
const Zt = e.ref(!1), zt = e.ref(""), fl = "totalclaw:meeting-mgmt-operator:v1";
function Kl() {
  try {
    return localStorage.getItem(fl) || "";
  } catch {
    return "";
  }
}
const tt = e.ref(Kl());
function Wl(l) {
  tt.value = l;
  try {
    localStorage.setItem(fl, l);
  } catch {
  }
}
let lt = null;
function Qe(l = !1) {
  if (!l && lt && Date.now() - lt.at < 3e4) return lt.data;
  const s = ne("people.list").then((n) => ({ depts: n?.depts ?? [], people: n?.people ?? [] }));
  return lt = { at: Date.now(), data: s }, s.catch(() => {
    lt = null;
  }), s;
}
function Nt() {
  lt = null;
}
function $l(l, s = "", n) {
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
function ht(l) {
  const s = new Date(l);
  return `${s.getFullYear()}-${Fe(s.getMonth() + 1)}-${Fe(s.getDate())}`;
}
function Gl(l) {
  const s = new Date(l);
  return `${ht(l)}T${Fe(s.getHours())}:${Fe(s.getMinutes())}`;
}
function Yl(l) {
  const s = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(l || "");
  return s ? new Date(+s[1], +s[2] - 1, +s[3], +s[4], +s[5]).getTime() : NaN;
}
function Jl(l) {
  const s = Number(l) || 0;
  return s >= 1024 ** 3 ? `${(s / 1024 ** 3).toFixed(2)} GB` : s >= 1024 ** 2 ? `${(s / 1024 ** 2).toFixed(1)} MB` : s >= 1024 ? `${Math.round(s / 1024)} KB` : `${s} B`;
}
function Ql(l) {
  const s = Math.round(Number(l) || 0);
  if (!s) return "";
  const n = Math.max(1, Math.round(s / 60));
  return n < 60 ? t.t("{n} 分钟", { n }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Fe(n % 60) });
}
function Xl(l) {
  const s = Math.max(0, Math.floor(l / 1e3));
  if (s < 60) return t.t("{n} 秒", { n: s });
  const n = Math.floor(s / 60);
  return n < 60 ? t.t("{m} 分 {s} 秒", { m: n, s: s % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Fe(n % 60) });
}
const Zl = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function xl(l, s = Date.now()) {
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(l || "");
  if (!n) return { day: "", md: l || "-" };
  const i = `${n[2]}-${n[3]}`;
  if (l === ht(s)) return { day: t.t("今天"), md: i };
  if (l === ht(s + 864e5)) return { day: t.t("明天"), md: i };
  const d = new Date(+n[1], +n[2] - 1, +n[3]).getDay();
  return { day: Zl()[d], md: i };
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
}, xt = {
  audio: t.t("录音"),
  video: t.t("录屏"),
  transcript: t.t("文字记录")
};
function el(l, s) {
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
function tl(l, s) {
  return (Array.isArray(l) ? l : []).filter((i) => (!s.projectId || i.projectId === s.projectId) && (!s.meetingId || i.meetingId === s.meetingId));
}
const Bt = { urgent: 0, today: 1, week: 2 }, tn = ["meeting", "task", "project"], ln = { meeting: t.t("会议"), task: t.t("任务"), project: t.t("项目") };
function nn(l) {
  const s = Array.isArray(l) ? l : [];
  return tn.map((n) => {
    const i = s.filter((d) => (d.group || "task") === n).sort((d, a) => Bt[d.urgency] - Bt[a.urgency] || (d.at || 0) - (a.at || 0));
    return { key: n, title: ln[n], urgent: i.some((d) => d.urgency === "urgent"), items: i };
  }).filter((n) => n.items.length);
}
const an = {
  speech_confirm: t.t("等确认发言"),
  plan_confirm: t.t("等确认方案"),
  accept_task: t.t("等接收任务"),
  dept_reply: t.t("等回应驳回"),
  task_overdue: t.t("任务逾期"),
  task_progress: t.t("等更新进度")
}, ll = ["speech_confirm", "plan_confirm", "accept_task", "dept_reply", "task_overdue", "task_progress"];
function on(l) {
  const s = /* @__PURE__ */ new Map();
  for (const i of Array.isArray(l) ? l : [])
    s.has(i.type) || s.set(i.type, []), s.get(i.type).push(i);
  const n = (i) => {
    const d = ll.indexOf(i);
    return d < 0 ? ll.length : d;
  };
  return [...s.entries()].map(([i, d]) => ({
    key: i,
    title: an[i] || i,
    urgent: d.some((a) => a.urgency === "urgent"),
    items: [...d].sort((a, c) => Bt[a.urgency] - Bt[c.urgency] || (a.since || 0) - (c.since || 0))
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
function Je(l, s) {
  return l.speakers.find((n) => n.label === s)?.personId;
}
function Mt(l, s) {
  return l.speakers.find((n) => n.label === s);
}
function cn(l, s) {
  return Mt(l, s)?.kind === "ignored";
}
function ut(l, s) {
  const n = Mt(l.meeting, s);
  if (n?.kind === "external") return n.externalName || s;
  if (n?.kind === "ignored") return t.t("无效 / 杂音");
  const i = n?.personId;
  return i && l.names[i] ? l.names[i].name : t.t("未识别 {label}", { label: s });
}
function dn(l, s) {
  const n = Mt(l.meeting, s);
  return n?.kind === "external" ? t.t("外部") : n?.personId && l.names[n.personId]?.left ? t.t("已离职") : "";
}
function pt(l, s, n) {
  if (Mt(l.meeting, s)?.kind) return !1;
  if (l.my.myLabels.includes(s)) return !0;
  const i = Je(l.meeting, s);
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
      const f = ut(l, N.speakerLabel);
      m.includes(f) || m.push(f);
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
}, fn = { class: "mm-pcol__head" }, $n = { class: "mm-pcol__n" }, Nn = ["aria-label"], En = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], Vn = { class: "mm-item__main" }, bn = ["title"], hn = ["title"], _n = { class: "mm-item__foot" }, Bn = ["title"], Sn = { class: "mm-bar" }, wn = {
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
}, qn = { class: "mm-pcol__head" }, Hn = ["title"], Kn = { class: "mm-prog__head" }, Wn = ["aria-label"], Gn = ["aria-current"], Yn = { class: "mm-steps__dot" }, Jn = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Qn = { class: "mm-steps__label" }, Xn = { class: "mm-facts" }, Zn = {
  key: 0,
  class: "mm-bar wide"
}, xn = {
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
}, Va = { class: "mm-ptask__act" }, ba = ["data-test", "onClick"], ha = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectColumns",
  props: {
    tree: {}
  },
  setup(l) {
    const s = l, n = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, i = (k) => k.replace(/["\\]/g, "\\$&"), d = (k, x) => x ? Math.max(0, Math.min(100, Math.round(k / x * 100))) : 0, a = (k) => Math.max(0, Math.min(100, Math.round(Number(k) || 0))), c = (k, x, H) => x ? { pct: d(k, x), text: `${k}/${x}`, title: t.t("任务完成 {a}/{b}", { a: k, b: x }), bad: H > 0 } : void 0, o = e.computed(() => s.tree.map((k) => ({
      key: `p:${k.id}`,
      id: k.id,
      kind: "project",
      title: k.name,
      note: k.note,
      icon: "ri-folder-3-line",
      tone: k.overdue ? "bad" : k.status === "closing" ? "warn" : "brand",
      tags: [
        { text: mt[k.status] || k.status, tone: k.status === "active" ? "brand" : "warn" },
        ...k.isOwner ? [{ text: t.t("我负责"), tone: "" }] : []
      ],
      progress: c(k.done, k.total, k.overdue),
      late: k.overdue > 0
    })));
    function m(k) {
      return k.overdue ? "bad" : _t[k.status] || "";
    }
    function r(k) {
      return [
        { text: It[k.status] || k.status, tone: _t[k.status] || "" },
        ...k.isHost ? [{ text: t.t("我主持"), tone: "" }] : []
      ];
    }
    const N = e.ref(""), f = e.ref(""), y = /* @__PURE__ */ new Map(), b = e.computed(() => s.tree.find((k) => k.id === N.value)), B = e.computed(() => {
      const k = b.value;
      if (!k) return [];
      const x = k.meetings.map((H) => ({
        key: `m:${H.id}`,
        id: H.id,
        kind: "meeting",
        title: H.title,
        note: `${Et(H.time)} · ${H.note}`,
        icon: "ri-vidicon-line",
        tone: m(H),
        tags: r(H),
        progress: c(H.done, H.total, H.overdue),
        late: H.overdue > 0
      }));
      if (k.otherTasks.length) {
        const H = k.otherTasks.filter((de) => de.overdue).length;
        x.push({
          key: `o:${k.id}`,
          id: k.id,
          kind: "other",
          title: t.t("其他任务"),
          note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: k.otherTasks.length }),
          icon: "ri-stack-line",
          tone: H ? "bad" : "muted",
          tags: [],
          progress: c(k.otherTasks.filter((de) => de.status === "done").length, k.otherTasks.length, H),
          late: H > 0
        });
      }
      return x;
    }), u = e.computed(() => f.value.startsWith("m:") ? b.value?.meetings.find((k) => `m:${k.id}` === f.value) : void 0), p = e.computed(() => !!b.value && f.value === `o:${b.value.id}`), g = e.computed(() => u.value?.tasks ?? (p.value ? b.value.otherTasks : [])), j = e.computed(() => {
      const k = u.value;
      return k ? k.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : k.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务") : "";
    }), z = e.computed(() => u.value?.title ?? (p.value ? t.t("其他任务") : b.value?.name ?? ""));
    function S() {
      const k = B.value.map((H) => H.key);
      if (k.includes(f.value)) return;
      const x = y.get(N.value);
      f.value = x && k.includes(x) ? x : k[0] ?? "";
    }
    e.watch(() => s.tree, (k) => {
      k.some((x) => x.id === N.value) || (N.value = k[0]?.id ?? ""), S();
    }, { immediate: !0 });
    const C = e.ref(null), M = e.ref(null), R = e.ref(null);
    function h(k) {
      k !== N.value && (N.value = k, f.value = "", S(), e.nextTick(() => {
        M.value?.scrollTo?.({ top: 0 }), R.value?.scrollTo?.({ top: 0 });
      }));
    }
    function $(k) {
      k !== f.value && (f.value = k, y.set(N.value, k), e.nextTick(() => R.value?.scrollTo?.({ top: 0 })));
    }
    const E = e.ref(/* @__PURE__ */ new Set());
    function V(k) {
      const x = new Set(E.value);
      x.has(k) ? x.delete(k) : x.add(k), E.value = x;
    }
    function A(k) {
      return k.status === "done" ? "ok" : k.overdue ? "bad" : k.objectionStage || k.status === "to_accept" ? "warn" : k.status === "in_progress" ? "brand" : "muted";
    }
    function K(k) {
      return k.status === "done" ? "ri-checkbox-circle-fill" : k.overdue ? "ri-error-warning-fill" : k.objectionStage ? "ri-question-answer-line" : "ri-checkbox-blank-circle-line";
    }
    function J(k) {
      const x = [];
      return k.objectionStage ? x.push({ text: t.t("异议中"), tone: "warn" }) : x.push({ text: st[k.status] || k.status, tone: k.status === "done" ? "ok" : k.status === "to_accept" ? "warn" : k.status === "in_progress" ? "brand" : "" }), k.overdue && x.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, k.overdueDays) }), tone: "bad" }), k.mine ? x.push({ text: t.t("我的"), tone: "brand" }) : k.byMe && x.push({ text: t.t("我派发"), tone: "" }), x;
    }
    const W = [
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
    function _(k) {
      const x = k.status, H = W.findIndex((de) => de.statuses.includes(x));
      return W.map((de, X) => ({
        label: de.label,
        state: x === "dispatched" ? "done" : x === "ended" ? X <= H ? "done" : "skip" : X < H ? "done" : X === H ? x === "failed" ? "bad" : "cur" : "todo"
      }));
    }
    function Q(k) {
      const x = I.findIndex((H) => H.status === k.status);
      return I.map((H, de) => ({
        label: H.label,
        state: k.status === "done" || de < x ? "done" : de === x ? k.overdue || k.objectionStage ? "bad" : "cur" : "todo"
      }));
    }
    function oe(k) {
      return [
        { label: t.t("时间"), value: Et(k.time) },
        { label: t.t("主持人"), value: k.isHost ? t.t("{p0}（我）", { p0: k.hostName }) : k.hostName },
        ...k.total ? [
          { label: t.t("任务完成"), value: `${k.done}/${k.total}`, pct: d(k.done, k.total), tone: k.overdue ? "bad" : void 0 },
          { label: t.t("逾期任务"), value: k.overdue ? t.t("{n} 项", { n: k.overdue }) : t.t("没有"), tone: k.overdue ? "bad" : "ok" }
        ] : []
      ];
    }
    function ce(k) {
      return [
        { label: t.t("项目负责人"), value: k.isOwner ? t.t("{p0}（我）", { p0: k.ownerName }) : k.ownerName },
        { label: t.t("状态"), value: mt[k.status] || k.status },
        { label: t.t("任务完成"), value: k.total ? `${k.done}/${k.total}` : t.t("还没有派发任务"), pct: k.total ? d(k.done, k.total) : void 0, tone: k.overdue ? "bad" : void 0 },
        { label: t.t("逾期任务"), value: k.overdue ? t.t("{n} 项", { n: k.overdue }) : t.t("没有"), tone: k.overdue ? "bad" : "ok" }
      ];
    }
    function U(k) {
      const x = k.due ? xl(k.due).md : "—";
      return [
        { label: t.t("接收人"), value: k.mine ? t.t("{p0}（我）", { p0: k.assigneeName }) : k.assigneeName },
        ...k.deptName ? [{ label: t.t("部门"), value: k.deptName }] : [],
        { label: t.t("任务负责人"), value: k.byMe ? t.t("{p0}（我）", { p0: k.ownerNames }) : k.ownerNames },
        { label: t.t("截止"), value: k.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: x, n: Math.max(1, k.overdueDays) }) : x, tone: k.overdue ? "bad" : void 0 },
        k.status === "done" ? { label: t.t("完成时间"), value: k.doneAt ? Et(k.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${a(k.percent)}%`, pct: a(k.percent), tone: k.overdue ? "bad" : void 0 },
        ...k.status !== "done" && k.status !== "to_accept" ? [{ label: t.t("最近更新"), value: yl(k.lastProgressAt) }] : []
      ];
    }
    function F(k, x) {
      e.nextTick(() => {
        const H = k?.querySelector(`[data-key="${i(x)}"]`);
        H?.focus(), H?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function D(k, x) {
      const H = x === 0 ? o.value : B.value, de = x === 0 ? `p:${N.value}` : f.value, X = H.findIndex((Y) => Y.key === de), L = (Y) => {
        Y && (x === 0 ? h(Y.id) : $(Y.key), F(x === 0 ? C.value : M.value, Y.key));
      };
      let T = !0;
      if (k.key === "ArrowDown") L(H[Math.min(H.length - 1, X + 1)]);
      else if (k.key === "ArrowUp") L(H[Math.max(0, X - 1)]);
      else if (k.key === "Home") L(H[0]);
      else if (k.key === "End") L(H[H.length - 1]);
      else if (k.key === "ArrowRight")
        x === 0 && f.value ? F(M.value, f.value) : x === 1 && e.nextTick(() => R.value?.querySelector("button")?.focus());
      else if (k.key === "ArrowLeft")
        x === 1 && F(C.value, `p:${N.value}`);
      else if (k.key === "Enter") {
        const Y = H[X];
        Y?.kind === "project" ? Ce({ kind: "project", id: Y.id }) : Y?.kind === "meeting" && Ce({ kind: "meeting", id: Y.id });
      } else T = !1;
      T && k.preventDefault();
    }
    function ae(k) {
      k.key !== "ArrowLeft" || !f.value || (k.preventDefault(), F(M.value, f.value));
    }
    return (k, x) => (e.openBlock(), e.createElementBlock(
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
                  $n,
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
                "aria-label": k.$t("项目"),
                onKeydown: x[0] || (x[0] = (H) => D(H, 0))
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(o.value, (H) => (e.openBlock(), e.createElementBlock("div", {
                    key: H.key,
                    class: e.normalizeClass(["mm-item", { on: H.id === N.value, late: H.late }]),
                    role: "option",
                    "aria-selected": H.id === N.value,
                    tabindex: H.id === N.value ? 0 : -1,
                    "data-key": H.key,
                    "data-test": `mm-pcol-p-${H.id}`,
                    title: k.$t("双击打开项目"),
                    onClick: (de) => h(H.id),
                    onDblclick: (de) => e.unref(Ce)({ kind: "project", id: H.id })
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-item__ico", H.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(H.icon)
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
                        title: H.title
                      }, e.toDisplayString(H.title), 9, bn),
                      e.createElementVNode("small", {
                        title: H.note
                      }, e.toDisplayString(H.note), 9, hn),
                      e.createElementVNode("span", _n, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(H.tags, (de) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: de.text,
                              class: e.normalizeClass(["mm-tag", de.tone])
                            },
                            e.toDisplayString(de.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        H.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: H.progress.title
                        }, [
                          e.createElementVNode("span", Sn, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: H.progress.bad }),
                                style: e.normalizeStyle({ width: `${H.progress.pct}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(H.progress.text),
                            1
                            /* TEXT */
                          )
                        ], 8, Bn)) : e.createCommentVNode("v-if", !0)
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
                  ], 42, En))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 40, Nn)
            ]),
            e.createCommentVNode(" ② 会议（选中项目的） "),
            e.createElementVNode("section", wn, [
              e.createElementVNode("header", Dn, [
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
                  Cn,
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
                  onClick: x[1] || (x[1] = (H) => e.unref(Ce)({ kind: "project", id: b.value.id }))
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
              b.value ? (e.openBlock(), e.createElementBlock("p", Tn, [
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
                }, e.toDisplayString(b.value.name), 9, In),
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
                ref: M,
                class: "mm-pcol__body",
                role: "listbox",
                "aria-label": k.$t("会议"),
                onKeydown: x[2] || (x[2] = (H) => D(H, 1))
              }, [
                B.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                  "p",
                  An,
                  e.toDisplayString(k.$t("这个项目还没有和你有关的会议")),
                  1
                  /* TEXT */
                )),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(B.value, (H) => (e.openBlock(), e.createElementBlock("div", {
                    key: H.key,
                    class: e.normalizeClass(["mm-item", [H.kind, { on: H.key === f.value, late: H.late }]]),
                    role: "option",
                    "aria-selected": H.key === f.value,
                    tabindex: H.key === f.value ? 0 : -1,
                    "data-key": H.key,
                    "data-test": H.kind === "other" ? `mm-pcol-o-${N.value}` : `mm-pcol-m-${H.id}`,
                    title: H.kind === "meeting" ? k.$t("双击打开会议") : void 0,
                    onClick: (de) => $(H.key),
                    onDblclick: (de) => H.kind === "meeting" && e.unref(Ce)({ kind: "meeting", id: H.id })
                  }, [
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-item__ico", H.tone]),
                        "aria-hidden": "true"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(H.icon)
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
                        title: H.title
                      }, e.toDisplayString(H.title), 9, Ln),
                      e.createElementVNode("small", {
                        title: H.note
                      }, e.toDisplayString(H.note), 9, Fn),
                      e.createElementVNode("span", On, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(H.tags, (de) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: de.text,
                              class: e.normalizeClass(["mm-tag", de.tone])
                            },
                            e.toDisplayString(de.text),
                            3
                            /* TEXT, CLASS */
                          ))),
                          128
                          /* KEYED_FRAGMENT */
                        )),
                        H.progress ? (e.openBlock(), e.createElementBlock("span", {
                          key: 0,
                          class: "mm-item__prog",
                          title: H.progress.title
                        }, [
                          e.createElementVNode("span", Un, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass({ bad: H.progress.bad }),
                                style: e.normalizeStyle({ width: `${H.progress.pct}%` })
                              },
                              null,
                              6
                              /* CLASS, STYLE */
                            )
                          ]),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(H.progress.text),
                            1
                            /* TEXT */
                          )
                        ], 8, Pn)) : e.createCommentVNode("v-if", !0)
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
                  ], 42, zn))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 40, Mn)
            ]),
            e.createCommentVNode(" ③ 进展（选中会议的；项目还没有会议时是项目概况） "),
            e.createElementVNode("section", Rn, [
              e.createElementVNode("header", qn, [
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
                  title: z.value
                }, e.toDisplayString(z.value), 9, Hn)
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
                  u.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode("div", Kn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(r(u.value), (H) => (e.openBlock(), e.createElementBlock(
                            "span",
                            {
                              key: H.text,
                              class: e.normalizeClass(["mm-tag", H.tone])
                            },
                            e.toDisplayString(H.text),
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
                          onClick: x[3] || (x[3] = (H) => e.unref(Ce)({ kind: "meeting", id: u.value.id }))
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
                          e.renderList(_(u.value), (H, de) => (e.openBlock(), e.createElementBlock("li", {
                            key: H.label,
                            class: e.normalizeClass(H.state),
                            "aria-current": H.state === "cur" ? "step" : void 0
                          }, [
                            e.createElementVNode("span", Yn, [
                              H.state === "done" ? (e.openBlock(), e.createElementBlock("i", Jn)) : (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 1 },
                                [
                                  e.createTextVNode(
                                    e.toDisplayString(de + 1),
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
                              Qn,
                              e.toDisplayString(H.label),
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
                      e.createElementVNode("dl", Xn, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(oe(u.value), (H) => (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            {
                              key: H.label
                            },
                            [
                              e.createElementVNode(
                                "dt",
                                null,
                                e.toDisplayString(H.label),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "dd",
                                {
                                  class: e.normalizeClass(H.tone)
                                },
                                [
                                  H.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Zn, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: H.tone === "bad" }),
                                        style: e.normalizeStyle({ width: `${H.pct}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ])) : e.createCommentVNode("v-if", !0),
                                  e.createTextVNode(
                                    e.toDisplayString(H.value),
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
                  )) : p.value && b.value ? (e.openBlock(), e.createElementBlock("p", xn, [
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
                      e.createElementVNode("dl", ea, [
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(ce(b.value), (H) => (e.openBlock(), e.createElementBlock(
                            e.Fragment,
                            {
                              key: H.label
                            },
                            [
                              e.createElementVNode(
                                "dt",
                                null,
                                e.toDisplayString(H.label),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode(
                                "dd",
                                {
                                  class: e.normalizeClass(H.tone)
                                },
                                [
                                  H.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", ta, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: H.tone === "bad" }),
                                        style: e.normalizeStyle({ width: `${H.pct}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ])) : e.createCommentVNode("v-if", !0),
                                  e.createTextVNode(
                                    e.toDisplayString(H.value),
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
                        e.toDisplayString(u.value ? k.$t("派发的任务") : k.$t("任务")),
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
                        e.renderList(g.value, (H) => (e.openBlock(), e.createElementBlock("li", {
                          key: H.id,
                          class: e.normalizeClass(["mm-ptask", [A(H), { open: E.value.has(H.id) }]]),
                          "data-test": `mm-prog-t-${H.id}`
                        }, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-ptask__row",
                            "aria-expanded": E.value.has(H.id),
                            "data-test": `mm-prog-ttoggle-${H.id}`,
                            onClick: (de) => V(H.id)
                          }, [
                            e.createElementVNode("span", ra, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(K(H))
                                },
                                null,
                                2
                                /* CLASS */
                              )
                            ]),
                            e.createElementVNode("span", ia, [
                              e.createElementVNode("strong", {
                                title: H.title
                              }, e.toDisplayString(H.title), 9, ca),
                              e.createElementVNode("small", {
                                title: H.note
                              }, e.toDisplayString(H.note), 9, da),
                              e.createElementVNode("span", ma, [
                                (e.openBlock(!0), e.createElementBlock(
                                  e.Fragment,
                                  null,
                                  e.renderList(J(H), (de) => (e.openBlock(), e.createElementBlock(
                                    "span",
                                    {
                                      key: de.text,
                                      class: e.normalizeClass(["mm-tag", de.tone])
                                    },
                                    e.toDisplayString(de.text),
                                    3
                                    /* TEXT, CLASS */
                                  ))),
                                  128
                                  /* KEYED_FRAGMENT */
                                )),
                                H.status !== "done" ? (e.openBlock(), e.createElementBlock("span", {
                                  key: 0,
                                  class: "mm-item__prog",
                                  title: k.$t("进度 {n}%", { n: a(H.percent) })
                                }, [
                                  e.createElementVNode("span", pa, [
                                    e.createElementVNode(
                                      "i",
                                      {
                                        class: e.normalizeClass({ bad: H.overdue }),
                                        style: e.normalizeStyle({ width: `${a(H.percent)}%` })
                                      },
                                      null,
                                      6
                                      /* CLASS, STYLE */
                                    )
                                  ]),
                                  e.createElementVNode(
                                    "small",
                                    null,
                                    e.toDisplayString(a(H.percent)) + "%",
                                    1
                                    /* TEXT */
                                  )
                                ], 8, ua)) : e.createCommentVNode("v-if", !0)
                              ])
                            ]),
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(["mm-ptask__caret", E.value.has(H.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"]),
                                "aria-hidden": "true"
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, sa),
                          E.value.has(H.id) ? (e.openBlock(), e.createElementBlock("div", {
                            key: 0,
                            class: "mm-ptask__det",
                            "data-test": `mm-prog-tdet-${H.id}`
                          }, [
                            e.createElementVNode("ol", {
                              class: "mm-steps sm",
                              "aria-label": k.$t("进度阶段"),
                              "data-test": `mm-prog-tsteps-${H.id}`
                            }, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(Q(H), (de, X) => (e.openBlock(), e.createElementBlock("li", {
                                  key: de.label,
                                  class: e.normalizeClass(de.state),
                                  "aria-current": de.state === "cur" ? "step" : void 0
                                }, [
                                  e.createElementVNode("span", ya, [
                                    de.state === "done" ? (e.openBlock(), e.createElementBlock("i", fa)) : (e.openBlock(), e.createElementBlock(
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
                                    $a,
                                    e.toDisplayString(de.label),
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
                                e.renderList(U(H), (de) => (e.openBlock(), e.createElementBlock(
                                  e.Fragment,
                                  {
                                    key: de.label
                                  },
                                  [
                                    e.createElementVNode(
                                      "dt",
                                      null,
                                      e.toDisplayString(de.label),
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode(
                                      "dd",
                                      {
                                        class: e.normalizeClass(de.tone)
                                      },
                                      [
                                        de.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Ea, [
                                          e.createElementVNode(
                                            "i",
                                            {
                                              class: e.normalizeClass({ bad: de.tone === "bad" }),
                                              style: e.normalizeStyle({ width: `${de.pct}%` })
                                            },
                                            null,
                                            6
                                            /* CLASS, STYLE */
                                          )
                                        ])) : e.createCommentVNode("v-if", !0),
                                        e.createTextVNode(
                                          e.toDisplayString(de.value),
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
                                "data-test": `mm-prog-topen-${H.id}`,
                                onClick: (de) => e.unref(Ce)({ kind: "task", id: H.id })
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
                      e.toDisplayString(j.value),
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
}, _a = /* @__PURE__ */ pe(ha, [["__scopeId", "data-v-685f0188"]]), Ba = ["data-test"], Sa = { class: "mm-select" }, wa = ["value", "data-test"], Da = { value: "" }, Ca = ["value"], Ta = { class: "mm-select" }, Ia = ["value", "disabled", "data-test"], Ma = { value: "" }, Aa = ["value"], za = ["data-test"], ja = /* @__PURE__ */ e.defineComponent({
  __name: "ScopeSelect",
  props: {
    items: {},
    modelValue: {},
    testId: {}
  },
  emits: ["update:modelValue"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = e.computed(() => el(n.items, n.modelValue.projectId));
    function a(o) {
      const m = !!n.modelValue.meetingId && el(n.items, o).meetings.some((r) => r.id === n.modelValue.meetingId);
      i("update:modelValue", { projectId: o, meetingId: m ? n.modelValue.meetingId : "" });
    }
    function c(o) {
      i("update:modelValue", { ...n.modelValue, meetingId: o });
    }
    return e.watch(d, (o) => {
      const { projectId: m, meetingId: r } = n.modelValue, N = !!m && !o.projects.some((y) => y.id === m), f = !!r && !o.meetings.some((y) => y.id === r);
      (N || f) && i("update:modelValue", { projectId: N ? "" : m, meetingId: N || f ? "" : r });
    }), (o, m) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-scope",
      "data-test": l.testId
    }, [
      e.createElementVNode("label", Sa, [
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
        ], 40, wa),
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
}), nl = /* @__PURE__ */ pe(ja, [["__scopeId", "data-v-0ef27d05"]]), La = {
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
}, Wa = ["data-test"], Ga = { class: "mm-cat__head" }, Ya = { class: "mm-cat__n" }, Ja = ["data-test", "onClick"], Qa = { class: "mm-todo__main" }, Xa = { class: "mm-todo__top" }, Za = ["data-test"], xa = ["title"], eo = ["title"], to = { class: "mm-todo__side" }, lo = ["onClick"], no = ["data-test", "onClick"], ao = {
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
}, po = ["data-test"], vo = { class: "mm-cat__head" }, ko = { class: "mm-cat__n" }, go = ["data-test", "onClick"], yo = { class: "mm-todo__main" }, fo = ["title"], $o = ["title"], No = ["data-test"], Eo = { class: "mm-todo__side" }, Vo = ["disabled", "title", "data-test", "onClick"], bo = ["data-test", "onClick"], ho = {
  class: "mm-card",
  "data-test": "mm-home-projects"
}, _o = { class: "mm-card__head" }, Bo = { class: "mm-card__n" }, So = { class: "mm-card__sub" }, wo = ["aria-label"], ct = 3, Do = /* @__PURE__ */ e.defineComponent({
  __name: "HomeTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = n, d = e.ref(null), a = e.ref(""), c = e.reactive({}), o = e.ref({ projectId: "", meetingId: "" }), m = e.ref({ projectId: "", meetingId: "" }), r = e.computed(() => d.value?.todos ?? []), N = e.computed(() => d.value?.followups ?? []), f = e.computed(() => d.value?.projectTree ?? []), y = e.computed(() => tl(r.value, o.value)), b = e.computed(() => tl(N.value, m.value)), B = e.computed(() => nn(y.value)), u = e.computed(() => on(b.value));
    function p(K, J) {
      return c[K] ? J : J.slice(0, ct);
    }
    function g(K) {
      c[K] = !c[K];
    }
    async function j() {
      try {
        d.value = await ne("home.get"), a.value = "";
      } catch (K) {
        a.value = se.errorMessage(K);
      }
    }
    const z = e.ref(Date.now());
    let S = null;
    const C = e.reactive({}), M = e.ref(""), R = e.ref("");
    let h = null;
    const $ = (K) => K.targets.map((J) => J.name).join(t.t("、"));
    function E(K) {
      return !!K.nextNudgeAt && K.nextNudgeAt > z.value;
    }
    function V(K) {
      return E(K) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((K.nextNudgeAt - z.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: $(K) });
    }
    async function A(K) {
      if (!(E(K) || C[K.id])) {
        C[K.id] = !0, M.value = "";
        try {
          await ne("followup.nudge", { id: K.id }), R.value = t.t("已催办 {p0}：{p1}", { p0: $(K), p1: K.title }), h && clearTimeout(h), h = setTimeout(() => {
            R.value = "";
          }, 5e3), z.value = Date.now(), await j();
        } catch (J) {
          R.value = "", M.value = se.errorMessage(J);
        } finally {
          C[K.id] = !1;
        }
      }
    }
    return e.watch(() => sn(d.value), (K) => {
      K && i("role", K);
    }, { immediate: !0 }), e.onMounted(() => {
      j(), S = setInterval(() => {
        z.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      S && clearInterval(S), h && clearTimeout(h);
    }), s({ refresh: j }), (K, J) => (e.openBlock(), e.createElementBlock("div", La, [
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
            onClick: j
          },
          e.toDisplayString(K.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !d.value && !a.value ? (e.openBlock(), e.createElementBlock("p", Oa, [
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
      d.value ? (e.openBlock(), e.createElementBlock(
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
              e.createVNode(nl, {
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
                      Ya,
                      e.toDisplayString(W.items.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p(`t:${W.key}`, W.items), (I) => (e.openBlock(), e.createElementBlock("article", {
                      key: I.id,
                      class: e.normalizeClass(["mm-todo", { urgent: I.urgency === "urgent" }]),
                      "data-test": `mm-todo-${I.id}`,
                      onClick: (_) => e.unref(Ce)(I.link)
                    }, [
                      e.createElementVNode("div", Qa, [
                        e.createElementVNode("span", Xa, [
                          e.createElementVNode("span", {
                            class: e.normalizeClass(["mm-todo__type", I.urgency]),
                            "data-test": `mm-todo-type-${I.id}`
                          }, e.toDisplayString(e.unref(ql)[I.type]), 11, Za),
                          e.createElementVNode("strong", {
                            title: I.title
                          }, e.toDisplayString(I.title), 9, xa)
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
                          onClick: e.withModifiers((_) => e.unref(Ce)(I.link), ["stop"])
                        }, e.toDisplayString(e.unref(Hl)[I.type]), 11, lo)
                      ])
                    ], 10, Ja))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  W.items.length > ct ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${W.key}`,
                    onClick: (I) => g(`t:${W.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`t:${W.key}`] ? K.$t("收起") : K.$t("展开其余 {n} 项", { n: W.items.length - ct })),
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
                e.toDisplayString(b.value.length),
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
              e.createVNode(nl, {
                modelValue: m.value,
                "onUpdate:modelValue": J[1] || (J[1] = (W) => m.value = W),
                items: N.value,
                "test-id": "mm-follow-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            M.value ? (e.openBlock(), e.createElementBlock("p", io, [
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
                e.toDisplayString(M.value),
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
            u.value.length ? (e.openBlock(), e.createElementBlock("div", uo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(u.value, (W) => (e.openBlock(), e.createElementBlock("section", {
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
                    e.renderList(p(`f:${W.key}`, W.items), (I) => (e.openBlock(), e.createElementBlock("article", {
                      key: I.id,
                      class: e.normalizeClass(["mm-todo", { urgent: I.urgency === "urgent" }]),
                      "data-test": `mm-follow-${I.id}`,
                      onClick: (_) => e.unref(Ce)(I.link)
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
                            e.toDisplayString(K.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: I.nudge.count, p0: e.unref(yl)(I.nudge.at), p1: I.nudge.byName })),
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
                          disabled: E(I) || !!C[I.id],
                          title: V(I),
                          "data-test": `mm-follow-nudge-${I.id}`,
                          onClick: e.withModifiers((_) => A(I), ["stop"])
                        }, e.toDisplayString(E(I) ? K.$t("已催办") : K.$t("催办")), 11, Vo)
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
                    onClick: (I) => g(`f:${W.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(c[`f:${W.key}`] ? K.$t("收起") : K.$t("展开其余 {n} 项", { n: W.items.length - ct })),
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
                So,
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
              ], 8, wo),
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
}), Co = /* @__PURE__ */ pe(Do, [["__scopeId", "data-v-7245beda"]]);
function al(l) {
  for (let s = l.parentElement; s; s = s.parentElement) {
    const n = getComputedStyle(s).overflowY;
    if (n === "auto" || n === "scroll") return s;
  }
  return null;
}
function Nl(l, s = {}) {
  const n = s.minHeight ?? 480, i = s.bottomGap ?? 20, d = e.ref(0), a = e.ref(0);
  function c() {
    const N = l.value;
    if (!N) return;
    const f = al(N), y = N.getBoundingClientRect(), b = f ? y.top - f.getBoundingClientRect().top + f.scrollTop : y.top + window.scrollY, B = f ? f.clientHeight : window.innerHeight, u = f && parseFloat(getComputedStyle(f).paddingBottom) || 0, p = window.devicePixelRatio || 1, g = y.top * p, j = (Math.ceil(g - 1e-3) - g) / p;
    a.value = j > 0.01 ? Math.round(j * 1e3) / 1e3 : 0, d.value = Math.max(n, Math.floor(B - b - a.value - u - i));
  }
  let o = null;
  function m() {
    o?.disconnect(), o = null;
    const N = l.value;
    if (!N || (c(), typeof ResizeObserver > "u")) return;
    const f = al(N);
    o = new ResizeObserver(() => c()), f && o.observe(f), N.parentElement && o.observe(N.parentElement);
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
function Ht(l, s, n) {
  if (!s || s === n || l.status !== "pending_confirm" && l.status !== "pending_review") return null;
  const i = l.confirmations.find((d) => d.personId === s);
  return i ? i.status === "confirmed" ? "confirmed" : null : l.status === "pending_review" ? "new" : null;
}
async function Kt(l, s, n, i) {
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
}, Yo = ["disabled"], Jo = {
  key: 0,
  class: "ss-note warn",
  "data-test": "mm-process-stalled"
}, Qo = {
  key: 1,
  class: "ss-muted"
}, Xo = {
  class: "ss-note danger",
  "data-test": "mm-process-failed"
}, Zo = { key: 0 }, xo = { key: 1 }, es = { class: "ss-actions" }, ts = ["disabled"], ls = ["disabled"], ns = {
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
      const M = o.value.process;
      return n.live ? { stage: n.live.stage, progress: n.live.progress, text: n.live.text } : { stage: M?.stage || "extract", progress: M?.progress || 0, text: M?.log?.length ? M.log[M.log.length - 1].text : "" };
    }), N = e.computed(() => Math.max(0, Math.min(100, Math.round(r.value.progress || 0)))), f = e.computed(() => {
      const M = o.value.files || [];
      if (M.length && M.every((h) => h.kind === "transcript")) return ["parse", "organize"];
      const R = M.some((h) => h.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return R.includes(r.value.stage) ? R : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), y = e.computed(() => Math.max(0, f.value.indexOf(r.value.stage))), b = e.computed(() => o.value.process?.startedAt || 0), B = e.computed(() => Math.max(vn(o.value.process, n.live?.at) || 0, n.waitFrom || 0)), u = e.computed(() => !!B.value && n.now - B.value > kn), p = e.computed(() => Math.floor((n.now - B.value) / 6e4)), g = e.computed(() => !!o.value.process?.queued), j = e.computed(() => !!n.detail.my.isHost && !!n.detail.can?.cancel);
    async function z() {
      if (!a.value && await He(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        a.value = !0, c.value = "";
        try {
          await ne("meeting.process.cancel", { id: o.value.id }), d.success(t.t("已取消处理")), i("changed");
        } catch (M) {
          c.value = se.errorMessage(M);
        } finally {
          a.value = !1;
        }
      }
    }
    async function S() {
      if (!a.value) {
        a.value = !0, c.value = "";
        try {
          await ne("meeting.pickFiles", { id: o.value.id }) && d.success(t.t("文件已上传，开始处理")), i("changed");
        } catch (M) {
          c.value = se.errorMessage(M);
        } finally {
          a.value = !1;
        }
      }
    }
    async function C() {
      if (!a.value) {
        a.value = !0, c.value = "";
        try {
          await ne("meeting.retry", { id: o.value.id }), i("changed");
        } catch (M) {
          c.value = se.errorMessage(M);
        } finally {
          a.value = !1;
        }
      }
    }
    return (M, R) => (e.openBlock(), e.createElementBlock("section", Io, [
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
                e.toDisplayString(a.value ? M.$t("正在拷入文件…") : M.$t("选择文件")),
                1
                /* TEXT */
              )
            ], 8, Ao),
            e.createElementVNode("ul", zo, [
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
              jo,
              e.toDisplayString(M.$t("扩展名不认识的文件会先探测，有音轨就当录音处理；可以一次选多个文件。")),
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
              e.toDisplayString(M.$t("等待主持人 {name} 上传会议文件", { name: m.value })),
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
              j.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn sm",
                disabled: a.value,
                "data-test": "mm-process-cancel",
                onClick: z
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
              ], 8, Po)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode(
              "small",
              Uo,
              e.toDisplayString(M.$t("为了不把电脑拖慢，同一时间只处理一场会议；前面的处理完会自动开始这一场，不用守着。")),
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
              b.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Go,
                e.toDisplayString(M.$t("已用时 {t}", { t: e.unref(Xl)(l.now - b.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              j.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: a.value,
                "data-test": "mm-process-cancel",
                onClick: z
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
              ], 8, Yo)) : e.createCommentVNode("v-if", !0)
            ]),
            u.value ? (e.openBlock(), e.createElementBlock("p", Jo, [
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
                e.toDisplayString(M.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: p.value })),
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
                e.toDisplayString(M.$t("继续等待")),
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
                e.toDisplayString(M.$t("查看日志")),
                1
                /* TEXT */
              )
            ])) : (e.openBlock(), e.createElementBlock(
              "small",
              Qo,
              e.toDisplayString(M.$t("处理在后台进行，可以先去做别的事；完成后发言人会收到确认通知。")),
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
          e.createElementVNode("p", Xo, [
            R[11] || (R[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            o.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              Zo,
              e.toDisplayString(M.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              xo,
              e.toDisplayString(M.$t("处理失败（{stage}）：{error}", { stage: e.unref(ot)[o.value.process?.stage || "extract"], error: e.unref(be)(o.value.process?.error, M.$t("未知原因")) })),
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
              onClick: C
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
                e.toDisplayString(M.$t("重试")),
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
                e.toDisplayString(M.$t("换文件重新上传")),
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
                e.toDisplayString(M.$t("查看处理日志")),
                1
                /* TEXT */
              )
            ]),
            l.detail.my.isHost ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
              "span",
              ns,
              e.toDisplayString(M.$t("等待主持人 {name} 重试", { name: m.value })),
              1
              /* TEXT */
            ))
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", as, [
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
    const n = l, i = s, d = e.ref(null), a = e.ref(null), c = e.ref(null), o = e.ref(!1), m = e.ref(""), r = e.ref(0), N = e.ref(null), f = e.ref(!1), y = e.ref({}), b = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, B = `${b}-list`, u = e.computed(() => n.placeholder || t.t("搜索姓名、拼音或部门")), p = e.computed(() => n.people ?? N.value ?? { depts: [], people: [] }), g = (T) => p.value.depts.find((Y) => Y.id === T)?.name || "";
    let j = null;
    const z = e.ref(!1);
    function S() {
      j || z.value || Promise.resolve().then(() => IS).then((T) => {
        j = T.pinyin, z.value = !0;
      }).catch(() => {
      });
    }
    const C = /* @__PURE__ */ new Map();
    function M(T) {
      if (z.value, !j || !/[㐀-鿿]/.test(T)) return "";
      const Y = C.get(T);
      if (Y !== void 0) return Y;
      let re = "";
      try {
        const me = j(T, { toneType: "none", type: "array" }).map((ye) => String(ye).toLowerCase());
        re = `${me.join("")} ${me.map((ye) => ye[0] || "").join("")}`;
      } catch {
        re = "";
      }
      return C.set(T, re), re;
    }
    function R(T, Y, re, me, ye = "") {
      const he = g(re) || ye, Ee = fe(Y), we = n.hint?.(T) || "";
      return z.value, {
        value: T,
        label: Y,
        sub: [he, me].filter(Boolean).join(" · "),
        hint: we,
        initial: Ee.text,
        color: Ee.color,
        deptId: re,
        search: `${Y} ${he} ${me || ""} ${M(Y)}`.toLowerCase()
      };
    }
    const h = e.computed(() => {
      const T = n.only ? new Set(n.only) : null, Y = new Set(n.exclude ?? []);
      return p.value.people.filter((re) => !re.left && (!T || T.has(re.id)) && !Y.has(re.id)).map((re) => R(re.id, re.name, re.deptId, re.title));
    }), $ = e.computed(() => (n.extras ?? []).map((T) => {
      const Y = fe(T.label);
      return { value: T.value, label: T.label, sub: T.sub || "", hint: "", initial: Y.text, color: Y.color, deptId: "", search: `${T.label} ${T.sub || ""} ${M(T.label)}`.toLowerCase() };
    })), E = e.computed(() => {
      const T = new Set(n.exclude ?? []);
      return (n.pinned ?? []).filter((Y) => !T.has(Y)).map((Y) => {
        const re = p.value.people.find((ye) => ye.id === Y);
        if (re) return R(re.id, re.name, re.deptId, re.title);
        const me = n.names?.[Y];
        return R(Y, me?.name || Y, "", void 0, me?.deptName || "");
      });
    });
    function V(T, Y) {
      return Y ? Y.split(/\s+/).filter(Boolean).every((re) => T.search.includes(re)) : !0;
    }
    const A = e.computed(() => {
      const T = m.value.trim().toLowerCase(), Y = [], re = $.value.filter((ge) => V(ge, T));
      re.length && Y.push({ key: "__extras", label: n.extrasLabel || t.t("本场发言人"), options: re });
      const me = E.value.filter((ge) => V(ge, T));
      me.length && Y.push({ key: "__pinned", label: n.pinnedLabel || t.t("本场参会人"), options: me });
      const ye = new Set(n.pinned ?? []), he = h.value.filter((ge) => !ye.has(ge.value) && V(ge, T)), Ee = /* @__PURE__ */ new Set();
      for (const ge of p.value.depts) {
        Ee.add(ge.id);
        const Te = he.filter((Ie) => Ie.deptId === ge.id);
        Te.length && Y.push({ key: ge.id, label: ge.name, options: Te });
      }
      const we = he.filter((ge) => !Ee.has(ge.deptId));
      return we.length && Y.push({ key: "__other", label: t.t("其他"), options: we }), Y;
    }), K = e.computed(() => A.value.flatMap((T) => T.options)), J = e.computed(() => n.multiple ? n.values.filter(Boolean) : n.modelValue ? [n.modelValue] : []), W = (T) => J.value.includes(T), I = e.computed(() => n.multiple ? null : Q(n.modelValue)), _ = e.computed(() => J.value.map(Q).filter((T) => !!T));
    function Q(T) {
      return T ? $.value.find((Y) => Y.value === T) ?? E.value.find((Y) => Y.value === T) ?? h.value.find((Y) => Y.value === T) ?? (() => {
        const Y = p.value.people.find((me) => me.id === T), re = n.names?.[T];
        return Y || re ? R(T, Y?.name || re.name, Y?.deptId || "", Y?.title, re?.deptName || "") : null;
      })() : null;
    }
    const oe = (T) => `${b}-${T.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function ce() {
      const T = d.value;
      if (!T) return;
      const Y = T.getBoundingClientRect(), re = window.innerHeight || 800, me = re - Y.bottom - 12, ye = Y.top - 12, he = me < 220 && ye > me, Ee = Math.max(160, Math.min(340, he ? ye : me));
      y.value = {
        position: "fixed",
        left: `${Math.round(Y.left)}px`,
        width: `${Math.round(Math.max(Y.width, 260))}px`,
        maxHeight: `${Math.round(Ee)}px`,
        ...he ? { bottom: `${Math.round(re - Y.top + 4)}px` } : { top: `${Math.round(Y.bottom + 4)}px` }
      };
    }
    function U() {
      o.value && ce();
    }
    function F() {
      if (n.disabled || o.value) return;
      S(), !n.people && !N.value && !f.value && (f.value = !0, Qe().then((Y) => {
        N.value = Y;
      }).catch(() => {
      }).finally(() => {
        f.value = !1;
      })), m.value = "", o.value = !0;
      const T = K.value.findIndex((Y) => W(Y.value));
      r.value = T >= 0 ? T : 0, ce(), window.addEventListener("scroll", U, !0), window.addEventListener("resize", U), e.nextTick(X);
    }
    function D() {
      o.value && (o.value = !1, m.value = "", window.removeEventListener("scroll", U, !0), window.removeEventListener("resize", U));
    }
    function ae(T) {
      if (!n.disabled) {
        if (T.target !== a.value && T.preventDefault(), o.value && T.target !== a.value) {
          D();
          return;
        }
        a.value?.focus(), F();
      }
    }
    function k() {
      D();
    }
    function x(T) {
      if (!T) return;
      const Y = J.value;
      Y.includes(T) ? i("update:values", Y.filter((re) => re !== T)) : (!n.max || Y.length < n.max) && i("update:values", [...Y, T]), m.value = "";
    }
    function H() {
      if (n.multiple) {
        i("update:values", []);
        return;
      }
      de("");
    }
    function de(T) {
      if (n.multiple) {
        x(T);
        return;
      }
      T !== n.modelValue && (i("update:modelValue", T), i("change", T)), D(), a.value?.blur();
    }
    function X() {
      const T = K.value[r.value];
      if (!T || !c.value) return;
      c.value.querySelector(`#${CSS.escape(oe(T))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function L(T) {
      if (n.multiple && T.key === "Backspace" && !m.value && J.value.length) {
        x(J.value[J.value.length - 1]);
        return;
      }
      if (!o.value && (T.key === "ArrowDown" || T.key === "Enter")) {
        T.preventDefault(), F();
        return;
      }
      if (!o.value) return;
      const Y = K.value.length;
      if (T.key === "ArrowDown")
        T.preventDefault(), Y && (r.value = (r.value + 1) % Y), e.nextTick(X);
      else if (T.key === "ArrowUp")
        T.preventDefault(), Y && (r.value = (r.value - 1 + Y) % Y), e.nextTick(X);
      else if (T.key === "Enter") {
        T.preventDefault();
        const re = K.value[r.value];
        re && de(re.value);
      } else T.key === "Escape" ? (T.preventDefault(), T.stopPropagation(), D()) : T.key === "Tab" && D();
    }
    return e.watch(() => K.value.length, (T) => {
      r.value >= T && (r.value = Math.max(0, T - 1));
    }), e.watch(() => n.disabled, (T) => {
      T && D();
    }), e.onMounted(() => {
      !n.people && J.value.length && (f.value = !0, Qe().then((T) => {
        N.value = T;
      }).catch(() => {
      }).finally(() => {
        f.value = !1;
      }));
    }), e.onBeforeUnmount(D), (T, Y) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: d,
        class: e.normalizeClass(["mm-pss", { open: o.value, disabled: l.disabled, multi: l.multiple }]),
        onMousedown: ae
      },
      [
        Y[7] || (Y[7] = e.createElementVNode(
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
          e.renderList(_.value, (re) => (e.openBlock(), e.createElementBlock("span", {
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
              onMousedown: Y[0] || (Y[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (me) => x(re.value)
            }, [...Y[5] || (Y[5] = [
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
          "onUpdate:modelValue": Y[1] || (Y[1] = (re) => m.value = re),
          class: e.normalizeClass(["mm-pss__input", { ghost: !l.multiple && !o.value && !!I.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": l.ariaLabel || u.value,
          "aria-expanded": o.value,
          "aria-autocomplete": "list",
          "aria-controls": B,
          "aria-activedescendant": o.value && K.value[r.value] ? oe(K.value[r.value]) : void 0,
          placeholder: l.multiple ? J.value.length ? "" : u.value : !o.value && I.value ? "" : u.value,
          disabled: l.disabled,
          "data-test": l.dataTest,
          onFocus: F,
          onInput: Y[2] || (Y[2] = (re) => r.value = 0),
          onKeydown: L,
          onBlur: k
        }, null, 42, us), [
          [e.vModelText, m.value]
        ]),
        l.clearable && J.value.length && !l.disabled ? (e.openBlock(), e.createElementBlock("button", {
          key: 2,
          type: "button",
          class: "mm-pss__clear",
          "aria-label": T.$t("清除"),
          "data-test": l.dataTest ? `${l.dataTest}-clear` : void 0,
          onMousedown: Y[3] || (Y[3] = e.withModifiers(() => {
          }, ["prevent", "stop"])),
          onClick: H
        }, [...Y[6] || (Y[6] = [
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
            ref: c,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": l.multiple || void 0,
            style: e.normalizeStyle(y.value),
            "data-test": l.dataTest ? `${l.dataTest}-list` : void 0,
            onMousedown: Y[4] || (Y[4] = e.withModifiers(() => {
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
                      onClick: (ye) => de(me.value)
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
                      W(me.value) ? (e.openBlock(), e.createElementBlock("i", Es)) : e.createCommentVNode("v-if", !0)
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
              e.toDisplayString(f.value ? T.$t("正在加载人员…") : m.value.trim() ? T.$t("没有找到「{q}」", { q: m.value.trim() }) : T.$t("没有可选的人员")),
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
}), vt = /* @__PURE__ */ pe(bs, [["__scopeId", "data-v-93b193b5"]]), hs = { class: "mm-sa__head" }, _s = { key: 0 }, Bs = { class: "ss-muted" }, Ss = ["aria-expanded"], ws = {
  key: 0,
  class: "ss-note"
}, Ds = ["data-test"], Cs = { class: "mm-sa__who" }, Ts = { class: "mm-sa__label" }, Is = ["data-test"], Ms = { class: "mm-sa__sample" }, As = ["data-test"], zs = ["src"], js = { class: "mm-sa__ops" }, Ls = ["disabled", "data-test", "onClick"], Fs = ["disabled", "title", "data-test", "onClick"], Os = ["data-test"], Ps = ["data-test"], Us = {
  key: 2,
  class: "ss-chip ok"
}, Rs = {
  key: 3,
  class: "ss-chip warn"
}, qs = ["data-test", "onClick"], Hs = ["aria-label"], Ks = ["aria-checked", "data-test", "onClick"], Ws = ["disabled", "data-test", "onClick"], Gs = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], Ys = ["disabled", "data-test", "onClick"], Js = { class: "ss-muted mm-sa__hint" }, Qs = ["disabled", "data-test", "onClick"], Xs = {
  key: 3,
  class: "ss-chip warn"
}, Zs = {
  key: 0,
  class: "ss-note ok",
  "data-test": "mm-speaker-export-result"
}, xs = {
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
    ], c = e.reactive({}), o = e.reactive({}), m = e.reactive({}), r = e.reactive({}), N = e.reactive({}), f = e.reactive({}), y = e.ref(""), b = e.ref(""), B = e.ref(null), u = $e.useNotificationStore(), p = e.ref(""), g = e.ref("");
    let j = !1;
    const z = e.computed(() => n.detail.meeting), S = e.computed(() => z.value.status !== "pending_assign"), C = e.ref(!S.value || !!n.inDialog), M = e.computed(() => n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(z.value.status)), R = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        R.value = await Qe();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      j = !0, Q();
    }), e.watch(() => z.value.id, () => {
      Q();
      for (const D of [c, o, m, f, r, N]) Object.keys(D).forEach((ae) => {
        delete D[ae];
      });
      p.value = "", g.value = "";
    });
    function h(D) {
      return z.value.segments.filter((ae) => ae.speakerLabel === D).map((ae) => ae.id).join(",");
    }
    e.watch(() => z.value.speakers.map((D) => `${D.label}:${h(D.label)}`).join("|"), () => {
      for (const D of Object.keys(c)) o[D] !== h(D) && (delete c[D], delete o[D]);
    });
    const $ = e.computed(() => z.value.files.some((D) => (D.kind === "audio" || D.kind === "video") && !!D.path)), E = e.computed(() => n.detail.names[z.value.hostId]?.name || ""), V = (D) => n.detail.names[D]?.name || D;
    function A(D) {
      return !!D.personId || D.kind === "external" || D.kind === "ignored";
    }
    function K(D) {
      return r[D] || "person";
    }
    const J = e.computed(() => {
      const D = z.value.speakers.map((ae) => {
        const k = z.value.segments.filter((de) => de.speakerLabel === ae.label).sort((de, X) => de.start - X.start), x = k.filter((de) => de.text.trim()).slice(0, 2).map((de) => de.text.length > 60 ? `${de.text.slice(0, 60)}…` : de.text), H = k.reduce((de, X) => de + Math.max(0, X.end - X.start), 0);
        return { ...ae, count: k.length, seconds: H, samples: x };
      });
      return [...D.filter((ae) => !A(ae)), ...D.filter((ae) => A(ae))];
    }), W = e.computed(() => J.value.filter((D) => !A(D)));
    function I(D, ae) {
      return z.value.speakers.find((k) => k.personId === D && k.label !== ae)?.label || "";
    }
    function _(D) {
      p.value = D.label, m[D.label] = D.personId || "", r[D.label] = D.kind === "external" ? "external" : D.kind === "ignored" ? "ignored" : "person", N[D.label] = D.externalName || "";
    }
    e.watch(() => z.value.speakers.map((D) => D.label).join("|"), () => {
      for (const D of z.value.speakers) N[D.label] === void 0 && !/^S\d+$/.test(D.label) && (N[D.label] = D.externalName || D.label);
    }, { immediate: !0 });
    function Q(D) {
      d.value?.querySelectorAll("audio").forEach((ae) => {
        ae !== D && ae.pause();
      });
    }
    async function oe(D) {
      if (f[D]) return;
      Q();
      const ae = z.value.id;
      if (c[D] && o[D] !== h(D) && (delete c[D], delete o[D]), c[D]) {
        const k = c[D];
        c[D] = "", setTimeout(() => {
          !j && z.value.id === ae && (c[D] = k);
        }, 0);
        return;
      }
      f[D] = !0, g.value = "";
      try {
        const k = await ne("meeting.speaker.clip", { id: ae, label: D });
        if (j || z.value.id !== ae) return;
        if (!k?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        Q(), c[D] = k.dataUrl, o[D] = h(D);
      } catch (k) {
        !j && z.value.id === ae && (g.value = se.errorMessage(k));
      } finally {
        delete f[D];
      }
    }
    async function ce(D) {
      if (!$.value || b.value) return;
      const ae = z.value.segments.filter((k) => k.speakerLabel === D).sort((k, x) => k.start - x.start).map((k) => k.id);
      if (ae.length) {
        b.value = D, g.value = "";
        try {
          const k = await ne("meeting.exportClips", { id: z.value.id, segmentIds: ae, withText: !1 });
          if (!k) return;
          B.value = k, u.success(t.t("已导出：{name}", { name: k.name }));
        } catch (k) {
          g.value = se.errorMessage(k);
        } finally {
          b.value = "";
        }
      }
    }
    async function U(D, ae) {
      const k = (N[D] || "").trim();
      if (!(ae === "external" && !k)) {
        y.value = D, g.value = "";
        try {
          await ne("meeting.speaker.mark", { id: z.value.id, label: D, kind: ae, ...ae === "external" ? { name: k } : {} }), p.value = "", i("changed");
        } catch (x) {
          g.value = se.errorMessage(x);
        } finally {
          y.value = "";
        }
      }
    }
    async function F(D) {
      const ae = m[D];
      if (!ae) return;
      let k;
      const x = Ht(z.value, ae, ke.value?.me?.person?.id);
      if (x) {
        const H = n.detail.names[ae]?.name || R.value.people.find((X) => X.id === ae)?.name || ae, de = await Kt(H, x, "speaker", z.value.status === "pending_review");
        if (de === null) return;
        k = de;
      }
      y.value = D, g.value = "";
      try {
        await ne("meeting.speaker.assign", { id: z.value.id, label: D, personId: ae, ...k === void 0 ? {} : { reconfirm: k } }), p.value = "", i("changed");
      } catch (H) {
        g.value = se.errorMessage(H);
      } finally {
        y.value = "";
      }
    }
    return (D, ae) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: d,
        class: e.normalizeClass(["mm-sa", { quiet: S.value, flat: l.inDialog }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", hs, [
          l.inDialog ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "h4",
            _s,
            e.toDisplayString(S.value ? D.$t("更正发言人") : D.$t("指认发言人")),
            1
            /* TEXT */
          )),
          e.createElementVNode(
            "span",
            Bs,
            e.toDisplayString(S.value ? D.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : W.value.length ? D.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: W.value.length }) : D.$t("发言人都已认出")),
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
          S.value && !l.inDialog ? (e.openBlock(), e.createElementBlock("button", {
            key: 1,
            type: "button",
            class: "ss-link",
            "aria-expanded": C.value,
            "data-test": "mm-speaker-toggle",
            onClick: ae[0] || (ae[0] = (k) => C.value = !C.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(C.value ? D.$t("收起") : D.$t("展开")),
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
          ], 8, Ss)) : e.createCommentVNode("v-if", !0)
        ]),
        !l.detail.my.isHost && !S.value ? (e.openBlock(), e.createElementBlock("p", ws, [
          ae[4] || (ae[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(D.$t("等待主持人 {name} 指认发言人", { name: E.value })),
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
              e.renderList(J.value, (k) => (e.openBlock(), e.createElementBlock("article", {
                key: k.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !A(k), ignored: k.kind === "ignored" }]),
                "data-test": `mm-speaker-${k.label}`
              }, [
                e.createElementVNode("div", Cs, [
                  e.createElementVNode(
                    "span",
                    Ts,
                    e.toDisplayString(k.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(D.$t("{n} 段 · 约 {t}", { n: k.count, t: e.unref(je)(k.seconds) })),
                    1
                    /* TEXT */
                  ),
                  k.uncertain ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sa__unsure-chip",
                    "data-test": `mm-speaker-uncertain-${k.label}`
                  }, e.toDisplayString(D.$t("零散短句")), 9, Is)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", Ms, [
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
                      e.toDisplayString(D.$t("这些是声音太短、和本场谁都不像的零散短句，系统分不清是谁，可能来自不同的人。请逐段试听，在下面的纪要里逐段改发言人；都是杂音就整组标「无效」。")),
                      1
                      /* TEXT */
                    )
                  ], 8, As)) : e.createCommentVNode("v-if", !0),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(k.samples, (x, H) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: H },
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
                    onPlay: ae[1] || (ae[1] = (x) => Q(x.target))
                  }, null, 40, zs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", js, [
                  e.createCommentVNode(" 文字记录导入的会议没有录音，不给「试听」（B-105） "),
                  $.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!f[k.label],
                    "data-test": `mm-speaker-clip-${k.label}`,
                    onClick: (x) => oe(k.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(f[k.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(D.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ls)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !$.value || !!b.value || !k.count,
                    title: $.value ? D.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: k.count }) : D.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${k.label}`,
                    onClick: (x) => ce(k.label)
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
                      e.toDisplayString(D.$t("导出")),
                      1
                      /* TEXT */
                    )
                  ], 8, Fs),
                  A(k) && p.value !== k.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      k.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${k.label}`
                      }, e.toDisplayString(D.$t("外部人员 · {name}", { name: k.externalName || k.label })), 9, Os)) : k.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${k.label}`
                      }, e.toDisplayString(D.$t("无效 / 杂音")), 9, Ps)) : (e.openBlock(), e.createElementBlock("span", Us, [
                        e.createTextVNode(
                          e.toDisplayString(V(k.personId)),
                          1
                          /* TEXT */
                        ),
                        k.matchedBy === "voiceprint" && k.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(D.$t("声纹 {p}", { p: k.score.toFixed(2) })),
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
                              " · " + e.toDisplayString(D.$t("昵称匹配")),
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
                        Rs,
                        e.toDisplayString(D.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      l.detail.my.isHost && M.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${k.label}`,
                        onClick: (x) => _(k)
                      }, e.toDisplayString(D.$t("更正")), 9, qs)) : e.createCommentVNode("v-if", !0)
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
                        "aria-label": D.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(a, (x) => e.createElementVNode("button", {
                            key: x.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": K(k.label) === x.key,
                            class: e.normalizeClass({ on: K(k.label) === x.key }),
                            "data-test": `mm-speaker-mode-${x.key}-${k.label}`,
                            onClick: (H) => r[k.label] = x.key
                          }, e.toDisplayString(x.title), 11, Ks)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, Hs),
                      K(k.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(vt, {
                            "model-value": m[k.label] || "",
                            "onUpdate:modelValue": (x) => m[k.label] = x,
                            class: "mm-sa__select",
                            people: R.value,
                            pinned: z.value.attendeeIds,
                            "pinned-label": D.$t("本场参会人"),
                            names: l.detail.names,
                            hint: (x) => I(x, k.label) ? D.$t("（已指认给 {l}）", { l: I(x, k.label) }) : "",
                            "aria-label": D.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${k.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !m[k.label] || y.value === k.label,
                            "data-test": `mm-speaker-save-${k.label}`,
                            onClick: (x) => F(k.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y.value === k.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(D.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, Ws)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : K(k.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (x) => N[k.label] = x,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: D.$t("称呼，例如「客户 王总」"),
                            "aria-label": D.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${k.label}`,
                            onKeydown: e.withKeys((x) => U(k.label, "external"), ["enter"])
                          }, null, 40, Gs), [
                            [e.vModelText, N[k.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(N[k.label] || "").trim() || y.value === k.label,
                            "data-test": `mm-speaker-ext-save-${k.label}`,
                            onClick: (x) => U(k.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y.value === k.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(D.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, Ys)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode(
                            "span",
                            Js,
                            e.toDisplayString(D.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: y.value === k.label,
                            "data-test": `mm-speaker-ign-save-${k.label}`,
                            onClick: (x) => U(k.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(y.value === k.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(D.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, Qs)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      p.value === k.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: ae[2] || (ae[2] = (x) => p.value = "")
                        },
                        e.toDisplayString(D.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    Xs,
                    e.toDisplayString(D.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Ds))),
              128
              /* KEYED_FRAGMENT */
            )),
            B.value ? (e.openBlock(), e.createElementBlock("p", Zs, [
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
                e.toDisplayString(D.$t("已导出 {name}（{n} 段，时长 {t}）", { name: B.value.name, n: B.value.segments, t: e.unref(je)(B.value.durationSec) })),
                1
                /* TEXT */
              ),
              B.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                xs,
                e.toDisplayString(B.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            g.value ? (e.openBlock(), e.createElementBlock("p", er, [
              ae[7] || (ae[7] = e.createElementVNode(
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
              e.toDisplayString(S.value ? D.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : D.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
}, gr = ["disabled"], yr = { class: "mm-side__cols" }, fr = { class: "mm-side__col" }, $r = {
  key: 0,
  class: "ss-muted"
}, Nr = {
  key: 1,
  class: "mm-decisions"
}, Er = {
  key: 0,
  class: "mm-side__col",
  "data-test": "mm-summary"
}, Vr = { class: "mm-summary" }, br = {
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
}, Sr = { class: "mm-mde__no" }, wr = ["onUpdate:modelValue", "aria-label", "data-test"], Dr = ["aria-label", "onClick"], Cr = ["onUpdate:modelValue", "aria-label", "data-test"], Tr = { class: "ss-actions" }, Ir = ["disabled"], Mr = ["disabled"], Ar = {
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
    const n = l, i = s, d = e.computed(() => n.detail.meeting), a = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(d.value.status)), c = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(d.value.status)), o = e.computed(() => n.detail.my.isHost && !a.value && n.detail.projectStatus === "active"), m = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref("");
    let y = 0;
    const b = e.reactive({ decisions: [], summary: ["", "", ""] });
    function B() {
      b.decisions = d.value.decisions.map((j) => ({ key: ++y, id: j.id, text: j.text })), b.summary = [0, 1, 2].map((j) => d.value.summaryLines[j] || ""), N.value = "", f.value = "", m.value = !0;
    }
    function u() {
      b.decisions.push({ key: ++y, text: "" });
    }
    async function p() {
      r.value = "save", N.value = "";
      try {
        await ne("meeting.minutes.save", {
          id: d.value.id,
          decisions: b.decisions.map((j) => ({ ...j.id ? { id: j.id } : {}, text: j.text })),
          summaryLines: b.summary.map((j) => j.trim()).filter(Boolean)
        }), m.value = !1, i("changed");
      } catch (j) {
        N.value = se.errorMessage(j);
      } finally {
        r.value = "";
      }
    }
    async function g() {
      r.value = "ai", N.value = "", f.value = "";
      try {
        const j = await ne("meeting.minutes.reorganize", { id: d.value.id });
        f.value = j?.note || t.t("已重新整理"), i("changed");
      } catch (j) {
        N.value = se.errorMessage(j);
      } finally {
        r.value = "";
      }
    }
    return (j, z) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        class: e.normalizeClass(["mm-side", { wide: l.wide }]),
        "data-test": "mm-decisions"
      },
      [
        e.createElementVNode("h5", null, [
          e.createTextVNode(
            e.toDisplayString(j.$t("AI 识别的决议事项")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(d.value.decisions.length),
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
          (c.value || o.value) && !m.value ? (e.openBlock(), e.createElementBlock(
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
                  e.toDisplayString(j.$t("编辑")),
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
                  e.toDisplayString(j.$t("AI 重新整理")),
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
            e.toDisplayString(j.$t("发言人改过了，议题、决议和摘要里可能还写着原来的人，定稿前请 AI 重新整理或手动核对")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn sm primary",
            disabled: !!r.value || !d.value.segments.length,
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
              e.toDisplayString(j.$t("AI 重新整理")),
              1
              /* TEXT */
            )
          ], 8, gr)
        ])) : e.createCommentVNode("v-if", !0),
        m.value ? (e.openBlock(), e.createElementBlock("div", Br, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.decisions, (S, C) => (e.openBlock(), e.createElementBlock("div", {
              key: S.key,
              class: "mm-mde__row"
            }, [
              e.createElementVNode(
                "span",
                Sr,
                e.toDisplayString(C + 1),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": (M) => S.text = M,
                rows: "2",
                "aria-label": j.$t("决议 {n}", { n: C + 1 }),
                "data-test": `mm-decision-input-${C}`
              }, null, 8, wr), [
                [e.vModelText, S.text]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-mde__del",
                "aria-label": j.$t("删除这条决议"),
                onClick: (M) => b.decisions.splice(C, 1)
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
            onClick: u
          }, [
            z[5] || (z[5] = e.createElementVNode(
              "i",
              { class: "ri-add-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(j.$t("加一条决议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode(
            "h6",
            null,
            e.toDisplayString(j.$t("纪要摘要（最多 3 行）")),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.summary, (S, C) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
              key: C,
              "onUpdate:modelValue": (M) => b.summary[C] = M,
              type: "text",
              maxlength: "200",
              "aria-label": j.$t("摘要第 {n} 行", { n: C + 1 }),
              "data-test": `mm-summary-input-${C}`
            }, null, 8, Cr)), [
              [e.vModelText, b.summary[C]]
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
              onClick: p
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
                e.toDisplayString(j.$t("保存")),
                1
                /* TEXT */
              )
            ], 8, Ir),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!r.value,
              onClick: z[0] || (z[0] = (S) => m.value = !1)
            }, e.toDisplayString(j.$t("取消")), 9, Mr)
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" 纪要内容页签里铺满宽度：决议在左、摘要在右（窄了上下排） "),
            e.createElementVNode("div", yr, [
              e.createElementVNode("div", fr, [
                d.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", Nr, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(d.value.decisions, (S, C) => (e.openBlock(), e.createElementBlock("li", {
                      key: S.id
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(C + 1),
                        1
                        /* TEXT */
                      ),
                      e.createTextVNode(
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
                  $r,
                  e.toDisplayString(a.value ? j.$t("处理完成后在这里列出会上形成的决议") : j.$t("没有识别到决议事项")),
                  1
                  /* TEXT */
                ))
              ]),
              d.value.summaryLines.length && (!a.value || c.value) ? (e.openBlock(), e.createElementBlock("div", Er, [
                e.createElementVNode(
                  "h6",
                  null,
                  e.toDisplayString(a.value ? j.$t("纪要摘要（草稿）") : j.$t("纪要摘要")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", Vr, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(d.value.summaryLines, (S, C) => (e.openBlock(), e.createElementBlock(
                      "li",
                      { key: C },
                      e.toDisplayString(S),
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
              br,
              e.toDisplayString(j.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
              1
              /* TEXT */
            )) : a.value ? (e.openBlock(), e.createElementBlock(
              "small",
              hr,
              e.toDisplayString(j.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
              1
              /* TEXT */
            )) : o.value ? (e.openBlock(), e.createElementBlock(
              "small",
              _r,
              e.toDisplayString(j.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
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
}), Lr = /* @__PURE__ */ pe(jr, [["__scopeId", "data-v-40fe5195"]]), Fr = ["data-test"], Or = ["placeholder", "aria-label", "data-test"], Pr = ["disabled", "data-test"], Ur = {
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
    const n = l, i = s, d = e.computed(() => n.detail.meeting), a = e.computed(() => d.value.segments.find((p) => p.id === n.segmentId)?.speakerLabel || ""), c = e.ref(`label:${a.value}`), o = e.ref(""), m = e.ref(!1), r = e.ref(""), N = e.ref({ depts: [], people: [] }), f = e.computed(() => {
      const p = d.value.speakers.map((g) => ({
        value: `label:${g.label}`,
        label: g.kind === "external" ? t.t("{name}（外部人员）", { name: g.externalName || g.label }) : g.kind === "ignored" ? t.t("无效 / 杂音") : g.personId ? t.t("{p0}（{p1}）", { p0: ut(n.detail, g.label), p1: g.label }) : g.label,
        sub: g.personId && n.detail.names[g.personId]?.deptName || ""
      }));
      return p.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), d.value.speakers.some((g) => g.kind === "ignored") || p.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), p;
    }), y = e.computed(() => d.value.speakers.filter((p) => !p.kind).map((p) => p.personId).filter(Boolean)), b = e.computed({
      get: () => c.value.startsWith("person:") ? c.value.slice(7) : c.value,
      set: (p) => {
        c.value = p ? /^(label|external|ignored):/.test(p) ? p : `person:${p}` : "";
      }
    }), B = e.computed(() => !c.value || c.value === `label:${a.value}` ? !1 : c.value === "external:" ? !!o.value.trim() : !0);
    async function u() {
      if (!B.value || m.value) return;
      const p = c.value.indexOf(":"), [g, j] = [c.value.slice(0, p), c.value.slice(p + 1)], z = g === "label" ? { label: j } : g === "external" ? { external: o.value.trim() } : g === "ignored" ? { ignored: !0 } : { personId: j }, S = g === "person" ? j : g === "label" ? d.value.speakers.find((R) => R.label === j && !R.kind)?.personId : void 0;
      let C;
      const M = Ht(d.value, S, ke.value?.me?.person?.id);
      if (M && S) {
        const R = n.detail.names[S]?.name || N.value.people.find(($) => $.id === S)?.name || S, h = await Kt(R, M, "speaker", d.value.status === "pending_review");
        if (h === null) return;
        C = h;
      }
      m.value = !0, r.value = "";
      try {
        await ne("meeting.segment.speaker", { id: d.value.id, segmentId: n.segmentId, ...z, ...C === void 0 ? {} : { reconfirm: C } }), i("done", !0);
      } catch (R) {
        r.value = se.errorMessage(R);
      } finally {
        m.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        N.value = await Qe();
      } catch (p) {
        r.value = se.errorMessage(p);
      }
    }), (p, g) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${l.segmentId}`
    }, [
      e.createVNode(vt, {
        modelValue: b.value,
        "onUpdate:modelValue": g[0] || (g[0] = (j) => b.value = j),
        class: "mm-ssp__select",
        people: N.value,
        extras: f.value,
        "extras-label": p.$t("本场发言人 / 非员工"),
        exclude: y.value,
        "aria-label": p.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${l.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      c.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": g[1] || (g[1] = (j) => o.value = j),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: p.$t("称呼，例如「客户 王总」"),
        "aria-label": p.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${l.segmentId}`,
        onKeydown: e.withKeys(u, ["enter"])
      }, null, 40, Or)), [
        [e.vModelText, o.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: m.value || !B.value,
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
      ], 8, Pr),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: g[2] || (g[2] = (j) => i("done", !1))
        },
        e.toDisplayString(p.$t("取消")),
        1
        /* TEXT */
      ),
      r.value ? (e.openBlock(), e.createElementBlock("p", Ur, [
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
}), ol = /* @__PURE__ */ pe(Rr, [["__scopeId", "data-v-5d7b2c4b"]]);
function Ze(l) {
  return !!l.objection && l.objection.stage !== "resolved";
}
function St(l) {
  if (Ze(l)) {
    const s = l.objection.stage;
    if (s === "review") return t.t("待复核");
    if (s === "dept_reply") return t.t("待部门回应");
    if (s === "arbitration") return t.t("待裁决");
  }
  return st[l.status] ?? l.status;
}
function qr(l) {
  return Ze(l) ? gl(l.objection) : st[l.status] ?? l.status;
}
function El(l) {
  if (Ze(l)) return "bad";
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
    const d = s(n), a = s(i);
    return !d || !a ? +!d - +!a || (i.createdAt || 0) - (n.createdAt || 0) : a.localeCompare(d) || (i.createdAt || 0) - (n.createdAt || 0) || String(n.title).localeCompare(String(i.title));
  });
}
const sl = (l) => String(l || "").toLowerCase().replace(/\s+/g, "");
function Vl(l, s) {
  const n = sl(l), i = sl(s);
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
function Kr(l, s = Date.now()) {
  const n = new Date(s), i = (d) => Bl(new Date(n.getFullYear(), n.getMonth(), n.getDate() + d).getTime());
  return l >= 0 ? { dueFrom: i(-(l - 1)), dueTo: i(0) } : { dueFrom: i(0), dueTo: i(-l - 1) };
}
function hl(l) {
  return Ze(l) ? `objection_${l.objection.stage}` : l.status;
}
const rl = ["to_accept", "objection_review", "objection_dept_reply", "objection_arbitration", "not_started", "in_progress", "done", "cancelled"];
function wt(l, s, n = []) {
  const i = (d) => !n.includes(d);
  return l.filter((d) => {
    if (i("project") && s.projectId && d.projectId !== s.projectId || i("meeting") && s.meetingId && d.meetingId !== s.meetingId || i("name") && s.name.trim() && !Vl(d.title, s.name) || i("assignee") && s.assigneeId && d.assigneeId !== s.assigneeId || i("owner") && s.ownerId && !bl(d).includes(s.ownerId) || i("status") && s.status && hl(d) !== s.status) return !1;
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
function Wr(l, s) {
  const n = wt(l, { ...s, meetingId: "" }, ["name", "assignee", "owner", "due", "status"]), i = wt(l, s, ["name", "assignee", "owner", "due", "status"]), d = (a) => {
    const c = rl.indexOf(a);
    return c < 0 ? rl.length : c;
  };
  return {
    statuses: gt(i, (a) => [{ id: hl(a), label: St(a) }]).sort((a, c) => d(a.id) - d(c.id)),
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
function _l(l, s) {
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
function Ye(l) {
  if (!l) return "";
  const s = new Date(l);
  return `${ze(s.getMonth() + 1)}-${ze(s.getDate())}`;
}
function Bl(l = Date.now()) {
  const s = new Date(l);
  return `${s.getFullYear()}-${ze(s.getMonth() + 1)}-${ze(s.getDate())}`;
}
function Pt(l, s, n = "") {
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
function Yr(l) {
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
function Jr(l) {
  return (l ?? []).filter((s) => Gr.has(s.action)).sort((s, n) => n.at - s.at);
}
function Qr(l) {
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
function Xr(l, s) {
  const n = {}, i = l.title.trim(), d = l.standard.trim(), a = l.due.trim();
  return i && i !== s.title && (n.title = i), d && d !== s.standard && (n.standard = d), a && a !== s.due && (n.due = a), Object.keys(n).length ? n : void 0;
}
function Zr(l) {
  return { title: l.title, standard: l.standard, due: l.objection?.suggestedDue || l.due };
}
function xr(l, s) {
  return s?.review || s?.reply || s?.escalate || s?.arbitrate || Ze(l) ? "objection" : "detail";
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
    const a = s.find((c) => c.id === l.id)?.objection?.stage === "arbitration" && n.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: a, link: { kind: "task", id: l.id } };
  }
  if (l.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: l.id } };
  const i = s.find((d) => d.id === l.id)?.overdue;
  return { chip: i ? t.t("逾期") : t.t("未完成"), tone: i ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: l.id } };
}
function ai(l) {
  const s = l ?? [], n = new Set(s.filter((i) => i.kind === "objection").map((i) => i.id));
  return s.filter((i) => !(i.kind === "task" && n.has(i.id)));
}
function oi(l) {
  return l ? l.kind === "project" ? { projectId: l.id, tab: "gantt" } : l.kind === "project_summary" ? { projectId: l.id, tab: "summary" } : l.kind === "report" ? l.anchor ? { projectId: l.id, reportId: l.anchor, tab: "reports" } : { projectId: l.id, reportId: l.id, tab: "reports" } : null : null;
}
function wl(l, s, n) {
  const i = Math.max(1, Math.ceil(l.length / n)), d = Math.min(Math.max(1, s), i);
  return { rows: l.slice((d - 1) * n, d * n), page: d, pages: i };
}
function Dt(l) {
  if (typeof l == "string") return l;
  if (l && typeof l == "object") {
    const s = l;
    for (const n of ["url", "link", "href"]) if (typeof s[n] == "string") return s[n];
  }
  return "";
}
function Wt(l, s, n) {
  const i = n.trim().toLowerCase();
  return i ? [l.name, l.title, s].some((d) => String(d || "").toLowerCase().includes(i)) : !0;
}
function Dl(l, s) {
  if (!s.length) return "none";
  const n = s.filter((i) => l.has(i)).length;
  return n === 0 ? "none" : n === s.length ? "all" : "some";
}
function si(l, s) {
  const n = new Set(l);
  if (Dl(l, s) === "all") for (const i of s) n.delete(i);
  else for (const i of s) n.add(i);
  return n;
}
function il(l, s, n = {}) {
  const i = l.filter((a) => !a.left);
  if (s.size) {
    const a = i.filter((c) => s.has(c.person.id));
    return { mode: "picked", rows: a, collected: a.filter((c) => c.status === "collected").length };
  }
  const d = i.filter((a) => a.status === "missing");
  return !d.length && n.fallbackAll ? { mode: "all", rows: i, collected: i.length } : { mode: "missing", rows: d, collected: 0 };
}
function ri(l, s) {
  const n = [];
  for (const i of l) {
    const d = s(i.speakerLabel), a = n.find((c) => c.name === d);
    a ? a.count += 1 : n.push({ name: d, count: 1 });
  }
  return n;
}
function ii(l, s, n) {
  return n ? l.filter((i) => s(i.speakerLabel) === n) : l;
}
function ci(l) {
  return l.reduce((s, n) => s + Math.max(0, n.end - n.start), 0);
}
async function Ct(l) {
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
  const n = $e.useNotificationStore(), i = t.t("这场会议是文字记录导入的，没有录音可以导出"), d = e.ref(!1), a = e.ref(/* @__PURE__ */ new Set()), c = e.ref(""), o = e.ref(!1), m = e.ref(""), r = e.ref(""), N = e.ref(null), f = e.computed(() => [...l().meeting.segments].sort((R, h) => R.start - h.start)), y = (R) => ut(l(), R), b = e.computed(() => ri(f.value, y)), B = e.computed(() => f.value.filter((R) => a.value.has(R.id))), u = e.computed(() => ci(B.value));
  e.watch(() => l().meeting.segments.map((R) => R.id).join(","), () => {
    const R = new Set(l().meeting.segments.map(($) => $.id)), h = new Set([...a.value].filter(($) => R.has($)));
    h.size !== a.value.size && (a.value = h);
  }), e.watch(() => l().meeting.id, () => {
    a.value = /* @__PURE__ */ new Set(), c.value = "", d.value = !1, N.value = null, r.value = "";
  });
  function p() {
    d.value = !d.value, d.value || (c.value = "");
  }
  function g(R) {
    const h = new Set(a.value);
    h.has(R) ? h.delete(R) : h.add(R), a.value = h;
  }
  function j(R) {
    const h = new Set(a.value);
    for (const $ of R) h.add($);
    a.value = h;
  }
  function z() {
    a.value = /* @__PURE__ */ new Set();
  }
  async function S(R, h) {
    if (!(!s() || m.value || !R.length)) {
      m.value = h, r.value = "";
      try {
        const $ = await ne("meeting.exportClips", { id: l().meeting.id, segmentIds: R, withText: o.value });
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
    picking: d,
    picked: a,
    speakerFilter: c,
    withText: o,
    busy: m,
    error: r,
    result: N,
    transcript: f,
    nameOf: y,
    speakers: b,
    selectedList: B,
    selectedSec: u,
    togglePicking: p,
    togglePick: g,
    selectAll: j,
    clearSelection: z,
    exportOne: (R) => S([R], R),
    exportSelected: () => S(B.value.map((R) => R.id), "many")
  };
}
const ui = ["data-view"], pi = { class: "mm-min__bar" }, vi = {
  key: 0,
  class: "mm-seg-switch",
  role: "tablist"
}, ki = ["aria-selected"], gi = ["aria-selected"], yi = { class: "ss-muted" }, fi = ["title"], $i = ["disabled"], Ni = ["disabled", "title"], Ei = ["disabled"], Vi = {
  key: 0,
  class: "mm-min__note",
  "data-test": "mm-clip-no-audio"
}, bi = {
  key: 1,
  class: "mm-min__clipbar",
  "data-test": "mm-clip-bar"
}, hi = ["aria-label"], _i = { value: "" }, Bi = ["value"], Si = ["disabled"], wi = {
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
}, ji = { class: "mm-seg__body" }, Li = { class: "mm-seg__who" }, Fi = { class: "mm-seg__name" }, Oi = {
  key: 0,
  class: "mm-mini"
}, Pi = ["title", "data-test", "onClick"], Ui = { key: 2 }, Ri = {
  key: 3,
  class: "mm-mini brand"
}, qi = ["title"], Hi = ["title"], Ki = ["title", "data-test"], Wi = ["data-test"], Gi = { class: "ss-actions" }, Yi = ["disabled", "data-test", "onClick"], Ji = {
  key: 2,
  class: "mm-seg__text"
}, Qi = {
  key: 3,
  class: "mm-seg__return"
}, Xi = ["placeholder", "data-test"], Zi = ["disabled", "data-test", "onClick"], xi = {
  key: 0,
  class: "mm-seg__ops"
}, ec = ["data-test", "onClick"], tc = ["data-test", "onClick"], lc = ["data-test", "onClick"], nc = ["data-test", "onClick"], ac = ["data-test", "onClick"], oc = {
  class: "mm-min__empty",
  "data-test": "mm-speeches-empty"
}, sc = {
  key: 4,
  class: "mm-timeline"
}, rc = ["data-test"], ic = ["aria-expanded", "data-test", "onClick"], cc = ["data-test"], dc = ["data-test"], mc = { class: "mm-ctx__body" }, uc = { class: "mm-seg__who" }, pc = { class: "mm-seg__name" }, vc = ["title", "data-test", "onClick"], kc = { key: 1 }, gc = { class: "mm-ctx__text" }, yc = ["checked", "aria-label", "data-test", "onChange"], fc = { class: "mm-seg__body" }, $c = { class: "mm-seg__who" }, Nc = { class: "mm-seg__name" }, Ec = {
  key: 0,
  class: "mm-mini"
}, Vc = ["title", "data-test", "onClick"], bc = { key: 2 }, hc = {
  key: 3,
  class: "mm-mini brand"
}, _c = ["title"], Bc = ["title"], Sc = ["title", "data-test"], wc = ["disabled", "title", "data-test", "onClick"], Dc = ["data-test"], Cc = { class: "ss-actions" }, Tc = ["disabled", "data-test", "onClick"], Ic = {
  key: 2,
  class: "mm-seg__text"
}, Mc = ["data-test"], Ac = {
  key: 4,
  class: "mm-seg__return"
}, zc = ["placeholder", "data-test"], jc = ["disabled", "data-test", "onClick"], Lc = {
  key: 1,
  class: "mm-seg__ops"
}, Fc = ["data-test", "onClick"], Oc = ["data-test", "onClick"], Pc = ["data-test", "onClick"], Uc = ["data-test", "onClick"], Rc = ["data-test", "onClick"], qc = {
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
    const n = l, i = s, d = $e.useNotificationStore(), a = Me.useDialog(), c = e.ref("all"), o = e.ref(/* @__PURE__ */ new Set()), m = e.ref(/* @__PURE__ */ new Set()), r = e.ref(""), N = e.ref(""), f = e.ref(""), y = e.ref(""), b = e.ref(""), B = e.ref(!1), u = e.ref(!1), p = e.ref(""), g = e.computed(() => n.detail.meeting), j = e.computed(() => ke.value?.me?.person?.id), z = e.computed(() => new Map(g.value.segments.map((P) => [P.id, P]))), S = e.computed(() => pn(n.detail)), C = e.computed(() => [...g.value.segments].sort((P, te) => P.start - te.start)), M = e.computed(() => g.value.confirmations.find((P) => P.personId === j.value)), R = e.computed(() => g.value.segments.filter((P) => pt(n.detail, P.speakerLabel, j.value)).length), h = e.computed(() => un(n.detail, j.value, 2)), $ = e.computed(() => {
      const P = S.value.map((te, Z) => ({ ...te, origIndex: Z }));
      return c.value !== "mine" ? P : P.map((te) => {
        const Z = te.segmentIds.filter((le) => L(le));
        return { ...te, segmentIds: Z, speakers: Z.length ? [D(Z[0])] : [] };
      }).filter((te) => te.segmentIds.length > 0);
    }), E = e.computed(() => c.value === "mine" ? C.value.filter((P) => L(P.id)) : C.value), V = e.computed(() => ce.picking && ce.speakerFilter && c.value === "all" ? ii(E.value, (P) => ut(n.detail, P), ce.speakerFilter) : E.value), A = e.computed(() => g.value.segments.filter((P) => P.originalText !== void 0 && P.originalText !== P.text).length), K = e.ref(!1), J = e.computed(() => g.value.status === "pending_review" && n.detail.my.isHost && n.detail.projectStatus === "active"), W = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(g.value.status)), I = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], _ = e.computed(() => I.includes(g.value.status)), Q = e.computed(() => _.value && n.detail.my.isHost && n.detail.projectStatus === "active"), oe = e.computed(() => g.value.files.some((P) => (P.kind === "audio" || P.kind === "video") && !!P.path)), ce = e.reactive(mi(() => n.detail, () => oe.value)), U = e.computed(() => {
      if (c.value === "mine")
        return g.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: R.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: R.value });
      const P = (g.value.topics || []).length, te = n.view === "speeches" ? t.t("按时间顺序 · 共 {n} 段", { n: g.value.segments.length }) : P ? t.t("AI 整理 · {n} 个议题", { n: P }) : t.t("AI 整理");
      return J.value ? `${te} · ${t.t("悬停段落可修改、退回或改发言人")}` : g.value.status === "pending_confirm" && n.detail.my.isHost ? `${te} · ${t.t("悬停段落可补全文字或改发言人")}` : g.value.status === "pending_confirm" && M.value ? `${te} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : W.value ? `${te} · ${t.t("发言人认错了：悬停段落可改发言人")}` : Q.value ? `${te} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : _.value ? `${te} · ${t.t("纪要已定稿")}` : te;
    });
    function F(P) {
      return z.value.get(P)?.speakerLabel || "";
    }
    function D(P) {
      return ut(n.detail, F(P));
    }
    function ae(P) {
      return dn(n.detail, F(P));
    }
    const k = e.computed(() => n.detail.projectStatus === "active");
    function x(P) {
      return k.value && g.value.status === "pending_confirm" && !!M.value && L(P);
    }
    function H(P) {
      const te = z.value.get(P)?.disputed;
      return !!te && te.by === j.value;
    }
    function de(P) {
      return W.value && !!z.value.get(P)?.disputed;
    }
    function X(P) {
      return me(P) || ye(P) || W.value || x(P) || de(P);
    }
    function L(P) {
      return pt(n.detail, F(P), j.value);
    }
    function T(P) {
      return h.value.get(P) || [];
    }
    function Y(P) {
      return m.value.has(P);
    }
    function re(P) {
      const te = new Set(m.value);
      te.has(P) ? te.delete(P) : te.add(P), m.value = te;
    }
    function me(P) {
      return J.value || Q.value ? !0 : n.detail.projectStatus !== "active" ? !1 : g.value.status === "pending_assign" ? n.detail.my.isHost : g.value.status !== "pending_confirm" ? !1 : n.detail.my.isHost || L(P);
    }
    function ye(P) {
      if (!J.value) return !1;
      const te = Je(g.value, F(P));
      return !!te && g.value.confirmations.some((Z) => Z.personId === te);
    }
    function he(P) {
      return {
        class: ["mm-seg", {
          own: L(P),
          hoverable: X(P),
          hl: n.anchor === P,
          picking: n.view === "speeches" && ce.picking,
          picked: n.view === "speeches" && ce.picked.has(P),
          editing: r.value === P || f.value === P || b.value === P,
          ignored: cn(g.value, F(P)),
          disputed: !!z.value.get(P)?.disputed
        }],
        "data-seg": P,
        "data-test": `mm-seg-${P}`
      };
    }
    function Ee(P) {
      return o.value.has(P);
    }
    function we(P) {
      const te = new Set(o.value);
      te.has(P) ? te.delete(P) : te.add(P), o.value = te;
    }
    const ge = e.ref(""), Te = e.ref(""), Ie = /* @__PURE__ */ new Map();
    let Be = null, Se = 0, q = !1;
    function v() {
      Se++, Be?.pause(), ge.value = "", Te.value = "";
    }
    function w(P) {
      return Te.value === P ? "ri-loader-4-line spin" : ge.value === P ? "ri-pause-fill" : "ri-play-fill";
    }
    async function G(P) {
      if (ge.value === P && Be) {
        v();
        return;
      }
      v();
      const te = Se;
      Te.value = P, p.value = "";
      try {
        const Z = z.value.get(P), le = `${g.value.id}:${P}:${Z ? `${Z.start}:${Z.end}` : ""}`;
        let Ne = Ie.get(le);
        if (!Ne) {
          const xe = await ne("meeting.segment.audio", { id: g.value.id, segmentId: P });
          if (q || te !== Se) return;
          if (Ne = xe?.dataUrl || "", !Ne) throw new Error(t.t("这段没有可播放的原声"));
          Ie.size >= 30 && Ie.delete(Ie.keys().next().value), Ie.set(le, Ne);
        }
        if (q || te !== Se) return;
        if (Be || (Be = new Audio(), Be.onended = () => {
          ge.value = "";
        }), Be.src = Ne, await Be.play(), q || te !== Se) {
          Be.pause();
          return;
        }
        ge.value = P;
      } catch (Z) {
        !q && te === Se && (p.value = se.errorMessage(Z));
      } finally {
        !q && te === Se && (Te.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      q = !0, v(), Be = null;
    }), e.watch(
      [() => g.value.id, () => g.value.status, () => j.value || "", () => n.detail.my.isHost, () => M.value?.status || "", () => R.value > 0],
      ([P, te, Z], le) => {
        c.value = n.view === "speeches" && mn(n.detail, j.value) ? "mine" : "all", !le || le[0] !== P || le[2] !== Z ? (m.value = /* @__PURE__ */ new Set(), r.value = "", f.value = "", b.value = "", le && le[0] !== P && v()) : le[1] !== te && (r.value = "", f.value = "", b.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => $.value.map((P) => P.id).join("|"), c], () => {
      if (c.value === "mine") {
        o.value = new Set($.value.map((Z) => Z.id));
        return;
      }
      const P = $.value[0]?.id, te = new Set([...o.value].filter((Z) => $.value.some((le) => le.id === Z)));
      !te.size && P && te.add(P), o.value = te;
    }, { immediate: !0 }), e.watch([() => n.anchor, () => n.anchorSeq], async () => {
      const P = n.anchor;
      if (!P || !z.value.has(P)) return;
      c.value === "mine" && !L(P) && (c.value = "all");
      const te = $.value.find((Ne) => Ne.segmentIds.includes(P));
      te && !o.value.has(te.id) && (o.value = /* @__PURE__ */ new Set([...o.value, te.id])), await e.nextTick();
      const Z = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(P) : P.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${Z}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function ue() {
      if (!u.value) {
        u.value = !0, p.value = "";
        try {
          const P = await ne("meeting.exportAudio", { id: g.value.id });
          P && d.success(t.t("已导出：{name}", { name: P.name }));
        } catch (P) {
          p.value = se.errorMessage(P), d.error(se.errorMessage(P));
        } finally {
          u.value = !1;
        }
      }
    }
    function De(P) {
      r.value = "", f.value = "", b.value = P;
    }
    function O(P) {
      b.value = "", P && i("changed");
    }
    function ee(P) {
      b.value = "", f.value = "", r.value = P, N.value = z.value.get(P)?.text || "";
    }
    function ie(P) {
      r.value = "", b.value = "", f.value = P, y.value = "";
    }
    async function ve(P) {
      const te = N.value.trim();
      if (!te || B.value) return;
      let Z;
      const le = Je(g.value, F(P)), Ne = te !== (z.value.get(P)?.text || "") && n.detail.my.isHost ? Ht(g.value, le, j.value) : null;
      if (Ne && le) {
        const xe = await Kt(n.detail.names[le]?.name || le, Ne, "text", g.value.status === "pending_review");
        if (xe === null) return;
        Z = xe;
      }
      B.value = !0, p.value = "";
      try {
        await ne("meeting.segment.edit", { id: g.value.id, segmentId: P, text: te, ...Z === void 0 ? {} : { reconfirm: Z } }), r.value = "", i("changed");
      } catch (xe) {
        p.value = se.errorMessage(xe);
      } finally {
        B.value = !1;
      }
    }
    async function Ve(P) {
      if (B.value) return;
      const te = H(P);
      let Z = "";
      if (!te) {
        const le = await a.prompt({
          title: t.t("这段不是我说的"),
          message: t.t("这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）："),
          confirmLabel: t.t("退回主持人")
        });
        if (le === null) return;
        Z = le.trim();
      }
      B.value = !0, p.value = "";
      try {
        await ne("meeting.segment.dispute", { id: g.value.id, segmentId: P, ...te ? { withdraw: !0 } : { note: Z } }), d.success(te ? t.t("已撤回") : t.t("已退回主持人处理")), i("changed");
      } catch (le) {
        p.value = se.errorMessage(le);
      } finally {
        B.value = !1;
      }
    }
    async function qe(P) {
      if (B.value) return;
      const te = Je(g.value, F(P)), Z = te && n.detail.names[te]?.name || "";
      if (await He(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: Z }))) {
        B.value = !0, p.value = "";
        try {
          await ne("meeting.segment.dispute.keep", { id: g.value.id, segmentId: P }), i("changed");
        } catch (le) {
          p.value = se.errorMessage(le);
        } finally {
          B.value = !1;
        }
      }
    }
    async function kt(P) {
      const te = Je(g.value, F(P));
      if (!te || B.value) return;
      const Z = n.detail.names[te]?.name || "";
      if (await He(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: Z }))) {
        B.value = !0, p.value = "";
        try {
          await ne("meeting.review.return", { id: g.value.id, personId: te, note: y.value.trim() }), f.value = "", i("changed");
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
      e.createElementVNode("div", pi, [
        l.view === "speeches" && R.value > 0 ? (e.openBlock(), e.createElementBlock("div", vi, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "mine" }),
            "aria-selected": c.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: te[0] || (te[0] = (Z) => c.value = "mine")
          }, e.toDisplayString(P.$t("我的发言 {n}", { n: R.value })), 11, ki),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: c.value === "all" }),
            "aria-selected": c.value === "all",
            "data-test": "mm-minutes-all",
            onClick: te[1] || (te[1] = (Z) => c.value = "all")
          }, e.toDisplayString(P.$t("全部发言")), 11, gi)
        ])) : e.createCommentVNode("v-if", !0),
        e.createElementVNode(
          "span",
          yi,
          e.toDisplayString(U.value),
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
                  "onUpdate:modelValue": te[2] || (te[2] = (Z) => K.value = Z),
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
                  "onUpdate:modelValue": te[3] || (te[3] = (Z) => ce.withText = Z),
                  type: "checkbox",
                  disabled: !oe.value,
                  "data-test": "mm-clip-with-text"
                }, null, 8, $i), [
                  [e.vModelCheckbox, ce.withText]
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
              class: e.normalizeClass(["ss-btn sm", { on: ce.picking }]),
              disabled: !oe.value,
              title: oe.value ? "" : ce.noAudioText,
              "data-test": "mm-clip-select-toggle",
              onClick: te[4] || (te[4] = (Z) => ce.togglePicking())
            }, [
              te[17] || (te[17] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-multiple-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(ce.picking ? P.$t("退出选择") : P.$t("选择发言导出")),
                1
                /* TEXT */
              )
            ], 10, Ni),
            oe.value ? (e.openBlock(), e.createElementBlock("button", {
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
            ], 8, Ei)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      l.view === "speeches" && g.value.segments.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          oe.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Vi, [
            te[19] || (te[19] = e.createElementVNode(
              "i",
              { class: "ri-information-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(ce.noAudioText),
              1
              /* TEXT */
            )
          ])),
          ce.picking ? (e.openBlock(), e.createElementBlock("div", bi, [
            c.value === "all" ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
              key: 0,
              "onUpdate:modelValue": te[5] || (te[5] = (Z) => ce.speakerFilter = Z),
              class: "mm-min__sel",
              "aria-label": P.$t("按发言人筛选"),
              "data-test": "mm-clip-speaker"
            }, [
              e.createElementVNode(
                "option",
                _i,
                e.toDisplayString(P.$t("全部发言人（{n} 段）", { n: ce.transcript.length })),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(ce.speakers, (Z) => (e.openBlock(), e.createElementBlock("option", {
                  key: Z.name,
                  value: Z.name
                }, e.toDisplayString(P.$t("{name}（{n} 段）", { name: Z.name, n: Z.count })), 9, Bi))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, hi)), [
              [e.vModelSelect, ce.speakerFilter]
            ]) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              disabled: !V.value.length,
              "data-test": "mm-clip-all",
              onClick: te[6] || (te[6] = (Z) => ce.selectAll(V.value.map((le) => le.id)))
            }, e.toDisplayString(ce.speakerFilter && c.value === "all" ? P.$t("全选 {name} 的 {n} 段", { name: ce.speakerFilter, n: V.value.length }) : P.$t("全选 {n} 段", { n: V.value.length })), 9, Si),
            e.createElementVNode(
              "span",
              wi,
              e.toDisplayString(P.$t("已选 {n} 段 · 共 {t}", { n: ce.selectedList.length, t: e.unref(je)(ce.selectedSec) })),
              1
              /* TEXT */
            ),
            ce.selectedList.length ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 1,
                type: "button",
                class: "ss-link",
                "data-test": "mm-clip-clear",
                onClick: te[7] || (te[7] = (Z) => ce.clearSelection())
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
              disabled: !ce.selectedList.length || !!ce.busy || !oe.value,
              "data-test": "mm-clip-export",
              onClick: te[8] || (te[8] = (Z) => ce.exportSelected())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(ce.busy === "many" ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(P.$t("导出所选 {n} 段", { n: ce.selectedList.length })),
                1
                /* TEXT */
              )
            ], 8, Di)
          ])) : e.createCommentVNode("v-if", !0),
          ce.result ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 2,
              class: e.normalizeClass(["ss-note", ce.result.note ? "warn" : "ok"]),
              "data-test": "mm-clip-result"
            },
            [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(ce.result.note ? "ri-alert-line" : "ri-checkbox-circle-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(P.$t("已导出 {name}（{n} 段，时长 {t}）", { name: ce.result.name, n: ce.result.segments, t: e.unref(je)(ce.result.durationSec) })),
                  1
                  /* TEXT */
                ),
                ce.result.textName ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(P.$t("，文字：{name}", { name: ce.result.textName })),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              ce.result.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Ci,
                e.toDisplayString(ce.result.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          ce.error ? (e.openBlock(), e.createElementBlock("p", Ti, [
            te[21] || (te[21] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(e.unref(be)(ce.error)),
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
            e.renderList($.value, (Z) => (e.openBlock(), e.createElementBlock("div", {
              key: Z.id,
              class: e.normalizeClass(["mm-topic", { open: Ee(Z.id) }]),
              "data-test": `mm-topic-${Z.id}`
            }, [
              e.createElementVNode("button", {
                type: "button",
                class: "mm-topic__head",
                "aria-expanded": Ee(Z.id),
                onClick: (le) => we(Z.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(Ee(Z.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                  },
                  null,
                  2
                  /* CLASS */
                ),
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(Z.id === "__rest" ? Z.title : P.$t("议题{n} · {title}", { n: e.unref(en)(Z.origIndex), title: Z.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(P.$t("{n} 段", { n: Z.segmentIds.length })),
                    1
                    /* TEXT */
                  ),
                  !Ee(Z.id) && Z.speakers.length ? (e.openBlock(), e.createElementBlock(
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
              ], 8, Ai),
              Ee(Z.id) ? (e.openBlock(), e.createElementBlock("div", zi, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Z.segmentIds, (le) => (e.openBlock(), e.createElementBlock(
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
                              style: e.normalizeStyle({ background: e.unref(fe)(D(le)).color })
                            },
                            e.toDisplayString(e.unref(fe)(D(le)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", ji, [
                            e.createElementVNode("div", Li, [
                              e.createElementVNode(
                                "span",
                                Fi,
                                e.toDisplayString(D(le)),
                                1
                                /* TEXT */
                              ),
                              ae(le) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Oi,
                                e.toDisplayString(ae(le)),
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
                                  e.toDisplayString(e.unref(je)(z.value.get(le).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Pi)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Ui,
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
                            b.value === le && W.value ? (e.openBlock(), e.createBlock(ol, {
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
                                  ], 8, Yi),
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
                              Ji,
                              e.toDisplayString(z.value.get(le).text),
                              1
                              /* TEXT */
                            )),
                            f.value === le && ye(le) ? (e.openBlock(), e.createElementBlock("div", Qi, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": te[11] || (te[11] = (Ne) => y.value = Ne),
                                type: "text",
                                placeholder: P.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${le}`
                              }, null, 8, Xi), [
                                [e.vModelText, y.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: B.value,
                                "data-test": `mm-seg-return-ok-${le}`,
                                onClick: (Ne) => kt(le)
                              }, e.toDisplayString(P.$t("确认退回")), 9, Zi),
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
                          r.value !== le && f.value !== le && b.value !== le && X(le) ? (e.openBlock(), e.createElementBlock("div", xi, [
                            de(le) ? (e.openBlock(), e.createElementBlock("button", {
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
                              onClick: (Ne) => ee(le)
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
                            x(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 3,
                              type: "button",
                              class: "mm-op",
                              "data-test": `mm-seg-dispute-${le}`,
                              onClick: (Ne) => Ve(le)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(H(le) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                                },
                                null,
                                2
                                /* CLASS */
                              ),
                              e.createTextVNode(
                                e.toDisplayString(H(le) ? P.$t("撤回「不是我」") : P.$t("这段不是我")),
                                1
                                /* TEXT */
                              )
                            ], 8, nc)) : e.createCommentVNode("v-if", !0),
                            ye(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${le}`,
                              onClick: (Ne) => ie(le)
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
      )) : V.value.length ? (e.openBlock(), e.createElementBlock("div", sc, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(V.value, (Z) => (e.openBlock(), e.createElementBlock(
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
                  "aria-expanded": Y(Z.id),
                  "data-test": `mm-ctx-toggle-${Z.id}`,
                  onClick: (le) => re(Z.id)
                }, [
                  e.createElementVNode(
                    "i",
                    {
                      class: e.normalizeClass(Y(Z.id) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                    },
                    null,
                    2
                    /* CLASS */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(Y(Z.id) ? P.$t("收起前情（{n} 条上文）", { n: T(Z.id).length }) : P.$t("展开前情（{n} 条上文）", { n: T(Z.id).length })),
                    1
                    /* TEXT */
                  )
                ], 8, ic),
                Y(Z.id) ? (e.openBlock(), e.createElementBlock("div", {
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
                          style: e.normalizeStyle({ background: e.unref(fe)(D(le.id)).color })
                        },
                        e.toDisplayString(e.unref(fe)(D(le.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", mc, [
                        e.createElementVNode("div", uc, [
                          e.createElementVNode(
                            "span",
                            pc,
                            e.toDisplayString(D(le.id)),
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
                e.mergeProps({ ref_for: !0 }, he(Z.id)),
                [
                  ce.picking ? (e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    type: "checkbox",
                    class: "mm-seg__pick",
                    checked: ce.picked.has(Z.id),
                    "aria-label": P.$t("选择这段发言"),
                    "data-test": `mm-clip-pick-${Z.id}`,
                    onChange: (le) => ce.togglePick(Z.id)
                  }, null, 40, yc)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    {
                      class: "mm-av",
                      style: e.normalizeStyle({ background: e.unref(fe)(D(Z.id)).color })
                    },
                    e.toDisplayString(e.unref(fe)(D(Z.id)).text),
                    5
                    /* TEXT, STYLE */
                  ),
                  e.createElementVNode("div", fc, [
                    e.createElementVNode("div", $c, [
                      e.createElementVNode(
                        "span",
                        Nc,
                        e.toDisplayString(D(Z.id)),
                        1
                        /* TEXT */
                      ),
                      ae(Z.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        Ec,
                        e.toDisplayString(ae(Z.id)),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      oe.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["mm-play", { on: ge.value === Z.id }]),
                        title: ge.value === Z.id ? P.$t("暂停") : P.$t("播放这段原声"),
                        "data-test": `mm-seg-play-${Z.id}`,
                        onClick: (le) => G(Z.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(w(Z.id))
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "time",
                          null,
                          e.toDisplayString(e.unref(je)(Z.start)),
                          1
                          /* TEXT */
                        )
                      ], 10, Vc)) : (e.openBlock(), e.createElementBlock(
                        "time",
                        bc,
                        e.toDisplayString(e.unref(je)(Z.start)),
                        1
                        /* TEXT */
                      )),
                      L(Z.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        hc,
                        e.toDisplayString(P.$t("本人")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      Z.originalText !== void 0 && Z.originalText !== Z.text ? (e.openBlock(), e.createElementBlock("span", {
                        key: 4,
                        class: "mm-mini",
                        title: P.$t("原文：{t}", { t: Z.originalText || "" })
                      }, e.toDisplayString(P.$t("已修改")), 9, _c)) : e.createCommentVNode("v-if", !0),
                      Z.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                        key: 5,
                        class: "mm-mini",
                        title: P.$t("识别时是 {l}", { l: Z.originalSpeakerLabel })
                      }, e.toDisplayString(P.$t("已改发言人")), 9, Bc)) : e.createCommentVNode("v-if", !0),
                      Z.disputed ? (e.openBlock(), e.createElementBlock("span", {
                        key: 6,
                        class: "mm-mini warn",
                        title: Z.disputed.note || "",
                        "data-test": `mm-seg-disputed-${Z.id}`
                      }, e.toDisplayString(P.$t("发言人说不是本人")), 9, Sc)) : e.createCommentVNode("v-if", !0),
                      oe.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 7,
                        type: "button",
                        class: "mm-clipone",
                        disabled: !!ce.busy,
                        title: P.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(je)(Z.start), b: e.unref(je)(Z.end) }),
                        "data-test": `mm-clip-one-${Z.id}`,
                        onClick: (le) => ce.exportOne(Z.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(ce.busy === Z.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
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
                      ], 8, wc)) : e.createCommentVNode("v-if", !0)
                    ]),
                    b.value === Z.id && W.value ? (e.openBlock(), e.createBlock(ol, {
                      key: 0,
                      detail: l.detail,
                      "segment-id": Z.id,
                      onDone: O
                    }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                    r.value === Z.id && me(Z.id) ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 1 },
                      [
                        e.withDirectives(e.createElementVNode("textarea", {
                          "onUpdate:modelValue": te[13] || (te[13] = (le) => N.value = le),
                          class: "mm-seg__edit",
                          rows: "3",
                          "data-test": `mm-seg-edit-${Z.id}`
                        }, null, 8, Dc), [
                          [e.vModelText, N.value]
                        ]),
                        e.createElementVNode("div", Cc, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: B.value || !N.value.trim(),
                            "data-test": `mm-seg-save-${Z.id}`,
                            onClick: (le) => ve(Z.id)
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
                      e.toDisplayString(Z.text),
                      1
                      /* TEXT */
                    )),
                    K.value && Z.originalText !== void 0 && Z.originalText !== Z.text ? (e.openBlock(), e.createElementBlock("p", {
                      key: 3,
                      class: "mm-seg__orig",
                      "data-test": `mm-seg-orig-${Z.id}`
                    }, [
                      e.createElementVNode(
                        "b",
                        null,
                        e.toDisplayString(P.$t("转写原文")),
                        1
                        /* TEXT */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(Z.originalText || P.$t("（空）")),
                        1
                        /* TEXT */
                      )
                    ], 8, Mc)) : e.createCommentVNode("v-if", !0),
                    f.value === Z.id && ye(Z.id) ? (e.openBlock(), e.createElementBlock("div", Ac, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": te[15] || (te[15] = (le) => y.value = le),
                        type: "text",
                        placeholder: P.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                        "data-test": `mm-seg-return-note-${Z.id}`
                      }, null, 8, zc), [
                        [e.vModelText, y.value]
                      ]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm danger",
                        disabled: B.value,
                        "data-test": `mm-seg-return-ok-${Z.id}`,
                        onClick: (le) => kt(Z.id)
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
                  r.value !== Z.id && f.value !== Z.id && b.value !== Z.id && X(Z.id) ? (e.openBlock(), e.createElementBlock("div", Lc, [
                    de(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-keep-${Z.id}`,
                      onClick: (le) => qe(Z.id)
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
                      "data-test": `mm-seg-move-${Z.id}`,
                      onClick: (le) => De(Z.id)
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
                    ], 8, Oc)) : e.createCommentVNode("v-if", !0),
                    me(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-modify-${Z.id}`,
                      onClick: (le) => ee(Z.id)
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
                    ], 8, Pc)) : e.createCommentVNode("v-if", !0),
                    x(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 3,
                      type: "button",
                      class: "mm-op",
                      "data-test": `mm-seg-dispute-${Z.id}`,
                      onClick: (le) => Ve(Z.id)
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(H(Z.id) ? "ri-arrow-go-back-line" : "ri-user-unfollow-line")
                        },
                        null,
                        2
                        /* CLASS */
                      ),
                      e.createTextVNode(
                        e.toDisplayString(H(Z.id) ? P.$t("撤回「不是我」") : P.$t("这段不是我")),
                        1
                        /* TEXT */
                      )
                    ], 8, Uc)) : e.createCommentVNode("v-if", !0),
                    ye(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 4,
                      type: "button",
                      class: "mm-op danger",
                      "data-test": `mm-seg-return-${Z.id}`,
                      onClick: (le) => ie(Z.id)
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
            e.toDisplayString(P.$t("{name} 没有发言", { name: ce.speakerFilter })),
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
      p.value ? (e.openBlock(), e.createElementBlock("p", qc, [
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
    ], 10, ui));
  }
}), cl = /* @__PURE__ */ pe(Hc, [["__scopeId", "data-v-4c6420bf"]]), At = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/markdown.ts"];
if (!At) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/markdown.ts");
At.default;
const Kc = {
  class: "mm-plan",
  "data-test": "mm-plan"
}, Wc = {
  key: 0,
  class: "mm-plan__empty"
}, Gc = { class: "mm-plan__head" }, Yc = { class: "ss-muted" }, Jc = {
  key: 0,
  class: "ss-chip ok"
}, Qc = {
  key: 0,
  class: "mm-plan__owner",
  "data-test": "mm-plan-owner"
}, Xc = ["disabled"], Zc = {
  key: 1,
  class: "ss-note"
}, xc = {
  key: 2,
  class: "ss-note"
}, ed = { class: "mm-plan__summary" }, td = { class: "mm-plan__sumhead" }, ld = ["innerHTML"], nd = {
  key: 2,
  class: "ss-muted"
}, ad = { class: "mm-plan__sumhead" }, od = { class: "ss-muted" }, sd = { class: "ss-table-wrap" }, rd = {
  key: 0,
  class: "c-del"
}, id = { key: 0 }, cd = ["data-test"], dd = { class: "num" }, md = ["onUpdate:modelValue"], ud = { value: "" }, pd = ["value"], vd = { key: 1 }, kd = { class: "wrap" }, gd = ["onUpdate:modelValue", "placeholder"], yd = { key: 1 }, fd = {
  key: 2,
  class: "mm-plan__from"
}, $d = { class: "wrap" }, Nd = ["onUpdate:modelValue", "placeholder"], Ed = { key: 1 }, Vd = ["onUpdate:modelValue", "data-test"], bd = { key: 1 }, hd = {
  key: 2,
  class: "mm-plan__warn"
}, _d = { class: "mm-plan__to" }, Bd = {
  key: 0,
  class: "mm-plan__warn"
}, Sd = { key: 0 }, wd = ["title"], Dd = { key: 2 }, Cd = { key: 0 }, Td = ["title", "onClick"], Id = { key: 0 }, Md = ["colspan"], Ad = {
  key: 3,
  class: "mm-plan__problems"
}, zd = {
  key: 4,
  class: "ss-actions"
}, jd = ["disabled"], Ld = ["disabled"], Fd = ["disabled"], Od = {
  key: 2,
  class: "ss-note danger"
}, Pd = /* @__PURE__ */ e.defineComponent({
  __name: "PlanPanel",
  props: {
    detail: {}
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = $e.useNotificationStore(), a = e.ref({ depts: [], people: [] }), c = e.ref([]), o = e.ref(""), m = e.ref(!1), r = e.ref(!1), N = e.ref(!1), f = e.ref([]), y = e.ref(""), b = e.ref(""), B = ht(Date.now()), u = e.computed(() => n.detail.meeting), p = e.computed(() => u.value.plan), g = e.computed(() => u.value.status === "plan_confirm" && n.detail.my.isPlanOwner), j = e.computed(() => n.detail.my.isHost && (u.value.status === "pending_owner" || u.value.status === "plan_confirm"));
    function z(U) {
      return n.detail.names[U]?.name || a.value.people.find((F) => F.id === U)?.name || U;
    }
    function S(U) {
      return a.value.depts.find((F) => F.id === U)?.name || U || "-";
    }
    function C(U) {
      const F = n.detail.deptLeaders;
      if (F && U in F) {
        const k = F[U];
        return k ? { name: k.name, remembered: !!k.remembered } : null;
      }
      const D = a.value.depts.find((k) => k.id === U)?.leaderIds?.[0], ae = D ? a.value.people.find((k) => k.id === D) : void 0;
      return ae && !ae.left ? { name: ae.name, remembered: !1 } : null;
    }
    function M(U) {
      return C(U)?.name || "";
    }
    function R(U) {
      return U ? a.value.people.filter((F) => F.deptId === U && !F.left).map((F) => F.id) : [];
    }
    function h(U) {
      return U.assigneeId ? z(U.assigneeId) : M(U.deptId);
    }
    function $(U, F) {
      F ? U.assigneeId = F : delete U.assigneeId, m.value = !0;
    }
    function E(U) {
      return U ? u.value.decisions.findIndex((F) => F.id === U) + 1 : 0;
    }
    function V() {
      c.value = (p.value?.items || []).map((U) => ({ ...U })), o.value = p.value?.summary || "", m.value = !1, r.value = !1, N.value = !1;
    }
    e.watch(p, () => {
      m.value || V();
    }, { immediate: !0, deep: !0 });
    const A = e.computed(() => {
      const U = p.value;
      return U ? U.ownerIds?.length ? U.ownerIds : U.ownerId ? [U.ownerId] : [] : [];
    }), K = e.computed(() => A.value.map((U) => z(U)).filter(Boolean).join(t.t("、"))), J = e.computed(() => f.value.length === A.value.length && f.value.every((U) => A.value.includes(U)));
    e.watch(() => A.value.join(","), () => {
      f.value = [...A.value];
    }, { immediate: !0 });
    const W = e.computed(() => {
      const U = [];
      return c.value.length || U.push(t.t("至少保留一项任务")), c.value.forEach((F, D) => {
        const ae = D + 1;
        F.deptId || U.push(t.t("第 {n} 项没有选责任部门", { n: ae })), F.title.trim() || U.push(t.t("第 {n} 项没有填执行事项", { n: ae })), /^\d{4}-\d{2}-\d{2}$/.test(F.due || "") || U.push(t.t("第 {n} 项没有设完成时间", { n: ae })), F.deptId && !F.assigneeId && a.value.depts.length && !M(F.deptId) && U.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: ae }));
      }), U;
    });
    function I() {
      c.value.push({ id: `new-${Date.now().toString(36)}-${c.value.length}`, deptId: "", title: "", standard: "", due: "" }), m.value = !0;
    }
    function _(U) {
      c.value.splice(U, 1), m.value = !0;
    }
    async function Q() {
      if (!(!f.value.length || y.value)) {
        y.value = "owner", b.value = "";
        try {
          const U = [...f.value];
          await ne("meeting.plan.owner", { id: u.value.id, ownerIds: U }), d.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: U.map((F) => z(F)).join(t.t("、")) })), i("changed");
        } catch (U) {
          b.value = se.errorMessage(U);
        } finally {
          y.value = "";
        }
      }
    }
    async function oe(U = !1) {
      if (N.value = !0, W.value.length)
        return b.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      y.value = "save", b.value = "";
      try {
        return await ne("meeting.plan.save", { id: u.value.id, items: c.value.map((F) => ({ ...F, title: F.title.trim(), standard: F.standard.trim() })), summary: o.value }), m.value = !1, r.value = !1, U || d.success(t.t("方案已保存")), i("changed"), !0;
      } catch (F) {
        return b.value = se.errorMessage(F), !1;
      } finally {
        y.value = "";
      }
    }
    async function ce() {
      if (N.value = !0, W.value.length) {
        b.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (await He(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: c.value.length })) && !(m.value && !await oe(!0))) {
        y.value = "confirm", b.value = "";
        try {
          await ne("meeting.plan.confirm", { id: u.value.id }), d.success(t.t("方案已确认，任务已下发")), i("changed");
        } catch (U) {
          b.value = se.errorMessage(U);
        } finally {
          y.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        a.value = await Qe();
      } catch (U) {
        b.value = se.errorMessage(U);
      }
    }), (U, F) => (e.openBlock(), e.createElementBlock("section", Kc, [
      p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", Gc, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(U.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Yc,
              e.toDisplayString(U.$t("生成于 {t}", { t: e.unref(Pe)(p.value.generatedAt) })),
              1
              /* TEXT */
            ),
            F[9] || (F[9] = e.createElementVNode(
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
              e.toDisplayString(A.value.length ? U.$t("任务负责人：{name}", { name: K.value }) : U.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            p.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              Jc,
              e.toDisplayString(U.$t("{t} 已确认", { t: e.unref(Pe)(p.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          j.value ? (e.openBlock(), e.createElementBlock("div", Qc, [
            F[10] || (F[10] = e.createElementVNode(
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
              e.toDisplayString(u.value.status === "pending_owner" ? U.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : U.$t("更换任务负责人（可多选）")),
              1
              /* TEXT */
            ),
            e.createVNode(vt, {
              values: f.value,
              "onUpdate:values": F[0] || (F[0] = (D) => f.value = D),
              multiple: "",
              max: 10,
              class: "mm-plan__owner-pick",
              people: a.value,
              "aria-label": U.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !f.value.length || J.value || !!y.value,
              "data-test": "mm-plan-owner-save",
              onClick: Q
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
                e.toDisplayString(U.$t("指定")),
                1
                /* TEXT */
              )
            ], 8, Xc)
          ])) : u.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", Zc, [
            F[11] || (F[11] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(U.$t("等待主持人 {name} 指定任务负责人", { name: z(u.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : u.value.status === "plan_confirm" && !l.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", xc, [
            F[12] || (F[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(U.$t("等待任务负责人 {name} 确认方案", { name: K.value })),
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
                e.toDisplayString(U.$t("方案概述")),
                1
                /* TEXT */
              ),
              g.value && !r.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: F[1] || (F[1] = (D) => r.value = !0)
                },
                e.toDisplayString(U.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            r.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
              "textarea",
              {
                key: 0,
                "onUpdate:modelValue": F[2] || (F[2] = (D) => o.value = D),
                rows: "6",
                class: "mm-plan__textarea",
                onInput: F[3] || (F[3] = (D) => m.value = !0)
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
                  innerHTML: e.unref(At.renderMarkdown)(o.value)
                }, null, 8, ld)
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              "p",
              nd,
              e.toDisplayString(U.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", ad, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(U.$t("任务清单 · {n} 项", { n: c.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              od,
              e.toDisplayString(U.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，部门没有负责人时默认是上次给这个部门选的人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", sd, [
            e.createElementVNode(
              "table",
              {
                class: e.normalizeClass(["ss-table mm-plan__table", { edit: g.value }])
              },
              [
                e.createElementVNode("colgroup", null, [
                  F[13] || (F[13] = e.createElementVNode(
                    "col",
                    { class: "c-no" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  F[14] || (F[14] = e.createElementVNode(
                    "col",
                    { class: "c-dept" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  F[15] || (F[15] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  F[16] || (F[16] = e.createElementVNode(
                    "col",
                    null,
                    null,
                    -1
                    /* CACHED */
                  )),
                  F[17] || (F[17] = e.createElementVNode(
                    "col",
                    { class: "c-due" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  F[18] || (F[18] = e.createElementVNode(
                    "col",
                    { class: "c-to" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  g.value ? (e.openBlock(), e.createElementBlock("col", rd)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("thead", null, [
                  e.createElementVNode("tr", null, [
                    F[19] || (F[19] = e.createElementVNode(
                      "th",
                      null,
                      "#",
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(U.$t("责任部门")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(U.$t("执行事项")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(U.$t("交付标准")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(U.$t("完成时间")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      null,
                      e.toDisplayString(U.$t("下发给")),
                      1
                      /* TEXT */
                    ),
                    g.value ? (e.openBlock(), e.createElementBlock("th", id)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (D, ae) => (e.openBlock(), e.createElementBlock("tr", {
                      key: D.id,
                      "data-test": `mm-plan-item-${ae}`
                    }, [
                      e.createElementVNode(
                        "td",
                        dd,
                        e.toDisplayString(ae + 1),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
                          key: 0,
                          "onUpdate:modelValue": (k) => D.deptId = k,
                          onChange: F[4] || (F[4] = (k) => m.value = !0)
                        }, [
                          e.createElementVNode(
                            "option",
                            ud,
                            e.toDisplayString(U.$t("选择部门")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(a.value.depts, (k) => (e.openBlock(), e.createElementBlock("option", {
                              key: k.id,
                              value: k.id
                            }, e.toDisplayString(k.name), 9, pd))),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ], 40, md)), [
                          [e.vModelSelect, D.deptId]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          vd,
                          e.toDisplayString(S(D.deptId)),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", kd, [
                        g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (k) => D.title = k,
                          type: "text",
                          class: "wide",
                          placeholder: U.$t("执行事项"),
                          onInput: F[5] || (F[5] = (k) => m.value = !0)
                        }, null, 40, gd)), [
                          [e.vModelText, D.title]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          yd,
                          e.toDisplayString(D.title),
                          1
                          /* TEXT */
                        )),
                        E(D.decisionId) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          fd,
                          e.toDisplayString(U.$t("来自决议 {n}", { n: E(D.decisionId) })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", $d, [
                        g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (k) => D.standard = k,
                          type: "text",
                          class: "wide",
                          placeholder: U.$t("交付标准"),
                          onInput: F[6] || (F[6] = (k) => m.value = !0)
                        }, null, 40, Nd)), [
                          [e.vModelText, D.standard]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          Ed,
                          e.toDisplayString(D.standard || "-"),
                          1
                          /* TEXT */
                        ))
                      ]),
                      e.createElementVNode("td", null, [
                        g.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (k) => D.due = k,
                          type: "date",
                          "data-test": `mm-plan-due-${ae}`,
                          onChange: F[7] || (F[7] = (k) => m.value = !0)
                        }, null, 40, Vd)), [
                          [e.vModelText, D.due]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          bd,
                          e.toDisplayString(D.due || "-"),
                          1
                          /* TEXT */
                        )),
                        D.due && D.due < e.unref(B) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          hd,
                          e.toDisplayString(U.$t("早于今天")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", _d, [
                        g.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createCommentVNode(" 不选 = 部门第一负责人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                            e.createVNode(vt, {
                              "model-value": D.assigneeId || "",
                              people: a.value,
                              pinned: R(D.deptId),
                              "pinned-label": U.$t("本部门"),
                              placeholder: C(D.deptId) ? C(D.deptId).remembered ? U.$t("默认：{name}（上次选的）", { name: C(D.deptId).name }) : U.$t("默认：{name}", { name: C(D.deptId).name }) : U.$t("选择下发给谁"),
                              "aria-label": U.$t("下发给"),
                              clearable: "",
                              "data-test": `mm-plan-to-${ae}`,
                              "onUpdate:modelValue": (k) => $(D, k)
                            }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                            D.deptId && !D.assigneeId && !M(D.deptId) && a.value.depts.length ? (e.openBlock(), e.createElementBlock(
                              "small",
                              Bd,
                              e.toDisplayString(U.$t("部门没有负责人，请选人")),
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
                            h(D) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              Sd,
                              e.toDisplayString(h(D)),
                              1
                              /* TEXT */
                            )) : D.deptId ? (e.openBlock(), e.createElementBlock("span", {
                              key: 1,
                              class: "mm-plan__warn",
                              title: U.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                            }, e.toDisplayString(U.$t("部门没有负责人")), 9, wd)) : (e.openBlock(), e.createElementBlock("span", Dd, "-"))
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]),
                      g.value ? (e.openBlock(), e.createElementBlock("td", Cd, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link mm-plan__del",
                          title: U.$t("删除这项任务"),
                          onClick: (k) => _(ae)
                        }, [...F[20] || (F[20] = [
                          e.createElementVNode(
                            "i",
                            { class: "ri-delete-bin-line" },
                            null,
                            -1
                            /* CACHED */
                          )
                        ])], 8, Td)
                      ])) : e.createCommentVNode("v-if", !0)
                    ], 8, cd))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  c.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Id, [
                    e.createElementVNode("td", {
                      colspan: g.value ? 7 : 6,
                      class: "mm-plan__none"
                    }, e.toDisplayString(U.$t("AI 没有从决议里拆出任务")), 9, Md)
                  ]))
                ])
              ],
              2
              /* CLASS */
            )
          ]),
          g.value && W.value.length && N.value ? (e.openBlock(), e.createElementBlock("ul", Ad, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(W.value, (D) => (e.openBlock(), e.createElementBlock(
                "li",
                { key: D },
                e.toDisplayString(D),
                1
                /* TEXT */
              ))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : e.createCommentVNode("v-if", !0),
          g.value ? (e.openBlock(), e.createElementBlock("div", zd, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              "data-test": "mm-plan-add",
              onClick: I
            }, [
              F[21] || (F[21] = e.createElementVNode(
                "i",
                { class: "ri-add-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(U.$t("添加任务")),
                1
                /* TEXT */
              )
            ]),
            F[22] || (F[22] = e.createElementVNode(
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
              onClick: F[8] || (F[8] = (D) => oe())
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
                e.toDisplayString(U.$t("保存修改")),
                1
                /* TEXT */
              )
            ], 8, jd)) : e.createCommentVNode("v-if", !0),
            m.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!y.value,
              onClick: V
            }, e.toDisplayString(U.$t("放弃修改")), 9, Ld)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!y.value,
              "data-test": "mm-plan-confirm",
              onClick: ce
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
                e.toDisplayString(U.$t("确认方案并下发")),
                1
                /* TEXT */
              )
            ], 8, Fd)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Wc,
        e.toDisplayString(U.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      b.value ? (e.openBlock(), e.createElementBlock("p", Od, [
        F[23] || (F[23] = e.createElementVNode(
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
}), Ud = /* @__PURE__ */ pe(Pd, [["__scopeId", "data-v-c4fb681f"]]), Rd = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, qd = {
  key: 0,
  class: "ss-note danger"
}, Hd = {
  key: 1,
  class: "ss-note"
}, Kd = {
  class: "mm-dt__sticky",
  "data-test": "mm-meeting-steps"
}, Wd = { class: "mm-dt__titlerow" }, Gd = { class: "mm-steps" }, Yd = ["data-test"], Jd = {
  key: 0,
  class: "mm-dt__procline"
}, Qd = { class: "mm-dt__procbar" }, Xd = { class: "mm-dt__inforow" }, Zd = { class: "mm-dt__info" }, xd = { key: 0 }, em = {
  class: "mm-dt__people",
  "data-test": "mm-meeting-attendees"
}, tm = { class: "mm-dt__plabel" }, lm = { key: 0 }, nm = ["aria-label"], am = ["title"], om = ["title"], sm = {
  key: 0,
  class: "ss-note warn"
}, rm = { class: "mm-banner__icon" }, im = { class: "mm-banner__text" }, cm = { key: 0 }, dm = {
  key: 0,
  class: "mm-banner__ops"
}, mm = ["disabled", "data-test", "onClick"], um = {
  key: 0,
  class: "ri-loader-4-line spin"
}, pm = {
  key: 3,
  class: "ss-note warn",
  "data-test": "mm-reprocess-restored"
}, vm = {
  key: 4,
  class: "ss-note warn",
  "data-test": "mm-dispute-note"
}, km = {
  key: 5,
  class: "ss-note warn",
  "data-test": "mm-proxy-note"
}, gm = {
  key: 6,
  class: "ss-note",
  role: "status",
  "aria-live": "polite",
  "data-test": "mm-busy-note"
}, ym = {
  key: 7,
  class: "ss-note danger"
}, fm = {
  class: "mm-dt__tabs",
  role: "tablist"
}, $m = ["aria-selected", "data-test", "onClick"], Nm = {
  key: 0,
  class: "mm-dt__extra"
}, Em = { class: "mm-dt__grid" }, Vm = { class: "mm-dt__main" }, bm = { class: "mm-dt__sub" }, hm = {
  key: 0,
  class: "ss-muted"
}, _m = {
  key: 0,
  class: "mm-dt__empty"
}, Bm = {
  key: 1,
  class: "ss-table-wrap"
}, Sm = {
  class: "ss-table",
  "data-test": "mm-confirm-table"
}, wm = { class: "num" }, Dm = ["data-test"], Cm = { class: "mm-person" }, Tm = {
  key: 0,
  class: "ss-chip warn mm-dt__left"
}, Im = { class: "num" }, Mm = ["title"], Am = {
  key: 1,
  class: "ss-chip ok"
}, zm = ["title"], jm = {
  key: 3,
  class: "ss-chip warn"
}, Lm = {
  key: 4,
  class: "mm-dt__note"
}, Fm = {
  key: 5,
  class: "mm-dt__note"
}, Om = {
  key: 6,
  class: "mm-dt__proxy"
}, Pm = ["disabled", "data-test", "onClick"], Um = ["disabled", "data-test", "onClick"], Rm = {
  key: 2,
  class: "ss-muted"
}, qm = { class: "mm-dt__sub mm-dt__sub--gap" }, Hm = {
  key: 3,
  class: "mm-dt__empty"
}, Km = { class: "mm-dt__sub" }, Wm = ["disabled"], Gm = ["disabled"], Ym = ["disabled", "title"], Jm = {
  key: 0,
  class: "mm-dt__empty"
}, Qm = {
  key: 1,
  class: "ss-table-wrap"
}, Xm = { class: "ss-table" }, Zm = { class: "num" }, xm = { class: "num" }, eu = ["disabled", "data-test", "onClick"], tu = {
  key: 1,
  class: "ss-muted"
}, lu = { class: "mm-dt__sub" }, nu = {
  key: 0,
  class: "ss-muted"
}, au = ["disabled"], ou = {
  key: 2,
  class: "ss-note danger"
}, su = {
  key: 3,
  class: "mm-dt__empty"
}, ru = {
  key: 4,
  class: "mm-log"
}, iu = {
  key: 0,
  class: "mm-dt__empty"
}, cu = {
  key: 1,
  class: "mm-tasks",
  "data-test": "mm-meeting-tasks"
}, du = ["onClick"], mu = { class: "mm-tasks__main" }, uu = { class: "mm-tasks__bar" }, pu = { class: "mm-tasks__pct" }, vu = {
  key: 0,
  class: "ss-chip bad"
}, dl = 12, ku = /* @__PURE__ */ e.defineComponent({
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
    }, f = e.ref(0);
    let y = null;
    e.watch(r, (v) => {
      if (y && clearInterval(y), y = null, f.value = 0, !v) return;
      const w = Date.now();
      y = setInterval(() => {
        f.value = Math.floor((Date.now() - w) / 1e3);
      }, 1e3);
    });
    const b = e.computed(() => {
      const v = r.value ? N[r.value] : "";
      return v && f.value >= 2 ? t.t("{text}…已等 {n} 秒", { text: v, n: f.value }) : "";
    }), B = e.ref("minutes"), u = e.ref(""), p = e.ref(0), g = e.ref(null), j = e.ref(Date.now()), z = e.ref(0), S = e.computed(() => o.value?.meeting), C = e.computed(() => ke.value?.me?.person?.id), M = e.computed(() => ke.value?.settings?.confirmTimeoutHours ?? 24), R = e.computed(() => Rl(S.value.status)), h = e.computed(() => _t[S.value.status] || "muted"), $ = e.computed(() => {
      const v = S.value.status;
      return v === "pending_confirm" && o.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: o.value.confirm.done, b: o.value.confirm.total }) : It[v];
    }), E = e.computed(() => g.value?.stage || S.value.process?.stage || "extract"), V = e.computed(() => Math.max(0, Math.min(100, Math.round(g.value?.progress ?? S.value.process?.progress ?? 0)))), A = e.computed(() => S.value.confirmations.find((v) => v.personId === C.value)), K = e.computed(() => S.value.files.some((v) => (v.kind === "audio" || v.kind === "video") && !!v.path)), J = e.computed(() => !!o.value?.my.isHost && o.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(S.value.status) && K.value), W = (v) => v && o.value?.names[v]?.name || "", I = e.computed(() => {
      const v = [...new Set(S.value.files.map((w) => w.kind))].map((w) => xt[w]).join(" / ");
      return v ? `${Lt[S.value.source]} ${v}` : Lt[S.value.source];
    }), _ = e.computed(() => {
      const v = S.value.attendeeIds;
      return [...v.filter((w) => w === S.value.hostId), ...v.filter((w) => w !== S.value.hostId)];
    }), Q = e.computed(() => _.value.length > dl ? _.value.slice(0, dl - 1) : _.value), oe = e.computed(() => _.value.slice(Q.value.length)), ce = e.computed(() => {
      const v = o.value?.confirm;
      return v?.total ? v.done >= v.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: v.done, b: v.total }) : "";
    });
    function U(v) {
      return !!o.value?.my.isHost && o.value.projectStatus === "active" && S.value.status === "pending_confirm" && v.status === "pending" && !!o.value.names[v.personId]?.left;
    }
    const F = e.computed(() => {
      const v = o.value;
      if (!v?.my.isHost || v.projectStatus !== "active" || v.meeting.status !== "pending_confirm") return "";
      const w = v.meeting.confirmations.filter((G) => G.status === "pending" && v.names[G.personId]?.left).map((G) => W(G.personId));
      return w.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: w.join(t.t("、")) }) : "";
    }), D = e.computed(() => {
      const v = o.value, w = v?.disputes || 0;
      return !w || !v ? "" : v.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: w }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: w });
    }), ae = e.computed(() => {
      const v = o.value?.meeting.process;
      return !v?.restoredAt || o.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: be(v.error, t.t("未知原因")) });
    });
    function k(v) {
      return S.value.segments.filter((w) => Je(S.value, w.speakerLabel) === v).length;
    }
    function x(v) {
      return v.objection ? "warn" : v.status === "done" ? "ok" : v.status === "cancelled" ? "muted" : v.status === "to_accept" ? "brand" : "muted";
    }
    const H = e.computed(() => {
      if (!o.value) return [];
      const v = o.value.confirm, w = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: v?.total ? `${v.done}/${v.total}` : "" },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (S.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(S.value.status)) && w.push({ key: "plan", title: t.t("执行方案") }), (S.value.status === "dispatched" || o.value?.tasks.length) && w.push({ key: "tasks", title: t.t("关联任务"), extra: o.value?.tasks.length ? String(o.value.tasks.length) : "" }), w;
    });
    e.watch(H, (v) => {
      v.length && !v.some((w) => w.key === B.value) && (B.value = "minutes");
    });
    const de = e.ref(!1), X = e.computed(() => !!o.value && o.value.my.isHost && o.value.projectStatus === "active" && (o.value.meeting.status === "pending_confirm" || o.value.meeting.status === "pending_review"));
    e.watch(() => o.value?.meeting.status, (v, w) => {
      !de.value || !w || v === w || (w === "pending_assign" || !(v === "pending_confirm" || v === "pending_review")) && (de.value = !1);
    }), e.watch(() => i.meetingId, () => {
      de.value = !1;
    });
    const L = e.computed(() => {
      const v = T.value;
      return !v || !X.value ? v : { ...v, actions: [...v.actions, { key: "openSpeakers", label: t.t("更正发言人"), kind: "plain" }] };
    }), T = e.computed(() => {
      const v = o.value;
      if (!v) return null;
      const w = v.meeting, G = v.my, ue = W(w.hostId), De = v.projectStatus !== "active", O = (ie, ve, Ve = "primary") => De ? [] : [{ key: ie, label: ve, kind: Ve }], ee = (ie, ve) => ({ tone: "muted", icon: "ri-time-line", title: ie, desc: ve, actions: [] });
      switch (w.status) {
        case "pending_upload":
          return G.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: O("pick", t.t("选择文件")) } : ee(t.t("等待主持人 {name} 上传会议文件", { name: ue }));
        case "processing": {
          const ie = v.queue?.ahead || 0, ve = G.isHost && v.can?.cancel ? O("cancel", t.t("取消处理"), "plain") : [];
          return w.process?.queued || ie > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, ie) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: ve } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: ot[E.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: ve };
        }
        case "failed":
          return G.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: be(w.process?.error), actions: O("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: ue }), desc: be(w.process?.error), actions: [] };
        case "pending_assign": {
          const ie = w.speakers.filter((ve) => !ve.personId && !ve.kind).length;
          return G.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: ie }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: O("openSpeakers", t.t("指认发言人")) } : ee(t.t("等待主持人 {name} 指认发言人", { name: ue }));
        }
        case "pending_confirm": {
          const ie = v.confirm;
          if (A.value?.status === "pending") {
            const ve = w.segments.filter((qe) => G.myLabels.includes(qe.speakerLabel) || Je(w, qe.speakerLabel) === C.value).length, Ve = A.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: A.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: Ve ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: ve }), desc: Ve || t.t("在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」"), actions: O("confirm", t.t("确认我的发言")) };
          }
          return A.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: ie.done, b: ie.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: ie.done, b: ie.total }), desc: G.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: B.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return G.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: v.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: O("approve", t.t("审核通过")) } : ee(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: ue }));
        case "finalized":
          return G.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: w.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: w.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: De ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : ee(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: ue }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: w.finalizedAt ? t.t("纪要于 {t} 定稿", { t: Pe(w.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return G.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: B.value === "plan" ? [] : O("goPlan", t.t("去指定")) } : ee(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: ue }));
        case "plan_confirm":
          return G.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: B.value === "plan" ? [] : O("goPlan", t.t("去确认方案")) } : ee(t.t("等待任务负责人 {name} 确认方案", { name: (w.plan?.ownerIds?.length ? w.plan.ownerIds : w.plan?.ownerId ? [w.plan.ownerId] : []).map((ie) => W(ie)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: v.tasks.length || w.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: B.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function Y() {
      const v = i.meetingId;
      try {
        const w = await ne("meeting.get", { id: v });
        if (v !== i.meetingId) return;
        o.value = w, m.value = "", w?.meeting?.status !== "processing" && (g.value = null);
      } catch (w) {
        m.value = se.errorMessage(w);
      }
    }
    function re() {
      Y(), d("changed");
    }
    let me = null;
    function ye() {
      me && clearTimeout(me), me = setTimeout(() => {
        me = null, Y();
      }, 300);
    }
    async function he(v) {
      if (!(!o.value || r.value)) {
        r.value = "exportAudio", m.value = "";
        try {
          const w = await ne("meeting.exportAudio", { id: o.value.meeting.id, ...v ? { fileId: v } : {} });
          w && a.success(t.t("已导出：{name}", { name: w.name }));
        } catch (w) {
          m.value = se.errorMessage(w), a.error(se.errorMessage(w));
        } finally {
          r.value = "";
        }
      }
    }
    async function Ee(v) {
      r.value = "approve", m.value = "", B.value = "minutes";
      try {
        const w = await ne("meeting.minutes.reorganize", { id: v });
        a.success(w?.note || t.t("纪要已重新整理，请核对后再审核通过")), await Y(), d("changed");
      } catch (w) {
        m.value = se.errorMessage(w), a.error(se.errorMessage(w));
      } finally {
        r.value = "";
      }
    }
    async function we(v) {
      if (v === "goPlan") {
        B.value = "plan";
        return;
      }
      if (v === "goTasks") {
        B.value = "tasks";
        return;
      }
      if (v === "openSpeakers") {
        de.value = !0;
        return;
      }
      if (v === "goConfirm") {
        Be("confirm");
        return;
      }
      if (!o.value || r.value) return;
      const w = o.value.meeting.id, G = o.value.my.confirmRev;
      if (v === "approve") {
        if (o.value.meeting.minutesStale) {
          const ue = await To();
          if (ue === null) return;
          if (ue === "reorganize") {
            await Ee(w);
            return;
          }
        } else if (!await He(t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) return;
      }
      if (!(v === "none" && !await He(t.t("确定无需生成任务？会议将直接结束。"))) && !(v === "reprocess" && !await He(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(v === "cancel" && !await He(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        r.value = v, m.value = "";
        try {
          v === "pick" ? await ne("meeting.pickFiles", { id: w }) && a.success(t.t("文件已上传，开始处理")) : v === "retry" ? await ne("meeting.retry", { id: w }) : v === "reprocess" ? (await ne("meeting.reprocess", { id: w }), a.success(t.t("已开始重新转写"))) : v === "cancel" ? (await ne("meeting.process.cancel", { id: w }), a.success(t.t("已取消处理"))) : v === "confirm" ? (await ne("meeting.confirm", { id: w, ...typeof G == "number" ? { rev: G } : {} }), a.success(t.t("已确认你的发言"))) : v === "approve" ? (await ne("meeting.review.approve", { id: w }), a.success(t.t("纪要已定稿，已通知参会人"))) : v === "generate" ? (await ne("meeting.decide", { id: w, decision: "generate" }), a.success(t.t("执行方案已生成，下一步指定任务负责人")), B.value = "plan") : v === "none" && await ne("meeting.decide", { id: w, decision: "none" }), await Y(), d("changed");
        } catch (ue) {
          if (m.value = se.errorMessage(ue), a.error(se.errorMessage(ue)), v === "confirm") {
            const De = se.errorMessage(ue);
            Y().then(() => {
              m.value = De;
            });
          }
        } finally {
          r.value = "";
        }
      }
    }
    async function ge(v, w) {
      if (!o.value || r.value) return;
      const G = W(v), ue = await c.prompt({
        title: w === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: w === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: G }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: G }),
        confirmLabel: w === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (ue !== null) {
        r.value = "proxy", m.value = "";
        try {
          await ne("meeting.confirm.proxy", { id: o.value.meeting.id, personId: v, mode: w, note: ue.trim() }), a.success(w === "skip" ? t.t("已跳过 {name}", { name: G }) : t.t("已代 {name} 确认", { name: G })), await Y(), d("changed");
        } catch (De) {
          m.value = se.errorMessage(De);
        } finally {
          r.value = "";
        }
      }
    }
    let Te = !1, Ie = !1;
    e.watch(() => i.focus?.seq, () => {
      const v = i.focus;
      if (!v) return;
      const w = ["minutes", "confirm", "files", "plan", "tasks"], G = (De) => De === "transcript" ? "confirm" : De && w.includes(De) ? De : null, ue = G(v.tab) ?? G(v.anchor);
      ue && (B.value = ue, Te = !0), v.anchor && !G(v.anchor) && (B.value = "confirm", Te = !0, u.value = v.anchor, p.value = v.seq);
    }, { immediate: !0 }), e.watch(o, (v) => {
      !v || Ie || (Ie = !0, !Te && (B.value = v.meeting.status === "pending_confirm" && A.value?.status === "pending" ? "confirm" : "minutes"));
    }), e.watch(() => i.meetingId, () => {
      Ie = !1, Te = !1;
    });
    function Be(v) {
      B.value = v, Te = !0;
    }
    e.watch(() => rn(o.value, C.value), (v) => {
      v && d("role", v);
    }, { immediate: !0 });
    let Se = null;
    e.watch(() => o.value?.meeting.status === "processing", (v) => {
      v && !Se && (Se = setInterval(() => {
        j.value = Date.now();
      }, 1e3)), !v && Se && (clearInterval(Se), Se = null);
    }, { immediate: !0 });
    let q = null;
    return e.onMounted(() => {
      Y(), q = Re((v) => {
        if (v?.type === "changed") {
          (v.scope === "all" || v.scope === "meeting" && (!v.id || v.id === i.meetingId)) && ye();
          return;
        }
        v?.type !== "process" || v.meetingId !== i.meetingId || (g.value = { stage: v.stage, progress: v.progress, text: v.text, at: Date.now() }, j.value = Date.now(), (v.stage === "done" || o.value && o.value.meeting.status !== "processing") && Y());
      });
    }), e.onBeforeUnmount(() => {
      q?.(), me && clearTimeout(me), Se && clearInterval(Se), y && clearInterval(y);
    }), s({ refresh: Y }), (v, w) => (e.openBlock(), e.createElementBlock("section", Rd, [
      m.value && !o.value ? (e.openBlock(), e.createElementBlock("p", qd, [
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
            onClick: Y
          },
          e.toDisplayString(v.$t("重试")),
          1
          /* TEXT */
        )
      ])) : o.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Hd, [
        w[9] || (w[9] = e.createElementVNode(
          "i",
          { class: "ri-loader-4-line spin" },
          null,
          -1
          /* CACHED */
        )),
        e.createTextVNode(
          e.toDisplayString(v.$t("正在加载会议…")),
          1
          /* TEXT */
        )
      ])),
      o.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） "),
          e.createElementVNode("div", Kd, [
            e.createElementVNode("div", Wd, [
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
              e.createElementVNode("ol", Gd, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(kl), (G, ue) => (e.openBlock(), e.createElementBlock("li", {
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
                  ], 10, Yd))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]),
            S.value.status === "processing" ? (e.openBlock(), e.createElementBlock("div", Jd, [
              e.createElementVNode("span", Qd, [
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
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(v.$t("处理中 · {stage} {p}%", { stage: e.unref(ot)[E.value], p: V.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("div", Xd, [
            e.createElementVNode("p", Zd, [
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
                e.toDisplayString(v.$t("主持人 {name}", { name: W(S.value.hostId) })),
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
              S.value.durationSec ? (e.openBlock(), e.createElementBlock(
                "span",
                xd,
                e.toDisplayString(e.unref(Ql)(S.value.durationSec)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 参会人（2026-12-02 从右栏挪到基本信息这一行）：主持人排第一、带圈；多了收成「+N」 "),
            e.createElementVNode("div", em, [
              e.createElementVNode("span", tm, [
                e.createTextVNode(
                  e.toDisplayString(v.$t("参会人 {n}", { n: S.value.attendeeIds.length })),
                  1
                  /* TEXT */
                ),
                ce.value ? (e.openBlock(), e.createElementBlock(
                  "small",
                  lm,
                  " · " + e.toDisplayString(ce.value),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", {
                class: "mm-avatars",
                role: "list",
                "aria-label": v.$t("参会人")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(Q.value, (G) => (e.openBlock(), e.createElementBlock("span", {
                    key: G,
                    role: "listitem",
                    class: e.normalizeClass(["mm-av sm", { host: G === S.value.hostId }]),
                    style: e.normalizeStyle({ background: e.unref(fe)(W(G)).color }),
                    title: G === S.value.hostId ? v.$t("{name}（主持人）", { name: W(G) }) : W(G)
                  }, e.toDisplayString(e.unref(fe)(W(G)).text), 15, am))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                oe.value.length ? (e.openBlock(), e.createElementBlock("span", {
                  key: 0,
                  role: "listitem",
                  class: "mm-av sm more",
                  title: oe.value.map((G) => W(G)).join(e.unref(t.t)("、")),
                  "data-test": "mm-meeting-attendees-more"
                }, "+" + e.toDisplayString(oe.value.length), 9, om)) : e.createCommentVNode("v-if", !0)
              ], 8, nm)
            ])
          ]),
          o.value.projectStatus !== "active" ? (e.openBlock(), e.createElementBlock("p", sm, [
            w[12] || (w[12] = e.createElementVNode(
              "i",
              { class: "ri-lock-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(o.value.projectStatus === "archived" ? v.$t("项目已归档，会议只读") : v.$t("项目结项中，会议只读")),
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
              e.createElementVNode("span", rm, [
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
              e.createElementVNode("div", im, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(L.value.title),
                  1
                  /* TEXT */
                ),
                L.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  cm,
                  e.toDisplayString(L.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              L.value.actions.length ? (e.openBlock(), e.createElementBlock("div", dm, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(L.value.actions, (G) => (e.openBlock(), e.createElementBlock("button", {
                    key: G.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", G.kind]),
                    disabled: !!r.value,
                    "data-test": `mm-action-${G.key}`,
                    onClick: (ue) => we(G.key)
                  }, [
                    r.value === G.key ? (e.openBlock(), e.createElementBlock("i", um)) : e.createCommentVNode("v-if", !0),
                    e.createTextVNode(
                      e.toDisplayString(G.label),
                      1
                      /* TEXT */
                    )
                  ], 10, mm))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 指认 / 更正发言人：从提示条右侧按钮打开的弹窗（不再内嵌在纪要内容里） "),
          de.value ? (e.openBlock(), e.createBlock(ur, {
            key: 2,
            detail: o.value,
            onChanged: re,
            onClose: w[0] || (w[0] = (G) => de.value = !1)
          }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
          ae.value ? (e.openBlock(), e.createElementBlock("p", pm, [
            w[13] || (w[13] = e.createElementVNode(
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
          D.value ? (e.openBlock(), e.createElementBlock("p", vm, [
            w[14] || (w[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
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
          F.value ? (e.openBlock(), e.createElementBlock("p", km, [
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
              e.toDisplayString(F.value),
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
              e.toDisplayString(v.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          b.value ? (e.openBlock(), e.createElementBlock("p", gm, [
            w[16] || (w[16] = e.createElementVNode(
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
          m.value ? (e.openBlock(), e.createElementBlock("p", ym, [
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
          e.createElementVNode("nav", fm, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(H.value, (G) => (e.openBlock(), e.createElementBlock("button", {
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
                  Nm,
                  e.toDisplayString(G.extra),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, $m))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", Em, [
            e.createElementVNode("div", Vm, [
              e.createCommentVNode(" 纪要内容 "),
              B.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  S.value.status === "pending_upload" || S.value.status === "processing" || S.value.status === "failed" ? (e.openBlock(), e.createBlock(ss, {
                    key: 0,
                    detail: o.value,
                    live: g.value,
                    now: j.value,
                    "wait-from": z.value,
                    onChanged: re,
                    onLog: w[2] || (w[2] = (G) => B.value = "files"),
                    onWait: w[3] || (w[3] = (G) => z.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  e.createCommentVNode(" 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） "),
                  S.value.segments.length || !["pending_upload", "processing", "failed"].includes(S.value.status) ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createVNode(Lr, {
                        detail: o.value,
                        wide: "",
                        onChanged: re
                      }, null, 8, ["detail"]),
                      e.createVNode(cl, {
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
                  e.createElementVNode("div", bm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(v.$t("确认进度")),
                      1
                      /* TEXT */
                    ),
                    ce.value ? (e.openBlock(), e.createElementBlock(
                      "span",
                      hm,
                      e.toDisplayString(ce.value),
                      1
                      /* TEXT */
                    )) : e.createCommentVNode("v-if", !0)
                  ]),
                  S.value.confirmations.length ? (e.openBlock(), e.createElementBlock("div", Bm, [
                    e.createElementVNode("table", Sm, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("发言人")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("部门")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            wm,
                            e.toDisplayString(v.$t("发言段数")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("状态")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("确认时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("催办")),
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
                              e.createElementVNode("span", Cm, [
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
                                Tm,
                                e.toDisplayString(v.$t("已离职")),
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
                              Im,
                              e.toDisplayString(k(G.personId)),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("td", null, [
                              G.status === "confirmed" && G.proxy ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "ss-chip ok",
                                title: v.$t("{name} 于 {t} 操作", { name: W(G.proxy.by), t: e.unref(Pe)(G.proxy.at) })
                              }, e.toDisplayString(G.proxy.mode === "skip" ? v.$t("已跳过（离职）") : v.$t("主持人代确认")), 9, Mm)) : G.status === "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Am,
                                e.toDisplayString(v.$t("已确认")),
                                1
                                /* TEXT */
                              )) : G.returnedAt ? (e.openBlock(), e.createElementBlock("span", {
                                key: 2,
                                class: "ss-chip bad",
                                title: G.returnNote || ""
                              }, e.toDisplayString(v.$t("被退回")), 9, zm)) : (e.openBlock(), e.createElementBlock(
                                "span",
                                jm,
                                e.toDisplayString(v.$t("未确认")),
                                1
                                /* TEXT */
                              )),
                              G.returnedAt && G.returnNote && G.status !== "confirmed" ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Lm,
                                e.toDisplayString(G.returnNote),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              G.proxy?.note ? (e.openBlock(), e.createElementBlock(
                                "small",
                                Fm,
                                e.toDisplayString(G.proxy.note),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              U(G) ? (e.openBlock(), e.createElementBlock("span", Om, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!r.value,
                                  "data-test": `mm-proxy-confirm-${G.personId}`,
                                  onClick: (ue) => ge(G.personId, "confirm")
                                }, e.toDisplayString(v.$t("代为确认")), 9, Pm),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!r.value,
                                  "data-test": `mm-proxy-skip-${G.personId}`,
                                  onClick: (ue) => ge(G.personId, "skip")
                                }, e.toDisplayString(v.$t("跳过")), 9, Um)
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
                              e.toDisplayString(G.remindedAt ? v.$t("已催办 {t}", { t: e.unref(Pe)(G.remindedAt) }) : "-"),
                              1
                              /* TEXT */
                            )
                          ], 8, Dm))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    _m,
                    e.toDisplayString(v.$t("转写和发言人识别完成后，这里显示每位发言人的确认状态")),
                    1
                    /* TEXT */
                  )),
                  S.value.confirmations.length ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Rm,
                    e.toDisplayString(v.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: M.value })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("div", qm, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(v.$t("发言")),
                      1
                      /* TEXT */
                    )
                  ]),
                  S.value.segments.length ? (e.openBlock(), e.createBlock(cl, {
                    key: 4,
                    view: "speeches",
                    detail: o.value,
                    anchor: u.value,
                    "anchor-seq": p.value,
                    onChanged: re
                  }, null, 8, ["detail", "anchor", "anchor-seq"])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Hm,
                    e.toDisplayString(v.$t("还没有转写内容")),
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
                  e.createElementVNode("div", Km, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(v.$t("上传的文件")),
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
                      onClick: w[4] || (w[4] = (G) => we("pick"))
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
                        e.toDisplayString(v.$t("上传文件")),
                        1
                        /* TEXT */
                      )
                    ], 8, Wm)) : e.createCommentVNode("v-if", !0),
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
                        e.toDisplayString(v.$t("导出录音")),
                        1
                        /* TEXT */
                      )
                    ], 8, Gm)) : e.createCommentVNode("v-if", !0),
                    J.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 2,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!r.value,
                      "data-test": "mm-reprocess",
                      title: v.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: w[6] || (w[6] = (G) => we("reprocess"))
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
                        e.toDisplayString(v.$t("用当前模型重新转写")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ym)) : e.createCommentVNode("v-if", !0)
                  ]),
                  S.value.files.length ? (e.openBlock(), e.createElementBlock("div", Qm, [
                    e.createElementVNode("table", Xm, [
                      e.createElementVNode("thead", null, [
                        e.createElementVNode("tr", null, [
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("文件")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("类型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            Zm,
                            e.toDisplayString(v.$t("大小")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("上传时间")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "th",
                            null,
                            e.toDisplayString(v.$t("操作")),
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
                              e.toDisplayString(e.unref(xt)[G.kind] || G.kind),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "td",
                              xm,
                              e.toDisplayString(e.unref(Jl)(G.size)),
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
                              }, e.toDisplayString(v.$t("导出")), 9, eu)) : (e.openBlock(), e.createElementBlock("span", tu, "-"))
                            ])
                          ]))),
                          128
                          /* KEYED_FRAGMENT */
                        ))
                      ])
                    ])
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    Jm,
                    e.toDisplayString(v.$t("还没有上传文件")),
                    1
                    /* TEXT */
                  )),
                  e.createElementVNode("div", lu, [
                    e.createElementVNode(
                      "b",
                      null,
                      e.toDisplayString(v.$t("处理记录")),
                      1
                      /* TEXT */
                    ),
                    S.value.process ? (e.openBlock(), e.createElementBlock("span", nu, [
                      e.createTextVNode(
                        e.toDisplayString(v.$t("{stage} · {p}%", { stage: e.unref(ot)[S.value.process.stage], p: Math.round(S.value.process.progress || 0) })),
                        1
                        /* TEXT */
                      ),
                      S.value.process.finishedAt ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createTextVNode(
                            " · " + e.toDisplayString(v.$t("完成于 {t}", { t: e.unref(Pe)(S.value.process.finishedAt) })),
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
                      onClick: w[7] || (w[7] = (G) => we("retry"))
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
                        e.toDisplayString(v.$t("重试")),
                        1
                        /* TEXT */
                      )
                    ], 8, au)) : e.createCommentVNode("v-if", !0)
                  ]),
                  S.value.process?.error ? (e.openBlock(), e.createElementBlock("p", ou, [
                    w[20] || (w[20] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(be)(S.value.process.error, v.$t("处理失败"))),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0),
                  S.value.process?.log?.length ? (e.openBlock(), e.createElementBlock("ol", ru, [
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
                    su,
                    e.toDisplayString(v.$t("还没有处理记录")),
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
                  e.createVNode(Ud, {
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
                  o.value.tasks.length ? (e.openBlock(), e.createElementBlock("ul", cu, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o.value.tasks, (G) => (e.openBlock(), e.createElementBlock("li", {
                        key: G.id,
                        onClick: (ue) => e.unref(Ce)({ kind: "task", id: G.id })
                      }, [
                        e.createElementVNode("div", mu, [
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
                            e.toDisplayString(G.deptName) + " · " + e.toDisplayString(G.assigneeName) + " · " + e.toDisplayString(v.$t("截止 {d}", { d: G.due })),
                            1
                            /* TEXT */
                          )
                        ]),
                        e.createElementVNode("span", uu, [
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
                          pu,
                          e.toDisplayString(Math.round(G.percent || 0)) + "%",
                          1
                          /* TEXT */
                        ),
                        G.overdue ? (e.openBlock(), e.createElementBlock(
                          "span",
                          vu,
                          e.toDisplayString(v.$t("逾期 {n} 天", { n: G.overdueDays })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["ss-chip", x(G)])
                          },
                          e.toDisplayString(e.unref(gl)(G.objection) || e.unref(st)[G.status]),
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
                      ], 8, du))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : (e.openBlock(), e.createElementBlock(
                    "p",
                    iu,
                    e.toDisplayString(v.$t("这场会议还没有派发任务")),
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
}), gu = /* @__PURE__ */ pe(ku, [["__scopeId", "data-v-6d1a258d"]]), yu = ["aria-label"], fu = { class: "mm-cd" }, $u = { class: "mm-cd__head" }, Nu = ["title"], Eu = { class: "mm-cd__body" }, Vu = {
  key: 0,
  class: "ss-note danger"
}, bu = {
  key: 1,
  class: "ss-note warn"
}, hu = { class: "ss-field" }, _u = { value: "" }, Bu = ["value"], Su = { class: "ss-field" }, wu = ["placeholder"], Du = { class: "mm-cd__row" }, Cu = { class: "ss-field" }, Tu = { class: "ss-field" }, Iu = {
  class: "mm-cd__seg",
  role: "radiogroup"
}, Mu = ["aria-checked", "data-test", "onClick"], Au = { class: "ss-field" }, zu = { class: "ss-muted" }, ju = { class: "ss-field" }, Lu = { class: "ss-muted" }, Fu = {
  key: 0,
  class: "mm-cd__chips"
}, Ou = ["title", "onClick"], Pu = { class: "mm-cd__picker" }, Uu = { class: "mm-cd__search" }, Ru = ["placeholder"], qu = { class: "mm-cd__groups" }, Hu = { class: "mm-cd__ghead" }, Ku = ["onClick"], Wu = ["data-test"], Gu = ["checked", "disabled", "onChange"], Yu = {
  key: 0,
  class: "mm-cd__none"
}, Ju = { class: "ss-muted" }, Qu = {
  key: 2,
  class: "ss-note danger"
}, Xu = { class: "mm-cd__foot" }, Zu = { class: "ss-muted" }, xu = ["disabled"], ep = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = ["offline", "tencent", "zoom"], a = $e.useNotificationStore(), c = e.ref([]), o = e.ref({ depts: [], people: [] }), m = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(!1), y = e.ref(""), b = e.ref(/* @__PURE__ */ new Set());
    function B() {
      const h = /* @__PURE__ */ new Date();
      return h.setMinutes(0, 0, 0), h.setHours(h.getHours() + 1), h.getTime();
    }
    const u = e.reactive({
      projectId: n.projectId || "",
      title: "",
      time: Gl(B()),
      source: "offline",
      hostId: ke.value?.me?.person?.id || ""
    }), p = e.computed(() => $l(o.value, y.value)), g = e.computed(() => {
      const h = new Set(b.value);
      return u.hostId && h.add(u.hostId), o.value.people.filter(($) => h.has($.id));
    }), j = e.computed(() => g.value.length);
    function z(h) {
      if (h === u.hostId) return;
      const $ = new Set(b.value);
      $.has(h) ? $.delete(h) : $.add(h), b.value = $;
    }
    function S(h) {
      const $ = new Set(b.value), E = h.every((V) => $.has(V.id));
      for (const V of h)
        V.id !== u.hostId && (E ? $.delete(V.id) : $.add(V.id));
      b.value = $;
    }
    function C() {
      f.value || i("close");
    }
    function M(h) {
      h.key === "Escape" && C();
    }
    async function R() {
      if (f.value) return;
      N.value = "";
      const h = Yl(u.time);
      if (!u.projectId) {
        N.value = t.t("请选择所属项目");
        return;
      }
      if (!u.title.trim()) {
        N.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(h)) {
        N.value = t.t("请填写会议时间");
        return;
      }
      if (!u.hostId) {
        N.value = t.t("请选择主持人");
        return;
      }
      const $ = [.../* @__PURE__ */ new Set([u.hostId, ...b.value])];
      if ($.length < 2) {
        N.value = t.t("请至少再选一位参会人");
        return;
      }
      f.value = !0;
      try {
        const E = await ne("meeting.create", {
          projectId: u.projectId,
          title: u.title.trim(),
          time: h,
          source: u.source,
          hostId: u.hostId,
          attendeeIds: $
        });
        a.success(t.t("会议已创建，下一步上传会议文件")), i("created", E.id);
      } catch (E) {
        N.value = se.errorMessage(E);
      } finally {
        f.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", M);
      try {
        const [h, $] = await Promise.all([
          ne("project.list", { status: "active" }),
          Qe()
        ]);
        c.value = (Array.isArray(h) ? h : []).filter((E) => !E.status || E.status === "active"), o.value = $, !u.projectId && c.value.length === 1 && (u.projectId = c.value[0].id);
      } catch (h) {
        r.value = se.errorMessage(h);
      } finally {
        m.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", M)), (h, $) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": h.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(C, ["self"])
      }, [
        e.createElementVNode("section", fu, [
          e.createElementVNode("header", $u, [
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
              onClick: C
            }, [...$[5] || ($[5] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Nu)
          ]),
          e.createElementVNode("div", Eu, [
            r.value ? (e.openBlock(), e.createElementBlock("p", Vu, [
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
            ])) : m.value && !c.value.length ? (e.openBlock(), e.createElementBlock("p", bu, [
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
            e.createElementVNode("label", hu, [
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
                  "onUpdate:modelValue": $[0] || ($[0] = (E) => u.projectId = E),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    _u,
                    e.toDisplayString(h.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(c.value, (E) => (e.openBlock(), e.createElementBlock("option", {
                      key: E.id,
                      value: E.id
                    }, e.toDisplayString(E.name), 9, Bu))),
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
            e.createElementVNode("label", Su, [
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
                "onUpdate:modelValue": $[1] || ($[1] = (E) => u.title = E),
                type: "text",
                maxlength: "80",
                placeholder: h.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, wu), [
                [e.vModelText, u.title]
              ])
            ]),
            e.createElementVNode("div", Du, [
              e.createElementVNode("label", Cu, [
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
                    "onUpdate:modelValue": $[2] || ($[2] = (E) => u.time = E),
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
              e.createElementVNode("div", Tu, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(h.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Iu, [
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
                      onClick: (V) => u.source = E
                    }, e.toDisplayString(e.unref(Lt)[E]), 11, Mu)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", Au, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(h.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  zu,
                  e.toDisplayString(h.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(vt, {
                modelValue: u.hostId,
                "onUpdate:modelValue": $[3] || ($[3] = (E) => u.hostId = E),
                people: o.value,
                "aria-label": h.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", ju, [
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
                  Lu,
                  e.toDisplayString(h.$t("已选 {n} 人（主持人自动参会）", { n: j.value })),
                  1
                  /* TEXT */
                )
              ]),
              g.value.length ? (e.openBlock(), e.createElementBlock("div", Fu, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(g.value, (E) => (e.openBlock(), e.createElementBlock("span", {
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
                      title: h.$t("移除"),
                      onClick: (V) => z(E.id)
                    }, [...$[12] || ($[12] = [
                      e.createElementVNode(
                        "i",
                        { class: "ri-close-line" },
                        null,
                        -1
                        /* CACHED */
                      )
                    ])], 8, Ou)) : e.createCommentVNode("v-if", !0)
                  ]))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Pu, [
                e.createElementVNode("label", Uu, [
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
                    "onUpdate:modelValue": $[4] || ($[4] = (E) => y.value = E),
                    type: "search",
                    placeholder: h.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, Ru), [
                    [e.vModelText, y.value]
                  ])
                ]),
                e.createElementVNode("div", qu, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p.value, (E) => (e.openBlock(), e.createElementBlock("div", {
                      key: E.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", Hu, [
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
                          onClick: (V) => S(E.people)
                        }, e.toDisplayString(E.people.every((V) => b.value.has(V.id)) ? h.$t("取消全选") : h.$t("全选")), 9, Ku)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(E.people, (V) => (e.openBlock(), e.createElementBlock("label", {
                          key: V.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${V.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: b.value.has(V.id) || V.id === u.hostId,
                            disabled: V.id === u.hostId,
                            onChange: (A) => z(V.id)
                          }, null, 40, Gu),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(fe)(V.name).color })
                            },
                            e.toDisplayString(e.unref(fe)(V.name).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(V.name),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "small",
                            null,
                            e.toDisplayString(V.title || ""),
                            1
                            /* TEXT */
                          )
                        ], 8, Wu))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  m.value && !p.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Yu,
                    e.toDisplayString(y.value.trim() ? h.$t("没有找到这个人") : h.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Ju, [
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
            N.value ? (e.openBlock(), e.createElementBlock("p", Qu, [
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
          e.createElementVNode("footer", Xu, [
            e.createElementVNode(
              "span",
              Zu,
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
                onClick: C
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
            ], 8, xu)
          ])
        ])
      ], 8, yu)
    ]));
  }
}), tp = /* @__PURE__ */ pe(ep, [["__scopeId", "data-v-020d76f8"]]), lp = {
  class: "mm-meetings",
  "data-test": "mm-meetings"
}, np = { class: "mm-meetings__head" }, ap = { class: "mm-search" }, op = ["placeholder"], sp = {
  key: 0,
  class: "ss-note danger"
}, rp = {
  class: "mm-mlist",
  "data-test": "mm-meeting-list-pane"
}, ip = { class: "mm-chips" }, cp = ["data-test", "onClick"], dp = {
  key: 0,
  class: "mm-mlist__state"
}, mp = {
  key: 1,
  class: "mm-mlist__empty"
}, up = {
  key: 0,
  class: "mm-mlist__group"
}, pp = ["data-test", "onClick", "onKeydown"], vp = { class: "mm-mcard__title" }, kp = { class: "mm-mcard__name" }, gp = ["title"], yp = ["disabled", "title", "aria-label", "data-test", "onClick"], fp = { class: "mm-mcard__meta" }, $p = {
  key: 1,
  class: "mm-placeholder"
}, Np = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], d = n, a = $e.useNotificationStore(), c = e.ref("all"), o = e.ref(""), m = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(!1), y = e.ref(zt.value), b = e.ref(null), B = e.ref(null), u = e.reactive({ all: [], todo: [], processing: [], final: [] }), p = e.ref(null), { paneStyle: g } = Nl(p), j = e.computed(() => ({ all: u.all.length, todo: u.todo.length, processing: u.processing.length, final: u.final.length })), z = e.computed(() => u[c.value]), S = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: z.value.filter((J) => J.needsMe) },
      { key: "other", title: t.t("其他"), items: z.value.filter((J) => !J.needsMe) }
    ]);
    let C = 0, M = "";
    async function R() {
      const J = ++C;
      m.value = !0;
      try {
        const W = o.value.trim(), I = await Promise.all(i.map((Q) => ne("meeting.list", { filter: Q.key, ...W ? { q: W } : {} })));
        if (J !== C) return;
        i.forEach((Q, oe) => {
          u[Q.key] = Array.isArray(I[oe]) ? I[oe] : [];
        }), N.value = "";
        const _ = !u.all.some((Q) => Q.id === y.value) && !W && y.value !== M;
        if (!y.value || _) {
          const Q = u.all.find((oe) => oe.needsMe) || u.all[0];
          Q ? $(Q.id) : y.value = "";
        }
      } catch (W) {
        J === C && (N.value = se.errorMessage(W));
      } finally {
        J === C && (m.value = !1);
      }
    }
    async function h() {
      await Promise.all([R(), B.value?.refresh?.()]);
    }
    function $(J) {
      J !== y.value && (b.value = null), y.value = J, zt.value = J;
    }
    e.watch(y, (J) => {
      J || d("role", "");
    });
    function E(J) {
      f.value = !1, c.value = "all", o.value = "", $(J), R();
    }
    async function V(J) {
      if (r.value) return;
      const W = J.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: J.title, n: J.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: J.title });
      if (await He(W, { danger: !0, okText: t.t("删除") })) {
        r.value = J.id;
        try {
          await ne("meeting.delete", { id: J.id }), y.value === J.id && (y.value = "", zt.value = ""), M === J.id && (M = ""), a.success(t.t("已删除会议")), await Promise.all([R(), _e().catch(() => {
          })]);
        } catch (I) {
          const _ = se.errorMessage(I);
          N.value = _, a.error(_);
        } finally {
          r.value = "";
        }
      }
    }
    function A() {
      const J = Oe.value;
      J.tab !== "meetings" || !J.link || J.link.kind !== "meeting" && J.link.kind !== "meeting_plan" || (u.all.some((W) => W.id === J.link.id) || (c.value = "all", o.value = ""), M = J.link.id, $(J.link.id), b.value = { tab: J.link.kind === "meeting_plan" ? "plan" : void 0, anchor: J.link.anchor, seq: J.seq });
    }
    e.watch(() => Oe.value.seq, A);
    let K = null;
    return e.watch(o, () => {
      K && clearTimeout(K), K = setTimeout(() => {
        K = null, R();
      }, 250);
    }), e.onMounted(() => {
      A(), Zt.value && (Zt.value = !1, f.value = !0), R();
    }), e.onBeforeUnmount(() => {
      K && clearTimeout(K);
    }), s({ refresh: h }), (J, W) => (e.openBlock(), e.createElementBlock("div", lp, [
      e.createElementVNode("header", np, [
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
        e.createElementVNode("label", ap, [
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
            "onUpdate:modelValue": W[0] || (W[0] = (I) => o.value = I),
            type: "search",
            placeholder: J.$t("搜索会议、项目"),
            "data-test": "mm-meeting-search"
          }, null, 8, op), [
            [e.vModelText, o.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "mm-btn primary",
          "data-test": "mm-meeting-create",
          onClick: W[1] || (W[1] = (I) => f.value = !0)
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
      N.value ? (e.openBlock(), e.createElementBlock("p", sp, [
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
          style: e.normalizeStyle(e.unref(g))
        },
        [
          e.createElementVNode("aside", rp, [
            e.createElementVNode("div", ip, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (I) => e.createElementVNode("button", {
                  key: I.key,
                  type: "button",
                  class: e.normalizeClass(["mm-chip", { on: c.value === I.key }]),
                  "data-test": `mm-meeting-filter-${I.key}`,
                  onClick: (_) => c.value = I.key
                }, [
                  e.createTextVNode(
                    e.toDisplayString(I.title) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(j.value[I.key]),
                    1
                    /* TEXT */
                  )
                ], 10, cp)),
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            m.value && !u.all.length ? (e.openBlock(), e.createElementBlock("p", dp, [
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
              e.renderList(S.value, (I) => (e.openBlock(), e.createElementBlock(
                e.Fragment,
                {
                  key: I.key
                },
                [
                  I.items.length ? (e.openBlock(), e.createElementBlock("div", up, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(I.title),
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
                    e.renderList(I.items, (_) => (e.openBlock(), e.createElementBlock("div", {
                      key: _.id,
                      role: "button",
                      tabindex: "0",
                      class: e.normalizeClass(["mm-mcard", { on: _.id === y.value }]),
                      "data-test": `mm-meeting-${_.id}`,
                      onClick: (Q) => $(_.id),
                      onKeydown: [
                        e.withKeys(e.withModifiers((Q) => $(_.id), ["self"]), ["enter"]),
                        e.withKeys(e.withModifiers((Q) => $(_.id), ["self", "prevent"]), ["space"])
                      ]
                    }, [
                      e.createElementVNode("span", vp, [
                        e.createElementVNode(
                          "span",
                          kp,
                          e.toDisplayString(_.title),
                          1
                          /* TEXT */
                        ),
                        _.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "mm-mcard__dot",
                          title: J.$t("需要我处理")
                        }, null, 8, gp)) : e.createCommentVNode("v-if", !0),
                        _.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-mcard__del",
                          disabled: r.value === _.id,
                          title: J.$t("删除会议"),
                          "aria-label": J.$t("删除会议"),
                          "data-test": `mm-meeting-delete-${_.id}`,
                          onClick: e.withModifiers((Q) => V(_), ["stop"])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(r.value === _.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, yp)) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("span", fp, [
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(_.projectName) + " · " + e.toDisplayString(e.unref(Et)(_.time)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "span",
                          {
                            class: e.normalizeClass(["mm-tag", e.unref(_t)[_.status]])
                          },
                          e.toDisplayString(_.confirmText || e.unref(It)[_.status]),
                          3
                          /* TEXT, CLASS */
                        )
                      ])
                    ], 42, pp))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ],
                64
                /* STABLE_FRAGMENT */
              ))),
              128
              /* KEYED_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock("div", mp, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(o.value.trim() ? J.$t("没有找到匹配的会议") : c.value === "all" ? J.$t("还没有参加过会议") : J.$t("这个筛选下没有会议")),
                1
                /* TEXT */
              ),
              c.value === "all" && !o.value.trim() ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: W[2] || (W[2] = (I) => f.value = !0)
                },
                e.toDisplayString(J.$t("新建会议")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]))
          ]),
          y.value ? (e.openBlock(), e.createBlock(gu, {
            key: y.value,
            ref_key: "detailRef",
            ref: B,
            class: "mm-meetings__detail",
            "meeting-id": y.value,
            focus: b.value,
            onChanged: R,
            onRole: W[3] || (W[3] = (I) => d("role", I))
          }, null, 8, ["meeting-id", "focus"])) : (e.openBlock(), e.createElementBlock("section", $p, [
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
              e.toDisplayString(u.all.length ? J.$t("选择左侧的会议查看详情") : J.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
              1
              /* TEXT */
            )
          ]))
        ],
        4
        /* STYLE */
      ),
      f.value ? (e.openBlock(), e.createBlock(tp, {
        key: 1,
        onClose: W[4] || (W[4] = (I) => f.value = !1),
        onCreated: E
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Ep = /* @__PURE__ */ pe(Np, [["__scopeId", "data-v-b1d5d294"]]), Vp = ["title"], bp = { class: "mm-pc__name" }, hp = { class: "mm-pc__dept" }, _p = /* @__PURE__ */ e.defineComponent({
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
        bp,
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
            hp,
            e.toDisplayString(l.dept),
            1
            /* TEXT */
          )
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Vp));
  }
}), rt = /* @__PURE__ */ pe(_p, [["__scopeId", "data-v-4f4c03f2"]]), Bp = {
  class: "mm-tt__head",
  "data-test": "mm-tt-head"
}, Sp = { key: 0 }, wp = {
  key: 0,
  class: "mm-tt__empty"
}, Dp = { class: "mm-tt__title" }, Cp = { key: 0 }, Tp = { class: "mm-tt__prog" }, Ip = {
  key: 0,
  class: "mm-tt__ops"
}, Mp = ["data-test", "onClick"], Ap = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, d = e.computed(() => Hr(n.tasks));
    return (a, c) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        class: e.normalizeClass(["mm-tt", { ops: l.actions }])
      },
      [
        e.createCommentVNode(" 表头：各列可由调用方放筛选（任务页：任务名称 / 部门负责人 / 截止 / 状态） "),
        e.createElementVNode("div", Bp, [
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
            Sp,
            e.toDisplayString(a.$t("操作")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        d.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "p",
          wp,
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
              e.createElementVNode("span", Dp, [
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
                    e.toDisplayString(e.unref(qt)(o.due)) + " ",
                    1
                    /* TEXT */
                  ),
                  o.overdue && o.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    "small",
                    Cp,
                    e.toDisplayString(a.$t("逾期 {n} 天", { n: o.overdueDays })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ],
                2
                /* CLASS */
              ),
              e.createElementVNode("span", Tp, [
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
                  e.toDisplayString(e.unref(St)(o)),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              l.actions ? (e.openBlock(), e.createElementBlock("span", Ip, [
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
                ], 8, Mp)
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
}), zp = /* @__PURE__ */ pe(Ap, [["__scopeId", "data-v-6cb6c005"]]), jp = ["disabled", "aria-expanded", "aria-label", "title", "data-test"], Lp = { class: "mm-fm__k" }, Fp = { class: "mm-fm__v" }, Op = { class: "mm-fm__k" }, Pp = ["data-test"], Up = ["aria-label", "dir", "data-test"], Rp = {
  key: 0,
  class: "mm-fm-pop__search"
}, qp = ["placeholder", "aria-label", "data-test"], Hp = ["aria-label"], Kp = { key: 0 }, Wp = ["aria-selected", "data-test"], Gp = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Yp = ["aria-selected", "title", "data-test", "onClick"], Jp = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Qp = {
  key: 1,
  class: "mm-fm-pop__none"
}, Xp = 8, ft = 6, et = 8, Zp = /* @__PURE__ */ e.defineComponent({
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
    const i = l, d = n, a = e.ref(!1), c = e.ref(""), o = e.ref(null), m = e.ref(null), r = e.ref(null), N = e.ref("ltr"), f = e.computed(() => i.options ? i.options.find((V) => V.id === i.modelValue) : void 0), y = e.computed(() => i.active !== void 0 ? i.active : !!i.modelValue), b = e.computed(() => i.options ? i.modelValue ? f.value?.label ?? i.modelValue : i.allText || t.t("全部") : i.value || i.allText || t.t("全部")), B = e.computed(() => y.value ? t.t("{label}：{value}", { label: i.label, value: b.value }) : i.label), u = e.computed(() => {
      const V = i.options ?? [], A = c.value.trim();
      return A ? V.filter((K) => Vl(K.label, A)) : V;
    }), p = e.computed(() => r.value ? { top: `${r.value.top}px`, left: `${r.value.left}px`, maxHeight: `${r.value.maxH}px` } : { visibility: "hidden", top: "0px", left: "0px" });
    function g() {
      const V = o.value, A = m.value;
      if (!V || !A) return;
      const K = V.getBoundingClientRect(), J = window.innerWidth, W = window.innerHeight, I = A.offsetWidth, _ = A.scrollHeight;
      let oe = N.value === "rtl" ? K.right - I : K.left;
      oe = Math.min(Math.max(et, oe), Math.max(et, J - I - et));
      const ce = W - K.bottom - ft - et, U = K.top - ft - et, F = _ > ce && U > ce, D = Math.max(120, F ? U : ce), ae = F ? Math.max(et, K.top - ft - Math.min(_, D)) : K.bottom + ft;
      r.value = { top: Math.round(ae), left: Math.round(oe), maxH: Math.floor(D) };
    }
    function j() {
      const V = m.value;
      if (!V) return;
      V.querySelector('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: !0 });
    }
    async function z() {
      a.value || i.disabled || (N.value = o.value?.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(o.value ?? document.body).direction === "rtl" ? "rtl" : "ltr", c.value = "", r.value = null, a.value = !0, d("open"), await e.nextTick(), g(), await e.nextTick(), j(), document.addEventListener("mousedown", M, !0), document.addEventListener("keydown", R, !0), window.addEventListener("resize", g), window.addEventListener("scroll", h, !0));
    }
    function S(V = !0) {
      a.value && (a.value = !1, r.value = null, document.removeEventListener("mousedown", M, !0), document.removeEventListener("keydown", R, !0), window.removeEventListener("resize", g), window.removeEventListener("scroll", h, !0), d("close"), V && o.value?.focus({ preventScroll: !0 }));
    }
    function C() {
      a.value ? S() : z();
    }
    function M(V) {
      const A = V.target;
      A && (m.value?.contains(A) || o.value?.contains(A)) || S(!1);
    }
    function R(V) {
      V.key !== "Escape" || !a.value || (V.preventDefault(), V.stopPropagation(), S());
    }
    function h(V) {
      const A = V.target;
      A && m.value?.contains(A) || g();
    }
    function $(V) {
      d("update:modelValue", V), S();
    }
    function E(V) {
      if (V.key === "Escape") {
        V.preventDefault(), V.stopPropagation(), S();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(V.key)) return;
      const A = [...m.value?.querySelectorAll('[role="option"]') ?? []];
      if (!A.length || V.target?.tagName === "INPUT" && (V.key === "Home" || V.key === "End")) return;
      V.preventDefault();
      const J = A.indexOf(document.activeElement), W = V.key === "Home" ? 0 : V.key === "End" ? A.length - 1 : V.key === "ArrowDown" ? J < 0 ? 0 : Math.min(A.length - 1, J + 1) : J <= 0 ? 0 : J - 1;
      A[W]?.focus();
    }
    return e.watch([u, () => i.value], () => {
      a.value && e.nextTick(g);
    }), e.watch(() => i.disabled, (V) => {
      V && S(!1);
    }), e.onBeforeUnmount(() => S(!1)), s({ close: S, show: z }), (V, A) => (e.openBlock(), e.createElementBlock(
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
          onClick: C
        }, [
          l.variant === "chip" ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode(
                "span",
                Lp,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Fp,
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
                Op,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              y.value ? (e.openBlock(), e.createElementBlock("span", {
                key: 0,
                class: "mm-fm__badge",
                "data-test": `${l.dataTest}-value`
              }, e.toDisplayString(b.value), 9, Pp)) : e.createCommentVNode("v-if", !0),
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
        ], 8, jp),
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
                l.options.length > Xp ? (e.openBlock(), e.createElementBlock("label", Rp, [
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
                    placeholder: V.$t("搜索"),
                    "aria-label": V.$t("搜索"),
                    "data-test": `${l.dataTest}-search`
                  }, null, 8, qp), [
                    [e.vModelText, c.value]
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  class: "mm-fm-pop__list",
                  role: "listbox",
                  "aria-label": l.label
                }, [
                  c.value.trim() ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("li", Kp, [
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
                        e.toDisplayString(l.allText || V.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      l.modelValue ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", Gp))
                    ], 10, Wp)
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
                        l.modelValue === K.id ? (e.openBlock(), e.createElementBlock("i", Jp)) : e.createCommentVNode("v-if", !0)
                      ], 10, Yp)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, Hp),
                c.value.trim() && !u.value.length ? (e.openBlock(), e.createElementBlock(
                  "p",
                  Qp,
                  e.toDisplayString(V.$t("没有匹配的选项")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.renderSlot(V.$slots, "default", {
              key: 1,
              close: S
            }, void 0, !0)
          ], 44, Up)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), Ge = /* @__PURE__ */ pe(Zp, [["__scopeId", "data-v-76f85d7e"]]), xp = {
  class: "mm-ob",
  "data-test": "mm-objection-panel"
}, ev = {
  key: 0,
  class: "ss-note danger"
}, tv = { class: "mm-ob__title" }, lv = { class: "ss-chip" }, nv = { class: "mm-ob__sides" }, av = {
  class: "mm-ob__side raiser",
  "data-test": "mm-ob-raiser"
}, ov = {
  key: 0,
  class: "strong"
}, sv = {
  class: "mm-ob__side owner",
  "data-test": "mm-ob-owner"
}, rv = {
  key: 0,
  class: "strong"
}, iv = {
  key: 1,
  class: "muted"
}, cv = { key: 2 }, dv = {
  key: 0,
  class: "mm-ob__box",
  "data-test": "mm-ob-review"
}, mv = { class: "sub" }, uv = { class: "mm-ob__btns" }, pv = ["disabled"], vv = ["disabled"], kv = ["disabled"], gv = {
  key: 1,
  class: "mm-ob__box",
  "data-test": "mm-ob-reply"
}, yv = { class: "sub" }, fv = { class: "mm-ob__btns" }, $v = ["disabled"], Nv = ["disabled"], Ev = {
  key: 2,
  class: "mm-ob__box",
  "data-test": "mm-ob-arbitrate"
}, Vv = { class: "sub" }, bv = { class: "mm-ob__btns" }, hv = ["disabled"], _v = ["disabled"], Bv = ["disabled"], Sv = {
  key: 3,
  class: "ss-note info"
}, wv = {
  key: 4,
  class: "mm-ob__form",
  "data-test": "mm-ob-form"
}, Dv = { class: "ss-muted" }, Cv = { class: "ss-field" }, Tv = { class: "ss-field" }, Iv = { class: "ss-field" }, Mv = { class: "ss-field" }, Av = ["placeholder"], zv = { class: "ss-actions" }, jv = ["disabled"], Lv = {
  key: 2,
  class: "ss-empty"
}, Fv = {
  key: 3,
  class: "mm-ob__hist"
}, Ov = { class: "ss-chip" }, Pv = { class: "mm-ob__log" }, Uv = {
  key: 0,
  class: "ss-muted"
}, Rv = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, qv = /* @__PURE__ */ e.defineComponent({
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
    }, a = Me.useDialog(), c = $e.useNotificationStore(), o = e.ref(!1), m = e.ref(""), r = e.ref(""), N = e.ref(""), f = e.reactive({ title: "", standard: "", due: "" }), y = e.computed(() => Ze(n.task) ? n.task.objection : null), b = e.computed(() => Pt(n.names, y.value?.raisedBy, n.task.assigneeName)), B = e.computed(() => {
      const h = y.value?.review;
      return h ? h.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), u = e.computed(() => !!(n.can.review || n.can.reply || n.can.escalate || n.can.arbitrate)), p = e.computed(() => {
      const h = y.value?.stage;
      return h === "review" ? t.t("等待任务负责人 {name} 复核", { name: n.task.ownerName }) : h === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: b.value }) : h === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), g = e.computed(() => [...n.task.objectionHistory ?? []].sort((h, $) => ($.resolvedAt || $.raisedAt) - (h.resolvedAt || h.raisedAt))), j = e.computed(() => Jr(n.task.events));
    e.watch(() => [n.task.id, y.value?.stage], () => {
      r.value = "", m.value = "";
    });
    function z(h) {
      Object.assign(f, Zr(n.task)), N.value = "", r.value = h;
    }
    async function S(h, $, E) {
      o.value = !0, m.value = "";
      try {
        return await ne(h, $), c.success(E), r.value = "", i("changed"), !0;
      } catch (V) {
        return m.value = se.errorMessage(V), !1;
      } finally {
        o.value = !1;
      }
    }
    async function C() {
      const h = n.task.id, $ = N.value.trim(), E = Xr(f, n.task);
      switch (r.value) {
        case "review_adopt":
          await S("task.objection.review", { id: h, decision: "adopt", note: $, changes: E }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await S("task.objection.review", { id: h, decision: "reject", note: $ }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await S("task.objection.arbitrate", { id: h, decision: "keep", note: $ }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await S("task.objection.arbitrate", { id: h, decision: "adjust", note: $, changes: E }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function M(h) {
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
      const E = $.trim() || t.t("删除该任务");
      h === "review" ? await S("task.objection.review", { id: n.task.id, decision: "adopt", note: E, changes: { cancel: !0 } }, t.t("任务已删除")) : await S("task.objection.arbitrate", { id: n.task.id, decision: "adjust", note: E, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (h, $) => (e.openBlock(), e.createElementBlock("div", xp, [
      m.value ? (e.openBlock(), e.createElementBlock("p", ev, [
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
          e.createElementVNode("h4", tv, [
            e.createTextVNode(
              e.toDisplayString(h.$t("当前分歧：{t}", { t: e.unref(Ft)[y.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              lv,
              e.toDisplayString(y.value.kind === "change" ? h.$t("执行中申请变更") : h.$t("接收时提出异议")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", nv, [
            e.createElementVNode("article", av, [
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
                e.toDisplayString(y.value.reason),
                1
                /* TEXT */
              ),
              y.value.suggestion || y.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", ov, [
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
                      e.toDisplayString(y.value.suggestion ? h.$t("，") : "") + e.toDisplayString(h.$t("建议截止调整为 {d}", { d: e.unref(qt)(y.value.suggestedDue) })),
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
            e.createElementVNode("article", sv, [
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
                rv,
                e.toDisplayString(y.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                iv,
                e.toDisplayString(h.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              y.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                cv,
                e.toDisplayString(e.unref(nt)(y.value.review.at)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 任务负责人复核 "),
          l.can.review ? (e.openBlock(), e.createElementBlock("section", dv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(h.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              mv,
              e.toDisplayString(h.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", uv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-reject",
                onClick: $[0] || ($[0] = (E) => z("review_reject"))
              }, e.toDisplayString(h.$t("驳回并说明")), 9, pv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adopt",
                onClick: $[1] || ($[1] = (E) => z("review_adopt"))
              }, e.toDisplayString(h.$t("采纳并调整")), 9, vv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-review",
              onClick: $[2] || ($[2] = (E) => R("review"))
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
            ], 8, kv)
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 部门负责人回应驳回 "),
          l.can.reply || l.can.escalate ? (e.openBlock(), e.createElementBlock("section", gv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(h.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              yv,
              e.toDisplayString(h.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", fv, [
              l.can.reply ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-accept-reject",
                onClick: $[3] || ($[3] = (E) => M("accept"))
              }, e.toDisplayString(h.$t("接受驳回")), 9, $v)) : e.createCommentVNode("v-if", !0),
              l.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-escalate",
                onClick: $[4] || ($[4] = (E) => M("escalate"))
              }, e.toDisplayString(h.$t("提交裁决")), 9, Nv)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          l.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", Ev, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(h.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              Vv,
              e.toDisplayString(h.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", bv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: o.value,
                "data-test": "mm-ob-keep",
                onClick: $[5] || ($[5] = (E) => z("arb_keep"))
              }, e.toDisplayString(h.$t("维持原方案")), 9, hv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: o.value,
                "data-test": "mm-ob-adjust",
                onClick: $[6] || ($[6] = (E) => z("arb_adjust"))
              }, e.toDisplayString(h.$t("按异议调整")), 9, _v)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: o.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: $[7] || ($[7] = (E) => R("arbitrate"))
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
            ], 8, Bv)
          ])) : e.createCommentVNode("v-if", !0),
          u.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Sv, [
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
          r.value ? (e.openBlock(), e.createElementBlock("section", wv, [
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
                  Dv,
                  e.toDisplayString(h.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", Cv, [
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
                      "onUpdate:modelValue": $[8] || ($[8] = (E) => f.title = E),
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
                e.createElementVNode("label", Tv, [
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
                      "onUpdate:modelValue": $[9] || ($[9] = (E) => f.standard = E),
                      rows: "2"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [e.vModelText, f.standard]
                  ])
                ]),
                e.createElementVNode("label", Iv, [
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
                      "onUpdate:modelValue": $[10] || ($[10] = (E) => f.due = E),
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
            e.createElementVNode("label", Mv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(r.value === "review_reject" ? h.$t("驳回理由") : h.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": $[11] || ($[11] = (E) => N.value = E),
                rows: "3",
                placeholder: r.value === "review_reject" ? h.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, Av), [
                [e.vModelText, N.value]
              ])
            ]),
            e.createElementVNode("div", zv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: o.value || r.value === "review_reject" && !N.value.trim(),
                "data-test": "mm-ob-submit",
                onClick: C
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
              ], 8, jv),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: $[12] || ($[12] = (E) => r.value = "")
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
        Lv,
        e.toDisplayString(h.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      g.value.length ? (e.openBlock(), e.createElementBlock("section", Fv, [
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
            e.renderList(g.value, (E) => (e.openBlock(), e.createElementBlock("li", {
              key: E.id
            }, [
              e.createElementVNode(
                "span",
                Ov,
                e.toDisplayString(E.kind === "change" ? h.$t("变更申请") : h.$t("异议")) + " · " + e.toDisplayString(e.unref(Ft)[E.target]),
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
                e.toDisplayString(e.unref(Qr)(E.outcome)),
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
      e.createElementVNode("section", Pv, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(h.$t("变更记录")),
          1
          /* TEXT */
        ),
        j.value.length ? (e.openBlock(), e.createElementBlock("ol", Rv, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(j.value, (E, V) => (e.openBlock(), e.createElementBlock("li", { key: V }, [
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
                    e.toDisplayString(e.unref(Pt)(l.names, E.by, E.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Yr)(E)),
                    1
                    /* TEXT */
                  ),
                  E.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(h.$t("：")) + e.toDisplayString(E.note),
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
          Uv,
          e.toDisplayString(h.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Hv = /* @__PURE__ */ pe(qv, [["__scopeId", "data-v-16692f6c"]]), Kv = ["aria-label"], Wv = ["aria-label"], Gv = {
  key: 0,
  class: "mm-td__loading"
}, Yv = {
  key: 1,
  class: "ss-note danger"
}, Jv = { class: "mm-td__head" }, Qv = { class: "mm-td__meta" }, Xv = {
  class: "mm-td__tabs",
  role: "tablist"
}, Zv = ["aria-selected", "data-test", "onClick"], xv = ["aria-label"], ek = { class: "mm-td__body" }, tk = {
  key: 0,
  class: "mm-td__dl"
}, lk = { class: "pre" }, nk = { class: "pre" }, ak = { class: "mm-td__prog" }, ok = { class: "mm-td__log" }, sk = {
  key: 0,
  class: "ss-empty"
}, rk = {
  key: 1,
  class: "mm-tl"
}, ik = {
  key: 0,
  class: "mm-tl__note"
}, ck = {
  key: 3,
  class: "mm-td__form",
  "data-test": "mm-form-progress"
}, dk = { class: "mm-td__range" }, mk = { class: "mm-td__status" }, uk = { class: "mm-tag brand" }, pk = { class: "ss-field" }, vk = ["placeholder"], kk = { class: "ss-actions" }, gk = ["disabled"], yk = {
  key: 4,
  class: "mm-td__form",
  "data-test": "mm-form-complete"
}, fk = { class: "ss-muted" }, $k = { class: "ss-field" }, Nk = ["placeholder"], Ek = { class: "ss-actions" }, Vk = ["disabled"], bk = {
  key: 5,
  class: "mm-td__form",
  "data-test": "mm-form-raise"
}, hk = { class: "ss-muted" }, _k = ["aria-label"], Bk = ["value"], Sk = { class: "ss-field" }, wk = ["placeholder"], Dk = { class: "ss-field" }, Ck = ["placeholder"], Tk = {
  key: 0,
  class: "ss-field"
}, Ik = ["min"], Mk = { class: "ss-actions" }, Ak = ["disabled"], zk = {
  key: 0,
  class: "mm-td__foot"
}, jk = ["disabled"], Lk = ["disabled"], Fk = ["disabled"], Ok = ["disabled"], Pk = ["disabled"], Uk = /* @__PURE__ */ e.defineComponent({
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
    ], a = $e.useNotificationStore(), c = e.ref(null), o = e.ref(!1), m = e.ref(!1), r = e.ref(""), N = e.ref("detail"), f = e.ref(""), y = e.reactive({ percent: 0, note: "" }), b = e.ref(""), B = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), u = e.computed(() => c.value?.task ?? null), p = e.computed(() => c.value?.can ?? {}), g = e.computed(() => !!u.value && Ze(u.value)), j = e.computed(() => !!(p.value.accept || p.value.object || p.value.progress || p.value.complete || p.value.change)), z = e.computed(() => [...u.value?.progressLog ?? []].sort((I, _) => _.at - I.at)), S = e.computed(() => p.value.object ? t.t("提出异议") : t.t("申请变更")), C = (I) => I === "done" ? "ok" : I === "in_progress" ? "brand" : I === "to_accept" ? "warn" : "";
    let M = 0, R = !1;
    e.onBeforeUnmount(() => {
      R = !0;
    });
    async function h(I) {
      const _ = n.taskId;
      if (!_) return;
      const Q = ++M;
      o.value = !0, r.value = "";
      try {
        const oe = await ne("task.get", { id: _ });
        if (R || Q !== M || _ !== n.taskId) return;
        c.value = oe, i("role", ei(oe.task, ke.value?.me.person?.id, oe.project?.ownerId, oe.can)), I && (N.value = xr(oe.task, oe.can), f.value = "");
      } catch (oe) {
        if (R || Q !== M) return;
        r.value = se.errorMessage(oe), I && (c.value = null);
      } finally {
        !R && Q === M && (o.value = !1);
      }
    }
    e.watch(() => n.taskId, () => {
      c.value = null, f.value = "", r.value = "", h(!0);
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      h(!1);
    });
    function $(I) {
      const _ = u.value;
      _ && (I === "progress" && Object.assign(y, { percent: Ke(_.percent), note: "" }), I === "complete" && (b.value = ""), I === "raise" && Object.assign(B, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), f.value = I);
    }
    async function E(I, _, Q) {
      if (m.value) return;
      const oe = n.taskId;
      m.value = !0, r.value = "";
      try {
        if (await ne(I, _), R) return;
        a.success(Q), f.value = "", n.taskId === oe ? await V() : i("changed");
      } catch (ce) {
        !R && n.taskId === oe && (r.value = se.errorMessage(ce));
      } finally {
        R || (m.value = !1);
      }
    }
    async function V() {
      await h(!1), i("changed");
    }
    function A() {
      return E("task.accept", { id: n.taskId }, t.t("已接收任务"));
    }
    function K() {
      const I = Math.max(0, Math.min(100, Math.round(Number(y.percent) || 0)));
      return E("task.progress", { id: n.taskId, percent: I, note: y.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function J() {
      return E("task.complete", { id: n.taskId, note: b.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function W() {
      const I = {
        id: n.taskId,
        target: B.target,
        reason: B.reason.trim(),
        suggestion: B.suggestion.trim()
      };
      return B.target === "time" && B.suggestedDue && (I.suggestedDue = B.suggestedDue), E("task.objection.raise", I, t.t("已提交，等待任务负责人复核")).then(() => {
        r.value || (N.value = "objection");
      });
    }
    return (I, _) => (e.openBlock(), e.createElementBlock("aside", {
      class: e.normalizeClass(["mm-td", { flat: l.inDialog }]),
      "aria-label": I.$t("任务详情"),
      "data-test": "mm-task-detail"
    }, [
      e.createElementVNode("button", {
        type: "button",
        class: "mm-td__close",
        "aria-label": I.$t("关闭"),
        "data-test": "mm-task-detail-close",
        onClick: _[0] || (_[0] = (Q) => i("close"))
      }, [..._[18] || (_[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, Wv),
      o.value && !c.value ? (e.openBlock(), e.createElementBlock("p", Gv, [
        _[19] || (_[19] = e.createElementVNode(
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
      r.value ? (e.openBlock(), e.createElementBlock("p", Yv, [
        _[20] || (_[20] = e.createElementVNode(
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
          e.createElementVNode("header", Jv, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(El)(u.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(qr)(u.value)),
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
            e.createElementVNode("p", Qv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(u.value.deptName) + " · " + e.toDisplayString(u.value.assigneeName),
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
                e.toDisplayString(I.$t("任务负责人 {name}", { name: u.value.ownerName })),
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
                  class: e.normalizeClass({ bad: u.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(I.$t("截止 {d}", { d: e.unref(qt)(u.value.due) })),
                    1
                    /* TEXT */
                  ),
                  g.value ? (e.openBlock(), e.createElementBlock(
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
          e.createElementVNode("nav", Xv, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(d, (Q) => e.createElementVNode("button", {
                key: Q.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === Q.key,
                class: e.normalizeClass({ on: N.value === Q.key }),
                "data-test": `mm-td-tab-${Q.key}`,
                onClick: (oe) => N.value = Q.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(Q.title),
                  1
                  /* TEXT */
                ),
                Q.key === "objection" && g.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": I.$t("有处理中的异议")
                }, null, 8, xv)) : e.createCommentVNode("v-if", !0)
              ], 10, Zv)),
              64
              /* STABLE_FRAGMENT */
            ))
          ]),
          e.createElementVNode("div", ek, [
            e.createCommentVNode(" 详情 "),
            N.value === "detail" ? (e.openBlock(), e.createElementBlock("dl", tk, [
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
                    onClick: _[1] || (_[1] = (Q) => e.unref(Ce)({ kind: "meeting", id: u.value.meetingId }))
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
                    onClick: _[2] || (_[2] = (Q) => e.unref(Ce)({ kind: "project", id: u.value.projectId }))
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
                lk,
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
                nk,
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
              e.createElementVNode("dd", ak, [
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
                e.createElementVNode("div", ok, [
                  z.value.length ? (e.openBlock(), e.createElementBlock("ol", rk, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(z.value, (Q, oe) => (e.openBlock(), e.createElementBlock("li", { key: oe }, [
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
                              e.toDisplayString(e.unref(Pt)(c.value.names, Q.by, Q.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(I.$t("更新进度到 {n}%", { n: e.unref(Ke)(Q.percent) })) + " · ",
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-tag sm", C(Q.status)])
                              },
                              e.toDisplayString(e.unref(st)[Q.status]),
                              3
                              /* TEXT, CLASS */
                            )
                          ]),
                          Q.note ? (e.openBlock(), e.createElementBlock(
                            "p",
                            ik,
                            e.toDisplayString(Q.note),
                            1
                            /* TEXT */
                          )) : e.createCommentVNode("v-if", !0),
                          e.createElementVNode(
                            "time",
                            null,
                            e.toDisplayString(e.unref(nt)(Q.at)),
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
                    sk,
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
                e.createVNode(Hv, {
                  task: u.value,
                  can: c.value.can,
                  names: c.value.names,
                  onChanged: V
                }, null, 8, ["task", "can", "names"])
              ],
              2112
              /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
            )),
            e.createCommentVNode(" 动作表单 "),
            f.value === "progress" ? (e.openBlock(), e.createElementBlock("section", ck, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(I.$t("更新进度")),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", dk, [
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
                    "onUpdate:modelValue": _[3] || (_[3] = (Q) => y.percent = Q),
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
                    "onUpdate:modelValue": _[4] || (_[4] = (Q) => y.percent = Q),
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
                _[24] || (_[24] = e.createElementVNode(
                  "em",
                  null,
                  "%",
                  -1
                  /* CACHED */
                ))
              ]),
              e.createElementVNode("p", mk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("状态")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "span",
                  uk,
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
              e.createElementVNode("label", pk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("说明")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": _[5] || (_[5] = (Q) => y.note = Q),
                  rows: "3",
                  placeholder: I.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, vk), [
                  [e.vModelText, y.note]
                ])
              ]),
              e.createElementVNode("div", kk, [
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
                ], 8, gk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[6] || (_[6] = (Q) => f.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            f.value === "complete" ? (e.openBlock(), e.createElementBlock("section", yk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(I.$t("标记完成")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                fk,
                e.toDisplayString(I.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: u.value.ownerName })),
                1
                /* TEXT */
              ),
              e.createElementVNode("label", $k, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("完成说明（可选）")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": _[7] || (_[7] = (Q) => b.value = Q),
                  rows: "3",
                  placeholder: I.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, Nk), [
                  [e.vModelText, b.value]
                ])
              ]),
              e.createElementVNode("div", Ek, [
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
                    e.toDisplayString(I.$t("确认完成")),
                    1
                    /* TEXT */
                  )
                ], 8, Vk),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[8] || (_[8] = (Q) => f.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0),
            f.value === "raise" ? (e.openBlock(), e.createElementBlock("section", bk, [
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(S.value),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                hk,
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
                  e.renderList(e.unref(Ft), (Q, oe) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: oe,
                      class: e.normalizeClass({ on: B.target === oe })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": _[9] || (_[9] = (ce) => B.target = ce),
                        type: "radio",
                        value: oe
                      }, null, 8, Bk), [
                        [e.vModelRadio, B.target]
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
              ], 8, _k),
              e.createElementVNode("label", Sk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("原因")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": _[10] || (_[10] = (Q) => B.reason = Q),
                  rows: "3",
                  placeholder: I.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, wk), [
                  [e.vModelText, B.reason]
                ])
              ]),
              e.createElementVNode("label", Dk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("建议")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("textarea", {
                  "onUpdate:modelValue": _[11] || (_[11] = (Q) => B.suggestion = Q),
                  rows: "2",
                  placeholder: I.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, Ck), [
                  [e.vModelText, B.suggestion]
                ])
              ]),
              B.target === "time" ? (e.openBlock(), e.createElementBlock("label", Tk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": _[12] || (_[12] = (Q) => B.suggestedDue = Q),
                  type: "date",
                  min: e.unref(Bl)(),
                  "data-test": "mm-raise-due"
                }, null, 8, Ik), [
                  [e.vModelText, B.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Mk, [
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
                    e.toDisplayString(I.$t("提交")),
                    1
                    /* TEXT */
                  )
                ], 8, Ak),
                e.createElementVNode(
                  "button",
                  {
                    type: "button",
                    class: "ss-link",
                    onClick: _[13] || (_[13] = (Q) => f.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          j.value && !f.value ? (e.openBlock(), e.createElementBlock("footer", zk, [
            p.value.accept ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              disabled: m.value,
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
                e.toDisplayString(I.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, jk)) : e.createCommentVNode("v-if", !0),
            p.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: m.value,
              "data-test": "mm-task-object",
              onClick: _[14] || (_[14] = (Q) => $("raise"))
            }, [
              _[26] || (_[26] = e.createElementVNode(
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
            ], 8, Lk)) : e.createCommentVNode("v-if", !0),
            p.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: m.value,
              "data-test": "mm-task-progress",
              onClick: _[15] || (_[15] = (Q) => $("progress"))
            }, [
              _[27] || (_[27] = e.createElementVNode(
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
            ], 8, Fk)) : e.createCommentVNode("v-if", !0),
            p.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: m.value,
              "data-test": "mm-task-complete",
              onClick: _[16] || (_[16] = (Q) => $("complete"))
            }, [
              _[28] || (_[28] = e.createElementVNode(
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
            ], 8, Ok)) : e.createCommentVNode("v-if", !0),
            p.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: m.value,
              "data-test": "mm-task-change",
              onClick: _[17] || (_[17] = (Q) => $("raise"))
            }, [
              _[29] || (_[29] = e.createElementVNode(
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
            ], 8, Pk)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Kv));
  }
}), Rk = /* @__PURE__ */ pe(Uk, [["__scopeId", "data-v-65cdd2a9"]]), qk = ["aria-label"], Hk = /* @__PURE__ */ e.defineComponent({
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
            e.createVNode(Rk, {
              "task-id": l.taskId,
              "refresh-seq": l.refreshSeq,
              "in-dialog": "",
              onClose: r[0] || (r[0] = (N) => n("close")),
              onChanged: r[1] || (r[1] = (N) => n("changed")),
              onRole: r[2] || (r[2] = (N) => n("role", N))
            }, null, 8, ["task-id", "refresh-seq"])
          ], 8, qk)
        ],
        32
        /* NEED_HYDRATION */
      )
    ]));
  }
}), Kk = /* @__PURE__ */ pe(Hk, [["__scopeId", "data-v-669c4a70"]]), Wk = {
  class: "mm-tasks",
  "data-test": "mm-tasks-tab"
}, Gk = { class: "mm-pagehead" }, Yk = {
  key: 0,
  class: "ss-note danger"
}, Jk = { class: "mm-tasks__card" }, Qk = { class: "mm-tasks__main" }, Xk = {
  class: "mm-tasks__bar",
  "data-test": "mm-tasks-filters"
}, Zk = ["aria-label"], xk = ["aria-selected", "title", "data-test", "onClick"], eg = ["disabled", "aria-label", "title"], tg = {
  key: 0,
  class: "mm-tasks__hint",
  "data-test": "mm-tasks-due-hidden"
}, lg = { class: "mm-fm-pop__field" }, ng = ["placeholder", "aria-label"], ag = { class: "mm-fm-pop__foot" }, og = ["aria-label"], sg = ["aria-selected", "data-test", "onClick"], rg = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, ig = { class: "mm-fm-pop__cap" }, cg = ["aria-label"], dg = ["max", "aria-label"], mg = ["min", "aria-label"], ug = /* @__PURE__ */ e.defineComponent({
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
    function c(U) {
      const F = a.find((D) => D.key === U);
      return F ? F.key === "any" ? { dueFrom: "", dueTo: "" } : Kr(F.days) : null;
    }
    function o() {
      return { projectId: "", meetingId: "", name: "", assigneeId: "", ownerId: "", status: "", ...c("any") };
    }
    const m = e.ref("all"), r = e.reactive(o()), N = e.ref([]), f = e.ref(""), y = e.ref(0), b = e.ref(!1), B = e.ref(!1), u = e.ref(""), p = n, g = e.computed(() => ({ projects: j.value, ...Wr(N.value, r) })), j = e.computed(() => {
      const U = /* @__PURE__ */ new Map();
      for (const F of N.value) {
        const D = U.get(F.projectId) ?? { id: F.projectId, label: F.projectName || F.projectId, count: 0 };
        D.count += 1, U.set(F.projectId, D);
      }
      return [...U.values()];
    }), z = e.computed(() => wt(N.value, r)), S = e.computed(() => !r.dueFrom && !r.dueTo ? 0 : wt(N.value, r, ["due"]).length - z.value.length), C = e.computed({
      get() {
        const U = a.find((F) => {
          const D = c(F.key);
          return D.dueFrom === r.dueFrom && D.dueTo === r.dueTo;
        });
        return U ? U.key : "custom";
      },
      set(U) {
        const F = c(U);
        F && Object.assign(r, F);
      }
    }), M = e.computed(() => {
      const U = a.find((ae) => ae.key === C.value);
      if (U) return U.label;
      const F = `${(/* @__PURE__ */ new Date()).getFullYear()}-`, D = (ae) => ae.startsWith(F) ? ae.slice(F.length) : ae;
      return `${r.dueFrom ? D(r.dueFrom) : "…"} ~ ${r.dueTo ? D(r.dueTo) : "…"}`;
    }), R = e.computed(() => JSON.stringify(r) !== JSON.stringify(o())), h = e.computed(() => b.value && !B.value ? t.t("加载中…") : N.value.length ? t.t("没有符合筛选条件的任务") : d[m.value]);
    function $() {
      Object.assign(r, o());
    }
    e.watch(g, (U) => {
      r.projectId && !U.projects.some((F) => F.id === r.projectId) && (r.projectId = ""), r.meetingId && !U.meetings.some((F) => F.id === r.meetingId) && (r.meetingId = ""), r.assigneeId && !U.assignees.some((F) => F.id === r.assigneeId) && (r.assigneeId = ""), r.ownerId && !U.owners.some((F) => F.id === r.ownerId) && (r.ownerId = ""), r.status && !U.statuses.some((F) => F.id === r.status) && (r.status = "");
    });
    let E = 0;
    async function V() {
      const U = ++E;
      b.value = !0;
      try {
        const F = await ne("task.list", { view: m.value });
        if (U !== E) return;
        N.value = Array.isArray(F) ? F : [], B.value = !0, u.value = "";
      } catch (F) {
        U === E && (u.value = se.errorMessage(F));
      } finally {
        U === E && (b.value = !1);
      }
    }
    async function A() {
      y.value += 1, await V();
    }
    e.watch(m, () => {
      V();
    });
    function K(U) {
      bt.value = U, p("role", U);
    }
    e.watch(f, (U) => {
      U || K("");
    });
    function J() {
      const U = Oe.value;
      U.tab !== "tasks" || U.link?.kind !== "task" || (f.value = U.link.id);
    }
    e.watch(() => Oe.value.seq, J);
    let W = null, I = null, _ = 0;
    function Q() {
      W && clearTimeout(W), W = setTimeout(() => {
        W = null, _ = Date.now(), A();
      }, 250);
    }
    function oe() {
      W || Date.now() - _ < 800 || Q();
    }
    s({ refresh: oe });
    let ce = !1;
    return e.onMounted(async () => {
      J(), _ = Date.now(), await A(), !ce && (I = Re((U) => {
        U.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(U.scope) || Q();
      }));
    }), e.onBeforeUnmount(() => {
      ce = !0, I?.(), I = null, W && clearTimeout(W), bt.value = "";
    }), (U, F) => (e.openBlock(), e.createElementBlock("div", Wk, [
      e.createElementVNode("header", Gk, [
        e.createElementVNode(
          "h2",
          null,
          e.toDisplayString(U.$t("任务")),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "p",
          null,
          e.toDisplayString(U.$t("会议决议拆出的任务，在这里接收、跟进、处理异议")),
          1
          /* TEXT */
        )
      ]),
      u.value ? (e.openBlock(), e.createElementBlock("p", Yk, [
        F[13] || (F[13] = e.createElementVNode(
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
      e.createElementVNode("section", Jk, [
        e.createElementVNode("div", Qk, [
          e.createCommentVNode(`
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        `),
          e.createElementVNode("div", Xk, [
            e.createElementVNode("div", {
              class: "mm-seg",
              role: "tablist",
              "aria-label": U.$t("任务视图")
            }, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(i, (D) => e.createElementVNode("button", {
                  key: D.key,
                  type: "button",
                  role: "tab",
                  "aria-selected": m.value === D.key,
                  class: e.normalizeClass({ on: m.value === D.key }),
                  title: D.hint,
                  "data-test": `mm-tasks-view-${D.key}`,
                  onClick: (ae) => m.value = D.key
                }, e.toDisplayString(D.title), 11, xk)),
                64
                /* STABLE_FRAGMENT */
              ))
            ], 8, Zk),
            e.createVNode(Ge, {
              modelValue: r.projectId,
              "onUpdate:modelValue": F[0] || (F[0] = (D) => r.projectId = D),
              label: U.$t("项目"),
              options: g.value.projects,
              "data-test": "mm-tasks-project"
            }, null, 8, ["modelValue", "label", "options"]),
            e.createVNode(Ge, {
              modelValue: r.meetingId,
              "onUpdate:modelValue": F[1] || (F[1] = (D) => r.meetingId = D),
              label: U.$t("会议"),
              options: g.value.meetings,
              disabled: !g.value.meetings.length,
              "data-test": "mm-tasks-meeting"
            }, null, 8, ["modelValue", "label", "options", "disabled"]),
            e.createVNode(Ge, {
              modelValue: r.ownerId,
              "onUpdate:modelValue": F[2] || (F[2] = (D) => r.ownerId = D),
              label: U.$t("派发人"),
              options: g.value.owners,
              disabled: !g.value.owners.length,
              hint: U.$t("任务负责人（确认方案、把任务派发出去的人）"),
              "data-test": "mm-tasks-owner"
            }, null, 8, ["modelValue", "label", "options", "disabled", "hint"]),
            R.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link mm-tasks__reset",
              "data-test": "mm-tasks-reset",
              onClick: $
            }, [
              F[14] || (F[14] = e.createElementVNode(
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
                e.toDisplayString(U.$t("重置")),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            F[15] || (F[15] = e.createElementVNode(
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
              "aria-label": U.$t("刷新"),
              title: U.$t("刷新"),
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
            ], 8, eg)
          ]),
          S.value ? (e.openBlock(), e.createElementBlock("p", tg, [
            F[16] || (F[16] = e.createElementVNode(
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
              e.toDisplayString(U.$t("另有 {n} 项任务的截止日期不在所选范围", { n: S.value })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "button",
              {
                type: "button",
                class: "ss-link",
                "data-test": "mm-tasks-due-clear",
                onClick: F[3] || (F[3] = (D) => C.value = "any")
              },
              e.toDisplayString(U.$t("不限日期")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createVNode(zp, {
            tasks: z.value,
            "selected-id": f.value,
            actions: "",
            "empty-text": h.value,
            onSelect: F[10] || (F[10] = (D) => f.value = D.id),
            onView: F[11] || (F[11] = (D) => f.value = D.id)
          }, {
            "head-title": e.withCtx(() => [
              e.createVNode(Ge, {
                variant: "head",
                label: U.$t("任务"),
                active: !!r.name.trim(),
                value: r.name.trim(),
                "data-test": "mm-tasks-name-filter"
              }, {
                default: e.withCtx(() => [
                  e.createElementVNode("label", lg, [
                    F[17] || (F[17] = e.createElementVNode(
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
                      "onUpdate:modelValue": F[4] || (F[4] = (D) => r.name = D),
                      type: "search",
                      placeholder: U.$t("任务名称（支持模糊匹配）"),
                      "aria-label": U.$t("任务名称"),
                      "data-test": "mm-tasks-name"
                    }, null, 8, ng), [
                      [e.vModelText, r.name]
                    ])
                  ]),
                  e.createElementVNode("p", ag, [
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(U.$t("连续片段、空格分开的几个词、按顺序出现的字都能找到")),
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
                        onClick: F[5] || (F[5] = (D) => r.name = "")
                      },
                      e.toDisplayString(U.$t("清除")),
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
                "onUpdate:modelValue": F[6] || (F[6] = (D) => r.assigneeId = D),
                variant: "head",
                label: U.$t("部门负责人"),
                options: g.value.assignees,
                hint: U.$t("部门负责人（接收并执行任务的人）"),
                "data-test": "mm-tasks-assignee"
              }, null, 8, ["modelValue", "label", "options", "hint"])
            ]),
            "head-due": e.withCtx(() => [
              e.createVNode(Ge, {
                variant: "head",
                label: U.$t("截止"),
                active: !!(r.dueFrom || r.dueTo),
                value: M.value,
                "data-test": "mm-tasks-due"
              }, {
                default: e.withCtx(({ close: D }) => [
                  e.createElementVNode("ul", {
                    class: "mm-fm-pop__list",
                    role: "listbox",
                    "aria-label": U.$t("截止日期范围")
                  }, [
                    (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(a, (ae) => e.createElementVNode("li", {
                        key: ae.key
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          role: "option",
                          class: e.normalizeClass(["mm-fm-pop__opt", { on: C.value === ae.key }]),
                          "aria-selected": C.value === ae.key,
                          "data-test": `mm-tasks-due-preset-${ae.key}`,
                          onClick: (k) => {
                            C.value = ae.key, D();
                          }
                        }, [
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(ae.label),
                            1
                            /* TEXT */
                          ),
                          C.value === ae.key ? (e.openBlock(), e.createElementBlock("i", rg)) : e.createCommentVNode("v-if", !0)
                        ], 10, sg)
                      ])),
                      64
                      /* STABLE_FRAGMENT */
                    ))
                  ], 8, og),
                  F[18] || (F[18] = e.createElementVNode(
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
                    ig,
                    e.toDisplayString(C.value === "custom" ? U.$t("自定义（已选）") : U.$t("自定义")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("div", {
                    class: "mm-fm-pop__range",
                    role: "group",
                    "aria-label": U.$t("截止日期范围")
                  }, [
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": F[7] || (F[7] = (ae) => r.dueFrom = ae),
                      type: "date",
                      max: r.dueTo || void 0,
                      "aria-label": U.$t("开始日期"),
                      "data-test": "mm-tasks-due-from"
                    }, null, 8, dg), [
                      [e.vModelText, r.dueFrom]
                    ]),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(U.$t("至")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": F[8] || (F[8] = (ae) => r.dueTo = ae),
                      type: "date",
                      min: r.dueFrom || void 0,
                      "aria-label": U.$t("结束日期"),
                      "data-test": "mm-tasks-due-to"
                    }, null, 8, mg), [
                      [e.vModelText, r.dueTo]
                    ])
                  ], 8, cg)
                ]),
                _: 1
                /* STABLE */
              }, 8, ["label", "active", "value"])
            ]),
            "head-status": e.withCtx(() => [
              e.createVNode(Ge, {
                modelValue: r.status,
                "onUpdate:modelValue": F[9] || (F[9] = (D) => r.status = D),
                variant: "head",
                label: U.$t("状态"),
                options: g.value.statuses,
                "data-test": "mm-tasks-status"
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            _: 1
            /* STABLE */
          }, 8, ["tasks", "selected-id", "empty-text"])
        ])
      ]),
      f.value ? (e.openBlock(), e.createBlock(Kk, {
        key: f.value,
        "task-id": f.value,
        "refresh-seq": y.value,
        onClose: F[12] || (F[12] = (D) => f.value = ""),
        onChanged: A,
        onRole: K
      }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), pg = /* @__PURE__ */ pe(ug, [["__scopeId", "data-v-f95668b4"]]), vg = { day: 30, week: 12, month: 4 }, kg = 864e5;
function at(l) {
  const s = new Date(l);
  return new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime();
}
function gg(l) {
  const s = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(l || ""));
  if (!s) return null;
  const n = new Date(Number(s[1]), Number(s[2]) - 1, Number(s[3])).getTime();
  return Number.isFinite(n) ? n : null;
}
function Le(l, s) {
  const n = new Date(l);
  return new Date(n.getFullYear(), n.getMonth(), n.getDate() + s).getTime();
}
function Cl(l, s) {
  return Math.round((s - l) / kg);
}
function yg(l) {
  return l.status === "done" ? "ok" : l.objection && l.objection.stage !== "resolved" ? "warn" : l.overdue ? "bad" : l.status === "to_accept" ? "muted" : "brand";
}
function fg(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth(), 1).getTime();
  const i = (n.getDay() + 6) % 7;
  return Le(at(l), -i);
}
function $g(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime();
  const i = (7 - (n.getDay() + 6) % 7) % 7;
  return Le(at(l), i);
}
function Tl(l, s, n, i) {
  const d = at(n), a = s.filter((u) => u.status !== "cancelled"), c = (u) => {
    const p = at(u.createdAt || n), g = gg(u.due);
    let j = g !== null ? Le(g, 1) : Math.max(Le(d, 1), Le(p, 1));
    j <= p && (j = Le(p, 1));
    const z = u.status === "done" && u.doneAt ? at(u.doneAt) : void 0, S = u.overdue && g !== null && u.status !== "done" && d >= j ? Le(d, 1) : void 0;
    return { id: u.id, title: u.title, start: p, end: j, noDue: g === null, doneDay: z, lateUntil: S, percent: Math.max(0, Math.min(100, Math.round(u.percent || 0))), tone: yg(u), task: u };
  }, o = (u, p) => u.start - p.start || u.end - p.end || u.title.localeCompare(p.title), m = (u, p) => {
    const g = p.map(c).sort(o), j = [
      ...g.flatMap((z) => [z.start, z.end, ...z.lateUntil ? [z.lateUntil] : []]),
      ...u ? [u.day, Le(u.day, 1)] : []
    ];
    return {
      meeting: u,
      tasks: g,
      span: g.length ? { start: Math.min(...j), end: Math.max(...j) } : null,
      done: p.filter((z) => z.status === "done").length,
      overdue: p.filter((z) => z.overdue && z.status !== "done").length
    };
  }, r = new Set(l.map((u) => u.id)), N = [...l].sort((u, p) => u.time - p.time || u.title.localeCompare(p.title)).map((u) => m({ ...u, day: at(u.time) }, a.filter((p) => p.meetingId === u.id))), f = a.filter((u) => !r.has(u.meetingId));
  f.length && N.push(m(null, f));
  const y = [d, Le(d, 1), ...N.flatMap((u) => [...u.span ? [u.span.start, u.span.end] : [], ...u.meeting ? [u.meeting.day] : []])], b = fg(Le(Math.min(...y), -2), i), B = $g(Le(Math.max(...y), 3), i);
  return { from: b, to: B, days: Cl(b, B), today: d, groups: N };
}
function Ng(l, s, n) {
  const i = Tl(l, s, n, "day");
  return i.days <= 50 ? "day" : i.days <= 220 ? "week" : "month";
}
function Eg(l, s) {
  const n = [];
  let i = l;
  for (; i < s; ) {
    const d = new Date(i), a = Math.min(new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime(), s);
    n.push({ start: i, end: a, label: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` }), i = a;
  }
  return n;
}
function Vg(l, s, n) {
  if (n === "month") return [];
  const i = [];
  for (let d = l; d < s; d = Le(d, n === "day" ? 1 : 7)) {
    const a = new Date(d);
    i.push(n === "day" ? { at: d, label: String(a.getDate()), weekend: a.getDay() === 0 || a.getDay() === 6 } : { at: d, label: `${a.getMonth() + 1}/${a.getDate()}` });
  }
  return i;
}
const bg = {
  class: "mm-gantt",
  "data-test": "mm-gantt"
}, hg = { class: "mm-gantt__bar" }, _g = {
  class: "ss-muted",
  "data-test": "mm-gantt-summary"
}, Bg = ["aria-label"], Sg = ["aria-label"], wg = ["aria-selected", "data-test", "onClick"], Dg = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-gantt-empty"
}, Cg = { class: "mm-gantt__row head" }, Tg = { class: "mm-gantt__label head" }, Ig = { class: "mm-gantt__track head" }, Mg = { class: "mm-gantt__months" }, Ag = {
  key: 0,
  class: "mm-gantt__ticks"
}, zg = { class: "mm-gantt__body" }, jg = ["title"], Lg = ["data-test"], Fg = { class: "mm-gantt__label" }, Og = ["aria-expanded", "aria-label", "disabled", "onClick"], Pg = ["title", "onClick"], Ug = {
  key: 1,
  class: "mm-gantt__name static"
}, Rg = { class: "mm-gantt__track" }, qg = ["title", "aria-label"], Hg = ["data-test"], Kg = { class: "mm-gantt__label" }, Wg = ["title", "onClick"], Gg = { class: "mm-gantt__track" }, Yg = ["title", "aria-label", "data-test", "onClick"], Jg = ["title", "data-test"], Qg = ["title"], $t = 260, Xg = /* @__PURE__ */ e.defineComponent({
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
    ], i = () => s.now ?? Date.now(), d = e.ref(Ng(s.meetings, s.tasks, i())), a = e.computed(() => Tl(s.meetings, s.tasks, i(), d.value)), c = e.computed(() => vg[d.value]), o = e.computed(() => a.value.days * c.value), m = e.computed(() => Eg(a.value.from, a.value.to)), r = e.computed(() => Vg(a.value.from, a.value.to, d.value)), N = ($) => Cl(a.value.from, $) * c.value, f = e.computed(() => s.tasks.filter(($) => $.status !== "cancelled")), y = e.computed(() => f.value.length), b = e.computed(() => f.value.filter(($) => $.status === "done").length), B = e.computed(() => f.value.filter(($) => $.overdue && $.status !== "done").length), u = e.reactive(/* @__PURE__ */ new Set()), p = ($) => $.meeting?.id || "__other", g = ($) => $.tasks.length > 0 && !u.has(p($));
    function j($) {
      const E = p($);
      u.has(E) ? u.delete(E) : u.add(E);
    }
    function z($) {
      return $ === "failed" ? "bad" : $ === "dispatched" || $ === "ended" ? "ok" : "brand";
    }
    function S($) {
      return $.task.status === "done" ? St($.task) : `${$.percent}% · ${St($.task)}`;
    }
    function C($) {
      const E = [
        $.title,
        t.t("负责人 {name}", { name: [$.task.assigneeName, $.task.deptName].filter(Boolean).join(" · ") }),
        t.t("下发 {d}", { d: Ye($.task.createdAt) }) + " · " + ($.noDue ? t.t("没有截止日") : t.t("截止 {d}", { d: $.task.due })),
        `${S($)}${$.task.overdue && $.task.status !== "done" ? ` · ${t.t("逾期 {n} 天", { n: $.task.overdueDays })}` : ""}`
      ];
      return $.doneDay !== void 0 && E.push(t.t("完成于 {d}", { d: Ye($.task.doneAt) })), E.join(`
`);
    }
    const M = e.ref(null);
    function R($ = !1) {
      const E = M.value;
      if (!E) return;
      const V = typeof getComputedStyle == "function" && getComputedStyle(E).direction === "rtl", A = Math.max(0, N(a.value.today) - (E.clientWidth - $t) / 3) * (V ? -1 : 1);
      $ && typeof E.scrollTo == "function" ? E.scrollTo({ left: A, behavior: "smooth" }) : E.scrollLeft = A;
    }
    function h($) {
      d.value = $, e.nextTick(() => R());
    }
    return e.onMounted(() => {
      e.nextTick(() => R());
    }), e.watch(M, ($) => {
      $ && e.nextTick(() => R());
    }), ($, E) => (e.openBlock(), e.createElementBlock("div", bg, [
      e.createElementVNode("div", hg, [
        e.createElementVNode(
          "span",
          _g,
          e.toDisplayString($.$t("{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）", { m: l.meetings.length, t: y.value, d: b.value, o: B.value })),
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
          "aria-label": $.$t("图例")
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
              e.toDisplayString($.$t("会议")),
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
              e.toDisplayString($.$t("进行中")),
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
              e.toDisplayString($.$t("待接收")),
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
              e.toDisplayString($.$t("已完成")),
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
              e.toDisplayString($.$t("异议处理中")),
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
              e.toDisplayString($.$t("逾期")),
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
              e.toDisplayString($.$t("今天")),
              1
              /* TEXT */
            )
          ])
        ], 8, Bg),
        e.createElementVNode("div", {
          class: "mm-gantt__scale",
          role: "tablist",
          "aria-label": $.$t("时间刻度")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n, (V) => e.createElementVNode("button", {
              key: V.key,
              type: "button",
              role: "tab",
              "aria-selected": d.value === V.key,
              class: e.normalizeClass({ on: d.value === V.key }),
              "data-test": `mm-gantt-scale-${V.key}`,
              onClick: (A) => h(V.key)
            }, e.toDisplayString(V.label), 11, wg)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, Sg),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-gantt-today",
          onClick: E[0] || (E[0] = (V) => R(!0))
        }, [
          E[8] || (E[8] = e.createElementVNode(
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
          ref: M,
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
              e.createElementVNode("div", Cg, [
                e.createElementVNode(
                  "div",
                  Tg,
                  e.toDisplayString($.$t("会议 / 任务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Ig, [
                  e.createElementVNode("div", Mg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(m.value, (V) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: V.start,
                          style: e.normalizeStyle({ insetInlineStart: `${N(V.start)}px`, width: `${N(V.end) - N(V.start)}px` })
                        },
                        e.toDisplayString(V.label),
                        5
                        /* TEXT, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ]),
                  r.value.length ? (e.openBlock(), e.createElementBlock("div", Ag, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(r.value, (V) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: V.at,
                          class: e.normalizeClass({ we: V.weekend, today: V.at === a.value.today }),
                          style: e.normalizeStyle({ insetInlineStart: `${N(V.at)}px`, width: `${d.value === "day" ? c.value : c.value * 7}px` })
                        },
                        e.toDisplayString(V.label),
                        7
                        /* TEXT, CLASS, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ])) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("div", zg, [
                e.createElementVNode("div", {
                  class: "mm-gantt__today",
                  style: e.normalizeStyle({ insetInlineStart: `${$t + N(a.value.today) + c.value / 2}px` }),
                  title: $.$t("今天"),
                  "aria-hidden": "true"
                }, null, 12, jg),
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(a.value.groups, (V) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    {
                      key: V.meeting?.id || "__other"
                    },
                    [
                      e.createCommentVNode(" 会议行：菱形 = 开会那天；浅色条 = 这场会派出去的任务从头到尾的时间段 "),
                      e.createElementVNode("div", {
                        class: "mm-gantt__row meeting",
                        "data-test": `mm-gantt-m-${V.meeting?.id || "other"}`
                      }, [
                        e.createElementVNode("div", Fg, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-gantt__fold",
                            "aria-expanded": g(V),
                            "aria-label": g(V) ? $.$t("收起") : $.$t("展开"),
                            disabled: !V.tasks.length,
                            onClick: (A) => j(V)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(g(V) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, Og),
                          V.meeting ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "mm-gantt__name",
                            title: $.$t("打开会议：{t}", { t: V.meeting.title }),
                            onClick: (A) => e.unref(Ce)({ kind: "meeting", id: V.meeting.id })
                          }, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(V.meeting.title),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("small", null, [
                              e.createTextVNode(
                                e.toDisplayString(e.unref(Ye)(V.meeting.time)) + " · " + e.toDisplayString(e.unref(It)[V.meeting.status] || V.meeting.status),
                                1
                                /* TEXT */
                              ),
                              V.tasks.length ? (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 0 },
                                [
                                  e.createTextVNode(
                                    " · " + e.toDisplayString($.$t("{d}/{n} 项完成", { d: V.done, n: V.tasks.length })),
                                    1
                                    /* TEXT */
                                  )
                                ],
                                64
                                /* STABLE_FRAGMENT */
                              )) : e.createCommentVNode("v-if", !0)
                            ])
                          ], 8, Pg)) : (e.openBlock(), e.createElementBlock("span", Ug, [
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
                              e.toDisplayString($.$t("不属于上面任何一场会议")) + " · " + e.toDisplayString($.$t("{d}/{n} 项完成", { d: V.done, n: V.tasks.length })),
                              1
                              /* TEXT */
                            )
                          ]))
                        ]),
                        e.createElementVNode("div", Rg, [
                          V.span ? (e.openBlock(), e.createElementBlock(
                            "i",
                            {
                              key: 0,
                              class: "mm-gantt__span",
                              style: e.normalizeStyle({ insetInlineStart: `${N(V.span.start)}px`, width: `${N(V.span.end) - N(V.span.start)}px` }),
                              "aria-hidden": "true"
                            },
                            null,
                            4
                            /* STYLE */
                          )) : e.createCommentVNode("v-if", !0),
                          V.meeting ? (e.openBlock(), e.createElementBlock("i", {
                            key: 1,
                            class: e.normalizeClass(["mm-gantt__dia", z(V.meeting.status)]),
                            style: e.normalizeStyle({ insetInlineStart: `${N(V.meeting.day) + c.value / 2}px` }),
                            title: `${V.meeting.title} · ${e.unref(nt)(V.meeting.time)}`,
                            role: "img",
                            "aria-label": $.$t("{t}，{d} 开会", { t: V.meeting.title, d: e.unref(Ye)(V.meeting.time) })
                          }, null, 14, qg)) : e.createCommentVNode("v-if", !0)
                        ])
                      ], 8, Lg),
                      e.createCommentVNode(" 任务行 "),
                      g(V) ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        e.renderList(V.tasks, (A) => (e.openBlock(), e.createElementBlock("div", {
                          key: A.id,
                          class: "mm-gantt__row task",
                          "data-test": `mm-gantt-t-${A.id}`
                        }, [
                          e.createElementVNode("div", Kg, [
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
                            ], 8, Wg)
                          ]),
                          e.createElementVNode("div", Gg, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: e.normalizeClass(["mm-gantt__task", [A.tone, { nodue: A.noDue }]]),
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.start)}px`, width: `${Math.max(c.value, N(A.end) - N(A.start))}px` }),
                              title: C(A),
                              "aria-label": C(A),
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
                            ], 14, Yg),
                            A.lateUntil ? (e.openBlock(), e.createElementBlock("i", {
                              key: 0,
                              class: "mm-gantt__late",
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.end)}px`, width: `${N(A.lateUntil) - N(A.end)}px` }),
                              title: $.$t("逾期 {n} 天", { n: A.task.overdueDays }),
                              "data-test": `mm-gantt-late-${A.id}`
                            }, null, 12, Jg)) : e.createCommentVNode("v-if", !0),
                            A.doneDay !== void 0 ? (e.openBlock(), e.createElementBlock("i", {
                              key: 1,
                              class: "mm-gantt__done",
                              style: e.normalizeStyle({ insetInlineStart: `${N(A.doneDay) + c.value / 2}px` }),
                              title: $.$t("完成于 {d}", { d: e.unref(Ye)(A.task.doneAt) }),
                              "aria-hidden": "true"
                            }, null, 12, Qg)) : e.createCommentVNode("v-if", !0),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-gantt__pct", A.tone]),
                                style: e.normalizeStyle({ insetInlineStart: `${Math.max(N(A.end), A.lateUntil ? N(A.lateUntil) : 0) + 6}px` })
                              },
                              e.toDisplayString(S(A)),
                              7
                              /* TEXT, CLASS, STYLE */
                            )
                          ])
                        ], 8, Hg))),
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
        Dg,
        e.toDisplayString($.$t("这个项目还没有会议和任务")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Zg = /* @__PURE__ */ pe(Xg, [["__scopeId", "data-v-1efd3c33"]]), xg = {
  class: "mm-rv",
  "data-test": "mm-report-view"
}, ey = { class: "mm-rv__head" }, ty = { class: "mm-rv__meta" }, ly = { key: 0 }, ny = { key: 1 }, ay = {
  key: 2,
  class: "ok"
}, oy = ["aria-label"], sy = { key: 0 }, ry = { class: "mm-rv__hint" }, iy = ["innerHTML"], cy = /* @__PURE__ */ e.defineComponent({
  __name: "ReportView",
  props: {
    report: {},
    approverName: {}
  },
  setup(l) {
    const s = l, n = e.computed(() => s.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), i = e.computed(() => At.renderMarkdown(s.report.markdown || ""));
    return (d, a) => (e.openBlock(), e.createElementBlock("article", xg, [
      e.createElementVNode("header", ey, [
        e.createElementVNode("div", ty, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(l.report.kind === "summary" ? d.$t("项目总结报告") : d.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          l.report.periodFrom && l.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            ly,
            e.toDisplayString(d.$t("统计区间 {a} ~ {b}", { a: e.unref(Ot)(l.report.periodFrom), b: e.unref(Ot)(l.report.periodTo) })),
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
            ny,
            e.toDisplayString(d.$t("修改于 {t}", { t: e.unref(We)(l.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          l.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            ay,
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
          n.value.cancelled ? (e.openBlock(), e.createElementBlock("li", sy, [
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
        ], 8, oy),
        e.createElementVNode("p", ry, [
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
      }, null, 8, iy)
    ]));
  }
}), Il = /* @__PURE__ */ pe(cy, [["__scopeId", "data-v-776da457"]]), dy = {
  class: "mm-prp",
  "data-test": "mm-project-reports"
}, my = { class: "mm-prp__bar" }, uy = { class: "ss-muted" }, py = ["disabled"], vy = {
  key: 0,
  class: "ss-note warn"
}, ky = {
  key: 1,
  class: "ss-note danger"
}, gy = {
  key: 2,
  class: "ss-empty"
}, yy = { class: "mm-prp__stack" }, fy = ["disabled", "aria-label"], $y = ["aria-label"], Ny = ["tabindex", "aria-selected", "data-id", "data-test", "onClick"], Ey = ["disabled", "aria-label"], Vy = /* @__PURE__ */ e.defineComponent({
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
    const f = e.computed(() => {
      const h = [...n.project.weeklyReports ?? []];
      return r.value && !h.some(($) => $.id === r.value.id) && h.push(r.value), h.sort(($, E) => E.generatedAt - $.generatedAt);
    }), y = e.computed(() => f.value.find((h) => h.id === m.value) ?? f.value[0] ?? null), b = e.computed(() => ke.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [n.project.id, n.focusReportId], () => {
      m.value = n.focusReportId && f.value.some((h) => h.id === n.focusReportId) ? n.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => n.project.id, () => {
      r.value = null, c.value = "";
    });
    const B = e.ref(null), u = e.reactive({ left: !1, right: !1 });
    function p() {
      const h = B.value;
      if (!h) {
        u.left = !1, u.right = !1;
        return;
      }
      const $ = h.scrollWidth - h.clientWidth, E = Math.abs(h.scrollLeft), V = getComputedStyle(h).direction === "rtl", A = E <= 1, K = E >= $ - 1;
      u.left = $ > 1 && (V ? !K : !A), u.right = $ > 1 && (V ? !A : !K);
    }
    function g(h) {
      const $ = B.value;
      $ && $.scrollBy({ left: h * Math.max(160, $.clientWidth * 0.8), behavior: "smooth" });
    }
    function j(h) {
      const $ = B.value;
      !$ || $.scrollWidth <= $.clientWidth || Math.abs(h.deltaY) <= Math.abs(h.deltaX) || ($.scrollLeft += h.deltaY, h.preventDefault());
    }
    function z(h) {
      e.nextTick(() => {
        B.value?.querySelector(`[data-id="${CSS.escape(h)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    }
    function S(h) {
      m.value = h, z(h);
    }
    function C(h) {
      const $ = f.value;
      if (!$.length) return;
      const E = B.value ? getComputedStyle(B.value).direction === "rtl" : !1, V = Math.max(0, $.findIndex((K) => K.id === y.value?.id));
      let A = V;
      if (h.key === "ArrowRight") A = E ? V - 1 : V + 1;
      else if (h.key === "ArrowLeft") A = E ? V + 1 : V - 1;
      else if (h.key === "Home") A = 0;
      else if (h.key === "End") A = $.length - 1;
      else return;
      h.preventDefault(), A = Math.max(0, Math.min($.length - 1, A)), S($[A].id), e.nextTick(() => B.value?.querySelector(`[data-id="${CSS.escape($[A].id)}"]`)?.focus());
    }
    const M = typeof ResizeObserver < "u" ? new ResizeObserver(() => p()) : null;
    e.watch(B, (h, $) => {
      $ && M?.unobserve($), h && M?.observe(h), p();
    }), e.onMounted(p), e.watch(() => f.value.length, () => {
      e.nextTick(p);
    }), e.watch(() => y.value?.id, (h) => {
      h && z(h);
    });
    async function R() {
      a.value = !0, c.value = "", o.value = 0;
      const h = Date.now();
      N = setInterval(() => {
        o.value = Math.floor((Date.now() - h) / 1e3);
      }, 1e3);
      try {
        const $ = await ne("project.report.generate", { id: n.project.id });
        $?.id && (r.value = $, m.value = $.id), d.success(t.t("进度报告已生成")), i("changed");
      } catch ($) {
        c.value = se.errorMessage($);
      } finally {
        a.value = !1, N && clearInterval(N), N = null;
      }
    }
    return e.onBeforeUnmount(() => {
      N && clearInterval(N), M?.disconnect();
    }), (h, $) => (e.openBlock(), e.createElementBlock("div", dy, [
      e.createElementVNode("div", my, [
        e.createElementVNode(
          "p",
          uy,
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
        ], 8, py)) : e.createCommentVNode("v-if", !0)
      ]),
      a.value && o.value > 60 ? (e.openBlock(), e.createElementBlock("p", vy, [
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
      c.value ? (e.openBlock(), e.createElementBlock("p", ky, [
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
      f.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          e.createCommentVNode(" 上下结构（2026-12-02）：上面一行日期卡片，超出一行左右滚动选择；下面是选中的报告 "),
          e.createElementVNode("div", yy, [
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
                  "aria-label": h.$t("向左滚动"),
                  "data-test": "mm-report-prev",
                  onClick: $[0] || ($[0] = (E) => g(-1))
                }, [...$[5] || ($[5] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-left-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, fy)) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  ref_key: "listEl",
                  ref: B,
                  class: "mm-prp__list",
                  role: "listbox",
                  "aria-orientation": "horizontal",
                  "aria-label": h.$t("进度报告列表"),
                  onScrollPassive: p,
                  onWheel: j,
                  onKeydown: C
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(f.value, (E) => (e.openBlock(), e.createElementBlock("li", {
                      key: E.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        tabindex: E.id === y.value?.id ? 0 : -1,
                        "aria-selected": E.id === y.value?.id,
                        class: e.normalizeClass({ on: E.id === y.value?.id }),
                        "data-id": E.id,
                        "data-test": `mm-report-${E.id}`,
                        onClick: (V) => S(E.id)
                      }, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(E.periodFrom && E.periodTo ? `${e.unref(Ye)(E.periodFrom)} ~ ${e.unref(Ye)(E.periodTo)}` : e.unref(We)(E.generatedAt)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(h.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Ke)(E.stats?.completionRate), n: E.stats?.overdue ?? 0 })),
                          1
                          /* TEXT */
                        )
                      ], 10, Ny)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, $y),
                u.left || u.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !u.right,
                  "aria-label": h.$t("向右滚动"),
                  "data-test": "mm-report-next",
                  onClick: $[1] || ($[1] = (E) => g(1))
                }, [...$[6] || ($[6] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-arrow-right-s-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])], 8, Ey)) : e.createCommentVNode("v-if", !0)
              ],
              2
              /* CLASS */
            ),
            y.value ? (e.openBlock(), e.createBlock(Il, {
              key: 0,
              report: y.value
            }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
          ])
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        gy,
        e.toDisplayString(h.$t("还没有进度报告")),
        1
        /* TEXT */
      ))
    ]));
  }
}), by = /* @__PURE__ */ pe(Vy, [["__scopeId", "data-v-04251c77"]]), hy = {
  class: "mm-psm",
  "data-test": "mm-project-summary"
}, _y = {
  key: 0,
  class: "ss-note danger"
}, By = {
  key: 1,
  class: "ss-empty"
}, Sy = {
  key: 0,
  class: "mm-psm__wait",
  "data-test": "mm-summary-waiting"
}, wy = {
  key: 1,
  class: "mm-psm__wait failed",
  "data-test": "mm-summary-missing"
}, Dy = ["disabled"], Cy = {
  key: 0,
  class: "ss-note info"
}, Ty = {
  key: 1,
  class: "mm-psm__bar"
}, Iy = { class: "ss-muted" }, My = ["disabled"], Ay = ["disabled"], zy = ["disabled"], jy = { class: "ss-muted" }, Ly = ["disabled"], Fy = ["disabled"], Oy = {
  key: 2,
  class: "ss-note info"
}, Py = {
  key: 3,
  class: "ss-note ok"
}, Uy = ["aria-label"], Ry = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, d = Me.useDialog(), a = $e.useNotificationStore(), c = e.ref(!1), o = e.ref(""), m = e.ref(""), r = e.ref(!1), N = e.ref(""), f = e.ref(Date.now());
    let y = null;
    const b = e.computed(() => n.project.summary ?? null), B = e.computed(() => n.members?.find((C) => C.id === b.value?.approvedBy)?.name || ""), u = e.computed(() => {
      const C = n.project.closeCheck?.at, M = C ? Math.max(0, Math.floor((f.value - C) / 1e3)) : 0;
      return C ? M > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(M / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: M }) : t.t("生成完会自动显示在这里");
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
    async function p(C, M, R, h) {
      c.value = !0, o.value = C, m.value = "";
      try {
        return await ne(M, R), a.success(h), i("changed"), !0;
      } catch ($) {
        return m.value = se.errorMessage($), !1;
      } finally {
        c.value = !1, o.value = "";
      }
    }
    function g() {
      N.value = b.value?.markdown ?? "", r.value = !0;
    }
    async function j() {
      await p("save", "project.summary.save", { id: n.project.id, markdown: N.value }, t.t("总结报告已保存")) && (r.value = !1);
    }
    async function z(C) {
      C && !await d.confirm({
        title: t.t("重新生成总结报告"),
        message: b.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!b.value?.editedAt
      }) || await p("regen", "project.summary.regenerate", { id: n.project.id }, t.t("总结报告已重新生成"));
    }
    async function S() {
      await d.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await p("approve", "project.summary.approve", { id: n.project.id }, t.t("项目已归档"));
    }
    return (C, M) => (e.openBlock(), e.createElementBlock("div", hy, [
      m.value ? (e.openBlock(), e.createElementBlock("p", _y, [
        M[4] || (M[4] = e.createElementVNode(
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
        By,
        e.toDisplayString(C.$t("项目还在进行中。项目负责人「发起结项」且检查通过后，AI 会在这里生成项目总结报告（概况、关键决策、任务按期 / 延期完成情况、变更与裁决记录），审核通过后归档。")),
        1
        /* TEXT */
      )) : b.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          l.generating ? (e.openBlock(), e.createElementBlock("p", Cy, [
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
          l.project.status === "closing" && l.can.reviewSummary ? (e.openBlock(), e.createElementBlock("div", Ty, [
            r.value ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 1 },
              [
                e.createElementVNode(
                  "p",
                  jy,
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
                  onClick: M[2] || (M[2] = (R) => r.value = !1)
                }, e.toDisplayString(C.$t("取消")), 9, Ly),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || !N.value.trim(),
                  "data-test": "mm-summary-save",
                  onClick: j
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
                ], 8, Fy)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Iy,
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
                  onClick: g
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
                ], 8, My),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-regen",
                  onClick: M[1] || (M[1] = (R) => z(!0))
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
                    e.toDisplayString(C.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, Ay),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: c.value || l.generating,
                  "data-test": "mm-summary-approve",
                  onClick: S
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
                    e.toDisplayString(C.$t("审核通过并归档")),
                    1
                    /* TEXT */
                  )
                ], 8, zy)
              ],
              64
              /* STABLE_FRAGMENT */
            ))
          ])) : l.project.status === "closing" ? (e.openBlock(), e.createElementBlock("p", Oy, [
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
          ])) : l.project.status === "archived" ? (e.openBlock(), e.createElementBlock("p", Py, [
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
          r.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": M[3] || (M[3] = (R) => N.value = R),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": C.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, Uy)), [
            [e.vModelText, N.value]
          ]) : (e.openBlock(), e.createBlock(Il, {
            key: 5,
            report: b.value,
            "approver-name": B.value
          }, null, 8, ["report", "approver-name"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          l.generating || c.value && o.value === "regen" ? (e.openBlock(), e.createElementBlock("div", Sy, [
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
                e.toDisplayString(u.value),
                1
                /* TEXT */
              )
            ])
          ])) : (e.openBlock(), e.createElementBlock("div", wy, [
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
              onClick: M[0] || (M[0] = (R) => z(!1))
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
            ], 8, Dy)) : e.createCommentVNode("v-if", !0)
          ]))
        ],
        64
        /* STABLE_FRAGMENT */
      ))
    ]));
  }
}), qy = /* @__PURE__ */ pe(Ry, [["__scopeId", "data-v-a7ff6e93"]]), Ml = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!Ml) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const Tt = Ml.default, Hy = { class: "mm-pp" }, Ky = {
  key: 0,
  class: "mm-pp__chosen"
}, Wy = ["aria-label", "onClick"], Gy = { key: 1 }, Yy = { class: "mm-pp__search" }, Jy = ["placeholder"], Qy = ["aria-multiselectable"], Xy = { class: "mm-pp__dept" }, Zy = ["aria-selected", "disabled", "data-test", "onClick"], xy = { key: 0 }, ef = {
  key: 1,
  class: "ri-check-line",
  "aria-hidden": "true"
}, tf = {
  key: 0,
  class: "mm-pp__empty"
}, lf = /* @__PURE__ */ e.defineComponent({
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
      const y = n.modelValue;
      return Array.isArray(y) ? y : y ? [y] : [];
    }), c = (y) => a.value.includes(y), o = (y) => n.depts.find((b) => b.id === y)?.name || "", m = e.computed(() => n.people.filter((y) => !y.left)), r = e.computed(() => a.value.map((y) => n.people.find((b) => b.id === y)).filter((y) => !!y)), N = e.computed(() => {
      const y = [], b = /* @__PURE__ */ new Map();
      for (const B of m.value) {
        if (!Wt(B, o(B.deptId), d.value)) continue;
        const u = b.get(B.deptId) ?? [];
        u.push(B), b.set(B.deptId, u);
      }
      for (const B of n.depts) {
        const u = b.get(B.id);
        u?.length && y.push({ id: B.id, name: B.name, people: u }), b.delete(B.id);
      }
      for (const [B, u] of b) y.push({ id: B, name: o(B) || "—", people: u });
      return y;
    });
    function f(y) {
      if (!n.multiple) {
        i("update:modelValue", y);
        return;
      }
      if (c(y)) {
        if (n.locked?.includes(y)) return;
        i("update:modelValue", a.value.filter((b) => b !== y));
      } else
        i("update:modelValue", [...a.value, y]);
    }
    return (y, b) => (e.openBlock(), e.createElementBlock("div", Hy, [
      l.multiple && r.value.length ? (e.openBlock(), e.createElementBlock("div", Ky, [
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
              Gy,
              e.toDisplayString(l.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": y.$t("移除 {name}", { name: B.name }),
              onClick: (u) => f(B.id)
            }, [...b[1] || (b[1] = [
              e.createElementVNode(
                "i",
                { class: "ri-close-line" },
                null,
                -1
                /* CACHED */
              )
            ])], 8, Wy))
          ]))),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", Yy, [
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
          "onUpdate:modelValue": b[0] || (b[0] = (B) => d.value = B),
          type: "search",
          placeholder: y.$t("搜索姓名、部门")
        }, null, 8, Jy), [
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
          e.renderList(N.value, (B) => (e.openBlock(), e.createElementBlock("li", {
            key: B.id
          }, [
            e.createElementVNode(
              "p",
              Xy,
              e.toDisplayString(B.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(B.people, (u) => (e.openBlock(), e.createElementBlock("button", {
                key: u.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: c(u.id) }]),
                "aria-selected": c(u.id),
                disabled: l.locked?.includes(u.id) && c(u.id),
                "data-test": `mm-pp-${u.id}`,
                onClick: (p) => f(u.id)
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
                  xy,
                  e.toDisplayString(u.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                c(u.id) ? (e.openBlock(), e.createElementBlock("b", ef)) : e.createCommentVNode("v-if", !0)
              ], 10, Zy))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]))),
          128
          /* KEYED_FRAGMENT */
        )),
        N.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
          "li",
          tf,
          e.toDisplayString(y.$t("没有匹配的人员")),
          1
          /* TEXT */
        ))
      ], 12, Qy)
    ]));
  }
}), Xe = /* @__PURE__ */ pe(lf, [["__scopeId", "data-v-60f28bb6"]]), nf = {
  class: "mm-pmd",
  "data-test": "mm-project-members"
}, af = { class: "ss-muted" }, of = {
  key: 0,
  class: "ss-muted"
}, sf = {
  key: 1,
  class: "ss-note danger",
  "data-test": "mm-pm-error"
}, rf = ["disabled"], cf = /* @__PURE__ */ e.defineComponent({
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
    const n = l, i = s, d = e.ref([]), a = e.ref([]), c = e.ref([]), o = e.ref(!1), m = e.ref(""), r = e.computed(() => c.value.length !== n.memberIds.length || c.value.some((y) => !n.memberIds.includes(y))), N = e.computed(() => n.memberIds.filter((y) => !c.value.includes(y)).map((y) => d.value.find((b) => b.id === y)?.name || n.members?.find((b) => b.id === y)?.name || y));
    e.watch(() => n.open, async (y) => {
      if (y) {
        c.value = [...n.memberIds], m.value = "";
        try {
          const b = await ne("people.list"), B = (n.members ?? []).filter((u) => !(b?.people ?? []).some((p) => p.id === u.id)).map((u) => ({ ...u, left: !1 }));
          d.value = [...b?.people ?? [], ...B], a.value = b?.depts ?? [];
        } catch (b) {
          m.value = se.errorMessage(b);
        }
      }
    }, { immediate: !0 });
    async function f() {
      o.value = !0, m.value = "";
      try {
        const y = [.../* @__PURE__ */ new Set([n.ownerId, ...c.value])], b = await ne("project.members", { id: n.projectId, memberIds: y });
        i("saved", b);
      } catch (y) {
        m.value = se.errorMessage(y);
      } finally {
        o.value = !1;
      }
    }
    return (y, b) => (e.openBlock(), e.createBlock(Tt, {
      open: l.open,
      title: y.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: b[2] || (b[2] = (B) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: b[1] || (b[1] = (B) => i("close"))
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
        ], 8, rf)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", nf, [
          e.createElementVNode(
            "p",
            af,
            e.toDisplayString(y.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(Xe, {
            modelValue: c.value,
            "onUpdate:modelValue": b[0] || (b[0] = (B) => c.value = B),
            people: d.value,
            depts: a.value,
            locked: [l.ownerId],
            "locked-hint": y.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          N.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            of,
            e.toDisplayString(y.$t("将移除：{names}", { names: N.value.join(y.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          m.value ? (e.openBlock(), e.createElementBlock("p", sf, [
            b[3] || (b[3] = e.createElementVNode(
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
}), df = /* @__PURE__ */ pe(cf, [["__scopeId", "data-v-a1802897"]]), mf = {
  class: "mm-pd",
  "data-test": "mm-project-detail"
}, uf = {
  key: 0,
  class: "mm-pd__loading"
}, pf = {
  key: 1,
  class: "ss-note danger"
}, vf = { class: "mm-pd__head" }, kf = { class: "mm-pd__titlerow" }, gf = ["title"], yf = ["aria-label"], ff = ["aria-current"], $f = ["aria-label", "aria-expanded"], Nf = {
  key: 0,
  class: "mm-more__menu",
  role: "menu"
}, Ef = ["disabled"], Vf = ["disabled"], bf = { class: "mm-pd__metarow" }, hf = { class: "mm-pd__meta" }, _f = ["aria-label"], Bf = ["title", "aria-label"], Sf = ["title"], wf = {
  key: 0,
  class: "mm-pd__fail",
  "data-test": "mm-close-fail"
}, Df = ["aria-label"], Cf = { class: "ss-muted" }, Tf = { class: "mm-block-list" }, If = { class: "t" }, Mf = ["onClick"], Af = {
  class: "mm-pd__tabs",
  role: "tablist"
}, zf = ["aria-selected", "data-test", "onClick"], jf = { key: 0 }, ml = 10, Lf = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectDetail",
  props: {
    projectId: {},
    refreshSeq: { default: 0 },
    focus: { default: null }
  },
  emits: ["changed", "role"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = Me.useDialog(), a = $e.useNotificationStore(), c = e.ref(null), o = e.ref(!1), m = e.ref(!1), r = e.ref(""), N = e.ref("gantt"), f = e.ref(""), y = e.ref(null), b = e.ref(!1), B = e.ref(!1), u = e.ref(null), p = e.computed(() => c.value?.project ?? null), g = e.computed(() => p.value ? li(p.value.status) : 0), j = e.computed(() => !!p.value && p.value.ownerId === ke.value?.me.person?.id), z = e.computed(() => [
      { key: "gantt", title: t.t("甘特图"), count: void 0 },
      { key: "reports", title: t.t("进度报告"), count: p.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]), S = t.listSeparator(), C = e.computed(() => {
      const W = c.value?.members ?? [], I = p.value?.ownerId;
      return [...W.filter((_) => _.id === I), ...W.filter((_) => _.id !== I)];
    }), M = e.computed(() => C.value.length > ml ? C.value.slice(0, ml - 1) : C.value), R = e.computed(() => C.value.slice(M.value.length));
    let h = 0, $ = !1;
    async function E() {
      const W = n.projectId;
      if (!W) return;
      const I = ++h;
      o.value = !0;
      try {
        const _ = await ne("project.get", { id: W });
        if ($ || I !== h || W !== n.projectId) return;
        c.value = _, i("role", ti(_.project, ke.value?.me.person?.id)), r.value = "";
      } catch (_) {
        !$ && I === h && (r.value = se.errorMessage(_));
      } finally {
        !$ && I === h && (o.value = !1);
      }
    }
    e.watch(() => n.projectId, () => {
      c.value = null, y.value = null, b.value = !1, B.value = !1, f.value = "", N.value = "gantt", E();
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      E();
    }), e.watch(() => n.focus?.seq, () => {
      n.focus && (N.value = n.focus.tab, f.value = n.focus.reportId || "");
    }, { immediate: !0 });
    async function V() {
      if (!p.value || m.value) return;
      const W = p.value.id;
      if (!(!await d.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || $ || n.projectId !== W)) {
        m.value = !0, r.value = "";
        try {
          const _ = await ne("project.close", { id: W });
          if ($) return;
          if (n.projectId !== W) {
            i("changed");
            return;
          }
          _?.ok ? (y.value = null, a.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), N.value = "summary") : y.value = ai(_?.items), await E(), i("changed");
        } catch (_) {
          !$ && n.projectId === W && (r.value = se.errorMessage(_));
        } finally {
          $ || (m.value = !1);
        }
      }
    }
    async function A() {
      await E(), i("changed");
    }
    async function K() {
      B.value = !1, a.success(t.t("成员已更新")), await E(), i("changed");
    }
    function J(W) {
      b.value && u.value && !u.value.contains(W.target) && (b.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", J)), e.onBeforeUnmount(() => {
      $ = !0, document.removeEventListener("click", J);
    }), (W, I) => (e.openBlock(), e.createElementBlock("section", mf, [
      o.value && !c.value ? (e.openBlock(), e.createElementBlock("p", uf, [
        I[5] || (I[5] = e.createElementVNode(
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
      r.value ? (e.openBlock(), e.createElementBlock("p", pf, [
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
          e.createElementVNode("header", vf, [
            e.createElementVNode("div", kf, [
              e.createElementVNode("h3", {
                title: p.value.desc || void 0
              }, e.toDisplayString(p.value.name), 9, gf),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(ni)(p.value.status)]),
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
                "aria-label": W.$t("项目状态")
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(Sl), (_, Q) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: _ },
                    [
                      Q > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: Q <= g.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: Q < g.value, on: Q === g.value }]),
                        "aria-current": Q === g.value ? "step" : void 0
                      }, [
                        I[7] || (I[7] = e.createElementVNode(
                          "i",
                          { "aria-hidden": "true" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createTextVNode(
                          e.toDisplayString(e.unref(mt)[_]),
                          1
                          /* TEXT */
                        )
                      ], 10, ff)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ], 8, yf),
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
                    "aria-label": W.$t("更多"),
                    "aria-expanded": b.value,
                    "data-test": "mm-project-more",
                    onClick: I[0] || (I[0] = e.withModifiers((_) => b.value = !b.value, ["stop"]))
                  }, [...I[8] || (I[8] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, $f),
                  b.value ? (e.openBlock(), e.createElementBlock("div", Nf, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !c.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: I[1] || (I[1] = (_) => {
                        b.value = !1, B.value = !0;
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
                        e.toDisplayString(W.$t("编辑成员")),
                        1
                        /* TEXT */
                      )
                    ], 8, Ef),
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: I[2] || (I[2] = (_) => {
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
              c.value.can.close && p.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-btn primary",
                disabled: m.value,
                "data-test": "mm-project-close",
                onClick: V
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
              ], 8, Vf)) : e.createCommentVNode("v-if", !0)
            ]),
            e.createCommentVNode(" 负责人 / 成员数 / 创建时间 + 成员头像（2026-12-02 从概览挪上来） "),
            e.createElementVNode("div", bf, [
              e.createElementVNode(
                "p",
                hf,
                e.toDisplayString(W.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: c.value.ownerName, n: c.value.members.length, date: e.unref(Ot)(p.value.createdAt) })),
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
                  e.renderList(M.value, (_) => (e.openBlock(), e.createElementBlock("i", {
                    key: _.id,
                    role: "listitem",
                    class: e.normalizeClass({ owner: _.id === p.value.ownerId }),
                    style: e.normalizeStyle({ background: e.unref(fe)(_.name).color }),
                    title: _.id === p.value.ownerId ? W.$t("{name}（负责人）", { name: _.name }) : _.name,
                    "aria-label": _.name
                  }, e.toDisplayString(e.unref(fe)(_.name).text), 15, Bf))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                R.value.length ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  role: "listitem",
                  class: "more",
                  title: R.value.map((_) => _.name).join(e.unref(S)),
                  "data-test": "mm-project-members-more"
                }, "+" + e.toDisplayString(R.value.length), 9, Sf)) : e.createCommentVNode("v-if", !0)
              ], 8, _f)) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          y.value ? (e.openBlock(), e.createElementBlock("section", wf, [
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
                onClick: I[3] || (I[3] = (_) => y.value = null)
              }, [...I[12] || (I[12] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-close-line" },
                  null,
                  -1
                  /* CACHED */
                )
              ])], 8, Df)
            ]),
            e.createElementVNode(
              "p",
              Cf,
              e.toDisplayString(W.$t("结项要求：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("ul", Tf, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(y.value, (_) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${_.kind}-${_.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(yt)(_, c.value.tasks, { canArbitrate: !!c.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(yt)(_, c.value.tasks, { canArbitrate: !!c.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", If, [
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
                    onClick: (Q) => e.unref(Ce)(e.unref(yt)(_, c.value.tasks, { canArbitrate: !!c.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(yt)(_, c.value.tasks, { canArbitrate: !!c.value.can.close }).action) + " ",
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
                  ], 8, Mf)
                ]))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createElementVNode("nav", Af, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(z.value, (_) => (e.openBlock(), e.createElementBlock("button", {
                key: _.key,
                type: "button",
                role: "tab",
                "aria-selected": N.value === _.key,
                class: e.normalizeClass({ on: N.value === _.key }),
                "data-test": `mm-pd-tab-${_.key}`,
                onClick: (Q) => N.value = _.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(_.title),
                  1
                  /* TEXT */
                ),
                _.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  jf,
                  e.toDisplayString(_.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, zf))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          N.value === "gantt" ? (e.openBlock(), e.createBlock(Zg, {
            key: 1,
            meetings: c.value.meetings,
            tasks: c.value.tasks
          }, null, 8, ["meetings", "tasks"])) : N.value === "reports" ? (e.openBlock(), e.createBlock(by, {
            key: 2,
            project: p.value,
            "focus-report-id": f.value,
            "can-generate": c.value.can.generateReport ?? p.value.status !== "archived",
            onChanged: A
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(qy, {
            key: 3,
            project: p.value,
            can: c.value.can,
            members: c.value.members,
            generating: !!c.value.summaryGenerating,
            "is-owner": j.value,
            onChanged: A
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      c.value && p.value ? (e.openBlock(), e.createBlock(df, {
        key: 3,
        open: B.value,
        "project-id": p.value.id,
        "owner-id": p.value.ownerId,
        "member-ids": p.value.memberIds,
        members: c.value.members,
        onClose: I[4] || (I[4] = (_) => B.value = !1),
        onSaved: K
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Ff = /* @__PURE__ */ pe(Lf, [["__scopeId", "data-v-eaf6aae5"]]), Of = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, Pf = { class: "ss-field" }, Uf = ["placeholder"], Rf = { class: "ss-field" }, qf = ["placeholder"], Hf = { class: "mm-pcd__cols" }, Kf = { class: "mm-pcd__f" }, Wf = { class: "mm-pcd__f" }, Gf = { class: "ss-muted" }, Yf = {
  key: 0,
  class: "ss-note danger"
}, Jf = ["disabled"], Qf = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = e.ref([]), a = e.ref([]), c = e.ref(!1), o = e.ref(""), m = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), r = e.computed(() => [.../* @__PURE__ */ new Set([...m.ownerId ? [m.ownerId] : [], ...m.memberIds])]);
    e.watch(() => n.open, async (f) => {
      if (!f) return;
      const y = ke.value?.me.person?.id || "";
      Object.assign(m, { name: "", desc: "", ownerId: y, memberIds: y ? [y] : [] }), o.value = "";
      try {
        const b = await ne("people.list");
        d.value = b?.people ?? [], a.value = b?.depts ?? [];
      } catch (b) {
        o.value = se.errorMessage(b);
      }
    }, { immediate: !0 }), e.watch(() => m.ownerId, (f) => {
      f && !m.memberIds.includes(f) && (m.memberIds = [f, ...m.memberIds]);
    });
    async function N() {
      c.value = !0, o.value = "";
      try {
        const f = await ne("project.create", { name: m.name.trim(), desc: m.desc.trim(), ownerId: m.ownerId, memberIds: r.value });
        i("created", f);
      } catch (f) {
        o.value = se.errorMessage(f);
      } finally {
        c.value = !1;
      }
    }
    return (f, y) => (e.openBlock(), e.createBlock(Tt, {
      open: l.open,
      title: f.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: y[5] || (y[5] = (b) => i("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: y[4] || (y[4] = (b) => i("close"))
          },
          e.toDisplayString(f.$t("取消")),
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
            e.toDisplayString(f.$t("创建项目")),
            1
            /* TEXT */
          )
        ], 8, Jf)
      ]),
      default: e.withCtx(() => [
        e.createElementVNode("div", Of, [
          e.createElementVNode("label", Pf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(f.$t("项目名称")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": y[0] || (y[0] = (b) => m.name = b),
              type: "text",
              maxlength: "60",
              placeholder: f.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, Uf), [
              [e.vModelText, m.name]
            ])
          ]),
          e.createElementVNode("label", Rf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(f.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": y[1] || (y[1] = (b) => m.desc = b),
              rows: "3",
              placeholder: f.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, qf), [
              [e.vModelText, m.desc]
            ])
          ]),
          e.createElementVNode("div", Hf, [
            e.createElementVNode("div", Kf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(f.$t("项目负责人")),
                1
                /* TEXT */
              ),
              e.createVNode(Xe, {
                modelValue: m.ownerId,
                "onUpdate:modelValue": y[2] || (y[2] = (b) => m.ownerId = b),
                people: d.value,
                depts: a.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", Wf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(f.$t("项目成员（{n} 人）", { n: r.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(Xe, {
                modelValue: m.memberIds,
                "onUpdate:modelValue": y[3] || (y[3] = (b) => m.memberIds = b),
                people: d.value,
                depts: a.value,
                locked: m.ownerId ? [m.ownerId] : [],
                "locked-hint": f.$t("负责人"),
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"])
            ])
          ]),
          e.createElementVNode(
            "p",
            Gf,
            e.toDisplayString(f.$t("项目负责人自动成为成员；之后会议的主持人、参会人、任务负责人和接收任务的部门负责人也会自动加入。")),
            1
            /* TEXT */
          ),
          o.value ? (e.openBlock(), e.createElementBlock("p", Yf, [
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
}), Xf = /* @__PURE__ */ pe(Qf, [["__scopeId", "data-v-ed67c1d7"]]), Zf = {
  class: "mm-projects",
  "data-test": "mm-projects-tab"
}, xf = { class: "mm-pagehead" }, e1 = { class: "mm-search" }, t1 = ["placeholder", "aria-label"], l1 = { class: "mm-pagehead__right" }, n1 = ["aria-label"], a1 = ["aria-selected", "data-test", "onClick"], o1 = {
  key: 0,
  class: "ss-note danger"
}, s1 = { class: "mm-projects__grid" }, r1 = { class: "mm-plist" }, i1 = {
  key: 0,
  class: "mm-plist__empty"
}, c1 = {
  key: 1,
  class: "mm-plist__empty"
}, d1 = ["data-test", "onClick"], m1 = { class: "mm-pcard__top" }, u1 = {
  key: 0,
  class: "mm-pcard__over"
}, p1 = { class: "mm-pcard__bot" }, v1 = { class: "mm-bar" }, k1 = { class: "owner" }, g1 = { class: "mm-plist__foot" }, y1 = { class: "mm-projects__detail" }, f1 = {
  key: 1,
  class: "mm-projects__none"
}, $1 = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectsTab",
  emits: ["role"],
  setup(l, { expose: s, emit: n }) {
    const i = ["active", "closing", "archived"], d = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, a = $e.useNotificationStore(), c = e.ref([]), o = e.ref("active"), m = e.ref(""), r = e.ref(""), N = e.ref(0), f = e.ref(null), y = e.ref(!1), b = e.ref(!1), B = e.ref(""), u = n;
    function p(_) {
      bt.value = _, u("role", _);
    }
    e.watch(r, (_) => {
      _ || p("");
    });
    const g = e.computed(() => Object.fromEntries(i.map((_) => [_, c.value.filter((Q) => Q.status === _).length]))), j = e.computed(() => {
      const _ = m.value.trim().toLowerCase();
      return c.value.filter((Q) => Q.status === o.value && (!_ || `${Q.name} ${Q.ownerName}`.toLowerCase().includes(_)));
    }), z = (_) => typeof _.rate == "number" && Number.isFinite(_.rate) ? Ke(_.rate) : _l(_.done, _.total);
    async function S() {
      b.value = !0;
      try {
        const _ = await ne("project.list", {});
        c.value = Array.isArray(_) ? _ : [], B.value = "", M();
      } catch (_) {
        B.value = se.errorMessage(_);
      } finally {
        b.value = !1;
      }
    }
    let C = !0;
    function M() {
      const _ = c.value.find((Q) => Q.id === r.value);
      if (_) {
        _.status !== o.value && (o.value = _.status);
        return;
      }
      if (!(r.value && f.value)) {
        if (C && !g.value[o.value]) {
          const Q = i.find((oe) => g.value[oe] > 0);
          Q && (o.value = Q);
        }
        C = !1, r.value = j.value[0]?.id ?? "";
      }
    }
    e.watch(o, () => {
      j.value.some((_) => _.id === r.value) || (r.value = j.value[0]?.id ?? "");
    });
    function R(_) {
      r.value = _, f.value = null;
    }
    async function h(_) {
      if (c.value.some((Q) => Q.id === _)) return _;
      for (const Q of c.value)
        try {
          const oe = await ne("project.get", { id: Q.id });
          if (oe?.project?.weeklyReports?.some((ce) => ce.id === _) || oe?.project?.summary?.id === _) return Q.id;
        } catch {
        }
      return "";
    }
    async function $() {
      const _ = Oe.value;
      if (_.tab !== "projects") return;
      const Q = oi(_.link);
      if (!Q) return;
      let oe = Q.projectId || "", ce = Q.reportId;
      if (_.link?.kind === "report" && !_.link.anchor && (oe = await h(_.link.id), oe === _.link.id && (ce = void 0)), !oe) {
        a.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const U = c.value.find((F) => F.id === oe);
      U && (o.value = U.status), m.value = "", r.value = oe, f.value = { tab: Q.tab, reportId: ce, seq: _.seq };
    }
    e.watch(() => Oe.value.seq, () => {
      $();
    });
    async function E(_) {
      y.value = !1, a.success(t.t("项目已创建")), o.value = "active", m.value = "", await S(), _?.id && R(_.id);
    }
    let V = null, A = null, K = 0;
    function J() {
      V && clearTimeout(V), V = setTimeout(() => {
        V = null, K = Date.now(), S(), N.value += 1;
      }, 250);
    }
    function W() {
      V || Date.now() - K < 800 || J();
    }
    s({ refresh: W });
    let I = !1;
    return e.onMounted(async () => {
      K = Date.now(), await S(), !I && (await $(), !I && (A = Re((_) => {
        _.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(_.scope) || J();
      })));
    }), e.onBeforeUnmount(() => {
      I = !0, A?.(), A = null, V && clearTimeout(V), bt.value = "";
    }), (_, Q) => (e.openBlock(), e.createElementBlock("div", Zf, [
      e.createCommentVNode(" 顶栏（2026-12-02）：去掉「项目」标题；搜索对齐左侧项目列表，状态筛选对齐右侧详情 "),
      e.createElementVNode("header", xf, [
        e.createElementVNode("label", e1, [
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
            "onUpdate:modelValue": Q[0] || (Q[0] = (oe) => m.value = oe),
            type: "search",
            placeholder: _.$t("搜索项目"),
            "aria-label": _.$t("搜索项目"),
            "data-test": "mm-projects-search"
          }, null, 8, t1), [
            [e.vModelText, m.value]
          ])
        ]),
        e.createElementVNode("div", l1, [
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": _.$t("项目状态")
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
                onClick: (ce) => o.value = oe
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
              ], 10, a1)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, n1),
          Q[6] || (Q[6] = e.createElementVNode(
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
            onClick: Q[1] || (Q[1] = (oe) => y.value = !0)
          }, [
            Q[5] || (Q[5] = e.createElementVNode(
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
      B.value ? (e.openBlock(), e.createElementBlock("p", o1, [
        Q[7] || (Q[7] = e.createElementVNode(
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
      e.createElementVNode("div", s1, [
        e.createElementVNode("aside", r1, [
          b.value && !c.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            i1,
            e.toDisplayString(_.$t("加载中…")),
            1
            /* TEXT */
          )) : j.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            c1,
            e.toDisplayString(m.value ? _.$t("没有匹配的项目") : d[o.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(j.value, (oe) => (e.openBlock(), e.createElementBlock("button", {
              key: oe.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: oe.id === r.value }]),
              "data-test": `mm-project-card-${oe.id}`,
              onClick: (ce) => R(oe.id)
            }, [
              e.createElementVNode("span", m1, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(oe.name),
                  1
                  /* TEXT */
                ),
                oe.overdue > 0 ? (e.openBlock(), e.createElementBlock(
                  "span",
                  u1,
                  e.toDisplayString(_.$t("逾期 {n}", { n: oe.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", p1, [
                e.createElementVNode("i", v1, [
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
                  k1,
                  e.toDisplayString(oe.ownerName),
                  1
                  /* TEXT */
                )
              ])
            ], 10, d1))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode(
            "p",
            g1,
            e.toDisplayString(_.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", y1, [
          r.value ? (e.openBlock(), e.createBlock(Ff, {
            key: 0,
            "project-id": r.value,
            "refresh-seq": N.value,
            focus: f.value,
            onChanged: S,
            onRole: p
          }, null, 8, ["project-id", "refresh-seq", "focus"])) : (e.openBlock(), e.createElementBlock("div", f1, [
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
              e.toDisplayString(c.value.length ? _.$t("选择左侧的一个项目查看详情") : _.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !c.value.length && e.unref(ke)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: Q[2] || (Q[2] = (oe) => y.value = !0)
            }, [
              Q[8] || (Q[8] = e.createElementVNode(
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
      e.createVNode(Xf, {
        open: y.value,
        onClose: Q[3] || (Q[3] = (oe) => y.value = !1),
        onCreated: E
      }, null, 8, ["open"])
    ]));
  }
}), N1 = /* @__PURE__ */ pe($1, [["__scopeId", "data-v-952ccf24"]]), E1 = {
  class: "mm-rec",
  "data-test": "mm-rec"
}, V1 = { class: "mm-rec__tip" }, b1 = {
  class: "mm-rec__script",
  "data-test": "mm-rec-script"
}, h1 = { class: "mm-rec__bar" }, _1 = ["disabled"], B1 = {
  key: 0,
  class: "mm-rec__dot"
}, S1 = { class: "mm-rec__meter" }, w1 = {
  key: 0,
  class: "ss-note warn"
}, D1 = ["src"], C1 = {
  key: 2,
  class: "ss-note danger",
  "data-test": "mm-rec-error"
}, ul = 10, T1 = 15, I1 = /* @__PURE__ */ e.defineComponent({
  __name: "VoiceRecorder",
  props: {
    script: {},
    disabled: { type: Boolean }
  },
  emits: ["recorded", "reset"],
  setup(l, { emit: s }) {
    const n = s, i = e.ref("idle"), d = e.ref(0), a = e.ref(0), c = e.ref(""), o = e.ref("");
    let m = null, r = null, N = [], f = null, y = 0, b = null, B = 0;
    function u() {
      f && (clearInterval(f), f = null), y && (cancelAnimationFrame(y), y = 0);
      try {
        m?.getTracks().forEach((S) => S.stop());
      } catch {
      }
      m = null;
      try {
        b?.close();
      } catch {
      }
      b = null, a.value = 0;
    }
    function p() {
      for (const S of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(S)) return S;
        } catch {
        }
      return "";
    }
    async function g() {
      c.value = "", o.value && (URL.revokeObjectURL(o.value), o.value = ""), n("reset");
      try {
        m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (C) {
        c.value = C?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: C?.message || "-" }), u();
        return;
      }
      const S = p();
      try {
        r = S ? new MediaRecorder(m, { mimeType: S }) : new MediaRecorder(m);
      } catch (C) {
        c.value = t.t("这台电脑不支持录音：{p0}", { p0: C?.message || "-" }), u();
        return;
      }
      N = [], r.ondataavailable = (C) => {
        C.data && C.data.size && N.push(C.data);
      }, r.onstop = () => void z(r?.mimeType || S);
      try {
        b = new AudioContext();
        const C = b.createAnalyser();
        C.fftSize = 1024, b.createMediaStreamSource(m).connect(C);
        const M = new Uint8Array(C.fftSize), R = () => {
          C.getByteTimeDomainData(M);
          let h = 0;
          for (const $ of M) h = Math.max(h, Math.abs($ - 128));
          a.value = Math.min(100, Math.round(h / 128 * 140)), y = requestAnimationFrame(R);
        };
        R();
      } catch {
      }
      B = Date.now(), d.value = 0, i.value = "recording", r.start(250), f = setInterval(() => {
        d.value = Math.floor((Date.now() - B) / 1e3), d.value >= T1 && j();
      }, 200);
    }
    function j() {
      r && r.state !== "inactive" && r.stop(), f && (clearInterval(f), f = null);
    }
    async function z(S) {
      const C = Math.round((Date.now() - B) / 100) / 10;
      u(), i.value = "done", d.value = Math.round(C);
      const M = new Blob(N, { type: S || "audio/webm" });
      if (!M.size) {
        c.value = t.t("没有录到声音，请重录");
        return;
      }
      o.value = URL.createObjectURL(M);
      const R = new Uint8Array(await M.arrayBuffer());
      let h = "";
      for (let E = 0; E < R.length; E += 32768) h += String.fromCharCode(...R.subarray(E, E + 32768));
      const $ = /ogg/.test(S) ? "ogg" : /mp4/.test(S) ? "m4a" : "webm";
      n("recorded", { data: btoa(h), ext: $, seconds: C });
    }
    return e.onBeforeUnmount(() => {
      try {
        r && r.state !== "inactive" && r.stop();
      } catch {
      }
      u(), o.value && URL.revokeObjectURL(o.value);
    }), (S, C) => (e.openBlock(), e.createElementBlock("div", E1, [
      e.createElementVNode(
        "p",
        V1,
        e.toDisplayString(S.$t("请在安静的地方，用平时开会说话的音量和语速，朗读下面这段话：")),
        1
        /* TEXT */
      ),
      e.createElementVNode(
        "blockquote",
        b1,
        e.toDisplayString(l.script),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", h1, [
        i.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", i.value === "idle" ? "primary" : ""]),
          disabled: l.disabled,
          "data-test": "mm-rec-start",
          onClick: g
        }, [
          C[0] || (C[0] = e.createElementVNode(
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
        ], 10, _1)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: j
        }, [
          C[1] || (C[1] = e.createElementVNode(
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
            class: e.normalizeClass(["mm-rec__time", { live: i.value === "recording", short: d.value > 0 && d.value < ul && i.value !== "recording" }])
          },
          [
            i.value === "recording" ? (e.openBlock(), e.createElementBlock("i", B1)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(S.$t("{s} 秒", { s: d.value })),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        ),
        e.createElementVNode("i", S1, [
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
      i.value === "done" && d.value < ul ? (e.openBlock(), e.createElementBlock("p", w1, [
        C[2] || (C[2] = e.createElementVNode(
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
      }, null, 8, D1)) : e.createCommentVNode("v-if", !0),
      c.value ? (e.openBlock(), e.createElementBlock("p", C1, [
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
}), Al = /* @__PURE__ */ pe(I1, [["__scopeId", "data-v-f9d93abd"]]), M1 = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, A1 = { class: "mm-sp__head" }, z1 = { class: "ss-actions" }, j1 = ["disabled"], L1 = ["disabled", "title"], F1 = {
  key: 0,
  class: "ss-note warn"
}, O1 = { class: "ss-muted mm-sv__tip" }, P1 = {
  key: 2,
  class: "ss-note danger"
}, U1 = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, R1 = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, q1 = { class: "mm-sv__num" }, H1 = { class: "mm-sv__bar" }, K1 = { class: "mm-bar" }, W1 = { class: "mm-sv__tools" }, G1 = {
  class: "mm-subtabs",
  role: "tablist"
}, Y1 = ["aria-selected", "data-test", "onClick"], J1 = { class: "mm-search" }, Q1 = ["placeholder", "aria-label"], X1 = { class: "ss-table-wrap" }, Z1 = { class: "ss-table mm-sv__table" }, x1 = { class: "mm-sv__ck" }, e$ = ["checked", "disabled", "aria-label", "title"], t$ = { class: "num" }, l$ = { key: 0 }, n$ = {
  colspan: "7",
  class: "mm-sv__empty"
}, a$ = ["data-test"], o$ = { class: "mm-sv__ck" }, s$ = ["checked", "disabled", "aria-label", "title", "data-test", "onChange"], r$ = ["data-test"], i$ = { class: "mm-sv__st" }, c$ = ["title"], d$ = ["title", "data-test"], m$ = ["title", "data-test"], u$ = { class: "mono" }, p$ = ["data-test"], v$ = { class: "mono" }, k$ = { class: "num" }, g$ = ["disabled", "data-test", "onClick"], y$ = ["disabled", "onClick"], f$ = ["disabled", "data-test", "onClick"], $$ = ["disabled", "data-test", "title", "onClick"], N$ = ["disabled", "data-test", "onClick"], E$ = ["disabled", "data-test", "onClick"], V$ = ["disabled", "data-test", "onClick"], b$ = ["disabled", "data-test", "onClick"], h$ = ["disabled", "data-test", "onClick"], _$ = ["onClick"], B$ = { class: "mm-sv__foot" }, S$ = ["aria-label"], w$ = ["disabled", "aria-label"], D$ = ["aria-current", "onClick"], C$ = ["disabled", "aria-label"], T$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-import-dialog"
}, I$ = { class: "mm-sv__f" }, M$ = { class: "mm-sv__f" }, A$ = {
  key: 0,
  class: "ss-muted"
}, z$ = { class: "mm-sv__consent" }, j$ = {
  key: 0,
  class: "ss-note danger"
}, L$ = ["disabled"], F$ = {
  class: "mm-sv__imp",
  "data-test": "mm-vp-record-dialog"
}, O$ = { class: "mm-sv__f" }, P$ = {
  key: 0,
  class: "mm-sv__pick",
  "data-test": "mm-vp-rec-pick-hint"
}, U$ = { class: "mm-sv__consent" }, R$ = ["disabled"], q$ = { key: 0 }, H$ = { key: 1 }, K$ = {
  key: 1,
  class: "ss-note danger"
}, W$ = ["disabled"], G$ = 8, Y$ = /* @__PURE__ */ e.defineComponent({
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
    ], n = l, i = Me.useDialog(), d = $e.useNotificationStore(), a = e.ref([]), c = e.ref(!1), o = e.ref(!1), m = e.ref(""), r = e.ref({}), N = e.ref(null), f = e.ref("all"), y = e.ref(""), b = e.ref(1), B = e.ref(!1), u = e.reactive({ personId: "", path: "", consent: !1 }), p = e.ref(""), g = e.ref(null), j = e.ref(!1), z = e.reactive({ personId: "", consent: !1, recorded: null }), S = e.ref(""), C = e.computed(() => !!ke.value?.pushChannel || !!ke.value?.wecomConnected), M = e.computed(() => ke.value?.me.person?.id || ""), R = e.computed(() => !!ke.value?.me.isAdmin);
    function h(q) {
      const v = q.collectedBy && q.collectedBy !== q.person.id ? t.t("{name} 代为采集", { name: q.collectedByName || q.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: q.consentBy && q.consentBy !== q.person.id ? q.consentByName || q.consentBy : t.t("本人"), by: v });
    }
    function $(q) {
      const v = q.quality;
      return v ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: v.speechSec, snr: v.snrDb, lv: v.levelDb }) : "";
    }
    function E(q) {
      return (q.samples || []).map((v) => t.t("{title}（{s} 秒）", { title: v.meetingTitle || v.meetingId, s: v.seconds })).join(`
`);
    }
    const V = e.computed(() => ke.value?.pushChannel === "webhook"), A = e.computed(() => a.value.filter((q) => q.status === "collected").length), K = e.computed(() => _l(A.value, a.value.length)), J = (q) => q === "all" ? a.value.length : a.value.filter((v) => v.status === q).length, W = e.computed(() => a.value.filter((q) => f.value === "all" || q.status === f.value).filter((q) => Wt(q.person, q.deptName, y.value)).sort((q, v) => q.status === v.status ? (v.enrolledAt || 0) - (q.enrolledAt || 0) : q.status === "missing" ? -1 : 1)), I = e.computed(() => wl(W.value, b.value, G$)), _ = e.ref(/* @__PURE__ */ new Set()), Q = e.ref(null), oe = e.computed(() => _.value.size > 0), ce = e.computed(() => W.value.filter((q) => !q.left).map((q) => q.person.id)), U = e.computed(() => Dl(_.value, ce.value));
    e.watch([U, Q], ([q, v]) => {
      v && (v.indeterminate = q === "some");
    }, { immediate: !0 });
    const F = e.computed(() => il(a.value, _.value)), D = e.computed(() => a.value.filter((q) => !q.left && q.status === "missing").length), ae = e.computed(() => oe.value ? t.t("复制所选 {n} 人的链接", { n: F.value.rows.length }) : D.value ? t.t("复制采集链接（未采集 {n} 人）", { n: D.value }) : t.t("复制采集链接")), k = e.computed(() => oe.value ? V.value ? t.t("发到企微群（所选 {n} 人）", { n: F.value.rows.length }) : t.t("推送给所选 {n} 人", { n: F.value.rows.length }) : V.value ? t.t("发送到企微群（未采集 {n} 人）", { n: D.value }) : t.t("推送到企微（未采集 {n} 人）", { n: D.value }));
    function x(q) {
      if (q.left) return;
      const v = new Set(_.value);
      v.has(q.person.id) ? v.delete(q.person.id) : v.add(q.person.id), _.value = v;
    }
    function H() {
      _.value = si(_.value, ce.value);
    }
    function de() {
      _.value = /* @__PURE__ */ new Set();
    }
    async function X() {
      c.value = !0;
      try {
        const q = await ne("voiceprint.list");
        if (a.value = Array.isArray(q) ? q : [], _.value.size) {
          const v = new Set(a.value.filter((G) => !G.left).map((G) => G.person.id)), w = new Set([..._.value].filter((G) => v.has(G)));
          w.size !== _.value.size && (_.value = w);
        }
        m.value = "";
      } catch (q) {
        m.value = se.errorMessage(q);
      } finally {
        c.value = !1;
      }
    }
    e.watch(() => n.refreshSeq, () => {
      X();
    }, { immediate: !0 }), e.watch(() => z.personId, () => {
      z.consent = !1;
    });
    const L = (q) => a.value.find((v) => v.person.id === q)?.person.name || n.people.find((v) => v.id === q)?.name || q, T = e.computed(() => {
      const q = a.value.find((G) => G.person.id === z.personId), v = q?.person || n.people.find((G) => G.id === z.personId), w = q?.deptName || n.depts.find((G) => G.id === v?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: w,
        name: v?.name || ""
      });
    });
    async function Y() {
      const q = await ne("voiceprint.link"), v = {};
      if (q && typeof q == "object" && Array.isArray(q.links))
        for (const ue of q.links) ue?.personId && ue.url && (v[ue.personId] = ue.url);
      const w = ke.value?.me.person?.id, G = Dt(q);
      if (w && G && !v[w] && (v[w] = G), !Object.keys(v).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return r.value = v, v;
    }
    async function re() {
      o.value = !0, m.value = "";
      try {
        const q = await Y(), v = il(a.value, _.value, { fallbackAll: !0 }), w = v.rows.filter((ue) => q[ue.person.id]);
        if (!w.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const G = w.map((ue) => `${ue.person.name}${ue.deptName ? ` · ${ue.deptName}` : ""}${t.t("：")}${q[ue.person.id]}`).join(`
`);
        await Ct(G) ? d.success(v.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: w.length }) : v.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: w.length }) : t.t("已复制 {n} 人的采集链接", { n: w.length })) : m.value = t.t("复制失败，请重试");
      } catch (q) {
        m.value = se.errorMessage(q);
      } finally {
        o.value = !1;
      }
    }
    async function me(q) {
      o.value = !0, m.value = "";
      try {
        const w = (r.value[q.person.id] ? r.value : await Y())[q.person.id];
        if (!w) throw new Error(t.t("没拿到 {name} 的采集链接", { name: q.person.name }));
        await Ct(w) && d.success(t.t("已复制 {name} 的采集链接", { name: q.person.name }));
      } catch (v) {
        m.value = se.errorMessage(v);
      } finally {
        o.value = !1;
      }
    }
    async function ye() {
      const q = F.value, v = q.mode === "picked", w = v && q.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: q.collected }) : "";
      if (await i.confirm({
        title: V.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: v ? (V.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: q.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: q.rows.length })) + w : V.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        o.value = !0, m.value = "", N.value = null;
        try {
          const ue = await ne(
            "voiceprint.send",
            v ? { personIds: q.rows.map((De) => De.person.id) } : void 0
          );
          N.value = { sent: Number(ue?.sent) || 0, failed: Array.isArray(ue?.failed) ? ue.failed : [] }, ue?.skipped ? d.success(t.t("所有人都已采集过声纹，不用再发")) : N.value.failed.length || d.success(ue?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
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
          await ne("voiceprint.delete", { personId: q.person.id }), d.success(t.t("已删除并撤回授权")), await X();
        } catch (w) {
          m.value = se.errorMessage(w);
        } finally {
          o.value = !1;
        }
      }
    }
    async function Ee(q) {
      if (await i.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: q.person.name, n: q.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        o.value = !0, m.value = "";
        try {
          await ne("voiceprint.samples.clear", { personId: q.person.id }), d.success(t.t("已删除补充样本")), await X();
        } catch (w) {
          m.value = se.errorMessage(w);
        } finally {
          o.value = !1;
        }
      }
    }
    async function we(q) {
      const v = !q.autoLearn;
      if (!(!v && !await i.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: q.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        o.value = !0, m.value = "";
        try {
          await ne("voiceprint.autoLearn.set", { enabled: v, ...q.person.id !== M.value ? { personId: q.person.id } : {} }), d.success(v ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await X();
        } catch (w) {
          m.value = se.errorMessage(w);
        } finally {
          o.value = !1;
        }
      }
    }
    function ge(q) {
      Object.assign(u, { personId: q, path: "", consent: !1 }), p.value = "", g.value && (g.value.value = ""), B.value = !0;
    }
    function Te(q) {
      const v = q.target.files?.[0];
      u.path = di(v), p.value = v && !u.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function Ie() {
      o.value = !0, p.value = "";
      try {
        await ne("voiceprint.enroll", { personId: u.personId, path: u.path, consent: !0 }), B.value = !1, d.success(t.t("声纹已采集")), await X();
      } catch (q) {
        p.value = se.errorMessage(q);
      } finally {
        o.value = !1;
      }
    }
    function Be(q) {
      Object.assign(z, { personId: q, consent: !1, recorded: null }), S.value = "", j.value = !0;
    }
    async function Se() {
      if (!(!z.recorded || !z.personId)) {
        o.value = !0, S.value = "";
        try {
          const q = await ne("voiceprint.enrollData", {
            personId: z.personId,
            consent: !0,
            data: z.recorded.data,
            ext: z.recorded.ext
          });
          j.value = !1, d.success(q?.seconds ? t.t("声纹已采集（{s} 秒）", { s: q.seconds }) : t.t("声纹已采集")), await X();
        } catch (q) {
          S.value = se.errorMessage(q);
        } finally {
          o.value = !1;
        }
      }
    }
    return (q, v) => (e.openBlock(), e.createElementBlock("div", M1, [
      e.createElementVNode("header", A1, [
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
        e.createElementVNode("div", z1, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value || oe.value && !F.value.rows.length,
            "data-test": "mm-vp-copy",
            onClick: re
          }, [
            v[16] || (v[16] = e.createElementVNode(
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
          ], 8, j1),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !C.value || oe.value && !F.value.rows.length,
            title: C.value ? "" : q.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: ye
          }, [
            v[17] || (v[17] = e.createElementVNode(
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
          ], 8, L1)
        ])
      ]),
      C.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", F1, [
        v[18] || (v[18] = e.createElementVNode(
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
        O1,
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
                e.toDisplayString(q.$t("，{b} 人失败：{names}", { b: N.value.failed.length, names: N.value.failed.slice(0, 6).map((w) => q.$t("{p0}（{p1}）", { p0: L(w.personId), p1: e.unref(be)(w.error, q.$t("发送失败")) })).join(q.$t("；")) })),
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
      m.value ? (e.openBlock(), e.createElementBlock("p", P1, [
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
      oe.value ? (e.openBlock(), e.createElementBlock("div", U1, [
        v[20] || (v[20] = e.createElementVNode(
          "i",
          { class: "ri-checkbox-multiple-line" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("span", null, [
          e.createTextVNode(
            e.toDisplayString(q.$t("已选 {n} 人", { n: F.value.rows.length })),
            1
            /* TEXT */
          ),
          F.value.collected ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createTextVNode(
                e.toDisplayString(q.$t("（其中 {k} 人已采集，会收到重新采集邀请）", { k: F.value.collected })),
                1
                /* TEXT */
              )
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        v[21] || (v[21] = e.createElementVNode(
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
            onClick: de
          },
          e.toDisplayString(q.$t("清空选择")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("div", R1, [
        e.createElementVNode("div", q1, [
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
        e.createElementVNode("div", H1, [
          e.createElementVNode("i", K1, [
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
            e.toDisplayString(q.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: K.value, n: a.value.length - A.value })),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createElementVNode("div", W1, [
        e.createElementVNode("nav", G1, [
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
                f.value = w.key, b.value = 1;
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
            ], 10, Y1)),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        v[25] || (v[25] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", J1, [
          v[22] || (v[22] = e.createElementVNode(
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
            "onUpdate:modelValue": v[0] || (v[0] = (w) => y.value = w),
            type: "search",
            placeholder: q.$t("搜索员工"),
            "aria-label": q.$t("搜索员工"),
            onInput: v[1] || (v[1] = (w) => b.value = 1)
          }, null, 40, Q1), [
            [e.vModelText, y.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: v[2] || (v[2] = (w) => Be(""))
        }, [
          v[23] || (v[23] = e.createElementVNode(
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
          onClick: v[3] || (v[3] = (w) => ge(""))
        }, [
          v[24] || (v[24] = e.createElementVNode(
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
      e.createElementVNode("div", X1, [
        e.createElementVNode("table", Z1, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", x1, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: Q,
                  type: "checkbox",
                  checked: U.value === "all",
                  disabled: !ce.value.length,
                  "aria-label": q.$t("全选当前筛选结果"),
                  title: q.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: ce.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: H
                }, null, 40, e$)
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
                t$,
                e.toDisplayString(q.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            I.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", l$, [
              e.createElementVNode(
                "td",
                n$,
                e.toDisplayString(c.value ? q.$t("加载中…") : q.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.value.rows, (w) => (e.openBlock(), e.createElementBlock("tr", {
                key: w.person.id,
                class: e.normalizeClass({ picked: _.value.has(w.person.id) }),
                "data-test": `mm-vp-row-${w.person.id}`
              }, [
                e.createElementVNode("td", o$, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: _.value.has(w.person.id),
                    disabled: !!w.left,
                    "aria-label": q.$t("选择 {name}", { name: w.person.name }),
                    title: w.left ? q.$t("已离职，不能发送") : "",
                    "data-test": `mm-vp-pick-${w.person.id}`,
                    onChange: (G) => x(w)
                  }, null, 40, s$)
                ]),
                e.createElementVNode("td", null, [
                  e.createVNode(rt, {
                    name: w.person.name
                  }, null, 8, ["name"]),
                  w.left ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sv__left",
                    "data-test": `mm-vp-left-${w.person.id}`
                  }, e.toDisplayString(q.$t("已离职")), 9, r$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(w.deptName || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", null, [
                  e.createElementVNode("span", i$, [
                    e.createElementVNode("span", {
                      class: e.normalizeClass(["ss-chip", w.status === "collected" ? "ok" : "warn"]),
                      title: $(w)
                    }, e.toDisplayString(w.status === "collected" ? q.$t("已采集") : q.$t("未采集")), 11, c$),
                    w.needsUpdate ? (e.openBlock(), e.createElementBlock("span", {
                      key: 0,
                      class: "ss-chip warn",
                      title: q.$t("这份声纹是旧模型采的。本机已装更准的声纹模型，请本人用采集链接重录一次（只要有一位参会人还是旧声纹，整场就只能用旧模型认人）"),
                      "data-test": `mm-vp-old-${w.person.id}`
                    }, e.toDisplayString(q.$t("建议重录")), 9, d$)) : e.createCommentVNode("v-if", !0),
                    w.autoLearn ? (e.openBlock(), e.createElementBlock("span", {
                      key: 1,
                      class: "mm-sv__learn",
                      title: q.$t("确认会议发言后，用本人的发言自动补充声纹"),
                      "data-test": `mm-vp-learn-${w.person.id}`
                    }, [
                      v[26] || (v[26] = e.createElementVNode(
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
                    ], 8, m$)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("td", u$, [
                  e.createTextVNode(
                    e.toDisplayString(w.consentAt ? e.unref(We)(w.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  w.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${w.person.id}`
                  }, e.toDisplayString(h(w)), 9, p$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  v$,
                  e.toDisplayString(w.enrolledAt ? e.unref(We)(w.enrolledAt) : "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", k$, [
                  w.status === "collected" && w.left ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link danger",
                    disabled: o.value,
                    "data-test": `mm-vp-del-${w.person.id}`,
                    onClick: (G) => he(w)
                  }, e.toDisplayString(q.$t("删除（已离职）")), 9, g$)) : w.status === "collected" ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      w.person.id === M.value ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": "mm-vp-learn-toggle",
                            onClick: (G) => we(w)
                          }, e.toDisplayString(w.autoLearn ? q.$t("关闭会议补充") : q.$t("开启会议补充")), 9, y$),
                          v[27] || (v[27] = e.createElementVNode(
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
                            onClick: (G) => we(w)
                          }, e.toDisplayString(q.$t("关闭会议补充")), 9, f$),
                          v[28] || (v[28] = e.createElementVNode(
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
                      w.extraCount && (w.person.id === M.value || R.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: o.value,
                            "data-test": `mm-vp-samples-clear-${w.person.id}`,
                            title: E(w),
                            onClick: (G) => Ee(w)
                          }, e.toDisplayString(q.$t("删除补充样本")), 9, $$),
                          v[29] || (v[29] = e.createElementVNode(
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
                          }, e.toDisplayString(q.$t("复制重录链接")), 9, N$),
                          v[30] || (v[30] = e.createElementVNode(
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
                      }, e.toDisplayString(q.$t("现场重录")), 9, E$),
                      v[31] || (v[31] = e.createElementVNode(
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
                      }, e.toDisplayString(q.$t("删除（撤回授权）")), 9, V$)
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
                      }, e.toDisplayString(q.$t("现场录音")), 9, b$),
                      v[32] || (v[32] = e.createElementVNode(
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
                      }, e.toDisplayString(q.$t("复制链接")), 9, h$),
                      v[33] || (v[33] = e.createElementVNode(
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
                      }, e.toDisplayString(q.$t("代为采集")), 9, _$)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ], 10, a$))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ]),
      e.createElementVNode("footer", B$, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(q.$t("共 {n} 人", { n: W.value.length })),
          1
          /* TEXT */
        ),
        v[36] || (v[36] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        I.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": q.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: I.value.page <= 1,
            "aria-label": q.$t("上一页"),
            onClick: v[4] || (v[4] = (w) => b.value = I.value.page - 1)
          }, [...v[34] || (v[34] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, w$),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(I.value.pages, (w) => (e.openBlock(), e.createElementBlock("button", {
              key: w,
              type: "button",
              class: e.normalizeClass({ on: w === I.value.page }),
              "aria-current": w === I.value.page ? "page" : void 0,
              onClick: (G) => b.value = w
            }, e.toDisplayString(w), 11, D$))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: I.value.page >= I.value.pages,
            "aria-label": q.$t("下一页"),
            onClick: v[5] || (v[5] = (w) => b.value = I.value.page + 1)
          }, [...v[35] || (v[35] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, C$)
        ], 8, S$)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createVNode(Tt, {
        open: B.value,
        title: q.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: q.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: v[9] || (v[9] = (w) => B.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: v[8] || (v[8] = (w) => B.value = !1)
            },
            e.toDisplayString(q.$t("取消")),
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
              e.toDisplayString(q.$t("校验并采集")),
              1
              /* TEXT */
            )
          ], 8, L$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", T$, [
            e.createElementVNode("div", I$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(q.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Xe, {
                modelValue: u.personId,
                "onUpdate:modelValue": v[6] || (v[6] = (w) => u.personId = w),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 200
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("label", M$, [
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
              u.path ? (e.openBlock(), e.createElementBlock(
                "small",
                A$,
                e.toDisplayString(u.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", z$, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": v[7] || (v[7] = (w) => u.consent = w),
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
                e.toDisplayString(q.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", j$, [
              v[37] || (v[37] = e.createElementVNode(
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
      e.createVNode(Tt, {
        open: j.value,
        title: q.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: q.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: v[15] || (v[15] = (w) => j.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: v[14] || (v[14] = (w) => j.value = !1)
            },
            e.toDisplayString(q.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !z.personId || !z.recorded || !z.consent,
            "data-test": "mm-vp-rec-submit",
            onClick: Se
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
          ], 8, W$)
        ]),
        default: e.withCtx(() => [
          e.createElementVNode("div", F$, [
            e.createElementVNode("div", O$, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(q.$t("员工")),
                1
                /* TEXT */
              ),
              e.createVNode(Xe, {
                modelValue: z.personId,
                "onUpdate:modelValue": v[10] || (v[10] = (w) => z.personId = w),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              z.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                P$,
                e.toDisplayString(q.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            j.value ? (e.openBlock(), e.createBlock(Al, {
              key: 0,
              script: T.value,
              disabled: o.value,
              onRecorded: v[11] || (v[11] = (w) => z.recorded = w),
              onReset: v[12] || (v[12] = (w) => z.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", U$, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": v[13] || (v[13] = (w) => z.consent = w),
                type: "checkbox",
                disabled: !z.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, R$), [
                [e.vModelCheckbox, z.consent]
              ]),
              z.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                H$,
                e.toDisplayString(z.personId === M.value ? q.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : q.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                q$,
                e.toDisplayString(q.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            S.value ? (e.openBlock(), e.createElementBlock("p", K$, [
              v[38] || (v[38] = e.createElementVNode(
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
}), J$ = /* @__PURE__ */ pe(Y$, [["__scopeId", "data-v-69ad4877"]]), Q$ = {
  class: "mm-so",
  "data-test": "mm-org"
}, X$ = { class: "mm-sp__head" }, Z$ = { class: "ss-actions" }, x$ = ["disabled"], eN = ["disabled"], tN = {
  key: 0,
  class: "ss-note warn"
}, lN = {
  key: 1,
  class: "ss-note warn",
  "data-test": "mm-org-warnings"
}, nN = {
  key: 2,
  class: "ss-note danger"
}, aN = {
  key: 3,
  class: "mm-so__last",
  "data-test": "mm-org-last"
}, oN = { class: "mm-so__lasthead" }, sN = {
  key: 0,
  class: "ss-chip bad"
}, rN = {
  key: 0,
  class: "ss-note danger"
}, iN = { class: "mm-so__diff" }, cN = ["disabled", "aria-expanded", "onClick"], dN = {
  key: 1,
  class: "mm-so__names"
}, mN = {
  key: 4,
  class: "ss-muted"
}, uN = { class: "mm-so__cols" }, pN = ["aria-label"], vN = { class: "mm-so__cap" }, kN = ["data-test", "onClick"], gN = {
  key: 0,
  class: "ss-muted"
}, yN = { class: "ss-table-wrap" }, fN = { class: "ss-table" }, $N = { key: 0 }, NN = {
  colspan: "7",
  class: "mm-so__empty"
}, EN = ["data-test"], VN = ["placeholder"], bN = ["placeholder"], hN = { class: "mm-so__ops" }, _N = ["disabled", "onClick"], BN = ["title"], SN = { class: "mono" }, wN = { class: "mm-so__ops" }, DN = ["data-test", "onClick"], CN = /* @__PURE__ */ e.defineComponent({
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
    ], i = l, d = s, a = $e.useNotificationStore(), c = e.ref(!1), o = e.ref(""), m = e.ref(null), r = e.ref(""), N = e.ref(""), f = e.computed(() => !!ke.value?.wecomConnected), y = (E) => ke.value?.org.source !== "demo" || !!E.wecomIdManual, b = (E) => E.mobile || E.wecomUserId && y(E) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), B = e.ref(""), u = e.reactive({ mobile: "", wecomUserId: "" });
    function p(E) {
      B.value = E.id, u.mobile = E.mobile || "", u.wecomUserId = E.wecomUserId && y(E) ? E.wecomUserId : "";
    }
    async function g(E) {
      c.value = !0, o.value = "";
      try {
        const V = { personId: E.id, mobile: u.mobile.trim() };
        (u.wecomUserId.trim() || y(E)) && (V.wecomUserId = u.wecomUserId.trim()), await ne("org.person.contact", V), B.value = "", a.success(t.t("已保存")), d("changed");
      } catch (V) {
        o.value = se.errorMessage(V);
      } finally {
        c.value = !1;
      }
    }
    async function j() {
      c.value = !0, o.value = "";
      try {
        const E = await ne("org.importFile");
        if (!E) return;
        m.value = E, a.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: E.added.length, b: E.changed.length, c: E.left.length })), d("changed");
      } catch (E) {
        o.value = se.errorMessage(E);
      } finally {
        c.value = !1;
      }
    }
    const z = e.computed(() => m.value ?? ke.value?.org.lastSync ?? null), S = e.computed(() => i.people.filter((E) => E.deptId === N.value && !E.left)), C = (E) => i.people.find((V) => V.id === E)?.name || E, M = (E) => i.people.filter((V) => V.deptId === E && !V.left).length, R = (E) => E.leaderIds.map(C).join(t.t("、")), h = (E) => {
      const V = i.depts.find((A) => A.id === N.value);
      return V ? V.leaderIds.indexOf(E) + 1 : 0;
    };
    e.watch(() => i.depts, (E) => {
      E.some((V) => V.id === N.value) || (N.value = E[0]?.id ?? "");
    }, { immediate: !0 });
    async function $() {
      c.value = !0, o.value = "";
      try {
        const E = await ne("org.sync");
        m.value = E, E?.error ? o.value = be(E.error, t.t("同步出错")) : a.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: E?.added?.length ?? 0, b: E?.changed?.length ?? 0, c: E?.left?.length ?? 0 })), d("changed");
      } catch (E) {
        o.value = se.errorMessage(E);
      } finally {
        c.value = !1;
      }
    }
    return (E, V) => (e.openBlock(), e.createElementBlock("div", Q$, [
      e.createElementVNode("header", X$, [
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
              onClick: V[0] || (V[0] = (A) => e.unref(Ae)(e.unref(Ue).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(E.$t("去企微后台导出")) + " ",
                1
                /* TEXT */
              ),
              V[4] || (V[4] = e.createElementVNode(
                "i",
                { class: "ri-external-link-line" },
                null,
                -1
                /* CACHED */
              ))
            ])
          ])
        ]),
        e.createElementVNode("div", Z$, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: c.value,
            "data-test": "mm-org-import",
            onClick: j
          }, [
            V[5] || (V[5] = e.createElementVNode(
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
          ], 8, x$),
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
              e.toDisplayString(E.$t("立即同步")),
              1
              /* TEXT */
            )
          ], 8, eN)
        ])
      ]),
      f.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", tN, [
        V[6] || (V[6] = e.createElementVNode(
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
      z.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", lN, [
        V[7] || (V[7] = e.createElementVNode(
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
      o.value ? (e.openBlock(), e.createElementBlock("p", nN, [
        V[8] || (V[8] = e.createElementVNode(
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
      z.value ? (e.openBlock(), e.createElementBlock("section", aN, [
        e.createElementVNode("div", oN, [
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
            e.toDisplayString(e.unref(We)(z.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(E.$t("操作人 {name}", { name: C(z.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", z.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(z.value.source === "wecom" ? E.$t("企微通讯录") : z.value.source === "import" ? E.$t("导入的通讯录") : E.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          z.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            sN,
            e.toDisplayString(E.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        z.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          rN,
          e.toDisplayString(e.unref(be)(z.value.error, E.$t("同步出错"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", iN, [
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
                ], 8, cN)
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
          dN,
          e.toDisplayString(z.value[r.value].map(C).join(E.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        mN,
        e.toDisplayString(E.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", uN, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": E.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            vN,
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
                e.toDisplayString(E.$t("{n} 人", { n: M(A.id) })) + " · " + e.toDisplayString(E.$t("负责人 {names}", { names: R(A) || "—" })),
                1
                /* TEXT */
              )
            ], 10, kN))),
            128
            /* KEYED_FRAGMENT */
          )),
          l.depts.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            gN,
            e.toDisplayString(E.$t("还没有部门")),
            1
            /* TEXT */
          ))
        ], 8, pN),
        e.createElementVNode("div", yN, [
          e.createElementVNode("table", fN, [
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
                V[9] || (V[9] = e.createElementVNode(
                  "th",
                  null,
                  null,
                  -1
                  /* CACHED */
                ))
              ])
            ]),
            e.createElementVNode("tbody", null, [
              S.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", $N, [
                e.createElementVNode(
                  "td",
                  NN,
                  e.toDisplayString(E.$t("这个部门没有成员")),
                  1
                  /* TEXT */
                )
              ])),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(S.value, (A) => (e.openBlock(), e.createElementBlock("tr", {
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
                    e.toDisplayString(A.leaderId ? C(A.leaderId) : "—"),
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
                      e.toDisplayString(h(A.id) === 1 ? E.$t("第一负责人") : E.$t("负责人 {n}", { n: h(A.id) })),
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
                          "onUpdate:modelValue": V[1] || (V[1] = (K) => u.wecomUserId = K),
                          class: "mm-so__in mono",
                          placeholder: E.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, VN), [
                          [e.vModelText, u.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": V[2] || (V[2] = (K) => u.mobile = K),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: E.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, bN), [
                          [e.vModelText, u.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", hN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: c.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (K) => g(A)
                        }, e.toDisplayString(E.$t("保存")), 9, _N),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: V[3] || (V[3] = (K) => B.value = "")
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
                        title: b(A)
                      }, e.toDisplayString(A.wecomUserId && y(A) ? A.wecomUserId : "—"), 9, BN),
                      e.createElementVNode(
                        "td",
                        SN,
                        e.toDisplayString(A.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", wN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${A.id}`,
                          onClick: (K) => p(A)
                        }, e.toDisplayString(E.$t("编辑")), 9, DN)
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ], 8, EN))),
                128
                /* KEYED_FRAGMENT */
              ))
            ])
          ])
        ])
      ])
    ]));
  }
}), TN = /* @__PURE__ */ pe(CN, [["__scopeId", "data-v-2128e70b"]]), IN = {
  class: "mm-sr",
  "data-test": "mm-roles"
}, MN = { class: "mm-sp__head" }, AN = {
  key: 0,
  class: "ss-note danger"
}, zN = { class: "mm-sr__cols" }, jN = { class: "mm-sr__card" }, LN = { class: "ss-muted" }, FN = { class: "mm-sr__card" }, ON = { class: "ss-muted" }, PN = {
  key: 1,
  class: "ss-note warn"
}, UN = { class: "ss-actions" }, RN = ["disabled"], qN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = Me.useDialog(), a = $e.useNotificationStore(), c = e.ref(!1), o = e.ref(""), m = e.reactive({ adminIds: [], projectCreatorIds: [] }), r = (u, p) => u.length === p.length && u.every((g) => p.includes(g)), N = e.computed(() => !r(m.adminIds, n.settings.adminIds) || !r(m.projectCreatorIds, n.settings.projectCreatorIds)), f = e.computed(() => ke.value?.me.person?.id || ""), y = e.computed(() => !!f.value && n.settings.adminIds.includes(f.value) && !m.adminIds.includes(f.value));
    function b() {
      m.adminIds = [...n.settings.adminIds], m.projectCreatorIds = [...n.settings.projectCreatorIds];
    }
    e.watch(() => n.settings, b, { immediate: !0 });
    async function B() {
      if (!(y.value && !await d.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        c.value = !0, o.value = "";
        try {
          const u = await ne("settings.save", { patch: { adminIds: m.adminIds, projectCreatorIds: m.projectCreatorIds } });
          a.success(t.t("角色权限已保存")), i("saved", u);
        } catch (u) {
          o.value = se.errorMessage(u);
        } finally {
          c.value = !1;
        }
      }
    }
    return (u, p) => (e.openBlock(), e.createElementBlock("div", IN, [
      e.createElementVNode("header", MN, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", AN, [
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
      e.createElementVNode("div", zN, [
        e.createElementVNode("section", jN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(u.$t("管理员（{n}）", { n: m.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            LN,
            e.toDisplayString(u.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(Xe, {
            modelValue: m.adminIds,
            "onUpdate:modelValue": p[0] || (p[0] = (g) => m.adminIds = g),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", FN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(u.$t("可新建项目的人（{n}）", { n: m.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            ON,
            e.toDisplayString(u.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(Xe, {
            modelValue: m.projectCreatorIds,
            "onUpdate:modelValue": p[1] || (p[1] = (g) => m.projectCreatorIds = g),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      y.value ? (e.openBlock(), e.createElementBlock("p", PN, [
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
      e.createElementVNode("div", UN, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !N.value || !m.adminIds.length,
          "data-test": "mm-roles-save",
          onClick: B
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
        ], 8, RN),
        N.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: b
          },
          e.toDisplayString(u.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), HN = /* @__PURE__ */ pe(qN, [["__scopeId", "data-v-cae13c9f"]]), KN = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, WN = ["aria-label"], GN = ["aria-checked"], YN = ["aria-checked"], JN = {
  key: 0,
  class: "ss-muted"
}, QN = { class: "mm-asr__tag" }, XN = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, ZN = { class: "mm-asr__facts" }, xN = {
  key: 0,
  class: "ss-note warn mm-asr__why"
}, eE = { class: "mm-asr__act" }, tE = ["disabled"], lE = { key: 0 }, nE = ["disabled"], aE = {
  class: "mm-asr__more",
  "data-test": "mm-asr-more"
}, oE = { class: "ss-table-wrap" }, sE = { class: "ss-table mm-asr__table" }, rE = { class: "num" }, iE = { class: "num" }, cE = { class: "num" }, dE = { class: "num" }, mE = { class: "num" }, uE = ["data-test"], pE = { class: "num" }, vE = { class: "num" }, kE = { class: "num" }, gE = { class: "num" }, yE = { class: "num" }, fE = { class: "mm-asr__cell-act" }, $E = { class: "ss-chip ok" }, NE = ["disabled", "data-test", "onClick"], EE = ["disabled", "data-test", "onClick"], VE = {
  key: 2,
  class: "ss-muted"
}, bE = { class: "ss-muted mm-asr__src" }, hE = { class: "ss-field mm-asr__pref" }, _E = { value: "auto" }, BE = {
  key: 2,
  class: "mm-asr__cloud",
  "data-test": "mm-asr-cloud"
}, SE = { class: "ss-field" }, wE = { value: "dashscope" }, DE = { value: "siliconflow" }, CE = { value: "custom" }, TE = { class: "ss-field" }, IE = { class: "ss-field" }, ME = { id: "mm-asr-models" }, AE = ["value"], zE = { class: "ss-field" }, jE = {
  key: 0,
  class: "mm-asr__set"
}, LE = { class: "mm-asr__secret" }, FE = ["type", "placeholder"], OE = ["title"], PE = { class: "ss-note info" }, UE = { class: "mm-asr__act" }, RE = ["disabled"], qE = ["disabled"], HE = ["disabled"], KE = {
  key: 3,
  class: "mm-asr__bar",
  "data-test": "mm-asr-bar"
}, WE = {
  key: 4,
  class: "ss-muted mono mm-asr__log",
  "data-test": "mm-asr-log"
}, GE = {
  key: 5,
  class: "ss-note danger",
  "data-test": "mm-asr-error"
}, YE = /* @__PURE__ */ e.defineComponent({
  __name: "AsrModelPicker",
  emits: ["changed"],
  setup(l, { expose: s, emit: n }) {
    const i = n, d = $e.useNotificationStore(), a = e.ref(null), c = e.ref(!1), o = e.ref(!1), m = e.ref(""), r = e.ref(""), N = e.ref(""), f = e.ref(""), y = e.ref(null), b = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), B = e.ref("local"), u = e.ref("auto"), p = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), g = e.ref(!1), j = e.ref(""), z = e.ref(!1), S = e.computed(() => a.value?.asr.presets ?? []), C = e.computed(() => S.value.find((X) => X.id === p.provider)), M = e.computed(() => C.value?.models ?? []), R = e.computed(() => C.value?.keyUrl || ""), h = e.computed(() => !!a.value?.models.asrReady), $ = e.computed(() => a.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), E = e.computed(() => {
      const X = a.value?.recommend, L = a.value?.hardware;
      if (!X?.downgradeReason || !L) return "";
      const T = X.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: L.memGb }) : X.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: L.cores }) : t.t("磁盘只剩 {n} GB", { n: L.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: T });
    }), V = e.computed(() => {
      const X = a.value;
      if (!X) return [];
      const L = X.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: L ? t.t("约 {n} 分钟", { n: L.firered }) : "—", size: "1.2 GB", ready: !!X.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: L ? t.t("约 {n} 分钟", { n: L.sensevoice }) : "—", size: "228 MB", ready: !!X.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: X.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function A(X) {
      B.value = X.asr.mode, u.value = X.asr.localModel;
      const L = X.asr.cloud, T = L?.provider ?? "dashscope", Y = X.asr.presets.find((re) => re.id === T);
      Object.assign(p, { provider: T, baseUrl: L?.baseUrl ?? Y?.baseUrl ?? "", model: L?.model ?? Y?.models[0] ?? "", apiKey: "" });
    }
    function K(X) {
      if (!X) return;
      const L = X.activeId && b.has(X.activeId) ? X.activeId : (X.queue || []).find((Y) => b.has(Y)) || "", T = !!N.value;
      N.value = L, L ? (f.value = X.line || t.t("正在下载…"), y.value = typeof X.percent == "number" ? X.percent : null, r.value = "") : (y.value = null, X.error ? (r.value = be(X.error, t.t("下载失败")), f.value = "") : T && (f.value = X.line || t.t("下载完成")));
    }
    async function J() {
      c.value = !0;
      try {
        const X = await ne("setup.status");
        a.value = X, X && (A(X), K(X.modelDownload)), X?.modelDownload?.error || (r.value = "");
      } catch (X) {
        r.value = se.errorMessage(X);
      } finally {
        c.value = !1;
      }
    }
    async function W(X, L) {
      o.value = !0, m.value = X, r.value = "";
      try {
        await L();
      } catch (T) {
        r.value = se.errorMessage(T);
      } finally {
        o.value = !1, m.value = "";
      }
    }
    function I(X) {
      if (j.value = "", X === "cloud") {
        B.value = "cloud";
        return;
      }
      B.value = "local", a.value?.asr.mode !== "local" && _();
    }
    function _() {
      return W("mode", async () => {
        const X = await ne("asr.mode.save", { mode: B.value === "cloud" ? "cloud" : "local", localModel: u.value });
        a.value && X && (a.value.asr = X), i("changed");
      });
    }
    function Q() {
      const X = C.value;
      p.baseUrl = X?.baseUrl ?? "", p.model = X?.models[0] ?? "", j.value = "";
    }
    function oe() {
      return { provider: p.provider, baseUrl: p.baseUrl.trim(), model: p.model.trim(), apiKey: p.apiKey.trim() };
    }
    function ce() {
      return j.value = "", W("test", async () => {
        const X = await ne("asr.cloud.test", oe());
        z.value = !!X?.ok, j.value = X?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: X.ms ?? 0 }) : be(X?.error, t.t("连接失败"));
      });
    }
    function U() {
      return W("save", async () => {
        await ne("asr.cloud.save", oe());
        const X = await ne("asr.mode.save", { mode: "cloud", localModel: u.value });
        a.value && X && (a.value.asr = X), p.apiKey = "", g.value = !1, d.success(t.t("已改为在线接口转写")), i("changed");
      });
    }
    async function F() {
      if (await He(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。"), { danger: !0 }))
        return W("clear", async () => {
          const X = await ne("asr.cloud.save", { clear: !0 });
          a.value && X && (a.value.asr = X, A(a.value)), i("changed");
        });
    }
    async function D() {
      if (g.value) {
        g.value = !1;
        return;
      }
      if (!p.apiKey && a.value?.asr.cloud?.hasKey)
        try {
          p.apiKey = (await ne("asr.cloud.reveal"))?.apiKey || "";
        } catch (X) {
          r.value = se.errorMessage(X);
          return;
        }
      g.value = !0;
    }
    function ae() {
      Ae(R.value);
    }
    const k = () => window.electronAPI?.pyExt;
    async function x(X, L = !1) {
      const T = L ? [...X] : X.filter((re) => !(re === "asr-meeting-firered2" && a.value?.models.fireRed) && !(re === "asr-meeting-sensevoice" && a.value?.models.senseVoice));
      if (!T.length) {
        f.value = t.t("下载完成"), i("changed");
        return;
      }
      r.value = "", N.value = T[0], y.value = 0, f.value = t.t("开始下载…");
      try {
        const re = await ne("model.download.start", { ids: T, ...L ? { force: !0 } : {} });
        K(re);
        return;
      } catch (re) {
        if (!/未知操作|unexpected action/i.test(jt(re))) {
          N.value = "", y.value = null, r.value = se.errorMessage(re);
          return;
        }
      }
      const Y = k();
      if (!Y?.install) {
        N.value = "", y.value = null, r.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const re of T) {
          N.value = re, f.value = t.t("开始下载…"), L && Y.remove && await Y.remove(re);
          const me = await Y.install(re);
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
    let H = null, de = null;
    return e.onMounted(() => {
      J(), de = Re((L) => {
        if (L.type !== "model_download") return;
        const T = N.value;
        K(L.status), T && !N.value && J().then(() => i("changed"));
      });
      const X = k();
      X?.onInstallProgress && (H = X.onInstallProgress((L) => {
        L?.id && L.id === N.value && L.line && (f.value = String(L.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        H?.();
      } catch {
      }
      try {
        de?.();
      } catch {
      }
    }), s({ reload: J }), (X, L) => (e.openBlock(), e.createElementBlock("section", KN, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": X.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": B.value !== "cloud",
          class: e.normalizeClass({ on: B.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: L[0] || (L[0] = (T) => I("local"))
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
        ], 10, GN),
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": B.value === "cloud",
          class: e.normalizeClass({ on: B.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: L[1] || (L[1] = (T) => I("cloud"))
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
        ], 10, YN)
      ], 8, WN),
      c.value && !a.value ? (e.openBlock(), e.createElementBlock("p", JN, [
        L[12] || (L[12] = e.createElementVNode(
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
                e.createElementVNode("span", QN, [
                  L[13] || (L[13] = e.createElementVNode(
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
                h.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  XN,
                  e.toDisplayString(X.$t("已就绪")),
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
              e.createElementVNode("ul", ZN, [
                e.createElementVNode("li", null, [
                  L[14] || (L[14] = e.createElementVNode(
                    "i",
                    { class: "ri-hard-drive-2-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(X.$t("约 {n} MB", { n: a.value.recommend.sizeMb })),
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
                    e.toDisplayString(X.$t("1 小时录音约 {n} 分钟", { n: a.value.recommend.estMinPerHour })),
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
                    e.toDisplayString(X.$t("全程在本机")),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              a.value.recommend.downgradeReason ? (e.openBlock(), e.createElementBlock("p", xN, [
                L[17] || (L[17] = e.createElementVNode(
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
              e.createElementVNode("div", eE, [
                h.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!N.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: L[3] || (L[3] = (T) => x(a.value.recommend.installIds, !0))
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
                    e.toDisplayString(X.$t("重新下载")),
                    1
                    /* TEXT */
                  )
                ], 8, nE)) : (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn primary",
                      disabled: !!N.value,
                      "data-test": "mm-asr-best-install",
                      onClick: L[2] || (L[2] = (T) => x(a.value.recommend.installIds))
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
                        e.toDisplayString(X.$t("一键下载")),
                        1
                        /* TEXT */
                      )
                    ], 8, tE),
                    a.value.recommend.installIds.length > 1 ? (e.openBlock(), e.createElementBlock(
                      "small",
                      lE,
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
          e.createElementVNode("details", aE, [
            e.createElementVNode(
              "summary",
              null,
              e.toDisplayString(X.$t("全部本机模型与实测对比")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", oE, [
              e.createElementVNode("table", sE, [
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
                      rE,
                      e.toDisplayString(X.$t("会议室录音")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      iE,
                      e.toDisplayString(X.$t("电话音质")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      cE,
                      e.toDisplayString(X.$t("吴语方言")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      dE,
                      e.toDisplayString(X.$t("1 小时耗时")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "th",
                      mE,
                      e.toDisplayString(X.$t("体积")),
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
                    e.renderList(V.value, (T) => (e.openBlock(), e.createElementBlock("tr", {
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
                        pE,
                        e.toDisplayString(T.room),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        vE,
                        e.toDisplayString(T.phone),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        kE,
                        e.toDisplayString(T.wu),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        gE,
                        e.toDisplayString(T.time),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "td",
                        yE,
                        e.toDisplayString(T.size),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", fE, [
                        T.ready ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createElementVNode(
                              "span",
                              $E,
                              e.toDisplayString(X.$t("已下载")),
                              1
                              /* TEXT */
                            ),
                            T.installId ? (e.openBlock(), e.createElementBlock("button", {
                              key: 0,
                              type: "button",
                              class: "ss-btn sm",
                              disabled: !!N.value,
                              "data-test": `mm-asr-reinstall-${T.key}`,
                              onClick: (Y) => x([T.installId], !0)
                            }, [
                              e.createElementVNode(
                                "i",
                                {
                                  class: e.normalizeClass(N.value === T.installId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                            ], 8, NE)) : e.createCommentVNode("v-if", !0)
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : T.installId ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "ss-btn sm",
                          disabled: !!N.value,
                          "data-test": `mm-asr-install-${T.key}`,
                          onClick: (Y) => x([T.installId])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(N.value === T.installId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                        ], 8, EE)) : (e.openBlock(), e.createElementBlock(
                          "small",
                          VE,
                          e.toDisplayString(X.$t("在 设置 → 语音 下载")),
                          1
                          /* TEXT */
                        ))
                      ])
                    ], 8, uE))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode(
              "p",
              bE,
              e.toDisplayString(X.$t("表中是字错率（越低越准），用同一批带标准答案的录音在本机实测；耗时按这台电脑的配置估算。")),
              1
              /* TEXT */
            ),
            e.createElementVNode("label", hE, [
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
                  "onUpdate:modelValue": L[4] || (L[4] = (T) => u.value = T),
                  "data-test": "mm-asr-pref",
                  onChange: L[5] || (L[5] = (T) => _())
                },
                [
                  e.createElementVNode(
                    "option",
                    _E,
                    e.toDisplayString(X.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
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
                [e.vModelSelect, u.value]
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : a.value && B.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", BE, [
        e.createElementVNode("label", SE, [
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
              "onUpdate:modelValue": L[6] || (L[6] = (T) => p.provider = T),
              "data-test": "mm-asr-cloud-provider",
              onChange: Q
            },
            [
              e.createElementVNode(
                "option",
                wE,
                e.toDisplayString(X.$t("阿里云百炼 · Qwen3-ASR-Flash（方言好）")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "option",
                DE,
                e.toDisplayString(X.$t("硅基流动 · SenseVoice / TeleSpeech 方言")),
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
                CE,
                e.toDisplayString(X.$t("其他（OpenAI 兼容接口）")),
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
        e.createElementVNode("label", TE, [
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
              "onUpdate:modelValue": L[7] || (L[7] = (T) => p.baseUrl = T),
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
        e.createElementVNode("label", IE, [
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
              "onUpdate:modelValue": L[8] || (L[8] = (T) => p.model = T),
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
          e.createElementVNode("datalist", ME, [
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(M.value, (T) => (e.openBlock(), e.createElementBlock("option", {
                key: T,
                value: T
              }, null, 8, AE))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ]),
        e.createElementVNode("label", zE, [
          e.createElementVNode("span", null, [
            L[23] || (L[23] = e.createTextVNode(
              "API Key ",
              -1
              /* CACHED */
            )),
            a.value.asr.cloud?.hasKey ? (e.openBlock(), e.createElementBlock(
              "em",
              jE,
              e.toDisplayString(X.$t("已保存")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("span", LE, [
            e.withDirectives(e.createElementVNode("input", {
              "onUpdate:modelValue": L[9] || (L[9] = (T) => p.apiKey = T),
              type: g.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: a.value.asr.cloud?.hasKey ? X.$t("已保存，点右边的眼睛查看") : X.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, FE), [
              [e.vModelDynamic, p.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: g.value ? X.$t("隐藏") : X.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: D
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
            ], 8, OE)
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
        e.createElementVNode("p", PE, [
          L[24] || (L[24] = e.createElementVNode(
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
        j.value ? (e.openBlock(), e.createElementBlock(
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
              e.toDisplayString(j.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", UE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value,
            "data-test": "mm-asr-cloud-test",
            onClick: ce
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
              e.toDisplayString(X.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, RE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: o.value || !p.model.trim() || !(p.apiKey.trim() || a.value.asr.cloud?.hasKey),
            "data-test": "mm-asr-cloud-save",
            onClick: U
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
              e.toDisplayString(X.$t("保存并使用")),
              1
              /* TEXT */
            )
          ], 8, qE),
          a.value.asr.cloud ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-link",
            disabled: o.value,
            "data-test": "mm-asr-cloud-clear",
            onClick: F
          }, e.toDisplayString(X.$t("清除在线接口")), 9, HE)) : e.createCommentVNode("v-if", !0)
        ])
      ])) : e.createCommentVNode("v-if", !0),
      N.value && y.value !== null ? (e.openBlock(), e.createElementBlock("div", KE, [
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
        WE,
        e.toDisplayString(f.value),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0),
      r.value ? (e.openBlock(), e.createElementBlock("p", GE, [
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
}), zl = /* @__PURE__ */ pe(YE, [["__scopeId", "data-v-5f4daf08"]]), JE = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, QE = { class: "mm-sp__head" }, XE = {
  key: 0,
  class: "ss-note danger"
}, ZE = { class: "mm-sa__block" }, xE = { class: "ss-muted" }, eV = { class: "ss-field" }, tV = ["placeholder"], lV = { class: "ss-muted" }, nV = {
  key: 0,
  class: "mm-sa__hw",
  "data-test": "mm-ai-hotword"
}, aV = {
  class: "ss-chip ok",
  "data-test": "mm-ai-hotword-ready"
}, oV = { class: "ss-muted" }, sV = { class: "ss-chip warn" }, rV = { class: "ss-muted" }, iV = ["disabled"], cV = {
  key: 2,
  class: "mm-sa__hwbar"
}, dV = {
  key: 3,
  class: "ss-muted mono",
  "data-test": "mm-ai-hotword-log"
}, mV = {
  key: 4,
  class: "ss-note danger"
}, uV = { class: "mm-sa__block" }, pV = { class: "mm-sa__range" }, vV = { class: "ss-muted" }, kV = { class: "mm-sa__block" }, gV = { class: "ss-field" }, yV = ["placeholder"], fV = { class: "ss-field" }, $V = ["placeholder"], NV = { class: "ss-field" }, EV = ["placeholder"], VV = { class: "ss-actions" }, bV = ["disabled"], hV = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, i = s, d = $e.useNotificationStore(), a = e.ref(!1), c = e.ref(""), o = e.reactive({ voiceprintThreshold: 0.55, glossary: "", planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function m(g) {
      const j = g.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(j.voiceprintThreshold) ? j.voiceprintThreshold : 0.55,
        glossary: j.glossary ?? "",
        planPrompt: j.planPrompt ?? "",
        summaryPrompt: j.summaryPrompt ?? "",
        organizePrompt: j.organizePrompt ?? ""
      };
    }
    const r = e.reactive({ loaded: !1, ready: !1, id: "asr-meeting-seaco-hotword", sizeMb: 337, installing: !1, pct: null, line: "", error: "" });
    function N(g) {
      if (!g) return !1;
      const j = g.activeId === r.id || (g.queue || []).includes(r.id), z = r.installing;
      return r.installing = j, j ? (r.line = g.line || t.t("正在下载…"), r.pct = typeof g.percent == "number" ? g.percent : null, r.error = "") : z && (r.pct = null, g.error ? (r.error = be(g.error, t.t("下载失败")), r.line = "") : r.line = g.line || t.t("下载完成")), z && !j;
    }
    async function f() {
      try {
        const g = await ne("setup.status");
        r.ready = !!g?.models?.hotword, g?.recommend?.hotwordInstallId && (r.id = g.recommend.hotwordInstallId), g?.recommend?.hotwordSizeMb && (r.sizeMb = g.recommend.hotwordSizeMb), N(g?.modelDownload), r.loaded = !0;
      } catch {
        r.loaded = !1;
      }
    }
    async function y() {
      r.error = "", r.installing = !0, r.pct = 0, r.line = t.t("开始下载…");
      try {
        N(await ne("model.download.start", { ids: [r.id] }));
      } catch (g) {
        r.installing = !1, r.error = se.errorMessage(g);
      }
    }
    let b = null;
    e.onMounted(() => {
      f(), b = Re((g) => {
        g.type === "model_download" && N(g.status) && f();
      });
    }), e.onBeforeUnmount(() => {
      try {
        b?.();
      } catch {
      }
    });
    const B = e.computed(() => JSON.stringify(m(n.settings)) !== JSON.stringify({ ...o, voiceprintThreshold: Number(o.voiceprintThreshold) }));
    function u() {
      Object.assign(o, m(n.settings));
    }
    e.watch(() => n.settings, u, { immediate: !0 });
    async function p() {
      a.value = !0, c.value = "";
      try {
        const g = Math.max(0, Math.min(1, Number(o.voiceprintThreshold) || 0.55)), j = {
          voiceprintThreshold: Math.round(g * 100) / 100,
          glossary: o.glossary.trim(),
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: o.planPrompt.trim(),
          summaryPrompt: o.summaryPrompt.trim(),
          organizePrompt: o.organizePrompt.trim()
        }, z = await ne("settings.save", { patch: { ai: j } });
        d.success(t.t("AI 能力配置已保存")), i("saved", z);
      } catch (g) {
        c.value = se.errorMessage(g);
      } finally {
        a.value = !1;
      }
    }
    return (g, j) => (e.openBlock(), e.createElementBlock("div", JE, [
      e.createElementVNode("header", QE, [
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
      c.value ? (e.openBlock(), e.createElementBlock("p", XE, [
        j[5] || (j[5] = e.createElementVNode(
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
      e.createElementVNode("section", ZE, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(g.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(zl),
        e.createElementVNode(
          "p",
          xE,
          e.toDisplayString(g.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", eV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("转写术语表（热词）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": j[0] || (j[0] = (z) => o.glossary = z),
            rows: "4",
            "data-test": "mm-ai-glossary",
            placeholder: g.$t("一行一个，例如：漏扫率、错分率、签收率、D仓、中班")
          }, null, 8, tV), [
            [e.vModelText, o.glossary]
          ])
        ]),
        e.createElementVNode(
          "p",
          lV,
          e.toDisplayString(g.$t("公司自己的指标名、仓号、班次、产品名、客户名等。语音识别常把这类词听成读音相近的别的词（「漏扫率」听成「漏水率」）：下好热词增强模型后，转写时就按这张表识别；连上大模型时，校对还会再按它改一遍。")),
          1
          /* TEXT */
        ),
        r.loaded ? (e.openBlock(), e.createElementBlock("div", nV, [
          r.ready ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("span", aV, [
                j[6] || (j[6] = e.createElementVNode(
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
                oV,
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
                sV,
                e.toDisplayString(g.$t("热词增强模型未下载")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "small",
                rV,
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
              ], 8, iV)
            ],
            64
            /* STABLE_FRAGMENT */
          )),
          r.installing && r.pct !== null ? (e.openBlock(), e.createElementBlock("div", cV, [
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
            dV,
            e.toDisplayString(r.line),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          r.error ? (e.openBlock(), e.createElementBlock("p", mV, [
            j[7] || (j[7] = e.createElementVNode(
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
      e.createElementVNode("section", uV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(g.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", pV, [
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
              "onUpdate:modelValue": j[1] || (j[1] = (z) => o.voiceprintThreshold = z),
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
          vV,
          e.toDisplayString(g.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", kV, [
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
        e.createElementVNode("label", gV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": j[2] || (j[2] = (z) => o.organizePrompt = z),
            rows: "4",
            placeholder: g.$t("留空使用内置")
          }, null, 8, yV), [
            [e.vModelText, o.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", fV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": j[3] || (j[3] = (z) => o.planPrompt = z),
            rows: "4",
            placeholder: g.$t("留空使用内置")
          }, null, 8, $V), [
            [e.vModelText, o.planPrompt]
          ])
        ]),
        e.createElementVNode("label", NV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(g.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": j[4] || (j[4] = (z) => o.summaryPrompt = z),
            rows: "4",
            placeholder: g.$t("留空使用内置")
          }, null, 8, EV), [
            [e.vModelText, o.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", VV, [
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
            e.toDisplayString(g.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, bV),
        B.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: u
          },
          e.toDisplayString(g.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), _V = /* @__PURE__ */ pe(hV, [["__scopeId", "data-v-49f1bad8"]]), BV = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, SV = { class: "mm-pf__head" }, wV = ["disabled", "title"], DV = { class: "ss-muted" }, CV = {
  key: 1,
  class: "ss-note danger"
}, TV = {
  key: 2,
  class: "mm-pf__empty"
}, IV = {
  key: 3,
  class: "ss-table-wrap"
}, MV = { class: "ss-table" }, AV = { class: "num" }, zV = ["data-test"], jV = { class: "nowrap" }, LV = { class: "nowrap" }, FV = { class: "mm-pf__err" }, OV = { class: "num" }, PV = ["disabled", "data-test", "onClick"], UV = {
  key: 4,
  class: "ss-muted"
}, RV = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(l) {
    const s = e.ref([]), n = e.ref(0), i = e.ref(!1), d = e.ref(""), a = e.ref(""), c = e.ref(null), o = e.computed(() => !!ke.value?.pushChannel || !!ke.value?.wecomConnected);
    async function m() {
      try {
        const f = await ne("notice.push.failed");
        s.value = f?.items ?? [], n.value = f?.total ?? 0, a.value = "";
      } catch (f) {
        a.value = se.errorMessage(f);
      } finally {
        i.value = !0;
      }
    }
    async function r(f) {
      d.value = f || "all", a.value = "", c.value = null;
      try {
        c.value = await ne("notice.push.retry", f ? { ids: [f] } : { all: !0 }), await Promise.all([m(), _e().catch(() => null)]);
      } catch (y) {
        a.value = se.errorMessage(y);
      } finally {
        d.value = "";
      }
    }
    let N = null;
    return e.onMounted(() => {
      m(), N = Re((f) => {
        f.type === "changed" && f.scope === "notice" && !d.value && m();
      });
    }), e.onBeforeUnmount(() => N?.()), (f, y) => (e.openBlock(), e.createElementBlock("section", BV, [
      e.createElementVNode("div", SV, [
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
          disabled: !!d.value || !o.value,
          title: o.value ? "" : f.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: y[0] || (y[0] = (b) => r())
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
            e.toDisplayString(f.$t("全部重发")),
            1
            /* TEXT */
          )
        ], 8, wV)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        DV,
        e.toDisplayString(f.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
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
            e.toDisplayString(f.$t("重发成功 {a} 条，仍失败 {b} 条", { a: c.value.sent, b: c.value.failed })),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      a.value ? (e.openBlock(), e.createElementBlock("p", CV, [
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
        TV,
        e.toDisplayString(f.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : s.value.length ? (e.openBlock(), e.createElementBlock("div", IV, [
        e.createElementVNode("table", MV, [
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
                AV,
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
              e.renderList(s.value, (b) => (e.openBlock(), e.createElementBlock("tr", {
                key: b.id,
                "data-test": `mm-push-row-${b.id}`
              }, [
                e.createElementVNode(
                  "td",
                  jV,
                  e.toDisplayString(e.unref(Pe)(b.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  LV,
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
                  FV,
                  e.toDisplayString(e.unref(be)(b.error, f.$t("发送失败"))),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", OV, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!d.value || !o.value,
                    "data-test": `mm-push-retry-${b.id}`,
                    onClick: (B) => r(b.id)
                  }, e.toDisplayString(d.value === b.id ? f.$t("发送中…") : f.$t("重发")), 9, PV)
                ])
              ], 8, zV))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      n.value > s.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        UV,
        e.toDisplayString(f.$t("只列出最近 {n} 条", { n: s.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), qV = /* @__PURE__ */ pe(RV, [["__scopeId", "data-v-39a58994"]]), HV = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, KV = { class: "mm-sp__head" }, WV = {
  key: 0,
  class: "ss-note danger"
}, GV = { class: "mm-sw__form" }, YV = { class: "ss-grid" }, JV = { class: "ss-field" }, QV = { class: "ss-field" }, XV = { class: "ss-field" }, ZV = {
  key: 0,
  class: "mm-sw__set"
}, xV = { class: "mm-sw__secret" }, eb = ["type", "placeholder"], tb = ["title", "disabled"], lb = { class: "ss-field" }, nb = ["placeholder"], ab = { class: "ss-muted" }, ob = { class: "ss-actions" }, sb = ["disabled"], rb = ["disabled"], ib = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, cb = { class: "mm-sw__h" }, db = { class: "mm-sw__steps" }, mb = { class: "ss-field" }, ub = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, pb = ["placeholder"], vb = { class: "ss-muted" }, kb = { class: "ss-actions" }, gb = ["disabled"], yb = ["disabled"], fb = ["disabled"], $b = { class: "mm-sw__events" }, Nb = { class: "ss-table-wrap" }, Eb = { class: "ss-table" }, Vb = { class: "num" }, bb = { class: "wrap" }, hb = { class: "wrap" }, _b = { class: "ss-muted" }, Bb = /* @__PURE__ */ e.defineComponent({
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
    ], c = Me.useDialog(), o = $e.useNotificationStore(), m = e.ref(!1), r = e.ref(""), N = e.ref(""), f = e.ref(null), y = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), b = e.computed(() => !!ke.value?.wecomConnected), B = e.computed(() => ke.value?.pushChannel ?? (b.value ? "app" : null)), u = e.ref(""), p = e.ref(!1);
    async function g() {
      if (!p.value && !y.secret && n.settings.wecom.hasSecret)
        try {
          const V = await ne("wecom.secret.reveal");
          y.secret = V?.secret || "";
        } catch (V) {
          N.value = se.errorMessage(V);
          return;
        }
      p.value = !p.value;
    }
    const j = e.ref(null), z = e.computed(() => !y.corpId.trim() && !y.agentId.trim()), S = e.computed(() => z.value ? !!(n.settings.wecom.corpId || n.settings.wecom.agentId || n.settings.wecom.hasSecret) : !!y.corpId.trim() && !!y.agentId.trim() && (n.settings.wecom.hasSecret || !!y.secret));
    e.watch(() => n.settings.wecom, (V) => {
      Object.assign(y, { corpId: V?.corpId ?? "", agentId: V?.agentId ?? "", secret: y.secret, cardBaseUrl: V?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function C() {
      if (!(z.value && !await c.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        m.value = !0, r.value = "save", N.value = "", f.value = null;
        try {
          const V = { corpId: y.corpId.trim(), agentId: y.agentId.trim(), cardBaseUrl: y.cardBaseUrl.trim() };
          y.secret && (V.secret = y.secret), await ne("wecom.save", V), z.value && (y.secret = "", p.value = !1), o.success(z.value ? t.t("已断开企微") : t.t("企微配置已保存")), i("saved"), await _e().catch(() => null);
        } catch (V) {
          N.value = se.errorMessage(V);
        } finally {
          m.value = !1, r.value = "";
        }
      }
    }
    async function M(V, A) {
      m.value = !0, r.value = V, N.value = "", j.value = null;
      try {
        await A();
      } catch (K) {
        j.value = { ok: !1, error: se.errorMessage(K) };
      } finally {
        m.value = !1, r.value = "";
      }
    }
    function R() {
      return M("hook", async () => {
        await ne("wecom.webhook.save", { url: u.value.trim() }), u.value = "", o.success(t.t("群机器人已保存")), i("saved"), await _e().catch(() => null);
      });
    }
    function h() {
      return M("hookTest", async () => {
        const V = await ne("wecom.webhook.test");
        j.value = { ok: !!V?.ok, error: V?.error };
      });
    }
    async function $() {
      await c.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await M("hook", async () => {
        await ne("wecom.webhook.save", { url: "" }), o.success(t.t("已移除群机器人")), i("saved"), await _e().catch(() => null);
      });
    }
    async function E() {
      m.value = !0, r.value = "test", N.value = "", f.value = null;
      try {
        const V = await ne("wecom.test");
        f.value = { ok: !!V?.ok, error: V?.error }, await _e().catch(() => null);
      } catch (V) {
        f.value = { ok: !1, error: se.errorMessage(V) };
      } finally {
        m.value = !1, r.value = "";
      }
    }
    return (V, A) => (e.openBlock(), e.createElementBlock("div", HV, [
      e.createElementVNode("header", KV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(V.$t("消息推送")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(V.$t("配置企业微信自建应用后，通讯录真实同步、14 类通知以卡片推到企微；没配置时用演示组织，通知只进系统内消息中心。卡片只放标题、摘要和按钮，长文在系统内看。")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(V.$t("配不了自建应用（要 CorpID、Secret 和企业可信 IP）时，可以只配一个「企微群机器人」：通知发到一个企微群里并点名提醒相关的人，见下方。")),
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
          e.toDisplayString(B.value === "app" ? V.$t("企微已连接") : B.value === "webhook" ? V.$t("群机器人已连接") : V.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      N.value ? (e.openBlock(), e.createElementBlock("p", WV, [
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
            e.toDisplayString(f.value.ok ? V.$t("连接正常") : e.unref(be)(f.value.error, V.$t("连接失败"))),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", GV, [
        e.createElementVNode("div", YV, [
          e.createElementVNode("label", JV, [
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
          e.createElementVNode("label", QV, [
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
          e.createElementVNode("label", XV, [
            e.createElementVNode("span", null, [
              A[11] || (A[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              l.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                ZV,
                e.toDisplayString(V.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", xV, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": A[2] || (A[2] = (K) => y.secret = K),
                type: p.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: l.settings.wecom.hasSecret ? V.$t("已保存，点右边的眼睛查看") : V.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, eb), [
                [e.vModelDynamic, y.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: p.value ? V.$t("隐藏") : V.$t("查看"),
                disabled: m.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: g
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
              ], 8, tb)
            ])
          ])
        ]),
        e.createElementVNode("label", lb, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(V.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[3] || (A[3] = (K) => y.cardBaseUrl = K),
            type: "url",
            placeholder: V.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, nb), [
            [e.vModelText, y.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          ab,
          e.toDisplayString(V.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", ob, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: m.value || !S.value,
            "data-test": "mm-wecom-save",
            onClick: C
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
              e.toDisplayString(V.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, sb),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: m.value || !l.settings.wecom.hasSecret && !b.value,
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
              e.toDisplayString(V.$t("测试连接")),
              1
              /* TEXT */
            )
          ], 8, rb),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: A[4] || (A[4] = (K) => e.unref(Ae)(e.unref(Ue).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString(V.$t("打开企微·我的企业")) + " ",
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
              e.toDisplayString(V.$t("打开企微·应用管理")) + " ",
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
      e.createElementVNode("section", ib, [
        e.createElementVNode("h4", cb, [
          e.createTextVNode(
            e.toDisplayString(V.$t("企微群机器人")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(V.$t("没有自建应用时用：通知发到一个企微群里，并点名提醒要处理的人")),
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
              e.toDisplayString(V.$t("查看企微官方说明")) + " ",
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
        e.createElementVNode("ol", db, [
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(V.$t("在企业微信里打开要接收通知的内部群，点右上角「…」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(V.$t("选「消息推送」（旧版叫「群机器人」）→「添加」→ 新建一个，名字可以叫「会议助手」")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "li",
            null,
            e.toDisplayString(V.$t("复制生成的 Webhook 地址，粘贴到下面保存，再点「测试发送」看群里有没有收到")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", mb, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString(V.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              ub,
              e.toDisplayString(V.$t("已配置")) + " " + e.toDisplayString(l.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[7] || (A[7] = (K) => u.value = K),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: l.settings.wecom.hasWebhook ? V.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, pb), [
            [e.vModelText, u.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          vb,
          e.toDisplayString(V.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
          1
          /* TEXT */
        ),
        j.value ? (e.openBlock(), e.createElementBlock(
          "p",
          {
            key: 0,
            class: e.normalizeClass(["ss-note", j.value.ok ? "ok" : "danger"]),
            "data-test": "mm-webhook-result"
          },
          [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(j.value.ok ? "ri-checkbox-circle-line" : "ri-error-warning-line")
              },
              null,
              2
              /* CLASS */
            ),
            e.createTextVNode(
              e.toDisplayString(j.value.ok ? V.$t("已发到群里，请到企微群里看一眼") : e.unref(be)(j.value.error, V.$t("发送失败"))),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", kb, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: m.value || !u.value.trim(),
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
              e.toDisplayString(V.$t("保存")),
              1
              /* TEXT */
            )
          ], 8, gb),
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
              e.toDisplayString(V.$t("测试发送")),
              1
              /* TEXT */
            )
          ], 8, yb),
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
              e.toDisplayString(V.$t("移除")),
              1
              /* TEXT */
            )
          ], 8, fb)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(qV),
      e.createElementVNode("section", $b, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(V.$t("14 类通知")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(V.$t("只发提醒，不改任何状态")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", Nb, [
          e.createElementVNode("table", Eb, [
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
                  e.toDisplayString(V.$t("事件")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(V.$t("接收人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "th",
                  null,
                  e.toDisplayString(V.$t("卡片内容")),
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
                    Vb,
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
                    bb,
                    e.toDisplayString(K.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    hb,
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
          _b,
          e.toDisplayString(V.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), Sb = /* @__PURE__ */ pe(Bb, [["__scopeId", "data-v-b3023ea9"]]), wb = {
  adminIds: [],
  projectCreatorIds: [],
  confirmTimeoutHours: 24,
  dueRemindDays: 1,
  trackCycleDays: 7,
  reportCycleDays: 7,
  wecom: { corpId: "", agentId: "", hasSecret: !1 },
  // 声纹认人门槛：2026-11-16 用真实 67 分钟会议录音实测，同一会议室不同人之间余弦最高 0.53、本人 0.67~0.77，取 0.55
  ai: { asr: "local", voiceprintThreshold: 0.55 }
}, Db = {
  class: "mm-spa",
  "data-test": "mm-params"
}, Cb = { class: "mm-sp__head" }, Tb = {
  key: 0,
  class: "ss-note danger"
}, Ib = { class: "mm-spa__list" }, Mb = { class: "mm-spa__num" }, Ab = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], zb = {
  key: 1,
  class: "ss-note warn"
}, jb = { class: "ss-actions" }, Lb = ["disabled"], Fb = /* @__PURE__ */ e.defineComponent({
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
    ], i = l, d = s, a = $e.useNotificationStore(), c = e.ref(!1), o = e.ref(""), m = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), r = e.computed(() => n.some((B) => Number(m[B.key]) !== i.settings[B.key])), N = e.computed(() => {
      for (const B of n) {
        const u = Number(m[B.key]);
        if (!Number.isInteger(u) || u < B.min || u > B.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: B.title, a: B.min, b: B.max });
      }
      return "";
    });
    function f() {
      for (const B of n) m[B.key] = i.settings[B.key];
    }
    function y() {
      for (const B of n) m[B.key] = wb[B.key];
    }
    e.watch(() => i.settings, f, { immediate: !0 });
    async function b() {
      c.value = !0, o.value = "";
      try {
        const B = Object.fromEntries(n.map((p) => [p.key, Number(m[p.key])])), u = await ne("settings.save", { patch: B });
        a.success(t.t("参数已保存")), d("saved", u);
      } catch (B) {
        o.value = se.errorMessage(B);
      } finally {
        c.value = !1;
      }
    }
    return (B, u) => (e.openBlock(), e.createElementBlock("div", Db, [
      e.createElementVNode("header", Cb, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", Tb, [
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
      e.createElementVNode("ul", Ib, [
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
            e.createElementVNode("label", Mb, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (g) => m[p.key] = g,
                type: "number",
                min: p.min,
                max: p.max,
                step: "1",
                "aria-label": p.title,
                "data-test": `mm-param-${p.key}`
              }, null, 8, Ab), [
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
      N.value ? (e.openBlock(), e.createElementBlock("p", zb, [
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
      e.createElementVNode("div", jb, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: c.value || !r.value || !!N.value,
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
            e.toDisplayString(B.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, Lb),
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
}), Ob = /* @__PURE__ */ pe(Fb, [["__scopeId", "data-v-ae3507ae"]]), jl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!jl) throw new Error("宿主模块未就绪：npm:qrcode");
const Ll = jl.default, Pb = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, Ub = { class: "mm-sp__head" }, Rb = {
  key: 0,
  class: "ss-note danger"
}, qb = { class: "mm-sm__svc" }, Hb = { class: "mm-sm__addr" }, Kb = {
  key: 0,
  class: "mono"
}, Wb = {
  key: 1,
  class: "muted"
}, Gb = { class: "ss-muted" }, Yb = { class: "mm-sm__tools" }, Jb = { class: "mm-sm__qr" }, Qb = { class: "mm-search" }, Xb = ["placeholder", "aria-label"], Zb = { class: "ss-table-wrap" }, xb = { class: "ss-table" }, eh = { class: "num" }, th = { key: 0 }, lh = {
  colspan: "4",
  class: "mm-sm__empty"
}, nh = { class: "mm-sm__link" }, ah = { class: "mono" }, oh = ["src", "alt"], sh = {
  key: 1,
  class: "ss-muted"
}, rh = { class: "num" }, ih = ["disabled", "title", "data-test", "onClick"], ch = ["disabled", "data-test", "onClick"], dh = { class: "mm-sm__foot" }, mh = ["aria-label"], uh = ["disabled", "aria-label"], ph = ["onClick"], vh = ["disabled", "aria-label"], kh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(l) {
    const s = l, n = Me.useDialog(), i = $e.useNotificationStore(), d = e.ref({ running: !!ke.value?.mobile.running, url: ke.value?.mobile.url }), a = e.ref(""), c = e.ref(""), o = e.ref(""), m = e.ref(1), r = e.ref(!1), N = e.reactive({}), f = e.reactive({}), y = (S) => s.depts.find((C) => C.id === S)?.name || "", b = e.computed(() => s.people.filter((S) => !S.left && Wt(S, y(S.deptId), o.value))), B = e.computed(() => wl(b.value, m.value, 10));
    e.watch(o, () => {
      m.value = 1;
    });
    async function u() {
      try {
        const S = await ne("mobile.status");
        S && (d.value = { running: !!S.running, url: S.url });
      } catch (S) {
        c.value = se.errorMessage(S);
      }
    }
    async function p(S) {
      !N[S] || f[S] || (f[S] = await Ll.toDataURL(N[S], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function g(S) {
      a.value = S.id, c.value = "";
      try {
        if (!N[S.id]) {
          const C = Dt(await ne("mobile.link", { personId: S.id }));
          if (!C) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[S.id] = C;
        }
        r.value && await p(S.id), await Ct(N[S.id]) && i.success(t.t("已复制 {name} 的专属链接", { name: S.name }));
      } catch (C) {
        c.value = se.errorMessage(C);
      } finally {
        a.value = "";
      }
    }
    async function j(S) {
      if (await n.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: S.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        a.value = S.id, c.value = "";
        try {
          const M = Dt(await ne("mobile.link", { personId: S.id, reset: !0 }));
          if (!M) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          N[S.id] = M, delete f[S.id], r.value && await p(S.id), i.success(t.t("已重置 {name} 的专属链接", { name: S.name }));
        } catch (M) {
          c.value = se.errorMessage(M);
        } finally {
          a.value = "";
        }
      }
    }
    e.watch(r, (S) => {
      S && Object.keys(N).forEach((C) => {
        p(C);
      });
    });
    let z = null;
    return e.onMounted(() => {
      u(), z = Re((S) => {
        S.type === "mobile" && (d.value = { running: S.running, url: S.url }, S.running || (Object.keys(N).forEach((C) => delete N[C]), Object.keys(f).forEach((C) => delete f[C])));
      });
    }), e.onBeforeUnmount(() => z?.()), (S, C) => (e.openBlock(), e.createElementBlock("div", Pb, [
      e.createElementVNode("header", Ub, [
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
            class: e.normalizeClass(["ss-chip", d.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(d.value.running ? S.$t("运行中") : S.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      c.value ? (e.openBlock(), e.createElementBlock("p", Rb, [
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
      e.createElementVNode("section", qb, [
        e.createElementVNode("div", Hb, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(S.$t("局域网地址")),
            1
            /* TEXT */
          ),
          d.value.running && d.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            Kb,
            e.toDisplayString(d.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            Wb,
            e.toDisplayString(S.$t("服务未开启")),
            1
            /* TEXT */
          ))
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn",
          "data-test": "mm-mobile-goto-home",
          onClick: C[0] || (C[0] = (M) => e.unref(dt)("home"))
        }, [
          C[6] || (C[6] = e.createElementVNode(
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
        Gb,
        e.toDisplayString(S.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Yb, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(S.$t("每人专属链接")),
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
        e.createElementVNode("label", Jb, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": C[1] || (C[1] = (M) => r.value = M),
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
        e.createElementVNode("label", Qb, [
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
            "onUpdate:modelValue": C[2] || (C[2] = (M) => o.value = M),
            type: "search",
            placeholder: S.$t("搜索员工"),
            "aria-label": S.$t("搜索员工")
          }, null, 8, Xb), [
            [e.vModelText, o.value]
          ])
        ])
      ]),
      e.createElementVNode("div", Zb, [
        e.createElementVNode("table", xb, [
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
                eh,
                e.toDisplayString(S.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            B.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", th, [
              e.createElementVNode(
                "td",
                lh,
                e.toDisplayString(S.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(B.value.rows, (M) => (e.openBlock(), e.createElementBlock("tr", {
                key: M.id
              }, [
                e.createElementVNode("td", null, [
                  e.createVNode(rt, {
                    name: M.name
                  }, null, 8, ["name"])
                ]),
                e.createElementVNode(
                  "td",
                  null,
                  e.toDisplayString(y(M.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", nh, [
                  N[M.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        ah,
                        e.toDisplayString(N[M.id]),
                        1
                        /* TEXT */
                      ),
                      r.value && f[M.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: f[M.id],
                        alt: S.$t("{name} 的专属链接二维码", { name: M.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, oh)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", sh, "—"))
                ]),
                e.createElementVNode("td", rh, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !d.value.running || a.value === M.id,
                    title: d.value.running ? "" : S.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${M.id}`,
                    onClick: (R) => g(M)
                  }, e.toDisplayString(N[M.id] ? S.$t("复制链接") : S.$t("生成并复制")), 9, ih),
                  N[M.id] ? (e.openBlock(), e.createElementBlock(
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
                        disabled: a.value === M.id,
                        "data-test": `mm-mobile-reset-${M.id}`,
                        onClick: (R) => j(M)
                      }, e.toDisplayString(S.$t("重置")), 9, ch)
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
      e.createElementVNode("footer", dh, [
        e.createElementVNode(
          "span",
          null,
          e.toDisplayString(S.$t("共 {n} 人", { n: b.value.length })),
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
        B.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": S.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: B.value.page <= 1,
            "aria-label": S.$t("上一页"),
            onClick: C[3] || (C[3] = (M) => m.value = B.value.page - 1)
          }, [...C[10] || (C[10] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-left-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, uh),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(B.value.pages, (M) => (e.openBlock(), e.createElementBlock("button", {
              key: M,
              type: "button",
              class: e.normalizeClass({ on: M === B.value.page }),
              onClick: (R) => m.value = M
            }, e.toDisplayString(M), 11, ph))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: B.value.page >= B.value.pages,
            "aria-label": S.$t("下一页"),
            onClick: C[4] || (C[4] = (M) => m.value = B.value.page + 1)
          }, [...C[11] || (C[11] = [
            e.createElementVNode(
              "i",
              { class: "ri-arrow-right-s-line" },
              null,
              -1
              /* CACHED */
            )
          ])], 8, vh)
        ], 8, mh)) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), gh = /* @__PURE__ */ pe(kh, [["__scopeId", "data-v-cee4d1a1"]]), yh = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, fh = { class: "mm-sp__head" }, $h = {
  key: 0,
  class: "ss-note danger"
}, Nh = { class: "ss-note warn" }, Eh = { class: "mm-sd__cards" }, Vh = { class: "mm-sd__card" }, bh = ["disabled"], hh = { class: "mm-sd__card" }, _h = ["disabled"], Bh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = s, i = Me.useDialog(), d = $e.useNotificationStore(), a = e.ref(!1), c = e.ref(""), o = e.ref("");
    async function m(f, y) {
      a.value = !0, c.value = f, o.value = "";
      try {
        await ne(f === "load" ? "demo.load" : "demo.clear"), await _e().catch(() => null), d.success(y), n("changed");
      } catch (b) {
        o.value = se.errorMessage(b);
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
    return (f, y) => (e.openBlock(), e.createElementBlock("div", yh, [
      e.createElementVNode("header", fh, [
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
      o.value ? (e.openBlock(), e.createElementBlock("p", $h, [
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
      e.createElementVNode("p", Nh, [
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
      e.createElementVNode("div", Eh, [
        e.createElementVNode("section", Vh, [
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
                class: e.normalizeClass(a.value && c.value === "load" ? "ri-loader-4-line spin" : "ri-download-2-line")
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
          ], 8, bh)
        ]),
        e.createElementVNode("section", hh, [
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
                class: e.normalizeClass(a.value && c.value === "clear" ? "ri-loader-4-line spin" : "ri-delete-bin-line")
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
          ], 8, _h)
        ])
      ])
    ]));
  }
}), Sh = /* @__PURE__ */ pe(Bh, [["__scopeId", "data-v-2c906f2d"]]), wh = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, Dh = { class: "mm-pagehead" }, Ch = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, Th = ["aria-label"], Ih = ["aria-current", "data-test", "onClick"], Mh = {
  key: 0,
  class: "ss-note danger"
}, Ah = {
  key: 1,
  class: "ss-muted"
}, zh = /* @__PURE__ */ e.defineComponent({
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
    ], i = e.ref("voiceprint"), d = e.ref(null), a = e.ref(null), { paneStyle: c } = Nl(d);
    e.watch(i, () => {
      a.value && (a.value.scrollTop = 0);
    }), e.watch(Qt, (C) => {
      C && n.some((M) => M.key === C) && (i.value = C), C && (Qt.value = "");
    }, { immediate: !0 });
    const o = e.ref(null), m = e.ref([]), r = e.ref([]), N = e.ref(0), f = e.ref(""), y = e.computed(() => !!ke.value?.me.isAdmin);
    async function b() {
      try {
        o.value = await ne("settings.get"), f.value = "";
      } catch (C) {
        f.value = se.errorMessage(C);
      }
    }
    async function B() {
      try {
        const C = await ne("people.list");
        m.value = C?.people ?? [], r.value = C?.depts ?? [];
      } catch (C) {
        f.value = se.errorMessage(C);
      }
    }
    let u = 0;
    async function p() {
      u = Date.now(), N.value += 1, await Promise.all([b(), B(), _e().catch(() => null)]);
    }
    async function g(C) {
      C && typeof C == "object" && "adminIds" in C ? o.value = C : await b(), await _e().catch(() => null);
    }
    let j = null, z = null;
    e.onMounted(() => {
      y.value && p(), z = Re((C) => {
        C.type !== "changed" || !["all", "org", "settings"].includes(C.scope) || (j && clearTimeout(j), j = setTimeout(() => {
          j = null, y.value && p();
        }, 300));
      });
    }), e.watch(y, (C) => {
      C && !o.value && p();
    });
    function S() {
      j || !y.value || Date.now() - u < 800 || (j = setTimeout(() => {
        j = null, p();
      }, 300));
    }
    return s({ refresh: S }), e.onBeforeUnmount(() => {
      z?.(), j && clearTimeout(j);
    }), (C, M) => (e.openBlock(), e.createElementBlock("div", wh, [
      e.createElementVNode("header", Dh, [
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
      y.value ? (e.openBlock(), e.createElementBlock(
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
                  ], 10, Ih)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, Th),
              e.createElementVNode(
                "section",
                {
                  ref_key: "panelEl",
                  ref: a,
                  class: "mm-settings__panel",
                  "data-test": "mm-settings-panel"
                },
                [
                  f.value ? (e.openBlock(), e.createElementBlock("p", Mh, [
                    M[0] || (M[0] = e.createElementVNode(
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
                    Ah,
                    e.toDisplayString(C.$t("加载中…")),
                    1
                    /* TEXT */
                  )) : o.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      i.value === "voiceprint" ? (e.openBlock(), e.createBlock(J$, {
                        key: 0,
                        people: m.value,
                        depts: r.value,
                        "refresh-seq": N.value
                      }, null, 8, ["people", "depts", "refresh-seq"])) : i.value === "org" ? (e.openBlock(), e.createBlock(TN, {
                        key: 1,
                        people: m.value,
                        depts: r.value,
                        onChanged: p
                      }, null, 8, ["people", "depts"])) : i.value === "roles" ? (e.openBlock(), e.createBlock(HN, {
                        key: 2,
                        settings: o.value,
                        people: m.value,
                        depts: r.value,
                        onSaved: g
                      }, null, 8, ["settings", "people", "depts"])) : i.value === "ai" ? (e.openBlock(), e.createBlock(_V, {
                        key: 3,
                        settings: o.value,
                        onSaved: g
                      }, null, 8, ["settings"])) : i.value === "wecom" ? (e.openBlock(), e.createBlock(Sb, {
                        key: 4,
                        settings: o.value,
                        onSaved: g
                      }, null, 8, ["settings"])) : i.value === "params" ? (e.openBlock(), e.createBlock(Ob, {
                        key: 5,
                        settings: o.value,
                        onSaved: g
                      }, null, 8, ["settings"])) : i.value === "mobile" ? (e.openBlock(), e.createBlock(gh, {
                        key: 6,
                        people: m.value,
                        depts: r.value
                      }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(Sh, {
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
        Ch,
        e.toDisplayString(C.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), jh = /* @__PURE__ */ pe(zh, [["__scopeId", "data-v-bdf827d5"]]), Lh = { class: "mm-mob__bar" }, Fh = { class: "mm-mob__visual" }, Oh = ["title"], Ph = ["src", "alt"], Uh = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Rh = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, qh = { class: "mm-mob__info" }, Hh = { class: "mm-mob__top" }, Kh = { class: "mm-mob__title" }, Wh = { class: "mm-mob__pill" }, Gh = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, Yh = {
  key: 1,
  class: "muted"
}, Jh = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, Qh = {
  key: 0,
  class: "mm-mob__desc"
}, Xh = { class: "mm-mob__note" }, Zh = { class: "mm-mob__ops" }, xh = ["disabled"], e_ = ["disabled"], t_ = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, l_ = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, n_ = { class: "mm-card__head" }, a_ = ["disabled"], o_ = ["disabled"], s_ = {
  key: 0,
  class: "ss-note danger"
}, r_ = { class: "mm-mob__addr" }, i_ = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, c_ = {
  key: 1,
  class: "muted"
}, d_ = {
  key: 1,
  class: "mm-mob__qr"
}, m_ = ["src", "alt"], u_ = {
  key: 1,
  class: "mm-mob__qr-ph"
}, p_ = { class: "mm-mob__qr-text" }, v_ = { class: "mm-mob__qr-acts" }, k_ = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, g_ = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, y_ = { class: "mm-mob__note" }, f_ = { class: "mm-mob-modal__box" }, $_ = { class: "mm-mob-modal__head" }, N_ = ["src", "alt"], E_ = {
  key: 0,
  class: "mono"
}, V_ = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(l) {
    const s = $e.useNotificationStore(), n = e.ref({ ...ke.value?.mobile ?? {}, running: !!ke.value?.mobile.running }), i = e.ref(!1), d = e.ref(""), a = e.ref(""), c = e.ref(""), o = e.ref(!1), m = e.computed(() => ke.value?.me?.person ?? null), r = e.computed(() => !!ke.value?.me?.isAdmin);
    async function N() {
      if (a.value = "", c.value = "", o.value = !1, !(!n.value.running || !m.value))
        try {
          const p = Dt(await ne("mobile.link", {}));
          if (!p) return;
          a.value = p, c.value = await Ll.toDataURL(p, { margin: 1, width: 264 }).catch(() => "");
        } catch (p) {
          d.value = se.errorMessage(p);
        }
    }
    async function f() {
      try {
        const p = await ne("mobile.status");
        p && (n.value = { ...p, running: !!p.running });
      } catch (p) {
        d.value = se.errorMessage(p);
      }
    }
    async function y(p) {
      i.value = !0, d.value = "";
      try {
        const g = await ne(p ? "mobile.start" : "mobile.stop");
        g && typeof g == "object" && "running" in g ? n.value = { ...g, running: !!g.running } : await f(), s.success(p ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (g) {
        d.value = se.errorMessage(g);
      } finally {
        i.value = !1;
      }
    }
    async function b() {
      a.value && await Ct(a.value) && s.success(t.t("已复制专属链接"));
    }
    function B(p) {
      p.key === "Escape" && o.value && (o.value = !1);
    }
    e.watch(() => [n.value.running, n.value.url, m.value?.id], () => {
      N();
    });
    let u = null;
    return e.onMounted(() => {
      f().then(N), u = Re((p) => {
        p.type === "mobile" && (n.value = { ...n.value, running: p.running, url: p.url }, ke.value && (ke.value.mobile = { ...ke.value.mobile, running: p.running, url: p.url }), f());
      }), document.addEventListener("keydown", B);
    }), e.onBeforeUnmount(() => {
      u?.(), document.removeEventListener("keydown", B);
    }), (p, g) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", Lh, [
              e.createElementVNode("div", Fh, [
                n.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    c.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: p.$t("用手机扫码打开"),
                      onClick: g[0] || (g[0] = (j) => o.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: c.value,
                        alt: p.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, Ph),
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
                    ], 8, Oh)) : (e.openBlock(), e.createElementBlock("span", Uh, [...g[10] || (g[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", Rh, [...g[11] || (g[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", qh, [
                e.createElementVNode("div", Hh, [
                  e.createElementVNode("span", Kh, [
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
                  e.createElementVNode("span", Wh, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(p.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      Gh,
                      e.toDisplayString(n.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      Yh,
                      e.toDisplayString(r.value ? p.$t("服务未开启") : p.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  n.value.publicBase && !(n.value.running && n.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", Jh, [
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
                      e.toDisplayString(p.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                n.value.running ? (e.openBlock(), e.createElementBlock("p", Qh, [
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
                  Xh,
                  e.toDisplayString(p.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", Zh, [
                n.value.running && a.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-copy",
                      onClick: b
                    }, [
                      g[14] || (g[14] = e.createElementVNode(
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
                      onClick: g[1] || (g[1] = (j) => e.unref(Ae)(a.value))
                    }, [
                      g[15] || (g[15] = e.createElementVNode(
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
                      onClick: g[3] || (g[3] = (j) => y(!1))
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
                    ], 8, e_)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: i.value,
                      "data-test": "mm-mobile-start",
                      onClick: g[2] || (g[2] = (j) => y(!0))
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
                    ], 8, xh))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            d.value ? (e.openBlock(), e.createElementBlock("p", t_, [
              g[16] || (g[16] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", l_, [
              g[17] || (g[17] = e.createElementVNode(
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
            e.createElementVNode("header", n_, [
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
                    onClick: g[5] || (g[5] = (j) => y(!1))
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
                  ], 8, o_)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: i.value,
                    "data-test": "mm-mobile-start",
                    onClick: g[4] || (g[4] = (j) => y(!0))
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
                  ], 8, a_))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            d.value ? (e.openBlock(), e.createElementBlock("p", s_, [
              g[19] || (g[19] = e.createElementVNode(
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
            e.createElementVNode("div", r_, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(p.$t("局域网地址")),
                1
                /* TEXT */
              ),
              n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                i_,
                e.toDisplayString(n.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                c_,
                e.toDisplayString(r.value ? p.$t("服务未开启") : p.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            n.value.running ? (e.openBlock(), e.createElementBlock("div", d_, [
              c.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: c.value,
                alt: p.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, m_)) : (e.openBlock(), e.createElementBlock("span", u_, [...g[20] || (g[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", p_, [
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
                e.createElementVNode("div", v_, [
                  a.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: b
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
                    onClick: g[6] || (g[6] = (j) => e.unref(Ae)(a.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(p.$t("在浏览器打开")) + " ",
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", k_, [
              g[22] || (g[22] = e.createElementVNode(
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
            ])) : n.value.publicBase ? (e.openBlock(), e.createElementBlock("p", g_, [
              g[23] || (g[23] = e.createElementVNode(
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
              y_,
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
            onClick: g[8] || (g[8] = e.withModifiers((j) => o.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", f_, [
              e.createElementVNode("div", $_, [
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
                  onClick: g[7] || (g[7] = (j) => o.value = !1)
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
                src: c.value,
                alt: p.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, N_),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(m.value ? p.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: m.value.name }) : ""),
                1
                /* TEXT */
              ),
              n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                E_,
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
}), Fl = /* @__PURE__ */ pe(V_, [["__scopeId", "data-v-4b081dd9"]]), b_ = ["aria-label"], h_ = { class: "mm-sw2" }, __ = { class: "mm-sw2__head" }, B_ = { class: "mm-sw2__title" }, S_ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, w_ = { class: "mm-bar" }, D_ = { class: "mm-sw2__body" }, C_ = ["aria-label"], T_ = ["data-test", "onClick"], I_ = { class: "mm-sw2__num" }, M_ = {
  key: 0,
  class: "ri-check-line"
}, A_ = { class: "mm-sw2__stxt" }, z_ = { class: "mm-sw2__panel" }, j_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, L_ = { class: "ss-muted" }, F_ = ["placeholder"], O_ = { class: "mm-sw2__people" }, P_ = ["disabled", "data-test", "onClick"], U_ = {
  key: 0,
  class: "ss-muted"
}, R_ = {
  key: 0,
  class: "ss-note danger"
}, q_ = {
  key: 0,
  class: "ss-note danger"
}, H_ = {
  key: 1,
  class: "ss-note"
}, K_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, W_ = { class: "ss-muted" }, G_ = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, Y_ = { class: "mm-sw2__items" }, J_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, Q_ = ["disabled"], X_ = ["disabled"], Z_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, x_ = ["disabled"], eB = ["disabled"], tB = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, lB = {
  key: 1,
  class: "ss-note danger"
}, nB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, aB = { class: "ss-muted" }, oB = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, sB = { class: "mm-sw2__opts" }, rB = ["disabled"], iB = { class: "mm-sw2__row" }, cB = ["disabled"], dB = { class: "mm-sw2__links" }, mB = { class: "mm-sw2__form" }, uB = { class: "mm-sw2__secret" }, pB = ["type", "placeholder"], vB = ["title", "disabled"], kB = ["disabled"], gB = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, yB = { class: "mm-sw2__ol" }, fB = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, $B = { class: "mono" }, NB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, EB = { class: "ss-muted" }, VB = { class: "mm-sw2__box" }, bB = { class: "mm-sw2__boxhead" }, hB = { class: "mm-sw2__ol" }, _B = { class: "mm-sw2__row" }, BB = ["placeholder"], SB = ["disabled"], wB = ["disabled"], DB = { class: "mm-sw2__box" }, CB = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, TB = { class: "mm-sw2__row" }, IB = { class: "mm-sw2__who" }, MB = ["placeholder"], AB = ["disabled"], zB = { class: "ss-muted" }, jB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, LB = { class: "ss-muted" }, FB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, OB = { class: "ss-muted" }, PB = {
  key: 0,
  class: "ss-note warn"
}, UB = { class: "mm-sw2__consent" }, RB = { class: "mm-sw2__row" }, qB = ["disabled"], HB = ["disabled"], KB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, WB = { class: "ss-muted" }, GB = ["disabled"], YB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, JB = { class: "mm-sw2__sum" }, QB = ["onClick"], XB = { class: "ss-muted" }, ZB = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, xB = { class: "mm-sw2__foot" }, eS = ["disabled"], tS = ["disabled"], lS = /* @__PURE__ */ e.defineComponent({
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
    ], i = [...n.map((O) => O.key), "finish"], d = s, a = e.ref(null), c = e.ref("models"), o = e.computed(() => i.indexOf(c.value)), m = e.reactive(/* @__PURE__ */ new Set()), r = e.ref(""), N = e.ref(""), f = e.ref(!1), y = e.ref(""), b = e.ref(""), B = e.ref(""), u = e.ref(null), p = e.reactive({ corpId: "", agentId: "", secret: "" }), g = e.ref(""), j = e.ref(null), z = e.ref(""), S = e.ref(!1), C = e.ref(null), M = e.ref(null), R = e.ref(null), h = e.ref(!1), $ = e.ref(!1), E = e.ref(!1), V = e.ref([]), A = e.ref([]), K = e.ref(""), J = e.computed(() => {
      const O = K.value.trim(), ee = O ? V.value.filter((Ve) => Ve.name.includes(O)) : V.value, ie = [];
      for (const Ve of A.value) {
        const qe = ee.filter((kt) => kt.deptId === Ve.id);
        qe.length && ie.push({ id: Ve.id, name: Ve.name, people: qe });
      }
      const ve = ee.filter((Ve) => !A.value.some((qe) => qe.id === Ve.deptId));
      return ve.length && ie.push({ id: "_", name: t.t("其他"), people: ve }), ie;
    }), W = e.computed(() => /60020|可信 IP|trusted IP/i.test(N.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(N.value)?.[1] ?? "" : "");
    async function I() {
      try {
        await navigator.clipboard.writeText(W.value);
      } catch {
      }
    }
    const _ = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function Q() {
      try {
        a.value = await ne("setup.status"), r.value = "", E.value = !1, z.value = a.value.me.mobile || "", !p.corpId && a.value.wecom?.corpId && (p.corpId = a.value.wecom.corpId), !p.agentId && a.value.wecom?.agentId && (p.agentId = a.value.wecom.agentId), we(a.value.modelDownload);
      } catch (O) {
        const ee = jt(O);
        _.test(ee) || ee.includes(t.t("当前身份无效，请先选择身份")) ? await oe() : r.value = se.errorMessage(O);
      }
    }
    async function oe() {
      try {
        const O = await ne("people.list");
        A.value = O?.depts ?? [], V.value = O?.people ?? [];
      } catch {
      }
      K.value = "", E.value = !0;
    }
    function ce(O) {
      return T("identity", async () => {
        await ne("identity.set", { personId: O }), Nt(), await _e().catch(() => null), E.value = !1, await Q();
      });
    }
    async function U() {
      if (!$.value && !p.secret && a.value?.wecom?.hasSecret)
        try {
          const O = await ne("wecom.secret.reveal");
          p.secret = O?.secret || "";
        } catch (O) {
          N.value = se.errorMessage(O);
          return;
        }
      $.value = !$.value;
    }
    function F(O) {
      const ee = a.value;
      if (!ee) return !1;
      switch (O) {
        case "models":
          return (ee.models.asrReady || ee.asr?.mode === "cloud" && !!ee.asr.cloud?.hasKey) && ee.models.speaker && ee.models.python && ee.models.ffmpeg;
        case "org":
          return ee.org.people > 0 && (ee.org.source !== "demo" || h.value);
        case "push":
          return !!ee.push.channel;
        case "mobile":
          return ee.mobile.running;
        case "voice":
          return ee.me.voiceprint;
        case "ai":
          return !!R.value?.ok;
      }
    }
    function D(O) {
      return O === "finish" ? "todo" : F(O) ? "done" : m.has(O) ? "skipped" : "todo";
    }
    const ae = e.computed(() => n.filter((O) => F(O.key)).length);
    function k(O) {
      const ee = a.value;
      if (!ee) return "";
      switch (O) {
        case "models": {
          const ie = ee.asr?.mode === "cloud" ? t.t("在线接口") : ee.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return F(O) ? t.t("{m} 和声纹模型已就绪", { m: ie }) : t.t("推荐 {m}", { m: ie });
        }
        case "org":
          return t.t("{src} · {n} 人", { src: x.value, n: ee.org.people });
        case "push":
          return ee.push.channel === "app" ? t.t("企微自建应用") : ee.push.channel === "webhook" ? t.t("企微群机器人") : t.t("只进消息中心");
        case "mobile":
          return ee.mobile.running ? t.t("运行中") : t.t("未开启");
        case "voice":
          return ee.me.voiceprint ? t.t("已采集") : t.t("未采集");
        case "ai":
          return R.value ? R.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const x = e.computed(() => {
      const O = a.value?.org.source;
      return O === "wecom" ? t.t("企微通讯录") : O === "import" ? t.t("导入的通讯录") : O === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), H = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[a.value?.recommend.tier || "ok"]), de = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[a.value?.recommend.tier || "ok"]), X = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: a.value?.me.deptName || "",
      name: a.value?.me.name || ""
    }));
    let L = 0;
    async function T(O, ee) {
      L++, f.value = !0, y.value = O, N.value = "";
      try {
        await ee();
      } catch (ie) {
        N.value = se.errorMessage(ie);
      } finally {
        L = Math.max(0, L - 1), f.value = L > 0, L || (y.value = "");
      }
    }
    function Y(O) {
      O && (c.value = O, N.value = "");
    }
    function re() {
      c.value !== "finish" && m.add(c.value), Y(i[o.value + 1]);
    }
    e.watch(c, (O) => {
      O === "mobile" && a.value && !a.value.mobile.running && T("mobile", async () => {
        await ne("mobile.start"), await Q(), await _e().catch(() => null);
      });
    });
    const me = () => window.electronAPI?.pyExt;
    let ye = null, he = null;
    const Ee = e.computed(() => a.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function we(O) {
      if (!O) return;
      const ee = [a.value?.recommend.speakerInstallId || "speaker-campplus", Ee.value], ie = ee.find((Ve) => O.activeId === Ve) || ee.find((Ve) => (O.queue || []).includes(Ve)) || "", ve = !!b.value;
      b.value = ie, ie ? (B.value = O.activeId === ie ? O.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), N.value = "") : ve && (O.error ? (N.value = be(O.error, t.t("下载失败")), B.value = "") : B.value = O.line || t.t("下载完成"));
    }
    async function ge(O, ee = !1) {
      b.value = O, B.value = t.t("开始下载…"), N.value = "";
      try {
        const ve = await ne("model.download.start", { ids: [O], ...ee ? { force: !0 } : {} });
        we(ve);
        return;
      } catch (ve) {
        if (!/未知操作|unexpected action/i.test(jt(ve))) {
          b.value = "", N.value = se.errorMessage(ve);
          return;
        }
      }
      const ie = me();
      if (!ie?.install) {
        b.value = "", N.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        ee && ie.remove && await ie.remove(O);
        const ve = await ie.install(O);
        ve?.ok ? B.value = t.t("下载完成") : N.value = be(ve?.error, t.t("下载失败")), await Q();
      } catch (ve) {
        N.value = se.errorMessage(ve);
      } finally {
        b.value = "";
      }
    }
    function Te() {
      return T("demo", async () => {
        const O = a.value?.org.source !== "demo" ? await ne("org.sync", { source: "demo" }) : null;
        if (O?.error) throw new Error(O.error);
        h.value = !0, await _e().catch(() => null), O?.needIdentity ? await oe() : await Q();
      });
    }
    function Ie() {
      return T("import", async () => {
        const O = await ne("org.importFile");
        O && (u.value = O, await _e().catch(() => null), O.needIdentity ? await oe() : await Q());
      });
    }
    function Be() {
      return T("app", async () => {
        const O = { corpId: p.corpId.trim(), agentId: p.agentId.trim() };
        p.secret && (O.secret = p.secret), await ne("wecom.save", O);
        const ee = await ne("org.sync");
        if (ee?.error) throw new Error(ee.error);
        await _e().catch(() => null), ee?.needIdentity ? await oe() : await Q();
      });
    }
    function Se() {
      return T("hook", async () => {
        j.value = null, await ne("wecom.webhook.save", { url: g.value.trim() }), g.value = "", await Q(), await _e().catch(() => null);
      });
    }
    function q() {
      return T("hookTest", async () => {
        const O = await ne("wecom.webhook.test");
        j.value = { ok: !!O?.ok, error: O?.error };
      });
    }
    function v() {
      return T("mobileNo", async () => {
        a.value && (await ne("org.person.contact", { personId: a.value.me.id, mobile: z.value.trim() }), await Q());
      });
    }
    function w() {
      return T("voice", async () => {
        if (!(!C.value || !a.value)) {
          M.value = null;
          try {
            const O = await ne("voiceprint.enrollData", { personId: a.value.me.id, consent: !0, data: C.value.data, ext: C.value.ext });
            M.value = { ok: !0, seconds: O?.seconds };
          } catch (O) {
            M.value = { ok: !1, error: se.errorMessage(O) };
          }
          await Q();
        }
      });
    }
    function G() {
      return T("voice", async () => {
        if (a.value) {
          M.value = null;
          try {
            const O = await ne("voiceprint.import", { personId: a.value.me.id, consent: !0 });
            O && (M.value = { ok: !0, seconds: O.seconds });
          } catch (O) {
            M.value = { ok: !1, error: se.errorMessage(O) };
          }
          await Q();
        }
      });
    }
    function ue() {
      return T("llm", async () => {
        R.value = await ne("setup.llmTest");
      });
    }
    function De() {
      return T("finish", async () => {
        await ne("setup.finish"), await _e().catch(() => null), d("done");
      });
    }
    return e.onMounted(() => {
      Q(), he = Re((ee) => {
        if (ee.type !== "model_download") return;
        const ie = b.value;
        we(ee.status), ie && !b.value && Q();
      });
      const O = me();
      O?.onInstallProgress && (ye = O.onInstallProgress((ee) => {
        ee?.id && ee.id === b.value && ee.line && (B.value = String(ee.line).slice(0, 200));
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
    }), (O, ee) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": O.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", h_, [
        e.createElementVNode("header", __, [
          e.createElementVNode("div", B_, [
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
              onClick: ee[0] || (ee[0] = (ie) => d("close"))
            },
            e.toDisplayString(O.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", S_, [
          e.createElementVNode("i", w_, [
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
            e.toDisplayString(O.$t("已完成 {a} / {b}", { a: ae.value, b: n.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", D_, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": O.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(n, (ie, ve) => e.createElementVNode("button", {
                key: ie.key,
                type: "button",
                class: e.normalizeClass({ on: c.value === ie.key, ok: D(ie.key) === "done", skip: D(ie.key) === "skipped" }),
                "data-test": `mm-setup-step-${ie.key}`,
                onClick: (Ve) => Y(ie.key)
              }, [
                e.createElementVNode("span", I_, [
                  D(ie.key) === "done" ? (e.openBlock(), e.createElementBlock("i", M_)) : (e.openBlock(), e.createElementBlock(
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
                e.createElementVNode("span", A_, [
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
              ], 10, T_)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, C_),
          e.createElementVNode("section", z_, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            E.value ? (e.openBlock(), e.createElementBlock("div", j_, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(O.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                L_,
                e.toDisplayString(O.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: V.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": ee[1] || (ee[1] = (ie) => K.value = ie),
                class: "mm-sw2__search",
                type: "search",
                placeholder: O.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, F_), [
                [e.vModelText, K.value]
              ]),
              e.createElementVNode("div", O_, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(J.value, (ie) => (e.openBlock(), e.createElementBlock(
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
                        e.renderList(ie.people, (ve) => (e.openBlock(), e.createElementBlock("button", {
                          key: ve.id,
                          type: "button",
                          class: "mm-sw2__person",
                          disabled: f.value,
                          "data-test": `mm-setup-me-${ve.id}`,
                          onClick: (Ve) => ce(ve.id)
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
                        ], 8, P_))),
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
                  U_,
                  e.toDisplayString(O.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              N.value ? (e.openBlock(), e.createElementBlock("p", R_, [
                ee[23] || (ee[23] = e.createElementVNode(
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
                r.value ? (e.openBlock(), e.createElementBlock("p", q_, [
                  ee[24] || (ee[24] = e.createElementVNode(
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
                !a.value && !r.value ? (e.openBlock(), e.createElementBlock("p", H_, [
                  ee[25] || (ee[25] = e.createElementVNode(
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
                    c.value === "models" ? (e.openBlock(), e.createElementBlock("div", K_, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(O.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        W_,
                        e.toDisplayString(O.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", G_, [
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
                                class: e.normalizeClass(["ss-chip", de.value])
                              },
                              e.toDisplayString(H.value),
                              3
                              /* TEXT, CLASS */
                            )
                          ])
                        ])
                      ]),
                      e.createVNode(zl, {
                        "data-test": "mm-setup-asr",
                        onChanged: Q
                      }),
                      e.createElementVNode("ul", Y_, [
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
                                J_,
                                e.toDisplayString(O.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!b.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: ee[2] || (ee[2] = (ie) => ge(a.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(b.value === a.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, Q_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!b.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: ee[3] || (ee[3] = (ie) => ge(a.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(b.value === a.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, X_))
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
                                Z_,
                                e.toDisplayString(O.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!b.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: ee[4] || (ee[4] = (ie) => ge(Ee.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(b.value === Ee.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, x_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!b.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: ee[5] || (ee[5] = (ie) => ge(Ee.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(b.value === Ee.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                        tB,
                        e.toDisplayString(B.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      a.value.models.python && a.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", lB, [
                        ee[26] || (ee[26] = e.createElementVNode(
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
                        e.createElementVNode("div", nB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            aB,
                            e.toDisplayString(O.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", oB, [
                            ee[27] || (ee[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(O.$t("现在：{src} · {n} 人 · {d} 个部门", { src: x.value, n: a.value.org.people, d: a.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", sB, [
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
                              }, e.toDisplayString(a.value.org.source === "demo" ? O.$t("就用演示组织") : O.$t("换回演示组织")), 9, rB)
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
                              e.createElementVNode("div", iB, [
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
                                ], 8, cB),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: ee[6] || (ee[6] = (ie) => e.unref(Ae)(e.unref(Ue).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(O.$t("去企微后台导出")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  ee[28] || (ee[28] = e.createElementVNode(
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
                              e.createElementVNode("div", dB, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: ee[7] || (ee[7] = (ie) => e.unref(Ae)(e.unref(Ue).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(O.$t("打开企微·我的企业（查 CorpID）")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  ee[29] || (ee[29] = e.createElementVNode(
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
                                  onClick: ee[8] || (ee[8] = (ie) => e.unref(Ae)(e.unref(Ue).apps))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(O.$t("打开企微·应用管理")) + " ",
                                    1
                                    /* TEXT */
                                  ),
                                  ee[30] || (ee[30] = e.createElementVNode(
                                    "i",
                                    { class: "ri-external-link-line" },
                                    null,
                                    -1
                                    /* CACHED */
                                  ))
                                ])
                              ]),
                              e.createElementVNode("div", mB, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": ee[9] || (ee[9] = (ie) => p.corpId = ie),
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
                                    "onUpdate:modelValue": ee[10] || (ee[10] = (ie) => p.agentId = ie),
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
                                e.createElementVNode("span", uB, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": ee[11] || (ee[11] = (ie) => p.secret = ie),
                                    type: $.value ? "text" : "password",
                                    placeholder: a.value.wecom?.hasSecret ? O.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, pB), [
                                    [e.vModelDynamic, p.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: $.value ? O.$t("隐藏") : O.$t("查看"),
                                    disabled: f.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: U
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
                                  ], 8, vB)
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
                              ], 8, kB),
                              e.createElementVNode("details", gB, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(O.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", yB, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(O.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: ee[12] || (ee[12] = (ie) => e.unref(Ae)(e.unref(Ue).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(O.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      ee[31] || (ee[31] = e.createElementVNode(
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
                                      onClick: ee[13] || (ee[13] = (ie) => e.unref(Ae)(e.unref(Ue).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(O.$t("去打开")) + " ",
                                        1
                                        /* TEXT */
                                      ),
                                      ee[32] || (ee[32] = e.createElementVNode(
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
                          W.value ? (e.openBlock(), e.createElementBlock("p", fB, [
                            ee[34] || (ee[34] = e.createElementVNode(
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
                                $B,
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
                              onClick: ee[14] || (ee[14] = (ie) => e.unref(Ae)(e.unref(Ue).apps))
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(O.$t("去应用管理填写")) + " ",
                                1
                                /* TEXT */
                              ),
                              ee[33] || (ee[33] = e.createElementVNode(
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
                                  e.renderList(u.value.warnings || [], (ie, ve) => (e.openBlock(), e.createElementBlock(
                                    "p",
                                    { key: ve },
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
                        e.createElementVNode("div", NB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            EB,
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
                          e.createElementVNode("article", VB, [
                            e.createElementVNode("div", bB, [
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
                                onClick: ee[15] || (ee[15] = (ie) => e.unref(Ae)(e.unref(Ue).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(O.$t("查看企微官方说明")) + " ",
                                  1
                                  /* TEXT */
                                ),
                                ee[35] || (ee[35] = e.createElementVNode(
                                  "i",
                                  { class: "ri-external-link-line" },
                                  null,
                                  -1
                                  /* CACHED */
                                ))
                              ])
                            ]),
                            e.createElementVNode("ol", hB, [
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
                            e.createElementVNode("div", _B, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": ee[16] || (ee[16] = (ie) => g.value = ie),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: a.value.push.hasWebhook ? O.$t("已配置 {m}，要换地址再粘贴", { m: a.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, BB), [
                                [e.vModelText, g.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: f.value || !g.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: Se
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
                              ], 8, SB),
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
                              ], 8, wB)
                            ]),
                            j.value ? (e.openBlock(), e.createElementBlock(
                              "p",
                              {
                                key: 0,
                                class: e.normalizeClass(["ss-note", j.value.ok ? "ok" : "danger"]),
                                "data-test": "mm-setup-hook-result"
                              },
                              e.toDisplayString(j.value.ok ? O.$t("已发到群里，请到企微群里看一眼") : e.unref(be)(j.value.error, O.$t("发送失败"))),
                              3
                              /* TEXT, CLASS */
                            )) : e.createCommentVNode("v-if", !0)
                          ]),
                          e.createElementVNode("article", DB, [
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
                              CB,
                              e.toDisplayString(O.$t("现在能提醒到本人的：{a} / {b} 人", { a: a.value.org.mentionable, b: a.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", TB, [
                              e.createElementVNode(
                                "span",
                                IB,
                                e.toDisplayString(a.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": ee[17] || (ee[17] = (ie) => z.value = ie),
                                type: "tel",
                                placeholder: O.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, MB), [
                                [e.vModelText, z.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: f.value || z.value.trim() === (a.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: v
                              }, e.toDisplayString(O.$t("保存")), 9, AB)
                            ]),
                            e.createElementVNode(
                              "p",
                              zB,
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
                        e.createElementVNode("div", jB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            LB,
                            e.toDisplayString(O.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(Fl)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : c.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", FB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            OB,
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
                          a.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", PB, [
                            ee[36] || (ee[36] = e.createElementVNode(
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
                          e.createElementVNode("label", UB, [
                            e.withDirectives(e.createElementVNode(
                              "input",
                              {
                                "onUpdate:modelValue": ee[18] || (ee[18] = (ie) => S.value = ie),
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
                          e.createVNode(Al, {
                            script: X.value,
                            disabled: f.value || !a.value.models.speaker,
                            onRecorded: ee[19] || (ee[19] = (ie) => C.value = ie),
                            onReset: ee[20] || (ee[20] = (ie) => C.value = null)
                          }, null, 8, ["script", "disabled"]),
                          e.createElementVNode("div", RB, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-btn primary",
                              disabled: f.value || !S.value || !C.value || !a.value.models.speaker,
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
                            ], 8, qB),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: f.value || !S.value || !a.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: G
                            }, e.toDisplayString(O.$t("改用已有的录音文件")), 9, HB)
                          ]),
                          M.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", M.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(M.value.ok ? O.$t("声纹已采集（{s} 秒）", { s: M.value.seconds }) : e.unref(be)(M.value.error, O.$t("声纹采集失败"))),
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
                        e.createElementVNode("div", KB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            WB,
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
                          ], 8, GB),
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
                    )) : c.value === "finish" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 6 },
                      [
                        e.createCommentVNode(" 完成 "),
                        e.createElementVNode("div", YB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(O.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", JB, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(n, (ie) => e.createElementVNode(
                                "li",
                                {
                                  key: ie.key,
                                  class: e.normalizeClass(D(ie.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(D(ie.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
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
                                  D(ie.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (ve) => Y(ie.key)
                                  }, e.toDisplayString(O.$t("去配置")), 9, QB)) : e.createCommentVNode("v-if", !0)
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
                            XB,
                            e.toDisplayString(O.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    N.value ? (e.openBlock(), e.createElementBlock("p", ZB, [
                      ee[37] || (ee[37] = e.createElementVNode(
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
        e.createElementVNode("footer", xB, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: o.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: ee[21] || (ee[21] = (ie) => Y(i[o.value - 1]))
          }, e.toDisplayString(O.$t("上一步")), 9, eS),
          ee[38] || (ee[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          c.value !== "finish" && D(c.value) !== "done" ? (e.openBlock(), e.createElementBlock(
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
          c.value !== "finish" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 1,
              type: "button",
              class: "ss-btn primary",
              "data-test": "mm-setup-next",
              onClick: ee[22] || (ee[22] = (ie) => Y(i[o.value + 1]))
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
          }, e.toDisplayString(O.$t("完成")), 9, tS))
        ])
      ])
    ], 8, b_));
  }
}), nS = /* @__PURE__ */ pe(lS, [["__scopeId", "data-v-9478ed7b"]]), aS = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, oS = { class: "mm-head" }, sS = { class: "mm-head__top" }, rS = { class: "mm-head__sub" }, iS = ["title"], cS = ["aria-expanded", "title"], dS = ["aria-label"], mS = ["disabled", "title"], uS = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, pS = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, vS = { class: "mm-id__tip" }, kS = ["placeholder"], gS = {
  key: 1,
  class: "mm-id__state"
}, yS = {
  key: 2,
  class: "mm-id__state danger"
}, fS = {
  key: 3,
  class: "mm-id__list"
}, $S = ["disabled", "data-test", "onClick"], NS = { class: "mm-id__name" }, ES = {
  key: 0,
  class: "mm-id__tag"
}, VS = {
  key: 0,
  class: "mm-id__state"
}, bS = {
  class: "mm-tabs",
  role: "tablist"
}, hS = ["aria-selected", "data-test", "onClick"], _S = {
  key: 0,
  class: "mm-badge"
}, BS = {
  key: 0,
  class: "ss-note danger"
}, SS = {
  key: 1,
  class: "ss-note"
}, wS = {
  key: 0,
  class: "ss-note info mm-setup",
  "data-test": "mm-no-org"
}, DS = ["disabled"], CS = {
  key: 1,
  class: "ss-note warn"
}, pl = "totalclaw:meeting-mgmt-tab:v1", TS = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(l) {
    const s = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], n = $e.useNotificationStore(), i = ke, d = e.computed(() => i.value?.me ?? null), a = e.computed(() => Oe.value.tab), c = e.ref(""), o = e.ref(!1), m = e.ref(0), r = e.ref(null), N = e.reactive({}), f = e.ref(!1), y = e.computed(() => !!d.value?.isAdmin || (i.value?.settings.adminIds.length ?? 0) === 0), b = e.computed(() => !!i.value && (i.value.canSwitchIdentity ?? (y.value || !!tt.value))), B = e.computed(() => s.filter((L) => L.key !== "settings" || !!d.value?.isAdmin)), u = e.computed(() => `${d.value?.person?.id || "none"}:${m.value}`);
    function p(L) {
      const T = i.value?.badges;
      return T ? L === "home" ? T.home : L === "meetings" ? T.meetings : L === "tasks" ? T.tasks : 0 : 0;
    }
    function g(L, T) {
      N[L] = typeof T == "string" ? T : "";
    }
    const j = e.computed(() => {
      if (a.value === "settings") return t.t("管理员");
      const L = N[a.value];
      return L || (d.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), z = e.ref(null), S = e.ref(!1), C = e.ref(""), M = e.ref(!1), R = e.ref(""), h = e.ref(!1), $ = e.ref({ depts: [], people: [] }), E = e.computed(() => $l($.value, C.value)), V = e.computed(() => $.value.people.find((L) => L.id === tt.value)?.name || ""), A = (L) => (i.value?.settings.adminIds || []).includes(L);
    async function K() {
      if (b.value) {
        S.value = !0, C.value = "", M.value = !0, R.value = "";
        try {
          $.value = await Qe();
        } catch (L) {
          R.value = se.errorMessage(L);
        } finally {
          M.value = !1;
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
    async function W(L) {
      if (!h.value) {
        if (L === d.value?.person?.id) {
          S.value = !1;
          return;
        }
        h.value = !0;
        try {
          await ne("identity.set", { personId: L }), await _e(), S.value = !1;
          const T = d.value?.person?.name || "";
          n.success(t.t("当前身份已切换为 {name}", { name: T }));
        } catch (T) {
          R.value = se.errorMessage(T), n.error(se.errorMessage(T));
        } finally {
          h.value = !1;
        }
      }
    }
    const I = e.ref(null), _ = e.ref(!1);
    function Q(L) {
      L.key === "Escape" && _.value && (_.value = !1);
    }
    function oe(L) {
      if (_.value && L.target instanceof Element && !I.value?.contains(L.target) && !L.target.closest(".mm-mob-modal") && (_.value = !1), !S.value) return;
      const T = z.value;
      T && L.target instanceof Node && T.contains(L.target) || (S.value = !1);
    }
    async function ce() {
      c.value = "";
      try {
        await _e();
      } catch (L) {
        c.value = se.errorMessage(L);
      }
    }
    async function U() {
      if (!o.value) {
        o.value = !0;
        try {
          await ne("demo.load"), Nt(), await _e(), m.value += 1, n.success(t.t("演示数据已载入"));
        } catch (L) {
          n.error(se.errorMessage(L));
        } finally {
          o.value = !1;
        }
      }
    }
    let F = null;
    function D() {
      F || (F = setTimeout(() => {
        F = null, _e().catch(() => {
        });
        try {
          r.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const ae = e.computed(() => !!i.value && !d.value?.person && i.value.org.peopleCount > 0 && !!i.value.canSwitchIdentity);
    e.watch(() => i.value?.setupPending, (L) => {
      L && !Jt.value && (Jt.value = !0, f.value = !0);
    }, { immediate: !0 }), e.watch(ae, (L) => {
      L && (f.value = !0);
    }, { immediate: !0 });
    function k() {
      f.value = !1, Nt(), m.value += 1, n.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => d.value, (L) => {
      L?.isAdmin && L.person?.id && Wl(L.person.id);
    }, { immediate: !0 }), e.watch(() => d.value?.person?.id, () => {
      for (const L of Object.keys(N)) delete N[L];
    }), e.watch([a, () => d.value?.isAdmin, i], () => {
      i.value && a.value === "settings" && !d.value?.isAdmin && dt("home");
    }), e.watch(a, (L) => {
      try {
        localStorage.setItem(pl, L);
      } catch {
      }
    });
    const x = Vt.useRoute(), H = Vt.useRouter();
    function de() {
      const L = x?.query || {}, T = Ul(L.mmOpen);
      if (!T) return;
      Ce(T);
      const Y = {};
      for (const [re, me] of Object.entries(L)) re !== "mmOpen" && re !== "mmN" && (Y[re] = me);
      try {
        Promise.resolve(H?.replace?.({ path: x.path, query: Y })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [x?.query?.mmOpen, x?.query?.mmN], de, { immediate: !0 });
    let X = null;
    return e.onMounted(() => {
      if (Oe.value.seq === 0)
        try {
          const L = localStorage.getItem(pl);
          L && s.some((T) => T.key === L) && L !== "home" && dt(L);
        } catch {
        }
      ce(), X = Re((L) => {
        L && (L.type === "changed" ? ((L.scope === "org" || L.scope === "all") && Nt(), D()) : L.type === "mobile" && i.value && (i.value = { ...i.value, mobile: { running: L.running, url: L.url } }));
      }), document.addEventListener("mousedown", oe), document.addEventListener("keydown", Q);
    }), e.onBeforeUnmount(() => {
      X?.(), F && clearTimeout(F), document.removeEventListener("mousedown", oe), document.removeEventListener("keydown", Q);
    }), (L, T) => (e.openBlock(), e.createElementBlock("div", aS, [
      e.createElementVNode("section", oS, [
        e.createElementVNode("div", sS, [
          e.createVNode(Pl),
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
            e.toDisplayString(L.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            rS,
            e.toDisplayString(L.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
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
            title: e.unref(i).wecomConnected ? L.$t("通讯录与消息卡片走企业微信") : e.unref(i).pushChannel === "webhook" ? L.$t("通知发到企微群（群机器人）") : L.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(i).wecomConnected ? L.$t("企微已连接") : e.unref(i).pushChannel === "webhook" ? L.$t("群机器人已连接") : L.$t("未连接企微")), 11, iS)) : e.createCommentVNode("v-if", !0),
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
                class: e.normalizeClass(["ss-btn sm", { on: _.value }]),
                "aria-expanded": _.value,
                title: e.unref(i).mobile?.running ? L.$t("手机页服务运行中，点开扫码") : L.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: T[0] || (T[0] = (Y) => _.value = !_.value)
              }, [
                T[9] || (T[9] = e.createElementVNode(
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
              ], 10, cS),
              _.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": L.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(Fl)
              ], 8, dS)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(i) && (d.value?.isAdmin || ae.value) ? (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn sm",
            "data-test": "mm-setup-open",
            onClick: T[1] || (T[1] = (Y) => f.value = !0)
          }, [
            T[10] || (T[10] = e.createElementVNode(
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
                class: e.normalizeClass(["mm-id__pill", { switchable: b.value }]),
                disabled: !e.unref(i),
                title: b.value ? L.$t("切换当前身份") : L.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: J
              }, [
                d.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(j.value) + " · " + e.toDisplayString(d.value.person.name),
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
                b.value ? (e.openBlock(), e.createElementBlock("i", uS)) : e.createCommentVNode("v-if", !0)
              ], 10, mS),
              S.value ? (e.openBlock(), e.createElementBlock("div", pS, [
                e.createElementVNode(
                  "p",
                  vS,
                  e.toDisplayString(L.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(tt) && e.unref(tt) !== d.value?.person?.id && V.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "mm-id__back",
                  onClick: T[2] || (T[2] = (Y) => W(e.unref(tt)))
                }, [
                  T[11] || (T[11] = e.createElementVNode(
                    "i",
                    { class: "ri-arrow-go-back-line" },
                    null,
                    -1
                    /* CACHED */
                  )),
                  e.createTextVNode(
                    e.toDisplayString(L.$t("回到 {name}（管理员）", { name: V.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": T[3] || (T[3] = (Y) => C.value = Y),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: L.$t("搜索姓名")
                }, null, 8, kS), [
                  [e.vModelText, C.value]
                ]),
                M.value ? (e.openBlock(), e.createElementBlock("p", gS, [
                  T[12] || (T[12] = e.createElementVNode(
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
                ])) : R.value ? (e.openBlock(), e.createElementBlock(
                  "p",
                  yS,
                  e.toDisplayString(R.value),
                  1
                  /* TEXT */
                )) : (e.openBlock(), e.createElementBlock("div", fS, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(E.value, (Y) => (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      {
                        key: Y.id
                      },
                      [
                        e.createElementVNode(
                          "h5",
                          null,
                          e.toDisplayString(Y.name),
                          1
                          /* TEXT */
                        ),
                        (e.openBlock(!0), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(Y.people, (re) => (e.openBlock(), e.createElementBlock("button", {
                            key: re.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: re.id === d.value?.person?.id }]),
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
                              NS,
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
                              ES,
                              e.toDisplayString(L.$t("管理员")),
                              1
                              /* TEXT */
                            )) : e.createCommentVNode("v-if", !0)
                          ], 10, $S))),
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
                    VS,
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
        e.createElementVNode("nav", bS, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(B.value, (Y) => (e.openBlock(), e.createElementBlock("button", {
              key: Y.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: a.value === Y.key }]),
              "aria-selected": a.value === Y.key,
              "data-test": `mm-tab-${Y.key}`,
              onClick: (re) => e.unref(dt)(Y.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(Y.title),
                1
                /* TEXT */
              ),
              p(Y.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                _S,
                e.toDisplayString(p(Y.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, hS))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      c.value && !e.unref(i) ? (e.openBlock(), e.createElementBlock("p", BS, [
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
            onClick: ce
          },
          e.toDisplayString(L.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(i) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(i).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", wS, [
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
              onClick: U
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
            ], 8, DS)) : e.createCommentVNode("v-if", !0)
          ])) : d.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", CS, [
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
              e.toDisplayString(L.$t("还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。")),
              1
              /* TEXT */
            ),
            b.value ? (e.openBlock(), e.createElementBlock(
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
                    onRole: T[4] || (T[4] = (Y) => g("home", Y))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "meetings" ? (e.openBlock(), e.createBlock(
                  Ep,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: T[5] || (T[5] = (Y) => g("meetings", Y))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "tasks" ? (e.openBlock(), e.createBlock(
                  pg,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: T[6] || (T[6] = (Y) => g("tasks", Y))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : a.value === "projects" ? (e.openBlock(), e.createBlock(
                  N1,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: r,
                    onRole: T[7] || (T[7] = (Y) => g("projects", Y))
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
              jh,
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
      )) : (e.openBlock(), e.createElementBlock("p", SS, [
        T[16] || (T[16] = e.createElementVNode(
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
      f.value ? (e.openBlock(), e.createBlock(nS, {
        key: 3,
        onClose: T[8] || (T[8] = (Y) => f.value = !1),
        onDone: k
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), MS = /* @__PURE__ */ pe(TS, [["__scopeId", "data-v-af0caf2f"]]), Gt = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Gt) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Gt.default;
const IS = /* @__PURE__ */ Ol({
  __proto__: null
}, [Gt]);
export {
  MS as default
};
