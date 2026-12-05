function jl(l, s) {
  for (var n = 0; n < s.length; n++) {
    const r = s[n];
    if (typeof r != "string" && !Array.isArray(r)) {
      for (const p in r)
        if (p !== "default" && !(p in l)) {
          const o = Object.getOwnPropertyDescriptor(r, p);
          o && Object.defineProperty(l, p, o.get ? o : {
            enumerable: !0,
            get: () => r[p]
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
const zl = cl.default, Ft = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/utils/ipcPlain.ts"];
if (!Ft) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/utils/ipcPlain.ts");
Ft.default;
const re = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts"];
if (!re) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/workbenches/service-settlement/shared.ts");
re.default;
async function ae(l, s) {
  const n = window.electronAPI?.workbenches?.meetingMgmt;
  if (!n?.invoke) throw new Error(t.t("泰途会议智能管理接口不可用，请重启应用"));
  return n.invoke(l, Ft.toPlain(s ?? {}));
}
function Ke(l) {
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
function Ie(l) {
  if (!l) return;
  const s = window.electronAPI;
  typeof s?.openExternal == "function" ? s.openExternal(l) : typeof s?.shell?.openExternal == "function" ? s.shell.openExternal(l) : window.open(l, "_blank", "noopener");
}
const ve = e.ref(null), Rt = e.ref(!1);
async function _e() {
  const l = await ae("boot");
  return ve.value = l, l;
}
const Vt = e.ref(""), Fe = e.ref({ tab: "home", seq: 0 });
function it(l) {
  Fe.value = { tab: l, seq: Fe.value.seq + 1 };
}
const qt = e.ref("");
function Be(l) {
  const s = l.kind === "task" ? "tasks" : l.kind === "meeting" || l.kind === "meeting_plan" ? "meetings" : "projects";
  Fe.value = { tab: s, link: l, seq: Fe.value.seq + 1 };
}
function Ll(l) {
  const s = Array.isArray(l) ? l[0] : l;
  if (typeof s != "string") return null;
  const n = /^(meeting|meeting_plan|task|project|project_summary|report):([A-Za-z0-9_-]{1,80})$/.exec(s.trim());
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
  const s = dl.findIndex((n) => n.statuses.includes(l));
  return s < 0 ? 0 : s;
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
function ml(l) {
  return l ? l.stage === "review" ? t.t("异议处理中 · 待复核") : l.stage === "dept_reply" ? t.t("异议处理中 · 待部门回应") : l.stage === "arbitration" ? t.t("异议处理中 · 待裁决") : "" : "";
}
const jt = {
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
const Kt = ["#e05a8a", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5a4", "#16a34a", "#6366f1", "#d97706", "#0284c7"];
function fe(l) {
  const s = String(l || "?");
  let n = 0;
  for (const r of s) n = n * 31 + r.charCodeAt(0) >>> 0;
  return { text: s.slice(0, 1), color: Kt[n % Kt.length] };
}
const Pt = (l) => l && /^\d{4}-\d{2}-\d{2}$/.test(l) ? l.slice(5) : l || "-";
function zt(l) {
  if (!l) return "-";
  const s = new Date(l), n = (r) => String(r).padStart(2, "0");
  return `${s.getFullYear()}-${n(s.getMonth() + 1)}-${n(s.getDate())}`;
}
function je(l) {
  const s = Math.max(0, Math.floor(l || 0)), n = Math.floor(s / 3600), r = Math.floor(s % 3600 / 60), p = s % 60, o = (i) => String(i).padStart(2, "0");
  return n ? `${n}:${o(r)}:${o(p)}` : `${o(r)}:${o(p)}`;
}
function ul(l, s = Date.now()) {
  if (!l) return "";
  const n = s - l;
  if (n < 6e4) return t.t("刚刚");
  if (n < 36e5) return t.t("{n} 分钟前", { n: Math.floor(n / 6e4) });
  const r = new Date(l), p = (d) => String(d).padStart(2, "0"), o = new Date(s), i = new Date(s - 864e5), a = `${p(r.getHours())}:${p(r.getMinutes())}`;
  return r.toDateString() === o.toDateString() ? t.t("今天 {t}", { t: a }) : r.toDateString() === i.toDateString() ? t.t("昨天 {t}", { t: a }) : `${p(r.getMonth() + 1)}-${p(r.getDate())} ${a}`;
}
const Ht = e.ref(!1), Mt = e.ref(""), pl = "totalclaw:meeting-mgmt-operator:v1";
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
  const s = ae("people.list").then((n) => ({ depts: n?.depts ?? [], people: n?.people ?? [] }));
  return xe = { at: Date.now(), data: s }, s.catch(() => {
    xe = null;
  }), s;
}
function ft() {
  xe = null;
}
function vl(l, s = "", n) {
  const r = s.trim().toLowerCase(), p = l.people.filter((d) => !d.left && !0 && (!r || d.name.toLowerCase().includes(r) || (d.title || "").toLowerCase().includes(r))), o = [], i = /* @__PURE__ */ new Set();
  for (const d of l.depts) {
    const c = p.filter((V) => V.deptId === d.id);
    i.add(d.id), c.length && o.push({ id: d.id, name: d.name, people: c });
  }
  const a = p.filter((d) => !i.has(d.deptId));
  return a.length && o.push({ id: "", name: t.t("其他"), people: a }), o;
}
const Le = (l) => String(l).padStart(2, "0");
function Pe(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${s.getFullYear()}-${Le(s.getMonth() + 1)}-${Le(s.getDate())} ${Le(s.getHours())}:${Le(s.getMinutes())}`;
}
function $t(l) {
  if (!l) return "-";
  const s = new Date(l);
  return `${Le(s.getMonth() + 1)}-${Le(s.getDate())}`;
}
function Et(l) {
  const s = new Date(l);
  return `${s.getFullYear()}-${Le(s.getMonth() + 1)}-${Le(s.getDate())}`;
}
function ql(l) {
  const s = new Date(l);
  return `${Et(l)}T${Le(s.getHours())}:${Le(s.getMinutes())}`;
}
function Kl(l) {
  const s = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(l || "");
  return s ? new Date(+s[1], +s[2] - 1, +s[3], +s[4], +s[5]).getTime() : NaN;
}
function Hl(l) {
  const s = Number(l) || 0;
  return s >= 1024 ** 3 ? `${(s / 1024 ** 3).toFixed(2)} GB` : s >= 1024 ** 2 ? `${(s / 1024 ** 2).toFixed(1)} MB` : s >= 1024 ? `${Math.round(s / 1024)} KB` : `${s} B`;
}
function Wl(l) {
  const s = Math.round(Number(l) || 0);
  if (!s) return "";
  const n = Math.max(1, Math.round(s / 60));
  return n < 60 ? t.t("{n} 分钟", { n }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Le(n % 60) });
}
function Gl(l) {
  const s = Math.max(0, Math.floor(l / 1e3));
  if (s < 60) return t.t("{n} 秒", { n: s });
  const n = Math.floor(s / 60);
  return n < 60 ? t.t("{m} 分 {s} 秒", { m: n, s: s % 60 }) : t.t("{h} 小时 {m} 分", { h: Math.floor(n / 60), m: Le(n % 60) });
}
const Yl = () => [t.t("周日"), t.t("周一"), t.t("周二"), t.t("周三"), t.t("周四"), t.t("周五"), t.t("周六")];
function Jl(l, s = Date.now()) {
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(l || "");
  if (!n) return { day: "", md: l || "-" };
  const r = `${n[2]}-${n[3]}`;
  if (l === Et(s)) return { day: t.t("今天"), md: r };
  if (l === Et(s + 864e5)) return { day: t.t("明天"), md: r };
  const p = new Date(+n[1], +n[2] - 1, +n[3]).getDay();
  return { day: Yl()[p], md: r };
}
const st = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function Ql(l) {
  const s = l + 1;
  let n = !1;
  try {
    n = String(t.i18n.global.locale.value || "zh-CN") === "zh-CN";
  } catch {
    n = !0;
  }
  if (!n) return String(s);
  const r = st[10];
  return s <= 10 ? st[s] : s < 20 ? r + st[s - 10] : s < 100 ? st[Math.floor(s / 10)] + r + (s % 10 ? st[s % 10] : "") : String(s);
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
function Gt(l, s) {
  const n = Array.isArray(l) ? l : [], r = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map();
  for (const a of n) {
    if (a.projectId) {
      const d = r.get(a.projectId) ?? { id: a.projectId, label: a.projectName || a.projectId, count: 0 };
      d.count += 1, r.set(a.projectId, d);
    }
    if (a.meetingId && (!s || a.projectId === s)) {
      const d = p.get(a.meetingId) ?? { id: a.meetingId, label: "", title: a.meetingTitle || a.meetingId, projectName: a.projectName || "", count: 0 };
      d.count += 1, p.set(a.meetingId, d);
    }
  }
  const o = [...p.values()].map((a) => ({ ...a, label: s || !a.projectName ? a.title : `${a.title} · ${a.projectName}` })), i = /* @__PURE__ */ new Map();
  for (const a of o) {
    const d = (i.get(a.label) ?? 0) + 1;
    i.set(a.label, d), d > 1 && (a.label = `${a.label} (${d})`);
  }
  return {
    projects: [...r.values()],
    meetings: o.map(({ id: a, label: d, count: c }) => ({ id: a, label: d, count: c }))
  };
}
function Yt(l, s) {
  return (Array.isArray(l) ? l : []).filter((r) => (!s.projectId || r.projectId === s.projectId) && (!s.meetingId || r.meetingId === s.meetingId));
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
  const s = Array.isArray(l) ? l : [], n = /* @__PURE__ */ new Map();
  for (const o of s) {
    const i = o.type === "update_progress" && o.urgency === "urgent" ? "overdue_task" : o.type;
    n.has(i) || n.set(i, []), n.get(i).push(o);
  }
  const r = (o) => {
    const i = Jt.indexOf(o);
    return i < 0 ? Jt.length : i;
  }, p = [...n.entries()].map(([o, i]) => ({
    key: o,
    title: o === "overdue_task" ? t.t("任务逾期") : Pl[o] || o,
    urgent: i.some((a) => a.urgency === "urgent"),
    items: [...i].sort((a, d) => ht[a.urgency] - ht[d.urgency] || (a.at || 0) - (d.at || 0))
  }));
  return p.sort((o, i) => Number(i.urgent) - Number(o.urgent) || r(o.key) - r(i.key)), p;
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
  const s = /* @__PURE__ */ new Map();
  for (const r of Array.isArray(l) ? l : [])
    s.has(r.type) || s.set(r.type, []), s.get(r.type).push(r);
  const n = (r) => {
    const p = Qt.indexOf(r);
    return p < 0 ? Qt.length : p;
  };
  return [...s.entries()].map(([r, p]) => ({
    key: r,
    title: Zl[r] || r,
    urgent: p.some((o) => o.urgency === "urgent"),
    items: [...p].sort((o, i) => ht[o.urgency] - ht[i.urgency] || (o.since || 0) - (i.since || 0))
  })).sort((r, p) => Number(p.urgent) - Number(r.urgent) || n(r.key) - n(p.key));
}
function en(l) {
  if (!l) return "";
  const s = l.me?.person?.name;
  if (s && (l.projects || []).some((r) => r.ownerName === s)) return t.t("项目负责人");
  const n = new Set((l.todos || []).map((r) => r.type));
  return n.has("arbitrate") || n.has("review_report") ? t.t("项目负责人") : n.has("review_minutes") || n.has("assign_speaker") || n.has("decide_tasks") || n.has("assign_owner") || n.has("retry_process") || n.has("resolve_dispute") || n.has("proxy_confirm") ? t.t("主持人") : n.has("confirm_plan") || n.has("review_objection") ? t.t("任务负责人") : n.has("accept_task") || n.has("update_progress") || n.has("dept_reply") ? t.t("部门负责人") : n.has("confirm_speech") ? t.t("发言人") : l.me?.isAdmin ? t.t("管理员") : t.t("项目成员");
}
function tn(l, s) {
  if (!l) return "";
  const n = l.meeting.status;
  return l.my.isPlanOwner && (n === "plan_confirm" || n === "dispatched") ? t.t("任务负责人") : l.my.isHost ? t.t("主持人") : l.my.isPlanOwner ? t.t("任务负责人") : l.my.isSpeaker ? t.t("发言人") : s && l.meeting.attendeeIds.includes(s) ? t.t("参会人") : t.t("项目成员");
}
function nt(l, s) {
  return l.speakers.find((n) => n.label === s)?.personId;
}
function Tt(l, s) {
  return l.speakers.find((n) => n.label === s);
}
function ln(l, s) {
  return Tt(l, s)?.kind === "ignored";
}
function dt(l, s) {
  const n = Tt(l.meeting, s);
  if (n?.kind === "external") return n.externalName || s;
  if (n?.kind === "ignored") return t.t("无效 / 杂音");
  const r = n?.personId;
  return r && l.names[r] ? l.names[r].name : t.t("未识别 {label}", { label: s });
}
function nn(l, s) {
  const n = Tt(l.meeting, s);
  return n?.kind === "external" ? t.t("外部") : n?.personId && l.names[n.personId]?.left ? t.t("已离职") : "";
}
function mt(l, s, n) {
  if (Tt(l.meeting, s)?.kind) return !1;
  if (l.my.myLabels.includes(s)) return !0;
  const r = nt(l.meeting, s);
  return !!n && r === n;
}
function an(l, s) {
  const n = l.meeting;
  return n.status !== "pending_confirm" || !n.segments.some((p) => mt(l, p.speakerLabel, s)) ? !1 : l.my.isHost ? (s ? n.confirmations.find((p) => p.personId === s) : void 0)?.status === "pending" : !0;
}
function on(l, s, n = 2) {
  const r = l.meeting.segments.map((o, i) => ({ s: o, idx: i })).sort((o, i) => o.s.start - i.s.start || o.idx - i.idx).map((o) => o.s), p = /* @__PURE__ */ new Map();
  for (let o = 0; o < r.length; o++) {
    const i = r[o];
    if (!mt(l, i.speakerLabel, s)) continue;
    const a = [];
    for (let d = o - 1; d >= 0 && a.length < n; d--) {
      const c = r[d];
      if (mt(l, c.speakerLabel, s)) break;
      a.unshift(c);
    }
    a.length && p.set(i.id, a);
  }
  return p;
}
function sn(l) {
  const s = l.meeting, n = new Map(s.segments.map((a) => [a.id, a])), r = /* @__PURE__ */ new Set(), p = [], o = (a) => {
    const d = [];
    for (const c of a) {
      const V = n.get(c);
      if (!V) continue;
      const g = dt(l, V.speakerLabel);
      d.includes(g) || d.push(g);
    }
    return d;
  };
  for (const a of s.topics || []) {
    const d = (a.segmentIds || []).filter((c) => n.has(c) && !r.has(c));
    d.forEach((c) => r.add(c)), p.push({ id: a.id, title: a.title, segmentIds: d, speakers: o(d) });
  }
  const i = s.segments.filter((a) => !r.has(a.id)).sort((a, d) => a.start - d.start).map((a) => a.id);
  return i.length && p.push({ id: "__rest", title: p.length ? t.t("其他发言") : t.t("全部发言"), segmentIds: i, speakers: o(i) }), p;
}
function rn(l, s) {
  const n = l?.log?.length ? l.log[l.log.length - 1].at : void 0;
  return Math.max(s || 0, n || 0, l?.startedAt || 0) || void 0;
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
}, Cn = ["aria-selected", "tabindex", "data-key", "data-test", "title", "onClick", "onDblclick"], Tn = { class: "mm-item__main" }, In = ["title"], Mn = ["title"], An = { class: "mm-item__foot" }, jn = ["title"], zn = { class: "mm-bar" }, Ln = {
  class: "mm-pcol prog",
  "data-test": "mm-pcol-progress"
}, Fn = { class: "mm-pcol__head" }, Pn = ["title"], Un = { class: "mm-prog__head" }, On = ["aria-label"], Rn = ["aria-current"], qn = { class: "mm-steps__dot" }, Kn = {
  key: 0,
  class: "ri-check-line",
  "aria-hidden": "true"
}, Hn = { class: "mm-steps__label" }, Wn = { class: "mm-facts" }, Gn = {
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
    const s = l, n = { bad: "ri-error-warning-line", warn: "ri-time-line", ok: "ri-checkbox-circle-line" }, r = (f) => f.replace(/["\\]/g, "\\$&"), p = (f, ee) => ee ? Math.max(0, Math.min(100, Math.round(f / ee * 100))) : 0, o = (f) => Math.max(0, Math.min(100, Math.round(Number(f) || 0))), i = (f, ee, H) => ee ? { pct: p(f, ee), text: `${f}/${ee}`, title: t.t("任务完成 {a}/{b}", { a: f, b: ee }), bad: H > 0 } : void 0, a = e.computed(() => s.tree.map((f) => ({
      key: `p:${f.id}`,
      id: f.id,
      kind: "project",
      title: f.name,
      note: f.note,
      icon: "ri-folder-3-line",
      tone: f.overdue ? "bad" : f.status === "closing" ? "warn" : "brand",
      tags: [
        { text: ct[f.status] || f.status, tone: f.status === "active" ? "brand" : "warn" },
        ...f.isOwner ? [{ text: t.t("我负责"), tone: "" }] : []
      ],
      progress: i(f.done, f.total, f.overdue),
      late: f.overdue > 0
    })));
    function d(f) {
      return f.overdue ? "bad" : bt[f.status] || "";
    }
    function c(f) {
      return [
        { text: Ct[f.status] || f.status, tone: bt[f.status] || "" },
        ...f.isHost ? [{ text: t.t("我主持"), tone: "" }] : []
      ];
    }
    const V = e.ref(""), g = e.ref(""), u = /* @__PURE__ */ new Map(), E = e.computed(() => s.tree.find((f) => f.id === V.value)), b = e.computed(() => {
      const f = E.value;
      if (!f) return [];
      const ee = f.meetings.map((H) => ({
        key: `m:${H.id}`,
        id: H.id,
        kind: "meeting",
        title: H.title,
        note: `${$t(H.time)} · ${H.note}`,
        icon: "ri-vidicon-line",
        tone: d(H),
        tags: c(H),
        progress: i(H.done, H.total, H.overdue),
        late: H.overdue > 0
      }));
      if (f.otherTasks.length) {
        const H = f.otherTasks.filter((ce) => ce.overdue).length;
        ee.push({
          key: `o:${f.id}`,
          id: f.id,
          kind: "other",
          title: t.t("其他任务"),
          note: t.t("{n} 项任务和你有关，但所属会议你没参加", { n: f.otherTasks.length }),
          icon: "ri-stack-line",
          tone: H ? "bad" : "muted",
          tags: [],
          progress: i(f.otherTasks.filter((ce) => ce.status === "done").length, f.otherTasks.length, H),
          late: H > 0
        });
      }
      return ee;
    }), v = e.computed(() => g.value.startsWith("m:") ? E.value?.meetings.find((f) => `m:${f.id}` === g.value) : void 0), k = e.computed(() => !!E.value && g.value === `o:${E.value.id}`), h = e.computed(() => v.value?.tasks ?? (k.value ? E.value.otherTasks : [])), R = e.computed(() => {
      const f = v.value;
      return f ? f.status === "dispatched" ? t.t("这场会派发的任务你都看不到") : f.status === "ended" ? t.t("这场会不需要生成任务") : t.t("方案确认后才会派发任务") : "";
    }), L = e.computed(() => v.value?.title ?? (k.value ? t.t("其他任务") : E.value?.name ?? ""));
    function w() {
      const f = b.value.map((H) => H.key);
      if (f.includes(g.value)) return;
      const ee = u.get(V.value);
      g.value = ee && f.includes(ee) ? ee : f[0] ?? "";
    }
    e.watch(() => s.tree, (f) => {
      f.some((ee) => ee.id === V.value) || (V.value = f[0]?.id ?? ""), w();
    }, { immediate: !0 });
    const C = e.ref(null), M = e.ref(null), O = e.ref(null);
    function B(f) {
      f !== V.value && (V.value = f, g.value = "", w(), e.nextTick(() => {
        M.value?.scrollTo?.({ top: 0 }), O.value?.scrollTo?.({ top: 0 });
      }));
    }
    function y(f) {
      f !== g.value && (g.value = f, u.set(V.value, f), e.nextTick(() => O.value?.scrollTo?.({ top: 0 })));
    }
    const N = e.ref(/* @__PURE__ */ new Set());
    function $(f) {
      const ee = new Set(N.value);
      ee.has(f) ? ee.delete(f) : ee.add(f), N.value = ee;
    }
    function A(f) {
      return f.status === "done" ? "ok" : f.overdue ? "bad" : f.objectionStage || f.status === "to_accept" ? "warn" : f.status === "in_progress" ? "brand" : "muted";
    }
    function K(f) {
      return f.status === "done" ? "ri-checkbox-circle-fill" : f.overdue ? "ri-error-warning-fill" : f.objectionStage ? "ri-question-answer-line" : "ri-checkbox-blank-circle-line";
    }
    function Y(f) {
      const ee = [];
      return f.objectionStage ? ee.push({ text: t.t("异议中"), tone: "warn" }) : ee.push({ text: at[f.status] || f.status, tone: f.status === "done" ? "ok" : f.status === "to_accept" ? "warn" : f.status === "in_progress" ? "brand" : "" }), f.overdue && ee.push({ text: t.t("逾期 {n} 天", { n: Math.max(1, f.overdueDays) }), tone: "bad" }), f.mine ? ee.push({ text: t.t("我的"), tone: "brand" }) : f.byMe && ee.push({ text: t.t("我派发"), tone: "" }), ee;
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
    function _(f) {
      const ee = f.status, H = G.findIndex((ce) => ce.statuses.includes(ee));
      return G.map((ce, X) => ({
        label: ce.label,
        state: ee === "dispatched" ? "done" : ee === "ended" ? X <= H ? "done" : "skip" : X < H ? "done" : X === H ? ee === "failed" ? "bad" : "cur" : "todo"
      }));
    }
    function Q(f) {
      const ee = I.findIndex((H) => H.status === f.status);
      return I.map((H, ce) => ({
        label: H.label,
        state: f.status === "done" || ce < ee ? "done" : ce === ee ? f.overdue || f.objectionStage ? "bad" : "cur" : "todo"
      }));
    }
    function oe(f) {
      return [
        { label: t.t("时间"), value: $t(f.time) },
        { label: t.t("主持人"), value: f.isHost ? t.t("{p0}（我）", { p0: f.hostName }) : f.hostName },
        ...f.total ? [
          { label: t.t("任务完成"), value: `${f.done}/${f.total}`, pct: p(f.done, f.total), tone: f.overdue ? "bad" : void 0 },
          { label: t.t("逾期任务"), value: f.overdue ? t.t("{n} 项", { n: f.overdue }) : t.t("没有"), tone: f.overdue ? "bad" : "ok" }
        ] : []
      ];
    }
    function U(f) {
      return [
        { label: t.t("项目负责人"), value: f.isOwner ? t.t("{p0}（我）", { p0: f.ownerName }) : f.ownerName },
        { label: t.t("状态"), value: ct[f.status] || f.status },
        { label: t.t("任务完成"), value: f.total ? `${f.done}/${f.total}` : t.t("还没有派发任务"), pct: f.total ? p(f.done, f.total) : void 0, tone: f.overdue ? "bad" : void 0 },
        { label: t.t("逾期任务"), value: f.overdue ? t.t("{n} 项", { n: f.overdue }) : t.t("没有"), tone: f.overdue ? "bad" : "ok" }
      ];
    }
    function q(f) {
      const ee = f.due ? Jl(f.due).md : "—";
      return [
        { label: t.t("接收人"), value: f.mine ? t.t("{p0}（我）", { p0: f.assigneeName }) : f.assigneeName },
        ...f.deptName ? [{ label: t.t("部门"), value: f.deptName }] : [],
        { label: t.t("任务负责人"), value: f.byMe ? t.t("{p0}（我）", { p0: f.ownerNames }) : f.ownerNames },
        { label: t.t("截止"), value: f.overdue ? t.t("{p0} · 逾期 {n} 天", { p0: ee, n: Math.max(1, f.overdueDays) }) : ee, tone: f.overdue ? "bad" : void 0 },
        f.status === "done" ? { label: t.t("完成时间"), value: f.doneAt ? $t(f.doneAt) : "—", tone: "ok" } : { label: t.t("进度"), value: `${o(f.percent)}%`, pct: o(f.percent), tone: f.overdue ? "bad" : void 0 },
        ...f.status !== "done" && f.status !== "to_accept" ? [{ label: t.t("最近更新"), value: ul(f.lastProgressAt) }] : []
      ];
    }
    function W(f, ee) {
      e.nextTick(() => {
        const H = f?.querySelector(`[data-key="${r(ee)}"]`);
        H?.focus(), H?.scrollIntoView?.({ block: "nearest" });
      });
    }
    function j(f, ee) {
      const H = ee === 0 ? a.value : b.value, ce = ee === 0 ? `p:${V.value}` : g.value, X = H.findIndex((J) => J.key === ce), z = (J) => {
        J && (ee === 0 ? B(J.id) : y(J.key), W(ee === 0 ? C.value : M.value, J.key));
      };
      let T = !0;
      if (f.key === "ArrowDown") z(H[Math.min(H.length - 1, X + 1)]);
      else if (f.key === "ArrowUp") z(H[Math.max(0, X - 1)]);
      else if (f.key === "Home") z(H[0]);
      else if (f.key === "End") z(H[H.length - 1]);
      else if (f.key === "ArrowRight")
        ee === 0 && g.value ? W(M.value, g.value) : ee === 1 && e.nextTick(() => O.value?.querySelector("button")?.focus());
      else if (f.key === "ArrowLeft")
        ee === 1 && W(C.value, `p:${V.value}`);
      else if (f.key === "Enter") {
        const J = H[X];
        J?.kind === "project" ? Be({ kind: "project", id: J.id }) : J?.kind === "meeting" && Be({ kind: "meeting", id: J.id });
      } else T = !1;
      T && f.preventDefault();
    }
    function ne(f) {
      f.key !== "ArrowLeft" || !g.value || (f.preventDefault(), W(M.value, g.value));
    }
    return (f, ee) => (e.openBlock(), e.createElementBlock("div", dn, [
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
                e.toDisplayString(f.$t("项目")),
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
              "aria-label": f.$t("项目"),
              onKeydown: ee[0] || (ee[0] = (H) => j(H, 0))
            }, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(a.value, (H) => (e.openBlock(), e.createElementBlock("div", {
                  key: H.key,
                  class: e.normalizeClass(["mm-item", { on: H.id === V.value, late: H.late }]),
                  role: "option",
                  "aria-selected": H.id === V.value,
                  tabindex: H.id === V.value ? 0 : -1,
                  "data-key": H.key,
                  "data-test": `mm-pcol-p-${H.id}`,
                  title: f.$t("双击打开项目"),
                  onClick: (ce) => B(H.id),
                  onDblclick: (ce) => e.unref(Be)({ kind: "project", id: H.id })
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
                  e.createElementVNode("span", yn, [
                    e.createElementVNode("strong", {
                      title: H.title
                    }, e.toDisplayString(H.title), 9, fn),
                    e.createElementVNode("small", {
                      title: H.note
                    }, e.toDisplayString(H.note), 9, $n),
                    e.createElementVNode("span", Nn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(H.tags, (ce) => (e.openBlock(), e.createElementBlock(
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
                      H.progress ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "mm-item__prog",
                        title: H.progress.title
                      }, [
                        e.createElementVNode("span", En, [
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
                e.toDisplayString(f.$t("会议")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                _n,
                e.toDisplayString(E.value?.meetings.length ?? 0),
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
              E.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-link mm-pcol__link",
                "data-test": "mm-pcol-open-project",
                onClick: ee[1] || (ee[1] = (H) => e.unref(Be)({ kind: "project", id: E.value.id }))
              }, [
                e.createTextVNode(
                  e.toDisplayString(f.$t("打开项目")),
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
            E.value ? (e.openBlock(), e.createElementBlock("p", Bn, [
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
                title: E.value.name
              }, e.toDisplayString(E.value.name), 9, Sn),
              e.createElementVNode(
                "em",
                null,
                e.toDisplayString(f.$t("负责人 {p0}", { p0: E.value.isOwner ? f.$t("{p0}（我）", { p0: E.value.ownerName }) : E.value.ownerName })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("div", {
              ref_key: "col2",
              ref: M,
              class: "mm-pcol__body",
              role: "listbox",
              "aria-label": f.$t("会议"),
              onKeydown: ee[2] || (ee[2] = (H) => j(H, 1))
            }, [
              b.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "p",
                Dn,
                e.toDisplayString(f.$t("这个项目还没有和你有关的会议")),
                1
                /* TEXT */
              )),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(b.value, (H) => (e.openBlock(), e.createElementBlock("div", {
                  key: H.key,
                  class: e.normalizeClass(["mm-item", [H.kind, { on: H.key === g.value, late: H.late }]]),
                  role: "option",
                  "aria-selected": H.key === g.value,
                  tabindex: H.key === g.value ? 0 : -1,
                  "data-key": H.key,
                  "data-test": H.kind === "other" ? `mm-pcol-o-${V.value}` : `mm-pcol-m-${H.id}`,
                  title: H.kind === "meeting" ? f.$t("双击打开会议") : void 0,
                  onClick: (ce) => y(H.key),
                  onDblclick: (ce) => H.kind === "meeting" && e.unref(Be)({ kind: "meeting", id: H.id })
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
                  e.createElementVNode("span", Tn, [
                    e.createElementVNode("strong", {
                      title: H.title
                    }, e.toDisplayString(H.title), 9, In),
                    e.createElementVNode("small", {
                      title: H.note
                    }, e.toDisplayString(H.note), 9, Mn),
                    e.createElementVNode("span", An, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(H.tags, (ce) => (e.openBlock(), e.createElementBlock(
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
                      H.progress ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "mm-item__prog",
                        title: H.progress.title
                      }, [
                        e.createElementVNode("span", zn, [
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
                      ], 8, jn)) : e.createCommentVNode("v-if", !0)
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
                e.toDisplayString(f.$t("进展")),
                1
                /* TEXT */
              ),
              e.createElementVNode("small", {
                class: "mm-pcol__sub",
                title: L.value
              }, e.toDisplayString(L.value), 9, Pn)
            ]),
            e.createElementVNode(
              "div",
              {
                ref_key: "col3",
                ref: O,
                class: "mm-pcol__body prog",
                onKeydown: ne
              },
              [
                v.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("div", Un, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(c(v.value), (H) => (e.openBlock(), e.createElementBlock(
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
                        onClick: ee[3] || (ee[3] = (H) => e.unref(Be)({ kind: "meeting", id: v.value.id }))
                      }, [
                        e.createTextVNode(
                          e.toDisplayString(f.$t("打开会议")),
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
                      "aria-label": f.$t("进度阶段"),
                      "data-test": "mm-prog-steps"
                    }, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(_(v.value), (H, ce) => (e.openBlock(), e.createElementBlock("li", {
                          key: H.label,
                          class: e.normalizeClass(H.state),
                          "aria-current": H.state === "cur" ? "step" : void 0
                        }, [
                          e.createElementVNode("span", qn, [
                            H.state === "done" ? (e.openBlock(), e.createElementBlock("i", Kn)) : (e.openBlock(), e.createElementBlock(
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
                            e.toDisplayString(H.label),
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
                        class: e.normalizeClass(["mm-prog__note", d(v.value)]),
                        "data-test": "mm-prog-note"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(n[d(v.value)] || "ri-information-line"),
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
                    e.createElementVNode("dl", Wn, [
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(oe(v.value), (H) => (e.openBlock(), e.createElementBlock(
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
                                H.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Gn, [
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
                )) : k.value && E.value ? (e.openBlock(), e.createElementBlock("p", Yn, [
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
                    e.toDisplayString(f.$t("这些任务由你接收或由你派发，但所属会议你不在参会人里，所以只列任务本身")),
                    1
                    /* TEXT */
                  )
                ])) : E.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 2 },
                  [
                    e.createElementVNode(
                      "p",
                      {
                        class: e.normalizeClass(["mm-prog__note", E.value.overdue ? "bad" : ""]),
                        "data-test": "mm-prog-note"
                      },
                      [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(E.value.overdue ? n.bad : "ri-information-line"),
                            "aria-hidden": "true"
                          },
                          null,
                          2
                          /* CLASS */
                        ),
                        e.createElementVNode(
                          "span",
                          null,
                          e.toDisplayString(E.value.note),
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
                        e.renderList(U(E.value), (H) => (e.openBlock(), e.createElementBlock(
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
                                H.pct !== void 0 ? (e.openBlock(), e.createElementBlock("span", Qn, [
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
                v.value || k.value ? (e.openBlock(), e.createElementBlock("section", Xn, [
                  e.createElementVNode("h5", null, [
                    e.createTextVNode(
                      e.toDisplayString(v.value ? f.$t("派发的任务") : f.$t("任务")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(h.value.length),
                      1
                      /* TEXT */
                    )
                  ]),
                  h.value.length ? (e.openBlock(), e.createElementBlock("ul", xn, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(h.value, (H) => (e.openBlock(), e.createElementBlock("li", {
                        key: H.id,
                        class: e.normalizeClass(["mm-ptask", [A(H), { open: N.value.has(H.id) }]]),
                        "data-test": `mm-prog-t-${H.id}`
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "mm-ptask__row",
                          "aria-expanded": N.value.has(H.id),
                          "data-test": `mm-prog-ttoggle-${H.id}`,
                          onClick: (ce) => $(H.id)
                        }, [
                          e.createElementVNode("span", la, [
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
                          e.createElementVNode("span", na, [
                            e.createElementVNode("strong", {
                              title: H.title
                            }, e.toDisplayString(H.title), 9, aa),
                            e.createElementVNode("small", {
                              title: H.note
                            }, e.toDisplayString(H.note), 9, oa),
                            e.createElementVNode("span", sa, [
                              (e.openBlock(!0), e.createElementBlock(
                                e.Fragment,
                                null,
                                e.renderList(Y(H), (ce) => (e.openBlock(), e.createElementBlock(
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
                              H.status !== "done" ? (e.openBlock(), e.createElementBlock("span", {
                                key: 0,
                                class: "mm-item__prog",
                                title: f.$t("进度 {n}%", { n: o(H.percent) })
                              }, [
                                e.createElementVNode("span", ia, [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass({ bad: H.overdue }),
                                      style: e.normalizeStyle({ width: `${o(H.percent)}%` })
                                    },
                                    null,
                                    6
                                    /* CLASS, STYLE */
                                  )
                                ]),
                                e.createElementVNode(
                                  "small",
                                  null,
                                  e.toDisplayString(o(H.percent)) + "%",
                                  1
                                  /* TEXT */
                                )
                              ], 8, ra)) : e.createCommentVNode("v-if", !0)
                            ])
                          ]),
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(["mm-ptask__caret", N.value.has(H.id) ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"]),
                              "aria-hidden": "true"
                            },
                            null,
                            2
                            /* CLASS */
                          )
                        ], 8, ta),
                        N.value.has(H.id) ? (e.openBlock(), e.createElementBlock("div", {
                          key: 0,
                          class: "mm-ptask__det",
                          "data-test": `mm-prog-tdet-${H.id}`
                        }, [
                          e.createElementVNode("ol", {
                            class: "mm-steps sm",
                            "aria-label": f.$t("进度阶段"),
                            "data-test": `mm-prog-tsteps-${H.id}`
                          }, [
                            (e.openBlock(!0), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(Q(H), (ce, X) => (e.openBlock(), e.createElementBlock("li", {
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
                              e.renderList(q(H), (ce) => (e.openBlock(), e.createElementBlock(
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
                              "data-test": `mm-prog-topen-${H.id}`,
                              onClick: (ce) => e.unref(Be)({ kind: "task", id: H.id })
                            }, [
                              e.createTextVNode(
                                e.toDisplayString(f.$t("打开任务")),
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
          e.toDisplayString(f.$t("还没有参与的项目")),
          1
          /* TEXT */
        )
      ]))
    ]));
  }
}), ue = (l, s) => {
  const n = l.__vccOpts || l;
  for (const [r, p] of s)
    n[r] = p;
  return n;
}, Na = /* @__PURE__ */ ue($a, [["__scopeId", "data-v-7aa68608"]]), Va = ["data-test"], Ea = { class: "mm-select" }, ba = ["value", "data-test"], ha = { value: "" }, _a = ["value"], Ba = { class: "mm-select" }, Sa = ["value", "disabled", "data-test"], wa = { value: "" }, Da = ["value"], Ca = ["data-test"], Ta = /* @__PURE__ */ e.defineComponent({
  __name: "ScopeSelect",
  props: {
    items: {},
    modelValue: {},
    testId: {}
  },
  emits: ["update:modelValue"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.computed(() => Gt(n.items, n.modelValue.projectId));
    function o(a) {
      const d = !!n.modelValue.meetingId && Gt(n.items, a).meetings.some((c) => c.id === n.modelValue.meetingId);
      r("update:modelValue", { projectId: a, meetingId: d ? n.modelValue.meetingId : "" });
    }
    function i(a) {
      r("update:modelValue", { ...n.modelValue, meetingId: a });
    }
    return e.watch(p, (a) => {
      const { projectId: d, meetingId: c } = n.modelValue, V = !!d && !a.projects.some((u) => u.id === d), g = !!c && !a.meetings.some((u) => u.id === c);
      (V || g) && r("update:modelValue", { projectId: V ? "" : d, meetingId: V || g ? "" : c });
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
          onChange: d[0] || (d[0] = (c) => o(c.target.value))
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
            e.renderList(p.value.projects, (c) => (e.openBlock(), e.createElementBlock("option", {
              key: c.id,
              value: c.id
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: c.label, p1: c.count })), 9, _a))),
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
          disabled: !p.value.meetings.length,
          "data-test": `${l.testId}-meeting`,
          onChange: d[1] || (d[1] = (c) => i(c.target.value))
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
            e.renderList(p.value.meetings, (c) => (e.openBlock(), e.createElementBlock("option", {
              key: c.id,
              value: c.id
            }, e.toDisplayString(a.$t("{p0}（{p1}）", { p0: c.label, p1: c.count })), 9, Da))),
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
        onClick: d[2] || (d[2] = (c) => r("update:modelValue", { projectId: "", meetingId: "" }))
      }, e.toDisplayString(a.$t("清除")), 9, Ca)) : e.createCommentVNode("v-if", !0)
    ], 8, Va));
  }
}), Xt = /* @__PURE__ */ ue(Ta, [["__scopeId", "data-v-0ef27d05"]]), Ia = {
  class: "mm-home",
  "data-test": "mm-home"
}, Ma = {
  key: 0,
  class: "ss-note danger"
}, Aa = {
  key: 1,
  class: "ss-note"
}, ja = {
  class: "mm-card",
  "data-test": "mm-home-todos"
}, za = { class: "mm-card__head" }, La = {
  class: "mm-card__n",
  "data-test": "mm-todo-count"
}, Fa = { class: "mm-card__sub" }, Pa = {
  key: 0,
  class: "mm-empty",
  "data-test": "mm-todo-empty"
}, Ua = {
  key: 1,
  class: "mm-cats"
}, Oa = ["data-test"], Ra = { class: "mm-cat__head" }, qa = { class: "mm-cat__n" }, Ka = ["data-test", "onClick"], Ha = { class: "mm-todo__main" }, Wa = ["title"], Ga = ["title"], Ya = { class: "mm-todo__side" }, Ja = ["onClick"], Qa = ["data-test", "onClick"], Xa = {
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
  setup(l, { expose: s, emit: n }) {
    const r = n, p = e.ref(null), o = e.ref(""), i = e.reactive({}), a = e.ref({ projectId: "", meetingId: "" }), d = e.ref({ projectId: "", meetingId: "" }), c = e.computed(() => p.value?.todos ?? []), V = e.computed(() => p.value?.followups ?? []), g = e.computed(() => p.value?.projectTree ?? []), u = e.computed(() => Yt(c.value, a.value)), E = e.computed(() => Yt(V.value, d.value)), b = e.computed(() => Xl(u.value)), v = e.computed(() => xl(E.value));
    function k(K, Y) {
      return i[K] ? Y : Y.slice(0, rt);
    }
    function h(K) {
      i[K] = !i[K];
    }
    async function R() {
      try {
        p.value = await ae("home.get"), o.value = "";
      } catch (K) {
        o.value = re.errorMessage(K);
      }
    }
    const L = e.ref(Date.now());
    let w = null;
    const C = e.reactive({}), M = e.ref(""), O = e.ref("");
    let B = null;
    const y = (K) => K.targets.map((Y) => Y.name).join(t.t("、"));
    function N(K) {
      return !!K.nextNudgeAt && K.nextNudgeAt > L.value;
    }
    function $(K) {
      return N(K) ? t.t("刚催过，{n} 分钟后可以再催", { n: Math.max(1, Math.ceil((K.nextNudgeAt - L.value) / 6e4)) }) : t.t("给 {p0} 发一条催办（系统内通知；接了企微也推卡片）", { p0: y(K) });
    }
    async function A(K) {
      if (!(N(K) || C[K.id])) {
        C[K.id] = !0, M.value = "";
        try {
          await ae("followup.nudge", { id: K.id }), O.value = t.t("已催办 {p0}：{p1}", { p0: y(K), p1: K.title }), B && clearTimeout(B), B = setTimeout(() => {
            O.value = "";
          }, 5e3), L.value = Date.now(), await R();
        } catch (Y) {
          O.value = "", M.value = re.errorMessage(Y);
        } finally {
          C[K.id] = !1;
        }
      }
    }
    return e.watch(() => en(p.value), (K) => {
      K && r("role", K);
    }, { immediate: !0 }), e.onMounted(() => {
      R(), w = setInterval(() => {
        L.value = Date.now();
      }, 3e4);
    }), e.onBeforeUnmount(() => {
      w && clearInterval(w), B && clearTimeout(B);
    }), s({ refresh: R }), (K, Y) => (e.openBlock(), e.createElementBlock("div", Ia, [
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
            onClick: R
          },
          e.toDisplayString(K.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.createCommentVNode("v-if", !0),
      !p.value && !o.value ? (e.openBlock(), e.createElementBlock("p", Aa, [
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
      p.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 1. 待处理：轮到我做的事，按类型拆开；可按具体项目 / 会议筛选 "),
          e.createElementVNode("section", ja, [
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
                e.toDisplayString(K.$t("待处理")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                La,
                e.toDisplayString(u.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                Fa,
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
              e.createVNode(Xt, {
                modelValue: a.value,
                "onUpdate:modelValue": Y[0] || (Y[0] = (G) => a.value = G),
                items: c.value,
                "test-id": "mm-todo-scope"
              }, null, 8, ["modelValue", "items"])
            ]),
            b.value.length ? (e.openBlock(), e.createElementBlock("div", Ua, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(b.value, (G) => (e.openBlock(), e.createElementBlock("section", {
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
                    e.renderList(k(`t:${G.key}`, G.items), (I) => (e.openBlock(), e.createElementBlock("article", {
                      key: I.id,
                      class: e.normalizeClass(["mm-todo", { urgent: I.urgency === "urgent" }]),
                      "data-test": `mm-todo-${I.id}`,
                      onClick: (_) => e.unref(Be)(I.link)
                    }, [
                      e.createElementVNode("div", Ha, [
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
                          onClick: e.withModifiers((_) => e.unref(Be)(I.link), ["stop"])
                        }, e.toDisplayString(e.unref(Ul)[I.type]), 11, Ja)
                      ])
                    ], 10, Ka))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  G.items.length > rt ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-link mm-cat__more",
                    "data-test": `mm-todo-cat-more-${G.key}`,
                    onClick: (I) => h(`t:${G.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(i[`t:${G.key}`] ? K.$t("收起") : K.$t("展开其余 {n} 项", { n: G.items.length - rt })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(i[`t:${G.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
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
                e.toDisplayString(c.value.length ? K.$t("这个项目 / 会议下没有待处理的事") : K.$t("暂无待办")),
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
                e.toDisplayString(K.$t("待跟进")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                xa,
                e.toDisplayString(E.value.length),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                eo,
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
            ])) : O.value ? (e.openBlock(), e.createElementBlock("p", lo, [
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
                e.toDisplayString(O.value),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            v.value.length ? (e.openBlock(), e.createElementBlock("div", ao, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(v.value, (G) => (e.openBlock(), e.createElementBlock("section", {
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
                    e.renderList(k(`f:${G.key}`, G.items), (I) => (e.openBlock(), e.createElementBlock("article", {
                      key: I.id,
                      class: e.normalizeClass(["mm-todo", { urgent: I.urgency === "urgent" }]),
                      "data-test": `mm-follow-${I.id}`,
                      onClick: (_) => e.unref(Be)(I.link)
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
                            e.toDisplayString(K.$t("已催办 {n} 次 · 最近 {p0}（{p1}）", { n: I.nudge.count, p0: e.unref(ul)(I.nudge.at), p1: I.nudge.byName })),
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
                          class: e.normalizeClass(["mm-btn sm", N(I) ? "" : I.urgency === "urgent" ? "primary" : "soft"]),
                          disabled: N(I) || !!C[I.id],
                          title: $(I),
                          "data-test": `mm-follow-nudge-${I.id}`,
                          onClick: e.withModifiers((_) => A(I), ["stop"])
                        }, e.toDisplayString(N(I) ? K.$t("已催办") : K.$t("催办")), 11, ko)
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
                    onClick: (I) => h(`f:${G.key}`)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(i[`f:${G.key}`] ? K.$t("收起") : K.$t("展开其余 {n} 项", { n: G.items.length - rt })),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(i[`f:${G.key}`] ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line")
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
                e.toDisplayString(V.value.length ? K.$t("这个项目 / 会议下没有要跟进的事") : K.$t("没有要跟进的事：你派发出去的都已处理，或还不到该催的时候")),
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
                e.toDisplayString(K.$t("我的项目")),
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
              ], 8, Vo),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                onClick: Y[2] || (Y[2] = (G) => e.unref(it)("projects"))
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
  for (let s = l.parentElement; s; s = s.parentElement) {
    const n = getComputedStyle(s).overflowY;
    if (n === "auto" || n === "scroll") return s;
  }
  return null;
}
function kl(l, s = {}) {
  const n = s.minHeight ?? 480, r = s.bottomGap ?? 20, p = e.ref(0), o = e.ref(0);
  function i() {
    const V = l.value;
    if (!V) return;
    const g = Zt(V), u = V.getBoundingClientRect(), E = g ? u.top - g.getBoundingClientRect().top + g.scrollTop : u.top + window.scrollY, b = g ? g.clientHeight : window.innerHeight, v = g && parseFloat(getComputedStyle(g).paddingBottom) || 0, k = window.devicePixelRatio || 1, h = u.top * k, R = (Math.ceil(h - 1e-3) - h) / k;
    o.value = R > 0.01 ? Math.round(R * 1e3) / 1e3 : 0, p.value = Math.max(n, Math.floor(b - E - o.value - v - r));
  }
  let a = null;
  function d() {
    a?.disconnect(), a = null;
    const V = l.value;
    if (!V || (i(), typeof ResizeObserver > "u")) return;
    const g = Zt(V);
    a = new ResizeObserver(() => i()), g && a.observe(g), V.parentElement && a.observe(V.parentElement);
  }
  e.onMounted(() => {
    d(), window.addEventListener("resize", i);
  }), e.watch(l, () => {
    e.nextTick(d);
  }), e.onBeforeUnmount(() => {
    a?.disconnect(), a = null, window.removeEventListener("resize", i);
  });
  const c = e.computed(() => p.value ? { "--mm-pane-h": `${p.value}px`, paddingTop: o.value ? `${o.value}px` : void 0 } : void 0);
  return { paneH: p, paneNudge: o, paneStyle: c, fit: i };
}
const Ae = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/composables/useDialog.ts"];
if (!Ae) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/composables/useDialog.ts");
Ae.default;
function Oe(l, s = {}) {
  return Ae.useDialog().confirm({
    message: l,
    ...s.title ? { title: s.title } : {},
    ...s.okText ? { confirmLabel: s.okText } : {},
    ...s.cancelText ? { cancelLabel: s.cancelText } : {},
    ...s.danger ? { danger: !0 } : {}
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
}, To = { class: "mm-up__line" }, Io = ["disabled"], Mo = { class: "ss-muted" }, Ao = {
  key: 1,
  class: "mm-up__proc"
}, jo = { class: "mm-up__stages" }, zo = { class: "mm-up__bar" }, Lo = { class: "mm-up__line" }, Fo = {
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
}, Ko = { key: 0 }, Ho = { key: 1 }, Wo = { class: "ss-actions" }, Go = ["disabled"], Yo = ["disabled"], Jo = {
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = $e.useNotificationStore(), o = e.ref(!1), i = e.ref(""), a = e.computed(() => n.detail.meeting), d = e.computed(() => n.detail.names[a.value.hostId]?.name || ""), c = e.computed(() => {
      const M = a.value.process;
      return n.live ? { stage: n.live.stage, progress: n.live.progress, text: n.live.text } : { stage: M?.stage || "extract", progress: M?.progress || 0, text: M?.log?.length ? M.log[M.log.length - 1].text : "" };
    }), V = e.computed(() => Math.max(0, Math.min(100, Math.round(c.value.progress || 0)))), g = e.computed(() => {
      const M = a.value.files || [];
      if (M.length && M.every((B) => B.kind === "transcript")) return ["parse", "organize"];
      const O = M.some((B) => B.kind === "video") ? ["extract", "transcribe", "diarize", "organize"] : ["transcribe", "diarize", "organize"];
      return O.includes(c.value.stage) ? O : ["extract", "transcribe", "diarize", "parse", "organize"];
    }), u = e.computed(() => Math.max(0, g.value.indexOf(c.value.stage))), E = e.computed(() => a.value.process?.startedAt || 0), b = e.computed(() => Math.max(rn(a.value.process, n.live?.at) || 0, n.waitFrom || 0)), v = e.computed(() => !!b.value && n.now - b.value > cn), k = e.computed(() => Math.floor((n.now - b.value) / 6e4)), h = e.computed(() => !!a.value.process?.queued), R = e.computed(() => !!n.detail.my.isHost && !!n.detail.can?.cancel);
    async function L() {
      if (!o.value && await Oe(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。"))) {
        o.value = !0, i.value = "";
        try {
          await ae("meeting.process.cancel", { id: a.value.id }), p.success(t.t("已取消处理")), r("changed");
        } catch (M) {
          i.value = re.errorMessage(M);
        } finally {
          o.value = !1;
        }
      }
    }
    async function w() {
      if (!o.value) {
        o.value = !0, i.value = "";
        try {
          await ae("meeting.pickFiles", { id: a.value.id }) && p.success(t.t("文件已上传，开始处理")), r("changed");
        } catch (M) {
          i.value = re.errorMessage(M);
        } finally {
          o.value = !1;
        }
      }
    }
    async function C() {
      if (!o.value) {
        o.value = !0, i.value = "";
        try {
          await ae("meeting.retry", { id: a.value.id }), r("changed");
        } catch (M) {
          i.value = re.errorMessage(M);
        } finally {
          o.value = !1;
        }
      }
    }
    return (M, O) => (e.openBlock(), e.createElementBlock("section", ho, [
      e.createCommentVNode(" 待上传 "),
      a.value.status === "pending_upload" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 0 },
        [
          l.detail.my.isHost ? (e.openBlock(), e.createElementBlock("div", _o, [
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
            O[4] || (O[4] = e.createElementVNode(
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
          h.value ? (e.openBlock(), e.createElementBlock("div", Co, [
            e.createElementVNode("p", To, [
              e.createElementVNode("b", null, [
                O[5] || (O[5] = e.createElementVNode(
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
              O[7] || (O[7] = e.createElementVNode(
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
                onClick: L
              }, [
                O[6] || (O[6] = e.createElementVNode(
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
          ])) : (e.openBlock(), e.createElementBlock("div", Ao, [
            e.createElementVNode("ol", jo, [
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(g.value, (B, y) => (e.openBlock(), e.createElementBlock(
                  "li",
                  {
                    key: B,
                    class: e.normalizeClass({ done: y < u.value, cur: y === u.value })
                  },
                  [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(y < u.value ? "ri-checkbox-circle-fill" : y === u.value ? "ri-loader-4-line spin" : "ri-checkbox-blank-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(e.unref(lt)[B]),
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
                e.toDisplayString(e.unref(lt)[c.value.stage]) + " · " + e.toDisplayString(V.value) + "%",
                1
                /* TEXT */
              ),
              c.value.text ? (e.openBlock(), e.createElementBlock(
                "span",
                Fo,
                e.toDisplayString(c.value.text),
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
              E.value ? (e.openBlock(), e.createElementBlock(
                "span",
                Po,
                e.toDisplayString(M.$t("已用时 {t}", { t: e.unref(Gl)(l.now - E.value) })),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0),
              R.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 2,
                type: "button",
                class: "ss-btn sm",
                disabled: o.value,
                "data-test": "mm-process-cancel",
                onClick: L
              }, [
                O[8] || (O[8] = e.createElementVNode(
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
            v.value ? (e.openBlock(), e.createElementBlock("p", Oo, [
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
                e.toDisplayString(M.$t("已经 {m} 分钟没有新进度。长录音转写较慢，可以继续等待；也可以看看处理日志。", { m: k.value })),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: O[0] || (O[0] = (B) => r("wait"))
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
                  onClick: O[1] || (O[1] = (B) => r("log"))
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
            O[11] || (O[11] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            a.value.process?.cancelled ? (e.openBlock(), e.createElementBlock(
              "span",
              Ko,
              e.toDisplayString(M.$t("已取消处理，可以重试或换文件重新上传")),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock(
              "span",
              Ho,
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
              O[12] || (O[12] = e.createElementVNode(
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
              onClick: O[2] || (O[2] = (B) => r("log"))
            }, [
              O[13] || (O[13] = e.createElementVNode(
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
      i.value ? (e.openBlock(), e.createElementBlock("p", Qo, [
        O[14] || (O[14] = e.createElementVNode(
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.ref(null), o = e.ref(null), i = e.ref(null), a = e.ref(!1), d = e.ref(""), c = e.ref(0), V = e.ref(null), g = e.ref(!1), u = e.ref({}), E = `mm-pss-${Math.random().toString(36).slice(2, 9)}`, b = `${E}-list`, v = e.computed(() => n.placeholder || t.t("搜索姓名、拼音或部门")), k = e.computed(() => n.people ?? V.value ?? { depts: [], people: [] }), h = (T) => k.value.depts.find((J) => J.id === T)?.name || "";
    let R = null;
    const L = e.ref(!1);
    function w() {
      R || L.value || Promise.resolve().then(() => gS).then((T) => {
        R = T.pinyin, L.value = !0;
      }).catch(() => {
      });
    }
    const C = /* @__PURE__ */ new Map();
    function M(T) {
      if (L.value, !R || !/[㐀-鿿]/.test(T)) return "";
      const J = C.get(T);
      if (J !== void 0) return J;
      let se = "";
      try {
        const me = R(T, { toneType: "none", type: "array" }).map((ye) => String(ye).toLowerCase());
        se = `${me.join("")} ${me.map((ye) => ye[0] || "").join("")}`;
      } catch {
        se = "";
      }
      return C.set(T, se), se;
    }
    function O(T, J, se, me, ye = "") {
      const he = h(se) || ye, Ne = fe(J), Se = n.hint?.(T) || "";
      return L.value, {
        value: T,
        label: J,
        sub: [he, me].filter(Boolean).join(" · "),
        hint: Se,
        initial: Ne.text,
        color: Ne.color,
        deptId: se,
        search: `${J} ${he} ${me || ""} ${M(J)}`.toLowerCase()
      };
    }
    const B = e.computed(() => {
      const T = n.only ? new Set(n.only) : null, J = new Set(n.exclude ?? []);
      return k.value.people.filter((se) => !se.left && (!T || T.has(se.id)) && !J.has(se.id)).map((se) => O(se.id, se.name, se.deptId, se.title));
    }), y = e.computed(() => (n.extras ?? []).map((T) => {
      const J = fe(T.label);
      return { value: T.value, label: T.label, sub: T.sub || "", hint: "", initial: J.text, color: J.color, deptId: "", search: `${T.label} ${T.sub || ""} ${M(T.label)}`.toLowerCase() };
    })), N = e.computed(() => {
      const T = new Set(n.exclude ?? []);
      return (n.pinned ?? []).filter((J) => !T.has(J)).map((J) => {
        const se = k.value.people.find((ye) => ye.id === J);
        if (se) return O(se.id, se.name, se.deptId, se.title);
        const me = n.names?.[J];
        return O(J, me?.name || J, "", void 0, me?.deptName || "");
      });
    });
    function $(T, J) {
      return J ? J.split(/\s+/).filter(Boolean).every((se) => T.search.includes(se)) : !0;
    }
    const A = e.computed(() => {
      const T = d.value.trim().toLowerCase(), J = [], se = y.value.filter((pe) => $(pe, T));
      se.length && J.push({ key: "__extras", label: n.extrasLabel || t.t("本场发言人"), options: se });
      const me = N.value.filter((pe) => $(pe, T));
      me.length && J.push({ key: "__pinned", label: n.pinnedLabel || t.t("本场参会人"), options: me });
      const ye = new Set(n.pinned ?? []), he = B.value.filter((pe) => !ye.has(pe.value) && $(pe, T)), Ne = /* @__PURE__ */ new Set();
      for (const pe of k.value.depts) {
        Ne.add(pe.id);
        const we = he.filter((De) => De.deptId === pe.id);
        we.length && J.push({ key: pe.id, label: pe.name, options: we });
      }
      const Se = he.filter((pe) => !Ne.has(pe.deptId));
      return Se.length && J.push({ key: "__other", label: t.t("其他"), options: Se }), J;
    }), K = e.computed(() => A.value.flatMap((T) => T.options)), Y = e.computed(() => n.multiple ? n.values.filter(Boolean) : n.modelValue ? [n.modelValue] : []), G = (T) => Y.value.includes(T), I = e.computed(() => n.multiple ? null : Q(n.modelValue)), _ = e.computed(() => Y.value.map(Q).filter((T) => !!T));
    function Q(T) {
      return T ? y.value.find((J) => J.value === T) ?? N.value.find((J) => J.value === T) ?? B.value.find((J) => J.value === T) ?? (() => {
        const J = k.value.people.find((me) => me.id === T), se = n.names?.[T];
        return J || se ? O(T, J?.name || se.name, J?.deptId || "", J?.title, se?.deptName || "") : null;
      })() : null;
    }
    const oe = (T) => `${E}-${T.value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
    function U() {
      const T = p.value;
      if (!T) return;
      const J = T.getBoundingClientRect(), se = window.innerHeight || 800, me = se - J.bottom - 12, ye = J.top - 12, he = me < 220 && ye > me, Ne = Math.max(160, Math.min(340, he ? ye : me));
      u.value = {
        position: "fixed",
        left: `${Math.round(J.left)}px`,
        width: `${Math.round(Math.max(J.width, 260))}px`,
        maxHeight: `${Math.round(Ne)}px`,
        ...he ? { bottom: `${Math.round(se - J.top + 4)}px` } : { top: `${Math.round(J.bottom + 4)}px` }
      };
    }
    function q() {
      a.value && U();
    }
    function W() {
      if (n.disabled || a.value) return;
      w(), !n.people && !V.value && !g.value && (g.value = !0, Je().then((J) => {
        V.value = J;
      }).catch(() => {
      }).finally(() => {
        g.value = !1;
      })), d.value = "", a.value = !0;
      const T = K.value.findIndex((J) => G(J.value));
      c.value = T >= 0 ? T : 0, U(), window.addEventListener("scroll", q, !0), window.addEventListener("resize", q), e.nextTick(X);
    }
    function j() {
      a.value && (a.value = !1, d.value = "", window.removeEventListener("scroll", q, !0), window.removeEventListener("resize", q));
    }
    function ne(T) {
      if (!n.disabled) {
        if (T.target !== o.value && T.preventDefault(), a.value && T.target !== o.value) {
          j();
          return;
        }
        o.value?.focus(), W();
      }
    }
    function f() {
      j();
    }
    function ee(T) {
      if (!T) return;
      const J = Y.value;
      J.includes(T) ? r("update:values", J.filter((se) => se !== T)) : (!n.max || J.length < n.max) && r("update:values", [...J, T]), d.value = "";
    }
    function H() {
      if (n.multiple) {
        r("update:values", []);
        return;
      }
      ce("");
    }
    function ce(T) {
      if (n.multiple) {
        ee(T);
        return;
      }
      T !== n.modelValue && (r("update:modelValue", T), r("change", T)), j(), o.value?.blur();
    }
    function X() {
      const T = K.value[c.value];
      if (!T || !i.value) return;
      i.value.querySelector(`#${CSS.escape(oe(T))}`)?.scrollIntoView?.({ block: "nearest" });
    }
    function z(T) {
      if (n.multiple && T.key === "Backspace" && !d.value && Y.value.length) {
        ee(Y.value[Y.value.length - 1]);
        return;
      }
      if (!a.value && (T.key === "ArrowDown" || T.key === "Enter")) {
        T.preventDefault(), W();
        return;
      }
      if (!a.value) return;
      const J = K.value.length;
      if (T.key === "ArrowDown")
        T.preventDefault(), J && (c.value = (c.value + 1) % J), e.nextTick(X);
      else if (T.key === "ArrowUp")
        T.preventDefault(), J && (c.value = (c.value - 1 + J) % J), e.nextTick(X);
      else if (T.key === "Enter") {
        T.preventDefault();
        const se = K.value[c.value];
        se && ce(se.value);
      } else T.key === "Escape" ? (T.preventDefault(), T.stopPropagation(), j()) : T.key === "Tab" && j();
    }
    return e.watch(() => K.value.length, (T) => {
      c.value >= T && (c.value = Math.max(0, T - 1));
    }), e.watch(() => n.disabled, (T) => {
      T && j();
    }), e.onMounted(() => {
      !n.people && Y.value.length && (g.value = !0, Je().then((T) => {
        V.value = T;
      }).catch(() => {
      }).finally(() => {
        g.value = !1;
      }));
    }), e.onBeforeUnmount(j), (T, J) => (e.openBlock(), e.createElementBlock(
      "div",
      {
        ref_key: "root",
        ref: p,
        class: e.normalizeClass(["mm-pss", { open: a.value, disabled: l.disabled, multi: l.multiple }]),
        onMousedown: ne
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
              "aria-label": T.$t("移除 {name}", { name: se.label }),
              "data-test": l.dataTest ? `${l.dataTest}-chip-x-${se.value}` : void 0,
              onMousedown: J[0] || (J[0] = e.withModifiers(() => {
              }, ["prevent", "stop"])),
              onClick: (me) => ee(se.value)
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
          "onUpdate:modelValue": J[1] || (J[1] = (se) => d.value = se),
          class: e.normalizeClass(["mm-pss__input", { ghost: !l.multiple && !a.value && !!I.value }]),
          type: "text",
          role: "combobox",
          autocomplete: "off",
          spellcheck: "false",
          "aria-label": l.ariaLabel || v.value,
          "aria-expanded": a.value,
          "aria-autocomplete": "list",
          "aria-controls": b,
          "aria-activedescendant": a.value && K.value[c.value] ? oe(K.value[c.value]) : void 0,
          placeholder: l.multiple ? Y.value.length ? "" : v.value : !a.value && I.value ? "" : v.value,
          disabled: l.disabled,
          "data-test": l.dataTest,
          onFocus: W,
          onInput: J[2] || (J[2] = (se) => c.value = 0),
          onKeydown: z,
          onBlur: f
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
          onClick: H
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
            id: b,
            ref_key: "popEl",
            ref: i,
            class: "mm-pss-pop",
            role: "listbox",
            "aria-multiselectable": l.multiple || void 0,
            style: e.normalizeStyle(u.value),
            "data-test": l.dataTest ? `${l.dataTest}-list` : void 0,
            onMousedown: J[4] || (J[4] = e.withModifiers(() => {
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
                    is,
                    e.toDisplayString(se.label),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(se.options, (me) => (e.openBlock(), e.createElementBlock("div", {
                      id: oe(me),
                      key: me.value,
                      role: "option",
                      "aria-selected": G(me.value),
                      class: e.normalizeClass(["mm-pss-pop__opt", { active: K.value[c.value]?.value === me.value, sel: G(me.value) }]),
                      "data-test": l.dataTest ? `${l.dataTest}-opt-${me.value}` : void 0,
                      onMouseenter: (ye) => c.value = K.value.indexOf(me),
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
            K.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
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
}, As = {
  key: 3,
  class: "ss-chip warn"
}, js = ["data-test", "onClick"], zs = ["aria-label"], Ls = ["aria-checked", "data-test", "onClick"], Fs = ["disabled", "data-test", "onClick"], Ps = ["onUpdate:modelValue", "placeholder", "aria-label", "data-test", "onKeydown"], Us = ["disabled", "data-test", "onClick"], Os = { class: "ss-muted mm-sa__hint" }, Rs = ["disabled", "data-test", "onClick"], qs = {
  key: 3,
  class: "ss-chip warn"
}, Ks = {
  key: 0,
  class: "ss-note ok",
  "data-test": "mm-speaker-export-result"
}, Hs = {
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.ref(null), o = [
      { key: "person", title: t.t("员工") },
      { key: "external", title: t.t("外部人员") },
      { key: "ignored", title: t.t("无效 / 杂音") }
    ], i = e.reactive({}), a = e.reactive({}), d = e.reactive({}), c = e.reactive({}), V = e.reactive({}), g = e.reactive({}), u = e.ref(""), E = e.ref(""), b = e.ref(null), v = $e.useNotificationStore(), k = e.ref(""), h = e.ref("");
    let R = !1;
    const L = e.computed(() => n.detail.meeting), w = e.computed(() => L.value.status !== "pending_assign"), C = e.ref(!w.value || !!n.inDialog), M = e.computed(() => n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(L.value.status)), O = e.ref({ depts: [], people: [] });
    e.onMounted(async () => {
      try {
        O.value = await Je();
      } catch {
      }
    }), e.onBeforeUnmount(() => {
      R = !0, Q();
    }), e.watch(() => L.value.id, () => {
      Q();
      for (const j of [i, a, d, g, c, V]) Object.keys(j).forEach((ne) => {
        delete j[ne];
      });
      k.value = "", h.value = "";
    });
    function B(j) {
      return L.value.segments.filter((ne) => ne.speakerLabel === j).map((ne) => ne.id).join(",");
    }
    e.watch(() => L.value.speakers.map((j) => `${j.label}:${B(j.label)}`).join("|"), () => {
      for (const j of Object.keys(i)) a[j] !== B(j) && (delete i[j], delete a[j]);
    });
    const y = e.computed(() => L.value.files.some((j) => (j.kind === "audio" || j.kind === "video") && !!j.path)), N = e.computed(() => n.detail.names[L.value.hostId]?.name || ""), $ = (j) => n.detail.names[j]?.name || j;
    function A(j) {
      return !!j.personId || j.kind === "external" || j.kind === "ignored";
    }
    function K(j) {
      return c[j] || "person";
    }
    const Y = e.computed(() => {
      const j = L.value.speakers.map((ne) => {
        const f = L.value.segments.filter((ce) => ce.speakerLabel === ne.label).sort((ce, X) => ce.start - X.start), ee = f.filter((ce) => ce.text.trim()).slice(0, 2).map((ce) => ce.text.length > 60 ? `${ce.text.slice(0, 60)}…` : ce.text), H = f.reduce((ce, X) => ce + Math.max(0, X.end - X.start), 0);
        return { ...ne, count: f.length, seconds: H, samples: ee };
      });
      return [...j.filter((ne) => !A(ne)), ...j.filter((ne) => A(ne))];
    }), G = e.computed(() => Y.value.filter((j) => !A(j)));
    function I(j, ne) {
      return L.value.speakers.find((f) => f.personId === j && f.label !== ne)?.label || "";
    }
    function _(j) {
      k.value = j.label, d[j.label] = j.personId || "", c[j.label] = j.kind === "external" ? "external" : j.kind === "ignored" ? "ignored" : "person", V[j.label] = j.externalName || "";
    }
    e.watch(() => L.value.speakers.map((j) => j.label).join("|"), () => {
      for (const j of L.value.speakers) V[j.label] === void 0 && !/^S\d+$/.test(j.label) && (V[j.label] = j.externalName || j.label);
    }, { immediate: !0 });
    function Q(j) {
      p.value?.querySelectorAll("audio").forEach((ne) => {
        ne !== j && ne.pause();
      });
    }
    async function oe(j) {
      if (g[j]) return;
      Q();
      const ne = L.value.id;
      if (i[j] && a[j] !== B(j) && (delete i[j], delete a[j]), i[j]) {
        const f = i[j];
        i[j] = "", setTimeout(() => {
          !R && L.value.id === ne && (i[j] = f);
        }, 0);
        return;
      }
      g[j] = !0, h.value = "";
      try {
        const f = await ae("meeting.speaker.clip", { id: ne, label: j });
        if (R || L.value.id !== ne) return;
        if (!f?.dataUrl) throw new Error(t.t("这位发言人没有可试听的片段"));
        Q(), i[j] = f.dataUrl, a[j] = B(j);
      } catch (f) {
        !R && L.value.id === ne && (h.value = re.errorMessage(f));
      } finally {
        delete g[j];
      }
    }
    async function U(j) {
      if (!y.value || E.value) return;
      const ne = L.value.segments.filter((f) => f.speakerLabel === j).sort((f, ee) => f.start - ee.start).map((f) => f.id);
      if (ne.length) {
        E.value = j, h.value = "";
        try {
          const f = await ae("meeting.exportClips", { id: L.value.id, segmentIds: ne, withText: !1 });
          if (!f) return;
          b.value = f, v.success(t.t("已导出：{name}", { name: f.name }));
        } catch (f) {
          h.value = re.errorMessage(f);
        } finally {
          E.value = "";
        }
      }
    }
    async function q(j, ne) {
      const f = (V[j] || "").trim();
      if (!(ne === "external" && !f)) {
        u.value = j, h.value = "";
        try {
          await ae("meeting.speaker.mark", { id: L.value.id, label: j, kind: ne, ...ne === "external" ? { name: f } : {} }), k.value = "", r("changed");
        } catch (ee) {
          h.value = re.errorMessage(ee);
        } finally {
          u.value = "";
        }
      }
    }
    async function W(j) {
      const ne = d[j];
      if (ne) {
        u.value = j, h.value = "";
        try {
          await ae("meeting.speaker.assign", { id: L.value.id, label: j, personId: ne }), k.value = "", r("changed");
        } catch (f) {
          h.value = re.errorMessage(f);
        } finally {
          u.value = "";
        }
      }
    }
    return (j, ne) => (e.openBlock(), e.createElementBlock(
      "section",
      {
        ref_key: "rootEl",
        ref: p,
        class: e.normalizeClass(["mm-sa", { quiet: w.value, flat: l.inDialog }]),
        "data-test": "mm-speaker-assign"
      },
      [
        e.createElementVNode("header", gs, [
          l.inDialog ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "h4",
            ys,
            e.toDisplayString(w.value ? j.$t("更正发言人") : j.$t("指认发言人")),
            1
            /* TEXT */
          )),
          e.createElementVNode(
            "span",
            fs,
            e.toDisplayString(w.value ? j.$t("声纹认错了：试听后整组改给正确的人；只是个别段认错，在下面的纪要里逐段改") : G.value.length ? j.$t("{n} 位没认出来 · 试听片段后选人；客户、嘉宾标「外部人员」，杂音标「无效」", { n: G.value.length }) : j.$t("发言人都已认出")),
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
          w.value && !l.inDialog ? (e.openBlock(), e.createElementBlock("button", {
            key: 1,
            type: "button",
            class: "ss-link",
            "aria-expanded": C.value,
            "data-test": "mm-speaker-toggle",
            onClick: ne[0] || (ne[0] = (f) => C.value = !C.value)
          }, [
            e.createTextVNode(
              e.toDisplayString(C.value ? j.$t("收起") : j.$t("展开")),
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
          ne[4] || (ne[4] = e.createElementVNode(
            "i",
            { class: "ri-time-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(j.$t("等待主持人 {name} 指认发言人", { name: N.value })),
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
              e.renderList(Y.value, (f) => (e.openBlock(), e.createElementBlock("article", {
                key: f.label,
                class: e.normalizeClass(["mm-sa__row", { unknown: !A(f), ignored: f.kind === "ignored" }]),
                "data-test": `mm-speaker-${f.label}`
              }, [
                e.createElementVNode("div", Es, [
                  e.createElementVNode(
                    "span",
                    bs,
                    e.toDisplayString(f.label),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "small",
                    null,
                    e.toDisplayString(j.$t("{n} 段 · 约 {t}", { n: f.count, t: e.unref(je)(f.seconds) })),
                    1
                    /* TEXT */
                  ),
                  f.uncertain ? (e.openBlock(), e.createElementBlock("span", {
                    key: 0,
                    class: "ss-chip warn mm-sa__unsure-chip",
                    "data-test": `mm-speaker-uncertain-${f.label}`
                  }, e.toDisplayString(j.$t("零散短句")), 9, hs)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", _s, [
                  f.uncertain && !A(f) ? (e.openBlock(), e.createElementBlock("p", {
                    key: 0,
                    class: "ss-note warn mm-sa__unsure",
                    "data-test": `mm-speaker-uncertain-hint-${f.label}`
                  }, [
                    ne[5] || (ne[5] = e.createElementVNode(
                      "i",
                      { class: "ri-error-warning-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createTextVNode(
                      e.toDisplayString(j.$t("这些是声音太短、和本场谁都不像的零散短句，系统分不清是谁，可能来自不同的人。请逐段试听，在下面的纪要里逐段改发言人；都是杂音就整组标「无效」。")),
                      1
                      /* TEXT */
                    )
                  ], 8, Bs)) : e.createCommentVNode("v-if", !0),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(f.samples, (ee, H) => (e.openBlock(), e.createElementBlock(
                      "p",
                      { key: H },
                      e.toDisplayString(ee),
                      1
                      /* TEXT */
                    ))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  i[f.label] ? (e.openBlock(), e.createElementBlock("audio", {
                    key: 1,
                    src: i[f.label],
                    controls: "",
                    autoplay: "",
                    preload: "auto",
                    class: "mm-sa__audio",
                    onPlay: ne[1] || (ne[1] = (ee) => Q(ee.target))
                  }, null, 40, Ss)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode("div", ws, [
                  e.createCommentVNode(" 文字记录导入的会议没有录音，不给「试听」（B-105） "),
                  y.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !!g[f.label],
                    "data-test": `mm-speaker-clip-${f.label}`,
                    onClick: (ee) => oe(f.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(g[f.label] ? "ri-loader-4-line spin" : "ri-play-circle-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(j.$t("试听")),
                      1
                      /* TEXT */
                    )
                  ], 8, Ds)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-btn sm",
                    disabled: !y.value || !!E.value || !f.count,
                    title: y.value ? j.$t("导出这位发言人的全部 {n} 段录音（按时间顺序合成一个文件）", { n: f.count }) : j.$t("这场会议是文字记录导入的，没有录音可以导出"),
                    "data-test": `mm-speaker-export-${f.label}`,
                    onClick: (ee) => U(f.label)
                  }, [
                    e.createElementVNode(
                      "i",
                      {
                        class: e.normalizeClass(E.value === f.label ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    e.createTextVNode(
                      e.toDisplayString(j.$t("导出")),
                      1
                      /* TEXT */
                    )
                  ], 8, Cs),
                  A(f) && k.value !== f.label ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      f.kind === "external" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 0,
                        class: "ss-chip brand",
                        "data-test": `mm-speaker-ext-${f.label}`
                      }, e.toDisplayString(j.$t("外部人员 · {name}", { name: f.externalName || f.label })), 9, Ts)) : f.kind === "ignored" ? (e.openBlock(), e.createElementBlock("span", {
                        key: 1,
                        class: "ss-chip muted",
                        "data-test": `mm-speaker-ign-${f.label}`
                      }, e.toDisplayString(j.$t("无效 / 杂音")), 9, Is)) : (e.openBlock(), e.createElementBlock("span", Ms, [
                        e.createTextVNode(
                          e.toDisplayString($(f.personId)),
                          1
                          /* TEXT */
                        ),
                        f.matchedBy === "voiceprint" && f.score != null ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(j.$t("声纹 {p}", { p: f.score.toFixed(2) })),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : f.matchedBy === "nickname" ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 1 },
                          [
                            e.createTextVNode(
                              " · " + e.toDisplayString(j.$t("昵称匹配")),
                              1
                              /* TEXT */
                            )
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        )) : e.createCommentVNode("v-if", !0)
                      ])),
                      f.personId && l.detail.names[f.personId]?.left ? (e.openBlock(), e.createElementBlock(
                        "span",
                        As,
                        e.toDisplayString(j.$t("已离职")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      l.detail.my.isHost && M.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 4,
                        type: "button",
                        class: "ss-link",
                        "data-test": `mm-speaker-edit-${f.label}`,
                        onClick: (ee) => _(f)
                      }, e.toDisplayString(j.$t("更正")), 9, js)) : e.createCommentVNode("v-if", !0)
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
                        "aria-label": j.$t("这位发言人是")
                      }, [
                        (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          null,
                          e.renderList(o, (ee) => e.createElementVNode("button", {
                            key: ee.key,
                            type: "button",
                            role: "radio",
                            "aria-checked": K(f.label) === ee.key,
                            class: e.normalizeClass({ on: K(f.label) === ee.key }),
                            "data-test": `mm-speaker-mode-${ee.key}-${f.label}`,
                            onClick: (H) => c[f.label] = ee.key
                          }, e.toDisplayString(ee.title), 11, Ls)),
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ], 8, zs),
                      K(f.label) === "person" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        [
                          e.createVNode(ut, {
                            "model-value": d[f.label] || "",
                            "onUpdate:modelValue": (ee) => d[f.label] = ee,
                            class: "mm-sa__select",
                            people: O.value,
                            pinned: L.value.attendeeIds,
                            "pinned-label": j.$t("本场参会人"),
                            names: l.detail.names,
                            hint: (ee) => I(ee, f.label) ? j.$t("（已指认给 {l}）", { l: I(ee, f.label) }) : "",
                            "aria-label": j.$t("选择发言人…"),
                            "data-test": `mm-speaker-pick-${f.label}`
                          }, null, 8, ["model-value", "onUpdate:modelValue", "people", "pinned", "pinned-label", "names", "hint", "aria-label", "data-test"]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !d[f.label] || u.value === f.label,
                            "data-test": `mm-speaker-save-${f.label}`,
                            onClick: (ee) => W(f.label)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(u.value === f.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(j.$t("确认")),
                              1
                              /* TEXT */
                            )
                          ], 8, Fs)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )) : K(f.label) === "external" ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 1 },
                        [
                          e.withDirectives(e.createElementVNode("input", {
                            "onUpdate:modelValue": (ee) => V[f.label] = ee,
                            type: "text",
                            class: "mm-sa__ext",
                            maxlength: "40",
                            placeholder: j.$t("称呼，例如「客户 王总」"),
                            "aria-label": j.$t("外部人员的称呼"),
                            "data-test": `mm-speaker-ext-input-${f.label}`,
                            onKeydown: e.withKeys((ee) => q(f.label, "external"), ["enter"])
                          }, null, 40, Ps), [
                            [e.vModelText, V[f.label]]
                          ]),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm primary",
                            disabled: !(V[f.label] || "").trim() || u.value === f.label,
                            "data-test": `mm-speaker-ext-save-${f.label}`,
                            onClick: (ee) => q(f.label, "external")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(u.value === f.label ? "ri-loader-4-line spin" : "ri-check-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(j.$t("确认")),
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
                            e.toDisplayString(j.$t("不进纪要正文、不用确认")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-btn sm",
                            disabled: u.value === f.label,
                            "data-test": `mm-speaker-ign-save-${f.label}`,
                            onClick: (ee) => q(f.label, "ignored")
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(u.value === f.label ? "ri-loader-4-line spin" : "ri-volume-mute-line")
                              },
                              null,
                              2
                              /* CLASS */
                            ),
                            e.createTextVNode(
                              e.toDisplayString(j.$t("标为无效")),
                              1
                              /* TEXT */
                            )
                          ], 8, Rs)
                        ],
                        64
                        /* STABLE_FRAGMENT */
                      )),
                      k.value === f.label ? (e.openBlock(), e.createElementBlock(
                        "button",
                        {
                          key: 3,
                          type: "button",
                          class: "ss-link",
                          onClick: ne[2] || (ne[2] = (ee) => k.value = "")
                        },
                        e.toDisplayString(j.$t("取消")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock(
                    "span",
                    qs,
                    e.toDisplayString(j.$t("未识别")),
                    1
                    /* TEXT */
                  ))
                ])
              ], 10, Vs))),
              128
              /* KEYED_FRAGMENT */
            )),
            b.value ? (e.openBlock(), e.createElementBlock("p", Ks, [
              ne[6] || (ne[6] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-circle-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(j.$t("已导出 {name}（{n} 段，时长 {t}）", { name: b.value.name, n: b.value.segments, t: e.unref(je)(b.value.durationSec) })),
                1
                /* TEXT */
              ),
              b.value.note ? (e.openBlock(), e.createElementBlock(
                "small",
                Hs,
                e.toDisplayString(b.value.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ])) : e.createCommentVNode("v-if", !0),
            h.value ? (e.openBlock(), e.createElementBlock("p", Ws, [
              ne[7] || (ne[7] = e.createElementVNode(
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
            e.createElementVNode(
              "small",
              Gs,
              e.toDisplayString(w.value ? j.$t("改给别人后，新的发言人要重新确认，其他人的确认保留；外部人员和杂音不用确认，也不会拿来学声纹。") : j.$t("只和本场参会人比对声纹；没来得及加进参会人的人也能直接选。客户、嘉宾等外部人员填个称呼即可；杂音、空调声标「无效」。全部指认完自动进入发言确认，系统通知每位员工发言人核对本人发言。")),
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.computed(() => n.detail.meeting.status !== "pending_assign"), o = e.computed(() => p.value ? t.t("更正发言人") : t.t("指认发言人"));
    function i(a) {
      a.key === "Escape" && !a.defaultPrevented && r("close");
    }
    return e.onMounted(() => document.addEventListener("keydown", i)), e.onBeforeUnmount(() => document.removeEventListener("keydown", i)), (a, d) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-sad-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": o.value,
        "data-test": "mm-speaker-dialog",
        onClick: d[2] || (d[2] = e.withModifiers((c) => r("close"), ["self"]))
      }, [
        e.createElementVNode("section", Xs, [
          e.createElementVNode("header", Zs, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-sad__icon", { warn: !p.value }]),
                "aria-hidden": "true"
              },
              [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(p.value ? "ri-user-settings-line" : "ri-user-search-line")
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
              onClick: d[0] || (d[0] = (c) => r("close"))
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
              key: p.value ? "correct" : "assign",
              detail: l.detail,
              "in-dialog": "",
              onChanged: d[1] || (d[1] = (c) => r("changed"))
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.computed(() => n.detail.meeting), o = e.computed(() => !["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"].includes(p.value.status)), i = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(p.value.status)), a = e.computed(() => n.detail.my.isHost && !o.value && n.detail.projectStatus === "active"), d = e.ref(!1), c = e.ref(""), V = e.ref(""), g = e.ref("");
    let u = 0;
    const E = e.reactive({ decisions: [], summary: ["", "", ""] });
    function b() {
      E.decisions = p.value.decisions.map((R) => ({ key: ++u, id: R.id, text: R.text })), E.summary = [0, 1, 2].map((R) => p.value.summaryLines[R] || ""), V.value = "", g.value = "", d.value = !0;
    }
    function v() {
      E.decisions.push({ key: ++u, text: "" });
    }
    async function k() {
      c.value = "save", V.value = "";
      try {
        await ae("meeting.minutes.save", {
          id: p.value.id,
          decisions: E.decisions.map((R) => ({ ...R.id ? { id: R.id } : {}, text: R.text })),
          summaryLines: E.summary.map((R) => R.trim()).filter(Boolean)
        }), d.value = !1, r("changed");
      } catch (R) {
        V.value = re.errorMessage(R);
      } finally {
        c.value = "";
      }
    }
    async function h() {
      if (await Oe(t.t("按现在的发言人和文字重新整理议题、决议和摘要？会覆盖现在的内容（包括你手改过的）。"))) {
        c.value = "ai", V.value = "", g.value = "";
        try {
          const R = await ae("meeting.minutes.reorganize", { id: p.value.id });
          g.value = R?.note || t.t("已重新整理"), r("changed");
        } catch (R) {
          V.value = re.errorMessage(R);
        } finally {
          c.value = "";
        }
      }
    }
    return (R, L) => (e.openBlock(), e.createElementBlock(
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
            e.toDisplayString(p.value.decisions.length),
            1
            /* TEXT */
          ),
          L[2] || (L[2] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          (i.value || a.value) && !d.value ? (e.openBlock(), e.createElementBlock(
            e.Fragment,
            { key: 0 },
            [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-link",
                disabled: !!c.value,
                "data-test": "mm-minutes-edit",
                onClick: b
              }, [
                L[1] || (L[1] = e.createElementVNode(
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
              ], 8, or),
              i.value ? (e.openBlock(), e.createElementBlock("button", {
                key: 0,
                type: "button",
                class: "ss-link",
                disabled: !!c.value || !p.value.segments.length,
                "data-test": "mm-minutes-reorganize",
                onClick: h
              }, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(c.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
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
              ], 8, sr)) : e.createCommentVNode("v-if", !0)
            ],
            64
            /* STABLE_FRAGMENT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        i.value && p.value.minutesStale && !d.value ? (e.openBlock(), e.createElementBlock("p", rr, [
          L[3] || (L[3] = e.createElementVNode(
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
            disabled: !!c.value || !p.value.segments.length,
            "data-test": "mm-minutes-stale-reorganize",
            onClick: h
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(c.value === "ai" ? "ri-loader-4-line spin" : "ri-sparkling-line")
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
          ], 8, ir)
        ])) : e.createCommentVNode("v-if", !0),
        d.value ? (e.openBlock(), e.createElementBlock("div", fr, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(E.decisions, (w, C) => (e.openBlock(), e.createElementBlock("div", {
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
                "aria-label": R.$t("决议 {n}", { n: C + 1 }),
                "data-test": `mm-decision-input-${C}`
              }, null, 8, Nr), [
                [e.vModelText, w.text]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-mde__del",
                "aria-label": R.$t("删除这条决议"),
                onClick: (M) => E.decisions.splice(C, 1)
              }, [...L[4] || (L[4] = [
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
            onClick: v
          }, [
            L[5] || (L[5] = e.createElementVNode(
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
            e.renderList(E.summary, (w, C) => e.withDirectives((e.openBlock(), e.createElementBlock("input", {
              key: C,
              "onUpdate:modelValue": (M) => E.summary[C] = M,
              type: "text",
              maxlength: "200",
              "aria-label": R.$t("摘要第 {n} 行", { n: C + 1 }),
              "data-test": `mm-summary-input-${C}`
            }, null, 8, Er)), [
              [e.vModelText, E.summary[C]]
            ])),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("div", br, [
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !!c.value,
              "data-test": "mm-minutes-save",
              onClick: k
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(c.value === "save" ? "ri-loader-4-line spin" : "ri-check-line")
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
            ], 8, hr),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link",
              disabled: !!c.value,
              onClick: L[0] || (L[0] = (w) => d.value = !1)
            }, e.toDisplayString(R.$t("取消")), 9, _r)
          ])
        ])) : (e.openBlock(), e.createElementBlock(
          e.Fragment,
          { key: 1 },
          [
            e.createCommentVNode(" 纪要内容页签里铺满宽度：决议在左、摘要在右（窄了上下排） "),
            e.createElementVNode("div", cr, [
              e.createElementVNode("div", dr, [
                p.value.decisions.length ? (e.openBlock(), e.createElementBlock("ol", ur, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p.value.decisions, (w, C) => (e.openBlock(), e.createElementBlock("li", {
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
                  e.toDisplayString(o.value ? R.$t("处理完成后在这里列出会上形成的决议") : R.$t("没有识别到决议事项")),
                  1
                  /* TEXT */
                ))
              ]),
              p.value.summaryLines.length && (!o.value || i.value) ? (e.openBlock(), e.createElementBlock("div", pr, [
                e.createElementVNode(
                  "h6",
                  null,
                  e.toDisplayString(o.value ? R.$t("纪要摘要（草稿）") : R.$t("纪要摘要")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("ul", vr, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p.value.summaryLines, (w, C) => (e.openBlock(), e.createElementBlock(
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
            i.value ? (e.openBlock(), e.createElementBlock(
              "small",
              kr,
              e.toDisplayString(R.$t("AI 初稿，定稿前请核对：决议会拆成任务，摘要会进纪要通知。发言人改过后可「AI 重新整理」。")),
              1
              /* TEXT */
            )) : o.value ? (e.openBlock(), e.createElementBlock(
              "small",
              gr,
              e.toDisplayString(R.$t("终审通过后可选择「生成任务」或「无需生成任务」")),
              1
              /* TEXT */
            )) : a.value ? (e.openBlock(), e.createElementBlock(
              "small",
              yr,
              e.toDisplayString(R.$t("纪要已定稿：发现错字可以编辑修正，已拆出的任务不跟着变。")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )),
        g.value ? (e.openBlock(), e.createElementBlock("p", Br, [
          L[6] || (L[6] = e.createElementVNode(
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
          L[7] || (L[7] = e.createElementVNode(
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
}, Ar = /* @__PURE__ */ e.defineComponent({
  __name: "SegmentSpeakerPicker",
  props: {
    detail: {},
    segmentId: {}
  },
  emits: ["done"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.computed(() => n.detail.meeting), o = e.computed(() => p.value.segments.find((k) => k.id === n.segmentId)?.speakerLabel || ""), i = e.ref(`label:${o.value}`), a = e.ref(""), d = e.ref(!1), c = e.ref(""), V = e.ref({ depts: [], people: [] }), g = e.computed(() => {
      const k = p.value.speakers.map((h) => ({
        value: `label:${h.label}`,
        label: h.kind === "external" ? t.t("{name}（外部人员）", { name: h.externalName || h.label }) : h.kind === "ignored" ? t.t("无效 / 杂音") : h.personId ? t.t("{p0}（{p1}）", { p0: dt(n.detail, h.label), p1: h.label }) : h.label,
        sub: h.personId && n.detail.names[h.personId]?.deptName || ""
      }));
      return k.push({ value: "external:", label: t.t("新的外部人员（客户 / 嘉宾）…"), sub: t.t("填称呼") }), p.value.speakers.some((h) => h.kind === "ignored") || k.push({ value: "ignored:", label: t.t("无效 / 杂音"), sub: t.t("不进纪要正文、不用确认") }), k;
    }), u = e.computed(() => p.value.speakers.filter((k) => !k.kind).map((k) => k.personId).filter(Boolean)), E = e.computed({
      get: () => i.value.startsWith("person:") ? i.value.slice(7) : i.value,
      set: (k) => {
        i.value = k ? /^(label|external|ignored):/.test(k) ? k : `person:${k}` : "";
      }
    }), b = e.computed(() => !i.value || i.value === `label:${o.value}` ? !1 : i.value === "external:" ? !!a.value.trim() : !0);
    async function v() {
      if (!b.value || d.value) return;
      const k = i.value.indexOf(":"), [h, R] = [i.value.slice(0, k), i.value.slice(k + 1)], L = h === "label" ? { label: R } : h === "external" ? { external: a.value.trim() } : h === "ignored" ? { ignored: !0 } : { personId: R };
      d.value = !0, c.value = "";
      try {
        await ae("meeting.segment.speaker", { id: p.value.id, segmentId: n.segmentId, ...L }), r("done", !0);
      } catch (w) {
        c.value = re.errorMessage(w);
      } finally {
        d.value = !1;
      }
    }
    return e.onMounted(async () => {
      try {
        V.value = await Je();
      } catch (k) {
        c.value = re.errorMessage(k);
      }
    }), (k, h) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-ssp",
      "data-test": `mm-seg-speaker-${l.segmentId}`
    }, [
      e.createVNode(ut, {
        modelValue: E.value,
        "onUpdate:modelValue": h[0] || (h[0] = (R) => E.value = R),
        class: "mm-ssp__select",
        people: V.value,
        extras: g.value,
        "extras-label": k.$t("本场发言人 / 非员工"),
        exclude: u.value,
        "aria-label": k.$t("这段的发言人"),
        "data-test": `mm-seg-speaker-pick-${l.segmentId}`
      }, null, 8, ["modelValue", "people", "extras", "extras-label", "exclude", "aria-label", "data-test"]),
      i.value === "external:" ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
        key: 0,
        "onUpdate:modelValue": h[1] || (h[1] = (R) => a.value = R),
        type: "text",
        class: "mm-ssp__ext",
        maxlength: "40",
        placeholder: k.$t("称呼，例如「客户 王总」"),
        "aria-label": k.$t("外部人员的称呼"),
        "data-test": `mm-seg-speaker-ext-${l.segmentId}`,
        onKeydown: e.withKeys(v, ["enter"])
      }, null, 40, Tr)), [
        [e.vModelText, a.value]
      ]) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("button", {
        type: "button",
        class: "ss-btn sm primary",
        disabled: d.value || !b.value,
        "data-test": `mm-seg-speaker-save-${l.segmentId}`,
        onClick: v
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
          e.toDisplayString(k.$t("改给这个人")),
          1
          /* TEXT */
        )
      ], 8, Ir),
      e.createElementVNode(
        "button",
        {
          type: "button",
          class: "ss-link",
          onClick: h[2] || (h[2] = (R) => r("done", !1))
        },
        e.toDisplayString(k.$t("取消")),
        1
        /* TEXT */
      ),
      c.value ? (e.openBlock(), e.createElementBlock("p", Mr, [
        h[3] || (h[3] = e.createElementVNode(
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
    ], 8, Cr));
  }
}), xt = /* @__PURE__ */ ue(Ar, [["__scopeId", "data-v-3f6fe157"]]);
function He(l) {
  return !!l.objection && l.objection.stage !== "resolved";
}
function _t(l) {
  if (He(l)) {
    const s = l.objection.stage;
    if (s === "review") return t.t("待复核");
    if (s === "dept_reply") return t.t("待部门回应");
    if (s === "arbitration") return t.t("待裁决");
  }
  return at[l.status] ?? l.status;
}
function jr(l) {
  return He(l) ? ml(l.objection) : at[l.status] ?? l.status;
}
function gl(l) {
  if (He(l)) return "bad";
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
  return l.status === "done" || l.status === "cancelled" ? "done" : l.status === "to_accept" || He(l) ? "action" : "doing";
}
function Lr(l) {
  const s = (n) => n.status === "done" || n.status === "cancelled" ? 1 : 0;
  return [...l].sort((n, r) => s(n) - s(r) || +!!r.overdue - +!!n.overdue || String(n.due || "9999").localeCompare(String(r.due || "9999")) || String(n.title).localeCompare(String(r.title)));
}
function Fr(l) {
  return ["action", "doing", "done"].flatMap((n) => Lr(l.filter((r) => zr(r) === n)));
}
const el = (l) => String(l || "").toLowerCase().replace(/\s+/g, "");
function yl(l, s) {
  const n = el(l), r = el(s);
  if (!r || n.includes(r)) return !0;
  const p = String(s).toLowerCase().split(/\s+/).filter(Boolean);
  if (p.length > 1 && p.every((i) => n.includes(i))) return !0;
  let o = 0;
  for (const i of n) if (i === r[o] && ++o === r.length) return !0;
  return !1;
}
function fl(l) {
  return l.ownerIds?.length ? l.ownerIds : l.ownerId ? [l.ownerId] : [];
}
function tl(l, s = Date.now()) {
  const n = new Date(s), r = (p) => Vl(new Date(n.getFullYear(), n.getMonth(), n.getDate() + p).getTime());
  return l >= 0 ? { dueFrom: r(-(l - 1)), dueTo: r(0) } : { dueFrom: r(0), dueTo: r(-l - 1) };
}
function $l(l) {
  return He(l) ? `objection_${l.objection.stage}` : l.status;
}
const ll = ["to_accept", "objection_review", "objection_dept_reply", "objection_arbitration", "not_started", "in_progress", "done", "cancelled"];
function Bt(l, s, n = []) {
  const r = (p) => !n.includes(p);
  return l.filter((p) => {
    if (r("project") && s.projectId && p.projectId !== s.projectId || r("meeting") && s.meetingId && p.meetingId !== s.meetingId || r("name") && s.name.trim() && !yl(p.title, s.name) || r("assignee") && s.assigneeId && p.assigneeId !== s.assigneeId || r("owner") && s.ownerId && !fl(p).includes(s.ownerId) || r("status") && s.status && $l(p) !== s.status) return !1;
    if (r("due") && (s.dueFrom || s.dueTo)) {
      if (!p.due) return !1;
      const o = String(p.due).slice(0, 10);
      if (s.dueFrom && o < s.dueFrom || s.dueTo && o > s.dueTo) return !1;
    }
    return !0;
  });
}
function vt(l, s) {
  const n = /* @__PURE__ */ new Map();
  for (const r of l)
    for (const p of s(r)) {
      if (!p.id) continue;
      const o = n.get(p.id) ?? { id: p.id, label: p.label || p.id, count: 0 };
      o.count += 1, n.set(p.id, o);
    }
  return [...n.values()];
}
function Pr(l, s) {
  const n = Bt(l, { ...s, meetingId: "" }, ["name", "assignee", "owner", "due", "status"]), r = Bt(l, s, ["name", "assignee", "owner", "due", "status"]), p = (o) => {
    const i = ll.indexOf(o);
    return i < 0 ? ll.length : i;
  };
  return {
    statuses: vt(r, (o) => [{ id: $l(o), label: _t(o) }]).sort((o, i) => p(o.id) - p(i.id)),
    meetings: vt(n, (o) => [{ id: o.meetingId, label: o.meetingTitle }]),
    assignees: vt(r, (o) => [{ id: o.assigneeId, label: o.deptName ? `${o.assigneeName} · ${o.deptName}` : o.assigneeName }]),
    owners: vt(r, (o) => {
      if (o.owners?.length) return o.owners.map((a) => ({ id: a.id, label: a.name }));
      const i = fl(o);
      return i.map((a) => ({ id: a, label: i.length === 1 ? o.ownerName : a }));
    })
  };
}
function Re(l) {
  const s = Number(l);
  return Number.isFinite(s) ? Math.max(0, Math.min(100, Math.round(s))) : 0;
}
function Nl(l, s) {
  return s > 0 ? Re(l / s * 100) : 0;
}
const Me = (l) => String(l).padStart(2, "0");
function qe(l, s = !1) {
  if (!l) return "—";
  const n = new Date(l), r = `${n.getFullYear()}-${Me(n.getMonth() + 1)}-${Me(n.getDate())} ${Me(n.getHours())}:${Me(n.getMinutes())}`;
  return s ? `${r}:${Me(n.getSeconds())}` : r;
}
function et(l) {
  if (!l) return "";
  const s = new Date(l);
  return `${Me(s.getMonth() + 1)}-${Me(s.getDate())} ${Me(s.getHours())}:${Me(s.getMinutes())}`;
}
function Ye(l) {
  if (!l) return "";
  const s = new Date(l);
  return `${Me(s.getMonth() + 1)}-${Me(s.getDate())}`;
}
function Vl(l = Date.now()) {
  const s = new Date(l);
  return `${s.getFullYear()}-${Me(s.getMonth() + 1)}-${Me(s.getDate())}`;
}
function Lt(l, s, n = "") {
  if (!s) return n;
  const r = l?.[s];
  return r ? typeof r == "string" ? r : r.name || n || s : n || s;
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
  return (l ?? []).filter((s) => Ur.has(s.action)).sort((s, n) => n.at - s.at);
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
function Kr(l, s) {
  const n = {}, r = l.title.trim(), p = l.standard.trim(), o = l.due.trim();
  return r && r !== s.title && (n.title = r), p && p !== s.standard && (n.standard = p), o && o !== s.due && (n.due = o), Object.keys(n).length ? n : void 0;
}
function Hr(l) {
  return { title: l.title, standard: l.standard, due: l.objection?.suggestedDue || l.due };
}
function Wr(l, s) {
  return s?.review || s?.reply || s?.escalate || s?.arbitrate || He(l) ? "objection" : "detail";
}
function Gr(l, s, n, r = {}) {
  return s ? r.arbitrate ? t.t("项目负责人") : r.review ? t.t("任务负责人") : r.accept || r.object || r.progress || r.complete || r.change || r.reply || r.escalate || l.assigneeId === s ? t.t("部门负责人") : (l.ownerIds?.length ? l.ownerIds : [l.ownerId]).includes(s) ? t.t("任务负责人") : n && n === s ? t.t("项目负责人") : t.t("项目成员") : "";
}
function Yr(l, s) {
  return !l || !s ? "" : l.ownerId === s ? t.t("项目负责人") : l.memberIds.includes(s) ? t.t("项目成员") : "";
}
const El = ["active", "closing", "archived"];
function Jr(l) {
  const s = El.indexOf(l);
  return s < 0 ? 0 : s;
}
function Qr(l) {
  return l === "active" ? "brand" : l === "closing" ? "warn" : "muted";
}
function kt(l, s = [], n = {}) {
  if (l.kind === "objection") {
    const o = s.find((i) => i.id === l.id)?.objection?.stage === "arbitration" && n.canArbitrate ? t.t("去裁决") : t.t("去处理");
    return { chip: t.t("异议"), tone: "warn", action: o, link: { kind: "task", id: l.id } };
  }
  if (l.kind === "meeting") return { chip: t.t("会议"), tone: "brand", action: t.t("查看"), link: { kind: "meeting", id: l.id } };
  const r = s.find((p) => p.id === l.id)?.overdue;
  return { chip: r ? t.t("逾期") : t.t("未完成"), tone: r ? "bad" : "", action: t.t("查看"), link: { kind: "task", id: l.id } };
}
function Xr(l) {
  const s = l ?? [], n = new Set(s.filter((r) => r.kind === "objection").map((r) => r.id));
  return s.filter((r) => !(r.kind === "task" && n.has(r.id)));
}
function Zr(l) {
  return l ? l.kind === "project" ? { projectId: l.id, tab: "gantt" } : l.kind === "project_summary" ? { projectId: l.id, tab: "summary" } : l.kind === "report" ? l.anchor ? { projectId: l.id, reportId: l.anchor, tab: "reports" } : { projectId: l.id, reportId: l.id, tab: "reports" } : null : null;
}
function bl(l, s, n) {
  const r = Math.max(1, Math.ceil(l.length / n)), p = Math.min(Math.max(1, s), r);
  return { rows: l.slice((p - 1) * n, p * n), page: p, pages: r };
}
function St(l) {
  if (typeof l == "string") return l;
  if (l && typeof l == "object") {
    const s = l;
    for (const n of ["url", "link", "href"]) if (typeof s[n] == "string") return s[n];
  }
  return "";
}
function Ut(l, s, n) {
  const r = n.trim().toLowerCase();
  return r ? [l.name, l.title, s].some((p) => String(p || "").toLowerCase().includes(r)) : !0;
}
function hl(l, s) {
  if (!s.length) return "none";
  const n = s.filter((r) => l.has(r)).length;
  return n === 0 ? "none" : n === s.length ? "all" : "some";
}
function xr(l, s) {
  const n = new Set(l);
  if (hl(l, s) === "all") for (const r of s) n.delete(r);
  else for (const r of s) n.add(r);
  return n;
}
function nl(l, s, n = {}) {
  const r = l.filter((o) => !o.left);
  if (s.size) {
    const o = r.filter((i) => s.has(i.person.id));
    return { mode: "picked", rows: o, collected: o.filter((i) => i.status === "collected").length };
  }
  const p = r.filter((o) => o.status === "missing");
  return !p.length && n.fallbackAll ? { mode: "all", rows: r, collected: r.length } : { mode: "missing", rows: p, collected: 0 };
}
function ei(l, s) {
  const n = [];
  for (const r of l) {
    const p = s(r.speakerLabel), o = n.find((i) => i.name === p);
    o ? o.count += 1 : n.push({ name: p, count: 1 });
  }
  return n;
}
function ti(l, s, n) {
  return n ? l.filter((r) => s(r.speakerLabel) === n) : l;
}
function li(l) {
  return l.reduce((s, n) => s + Math.max(0, n.end - n.start), 0);
}
async function wt(l) {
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
function ni(l) {
  if (!l) return "";
  const s = window.electronAPI?.getPathForFile;
  try {
    return (s ? s(l) : l.path) || "";
  } catch {
    return "";
  }
}
function ai(l, s) {
  const n = $e.useNotificationStore(), r = t.t("这场会议是文字记录导入的，没有录音可以导出"), p = e.ref(!1), o = e.ref(/* @__PURE__ */ new Set()), i = e.ref(""), a = e.ref(!1), d = e.ref(""), c = e.ref(""), V = e.ref(null), g = e.computed(() => [...l().meeting.segments].sort((O, B) => O.start - B.start)), u = (O) => dt(l(), O), E = e.computed(() => ei(g.value, u)), b = e.computed(() => g.value.filter((O) => o.value.has(O.id))), v = e.computed(() => li(b.value));
  e.watch(() => l().meeting.segments.map((O) => O.id).join(","), () => {
    const O = new Set(l().meeting.segments.map((y) => y.id)), B = new Set([...o.value].filter((y) => O.has(y)));
    B.size !== o.value.size && (o.value = B);
  }), e.watch(() => l().meeting.id, () => {
    o.value = /* @__PURE__ */ new Set(), i.value = "", p.value = !1, V.value = null, c.value = "";
  });
  function k() {
    p.value = !p.value, p.value || (i.value = "");
  }
  function h(O) {
    const B = new Set(o.value);
    B.has(O) ? B.delete(O) : B.add(O), o.value = B;
  }
  function R(O) {
    const B = new Set(o.value);
    for (const y of O) B.add(y);
    o.value = B;
  }
  function L() {
    o.value = /* @__PURE__ */ new Set();
  }
  async function w(O, B) {
    if (!(!s() || d.value || !O.length)) {
      d.value = B, c.value = "";
      try {
        const y = await ae("meeting.exportClips", { id: l().meeting.id, segmentIds: O, withText: a.value });
        if (!y) return;
        V.value = y, n.success(t.t("已导出：{name}", { name: y.name }));
      } catch (y) {
        c.value = re.errorMessage(y), n.error(c.value);
      } finally {
        d.value = "";
      }
    }
  }
  return {
    noAudioText: r,
    picking: p,
    picked: o,
    speakerFilter: i,
    withText: a,
    busy: d,
    error: c,
    result: V,
    transcript: g,
    nameOf: u,
    speakers: E,
    selectedList: b,
    selectedSec: v,
    togglePicking: k,
    togglePick: h,
    selectAll: R,
    clearSelection: L,
    exportOne: (O) => w([O], O),
    exportSelected: () => w(b.value.map((O) => O.id), "many")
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
}, Mi = ["title", "data-test", "onClick"], Ai = { key: 2 }, ji = {
  key: 3,
  class: "mm-mini brand"
}, zi = ["title"], Li = ["title"], Fi = ["title", "data-test"], Pi = ["data-test"], Ui = { class: "ss-actions" }, Oi = ["disabled", "data-test", "onClick"], Ri = {
  key: 2,
  class: "mm-seg__text"
}, qi = {
  key: 3,
  class: "mm-seg__return"
}, Ki = ["placeholder", "data-test"], Hi = ["disabled", "data-test", "onClick"], Wi = {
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
}, Tc = ["data-test", "onClick"], Ic = ["data-test", "onClick"], Mc = ["data-test", "onClick"], Ac = ["data-test", "onClick"], jc = ["data-test", "onClick"], zc = {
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = $e.useNotificationStore(), o = Ae.useDialog(), i = e.ref("all"), a = e.ref(/* @__PURE__ */ new Set()), d = e.ref(/* @__PURE__ */ new Set()), c = e.ref(""), V = e.ref(""), g = e.ref(""), u = e.ref(""), E = e.ref(""), b = e.ref(!1), v = e.ref(!1), k = e.ref(""), h = e.computed(() => n.detail.meeting), R = e.computed(() => ve.value?.me?.person?.id), L = e.computed(() => new Map(h.value.segments.map((P) => [P.id, P]))), w = e.computed(() => sn(n.detail)), C = e.computed(() => [...h.value.segments].sort((P, te) => P.start - te.start)), M = e.computed(() => h.value.confirmations.find((P) => P.personId === R.value)), O = e.computed(() => h.value.segments.filter((P) => mt(n.detail, P.speakerLabel, R.value)).length), B = e.computed(() => on(n.detail, R.value, 2)), y = e.computed(() => {
      const P = w.value.map((te, Z) => ({ ...te, origIndex: Z }));
      return i.value !== "mine" ? P : P.map((te) => {
        const Z = te.segmentIds.filter((le) => z(le));
        return { ...te, segmentIds: Z, speakers: Z.length ? [j(Z[0])] : [] };
      }).filter((te) => te.segmentIds.length > 0);
    }), N = e.computed(() => i.value === "mine" ? C.value.filter((P) => z(P.id)) : C.value), $ = e.computed(() => U.picking && U.speakerFilter && i.value === "all" ? ti(N.value, (P) => dt(n.detail, P), U.speakerFilter) : N.value), A = e.computed(() => h.value.segments.filter((P) => P.originalText !== void 0 && P.originalText !== P.text).length), K = e.ref(!1), Y = e.computed(() => h.value.status === "pending_review" && n.detail.my.isHost && n.detail.projectStatus === "active"), G = e.computed(() => n.detail.my.isHost && n.detail.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review"].includes(h.value.status)), I = ["finalized", "ended", "pending_owner", "plan_confirm", "dispatched"], _ = e.computed(() => I.includes(h.value.status)), Q = e.computed(() => _.value && n.detail.my.isHost && n.detail.projectStatus === "active"), oe = e.computed(() => h.value.files.some((P) => (P.kind === "audio" || P.kind === "video") && !!P.path)), U = e.reactive(ai(() => n.detail, () => oe.value)), q = e.computed(() => {
      if (i.value === "mine")
        return h.value.status === "pending_confirm" ? t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情，点「修改」编辑", { n: O.value }) : t.t("仅显示你的 {n} 段发言 · 可展开紧邻前情", { n: O.value });
      const P = (h.value.topics || []).length, te = n.view === "speeches" ? t.t("按时间顺序 · 共 {n} 段", { n: h.value.segments.length }) : P ? t.t("AI 整理 · {n} 个议题", { n: P }) : t.t("AI 整理");
      return Y.value ? `${te} · ${t.t("悬停段落可修改、退回或改发言人")}` : h.value.status === "pending_confirm" && n.detail.my.isHost ? `${te} · ${t.t("悬停段落可补全文字或改发言人")}` : h.value.status === "pending_confirm" && M.value ? `${te} · ${t.t("悬停本人发言可补全、修改，或标「这段不是我」")}` : G.value ? `${te} · ${t.t("发言人认错了：悬停段落可改发言人")}` : Q.value ? `${te} · ${t.t("纪要已定稿；发现错字可悬停段落修改")}` : _.value ? `${te} · ${t.t("纪要已定稿")}` : te;
    });
    function W(P) {
      return L.value.get(P)?.speakerLabel || "";
    }
    function j(P) {
      return dt(n.detail, W(P));
    }
    function ne(P) {
      return nn(n.detail, W(P));
    }
    const f = e.computed(() => n.detail.projectStatus === "active");
    function ee(P) {
      return f.value && h.value.status === "pending_confirm" && !!M.value && z(P);
    }
    function H(P) {
      const te = L.value.get(P)?.disputed;
      return !!te && te.by === R.value;
    }
    function ce(P) {
      return G.value && !!L.value.get(P)?.disputed;
    }
    function X(P) {
      return me(P) || ye(P) || G.value || ee(P) || ce(P);
    }
    function z(P) {
      return mt(n.detail, W(P), R.value);
    }
    function T(P) {
      return B.value.get(P) || [];
    }
    function J(P) {
      return d.value.has(P);
    }
    function se(P) {
      const te = new Set(d.value);
      te.has(P) ? te.delete(P) : te.add(P), d.value = te;
    }
    function me(P) {
      return Y.value || Q.value ? !0 : h.value.status !== "pending_confirm" || n.detail.projectStatus !== "active" ? !1 : n.detail.my.isHost || z(P);
    }
    function ye(P) {
      if (!Y.value) return !1;
      const te = nt(h.value, W(P));
      return !!te && h.value.confirmations.some((Z) => Z.personId === te);
    }
    function he(P) {
      return {
        class: ["mm-seg", {
          own: z(P),
          hoverable: X(P),
          hl: n.anchor === P,
          picking: n.view === "speeches" && U.picking,
          picked: n.view === "speeches" && U.picked.has(P),
          editing: c.value === P || g.value === P || E.value === P,
          ignored: ln(h.value, W(P)),
          disputed: !!L.value.get(P)?.disputed
        }],
        "data-seg": P,
        "data-test": `mm-seg-${P}`
      };
    }
    function Ne(P) {
      return a.value.has(P);
    }
    function Se(P) {
      const te = new Set(a.value);
      te.has(P) ? te.delete(P) : te.add(P), a.value = te;
    }
    const pe = e.ref(""), we = e.ref(""), De = /* @__PURE__ */ new Map();
    let Ve = null, Te = 0, m = !1;
    function S() {
      Te++, Ve?.pause(), pe.value = "", we.value = "";
    }
    function D(P) {
      return we.value === P ? "ri-loader-4-line spin" : pe.value === P ? "ri-pause-fill" : "ri-play-fill";
    }
    async function de(P) {
      if (pe.value === P && Ve) {
        S();
        return;
      }
      S();
      const te = Te;
      we.value = P, k.value = "";
      try {
        const Z = L.value.get(P), le = `${h.value.id}:${P}:${Z ? `${Z.start}:${Z.end}` : ""}`;
        let be = De.get(le);
        if (!be) {
          const Al = await ae("meeting.segment.audio", { id: h.value.id, segmentId: P });
          if (m || te !== Te) return;
          if (be = Al?.dataUrl || "", !be) throw new Error(t.t("这段没有可播放的原声"));
          De.size >= 30 && De.delete(De.keys().next().value), De.set(le, be);
        }
        if (m || te !== Te) return;
        if (Ve || (Ve = new Audio(), Ve.onended = () => {
          pe.value = "";
        }), Ve.src = be, await Ve.play(), m || te !== Te) {
          Ve.pause();
          return;
        }
        pe.value = P;
      } catch (Z) {
        !m && te === Te && (k.value = re.errorMessage(Z));
      } finally {
        !m && te === Te && (we.value = "");
      }
    }
    e.onBeforeUnmount(() => {
      m = !0, S(), Ve = null;
    }), e.watch(
      [() => h.value.id, () => h.value.status, () => R.value || "", () => n.detail.my.isHost, () => M.value?.status || "", () => O.value > 0],
      ([P, te, Z], le) => {
        i.value = n.view === "speeches" && an(n.detail, R.value) ? "mine" : "all", !le || le[0] !== P || le[2] !== Z ? (d.value = /* @__PURE__ */ new Set(), c.value = "", g.value = "", E.value = "", le && le[0] !== P && S()) : le[1] !== te && (c.value = "", g.value = "", E.value = "");
      },
      { immediate: !0 }
    ), e.watch([() => y.value.map((P) => P.id).join("|"), i], () => {
      if (i.value === "mine") {
        a.value = new Set(y.value.map((Z) => Z.id));
        return;
      }
      const P = y.value[0]?.id, te = new Set([...a.value].filter((Z) => y.value.some((le) => le.id === Z)));
      !te.size && P && te.add(P), a.value = te;
    }, { immediate: !0 }), e.watch([() => n.anchor, () => n.anchorSeq], async () => {
      const P = n.anchor;
      if (!P || !L.value.has(P)) return;
      i.value === "mine" && !z(P) && (i.value = "all");
      const te = y.value.find((be) => be.segmentIds.includes(P));
      te && !a.value.has(te.id) && (a.value = /* @__PURE__ */ new Set([...a.value, te.id])), await e.nextTick();
      const Z = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(P) : P.replace(/["\\]/g, "\\$&");
      document.querySelector(`[data-seg="${Z}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, { immediate: !0 });
    async function ke() {
      if (!v.value) {
        v.value = !0, k.value = "";
        try {
          const P = await ae("meeting.exportAudio", { id: h.value.id });
          P && p.success(t.t("已导出：{name}", { name: P.name }));
        } catch (P) {
          k.value = re.errorMessage(P), p.error(re.errorMessage(P));
        } finally {
          v.value = !1;
        }
      }
    }
    function Ce(P) {
      c.value = "", g.value = "", E.value = P;
    }
    function F(P) {
      E.value = "", P && r("changed");
    }
    function x(P) {
      E.value = "", g.value = "", c.value = P, V.value = L.value.get(P)?.text || "";
    }
    function ie(P) {
      c.value = "", E.value = "", g.value = P, u.value = "";
    }
    async function ge(P) {
      const te = V.value.trim();
      if (!(!te || b.value)) {
        b.value = !0, k.value = "";
        try {
          await ae("meeting.segment.edit", { id: h.value.id, segmentId: P, text: te }), c.value = "", r("changed");
        } catch (Z) {
          k.value = re.errorMessage(Z);
        } finally {
          b.value = !1;
        }
      }
    }
    async function Ee(P) {
      if (b.value) return;
      const te = H(P);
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
      b.value = !0, k.value = "";
      try {
        await ae("meeting.segment.dispute", { id: h.value.id, segmentId: P, ...te ? { withdraw: !0 } : { note: Z } }), p.success(te ? t.t("已撤回") : t.t("已退回主持人处理")), r("changed");
      } catch (le) {
        k.value = re.errorMessage(le);
      } finally {
        b.value = !1;
      }
    }
    async function We(P) {
      if (b.value) return;
      const te = nt(h.value, W(P)), Z = te && n.detail.names[te]?.name || "";
      if (await Oe(t.t("核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。", { name: Z }))) {
        b.value = !0, k.value = "";
        try {
          await ae("meeting.segment.dispute.keep", { id: h.value.id, segmentId: P }), r("changed");
        } catch (le) {
          k.value = re.errorMessage(le);
        } finally {
          b.value = !1;
        }
      }
    }
    async function pt(P) {
      const te = nt(h.value, W(P));
      if (!te || b.value) return;
      const Z = n.detail.names[te]?.name || "";
      if (await Oe(t.t("把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。", { name: Z }))) {
        b.value = !0, k.value = "";
        try {
          await ae("meeting.review.return", { id: h.value.id, personId: te, note: u.value.trim() }), g.value = "", r("changed");
        } catch (le) {
          k.value = re.errorMessage(le);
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
      e.createElementVNode("div", si, [
        l.view === "speeches" && O.value > 0 ? (e.openBlock(), e.createElementBlock("div", ri, [
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: i.value === "mine" }),
            "aria-selected": i.value === "mine",
            "data-test": "mm-minutes-mine",
            onClick: te[0] || (te[0] = (Z) => i.value = "mine")
          }, e.toDisplayString(P.$t("我的发言 {n}", { n: O.value })), 11, ii),
          e.createElementVNode("button", {
            type: "button",
            role: "tab",
            class: e.normalizeClass({ on: i.value === "all" }),
            "aria-selected": i.value === "all",
            "data-test": "mm-minutes-all",
            onClick: te[1] || (te[1] = (Z) => i.value = "all")
          }, e.toDisplayString(P.$t("全部发言")), 11, ci)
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
        l.view === "speeches" && h.value.segments.length ? (e.openBlock(), e.createElementBlock(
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
            ], 8, mi)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "label",
              {
                class: e.normalizeClass(["mm-min__check", { off: !oe.value }])
              },
              [
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": te[3] || (te[3] = (Z) => U.withText = Z),
                  type: "checkbox",
                  disabled: !oe.value,
                  "data-test": "mm-clip-with-text"
                }, null, 8, ui), [
                  [e.vModelCheckbox, U.withText]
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
              class: e.normalizeClass(["ss-btn sm", { on: U.picking }]),
              disabled: !oe.value,
              title: oe.value ? "" : U.noAudioText,
              "data-test": "mm-clip-select-toggle",
              onClick: te[4] || (te[4] = (Z) => U.togglePicking())
            }, [
              te[17] || (te[17] = e.createElementVNode(
                "i",
                { class: "ri-checkbox-multiple-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(U.picking ? P.$t("退出选择") : P.$t("选择发言导出")),
                1
                /* TEXT */
              )
            ], 10, pi),
            oe.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn sm",
              disabled: v.value,
              "data-test": "mm-minutes-export-audio",
              onClick: ke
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
                e.toDisplayString(P.$t("导出录音")),
                1
                /* TEXT */
              )
            ], 8, vi)) : e.createCommentVNode("v-if", !0)
          ],
          64
          /* STABLE_FRAGMENT */
        )) : e.createCommentVNode("v-if", !0)
      ]),
      l.view === "speeches" && h.value.segments.length ? (e.openBlock(), e.createElementBlock(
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
              e.toDisplayString(U.noAudioText),
              1
              /* TEXT */
            )
          ])),
          U.picking ? (e.openBlock(), e.createElementBlock("div", gi, [
            i.value === "all" ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
              key: 0,
              "onUpdate:modelValue": te[5] || (te[5] = (Z) => U.speakerFilter = Z),
              class: "mm-min__sel",
              "aria-label": P.$t("按发言人筛选"),
              "data-test": "mm-clip-speaker"
            }, [
              e.createElementVNode(
                "option",
                fi,
                e.toDisplayString(P.$t("全部发言人（{n} 段）", { n: U.transcript.length })),
                1
                /* TEXT */
              ),
              (e.openBlock(!0), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(U.speakers, (Z) => (e.openBlock(), e.createElementBlock("option", {
                  key: Z.name,
                  value: Z.name
                }, e.toDisplayString(P.$t("{name}（{n} 段）", { name: Z.name, n: Z.count })), 9, $i))),
                128
                /* KEYED_FRAGMENT */
              ))
            ], 8, yi)), [
              [e.vModelSelect, U.speakerFilter]
            ]) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm",
              disabled: !$.value.length,
              "data-test": "mm-clip-all",
              onClick: te[6] || (te[6] = (Z) => U.selectAll($.value.map((le) => le.id)))
            }, e.toDisplayString(U.speakerFilter && i.value === "all" ? P.$t("全选 {name} 的 {n} 段", { name: U.speakerFilter, n: $.value.length }) : P.$t("全选 {n} 段", { n: $.value.length })), 9, Ni),
            e.createElementVNode(
              "span",
              Vi,
              e.toDisplayString(P.$t("已选 {n} 段 · 共 {t}", { n: U.selectedList.length, t: e.unref(je)(U.selectedSec) })),
              1
              /* TEXT */
            ),
            U.selectedList.length ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 1,
                type: "button",
                class: "ss-link",
                "data-test": "mm-clip-clear",
                onClick: te[7] || (te[7] = (Z) => U.clearSelection())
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
              disabled: !U.selectedList.length || !!U.busy || !oe.value,
              "data-test": "mm-clip-export",
              onClick: te[8] || (te[8] = (Z) => U.exportSelected())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(U.busy === "many" ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createTextVNode(
                e.toDisplayString(P.$t("导出所选 {n} 段", { n: U.selectedList.length })),
                1
                /* TEXT */
              )
            ], 8, Ei)
          ])) : e.createCommentVNode("v-if", !0),
          U.result ? (e.openBlock(), e.createElementBlock(
            "p",
            {
              key: 2,
              class: e.normalizeClass(["ss-note", U.result.note ? "warn" : "ok"]),
              "data-test": "mm-clip-result"
            },
            [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(U.result.note ? "ri-alert-line" : "ri-checkbox-circle-line")
                },
                null,
                2
                /* CLASS */
              ),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(P.$t("已导出 {name}（{n} 段，时长 {t}）", { name: U.result.name, n: U.result.segments, t: e.unref(je)(U.result.durationSec) })),
                  1
                  /* TEXT */
                ),
                U.result.textName ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(P.$t("，文字：{name}", { name: U.result.textName })),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              U.result.note ? (e.openBlock(), e.createElementBlock(
                "small",
                bi,
                e.toDisplayString(U.result.note),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ],
            2
            /* CLASS */
          )) : e.createCommentVNode("v-if", !0),
          U.error ? (e.openBlock(), e.createElementBlock("p", hi, [
            te[21] || (te[21] = e.createElementVNode(
              "i",
              { class: "ri-error-warning-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(U.error),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      h.value.segments.length ? l.view === "topics" ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 纪要内容：按议题（全部发言） "),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(y.value, (Z) => (e.openBlock(), e.createElementBlock("div", {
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
                  e.toDisplayString(Z.id === "__rest" ? Z.title : P.$t("议题{n} · {title}", { n: e.unref(Ql)(Z.origIndex), title: Z.title })),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("small", null, [
                  e.createTextVNode(
                    e.toDisplayString(P.$t("{n} 段", { n: Z.segmentIds.length })),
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
                              style: e.normalizeStyle({ background: e.unref(fe)(j(le)).color })
                            },
                            e.toDisplayString(e.unref(fe)(j(le)).text),
                            5
                            /* TEXT, STYLE */
                          ),
                          e.createElementVNode("div", Di, [
                            e.createElementVNode("div", Ci, [
                              e.createElementVNode(
                                "span",
                                Ti,
                                e.toDisplayString(j(le)),
                                1
                                /* TEXT */
                              ),
                              ne(le) ? (e.openBlock(), e.createElementBlock(
                                "span",
                                Ii,
                                e.toDisplayString(ne(le)),
                                1
                                /* TEXT */
                              )) : e.createCommentVNode("v-if", !0),
                              oe.value ? (e.openBlock(), e.createElementBlock("button", {
                                key: 1,
                                type: "button",
                                class: e.normalizeClass(["mm-play", { on: pe.value === le }]),
                                title: pe.value === le ? P.$t("暂停") : P.$t("播放这段原声"),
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
                                  e.toDisplayString(e.unref(je)(L.value.get(le).start)),
                                  1
                                  /* TEXT */
                                )
                              ], 10, Mi)) : (e.openBlock(), e.createElementBlock(
                                "time",
                                Ai,
                                e.toDisplayString(e.unref(je)(L.value.get(le).start)),
                                1
                                /* TEXT */
                              )),
                              z(le) ? (e.openBlock(), e.createElementBlock(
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
                              }, e.toDisplayString(P.$t("已修改")), 9, zi)) : e.createCommentVNode("v-if", !0),
                              L.value.get(le).originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                                key: 5,
                                class: "mm-mini",
                                title: P.$t("识别时是 {l}", { l: L.value.get(le).originalSpeakerLabel })
                              }, e.toDisplayString(P.$t("已改发言人")), 9, Li)) : e.createCommentVNode("v-if", !0),
                              L.value.get(le).disputed ? (e.openBlock(), e.createElementBlock("span", {
                                key: 6,
                                class: "mm-mini warn",
                                title: L.value.get(le).disputed.note || "",
                                "data-test": `mm-seg-disputed-${le}`
                              }, e.toDisplayString(P.$t("发言人说不是本人")), 9, Fi)) : e.createCommentVNode("v-if", !0)
                            ]),
                            E.value === le && G.value ? (e.openBlock(), e.createBlock(xt, {
                              key: 0,
                              detail: l.detail,
                              "segment-id": le,
                              onDone: F
                            }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                            c.value === le && me(le) ? (e.openBlock(), e.createElementBlock(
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
                                    disabled: b.value || !V.value.trim(),
                                    "data-test": `mm-seg-save-${le}`,
                                    onClick: (be) => ge(le)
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
                                  ], 8, Oi),
                                  e.createElementVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: te[10] || (te[10] = (be) => c.value = "")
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
                              Ri,
                              e.toDisplayString(L.value.get(le).text),
                              1
                              /* TEXT */
                            )),
                            g.value === le && ye(le) ? (e.openBlock(), e.createElementBlock("div", qi, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": te[11] || (te[11] = (be) => u.value = be),
                                type: "text",
                                placeholder: P.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                                "data-test": `mm-seg-return-note-${le}`
                              }, null, 8, Ki), [
                                [e.vModelText, u.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm danger",
                                disabled: b.value,
                                "data-test": `mm-seg-return-ok-${le}`,
                                onClick: (be) => pt(le)
                              }, e.toDisplayString(P.$t("确认退回")), 9, Hi),
                              e.createElementVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "ss-link",
                                  onClick: te[12] || (te[12] = (be) => g.value = "")
                                },
                                e.toDisplayString(P.$t("取消")),
                                1
                                /* TEXT */
                              )
                            ])) : e.createCommentVNode("v-if", !0)
                          ]),
                          c.value !== le && g.value !== le && E.value !== le && X(le) ? (e.openBlock(), e.createElementBlock("div", Wi, [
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
                                e.toDisplayString(P.$t("确认就是本人")),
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
                                e.toDisplayString(P.$t("修改")),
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
                            ], 8, Qi)) : e.createCommentVNode("v-if", !0),
                            ye(le) ? (e.openBlock(), e.createElementBlock("button", {
                              key: 4,
                              type: "button",
                              class: "mm-op danger",
                              "data-test": `mm-seg-return-${le}`,
                              onClick: (be) => ie(le)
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
            ], 10, Bi))),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : $.value.length ? (e.openBlock(), e.createElementBlock("div", xi, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList($.value, (Z) => (e.openBlock(), e.createElementBlock(
            e.Fragment,
            {
              key: Z.id
            },
            [
              i.value === "mine" && T(Z.id).length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-ctx",
                "data-test": `mm-ctx-${Z.id}`
              }, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-ctx__btn",
                  "aria-expanded": J(Z.id),
                  "data-test": `mm-ctx-toggle-${Z.id}`,
                  onClick: (le) => se(Z.id)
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
                    e.toDisplayString(J(Z.id) ? P.$t("收起前情（{n} 条上文）", { n: T(Z.id).length }) : P.$t("展开前情（{n} 条上文）", { n: T(Z.id).length })),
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
                          style: e.normalizeStyle({ background: e.unref(fe)(j(le.id)).color })
                        },
                        e.toDisplayString(e.unref(fe)(j(le.id)).text),
                        5
                        /* TEXT, STYLE */
                      ),
                      e.createElementVNode("div", ac, [
                        e.createElementVNode("div", oc, [
                          e.createElementVNode(
                            "span",
                            sc,
                            e.toDisplayString(j(le.id)),
                            1
                            /* TEXT */
                          ),
                          oe.value ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: e.normalizeClass(["mm-play", { on: pe.value === le.id }]),
                            title: pe.value === le.id ? P.$t("暂停") : P.$t("播放这段原声"),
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
                              e.toDisplayString(e.unref(je)(le.start)),
                              1
                              /* TEXT */
                            )
                          ], 10, rc)) : (e.openBlock(), e.createElementBlock(
                            "time",
                            ic,
                            e.toDisplayString(e.unref(je)(le.start)),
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
                  U.picking ? (e.openBlock(), e.createElementBlock("input", {
                    key: 0,
                    type: "checkbox",
                    class: "mm-seg__pick",
                    checked: U.picked.has(Z.id),
                    "aria-label": P.$t("选择这段发言"),
                    "data-test": `mm-clip-pick-${Z.id}`,
                    onChange: (le) => U.togglePick(Z.id)
                  }, null, 40, dc)) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode(
                    "span",
                    {
                      class: "mm-av",
                      style: e.normalizeStyle({ background: e.unref(fe)(j(Z.id)).color })
                    },
                    e.toDisplayString(e.unref(fe)(j(Z.id)).text),
                    5
                    /* TEXT, STYLE */
                  ),
                  e.createElementVNode("div", mc, [
                    e.createElementVNode("div", uc, [
                      e.createElementVNode(
                        "span",
                        pc,
                        e.toDisplayString(j(Z.id)),
                        1
                        /* TEXT */
                      ),
                      ne(Z.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        vc,
                        e.toDisplayString(ne(Z.id)),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      oe.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 1,
                        type: "button",
                        class: e.normalizeClass(["mm-play", { on: pe.value === Z.id }]),
                        title: pe.value === Z.id ? P.$t("暂停") : P.$t("播放这段原声"),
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
                          e.toDisplayString(e.unref(je)(Z.start)),
                          1
                          /* TEXT */
                        )
                      ], 10, kc)) : (e.openBlock(), e.createElementBlock(
                        "time",
                        gc,
                        e.toDisplayString(e.unref(je)(Z.start)),
                        1
                        /* TEXT */
                      )),
                      z(Z.id) ? (e.openBlock(), e.createElementBlock(
                        "span",
                        yc,
                        e.toDisplayString(P.$t("本人")),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      Z.originalText !== void 0 && Z.originalText !== Z.text ? (e.openBlock(), e.createElementBlock("span", {
                        key: 4,
                        class: "mm-mini",
                        title: P.$t("原文：{t}", { t: Z.originalText || "" })
                      }, e.toDisplayString(P.$t("已修改")), 9, fc)) : e.createCommentVNode("v-if", !0),
                      Z.originalSpeakerLabel !== void 0 ? (e.openBlock(), e.createElementBlock("span", {
                        key: 5,
                        class: "mm-mini",
                        title: P.$t("识别时是 {l}", { l: Z.originalSpeakerLabel })
                      }, e.toDisplayString(P.$t("已改发言人")), 9, $c)) : e.createCommentVNode("v-if", !0),
                      Z.disputed ? (e.openBlock(), e.createElementBlock("span", {
                        key: 6,
                        class: "mm-mini warn",
                        title: Z.disputed.note || "",
                        "data-test": `mm-seg-disputed-${Z.id}`
                      }, e.toDisplayString(P.$t("发言人说不是本人")), 9, Nc)) : e.createCommentVNode("v-if", !0),
                      oe.value ? (e.openBlock(), e.createElementBlock("button", {
                        key: 7,
                        type: "button",
                        class: "mm-clipone",
                        disabled: !!U.busy,
                        title: P.$t("导出这段时间的录音（{a} - {b}）", { a: e.unref(je)(Z.start), b: e.unref(je)(Z.end) }),
                        "data-test": `mm-clip-one-${Z.id}`,
                        onClick: (le) => U.exportOne(Z.id)
                      }, [
                        e.createElementVNode(
                          "i",
                          {
                            class: e.normalizeClass(U.busy === Z.id ? "ri-loader-4-line spin" : "ri-scissors-cut-line")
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
                    E.value === Z.id && G.value ? (e.openBlock(), e.createBlock(xt, {
                      key: 0,
                      detail: l.detail,
                      "segment-id": Z.id,
                      onDone: F
                    }, null, 8, ["detail", "segment-id"])) : e.createCommentVNode("v-if", !0),
                    c.value === Z.id && me(Z.id) ? (e.openBlock(), e.createElementBlock(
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
                            disabled: b.value || !V.value.trim(),
                            "data-test": `mm-seg-save-${Z.id}`,
                            onClick: (le) => ge(Z.id)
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
                          ], 8, hc),
                          e.createElementVNode(
                            "button",
                            {
                              type: "button",
                              class: "ss-link",
                              onClick: te[14] || (te[14] = (le) => c.value = "")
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
                      _c,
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
                    ], 8, Bc)) : e.createCommentVNode("v-if", !0),
                    g.value === Z.id && ye(Z.id) ? (e.openBlock(), e.createElementBlock("div", Sc, [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": te[15] || (te[15] = (le) => u.value = le),
                        type: "text",
                        placeholder: P.$t("退回原因（发言人会看到），例如：这段数字需要核实"),
                        "data-test": `mm-seg-return-note-${Z.id}`
                      }, null, 8, wc), [
                        [e.vModelText, u.value]
                      ]),
                      e.createElementVNode("button", {
                        type: "button",
                        class: "ss-btn sm danger",
                        disabled: b.value,
                        "data-test": `mm-seg-return-ok-${Z.id}`,
                        onClick: (le) => pt(Z.id)
                      }, e.toDisplayString(P.$t("确认退回")), 9, Dc),
                      e.createElementVNode(
                        "button",
                        {
                          type: "button",
                          class: "ss-link",
                          onClick: te[16] || (te[16] = (le) => g.value = "")
                        },
                        e.toDisplayString(P.$t("取消")),
                        1
                        /* TEXT */
                      )
                    ])) : e.createCommentVNode("v-if", !0)
                  ]),
                  c.value !== Z.id && g.value !== Z.id && E.value !== Z.id && X(Z.id) ? (e.openBlock(), e.createElementBlock("div", Cc, [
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
                        e.toDisplayString(P.$t("确认就是本人")),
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
                        e.toDisplayString(P.$t("改发言人")),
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
                        e.toDisplayString(P.$t("修改")),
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
                    ], 8, Ac)) : e.createCommentVNode("v-if", !0),
                    ye(Z.id) ? (e.openBlock(), e.createElementBlock("button", {
                      key: 4,
                      type: "button",
                      class: "mm-op danger",
                      "data-test": `mm-seg-return-${Z.id}`,
                      onClick: (le) => ie(Z.id)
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
            e.toDisplayString(P.$t("{name} 没有发言", { name: U.speakerFilter })),
            1
            /* TEXT */
          )
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        _i,
        e.toDisplayString(P.$t("还没有纪要内容：上传会议文件、处理完成后在这里按议题整理")),
        1
        /* TEXT */
      )),
      k.value ? (e.openBlock(), e.createElementBlock("p", zc, [
        te[28] || (te[28] = e.createElementVNode(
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
}, Kc = ["disabled"], Hc = {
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = $e.useNotificationStore(), o = e.ref({ depts: [], people: [] }), i = e.ref([]), a = e.ref(""), d = e.ref(!1), c = e.ref(!1), V = e.ref(!1), g = e.ref([]), u = e.ref(""), E = e.ref(""), b = Et(Date.now()), v = e.computed(() => n.detail.meeting), k = e.computed(() => v.value.plan), h = e.computed(() => v.value.status === "plan_confirm" && n.detail.my.isPlanOwner), R = e.computed(() => n.detail.my.isHost && (v.value.status === "pending_owner" || v.value.status === "plan_confirm"));
    function L(U) {
      return n.detail.names[U]?.name || o.value.people.find((q) => q.id === U)?.name || U;
    }
    function w(U) {
      return o.value.depts.find((q) => q.id === U)?.name || U || "-";
    }
    function C(U) {
      const q = o.value.depts.find((j) => j.id === U)?.leaderIds?.[0], W = q ? o.value.people.find((j) => j.id === q) : void 0;
      return W && !W.left ? W.name : "";
    }
    function M(U) {
      return U ? o.value.people.filter((q) => q.deptId === U && !q.left).map((q) => q.id) : [];
    }
    function O(U) {
      return U.assigneeId ? L(U.assigneeId) : C(U.deptId);
    }
    function B(U, q) {
      q ? U.assigneeId = q : delete U.assigneeId, d.value = !0;
    }
    function y(U) {
      return U ? v.value.decisions.findIndex((q) => q.id === U) + 1 : 0;
    }
    function N() {
      i.value = (k.value?.items || []).map((U) => ({ ...U })), a.value = k.value?.summary || "", d.value = !1, c.value = !1, V.value = !1;
    }
    e.watch(k, () => {
      d.value || N();
    }, { immediate: !0, deep: !0 });
    const $ = e.computed(() => {
      const U = k.value;
      return U ? U.ownerIds?.length ? U.ownerIds : U.ownerId ? [U.ownerId] : [] : [];
    }), A = e.computed(() => $.value.map((U) => L(U)).filter(Boolean).join(t.t("、"))), K = e.computed(() => g.value.length === $.value.length && g.value.every((U) => $.value.includes(U)));
    e.watch(() => $.value.join(","), () => {
      g.value = [...$.value];
    }, { immediate: !0 });
    const Y = e.computed(() => {
      const U = [];
      return i.value.length || U.push(t.t("至少保留一项任务")), i.value.forEach((q, W) => {
        const j = W + 1;
        q.deptId || U.push(t.t("第 {n} 项没有选责任部门", { n: j })), q.title.trim() || U.push(t.t("第 {n} 项没有填执行事项", { n: j })), /^\d{4}-\d{2}-\d{2}$/.test(q.due || "") || U.push(t.t("第 {n} 项没有设完成时间", { n: j })), q.deptId && !q.assigneeId && o.value.depts.length && !C(q.deptId) && U.push(t.t("第 {n} 项的部门没有负责人，请在「下发给」里选人", { n: j }));
      }), U;
    });
    function G() {
      i.value.push({ id: `new-${Date.now().toString(36)}-${i.value.length}`, deptId: "", title: "", standard: "", due: "" }), d.value = !0;
    }
    function I(U) {
      i.value.splice(U, 1), d.value = !0;
    }
    async function _() {
      if (!(!g.value.length || u.value)) {
        u.value = "owner", E.value = "";
        try {
          const U = [...g.value];
          await ae("meeting.plan.owner", { id: v.value.id, ownerIds: U }), p.success(t.t("已指定 {name} 为任务负责人，已通知确认方案", { name: U.map((q) => L(q)).join(t.t("、")) })), r("changed");
        } catch (U) {
          E.value = re.errorMessage(U);
        } finally {
          u.value = "";
        }
      }
    }
    async function Q(U = !1) {
      if (V.value = !0, Y.value.length)
        return E.value = t.t("还有没填完的任务，先补齐再保存"), !1;
      u.value = "save", E.value = "";
      try {
        return await ae("meeting.plan.save", { id: v.value.id, items: i.value.map((q) => ({ ...q, title: q.title.trim(), standard: q.standard.trim() })), summary: a.value }), d.value = !1, c.value = !1, U || p.success(t.t("方案已保存")), r("changed"), !0;
      } catch (q) {
        return E.value = re.errorMessage(q), !1;
      } finally {
        u.value = "";
      }
    }
    async function oe() {
      if (V.value = !0, Y.value.length) {
        E.value = t.t("还有没填完的任务，先补齐再确认");
        return;
      }
      if (await Oe(t.t("确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？", { n: i.value.length })) && !(d.value && !await Q(!0))) {
        u.value = "confirm", E.value = "";
        try {
          await ae("meeting.plan.confirm", { id: v.value.id }), p.success(t.t("方案已确认，任务已下发")), r("changed");
        } catch (U) {
          E.value = re.errorMessage(U);
        } finally {
          u.value = "";
        }
      }
    }
    return e.onMounted(async () => {
      try {
        o.value = await Je();
      } catch (U) {
        E.value = re.errorMessage(U);
      }
    }), (U, q) => (e.openBlock(), e.createElementBlock("section", Fc, [
      k.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("header", Uc, [
            e.createElementVNode(
              "h4",
              null,
              e.toDisplayString(U.$t("AI 执行方案")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Oc,
              e.toDisplayString(U.$t("生成于 {t}", { t: e.unref(Pe)(k.value.generatedAt) })),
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
                class: e.normalizeClass(["ss-chip", $.value.length ? "brand" : "warn"]),
                "data-test": "mm-plan-owner-chip"
              },
              e.toDisplayString($.value.length ? U.$t("任务负责人：{name}", { name: A.value }) : U.$t("还没有指定任务负责人")),
              3
              /* TEXT, CLASS */
            ),
            k.value.confirmedAt ? (e.openBlock(), e.createElementBlock(
              "span",
              Rc,
              e.toDisplayString(U.$t("{t} 已确认", { t: e.unref(Pe)(k.value.confirmedAt) })),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.createCommentVNode(" 主持人指定任务负责人 "),
          R.value ? (e.openBlock(), e.createElementBlock("div", qc, [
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
              e.toDisplayString(v.value.status === "pending_owner" ? U.$t("指定任务负责人（可多选）：其中任何一位都能确认方案，确认后按部门下发给各部门负责人") : U.$t("更换任务负责人（可多选）")),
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
              "aria-label": U.$t("任务负责人"),
              "data-test": "mm-plan-owner-select"
            }, null, 8, ["values", "people", "aria-label"]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn sm primary",
              disabled: !g.value.length || K.value || !!u.value,
              "data-test": "mm-plan-owner-save",
              onClick: _
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(u.value === "owner" ? "ri-loader-4-line spin" : "ri-check-line")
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
            ], 8, Kc)
          ])) : v.value.status === "pending_owner" ? (e.openBlock(), e.createElementBlock("p", Hc, [
            q[11] || (q[11] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(U.$t("等待主持人 {name} 指定任务负责人", { name: L(v.value.hostId) })),
              1
              /* TEXT */
            )
          ])) : v.value.status === "plan_confirm" && !l.detail.my.isPlanOwner ? (e.openBlock(), e.createElementBlock("p", Wc, [
            q[12] || (q[12] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(U.$t("等待任务负责人 {name} 确认方案", { name: A.value })),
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
                e.toDisplayString(U.$t("方案概述")),
                1
                /* TEXT */
              ),
              h.value && !c.value ? (e.openBlock(), e.createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: "ss-link",
                  onClick: q[1] || (q[1] = (W) => c.value = !0)
                },
                e.toDisplayString(U.$t("编辑")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            c.value ? e.withDirectives((e.openBlock(), e.createElementBlock(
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
              e.toDisplayString(U.$t("（没有概述）")),
              1
              /* TEXT */
            ))
          ]),
          e.createCommentVNode(" 任务清单 "),
          e.createElementVNode("div", Xc, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(U.$t("任务清单 · {n} 项", { n: i.value.length })),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Zc,
              e.toDisplayString(U.$t("每项一个责任部门；「下发给」默认是该部门在通讯录里的第一位负责人，可以改成任何人")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("div", xc, [
            e.createElementVNode(
              "table",
              {
                class: e.normalizeClass(["ss-table mm-plan__table", { edit: h.value }])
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
                  h.value ? (e.openBlock(), e.createElementBlock("col", ed)) : e.createCommentVNode("v-if", !0)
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
                    h.value ? (e.openBlock(), e.createElementBlock("th", td)) : e.createCommentVNode("v-if", !0)
                  ])
                ]),
                e.createElementVNode("tbody", null, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value, (W, j) => (e.openBlock(), e.createElementBlock("tr", {
                      key: W.id,
                      "data-test": `mm-plan-item-${j}`
                    }, [
                      e.createElementVNode(
                        "td",
                        nd,
                        e.toDisplayString(j + 1),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", null, [
                        h.value ? e.withDirectives((e.openBlock(), e.createElementBlock("select", {
                          key: 0,
                          "onUpdate:modelValue": (ne) => W.deptId = ne,
                          onChange: q[4] || (q[4] = (ne) => d.value = !0)
                        }, [
                          e.createElementVNode(
                            "option",
                            od,
                            e.toDisplayString(U.$t("选择部门")),
                            1
                            /* TEXT */
                          ),
                          (e.openBlock(!0), e.createElementBlock(
                            e.Fragment,
                            null,
                            e.renderList(o.value.depts, (ne) => (e.openBlock(), e.createElementBlock("option", {
                              key: ne.id,
                              value: ne.id
                            }, e.toDisplayString(ne.name), 9, sd))),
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
                        h.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (ne) => W.title = ne,
                          type: "text",
                          class: "wide",
                          placeholder: U.$t("执行事项"),
                          onInput: q[5] || (q[5] = (ne) => d.value = !0)
                        }, null, 40, cd)), [
                          [e.vModelText, W.title]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          dd,
                          e.toDisplayString(W.title),
                          1
                          /* TEXT */
                        )),
                        y(W.decisionId) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          md,
                          e.toDisplayString(U.$t("来自决议 {n}", { n: y(W.decisionId) })),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", ud, [
                        h.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (ne) => W.standard = ne,
                          type: "text",
                          class: "wide",
                          placeholder: U.$t("交付标准"),
                          onInput: q[6] || (q[6] = (ne) => d.value = !0)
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
                        h.value ? e.withDirectives((e.openBlock(), e.createElementBlock("input", {
                          key: 0,
                          "onUpdate:modelValue": (ne) => W.due = ne,
                          type: "date",
                          "data-test": `mm-plan-due-${j}`,
                          onChange: q[7] || (q[7] = (ne) => d.value = !0)
                        }, null, 40, kd)), [
                          [e.vModelText, W.due]
                        ]) : (e.openBlock(), e.createElementBlock(
                          "span",
                          gd,
                          e.toDisplayString(W.due || "-"),
                          1
                          /* TEXT */
                        )),
                        W.due && W.due < e.unref(b) ? (e.openBlock(), e.createElementBlock(
                          "small",
                          yd,
                          e.toDisplayString(U.$t("早于今天")),
                          1
                          /* TEXT */
                        )) : e.createCommentVNode("v-if", !0)
                      ]),
                      e.createElementVNode("td", fd, [
                        h.value ? (e.openBlock(), e.createElementBlock(
                          e.Fragment,
                          { key: 0 },
                          [
                            e.createCommentVNode(" 不选 = 部门第一负责人（显示在占位里）；部门没设负责人或要交给别人时直接选人 "),
                            e.createVNode(ut, {
                              "model-value": W.assigneeId || "",
                              people: o.value,
                              pinned: M(W.deptId),
                              "pinned-label": U.$t("本部门"),
                              placeholder: C(W.deptId) ? U.$t("默认：{name}", { name: C(W.deptId) }) : U.$t("选择下发给谁"),
                              "aria-label": U.$t("下发给"),
                              clearable: "",
                              "data-test": `mm-plan-to-${j}`,
                              "onUpdate:modelValue": (ne) => B(W, ne)
                            }, null, 8, ["model-value", "people", "pinned", "pinned-label", "placeholder", "aria-label", "data-test", "onUpdate:modelValue"]),
                            W.deptId && !W.assigneeId && !C(W.deptId) && o.value.depts.length ? (e.openBlock(), e.createElementBlock(
                              "small",
                              $d,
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
                            O(W) ? (e.openBlock(), e.createElementBlock(
                              "span",
                              Nd,
                              e.toDisplayString(O(W)),
                              1
                              /* TEXT */
                            )) : W.deptId ? (e.openBlock(), e.createElementBlock("span", {
                              key: 1,
                              class: "mm-plan__warn",
                              title: U.$t("企微通讯录里这个部门没有设置负责人，确认后无法下发")
                            }, e.toDisplayString(U.$t("部门没有负责人")), 9, Vd)) : (e.openBlock(), e.createElementBlock("span", Ed, "-"))
                          ],
                          64
                          /* STABLE_FRAGMENT */
                        ))
                      ]),
                      h.value ? (e.openBlock(), e.createElementBlock("td", bd, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link mm-plan__del",
                          title: U.$t("删除这项任务"),
                          onClick: (ne) => I(j)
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
                  i.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", _d, [
                    e.createElementVNode("td", {
                      colspan: h.value ? 7 : 6,
                      class: "mm-plan__none"
                    }, e.toDisplayString(U.$t("AI 没有从决议里拆出任务")), 9, Bd)
                  ]))
                ])
              ],
              2
              /* CLASS */
            )
          ]),
          h.value && Y.value.length && V.value ? (e.openBlock(), e.createElementBlock("ul", Sd, [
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
          h.value ? (e.openBlock(), e.createElementBlock("div", wd, [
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
                e.toDisplayString(U.$t("添加任务")),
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
              disabled: !!u.value,
              "data-test": "mm-plan-save",
              onClick: q[8] || (q[8] = (W) => Q())
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(u.value === "save" ? "ri-loader-4-line spin" : "ri-save-3-line")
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
            ], 8, Dd)) : e.createCommentVNode("v-if", !0),
            d.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-link",
              disabled: !!u.value,
              onClick: N
            }, e.toDisplayString(U.$t("放弃修改")), 9, Cd)) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: !!u.value,
              "data-test": "mm-plan-confirm",
              onClick: oe
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(u.value === "confirm" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
            ], 8, Td)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        Pc,
        e.toDisplayString(U.$t("纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。")),
        1
        /* TEXT */
      )),
      E.value ? (e.openBlock(), e.createElementBlock("p", Id, [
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
}), Ad = /* @__PURE__ */ ue(Md, [["__scopeId", "data-v-622ca766"]]), jd = {
  class: "mm-dt",
  "data-test": "mm-meeting-detail"
}, zd = {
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
}, qd = { class: "mm-dt__procbar" }, Kd = { class: "mm-dt__inforow" }, Hd = { class: "mm-dt__info" }, Wd = { key: 0 }, Gd = {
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
}, Mm = ["disabled", "data-test", "onClick"], Am = ["disabled", "data-test", "onClick"], jm = {
  key: 2,
  class: "ss-muted"
}, zm = { class: "mm-dt__sub mm-dt__sub--gap" }, Lm = {
  key: 3,
  class: "mm-dt__empty"
}, Fm = { class: "mm-dt__sub" }, Pm = ["disabled"], Um = ["disabled"], Om = ["disabled", "title"], Rm = {
  key: 0,
  class: "mm-dt__empty"
}, qm = {
  key: 1,
  class: "ss-table-wrap"
}, Km = { class: "ss-table" }, Hm = { class: "num" }, Wm = { class: "num" }, Gm = ["disabled", "data-test", "onClick"], Ym = {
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
  setup(l, { expose: s, emit: n }) {
    const r = l, p = n, o = $e.useNotificationStore(), i = Ae.useDialog(), a = e.ref(null), d = e.ref(""), c = e.ref(""), V = {
      generate: t.t("AI 正在按纪要拆解执行方案，通常要半分钟左右"),
      approve: t.t("正在定稿并通知参会人"),
      pick: t.t("正在上传文件"),
      reprocess: t.t("正在准备重新转写"),
      retry: t.t("正在重新开始处理"),
      exportAudio: t.t("正在导出录音")
    }, g = e.ref(0);
    let u = null;
    e.watch(c, (m) => {
      if (u && clearInterval(u), u = null, g.value = 0, !m) return;
      const S = Date.now();
      u = setInterval(() => {
        g.value = Math.floor((Date.now() - S) / 1e3);
      }, 1e3);
    });
    const E = e.computed(() => {
      const m = c.value ? V[c.value] : "";
      return m && g.value >= 2 ? t.t("{text}…已等 {n} 秒", { text: m, n: g.value }) : "";
    }), b = e.ref("minutes"), v = e.ref(""), k = e.ref(0), h = e.ref(null), R = e.ref(Date.now()), L = e.ref(0), w = e.computed(() => a.value?.meeting), C = e.computed(() => ve.value?.me?.person?.id), M = e.computed(() => ve.value?.settings?.confirmTimeoutHours ?? 24), O = e.computed(() => Fl(w.value.status)), B = e.computed(() => bt[w.value.status] || "muted"), y = e.computed(() => {
      const m = w.value.status;
      return m === "pending_confirm" && a.value?.confirm.total ? t.t("待确认 {a}/{b}", { a: a.value.confirm.done, b: a.value.confirm.total }) : Ct[m];
    }), N = e.computed(() => h.value?.stage || w.value.process?.stage || "extract"), $ = e.computed(() => Math.max(0, Math.min(100, Math.round(h.value?.progress ?? w.value.process?.progress ?? 0)))), A = e.computed(() => w.value.confirmations.find((m) => m.personId === C.value)), K = e.computed(() => w.value.files.some((m) => (m.kind === "audio" || m.kind === "video") && !!m.path)), Y = e.computed(() => !!a.value?.my.isHost && a.value.projectStatus === "active" && ["pending_assign", "pending_confirm", "pending_review", "failed"].includes(w.value.status) && K.value), G = (m) => m && a.value?.names[m]?.name || "", I = e.computed(() => {
      const m = [...new Set(w.value.files.map((S) => S.kind))].map((S) => Wt[S]).join(" / ");
      return m ? `${At[w.value.source]} ${m}` : At[w.value.source];
    }), _ = e.computed(() => {
      const m = w.value.attendeeIds;
      return [...m.filter((S) => S === w.value.hostId), ...m.filter((S) => S !== w.value.hostId)];
    }), Q = e.computed(() => _.value.length > ol ? _.value.slice(0, ol - 1) : _.value), oe = e.computed(() => _.value.slice(Q.value.length)), U = e.computed(() => {
      const m = a.value?.confirm;
      return m?.total ? m.done >= m.total ? t.t("均已确认") : t.t("已确认 {a}/{b}", { a: m.done, b: m.total }) : "";
    });
    function q(m) {
      return !!a.value?.my.isHost && a.value.projectStatus === "active" && w.value.status === "pending_confirm" && m.status === "pending" && !!a.value.names[m.personId]?.left;
    }
    const W = e.computed(() => {
      const m = a.value;
      if (!m?.my.isHost || m.projectStatus !== "active" || m.meeting.status !== "pending_confirm") return "";
      const S = m.meeting.confirmations.filter((D) => D.status === "pending" && m.names[D.personId]?.left).map((D) => G(D.personId));
      return S.length ? t.t("{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过", { names: S.join(t.t("、")) }) : "";
    }), j = e.computed(() => {
      const m = a.value, S = m?.disputes || 0;
      return !S || !m ? "" : m.my.isHost ? t.t("有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审", { n: S }) : t.t("有 {n} 段被发言人标为「不是我」，等主持人处理", { n: S });
    }), ne = e.computed(() => {
      const m = a.value?.meeting.process;
      return !m?.restoredAt || a.value?.meeting.status === "processing" ? "" : t.t("上次重新转写没有完成（{why}），已保留原来的结果", { why: m.error || t.t("未知原因") });
    });
    function f(m) {
      return w.value.segments.filter((S) => nt(w.value, S.speakerLabel) === m).length;
    }
    function ee(m) {
      return m.objection ? "warn" : m.status === "done" ? "ok" : m.status === "cancelled" ? "muted" : m.status === "to_accept" ? "brand" : "muted";
    }
    const H = e.computed(() => {
      if (!a.value) return [];
      const m = a.value.confirm, S = [
        { key: "minutes", title: t.t("纪要内容") },
        { key: "confirm", title: t.t("发言确认"), extra: m?.total ? `${m.done}/${m.total}` : "" },
        { key: "files", title: t.t("文件与处理记录") }
      ];
      return (w.value.plan || ["pending_owner", "plan_confirm", "dispatched"].includes(w.value.status)) && S.push({ key: "plan", title: t.t("执行方案") }), (w.value.status === "dispatched" || a.value?.tasks.length) && S.push({ key: "tasks", title: t.t("关联任务"), extra: a.value?.tasks.length ? String(a.value.tasks.length) : "" }), S;
    });
    e.watch(H, (m) => {
      m.length && !m.some((S) => S.key === b.value) && (b.value = "minutes");
    });
    const ce = e.ref(!1), X = e.computed(() => !!a.value && a.value.my.isHost && a.value.projectStatus === "active" && (a.value.meeting.status === "pending_confirm" || a.value.meeting.status === "pending_review"));
    e.watch(() => a.value?.meeting.status, (m, S) => {
      !ce.value || !S || m === S || (S === "pending_assign" || !(m === "pending_confirm" || m === "pending_review")) && (ce.value = !1);
    }), e.watch(() => r.meetingId, () => {
      ce.value = !1;
    });
    const z = e.computed(() => {
      const m = T.value;
      return !m || !X.value ? m : { ...m, actions: [...m.actions, { key: "openSpeakers", label: t.t("更正发言人"), kind: "plain" }] };
    }), T = e.computed(() => {
      const m = a.value;
      if (!m) return null;
      const S = m.meeting, D = m.my, de = G(S.hostId), ke = m.projectStatus !== "active", Ce = (x, ie, ge = "primary") => ke ? [] : [{ key: x, label: ie, kind: ge }], F = (x, ie) => ({ tone: "muted", icon: "ri-time-line", title: x, desc: ie, actions: [] });
      switch (S.status) {
        case "pending_upload":
          return D.isHost ? { tone: "warn", icon: "ri-upload-cloud-2-line", title: t.t("上传会议文件，开始转写和整理"), desc: t.t("录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人"), actions: Ce("pick", t.t("选择文件")) } : F(t.t("等待主持人 {name} 上传会议文件", { name: de }));
        case "processing": {
          const x = m.queue?.ahead || 0, ie = D.isHost && m.can?.cancel ? Ce("cancel", t.t("取消处理"), "plain") : [];
          return S.process?.queued || x > 0 ? { tone: "muted", icon: "ri-time-line", title: t.t("排队中：前面还有 {n} 场会议在处理", { n: Math.max(1, x) }), desc: t.t("同一时间只处理一场会议，轮到了自动开始"), actions: ie } : { tone: "brand", icon: "ri-loader-4-line spin", title: t.t("正在处理：{stage}", { stage: lt[N.value] }), desc: t.t("完成后自动通知每位发言人确认本人发言"), actions: ie };
        }
        case "failed":
          return D.isHost ? { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败"), desc: S.process?.error || "", actions: Ce("retry", t.t("重试")) } : { tone: "bad", icon: "ri-error-warning-line", title: t.t("处理失败，等待主持人 {name} 重试", { name: de }), desc: S.process?.error || "", actions: [] };
        case "pending_assign": {
          const x = S.speakers.filter((ie) => !ie.personId && !ie.kind).length;
          return D.isHost ? { tone: "warn", icon: "ri-user-search-line", title: t.t("有 {n} 位发言人没认出来，请先指认", { n: x }), desc: t.t("试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认"), actions: Ce("openSpeakers", t.t("指认发言人")) } : F(t.t("等待主持人 {name} 指认发言人", { name: de }));
        }
        case "pending_confirm": {
          const x = m.confirm;
          if (A.value?.status === "pending") {
            const ie = S.segments.filter((Ee) => D.myLabels.includes(Ee.speakerLabel) || nt(S, Ee.speakerLabel) === C.value).length, ge = A.value.returnedAt ? t.t("主持人退回了你的发言：{note}。改完后重新确认。", { note: A.value.returnNote || t.t("（没有写原因）") }) : "";
            return { tone: ge ? "warn" : "brand", icon: "ri-chat-check-line", title: t.t("请核对你的 {n} 段发言", { n: ie }), desc: ge || t.t("在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」"), actions: Ce("confirm", t.t("确认我的发言")) };
          }
          return A.value?.status === "confirmed" ? { tone: "ok", icon: "ri-check-double-line", title: t.t("你已确认本人发言"), desc: t.t("其他发言人确认中（{a}/{b}），全部确认后进入主持人终审", { a: x.done, b: x.total }), actions: [] } : { tone: "brand", icon: "ri-chat-check-line", title: t.t("发言人确认中 {a}/{b}", { a: x.done, b: x.total }), desc: D.isHost ? t.t("全部确认后自动进入你的终审；超时未确认的系统自动催办") : t.t("全部确认后进入主持人终审"), actions: b.value === "confirm" ? [] : [{ key: "goConfirm", label: t.t("查看确认进度"), kind: "soft" }] };
        }
        case "pending_review":
          return D.isHost ? { tone: "brand", icon: "ri-check-line", title: t.t("{n} 位发言人已全部确认，等你终审", { n: m.confirm.total }), desc: t.t("可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）"), actions: Ce("approve", t.t("审核通过")) } : F(t.t("发言人已全部确认，等待主持人 {name} 终审", { name: de }));
        case "finalized":
          return D.isHost ? {
            tone: "ok",
            icon: "ri-file-shield-2-line",
            title: t.t("纪要已定稿，下一步：是否生成任务？"),
            desc: S.decisions.length ? t.t("AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人", { n: S.decisions.length }) : t.t("没有识别到决议事项，一般选「无需生成任务」结束会议"),
            actions: ke ? [] : [{ key: "generate", label: t.t("生成任务"), kind: "primary" }, { key: "none", label: t.t("无需生成任务"), kind: "plain" }]
          } : F(t.t("纪要已定稿，等待主持人 {name} 选择是否生成任务", { name: de }));
        case "ended":
          return { tone: "muted", icon: "ri-flag-line", title: t.t("会议已结束（无需生成任务）"), desc: S.finalizedAt ? t.t("纪要于 {t} 定稿", { t: Pe(S.finalizedAt) }) : "", actions: [] };
        case "pending_owner":
          return D.isHost ? { tone: "brand", icon: "ri-user-star-line", title: t.t("执行方案已生成，请指定任务负责人"), desc: t.t("任务负责人负责确认方案；确认后自动下发给各部门负责人"), actions: b.value === "plan" ? [] : Ce("goPlan", t.t("去指定")) } : F(t.t("执行方案已生成，等待主持人 {name} 指定任务负责人", { name: de }));
        case "plan_confirm":
          return D.isPlanOwner ? { tone: "brand", icon: "ri-file-list-3-line", title: t.t("请确认执行方案"), desc: t.t("可以编辑任务、增删、设完成时间；确认后按部门下发给第一负责人"), actions: b.value === "plan" ? [] : Ce("goPlan", t.t("去确认方案")) } : F(t.t("等待任务负责人 {name} 确认方案", { name: (S.plan?.ownerIds?.length ? S.plan.ownerIds : S.plan?.ownerId ? [S.plan.ownerId] : []).map((x) => G(x)).filter(Boolean).join(t.t("、")) }));
        case "dispatched":
          return { tone: "ok", icon: "ri-send-plane-line", title: t.t("已派发 {n} 项任务", { n: m.tasks.length || S.taskIds.length }), desc: t.t("各部门负责人接收后开始执行，进度在「任务」里跟进"), actions: b.value === "tasks" ? [] : [{ key: "goTasks", label: t.t("查看关联任务"), kind: "soft" }] };
        default:
          return null;
      }
    });
    async function J() {
      const m = r.meetingId;
      try {
        const S = await ae("meeting.get", { id: m });
        if (m !== r.meetingId) return;
        a.value = S, d.value = "", S?.meeting?.status !== "processing" && (h.value = null);
      } catch (S) {
        d.value = re.errorMessage(S);
      }
    }
    function se() {
      J(), p("changed");
    }
    let me = null;
    function ye() {
      me && clearTimeout(me), me = setTimeout(() => {
        me = null, J();
      }, 300);
    }
    async function he(m) {
      if (!(!a.value || c.value)) {
        c.value = "exportAudio", d.value = "";
        try {
          const S = await ae("meeting.exportAudio", { id: a.value.meeting.id, ...m ? { fileId: m } : {} });
          S && o.success(t.t("已导出：{name}", { name: S.name }));
        } catch (S) {
          d.value = re.errorMessage(S), o.error(re.errorMessage(S));
        } finally {
          c.value = "";
        }
      }
    }
    async function Ne(m) {
      if (m === "goPlan") {
        b.value = "plan";
        return;
      }
      if (m === "goTasks") {
        b.value = "tasks";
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
      if (!a.value || c.value) return;
      const S = a.value.meeting.id, D = a.value.my.confirmRev;
      if (!(m === "approve" && !await Oe(a.value.meeting.minutesStale ? t.t("发言人改过后还没有重新整理纪要，决议和摘要里可能还写着原来的人。仍然审核通过？通过后纪要锁定、不能再改，并通知全部参会人。") : t.t("审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？"))) && !(m === "none" && !await Oe(t.t("确定无需生成任务？会议将直接结束。"))) && !(m === "reprocess" && !await Oe(t.t("用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。"))) && !(m === "cancel" && !await Oe(t.t("取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。")))) {
        c.value = m, d.value = "";
        try {
          m === "pick" ? await ae("meeting.pickFiles", { id: S }) && o.success(t.t("文件已上传，开始处理")) : m === "retry" ? await ae("meeting.retry", { id: S }) : m === "reprocess" ? (await ae("meeting.reprocess", { id: S }), o.success(t.t("已开始重新转写"))) : m === "cancel" ? (await ae("meeting.process.cancel", { id: S }), o.success(t.t("已取消处理"))) : m === "confirm" ? (await ae("meeting.confirm", { id: S, ...typeof D == "number" ? { rev: D } : {} }), o.success(t.t("已确认你的发言"))) : m === "approve" ? (await ae("meeting.review.approve", { id: S }), o.success(t.t("纪要已定稿，已通知参会人"))) : m === "generate" ? (await ae("meeting.decide", { id: S, decision: "generate" }), o.success(t.t("执行方案已生成，下一步指定任务负责人")), b.value = "plan") : m === "none" && await ae("meeting.decide", { id: S, decision: "none" }), await J(), p("changed");
        } catch (de) {
          if (d.value = re.errorMessage(de), o.error(re.errorMessage(de)), m === "confirm") {
            const ke = re.errorMessage(de);
            J().then(() => {
              d.value = ke;
            });
          }
        } finally {
          c.value = "";
        }
      }
    }
    async function Se(m, S) {
      if (!a.value || c.value) return;
      const D = G(m), de = await i.prompt({
        title: S === "skip" ? t.t("跳过确认") : t.t("代为确认"),
        message: S === "skip" ? t.t("跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：", { name: D }) : t.t("代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：", { name: D }),
        confirmLabel: S === "skip" ? t.t("跳过") : t.t("代为确认")
      });
      if (de !== null) {
        c.value = "proxy", d.value = "";
        try {
          await ae("meeting.confirm.proxy", { id: a.value.meeting.id, personId: m, mode: S, note: de.trim() }), o.success(S === "skip" ? t.t("已跳过 {name}", { name: D }) : t.t("已代 {name} 确认", { name: D })), await J(), p("changed");
        } catch (ke) {
          d.value = re.errorMessage(ke);
        } finally {
          c.value = "";
        }
      }
    }
    let pe = !1, we = !1;
    e.watch(() => r.focus?.seq, () => {
      const m = r.focus;
      if (!m) return;
      const S = ["minutes", "confirm", "files", "plan", "tasks"], D = (ke) => ke === "transcript" ? "confirm" : ke && S.includes(ke) ? ke : null, de = D(m.tab) ?? D(m.anchor);
      de && (b.value = de, pe = !0), m.anchor && !D(m.anchor) && (b.value = "confirm", pe = !0, v.value = m.anchor, k.value = m.seq);
    }, { immediate: !0 }), e.watch(a, (m) => {
      !m || we || (we = !0, !pe && (b.value = m.meeting.status === "pending_confirm" && A.value?.status === "pending" ? "confirm" : "minutes"));
    }), e.watch(() => r.meetingId, () => {
      we = !1, pe = !1;
    });
    function De(m) {
      b.value = m, pe = !0;
    }
    e.watch(() => tn(a.value, C.value), (m) => {
      m && p("role", m);
    }, { immediate: !0 });
    let Ve = null;
    e.watch(() => a.value?.meeting.status === "processing", (m) => {
      m && !Ve && (Ve = setInterval(() => {
        R.value = Date.now();
      }, 1e3)), !m && Ve && (clearInterval(Ve), Ve = null);
    }, { immediate: !0 });
    let Te = null;
    return e.onMounted(() => {
      J(), Te = Ke((m) => {
        if (m?.type === "changed") {
          (m.scope === "all" || m.scope === "meeting" && (!m.id || m.id === r.meetingId)) && ye();
          return;
        }
        m?.type !== "process" || m.meetingId !== r.meetingId || (h.value = { stage: m.stage, progress: m.progress, text: m.text, at: Date.now() }, R.value = Date.now(), (m.stage === "done" || a.value && a.value.meeting.status !== "processing") && J());
      });
    }), e.onBeforeUnmount(() => {
      Te?.(), me && clearTimeout(me), Ve && clearInterval(Ve), u && clearInterval(u);
    }), s({ refresh: J }), (m, S) => (e.openBlock(), e.createElementBlock("section", jd, [
      d.value && !a.value ? (e.openBlock(), e.createElementBlock("p", zd, [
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
        S[9] || (S[9] = e.createElementVNode(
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
                  class: e.normalizeClass(["ss-chip", B.value]),
                  "data-test": "mm-meeting-status"
                },
                e.toDisplayString(y.value),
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
              e.createElementVNode("ol", Ud, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(e.unref(dl), (D, de) => (e.openBlock(), e.createElementBlock("li", {
                    key: D.key,
                    class: e.normalizeClass({ done: de < O.value || w.value.status === "dispatched" && de === O.value, cur: de === O.value && w.value.status !== "dispatched", bad: de === O.value && w.value.status === "failed" }),
                    "data-test": `mm-step-${D.key}`
                  }, [
                    S[10] || (S[10] = e.createElementVNode(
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
                e.toDisplayString(m.$t("处理中 · {stage} {p}%", { stage: e.unref(lt)[N.value], p: $.value })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          e.createElementVNode("div", Kd, [
            e.createElementVNode("p", Hd, [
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
                U.value ? (e.openBlock(), e.createElementBlock(
                  "small",
                  Jd,
                  " · " + e.toDisplayString(U.value),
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
            S[12] || (S[12] = e.createElementVNode(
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
          z.value ? (e.openBlock(), e.createElementBlock(
            "div",
            {
              key: 1,
              class: e.normalizeClass(["mm-banner", z.value.tone]),
              "data-test": "mm-meeting-banner"
            },
            [
              e.createElementVNode("span", em, [
                e.createElementVNode(
                  "i",
                  {
                    class: e.normalizeClass(z.value.icon)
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
                  e.toDisplayString(z.value.title),
                  1
                  /* TEXT */
                ),
                z.value.desc ? (e.openBlock(), e.createElementBlock(
                  "small",
                  lm,
                  e.toDisplayString(z.value.desc),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              z.value.actions.length ? (e.openBlock(), e.createElementBlock("div", nm, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(z.value.actions, (D) => (e.openBlock(), e.createElementBlock("button", {
                    key: D.key,
                    type: "button",
                    class: e.normalizeClass(["mm-btn", D.kind]),
                    disabled: !!c.value,
                    "data-test": `mm-action-${D.key}`,
                    onClick: (de) => Ne(D.key)
                  }, [
                    c.value === D.key ? (e.openBlock(), e.createElementBlock("i", om)) : e.createCommentVNode("v-if", !0),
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
            onChanged: se,
            onClose: S[0] || (S[0] = (D) => ce.value = !1)
          }, null, 8, ["detail"])) : e.createCommentVNode("v-if", !0),
          ne.value ? (e.openBlock(), e.createElementBlock("p", sm, [
            S[13] || (S[13] = e.createElementVNode(
              "i",
              { class: "ri-history-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(ne.value),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          j.value ? (e.openBlock(), e.createElementBlock("p", rm, [
            S[14] || (S[14] = e.createElementVNode(
              "i",
              { class: "ri-user-unfollow-line" },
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
          W.value ? (e.openBlock(), e.createElementBlock("p", im, [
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
              e.toDisplayString(W.value),
              1
              /* TEXT */
            ),
            b.value !== "confirm" ? (e.openBlock(), e.createElementBlock(
              "button",
              {
                key: 0,
                type: "button",
                class: "ss-link",
                onClick: S[1] || (S[1] = (D) => De("confirm"))
              },
              e.toDisplayString(m.$t("去处理")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0),
          E.value ? (e.openBlock(), e.createElementBlock("p", cm, [
            S[16] || (S[16] = e.createElementVNode(
              "i",
              { class: "ri-loader-4-line spin" },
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
          d.value ? (e.openBlock(), e.createElementBlock("p", dm, [
            S[17] || (S[17] = e.createElementVNode(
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
              e.renderList(H.value, (D) => (e.openBlock(), e.createElementBlock("button", {
                key: D.key,
                type: "button",
                role: "tab",
                class: e.normalizeClass({ on: b.value === D.key }),
                "aria-selected": b.value === D.key,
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
              b.value === "minutes" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  w.value.status === "pending_upload" || w.value.status === "processing" || w.value.status === "failed" ? (e.openBlock(), e.createBlock(Zo, {
                    key: 0,
                    detail: a.value,
                    live: h.value,
                    now: R.value,
                    "wait-from": L.value,
                    onChanged: se,
                    onLog: S[2] || (S[2] = (D) => b.value = "files"),
                    onWait: S[3] || (S[3] = (D) => L.value = Date.now())
                  }, null, 8, ["detail", "live", "now", "wait-from"])) : e.createCommentVNode("v-if", !0),
                  e.createCommentVNode(" 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） "),
                  w.value.segments.length || !["pending_upload", "processing", "failed"].includes(w.value.status) ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createVNode(Dr, {
                        detail: a.value,
                        wide: "",
                        onChanged: se
                      }, null, 8, ["detail"]),
                      e.createVNode(al, {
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
              )) : b.value === "confirm" ? (e.openBlock(), e.createElementBlock(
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
                    U.value ? (e.openBlock(), e.createElementBlock(
                      "span",
                      ym,
                      e.toDisplayString(U.value),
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
                              e.toDisplayString(f(D.personId)),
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
                                  disabled: !!c.value,
                                  "data-test": `mm-proxy-confirm-${D.personId}`,
                                  onClick: (de) => Se(D.personId, "confirm")
                                }, e.toDisplayString(m.$t("代为确认")), 9, Mm),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  disabled: !!c.value,
                                  "data-test": `mm-proxy-skip-${D.personId}`,
                                  onClick: (de) => Se(D.personId, "skip")
                                }, e.toDisplayString(m.$t("跳过")), 9, Am)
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
                    jm,
                    e.toDisplayString(m.$t("超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。", { h: M.value })),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  e.createElementVNode("div", zm, [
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
                    anchor: v.value,
                    "anchor-seq": k.value,
                    onChanged: se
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
              )) : b.value === "files" ? (e.openBlock(), e.createElementBlock(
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
                    S[18] || (S[18] = e.createElementVNode(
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
                      disabled: !!c.value,
                      onClick: S[4] || (S[4] = (D) => Ne("pick"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(c.value === "pick" ? "ri-loader-4-line spin" : "ri-upload-2-line")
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
                    K.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: !!c.value,
                      "data-test": "mm-files-export-audio",
                      onClick: S[5] || (S[5] = (D) => he())
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(c.value === "exportAudio" ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                      disabled: !!c.value,
                      "data-test": "mm-reprocess",
                      title: m.$t("换了更准的转写模型后，用现在的模型把这场会议重新转写一遍"),
                      onClick: S[6] || (S[6] = (D) => Ne("reprocess"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(c.value === "reprocess" ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                    e.createElementVNode("table", Km, [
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
                            Hm,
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
                                disabled: !!c.value,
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
                    S[19] || (S[19] = e.createElementVNode(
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
                      disabled: !!c.value,
                      "data-test": "mm-files-retry",
                      onClick: S[7] || (S[7] = (D) => Ne("retry"))
                    }, [
                      e.createElementVNode(
                        "i",
                        {
                          class: e.normalizeClass(c.value === "retry" ? "ri-loader-4-line spin" : "ri-restart-line")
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
                    S[20] || (S[20] = e.createElementVNode(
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
              )) : b.value === "plan" ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 3 },
                [
                  e.createCommentVNode(" 执行方案 "),
                  e.createVNode(Ad, {
                    detail: a.value,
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
}, Iu = ["title", "onClick"], Mu = { class: "mm-cd__picker" }, Au = { class: "mm-cd__search" }, ju = ["placeholder"], zu = { class: "mm-cd__groups" }, Lu = { class: "mm-cd__ghead" }, Fu = ["onClick"], Pu = ["data-test"], Uu = ["checked", "disabled", "onChange"], Ou = {
  key: 0,
  class: "mm-cd__none"
}, Ru = { class: "ss-muted" }, qu = {
  key: 2,
  class: "ss-note danger"
}, Ku = { class: "mm-cd__foot" }, Hu = { class: "ss-muted" }, Wu = ["disabled"], Gu = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingCreateDialog",
  props: {
    projectId: {}
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = ["offline", "tencent", "zoom"], o = $e.useNotificationStore(), i = e.ref([]), a = e.ref({ depts: [], people: [] }), d = e.ref(!1), c = e.ref(""), V = e.ref(""), g = e.ref(!1), u = e.ref(""), E = e.ref(/* @__PURE__ */ new Set());
    function b() {
      const B = /* @__PURE__ */ new Date();
      return B.setMinutes(0, 0, 0), B.setHours(B.getHours() + 1), B.getTime();
    }
    const v = e.reactive({
      projectId: n.projectId || "",
      title: "",
      time: ql(b()),
      source: "offline",
      hostId: ve.value?.me?.person?.id || ""
    }), k = e.computed(() => vl(a.value, u.value)), h = e.computed(() => {
      const B = new Set(E.value);
      return v.hostId && B.add(v.hostId), a.value.people.filter((y) => B.has(y.id));
    }), R = e.computed(() => h.value.length);
    function L(B) {
      if (B === v.hostId) return;
      const y = new Set(E.value);
      y.has(B) ? y.delete(B) : y.add(B), E.value = y;
    }
    function w(B) {
      const y = new Set(E.value), N = B.every(($) => y.has($.id));
      for (const $ of B)
        $.id !== v.hostId && (N ? y.delete($.id) : y.add($.id));
      E.value = y;
    }
    function C() {
      g.value || r("close");
    }
    function M(B) {
      B.key === "Escape" && C();
    }
    async function O() {
      if (g.value) return;
      V.value = "";
      const B = Kl(v.time);
      if (!v.projectId) {
        V.value = t.t("请选择所属项目");
        return;
      }
      if (!v.title.trim()) {
        V.value = t.t("请填写会议主题");
        return;
      }
      if (!Number.isFinite(B)) {
        V.value = t.t("请填写会议时间");
        return;
      }
      if (!v.hostId) {
        V.value = t.t("请选择主持人");
        return;
      }
      const y = [.../* @__PURE__ */ new Set([v.hostId, ...E.value])];
      if (y.length < 2) {
        V.value = t.t("请至少再选一位参会人");
        return;
      }
      g.value = !0;
      try {
        const N = await ae("meeting.create", {
          projectId: v.projectId,
          title: v.title.trim(),
          time: B,
          source: v.source,
          hostId: v.hostId,
          attendeeIds: y
        });
        o.success(t.t("会议已创建，下一步上传会议文件")), r("created", N.id);
      } catch (N) {
        V.value = re.errorMessage(N);
      } finally {
        g.value = !1;
      }
    }
    return e.onMounted(async () => {
      document.addEventListener("keydown", M);
      try {
        const [B, y] = await Promise.all([
          ae("project.list", { status: "active" }),
          Je()
        ]);
        i.value = (Array.isArray(B) ? B : []).filter((N) => !N.status || N.status === "active"), a.value = y, !v.projectId && i.value.length === 1 && (v.projectId = i.value[0].id);
      } catch (B) {
        c.value = re.errorMessage(B);
      } finally {
        d.value = !0;
      }
    }), e.onBeforeUnmount(() => document.removeEventListener("keydown", M)), (B, y) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode("div", {
        class: "mm-dialog-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": B.$t("创建会议"),
        "data-test": "mm-create-dialog",
        onClick: e.withModifiers(C, ["self"])
      }, [
        e.createElementVNode("section", mu, [
          e.createElementVNode("header", uu, [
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
              onClick: C
            }, [...y[5] || (y[5] = [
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
            c.value ? (e.openBlock(), e.createElementBlock("p", ku, [
              y[6] || (y[6] = e.createElementVNode(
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
            ])) : d.value && !i.value.length ? (e.openBlock(), e.createElementBlock("p", gu, [
              y[7] || (y[7] = e.createElementVNode(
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
            e.createElementVNode("label", yu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(B.$t("所属项目")) + " ",
                  1
                  /* TEXT */
                ),
                y[8] || (y[8] = e.createElementVNode(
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
                  "onUpdate:modelValue": y[0] || (y[0] = (N) => v.projectId = N),
                  "data-test": "mm-create-project"
                },
                [
                  e.createElementVNode(
                    "option",
                    fu,
                    e.toDisplayString(B.$t("选择项目")),
                    1
                    /* TEXT */
                  ),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(i.value, (N) => (e.openBlock(), e.createElementBlock("option", {
                      key: N.id,
                      value: N.id
                    }, e.toDisplayString(N.name), 9, $u))),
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
            e.createElementVNode("label", Nu, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(B.$t("会议主题")) + " ",
                  1
                  /* TEXT */
                ),
                y[9] || (y[9] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                ))
              ]),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": y[1] || (y[1] = (N) => v.title = N),
                type: "text",
                maxlength: "80",
                placeholder: B.$t("例如：A2 量产导入第 5 次周例会"),
                "data-test": "mm-create-title"
              }, null, 8, Vu), [
                [e.vModelText, v.title]
              ])
            ]),
            e.createElementVNode("div", Eu, [
              e.createElementVNode("label", bu, [
                e.createElementVNode("span", null, [
                  e.createTextVNode(
                    e.toDisplayString(B.$t("会议时间")) + " ",
                    1
                    /* TEXT */
                  ),
                  y[10] || (y[10] = e.createElementVNode(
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
                    "onUpdate:modelValue": y[2] || (y[2] = (N) => v.time = N),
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
              e.createElementVNode("div", hu, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(B.$t("来源")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", _u, [
                  (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(p, (N) => e.createElementVNode("button", {
                      key: N,
                      type: "button",
                      role: "radio",
                      "aria-checked": v.source === N,
                      class: e.normalizeClass({ on: v.source === N }),
                      "data-test": `mm-create-source-${N}`,
                      onClick: ($) => v.source = N
                    }, e.toDisplayString(e.unref(At)[N]), 11, Bu)),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ])
              ])
            ]),
            e.createElementVNode("div", Su, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(B.$t("主持人")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  wu,
                  e.toDisplayString(B.$t("（默认是你，可以改；主持人负责上传、指认、终审）")),
                  1
                  /* TEXT */
                )
              ]),
              e.createVNode(ut, {
                modelValue: v.hostId,
                "onUpdate:modelValue": y[3] || (y[3] = (N) => v.hostId = N),
                people: a.value,
                "aria-label": B.$t("主持人"),
                "data-test": "mm-create-host"
              }, null, 8, ["modelValue", "people", "aria-label"])
            ]),
            e.createElementVNode("div", Du, [
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(B.$t("参会人")) + " ",
                  1
                  /* TEXT */
                ),
                y[11] || (y[11] = e.createElementVNode(
                  "b",
                  { class: "req" },
                  "*",
                  -1
                  /* CACHED */
                )),
                e.createElementVNode(
                  "small",
                  Cu,
                  e.toDisplayString(B.$t("已选 {n} 人（主持人自动参会）", { n: R.value })),
                  1
                  /* TEXT */
                )
              ]),
              h.value.length ? (e.openBlock(), e.createElementBlock("div", Tu, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(h.value, (N) => (e.openBlock(), e.createElementBlock("span", {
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
                      title: B.$t("移除"),
                      onClick: ($) => L(N.id)
                    }, [...y[12] || (y[12] = [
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
                e.createElementVNode("label", Au, [
                  y[13] || (y[13] = e.createElementVNode(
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
                    "onUpdate:modelValue": y[4] || (y[4] = (N) => u.value = N),
                    type: "search",
                    placeholder: B.$t("搜索姓名、职务"),
                    "data-test": "mm-create-search"
                  }, null, 8, ju), [
                    [e.vModelText, u.value]
                  ])
                ]),
                e.createElementVNode("div", zu, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(k.value, (N) => (e.openBlock(), e.createElementBlock("div", {
                      key: N.id,
                      class: "mm-cd__group"
                    }, [
                      e.createElementVNode("div", Lu, [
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
                        y[14] || (y[14] = e.createElementVNode(
                          "span",
                          { class: "mm-grow" },
                          null,
                          -1
                          /* CACHED */
                        )),
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          onClick: ($) => w(N.people)
                        }, e.toDisplayString(N.people.every(($) => E.value.has($.id)) ? B.$t("取消全选") : B.$t("全选")), 9, Fu)
                      ]),
                      (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        null,
                        e.renderList(N.people, ($) => (e.openBlock(), e.createElementBlock("label", {
                          key: $.id,
                          class: "mm-cd__person",
                          "data-test": `mm-create-person-${$.id}`
                        }, [
                          e.createElementVNode("input", {
                            type: "checkbox",
                            checked: E.value.has($.id) || $.id === v.hostId,
                            disabled: $.id === v.hostId,
                            onChange: (A) => L($.id)
                          }, null, 40, Uu),
                          e.createElementVNode(
                            "span",
                            {
                              class: "mm-av",
                              style: e.normalizeStyle({ background: e.unref(fe)($.name).color })
                            },
                            e.toDisplayString(e.unref(fe)($.name).text),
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
                        ], 8, Pu))),
                        128
                        /* KEYED_FRAGMENT */
                      ))
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  )),
                  d.value && !k.value.length ? (e.openBlock(), e.createElementBlock(
                    "p",
                    Ou,
                    e.toDisplayString(u.value.trim() ? B.$t("没有找到这个人") : B.$t("组织里还没有人员")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0)
                ])
              ]),
              e.createElementVNode("small", Ru, [
                y[15] || (y[15] = e.createElementVNode(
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
            V.value ? (e.openBlock(), e.createElementBlock("p", qu, [
              y[16] || (y[16] = e.createElementVNode(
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
          e.createElementVNode("footer", Ku, [
            e.createElementVNode(
              "span",
              Hu,
              e.toDisplayString(B.$t("创建后在会议详情里上传录音、录屏或文字记录")),
              1
              /* TEXT */
            ),
            y[17] || (y[17] = e.createElementVNode(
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
              e.toDisplayString(B.$t("取消")),
              1
              /* TEXT */
            ),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-btn primary",
              disabled: g.value,
              "data-test": "mm-create-submit",
              onClick: O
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
  setup(l, { expose: s, emit: n }) {
    const r = [
      { key: "all", title: t.t("全部") },
      { key: "todo", title: t.t("待我处理") },
      { key: "processing", title: t.t("处理中") },
      { key: "final", title: t.t("已定稿") }
    ], p = n, o = $e.useNotificationStore(), i = e.ref("all"), a = e.ref(""), d = e.ref(!1), c = e.ref(""), V = e.ref(""), g = e.ref(!1), u = e.ref(Mt.value), E = e.ref(null), b = e.ref(null), v = e.reactive({ all: [], todo: [], processing: [], final: [] }), k = e.ref(null), { paneStyle: h } = kl(k), R = e.computed(() => ({ all: v.all.length, todo: v.todo.length, processing: v.processing.length, final: v.final.length })), L = e.computed(() => v[i.value]), w = e.computed(() => [
      { key: "mine", title: t.t("需要我处理"), items: L.value.filter((Y) => Y.needsMe) },
      { key: "other", title: t.t("其他"), items: L.value.filter((Y) => !Y.needsMe) }
    ]);
    let C = 0, M = "";
    async function O() {
      const Y = ++C;
      d.value = !0;
      try {
        const G = a.value.trim(), I = await Promise.all(r.map((Q) => ae("meeting.list", { filter: Q.key, ...G ? { q: G } : {} })));
        if (Y !== C) return;
        r.forEach((Q, oe) => {
          v[Q.key] = Array.isArray(I[oe]) ? I[oe] : [];
        }), V.value = "";
        const _ = !v.all.some((Q) => Q.id === u.value) && !G && u.value !== M;
        if (!u.value || _) {
          const Q = v.all.find((oe) => oe.needsMe) || v.all[0];
          Q ? y(Q.id) : u.value = "";
        }
      } catch (G) {
        Y === C && (V.value = re.errorMessage(G));
      } finally {
        Y === C && (d.value = !1);
      }
    }
    async function B() {
      await Promise.all([O(), b.value?.refresh?.()]);
    }
    function y(Y) {
      Y !== u.value && (E.value = null), u.value = Y, Mt.value = Y;
    }
    e.watch(u, (Y) => {
      Y || p("role", "");
    });
    function N(Y) {
      g.value = !1, i.value = "all", a.value = "", y(Y), O();
    }
    async function $(Y) {
      if (c.value) return;
      const G = Y.taskCount ? t.t("确定删除会议「{title}」？该会议的文件、纪要以及关联的 {n} 项任务和通知都会一并删除，无法恢复。", { title: Y.title, n: Y.taskCount }) : t.t("确定删除会议「{title}」？该会议的文件、纪要和相关通知都会一并删除，无法恢复。", { title: Y.title });
      if (await Oe(G, { danger: !0, okText: t.t("删除") })) {
        c.value = Y.id;
        try {
          await ae("meeting.delete", { id: Y.id }), u.value === Y.id && (u.value = "", Mt.value = ""), M === Y.id && (M = ""), o.success(t.t("已删除会议")), await Promise.all([O(), _e().catch(() => {
          })]);
        } catch (I) {
          const _ = re.errorMessage(I);
          V.value = _, o.error(_);
        } finally {
          c.value = "";
        }
      }
    }
    function A() {
      const Y = Fe.value;
      Y.tab !== "meetings" || !Y.link || Y.link.kind !== "meeting" && Y.link.kind !== "meeting_plan" || (v.all.some((G) => G.id === Y.link.id) || (i.value = "all", a.value = ""), M = Y.link.id, y(Y.link.id), E.value = { tab: Y.link.kind === "meeting_plan" ? "plan" : void 0, anchor: Y.link.anchor, seq: Y.seq });
    }
    e.watch(() => Fe.value.seq, A);
    let K = null;
    return e.watch(a, () => {
      K && clearTimeout(K), K = setTimeout(() => {
        K = null, O();
      }, 250);
    }), e.onMounted(() => {
      A(), Ht.value && (Ht.value = !1, g.value = !0), O();
    }), e.onBeforeUnmount(() => {
      K && clearTimeout(K);
    }), s({ refresh: B }), (Y, G) => (e.openBlock(), e.createElementBlock("div", Ju, [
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
            onClick: B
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
          ref: k,
          class: "mm-meetings__grid",
          style: e.normalizeStyle(e.unref(h))
        },
        [
          e.createElementVNode("aside", ep, [
            e.createElementVNode("div", tp, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(r, (I) => e.createElementVNode("button", {
                  key: I.key,
                  type: "button",
                  class: e.normalizeClass(["mm-chip", { on: i.value === I.key }]),
                  "data-test": `mm-meeting-filter-${I.key}`,
                  onClick: (_) => i.value = I.key
                }, [
                  e.createTextVNode(
                    e.toDisplayString(I.title) + " ",
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(R.value[I.key]),
                    1
                    /* TEXT */
                  )
                ], 10, lp)),
                64
                /* STABLE_FRAGMENT */
              ))
            ]),
            d.value && !v.all.length ? (e.openBlock(), e.createElementBlock("p", np, [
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
                    e.renderList(I.items, (_) => (e.openBlock(), e.createElementBlock("div", {
                      key: _.id,
                      role: "button",
                      tabindex: "0",
                      class: e.normalizeClass(["mm-mcard", { on: _.id === u.value }]),
                      "data-test": `mm-meeting-${_.id}`,
                      onClick: (Q) => y(_.id),
                      onKeydown: [
                        e.withKeys(e.withModifiers((Q) => y(_.id), ["self"]), ["enter"]),
                        e.withKeys(e.withModifiers((Q) => y(_.id), ["self", "prevent"]), ["space"])
                      ]
                    }, [
                      e.createElementVNode("span", rp, [
                        e.createElementVNode(
                          "span",
                          ip,
                          e.toDisplayString(_.title),
                          1
                          /* TEXT */
                        ),
                        _.needsMe ? (e.openBlock(), e.createElementBlock("i", {
                          key: 0,
                          class: "mm-mcard__dot",
                          title: Y.$t("需要我处理")
                        }, null, 8, cp)) : e.createCommentVNode("v-if", !0),
                        _.canDelete !== !1 ? (e.openBlock(), e.createElementBlock("button", {
                          key: 1,
                          type: "button",
                          class: "mm-mcard__del",
                          disabled: c.value === _.id,
                          title: Y.$t("删除会议"),
                          "aria-label": Y.$t("删除会议"),
                          "data-test": `mm-meeting-delete-${_.id}`,
                          onClick: e.withModifiers((Q) => $(_), ["stop"])
                        }, [
                          e.createElementVNode(
                            "i",
                            {
                              class: e.normalizeClass(c.value === _.id ? "ri-loader-4-line spin" : "ri-delete-bin-line"),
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
                e.toDisplayString(a.value.trim() ? Y.$t("没有找到匹配的会议") : i.value === "all" ? Y.$t("还没有参加过会议") : Y.$t("这个筛选下没有会议")),
                1
                /* TEXT */
              ),
              i.value === "all" && !a.value.trim() ? (e.openBlock(), e.createElementBlock(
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
          u.value ? (e.openBlock(), e.createBlock(cu, {
            key: u.value,
            ref_key: "detailRef",
            ref: b,
            class: "mm-meetings__detail",
            "meeting-id": u.value,
            focus: E.value,
            onChanged: O,
            onRole: G[3] || (G[3] = (I) => p("role", I))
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
              e.toDisplayString(v.all.length ? Y.$t("选择左侧的会议查看详情") : Y.$t("新建一场会议，上传录音或文字记录后自动整理纪要")),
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
        onCreated: N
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
    const s = l, n = e.computed(() => fe(s.name));
    return (r, p) => (e.openBlock(), e.createElementBlock("span", {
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
          p[0] || (p[0] = e.createElementVNode(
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.computed(() => Fr(n.tasks));
    return (o, i) => (e.openBlock(), e.createElementBlock(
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
        p.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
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
          e.renderList(p.value, (a) => (e.openBlock(), e.createBlock(e.resolveDynamicComponent(l.actions ? "div" : "button"), {
            key: a.id,
            type: l.actions ? void 0 : "button",
            class: e.normalizeClass(["mm-tt__row", { on: a.id === l.selectedId, ended: a.status === "done" || a.status === "cancelled" }]),
            "data-test": `mm-task-row-${a.id}`,
            onClick: (d) => r("select", a)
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
                        style: e.normalizeStyle({ width: `${e.unref(Re)(a.percent)}%` })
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
                  e.toDisplayString(e.unref(Re)(a.percent)) + "%",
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
                  onClick: e.withModifiers((d) => r("view", a), ["stop"])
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
}), wp = /* @__PURE__ */ ue(Sp, [["__scopeId", "data-v-ad92261a"]]), Dp = ["disabled", "aria-expanded", "aria-label", "title", "data-test"], Cp = { class: "mm-fm__k" }, Tp = { class: "mm-fm__v" }, Ip = { class: "mm-fm__k" }, Mp = ["data-test"], Ap = ["aria-label", "dir", "data-test"], jp = {
  key: 0,
  class: "mm-fm-pop__search"
}, zp = ["placeholder", "aria-label", "data-test"], Lp = ["aria-label"], Fp = { key: 0 }, Pp = ["aria-selected", "data-test"], Up = {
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
}, Kp = 8, gt = 6, Xe = 8, Hp = /* @__PURE__ */ e.defineComponent({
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
    const r = l, p = n, o = e.ref(!1), i = e.ref(""), a = e.ref(null), d = e.ref(null), c = e.ref(null), V = e.ref("ltr"), g = e.computed(() => r.options ? r.options.find(($) => $.id === r.modelValue) : void 0), u = e.computed(() => r.active !== void 0 ? r.active : !!r.modelValue), E = e.computed(() => r.options ? r.modelValue ? g.value?.label ?? r.modelValue : r.allText || t.t("全部") : r.value || r.allText || t.t("全部")), b = e.computed(() => u.value ? t.t("{label}：{value}", { label: r.label, value: E.value }) : r.label), v = e.computed(() => {
      const $ = r.options ?? [], A = i.value.trim();
      return A ? $.filter((K) => yl(K.label, A)) : $;
    }), k = e.computed(() => c.value ? { top: `${c.value.top}px`, left: `${c.value.left}px`, maxHeight: `${c.value.maxH}px` } : { visibility: "hidden", top: "0px", left: "0px" });
    function h() {
      const $ = a.value, A = d.value;
      if (!$ || !A) return;
      const K = $.getBoundingClientRect(), Y = window.innerWidth, G = window.innerHeight, I = A.offsetWidth, _ = A.scrollHeight;
      let oe = V.value === "rtl" ? K.right - I : K.left;
      oe = Math.min(Math.max(Xe, oe), Math.max(Xe, Y - I - Xe));
      const U = G - K.bottom - gt - Xe, q = K.top - gt - Xe, W = _ > U && q > U, j = Math.max(120, W ? q : U), ne = W ? Math.max(Xe, K.top - gt - Math.min(_, j)) : K.bottom + gt;
      c.value = { top: Math.round(ne), left: Math.round(oe), maxH: Math.floor(j) };
    }
    function R() {
      const $ = d.value;
      if (!$) return;
      $.querySelector('input, [aria-selected="true"], button, select, [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: !0 });
    }
    async function L() {
      o.value || r.disabled || (V.value = a.value?.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(a.value ?? document.body).direction === "rtl" ? "rtl" : "ltr", i.value = "", c.value = null, o.value = !0, p("open"), await e.nextTick(), h(), await e.nextTick(), R(), document.addEventListener("mousedown", M, !0), document.addEventListener("keydown", O, !0), window.addEventListener("resize", h), window.addEventListener("scroll", B, !0));
    }
    function w($ = !0) {
      o.value && (o.value = !1, c.value = null, document.removeEventListener("mousedown", M, !0), document.removeEventListener("keydown", O, !0), window.removeEventListener("resize", h), window.removeEventListener("scroll", B, !0), p("close"), $ && a.value?.focus({ preventScroll: !0 }));
    }
    function C() {
      o.value ? w() : L();
    }
    function M($) {
      const A = $.target;
      A && (d.value?.contains(A) || a.value?.contains(A)) || w(!1);
    }
    function O($) {
      $.key !== "Escape" || !o.value || ($.preventDefault(), $.stopPropagation(), w());
    }
    function B($) {
      const A = $.target;
      A && d.value?.contains(A) || h();
    }
    function y($) {
      p("update:modelValue", $), w();
    }
    function N($) {
      if ($.key === "Escape") {
        $.preventDefault(), $.stopPropagation(), w();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes($.key)) return;
      const A = [...d.value?.querySelectorAll('[role="option"]') ?? []];
      if (!A.length || $.target?.tagName === "INPUT" && ($.key === "Home" || $.key === "End")) return;
      $.preventDefault();
      const Y = A.indexOf(document.activeElement), G = $.key === "Home" ? 0 : $.key === "End" ? A.length - 1 : $.key === "ArrowDown" ? Y < 0 ? 0 : Math.min(A.length - 1, Y + 1) : Y <= 0 ? 0 : Y - 1;
      A[G]?.focus();
    }
    return e.watch([v, () => r.value], () => {
      o.value && e.nextTick(h);
    }), e.watch(() => r.disabled, ($) => {
      $ && w(!1);
    }), e.onBeforeUnmount(() => w(!1)), s({ close: w, show: L }), ($, A) => (e.openBlock(), e.createElementBlock(
      "span",
      {
        class: e.normalizeClass(["mm-fm", [l.variant, { on: u.value, open: o.value }]])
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
          "aria-label": b.value,
          title: l.hint ? u.value ? `${l.hint}
${b.value}` : l.hint : b.value,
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
                e.toDisplayString(E.value),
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
                Ip,
                e.toDisplayString(l.label),
                1
                /* TEXT */
              ),
              u.value ? (e.openBlock(), e.createElementBlock("span", {
                key: 0,
                class: "mm-fm__badge",
                "data-test": `${l.dataTest}-value`
              }, e.toDisplayString(E.value), 9, Mp)) : e.createCommentVNode("v-if", !0),
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(u.value ? "ri-filter-3-fill" : "ri-filter-3-line"),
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
            style: e.normalizeStyle(k.value),
            dir: V.value,
            "data-test": `${l.dataTest}-pop`,
            onKeydown: N
          }, [
            l.options ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                l.options.length > Kp ? (e.openBlock(), e.createElementBlock("label", jp, [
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
                    "onUpdate:modelValue": A[0] || (A[0] = (K) => i.value = K),
                    type: "search",
                    placeholder: $.$t("搜索"),
                    "aria-label": $.$t("搜索"),
                    "data-test": `${l.dataTest}-search`
                  }, null, 8, zp), [
                    [e.vModelText, i.value]
                  ])
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode("ul", {
                  class: "mm-fm-pop__list",
                  role: "listbox",
                  "aria-label": l.label
                }, [
                  i.value.trim() ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("li", Fp, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "option",
                      class: e.normalizeClass(["mm-fm-pop__opt", { on: !l.modelValue }]),
                      "aria-selected": !l.modelValue,
                      "data-test": `${l.dataTest}-opt-all`,
                      onClick: A[1] || (A[1] = (K) => y(""))
                    }, [
                      e.createElementVNode(
                        "span",
                        null,
                        e.toDisplayString(l.allText || $.$t("全部")),
                        1
                        /* TEXT */
                      ),
                      l.modelValue ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("i", Up))
                    ], 10, Pp)
                  ])),
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(v.value, (K) => (e.openBlock(), e.createElementBlock("li", {
                      key: K.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        class: e.normalizeClass(["mm-fm-pop__opt", { on: l.modelValue === K.id }]),
                        "aria-selected": l.modelValue === K.id,
                        title: K.label,
                        "data-test": `${l.dataTest}-opt-${K.id}`,
                        onClick: (Y) => y(K.id)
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
                        l.modelValue === K.id ? (e.openBlock(), e.createElementBlock("i", Rp)) : e.createCommentVNode("v-if", !0)
                      ], 10, Op)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 8, Lp),
                i.value.trim() && !v.value.length ? (e.openBlock(), e.createElementBlock(
                  "p",
                  qp,
                  e.toDisplayString($.$t("没有匹配的选项")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ],
              64
              /* STABLE_FRAGMENT */
            )) : e.renderSlot($.$slots, "default", {
              key: 1,
              close: w
            }, void 0, !0)
          ], 44, Ap)) : e.createCommentVNode("v-if", !0)
        ]))
      ],
      2
      /* CLASS */
    ));
  }
}), Ge = /* @__PURE__ */ ue(Hp, [["__scopeId", "data-v-76f85d7e"]]), Wp = {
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
}, Iv = { class: "ss-chip" }, Mv = { class: "mm-ob__log" }, Av = {
  key: 0,
  class: "ss-muted"
}, jv = {
  key: 1,
  class: "mm-tl",
  "data-test": "mm-ob-log"
}, zv = /* @__PURE__ */ e.defineComponent({
  __name: "ObjectionPanel",
  props: {
    task: {},
    can: {},
    names: {}
  },
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = {
      review_adopt: t.t("采纳并调整"),
      review_reject: t.t("驳回并说明"),
      arb_keep: t.t("维持原方案"),
      arb_adjust: t.t("按异议调整")
    }, o = Ae.useDialog(), i = $e.useNotificationStore(), a = e.ref(!1), d = e.ref(""), c = e.ref(""), V = e.ref(""), g = e.reactive({ title: "", standard: "", due: "" }), u = e.computed(() => He(n.task) ? n.task.objection : null), E = e.computed(() => Lt(n.names, u.value?.raisedBy, n.task.assigneeName)), b = e.computed(() => {
      const B = u.value?.review;
      return B ? B.decision === "adopt" ? t.t("已采纳") : t.t("已驳回") : t.t("待复核");
    }), v = e.computed(() => !!(n.can.review || n.can.reply || n.can.escalate || n.can.arbitrate)), k = e.computed(() => {
      const B = u.value?.stage;
      return B === "review" ? t.t("等待任务负责人 {name} 复核", { name: n.task.ownerName }) : B === "dept_reply" ? t.t("任务负责人已驳回，等待部门负责人 {name} 接受驳回或提交裁决", { name: E.value }) : B === "arbitration" ? t.t("已提交裁决，等待项目负责人裁决") : "";
    }), h = e.computed(() => [...n.task.objectionHistory ?? []].sort((B, y) => (y.resolvedAt || y.raisedAt) - (B.resolvedAt || B.raisedAt))), R = e.computed(() => Rr(n.task.events));
    e.watch(() => [n.task.id, u.value?.stage], () => {
      c.value = "", d.value = "";
    });
    function L(B) {
      Object.assign(g, Hr(n.task)), V.value = "", c.value = B;
    }
    async function w(B, y, N) {
      a.value = !0, d.value = "";
      try {
        return await ae(B, y), i.success(N), c.value = "", r("changed"), !0;
      } catch ($) {
        return d.value = re.errorMessage($), !1;
      } finally {
        a.value = !1;
      }
    }
    async function C() {
      const B = n.task.id, y = V.value.trim(), N = Kr(g, n.task);
      switch (c.value) {
        case "review_adopt":
          await w("task.objection.review", { id: B, decision: "adopt", note: y, changes: N }, t.t("已采纳，任务回到待接收，等待部门负责人重新确认"));
          break;
        case "review_reject":
          await w("task.objection.review", { id: B, decision: "reject", note: y }, t.t("已驳回，等待部门负责人回应"));
          break;
        case "arb_keep":
          await w("task.objection.arbitrate", { id: B, decision: "keep", note: y }, t.t("已裁决：维持原方案"));
          break;
        case "arb_adjust":
          await w("task.objection.arbitrate", { id: B, decision: "adjust", note: y, changes: N }, t.t("已裁决：按异议调整"));
          break;
      }
    }
    async function M(B) {
      await o.confirm(B === "accept" ? { title: t.t("接受驳回"), message: t.t("接受后异议结束，任务回到发起前的状态，按原方案执行。") } : { title: t.t("提交裁决"), message: t.t("提交后由项目负责人裁决，裁决结果为最终结果。") }) && await w("task.objection.reply", { id: n.task.id, decision: B }, B === "accept" ? t.t("已接受驳回") : t.t("已提交项目负责人裁决"));
    }
    async function O(B) {
      const y = await o.prompt({
        title: t.t("删除该任务"),
        message: t.t("删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人。请写明原因："),
        placeholder: t.t("例如：该事项已并入其它任务"),
        confirmLabel: t.t("删除任务")
      });
      if (y === null) return;
      const N = y.trim() || t.t("删除该任务");
      B === "review" ? await w("task.objection.review", { id: n.task.id, decision: "adopt", note: N, changes: { cancel: !0 } }, t.t("任务已删除")) : await w("task.objection.arbitrate", { id: n.task.id, decision: "adjust", note: N, changes: { cancel: !0 } }, t.t("任务已删除"));
    }
    return (B, y) => (e.openBlock(), e.createElementBlock("div", Wp, [
      d.value ? (e.openBlock(), e.createElementBlock("p", Gp, [
        y[13] || (y[13] = e.createElementVNode(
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
      u.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createElementVNode("h4", Yp, [
            e.createTextVNode(
              e.toDisplayString(B.$t("当前分歧：{t}", { t: e.unref(jt)[u.value.target] })) + " ",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "span",
              Jp,
              e.toDisplayString(u.value.kind === "change" ? B.$t("执行中申请变更") : B.$t("接收时提出异议")),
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
                  e.toDisplayString(B.$t("部门负责人")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(u.value.reason),
                1
                /* TEXT */
              ),
              u.value.suggestion || u.value.suggestedDue ? (e.openBlock(), e.createElementBlock("p", Zp, [
                e.createTextVNode(
                  e.toDisplayString(u.value.suggestion),
                  1
                  /* TEXT */
                ),
                u.value.suggestedDue ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(u.value.suggestion ? B.$t("，") : "") + e.toDisplayString(B.$t("建议截止调整为 {d}", { d: e.unref(Pt)(u.value.suggestedDue) })),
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
                e.toDisplayString(e.unref(et)(u.value.raisedAt)),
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
                  e.toDisplayString(b.value),
                  1
                  /* TEXT */
                )
              ]),
              u.value.review ? (e.openBlock(), e.createElementBlock(
                "p",
                ev,
                e.toDisplayString(u.value.review.note || "—"),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "p",
                tv,
                e.toDisplayString(B.$t("还没有复核意见")),
                1
                /* TEXT */
              )),
              u.value.review ? (e.openBlock(), e.createElementBlock(
                "time",
                lv,
                e.toDisplayString(e.unref(et)(u.value.review.at)),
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
              e.toDisplayString(B.$t("你的复核")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              av,
              e.toDisplayString(B.$t("采纳后任务回到待接收，由部门负责人重新确认；驳回后由部门负责人决定接受驳回还是提交裁决")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", ov, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-reject",
                onClick: y[0] || (y[0] = (N) => L("review_reject"))
              }, e.toDisplayString(B.$t("驳回并说明")), 9, sv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adopt",
                onClick: y[1] || (y[1] = (N) => L("review_adopt"))
              }, e.toDisplayString(B.$t("采纳并调整")), 9, rv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-review",
              onClick: y[2] || (y[2] = (N) => O("review"))
            }, [
              e.createTextVNode(
                e.toDisplayString(B.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              y[14] || (y[14] = e.createElementVNode(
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
              e.toDisplayString(B.$t("任务负责人驳回了你的异议")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              dv,
              e.toDisplayString(B.$t("接受驳回则回到发起前的状态按原方案执行；不接受可以提交项目负责人裁决")),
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
                onClick: y[3] || (y[3] = (N) => M("accept"))
              }, e.toDisplayString(B.$t("接受驳回")), 9, uv)) : e.createCommentVNode("v-if", !0),
              l.can.escalate ? (e.openBlock(), e.createElementBlock("button", {
                key: 1,
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-escalate",
                onClick: y[4] || (y[4] = (N) => M("escalate"))
              }, e.toDisplayString(B.$t("提交裁决")), 9, pv)) : e.createCommentVNode("v-if", !0)
            ])
          ])) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 项目负责人裁决 "),
          l.can.arbitrate ? (e.openBlock(), e.createElementBlock("section", vv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(B.$t("你的裁决（最终结果）")),
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "p",
              kv,
              e.toDisplayString(B.$t("裁决后通知任务负责人和部门负责人，记入总结报告")),
              1
              /* TEXT */
            ),
            e.createElementVNode("div", gv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn",
                disabled: a.value,
                "data-test": "mm-ob-keep",
                onClick: y[5] || (y[5] = (N) => L("arb_keep"))
              }, e.toDisplayString(B.$t("维持原方案")), 9, yv),
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary",
                disabled: a.value,
                "data-test": "mm-ob-adjust",
                onClick: y[6] || (y[6] = (N) => L("arb_adjust"))
              }, e.toDisplayString(B.$t("按异议调整")), 9, fv)
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "ss-link more",
              disabled: a.value,
              "data-test": "mm-ob-delete-arbitrate",
              onClick: y[7] || (y[7] = (N) => O("arbitrate"))
            }, [
              e.createTextVNode(
                e.toDisplayString(B.$t("更多：删除该任务")) + " ",
                1
                /* TEXT */
              ),
              y[15] || (y[15] = e.createElementVNode(
                "i",
                { class: "ri-arrow-right-s-line" },
                null,
                -1
                /* CACHED */
              ))
            ], 8, $v)
          ])) : e.createCommentVNode("v-if", !0),
          v.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Nv, [
            y[16] || (y[16] = e.createElementVNode(
              "i",
              { class: "ri-time-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(k.value),
              1
              /* TEXT */
            )
          ])),
          e.createCommentVNode(" 复核 / 裁决的说明与调整内容 "),
          c.value ? (e.openBlock(), e.createElementBlock("section", Vv, [
            e.createElementVNode(
              "h5",
              null,
              e.toDisplayString(p[c.value]),
              1
              /* TEXT */
            ),
            c.value === "review_adopt" || c.value === "arb_adjust" ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                e.createElementVNode(
                  "p",
                  Ev,
                  e.toDisplayString(B.$t("按异议改好任务内容；没改的项保持原样。")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("label", bv, [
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
                      "onUpdate:modelValue": y[8] || (y[8] = (N) => g.title = N),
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
                    e.toDisplayString(B.$t("交付标准")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "textarea",
                    {
                      "onUpdate:modelValue": y[9] || (y[9] = (N) => g.standard = N),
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
                    e.toDisplayString(B.$t("截止日期")),
                    1
                    /* TEXT */
                  ),
                  e.withDirectives(e.createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": y[10] || (y[10] = (N) => g.due = N),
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
                e.toDisplayString(c.value === "review_reject" ? B.$t("驳回理由") : B.$t("说明（可选）")),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("textarea", {
                "onUpdate:modelValue": y[11] || (y[11] = (N) => V.value = N),
                rows: "3",
                placeholder: c.value === "review_reject" ? B.$t("写明为什么维持原方案，部门负责人会看到") : "",
                "data-test": "mm-ob-note"
              }, null, 8, Sv), [
                [e.vModelText, V.value]
              ])
            ]),
            e.createElementVNode("div", wv, [
              e.createElementVNode("button", {
                type: "button",
                class: "ss-btn primary sm",
                disabled: a.value || c.value === "review_reject" && !V.value.trim(),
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
                  e.toDisplayString(B.$t("确认")),
                  1
                  /* TEXT */
                )
              ], 8, Dv),
              e.createElementVNode(
                "button",
                {
                  type: "button",
                  class: "ss-link",
                  onClick: y[12] || (y[12] = (N) => c.value = "")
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
        Cv,
        e.toDisplayString(B.$t("当前没有处理中的异议")),
        1
        /* TEXT */
      )),
      h.value.length ? (e.openBlock(), e.createElementBlock("section", Tv, [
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
            e.renderList(h.value, (N) => (e.openBlock(), e.createElementBlock("li", {
              key: N.id
            }, [
              e.createElementVNode(
                "span",
                Iv,
                e.toDisplayString(N.kind === "change" ? B.$t("变更申请") : B.$t("异议")) + " · " + e.toDisplayString(e.unref(jt)[N.target]),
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
                e.toDisplayString(e.unref(qr)(N.outcome)),
                3
                /* TEXT, CLASS */
              ),
              e.createElementVNode(
                "time",
                null,
                e.toDisplayString(e.unref(et)(N.resolvedAt || N.raisedAt)),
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
          e.toDisplayString(B.$t("变更记录")),
          1
          /* TEXT */
        ),
        R.value.length ? (e.openBlock(), e.createElementBlock("ol", jv, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(R.value, (N, $) => (e.openBlock(), e.createElementBlock("li", { key: $ }, [
              y[17] || (y[17] = e.createElementVNode(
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
                    e.toDisplayString(e.unref(Lt)(l.names, N.by, N.by)),
                    1
                    /* TEXT */
                  ),
                  e.createTextVNode(
                    " " + e.toDisplayString(e.unref(Or)(N)),
                    1
                    /* TEXT */
                  ),
                  N.note ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createTextVNode(
                        e.toDisplayString(B.$t("：")) + e.toDisplayString(N.note),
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
                  e.toDisplayString(e.unref(et)(N.at)),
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
          Av,
          e.toDisplayString(B.$t("没有变更记录")),
          1
          /* TEXT */
        ))
      ])
    ]));
  }
}), Lv = /* @__PURE__ */ ue(zv, [["__scopeId", "data-v-16692f6c"]]), Fv = ["aria-label"], Pv = ["aria-label"], Uv = {
  key: 0,
  class: "mm-td__loading"
}, Ov = {
  key: 1,
  class: "ss-note danger"
}, Rv = { class: "mm-td__head" }, qv = { class: "mm-td__meta" }, Kv = {
  class: "mm-td__tabs",
  role: "tablist"
}, Hv = ["aria-selected", "data-test", "onClick"], Wv = ["aria-label"], Gv = { class: "mm-td__body" }, Yv = {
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
}, Dk = ["disabled"], Ck = ["disabled"], Tk = ["disabled"], Ik = ["disabled"], Mk = ["disabled"], Ak = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailPanel",
  props: {
    taskId: {},
    refreshSeq: { default: 0 },
    inDialog: { type: Boolean, default: !1 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = [
      { key: "detail", title: t.t("详情") },
      { key: "progress", title: t.t("进度记录") },
      { key: "objection", title: t.t("异议与变更") }
    ], o = $e.useNotificationStore(), i = e.ref(null), a = e.ref(!1), d = e.ref(!1), c = e.ref(""), V = e.ref("detail"), g = e.ref(""), u = e.reactive({ percent: 0, note: "" }), E = e.ref(""), b = e.reactive({ target: "time", reason: "", suggestion: "", suggestedDue: "" }), v = e.computed(() => i.value?.task ?? null), k = e.computed(() => i.value?.can ?? {}), h = e.computed(() => !!v.value && He(v.value)), R = e.computed(() => !!(k.value.accept || k.value.object || k.value.progress || k.value.complete || k.value.change)), L = e.computed(() => [...v.value?.progressLog ?? []].sort((I, _) => _.at - I.at)), w = e.computed(() => k.value.object ? t.t("提出异议") : t.t("申请变更")), C = (I) => I === "done" ? "ok" : I === "in_progress" ? "brand" : I === "to_accept" ? "warn" : "";
    let M = 0, O = !1;
    e.onBeforeUnmount(() => {
      O = !0;
    });
    async function B(I) {
      const _ = n.taskId;
      if (!_) return;
      const Q = ++M;
      a.value = !0, c.value = "";
      try {
        const oe = await ae("task.get", { id: _ });
        if (O || Q !== M || _ !== n.taskId) return;
        i.value = oe, r("role", Gr(oe.task, ve.value?.me.person?.id, oe.project?.ownerId, oe.can)), I && (V.value = Wr(oe.task, oe.can), g.value = "");
      } catch (oe) {
        if (O || Q !== M) return;
        c.value = re.errorMessage(oe), I && (i.value = null);
      } finally {
        !O && Q === M && (a.value = !1);
      }
    }
    e.watch(() => n.taskId, () => {
      i.value = null, g.value = "", c.value = "", B(!0);
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      B(!1);
    });
    function y(I) {
      const _ = v.value;
      _ && (I === "progress" && Object.assign(u, { percent: Re(_.percent), note: "" }), I === "complete" && (E.value = ""), I === "raise" && Object.assign(b, { target: "time", reason: "", suggestion: "", suggestedDue: "" }), g.value = I);
    }
    async function N(I, _, Q) {
      if (d.value) return;
      const oe = n.taskId;
      d.value = !0, c.value = "";
      try {
        if (await ae(I, _), O) return;
        o.success(Q), g.value = "", n.taskId === oe ? await $() : r("changed");
      } catch (U) {
        !O && n.taskId === oe && (c.value = re.errorMessage(U));
      } finally {
        O || (d.value = !1);
      }
    }
    async function $() {
      await B(!1), r("changed");
    }
    function A() {
      return N("task.accept", { id: n.taskId }, t.t("已接收任务"));
    }
    function K() {
      const I = Math.max(0, Math.min(100, Math.round(Number(u.percent) || 0)));
      return N("task.progress", { id: n.taskId, percent: I, note: u.note.trim(), status: "in_progress" }, t.t("进度已更新"));
    }
    function Y() {
      return N("task.complete", { id: n.taskId, note: E.value.trim() || void 0 }, t.t("已标记完成，已通知任务负责人"));
    }
    function G() {
      const I = {
        id: n.taskId,
        target: b.target,
        reason: b.reason.trim(),
        suggestion: b.suggestion.trim()
      };
      return b.target === "time" && b.suggestedDue && (I.suggestedDue = b.suggestedDue), N("task.objection.raise", I, t.t("已提交，等待任务负责人复核")).then(() => {
        c.value || (V.value = "objection");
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
        onClick: _[0] || (_[0] = (Q) => r("close"))
      }, [..._[18] || (_[18] = [
        e.createElementVNode(
          "i",
          { class: "ri-close-line" },
          null,
          -1
          /* CACHED */
        )
      ])], 8, Pv),
      a.value && !i.value ? (e.openBlock(), e.createElementBlock("p", Uv, [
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
      c.value ? (e.openBlock(), e.createElementBlock("p", Ov, [
        _[20] || (_[20] = e.createElementVNode(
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
      i.value && v.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createElementVNode("header", Rv, [
            e.createElementVNode(
              "span",
              {
                class: e.normalizeClass(["mm-tag", e.unref(gl)(v.value)]),
                "data-test": "mm-task-status"
              },
              e.toDisplayString(e.unref(jr)(v.value)),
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
            e.createElementVNode("p", qv, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(v.value.deptName) + " · " + e.toDisplayString(v.value.assigneeName),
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
                e.toDisplayString(I.$t("任务负责人 {name}", { name: v.value.ownerName })),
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
                  class: e.normalizeClass({ bad: v.value.overdue })
                },
                [
                  e.createTextVNode(
                    e.toDisplayString(I.$t("截止 {d}", { d: e.unref(Pt)(v.value.due) })),
                    1
                    /* TEXT */
                  ),
                  h.value ? (e.openBlock(), e.createElementBlock(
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
                  v.value.overdue && v.value.overdueDays > 0 ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 1 },
                    [
                      e.createTextVNode(
                        " · " + e.toDisplayString(I.$t("逾期 {n} 天", { n: v.value.overdueDays })),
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
          e.createElementVNode("nav", Kv, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(p, (Q) => e.createElementVNode("button", {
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
                Q.key === "objection" && h.value ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  class: "mm-dot",
                  "aria-label": I.$t("有处理中的异议")
                }, null, 8, Wv)) : e.createCommentVNode("v-if", !0)
              ], 10, Hv)),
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
                    onClick: _[1] || (_[1] = (Q) => e.unref(Be)({ kind: "meeting", id: v.value.meetingId }))
                  },
                  e.toDisplayString(v.value.meetingTitle || "—"),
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
                    onClick: _[2] || (_[2] = (Q) => e.unref(Be)({ kind: "project", id: v.value.projectId }))
                  },
                  e.toDisplayString(v.value.projectName || "—"),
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
                  name: v.value.assigneeName,
                  dept: v.value.deptName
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
                  name: v.value.ownerName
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
                e.toDisplayString(v.value.title),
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
                e.toDisplayString(v.value.standard || "—"),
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
                        e.toDisplayString(I.$t("（逾期 {n} 天）", { n: v.value.overdueDays })),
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
                    class: e.normalizeClass(["mm-bar", { bad: v.value.overdue }])
                  },
                  [
                    e.createElementVNode(
                      "b",
                      {
                        style: e.normalizeStyle({ width: `${e.unref(Re)(v.value.percent)}%` })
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
                  e.toDisplayString(e.unref(Re)(v.value.percent)) + "%",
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
                e.toDisplayString(e.unref(qe)(v.value.createdAt)),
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
                    e.toDisplayString(I.$t("接收时间")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(qe)(v.value.acceptedAt)),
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
                    e.toDisplayString(I.$t("完成于")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "dd",
                    null,
                    e.toDisplayString(e.unref(qe)(v.value.doneAt)),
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
                  L.value.length ? (e.openBlock(), e.createElementBlock("ol", ek, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(L.value, (Q, oe) => (e.openBlock(), e.createElementBlock("li", { key: oe }, [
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
                              e.toDisplayString(e.unref(Lt)(i.value.names, Q.by, Q.by)),
                              1
                              /* TEXT */
                            ),
                            e.createTextVNode(
                              " " + e.toDisplayString(I.$t("更新进度到 {n}%", { n: e.unref(Re)(Q.percent) })) + " · ",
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
                  task: v.value,
                  can: i.value.can,
                  names: i.value.names,
                  onChanged: $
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
                    "onUpdate:modelValue": _[3] || (_[3] = (Q) => u.percent = Q),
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
                    u.percent,
                    void 0,
                    { number: !0 }
                  ]
                ]),
                e.withDirectives(e.createElementVNode(
                  "input",
                  {
                    "onUpdate:modelValue": _[4] || (_[4] = (Q) => u.percent = Q),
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
                    u.percent,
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
                  e.toDisplayString(v.value.status === "not_started" ? I.$t("第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」") : I.$t("做完了用「标记完成」")),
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
                  "onUpdate:modelValue": _[5] || (_[5] = (Q) => u.note = Q),
                  rows: "3",
                  placeholder: I.$t("这周做了什么、遇到什么问题"),
                  "data-test": "mm-progress-note"
                }, null, 8, rk), [
                  [e.vModelText, u.note]
                ])
              ]),
              e.createElementVNode("div", ik, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value,
                  "data-test": "mm-progress-submit",
                  onClick: K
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
                    onClick: _[6] || (_[6] = (Q) => g.value = "")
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
                e.toDisplayString(I.$t("标记后通知任务负责人 {name}；完成后不能再改进度。", { name: v.value.ownerName })),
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
                  "onUpdate:modelValue": _[7] || (_[7] = (Q) => E.value = Q),
                  rows: "3",
                  placeholder: I.$t("交付物放在哪里、和交付标准的对照")
                }, null, 8, pk), [
                  [e.vModelText, E.value]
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
                    onClick: _[8] || (_[8] = (Q) => g.value = "")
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
                e.toDisplayString(I.$t("提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。", { name: v.value.ownerName })),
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
                  e.renderList(e.unref(jt), (Q, oe) => (e.openBlock(), e.createElementBlock(
                    "label",
                    {
                      key: oe,
                      class: e.normalizeClass({ on: b.target === oe })
                    },
                    [
                      e.withDirectives(e.createElementVNode("input", {
                        "onUpdate:modelValue": _[9] || (_[9] = (U) => b.target = U),
                        type: "radio",
                        value: oe
                      }, null, 8, $k), [
                        [e.vModelRadio, b.target]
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
                  "onUpdate:modelValue": _[10] || (_[10] = (Q) => b.reason = Q),
                  rows: "3",
                  placeholder: I.$t("为什么按原方案做不了"),
                  "data-test": "mm-raise-reason"
                }, null, 8, Vk), [
                  [e.vModelText, b.reason]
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
                  "onUpdate:modelValue": _[11] || (_[11] = (Q) => b.suggestion = Q),
                  rows: "2",
                  placeholder: I.$t("你建议怎么调整"),
                  "data-test": "mm-raise-suggestion"
                }, null, 8, bk), [
                  [e.vModelText, b.suggestion]
                ])
              ]),
              b.target === "time" ? (e.openBlock(), e.createElementBlock("label", hk, [
                e.createElementVNode(
                  "span",
                  null,
                  e.toDisplayString(I.$t("建议的新截止日")),
                  1
                  /* TEXT */
                ),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": _[12] || (_[12] = (Q) => b.suggestedDue = Q),
                  type: "date",
                  min: e.unref(Vl)(),
                  "data-test": "mm-raise-due"
                }, null, 8, _k), [
                  [e.vModelText, b.suggestedDue]
                ])
              ])) : e.createCommentVNode("v-if", !0),
              e.createElementVNode("div", Bk, [
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn primary sm",
                  disabled: d.value || !b.reason.trim() || !b.suggestion.trim(),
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
                    onClick: _[13] || (_[13] = (Q) => g.value = "")
                  },
                  e.toDisplayString(I.$t("取消")),
                  1
                  /* TEXT */
                )
              ])
            ])) : e.createCommentVNode("v-if", !0)
          ]),
          R.value && !g.value ? (e.openBlock(), e.createElementBlock("footer", wk, [
            k.value.accept ? (e.openBlock(), e.createElementBlock("button", {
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
                e.toDisplayString(I.$t("接收任务")),
                1
                /* TEXT */
              )
            ], 8, Dk)) : e.createCommentVNode("v-if", !0),
            k.value.object ? (e.openBlock(), e.createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-object",
              onClick: _[14] || (_[14] = (Q) => y("raise"))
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
            ], 8, Ck)) : e.createCommentVNode("v-if", !0),
            k.value.progress ? (e.openBlock(), e.createElementBlock("button", {
              key: 2,
              type: "button",
              class: "ss-btn primary",
              disabled: d.value,
              "data-test": "mm-task-progress",
              onClick: _[15] || (_[15] = (Q) => y("progress"))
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
            ], 8, Tk)) : e.createCommentVNode("v-if", !0),
            k.value.complete ? (e.openBlock(), e.createElementBlock("button", {
              key: 3,
              type: "button",
              class: "ss-btn",
              disabled: d.value,
              "data-test": "mm-task-complete",
              onClick: _[16] || (_[16] = (Q) => y("complete"))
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
            ], 8, Ik)) : e.createCommentVNode("v-if", !0),
            k.value.change ? (e.openBlock(), e.createElementBlock("button", {
              key: 4,
              type: "button",
              class: "ss-btn ghost",
              disabled: d.value,
              "data-test": "mm-task-change",
              onClick: _[17] || (_[17] = (Q) => y("raise"))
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
            ], 8, Mk)) : e.createCommentVNode("v-if", !0)
          ])) : e.createCommentVNode("v-if", !0)
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0)
    ], 10, Fv));
  }
}), jk = /* @__PURE__ */ ue(Ak, [["__scopeId", "data-v-65cdd2a9"]]), zk = ["aria-label"], Lk = /* @__PURE__ */ e.defineComponent({
  __name: "TaskDetailDialog",
  props: {
    taskId: {},
    refreshSeq: { default: 0 }
  },
  emits: ["close", "changed", "role"],
  setup(l, { emit: s }) {
    const n = s, r = e.ref(null), p = e.ref(!1);
    let o = null;
    function i() {
      p.value && n("close"), p.value = !1;
    }
    function a(d) {
      d.key === "Escape" && !d.defaultPrevented && n("close");
    }
    return e.onMounted(() => {
      o = document.activeElement instanceof HTMLElement ? document.activeElement : null, document.addEventListener("keydown", a), e.nextTick(() => r.value?.focus({ preventScroll: !0 }));
    }), e.onBeforeUnmount(() => {
      document.removeEventListener("keydown", a), o?.isConnected && o.focus({ preventScroll: !0 });
    }), (d, c) => (e.openBlock(), e.createBlock(e.Teleport, { to: "body" }, [
      e.createElementVNode(
        "div",
        {
          class: "mm-tdd-overlay",
          "data-test": "mm-task-dialog",
          onMousedown: c[3] || (c[3] = e.withModifiers((V) => p.value = !0, ["self"])),
          onMouseup: e.withModifiers(i, ["self"])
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
            e.createVNode(jk, {
              "task-id": l.taskId,
              "refresh-seq": l.refreshSeq,
              "in-dialog": "",
              onClose: c[0] || (c[0] = (V) => n("close")),
              onChanged: c[1] || (c[1] = (V) => n("changed")),
              onRole: c[2] || (c[2] = (V) => n("role", V))
            }, null, 8, ["task-id", "refresh-seq"])
          ], 8, zk)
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
}, Rk = { class: "mm-tasks__card" }, qk = { class: "mm-tasks__main" }, Kk = {
  class: "mm-tasks__bar",
  "data-test": "mm-tasks-filters"
}, Hk = ["aria-label"], Wk = ["aria-selected", "title", "data-test", "onClick"], Gk = ["disabled", "aria-label", "title"], Yk = {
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
  setup(l, { expose: s, emit: n }) {
    const r = [
      { key: "received", title: t.t("我接收的"), hint: t.t("下发给我的部门、由我接收和执行的任务") },
      { key: "assigned", title: t.t("我分派的"), hint: t.t("我作为任务负责人确认下发的任务") },
      { key: "all", title: t.t("全部任务"), hint: t.t("我参与的项目里的全部任务") }
    ], p = {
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
    function i(q) {
      const W = o.find((j) => j.key === q);
      return W ? W.key === "any" ? { dueFrom: "", dueTo: "" } : W.key === "since7" ? { dueFrom: tl(W.days).dueFrom, dueTo: "" } : tl(W.days) : null;
    }
    function a() {
      return { projectId: "", meetingId: "", name: "", assigneeId: "", ownerId: "", status: "", ...i("since7") };
    }
    const d = e.ref("all"), c = e.reactive(a()), V = e.ref([]), g = e.ref(""), u = e.ref(0), E = e.ref(!1), b = e.ref(!1), v = e.ref(""), k = n, h = e.computed(() => ({ projects: R.value, ...Pr(V.value, c) })), R = e.computed(() => {
      const q = /* @__PURE__ */ new Map();
      for (const W of V.value) {
        const j = q.get(W.projectId) ?? { id: W.projectId, label: W.projectName || W.projectId, count: 0 };
        j.count += 1, q.set(W.projectId, j);
      }
      return [...q.values()];
    }), L = e.computed(() => Bt(V.value, c)), w = e.computed(() => !c.dueFrom && !c.dueTo ? 0 : Bt(V.value, c, ["due"]).length - L.value.length), C = e.computed({
      get() {
        const q = o.find((W) => {
          const j = i(W.key);
          return j.dueFrom === c.dueFrom && j.dueTo === c.dueTo;
        });
        return q ? q.key : "custom";
      },
      set(q) {
        const W = i(q);
        W && Object.assign(c, W);
      }
    }), M = e.computed(() => {
      const q = o.find((ne) => ne.key === C.value);
      if (q) return q.label;
      const W = `${(/* @__PURE__ */ new Date()).getFullYear()}-`, j = (ne) => ne.startsWith(W) ? ne.slice(W.length) : ne;
      return `${c.dueFrom ? j(c.dueFrom) : "…"} ~ ${c.dueTo ? j(c.dueTo) : "…"}`;
    }), O = e.computed(() => JSON.stringify(c) !== JSON.stringify(a())), B = e.computed(() => E.value && !b.value ? t.t("加载中…") : V.value.length ? t.t("没有符合筛选条件的任务") : p[d.value]);
    function y() {
      Object.assign(c, a());
    }
    e.watch(h, (q) => {
      c.projectId && !q.projects.some((W) => W.id === c.projectId) && (c.projectId = ""), c.meetingId && !q.meetings.some((W) => W.id === c.meetingId) && (c.meetingId = ""), c.assigneeId && !q.assignees.some((W) => W.id === c.assigneeId) && (c.assigneeId = ""), c.ownerId && !q.owners.some((W) => W.id === c.ownerId) && (c.ownerId = ""), c.status && !q.statuses.some((W) => W.id === c.status) && (c.status = "");
    });
    let N = 0;
    async function $() {
      const q = ++N;
      E.value = !0;
      try {
        const W = await ae("task.list", { view: d.value });
        if (q !== N) return;
        V.value = Array.isArray(W) ? W : [], b.value = !0, v.value = "";
      } catch (W) {
        q === N && (v.value = re.errorMessage(W));
      } finally {
        q === N && (E.value = !1);
      }
    }
    async function A() {
      u.value += 1, await $();
    }
    e.watch(d, () => {
      $();
    });
    function K(q) {
      Vt.value = q, k("role", q);
    }
    e.watch(g, (q) => {
      q || K("");
    });
    function Y() {
      const q = Fe.value;
      q.tab !== "tasks" || q.link?.kind !== "task" || (g.value = q.link.id);
    }
    e.watch(() => Fe.value.seq, Y);
    let G = null, I = null, _ = 0;
    function Q() {
      G && clearTimeout(G), G = setTimeout(() => {
        G = null, _ = Date.now(), A();
      }, 250);
    }
    function oe() {
      G || Date.now() - _ < 800 || Q();
    }
    s({ refresh: oe });
    let U = !1;
    return e.onMounted(async () => {
      Y(), _ = Date.now(), await A(), !U && (I = Ke((q) => {
        q.type !== "changed" || !["all", "task", "meeting", "project", "org"].includes(q.scope) || Q();
      }));
    }), e.onBeforeUnmount(() => {
      U = !0, I?.(), I = null, G && clearTimeout(G), Vt.value = "";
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
      v.value ? (e.openBlock(), e.createElementBlock("p", Ok, [
        W[13] || (W[13] = e.createElementVNode(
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
      e.createElementVNode("section", Rk, [
        e.createElementVNode("div", qk, [
          e.createCommentVNode(`
          筛选（2026-12-02 统一样式）：同一个筛选控件 FilterMenu。表格里有对应列的在表头筛（任务名称 / 部门负责人 / 截止 / 状态），
          没有对应列的放在顶部这一行（项目 / 会议 / 派发人）。
        `),
          e.createElementVNode("div", Kk, [
            e.createElementVNode("div", {
              class: "mm-seg",
              role: "tablist",
              "aria-label": q.$t("任务视图")
            }, [
              (e.openBlock(), e.createElementBlock(
                e.Fragment,
                null,
                e.renderList(r, (j) => e.createElementVNode("button", {
                  key: j.key,
                  type: "button",
                  role: "tab",
                  "aria-selected": d.value === j.key,
                  class: e.normalizeClass({ on: d.value === j.key }),
                  title: j.hint,
                  "data-test": `mm-tasks-view-${j.key}`,
                  onClick: (ne) => d.value = j.key
                }, e.toDisplayString(j.title), 11, Wk)),
                64
                /* STABLE_FRAGMENT */
              ))
            ], 8, Hk),
            e.createVNode(Ge, {
              modelValue: c.projectId,
              "onUpdate:modelValue": W[0] || (W[0] = (j) => c.projectId = j),
              label: q.$t("项目"),
              options: h.value.projects,
              "data-test": "mm-tasks-project"
            }, null, 8, ["modelValue", "label", "options"]),
            e.createVNode(Ge, {
              modelValue: c.meetingId,
              "onUpdate:modelValue": W[1] || (W[1] = (j) => c.meetingId = j),
              label: q.$t("会议"),
              options: h.value.meetings,
              disabled: !h.value.meetings.length,
              "data-test": "mm-tasks-meeting"
            }, null, 8, ["modelValue", "label", "options", "disabled"]),
            e.createVNode(Ge, {
              modelValue: c.ownerId,
              "onUpdate:modelValue": W[2] || (W[2] = (j) => c.ownerId = j),
              label: q.$t("派发人"),
              options: h.value.owners,
              disabled: !h.value.owners.length,
              hint: q.$t("任务负责人（确认方案、把任务派发出去的人）"),
              "data-test": "mm-tasks-owner"
            }, null, 8, ["modelValue", "label", "options", "disabled", "hint"]),
            O.value ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-link mm-tasks__reset",
              "data-test": "mm-tasks-reset",
              onClick: y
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
              disabled: E.value,
              "aria-label": q.$t("刷新"),
              title: q.$t("刷新"),
              onClick: A
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(E.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                onClick: W[3] || (W[3] = (j) => C.value = "any")
              },
              e.toDisplayString(q.$t("不限日期")),
              1
              /* TEXT */
            )
          ])) : e.createCommentVNode("v-if", !0),
          e.createVNode(wp, {
            tasks: L.value,
            "selected-id": g.value,
            actions: "",
            "empty-text": B.value,
            onSelect: W[10] || (W[10] = (j) => g.value = j.id),
            onView: W[11] || (W[11] = (j) => g.value = j.id)
          }, {
            "head-title": e.withCtx(() => [
              e.createVNode(Ge, {
                variant: "head",
                label: q.$t("任务"),
                active: !!c.name.trim(),
                value: c.name.trim(),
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
                      "onUpdate:modelValue": W[4] || (W[4] = (j) => c.name = j),
                      type: "search",
                      placeholder: q.$t("任务名称（支持模糊匹配）"),
                      "aria-label": q.$t("任务名称"),
                      "data-test": "mm-tasks-name"
                    }, null, 8, Qk), [
                      [e.vModelText, c.name]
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
                    c.name ? (e.openBlock(), e.createElementBlock(
                      "button",
                      {
                        key: 0,
                        type: "button",
                        class: "ss-link",
                        "data-test": "mm-tasks-name-clear",
                        onClick: W[5] || (W[5] = (j) => c.name = "")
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
                modelValue: c.assigneeId,
                "onUpdate:modelValue": W[6] || (W[6] = (j) => c.assigneeId = j),
                variant: "head",
                label: q.$t("部门负责人"),
                options: h.value.assignees,
                hint: q.$t("部门负责人（接收并执行任务的人）"),
                "data-test": "mm-tasks-assignee"
              }, null, 8, ["modelValue", "label", "options", "hint"])
            ]),
            "head-due": e.withCtx(() => [
              e.createVNode(Ge, {
                variant: "head",
                label: q.$t("截止"),
                active: !!(c.dueFrom || c.dueTo),
                value: M.value,
                "data-test": "mm-tasks-due"
              }, {
                default: e.withCtx(({ close: j }) => [
                  e.createElementVNode("ul", {
                    class: "mm-fm-pop__list",
                    role: "listbox",
                    "aria-label": q.$t("截止日期范围")
                  }, [
                    (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(o, (ne) => e.createElementVNode("li", {
                        key: ne.key
                      }, [
                        e.createElementVNode("button", {
                          type: "button",
                          role: "option",
                          class: e.normalizeClass(["mm-fm-pop__opt", { on: C.value === ne.key }]),
                          "aria-selected": C.value === ne.key,
                          "data-test": `mm-tasks-due-preset-${ne.key}`,
                          onClick: (f) => {
                            C.value = ne.key, j();
                          }
                        }, [
                          e.createElementVNode(
                            "span",
                            null,
                            e.toDisplayString(ne.label),
                            1
                            /* TEXT */
                          ),
                          C.value === ne.key ? (e.openBlock(), e.createElementBlock("i", eg)) : e.createCommentVNode("v-if", !0)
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
                      "onUpdate:modelValue": W[7] || (W[7] = (ne) => c.dueFrom = ne),
                      type: "date",
                      max: c.dueTo || void 0,
                      "aria-label": q.$t("开始日期"),
                      "data-test": "mm-tasks-due-from"
                    }, null, 8, ng), [
                      [e.vModelText, c.dueFrom]
                    ]),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(q.$t("至")),
                      1
                      /* TEXT */
                    ),
                    e.withDirectives(e.createElementVNode("input", {
                      "onUpdate:modelValue": W[8] || (W[8] = (ne) => c.dueTo = ne),
                      type: "date",
                      min: c.dueFrom || void 0,
                      "aria-label": q.$t("结束日期"),
                      "data-test": "mm-tasks-due-to"
                    }, null, 8, ag), [
                      [e.vModelText, c.dueTo]
                    ])
                  ], 8, lg)
                ]),
                _: 1
                /* STABLE */
              }, 8, ["label", "active", "value"])
            ]),
            "head-status": e.withCtx(() => [
              e.createVNode(Ge, {
                modelValue: c.status,
                "onUpdate:modelValue": W[9] || (W[9] = (j) => c.status = j),
                variant: "head",
                label: q.$t("状态"),
                options: h.value.statuses,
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
        "refresh-seq": u.value,
        onClose: W[12] || (W[12] = (j) => g.value = ""),
        onChanged: A,
        onRole: K
      }, null, 8, ["task-id", "refresh-seq"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), sg = /* @__PURE__ */ ue(og, [["__scopeId", "data-v-53496bad"]]), rg = { day: 30, week: 12, month: 4 }, ig = 864e5;
function tt(l) {
  const s = new Date(l);
  return new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime();
}
function cg(l) {
  const s = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(l || ""));
  if (!s) return null;
  const n = new Date(Number(s[1]), Number(s[2]) - 1, Number(s[3])).getTime();
  return Number.isFinite(n) ? n : null;
}
function ze(l, s) {
  const n = new Date(l);
  return new Date(n.getFullYear(), n.getMonth(), n.getDate() + s).getTime();
}
function _l(l, s) {
  return Math.round((s - l) / ig);
}
function dg(l) {
  return l.status === "done" ? "ok" : l.objection && l.objection.stage !== "resolved" ? "warn" : l.overdue ? "bad" : l.status === "to_accept" ? "muted" : "brand";
}
function mg(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth(), 1).getTime();
  const r = (n.getDay() + 6) % 7;
  return ze(tt(l), -r);
}
function ug(l, s) {
  const n = new Date(l);
  if (s === "month") return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime();
  const r = (7 - (n.getDay() + 6) % 7) % 7;
  return ze(tt(l), r);
}
function Bl(l, s, n, r) {
  const p = tt(n), o = s.filter((v) => v.status !== "cancelled"), i = (v) => {
    const k = tt(v.createdAt || n), h = cg(v.due);
    let R = h !== null ? ze(h, 1) : Math.max(ze(p, 1), ze(k, 1));
    R <= k && (R = ze(k, 1));
    const L = v.status === "done" && v.doneAt ? tt(v.doneAt) : void 0, w = v.overdue && h !== null && v.status !== "done" && p >= R ? ze(p, 1) : void 0;
    return { id: v.id, title: v.title, start: k, end: R, noDue: h === null, doneDay: L, lateUntil: w, percent: Math.max(0, Math.min(100, Math.round(v.percent || 0))), tone: dg(v), task: v };
  }, a = (v, k) => v.start - k.start || v.end - k.end || v.title.localeCompare(k.title), d = (v, k) => {
    const h = k.map(i).sort(a), R = [
      ...h.flatMap((L) => [L.start, L.end, ...L.lateUntil ? [L.lateUntil] : []]),
      ...v ? [v.day, ze(v.day, 1)] : []
    ];
    return {
      meeting: v,
      tasks: h,
      span: h.length ? { start: Math.min(...R), end: Math.max(...R) } : null,
      done: k.filter((L) => L.status === "done").length,
      overdue: k.filter((L) => L.overdue && L.status !== "done").length
    };
  }, c = new Set(l.map((v) => v.id)), V = [...l].sort((v, k) => v.time - k.time || v.title.localeCompare(k.title)).map((v) => d({ ...v, day: tt(v.time) }, o.filter((k) => k.meetingId === v.id))), g = o.filter((v) => !c.has(v.meetingId));
  g.length && V.push(d(null, g));
  const u = [p, ze(p, 1), ...V.flatMap((v) => [...v.span ? [v.span.start, v.span.end] : [], ...v.meeting ? [v.meeting.day] : []])], E = mg(ze(Math.min(...u), -2), r), b = ug(ze(Math.max(...u), 3), r);
  return { from: E, to: b, days: _l(E, b), today: p, groups: V };
}
function pg(l, s, n) {
  const r = Bl(l, s, n, "day");
  return r.days <= 50 ? "day" : r.days <= 220 ? "week" : "month";
}
function vg(l, s) {
  const n = [];
  let r = l;
  for (; r < s; ) {
    const p = new Date(r), o = Math.min(new Date(p.getFullYear(), p.getMonth() + 1, 1).getTime(), s);
    n.push({ start: r, end: o, label: `${p.getFullYear()}-${String(p.getMonth() + 1).padStart(2, "0")}` }), r = o;
  }
  return n;
}
function kg(l, s, n) {
  if (n === "month") return [];
  const r = [];
  for (let p = l; p < s; p = ze(p, n === "day" ? 1 : 7)) {
    const o = new Date(p);
    r.push(n === "day" ? { at: p, label: String(o.getDate()), weekend: o.getDay() === 0 || o.getDay() === 6 } : { at: p, label: `${o.getMonth() + 1}/${o.getDate()}` });
  }
  return r;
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
}, wg = { class: "mm-gantt__body" }, Dg = ["title"], Cg = ["data-test"], Tg = { class: "mm-gantt__label" }, Ig = ["aria-expanded", "aria-label", "disabled", "onClick"], Mg = ["title", "onClick"], Ag = {
  key: 1,
  class: "mm-gantt__name static"
}, jg = { class: "mm-gantt__track" }, zg = ["title", "aria-label"], Lg = ["data-test"], Fg = { class: "mm-gantt__label" }, Pg = ["title", "onClick"], Ug = { class: "mm-gantt__track" }, Og = ["title", "aria-label", "data-test", "onClick"], Rg = ["title", "data-test"], qg = ["title"], yt = 260, Kg = /* @__PURE__ */ e.defineComponent({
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
    ], r = () => s.now ?? Date.now(), p = e.ref(pg(s.meetings, s.tasks, r())), o = e.computed(() => Bl(s.meetings, s.tasks, r(), p.value)), i = e.computed(() => rg[p.value]), a = e.computed(() => o.value.days * i.value), d = e.computed(() => vg(o.value.from, o.value.to)), c = e.computed(() => kg(o.value.from, o.value.to, p.value)), V = (y) => _l(o.value.from, y) * i.value, g = e.computed(() => s.tasks.filter((y) => y.status !== "cancelled")), u = e.computed(() => g.value.length), E = e.computed(() => g.value.filter((y) => y.status === "done").length), b = e.computed(() => g.value.filter((y) => y.overdue && y.status !== "done").length), v = e.reactive(/* @__PURE__ */ new Set()), k = (y) => y.meeting?.id || "__other", h = (y) => y.tasks.length > 0 && !v.has(k(y));
    function R(y) {
      const N = k(y);
      v.has(N) ? v.delete(N) : v.add(N);
    }
    function L(y) {
      return y === "failed" ? "bad" : y === "dispatched" || y === "ended" ? "ok" : "brand";
    }
    function w(y) {
      return y.task.status === "done" ? _t(y.task) : `${y.percent}% · ${_t(y.task)}`;
    }
    function C(y) {
      const N = [
        y.title,
        t.t("负责人 {name}", { name: [y.task.assigneeName, y.task.deptName].filter(Boolean).join(" · ") }),
        t.t("下发 {d}", { d: Ye(y.task.createdAt) }) + " · " + (y.noDue ? t.t("没有截止日") : t.t("截止 {d}", { d: y.task.due })),
        `${w(y)}${y.task.overdue && y.task.status !== "done" ? ` · ${t.t("逾期 {n} 天", { n: y.task.overdueDays })}` : ""}`
      ];
      return y.doneDay !== void 0 && N.push(t.t("完成于 {d}", { d: Ye(y.task.doneAt) })), N.join(`
`);
    }
    const M = e.ref(null);
    function O(y = !1) {
      const N = M.value;
      if (!N) return;
      const $ = typeof getComputedStyle == "function" && getComputedStyle(N).direction === "rtl", A = Math.max(0, V(o.value.today) - (N.clientWidth - yt) / 3) * ($ ? -1 : 1);
      y && typeof N.scrollTo == "function" ? N.scrollTo({ left: A, behavior: "smooth" }) : N.scrollLeft = A;
    }
    function B(y) {
      p.value = y, e.nextTick(() => O());
    }
    return e.onMounted(() => {
      e.nextTick(() => O());
    }), e.watch(M, (y) => {
      y && e.nextTick(() => O());
    }), (y, N) => (e.openBlock(), e.createElementBlock("div", gg, [
      e.createElementVNode("div", yg, [
        e.createElementVNode(
          "span",
          fg,
          e.toDisplayString(y.$t("{m} 场会议 · {t} 项任务（已完成 {d}，逾期 {o}）", { m: l.meetings.length, t: u.value, d: E.value, o: b.value })),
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
          "aria-label": y.$t("图例")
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
              e.toDisplayString(y.$t("会议")),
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
              e.toDisplayString(y.$t("进行中")),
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
              e.toDisplayString(y.$t("待接收")),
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
              e.toDisplayString(y.$t("已完成")),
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
              e.toDisplayString(y.$t("异议处理中")),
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
              e.toDisplayString(y.$t("逾期")),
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
              e.toDisplayString(y.$t("今天")),
              1
              /* TEXT */
            )
          ])
        ], 8, $g),
        e.createElementVNode("div", {
          class: "mm-gantt__scale",
          role: "tablist",
          "aria-label": y.$t("时间刻度")
        }, [
          (e.openBlock(), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(n, ($) => e.createElementVNode("button", {
              key: $.key,
              type: "button",
              role: "tab",
              "aria-selected": p.value === $.key,
              class: e.normalizeClass({ on: p.value === $.key }),
              "data-test": `mm-gantt-scale-${$.key}`,
              onClick: (A) => B($.key)
            }, e.toDisplayString($.label), 11, Vg)),
            64
            /* STABLE_FRAGMENT */
          ))
        ], 8, Ng),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-gantt-today",
          onClick: N[0] || (N[0] = ($) => O(!0))
        }, [
          N[8] || (N[8] = e.createElementVNode(
            "i",
            { class: "ri-focus-3-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(y.$t("回到今天")),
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
          class: e.normalizeClass(["mm-gantt__frame", `scale-${p.value}`]),
          style: e.normalizeStyle({ "--lw": `${yt}px`, "--cw": `${a.value}px`, "--px": `${i.value}px` })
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
                  e.toDisplayString(y.$t("会议 / 任务")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", _g, [
                  e.createElementVNode("div", Bg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(d.value, ($) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: $.start,
                          style: e.normalizeStyle({ insetInlineStart: `${V($.start)}px`, width: `${V($.end) - V($.start)}px` })
                        },
                        e.toDisplayString($.label),
                        5
                        /* TEXT, STYLE */
                      ))),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ]),
                  c.value.length ? (e.openBlock(), e.createElementBlock("div", Sg, [
                    (e.openBlock(!0), e.createElementBlock(
                      e.Fragment,
                      null,
                      e.renderList(c.value, ($) => (e.openBlock(), e.createElementBlock(
                        "span",
                        {
                          key: $.at,
                          class: e.normalizeClass({ we: $.weekend, today: $.at === o.value.today }),
                          style: e.normalizeStyle({ insetInlineStart: `${V($.at)}px`, width: `${p.value === "day" ? i.value : i.value * 7}px` })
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
              e.createElementVNode("div", wg, [
                e.createElementVNode("div", {
                  class: "mm-gantt__today",
                  style: e.normalizeStyle({ insetInlineStart: `${yt + V(o.value.today) + i.value / 2}px` }),
                  title: y.$t("今天"),
                  "aria-hidden": "true"
                }, null, 12, Dg),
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
                        e.createElementVNode("div", Tg, [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "mm-gantt__fold",
                            "aria-expanded": h($),
                            "aria-label": h($) ? y.$t("收起") : y.$t("展开"),
                            disabled: !$.tasks.length,
                            onClick: (A) => R($)
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(h($) ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")
                              },
                              null,
                              2
                              /* CLASS */
                            )
                          ], 8, Ig),
                          $.meeting ? (e.openBlock(), e.createElementBlock("button", {
                            key: 0,
                            type: "button",
                            class: "mm-gantt__name",
                            title: y.$t("打开会议：{t}", { t: $.meeting.title }),
                            onClick: (A) => e.unref(Be)({ kind: "meeting", id: $.meeting.id })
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
                                e.toDisplayString(e.unref(Ye)($.meeting.time)) + " · " + e.toDisplayString(e.unref(Ct)[$.meeting.status] || $.meeting.status),
                                1
                                /* TEXT */
                              ),
                              $.tasks.length ? (e.openBlock(), e.createElementBlock(
                                e.Fragment,
                                { key: 0 },
                                [
                                  e.createTextVNode(
                                    " · " + e.toDisplayString(y.$t("{d}/{n} 项完成", { d: $.done, n: $.tasks.length })),
                                    1
                                    /* TEXT */
                                  )
                                ],
                                64
                                /* STABLE_FRAGMENT */
                              )) : e.createCommentVNode("v-if", !0)
                            ])
                          ], 8, Mg)) : (e.openBlock(), e.createElementBlock("span", Ag, [
                            e.createElementVNode(
                              "strong",
                              null,
                              e.toDisplayString(y.$t("其他任务")),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode(
                              "small",
                              null,
                              e.toDisplayString(y.$t("不属于上面任何一场会议")) + " · " + e.toDisplayString(y.$t("{d}/{n} 项完成", { d: $.done, n: $.tasks.length })),
                              1
                              /* TEXT */
                            )
                          ]))
                        ]),
                        e.createElementVNode("div", jg, [
                          $.span ? (e.openBlock(), e.createElementBlock(
                            "i",
                            {
                              key: 0,
                              class: "mm-gantt__span",
                              style: e.normalizeStyle({ insetInlineStart: `${V($.span.start)}px`, width: `${V($.span.end) - V($.span.start)}px` }),
                              "aria-hidden": "true"
                            },
                            null,
                            4
                            /* STYLE */
                          )) : e.createCommentVNode("v-if", !0),
                          $.meeting ? (e.openBlock(), e.createElementBlock("i", {
                            key: 1,
                            class: e.normalizeClass(["mm-gantt__dia", L($.meeting.status)]),
                            style: e.normalizeStyle({ insetInlineStart: `${V($.meeting.day) + i.value / 2}px` }),
                            title: `${$.meeting.title} · ${e.unref(et)($.meeting.time)}`,
                            role: "img",
                            "aria-label": y.$t("{t}，{d} 开会", { t: $.meeting.title, d: e.unref(Ye)($.meeting.time) })
                          }, null, 14, zg)) : e.createCommentVNode("v-if", !0)
                        ])
                      ], 8, Cg),
                      e.createCommentVNode(" 任务行 "),
                      h($) ? (e.openBlock(!0), e.createElementBlock(
                        e.Fragment,
                        { key: 0 },
                        e.renderList($.tasks, (A) => (e.openBlock(), e.createElementBlock("div", {
                          key: A.id,
                          class: "mm-gantt__row task",
                          "data-test": `mm-gantt-t-${A.id}`
                        }, [
                          e.createElementVNode("div", Fg, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: "mm-gantt__name task",
                              title: y.$t("打开任务：{t}", { t: A.title }),
                              onClick: (K) => e.unref(Be)({ kind: "task", id: A.id })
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
                            ], 8, Pg)
                          ]),
                          e.createElementVNode("div", Ug, [
                            e.createElementVNode("button", {
                              type: "button",
                              class: e.normalizeClass(["mm-gantt__task", [A.tone, { nodue: A.noDue }]]),
                              style: e.normalizeStyle({ insetInlineStart: `${V(A.start)}px`, width: `${Math.max(i.value, V(A.end) - V(A.start))}px` }),
                              title: C(A),
                              "aria-label": C(A),
                              "data-test": `mm-gantt-bar-${A.id}`,
                              onClick: (K) => e.unref(Be)({ kind: "task", id: A.id })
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
                            ], 14, Og),
                            A.lateUntil ? (e.openBlock(), e.createElementBlock("i", {
                              key: 0,
                              class: "mm-gantt__late",
                              style: e.normalizeStyle({ insetInlineStart: `${V(A.end)}px`, width: `${V(A.lateUntil) - V(A.end)}px` }),
                              title: y.$t("逾期 {n} 天", { n: A.task.overdueDays }),
                              "data-test": `mm-gantt-late-${A.id}`
                            }, null, 12, Rg)) : e.createCommentVNode("v-if", !0),
                            A.doneDay !== void 0 ? (e.openBlock(), e.createElementBlock("i", {
                              key: 1,
                              class: "mm-gantt__done",
                              style: e.normalizeStyle({ insetInlineStart: `${V(A.doneDay) + i.value / 2}px` }),
                              title: y.$t("完成于 {d}", { d: e.unref(Ye)(A.task.doneAt) }),
                              "aria-hidden": "true"
                            }, null, 12, qg)) : e.createCommentVNode("v-if", !0),
                            e.createElementVNode(
                              "span",
                              {
                                class: e.normalizeClass(["mm-gantt__pct", A.tone]),
                                style: e.normalizeStyle({ insetInlineStart: `${Math.max(V(A.end), A.lateUntil ? V(A.lateUntil) : 0) + 6}px` })
                              },
                              e.toDisplayString(w(A)),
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
        e.toDisplayString(y.$t("这个项目还没有会议和任务")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Hg = /* @__PURE__ */ ue(Kg, [["__scopeId", "data-v-48979b6d"]]), Wg = {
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
    const s = l, n = e.computed(() => s.report.stats ?? { total: 0, done: 0, cancelled: 0, overdue: 0, onTime: 0, late: 0, completionRate: 0 }), r = e.computed(() => It.renderMarkdown(s.report.markdown || ""));
    return (p, o) => (e.openBlock(), e.createElementBlock("article", Wg, [
      e.createElementVNode("header", Gg, [
        e.createElementVNode("div", Yg, [
          e.createElementVNode(
            "strong",
            null,
            e.toDisplayString(l.report.kind === "summary" ? p.$t("项目总结报告") : p.$t("进度汇总报告")),
            1
            /* TEXT */
          ),
          l.report.periodFrom && l.report.periodTo ? (e.openBlock(), e.createElementBlock(
            "span",
            Jg,
            e.toDisplayString(p.$t("统计区间 {a} ~ {b}", { a: e.unref(zt)(l.report.periodFrom), b: e.unref(zt)(l.report.periodTo) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(p.$t("生成于 {t}", { t: e.unref(qe)(l.report.generatedAt) })),
            1
            /* TEXT */
          ),
          l.report.editedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Qg,
            e.toDisplayString(p.$t("修改于 {t}", { t: e.unref(qe)(l.report.editedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          l.report.approvedAt ? (e.openBlock(), e.createElementBlock(
            "span",
            Xg,
            e.toDisplayString(p.$t("{who} 于 {t} 审核通过", { who: l.approverName || "—", t: e.unref(qe)(l.report.approvedAt) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("ul", {
          class: "mm-rv__stats",
          "aria-label": p.$t("统计（由系统计算）")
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
              e.toDisplayString(p.$t("已完成")),
              1
              /* TEXT */
            )
          ]),
          e.createElementVNode("li", null, [
            e.createElementVNode(
              "b",
              null,
              e.toDisplayString(e.unref(Re)(n.value.completionRate)) + "%",
              1
              /* TEXT */
            ),
            e.createElementVNode(
              "small",
              null,
              e.toDisplayString(p.$t("完成率")),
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
              e.toDisplayString(p.$t("按期")),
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
                e.toDisplayString(p.$t("延期")),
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
                e.toDisplayString(p.$t("逾期")),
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
              e.toDisplayString(p.$t("已取消")),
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
            e.toDisplayString(p.$t("报告里的数字由系统按任务数据计算，模型只写叙述")),
            1
            /* TEXT */
          )
        ])
      ]),
      e.createCommentVNode(" eslint-disable-next-line vue/no-v-html -- renderMarkdown 出口已净化 "),
      e.createElementVNode("div", {
        class: "mm-rv__md",
        innerHTML: r.value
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = $e.useNotificationStore(), o = e.ref(!1), i = e.ref(""), a = e.ref(0), d = e.ref(""), c = e.ref(null);
    let V = null;
    const g = e.computed(() => {
      const B = [...n.project.weeklyReports ?? []];
      return c.value && !B.some((y) => y.id === c.value.id) && B.push(c.value), B.sort((y, N) => N.generatedAt - y.generatedAt);
    }), u = e.computed(() => g.value.find((B) => B.id === d.value) ?? g.value[0] ?? null), E = e.computed(() => ve.value?.settings.reportCycleDays ?? 7);
    e.watch(() => [n.project.id, n.focusReportId], () => {
      d.value = n.focusReportId && g.value.some((B) => B.id === n.focusReportId) ? n.focusReportId : "";
    }, { immediate: !0 }), e.watch(() => n.project.id, () => {
      c.value = null, i.value = "";
    });
    const b = e.ref(null), v = e.reactive({ left: !1, right: !1 });
    function k() {
      const B = b.value;
      if (!B) {
        v.left = !1, v.right = !1;
        return;
      }
      const y = B.scrollWidth - B.clientWidth, N = Math.abs(B.scrollLeft), $ = getComputedStyle(B).direction === "rtl", A = N <= 1, K = N >= y - 1;
      v.left = y > 1 && ($ ? !K : !A), v.right = y > 1 && ($ ? !A : !K);
    }
    function h(B) {
      const y = b.value;
      y && y.scrollBy({ left: B * Math.max(160, y.clientWidth * 0.8), behavior: "smooth" });
    }
    function R(B) {
      const y = b.value;
      !y || y.scrollWidth <= y.clientWidth || Math.abs(B.deltaY) <= Math.abs(B.deltaX) || (y.scrollLeft += B.deltaY, B.preventDefault());
    }
    function L(B) {
      e.nextTick(() => {
        b.value?.querySelector(`[data-id="${CSS.escape(B)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    }
    function w(B) {
      d.value = B, L(B);
    }
    function C(B) {
      const y = g.value;
      if (!y.length) return;
      const N = b.value ? getComputedStyle(b.value).direction === "rtl" : !1, $ = Math.max(0, y.findIndex((K) => K.id === u.value?.id));
      let A = $;
      if (B.key === "ArrowRight") A = N ? $ - 1 : $ + 1;
      else if (B.key === "ArrowLeft") A = N ? $ + 1 : $ - 1;
      else if (B.key === "Home") A = 0;
      else if (B.key === "End") A = y.length - 1;
      else return;
      B.preventDefault(), A = Math.max(0, Math.min(y.length - 1, A)), w(y[A].id), e.nextTick(() => b.value?.querySelector(`[data-id="${CSS.escape(y[A].id)}"]`)?.focus());
    }
    const M = typeof ResizeObserver < "u" ? new ResizeObserver(() => k()) : null;
    e.watch(b, (B, y) => {
      y && M?.unobserve(y), B && M?.observe(B), k();
    }), e.onMounted(k), e.watch(() => g.value.length, () => {
      e.nextTick(k);
    }), e.watch(() => u.value?.id, (B) => {
      B && L(B);
    });
    async function O() {
      o.value = !0, i.value = "", a.value = 0;
      const B = Date.now();
      V = setInterval(() => {
        a.value = Math.floor((Date.now() - B) / 1e3);
      }, 1e3);
      try {
        const y = await ae("project.report.generate", { id: n.project.id });
        y?.id && (c.value = y, d.value = y.id), p.success(t.t("进度报告已生成")), r("changed");
      } catch (y) {
        i.value = re.errorMessage(y);
      } finally {
        o.value = !1, V && clearInterval(V), V = null;
      }
    }
    return e.onBeforeUnmount(() => {
      V && clearInterval(V), M?.disconnect();
    }), (B, y) => (e.openBlock(), e.createElementBlock("div", ny, [
      e.createElementVNode("div", ay, [
        e.createElementVNode(
          "p",
          oy,
          e.toDisplayString(l.canGenerate ? B.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人；项目负责人也可以现在手动生成一份。", { n: E.value }) : B.$t("每 {n} 天自动生成一份进度汇总报告，发给任务负责人和项目负责人。", { n: E.value })),
          1
          /* TEXT */
        ),
        y[2] || (y[2] = e.createElementVNode(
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
            e.toDisplayString(o.value ? B.$t("生成中… {s} 秒", { s: a.value }) : B.$t("生成一份进度报告")),
            1
            /* TEXT */
          )
        ], 8, sy)) : e.createCommentVNode("v-if", !0)
      ]),
      o.value && a.value > 60 ? (e.openBlock(), e.createElementBlock("p", ry, [
        y[3] || (y[3] = e.createElementVNode(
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
      i.value ? (e.openBlock(), e.createElementBlock("p", iy, [
        y[4] || (y[4] = e.createElementVNode(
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
      g.value.length ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 3 },
        [
          e.createCommentVNode(" 上下结构（2026-12-02）：上面一行日期卡片，超出一行左右滚动选择；下面是选中的报告 "),
          e.createElementVNode("div", dy, [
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
                  "aria-label": B.$t("向左滚动"),
                  "data-test": "mm-report-prev",
                  onClick: y[0] || (y[0] = (N) => h(-1))
                }, [...y[5] || (y[5] = [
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
                  ref: b,
                  class: "mm-prp__list",
                  role: "listbox",
                  "aria-orientation": "horizontal",
                  "aria-label": B.$t("进度报告列表"),
                  onScrollPassive: k,
                  onWheel: R,
                  onKeydown: C
                }, [
                  (e.openBlock(!0), e.createElementBlock(
                    e.Fragment,
                    null,
                    e.renderList(g.value, (N) => (e.openBlock(), e.createElementBlock("li", {
                      key: N.id
                    }, [
                      e.createElementVNode("button", {
                        type: "button",
                        role: "option",
                        tabindex: N.id === u.value?.id ? 0 : -1,
                        "aria-selected": N.id === u.value?.id,
                        class: e.normalizeClass({ on: N.id === u.value?.id }),
                        "data-id": N.id,
                        "data-test": `mm-report-${N.id}`,
                        onClick: ($) => w(N.id)
                      }, [
                        e.createElementVNode(
                          "strong",
                          null,
                          e.toDisplayString(N.periodFrom && N.periodTo ? `${e.unref(Ye)(N.periodFrom)} ~ ${e.unref(Ye)(N.periodTo)}` : e.unref(qe)(N.generatedAt)),
                          1
                          /* TEXT */
                        ),
                        e.createElementVNode(
                          "small",
                          null,
                          e.toDisplayString(B.$t("完成率 {p}% · 逾期 {n}", { p: e.unref(Re)(N.stats?.completionRate), n: N.stats?.overdue ?? 0 })),
                          1
                          /* TEXT */
                        )
                      ], 10, py)
                    ]))),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ], 40, uy),
                v.left || v.right ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "mm-prp__nav",
                  disabled: !v.right,
                  "aria-label": B.$t("向右滚动"),
                  "data-test": "mm-report-next",
                  onClick: y[1] || (y[1] = (N) => h(1))
                }, [...y[6] || (y[6] = [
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
            u.value ? (e.openBlock(), e.createBlock(Sl, {
              key: 0,
              report: u.value
            }, null, 8, ["report"])) : e.createCommentVNode("v-if", !0)
          ])
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      )) : (e.openBlock(), e.createElementBlock(
        "p",
        cy,
        e.toDisplayString(B.$t("还没有进度报告")),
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
}, Ay = ["aria-label"], jy = /* @__PURE__ */ e.defineComponent({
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
    const n = l, r = s, p = Ae.useDialog(), o = $e.useNotificationStore(), i = e.ref(!1), a = e.ref(""), d = e.ref(""), c = e.ref(!1), V = e.ref(""), g = e.ref(Date.now());
    let u = null;
    const E = e.computed(() => n.project.summary ?? null), b = e.computed(() => n.members?.find((C) => C.id === E.value?.approvedBy)?.name || ""), v = e.computed(() => {
      const C = n.project.closeCheck?.at, M = C ? Math.max(0, Math.floor((g.value - C) / 1e3)) : 0;
      return C ? M > 300 ? t.t("已经 {m} 分钟了，比平时慢；可以点「重新生成」再试一次", { m: Math.floor(M / 60) }) : t.t("已用时 {s} 秒；生成完会自动显示在这里", { s: M }) : t.t("生成完会自动显示在这里");
    });
    e.watch(() => n.project.id, () => {
      c.value = !1, d.value = "";
    }), e.onMounted(() => {
      u = setInterval(() => {
        g.value = Date.now();
      }, 1e3);
    }), e.onBeforeUnmount(() => {
      u && clearInterval(u);
    });
    async function k(C, M, O, B) {
      i.value = !0, a.value = C, d.value = "";
      try {
        return await ae(M, O), o.success(B), r("changed"), !0;
      } catch (y) {
        return d.value = re.errorMessage(y), !1;
      } finally {
        i.value = !1, a.value = "";
      }
    }
    function h() {
      V.value = E.value?.markdown ?? "", c.value = !0;
    }
    async function R() {
      await k("save", "project.summary.save", { id: n.project.id, markdown: V.value }, t.t("总结报告已保存")) && (c.value = !1);
    }
    async function L(C) {
      C && !await p.confirm({
        title: t.t("重新生成总结报告"),
        message: E.value?.editedAt ? t.t("重新生成会覆盖你在线修改过的内容，确定吗？") : t.t("按当前项目数据重新生成一份总结报告？"),
        danger: !!E.value?.editedAt
      }) || await k("regen", "project.summary.regenerate", { id: n.project.id }, t.t("总结报告已重新生成"));
    }
    async function w() {
      await p.confirm({
        title: t.t("审核通过并归档"),
        message: t.t("归档后项目全部只读、不能重新激活，并通知全部项目成员。确定审核通过吗？"),
        confirmLabel: t.t("通过并归档")
      }) && await k("approve", "project.summary.approve", { id: n.project.id }, t.t("项目已归档"));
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
      )) : E.value ? (e.openBlock(), e.createElementBlock(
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
            c.value ? (e.openBlock(), e.createElementBlock(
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
                  disabled: i.value,
                  onClick: M[2] || (M[2] = (O) => c.value = !1)
                }, e.toDisplayString(C.$t("取消")), 9, Cy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: i.value || !V.value.trim(),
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
                  disabled: i.value || l.generating,
                  "data-test": "mm-summary-edit",
                  onClick: h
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
                  disabled: i.value || l.generating,
                  "data-test": "mm-summary-regen",
                  onClick: M[1] || (M[1] = (O) => L(!0))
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
                    e.toDisplayString(C.$t("重新生成")),
                    1
                    /* TEXT */
                  )
                ], 8, Sy),
                e.createElementVNode("button", {
                  type: "button",
                  class: "ss-btn sm primary",
                  disabled: i.value || l.generating,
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
          c.value ? e.withDirectives((e.openBlock(), e.createElementBlock("textarea", {
            key: 4,
            "onUpdate:modelValue": M[3] || (M[3] = (O) => V.value = O),
            class: "mm-psm__editor",
            rows: "24",
            "aria-label": C.$t("总结报告正文"),
            "data-test": "mm-summary-editor"
          }, null, 8, Ay)), [
            [e.vModelText, V.value]
          ]) : (e.openBlock(), e.createBlock(Sl, {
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
          l.generating || i.value && a.value === "regen" ? (e.openBlock(), e.createElementBlock("div", Ny, [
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
                e.toDisplayString(v.value),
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
              disabled: i.value,
              "data-test": "mm-summary-regen-empty",
              onClick: M[0] || (M[0] = (O) => L(!1))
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
}), zy = /* @__PURE__ */ ue(jy, [["__scopeId", "data-v-a7ff6e93"]]), wl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["apps/desktop-shell/src/renderer/components/TModal.vue"];
if (!wl) throw new Error("宿主模块未就绪：apps/desktop-shell/src/renderer/components/TModal.vue");
const Dt = wl.default, Ly = { class: "mm-pp" }, Fy = {
  key: 0,
  class: "mm-pp__chosen"
}, Py = ["aria-label", "onClick"], Uy = { key: 1 }, Oy = { class: "mm-pp__search" }, Ry = ["placeholder"], qy = ["aria-multiselectable"], Ky = { class: "mm-pp__dept" }, Hy = ["aria-selected", "disabled", "data-test", "onClick"], Wy = { key: 0 }, Gy = {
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.ref(""), o = e.computed(() => {
      const u = n.modelValue;
      return Array.isArray(u) ? u : u ? [u] : [];
    }), i = (u) => o.value.includes(u), a = (u) => n.depts.find((E) => E.id === u)?.name || "", d = e.computed(() => n.people.filter((u) => !u.left)), c = e.computed(() => o.value.map((u) => n.people.find((E) => E.id === u)).filter((u) => !!u)), V = e.computed(() => {
      const u = [], E = /* @__PURE__ */ new Map();
      for (const b of d.value) {
        if (!Ut(b, a(b.deptId), p.value)) continue;
        const v = E.get(b.deptId) ?? [];
        v.push(b), E.set(b.deptId, v);
      }
      for (const b of n.depts) {
        const v = E.get(b.id);
        v?.length && u.push({ id: b.id, name: b.name, people: v }), E.delete(b.id);
      }
      for (const [b, v] of E) u.push({ id: b, name: a(b) || "—", people: v });
      return u;
    });
    function g(u) {
      if (!n.multiple) {
        r("update:modelValue", u);
        return;
      }
      if (i(u)) {
        if (n.locked?.includes(u)) return;
        r("update:modelValue", o.value.filter((E) => E !== u));
      } else
        r("update:modelValue", [...o.value, u]);
    }
    return (u, E) => (e.openBlock(), e.createElementBlock("div", Ly, [
      l.multiple && c.value.length ? (e.openBlock(), e.createElementBlock("div", Fy, [
        (e.openBlock(!0), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(c.value, (b) => (e.openBlock(), e.createElementBlock("span", {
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
              Uy,
              e.toDisplayString(l.lockedHint || ""),
              1
              /* TEXT */
            )) : (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              "aria-label": u.$t("移除 {name}", { name: b.name }),
              onClick: (v) => g(b.id)
            }, [...E[1] || (E[1] = [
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
          "onUpdate:modelValue": E[0] || (E[0] = (b) => p.value = b),
          type: "search",
          placeholder: u.$t("搜索姓名、部门")
        }, null, 8, Ry), [
          [e.vModelText, p.value]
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
          e.renderList(V.value, (b) => (e.openBlock(), e.createElementBlock("li", {
            key: b.id
          }, [
            e.createElementVNode(
              "p",
              Ky,
              e.toDisplayString(b.name),
              1
              /* TEXT */
            ),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(b.people, (v) => (e.openBlock(), e.createElementBlock("button", {
                key: v.id,
                type: "button",
                role: "option",
                class: e.normalizeClass(["mm-pp__opt", { on: i(v.id) }]),
                "aria-selected": i(v.id),
                disabled: l.locked?.includes(v.id) && i(v.id),
                "data-test": `mm-pp-${v.id}`,
                onClick: (k) => g(v.id)
              }, [
                e.createElementVNode(
                  "i",
                  {
                    style: e.normalizeStyle({ background: e.unref(fe)(v.name).color }),
                    "aria-hidden": "true"
                  },
                  e.toDisplayString(e.unref(fe)(v.name).text),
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
                  Wy,
                  e.toDisplayString(v.title),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0),
                i(v.id) ? (e.openBlock(), e.createElementBlock("b", Gy)) : e.createCommentVNode("v-if", !0)
              ], 10, Hy))),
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
          e.toDisplayString(u.$t("没有匹配的人员")),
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.ref([]), o = e.ref([]), i = e.ref([]), a = e.ref(!1), d = e.ref(""), c = e.computed(() => i.value.length !== n.memberIds.length || i.value.some((u) => !n.memberIds.includes(u))), V = e.computed(() => n.memberIds.filter((u) => !i.value.includes(u)).map((u) => p.value.find((E) => E.id === u)?.name || n.members?.find((E) => E.id === u)?.name || u));
    e.watch(() => n.open, async (u) => {
      if (u) {
        i.value = [...n.memberIds], d.value = "";
        try {
          const E = await ae("people.list"), b = (n.members ?? []).filter((v) => !(E?.people ?? []).some((k) => k.id === v.id)).map((v) => ({ ...v, left: !1 }));
          p.value = [...E?.people ?? [], ...b], o.value = E?.depts ?? [];
        } catch (E) {
          d.value = re.errorMessage(E);
        }
      }
    }, { immediate: !0 });
    async function g() {
      a.value = !0, d.value = "";
      try {
        const u = [.../* @__PURE__ */ new Set([n.ownerId, ...i.value])], E = await ae("project.members", { id: n.projectId, memberIds: u });
        r("saved", E);
      } catch (u) {
        d.value = re.errorMessage(u);
      } finally {
        a.value = !1;
      }
    }
    return (u, E) => (e.openBlock(), e.createBlock(Dt, {
      open: l.open,
      title: u.$t("编辑成员"),
      icon: "ri-team-line",
      size: "md",
      onClose: E[2] || (E[2] = (b) => r("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: E[1] || (E[1] = (b) => r("close"))
          },
          e.toDisplayString(u.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: a.value || !c.value,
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
            e.toDisplayString(u.$t("保存")),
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
            e.toDisplayString(u.$t("项目负责人不能移除；成员还有未完成的待办或任务时也不能移除。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: i.value,
            "onUpdate:modelValue": E[0] || (E[0] = (b) => i.value = b),
            people: p.value,
            depts: o.value,
            locked: [l.ownerId],
            "locked-hint": u.$t("负责人"),
            "max-height": 300
          }, null, 8, ["modelValue", "people", "depts", "locked", "locked-hint"]),
          V.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            Zy,
            e.toDisplayString(u.$t("将移除：{names}", { names: V.value.join(u.$t("、")) })),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0),
          d.value ? (e.openBlock(), e.createElementBlock("p", xy, [
            E[3] || (E[3] = e.createElementVNode(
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
  setup(l, { emit: s }) {
    const n = l, r = s, p = Ae.useDialog(), o = $e.useNotificationStore(), i = e.ref(null), a = e.ref(!1), d = e.ref(!1), c = e.ref(""), V = e.ref("gantt"), g = e.ref(""), u = e.ref(null), E = e.ref(!1), b = e.ref(!1), v = e.ref(null), k = e.computed(() => i.value?.project ?? null), h = e.computed(() => k.value ? Jr(k.value.status) : 0), R = e.computed(() => !!k.value && k.value.ownerId === ve.value?.me.person?.id), L = e.computed(() => [
      { key: "gantt", title: t.t("甘特图"), count: void 0 },
      { key: "reports", title: t.t("进度报告"), count: k.value?.weeklyReports?.length ?? 0 },
      { key: "summary", title: t.t("总结报告"), count: void 0 }
    ]), w = t.listSeparator(), C = e.computed(() => {
      const G = i.value?.members ?? [], I = k.value?.ownerId;
      return [...G.filter((_) => _.id === I), ...G.filter((_) => _.id !== I)];
    }), M = e.computed(() => C.value.length > sl ? C.value.slice(0, sl - 1) : C.value), O = e.computed(() => C.value.slice(M.value.length));
    let B = 0, y = !1;
    async function N() {
      const G = n.projectId;
      if (!G) return;
      const I = ++B;
      a.value = !0;
      try {
        const _ = await ae("project.get", { id: G });
        if (y || I !== B || G !== n.projectId) return;
        i.value = _, r("role", Yr(_.project, ve.value?.me.person?.id)), c.value = "";
      } catch (_) {
        !y && I === B && (c.value = re.errorMessage(_));
      } finally {
        !y && I === B && (a.value = !1);
      }
    }
    e.watch(() => n.projectId, () => {
      i.value = null, u.value = null, E.value = !1, b.value = !1, g.value = "", V.value = "gantt", N();
    }, { immediate: !0 }), e.watch(() => n.refreshSeq, () => {
      N();
    }), e.watch(() => n.focus?.seq, () => {
      n.focus && (V.value = n.focus.tab, g.value = n.focus.reportId || "");
    }, { immediate: !0 });
    async function $() {
      if (!k.value || d.value) return;
      const G = k.value.id;
      if (!(!await p.confirm({
        title: t.t("发起结项"),
        message: t.t("先检查：所有会议已派发或已结束、所有任务已完成或已取消、没有处理中的异议。通过后项目进入「结项中」，不能再新建会议和任务，也不能撤回；AI 随后生成总结报告交你审核。"),
        confirmLabel: t.t("检查并结项")
      }) || y || n.projectId !== G)) {
        d.value = !0, c.value = "";
        try {
          const _ = await ae("project.close", { id: G });
          if (y) return;
          if (n.projectId !== G) {
            r("changed");
            return;
          }
          _?.ok ? (u.value = null, o.success(t.t("结项检查通过，项目进入结项中，AI 正在生成总结报告")), V.value = "summary") : u.value = Xr(_?.items), await N(), r("changed");
        } catch (_) {
          !y && n.projectId === G && (c.value = re.errorMessage(_));
        } finally {
          y || (d.value = !1);
        }
      }
    }
    async function A() {
      await N(), r("changed");
    }
    async function K() {
      b.value = !1, o.success(t.t("成员已更新")), await N(), r("changed");
    }
    function Y(G) {
      E.value && v.value && !v.value.contains(G.target) && (E.value = !1);
    }
    return e.onMounted(() => document.addEventListener("click", Y)), e.onBeforeUnmount(() => {
      y = !0, document.removeEventListener("click", Y);
    }), (G, I) => (e.openBlock(), e.createElementBlock("section", nf, [
      a.value && !i.value ? (e.openBlock(), e.createElementBlock("p", af, [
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
      c.value ? (e.openBlock(), e.createElementBlock("p", of, [
        I[6] || (I[6] = e.createElementVNode(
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
      i.value && k.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.createCommentVNode(" 顶部：名称 + 状态 + 进度条（sticky，滚动时始终可见） "),
          e.createElementVNode("header", sf, [
            e.createElementVNode("div", rf, [
              e.createElementVNode("h3", {
                title: k.value.desc || void 0
              }, e.toDisplayString(k.value.name), 9, cf),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", e.unref(Qr)(k.value.status)]),
                  "data-test": "mm-project-status"
                },
                e.toDisplayString(e.unref(ct)[k.value.status]),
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
                  e.renderList(e.unref(El), (_, Q) => (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: _ },
                    [
                      Q > 0 ? (e.openBlock(), e.createElementBlock(
                        "li",
                        {
                          key: 0,
                          class: e.normalizeClass(["mm-steps__line", { done: Q <= h.value }]),
                          "aria-hidden": "true"
                        },
                        null,
                        2
                        /* CLASS */
                      )) : e.createCommentVNode("v-if", !0),
                      e.createElementVNode("li", {
                        class: e.normalizeClass(["mm-steps__step", { done: Q < h.value, on: Q === h.value }]),
                        "aria-current": Q === h.value ? "step" : void 0
                      }, [
                        I[7] || (I[7] = e.createElementVNode(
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
                  ref: v,
                  class: "mm-more"
                },
                [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "mm-more__btn",
                    "aria-label": G.$t("更多"),
                    "aria-expanded": E.value,
                    "data-test": "mm-project-more",
                    onClick: I[0] || (I[0] = e.withModifiers((_) => E.value = !E.value, ["stop"]))
                  }, [...I[8] || (I[8] = [
                    e.createElementVNode(
                      "i",
                      { class: "ri-more-fill" },
                      null,
                      -1
                      /* CACHED */
                    )
                  ])], 8, uf),
                  E.value ? (e.openBlock(), e.createElementBlock("div", pf, [
                    e.createElementVNode("button", {
                      type: "button",
                      role: "menuitem",
                      disabled: !i.value.can.editMembers,
                      "data-test": "mm-project-edit-members",
                      onClick: I[1] || (I[1] = (_) => {
                        E.value = !1, b.value = !0;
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
                      onClick: I[2] || (I[2] = (_) => {
                        E.value = !1, N();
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
              i.value.can.close && k.value.status === "active" ? (e.openBlock(), e.createElementBlock("button", {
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
                e.toDisplayString(G.$t("负责人 {owner} · {n} 位成员 · {date} 创建", { owner: i.value.ownerName, n: i.value.members.length, date: e.unref(zt)(k.value.createdAt) })),
                1
                /* TEXT */
              ),
              i.value.members.length ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-avs",
                role: "list",
                "aria-label": G.$t("成员"),
                "data-test": "mm-project-members"
              }, [
                (e.openBlock(!0), e.createElementBlock(
                  e.Fragment,
                  null,
                  e.renderList(M.value, (_) => (e.openBlock(), e.createElementBlock("i", {
                    key: _.id,
                    role: "listitem",
                    class: e.normalizeClass({ owner: _.id === k.value.ownerId }),
                    style: e.normalizeStyle({ background: e.unref(fe)(_.name).color }),
                    title: _.id === k.value.ownerId ? G.$t("{name}（负责人）", { name: _.name }) : _.name,
                    "aria-label": _.name
                  }, e.toDisplayString(e.unref(fe)(_.name).text), 15, $f))),
                  128
                  /* KEYED_FRAGMENT */
                )),
                O.value.length ? (e.openBlock(), e.createElementBlock("i", {
                  key: 0,
                  role: "listitem",
                  class: "more",
                  title: O.value.map((_) => _.name).join(e.unref(w)),
                  "data-test": "mm-project-members-more"
                }, "+" + e.toDisplayString(O.value.length), 9, Nf)) : e.createCommentVNode("v-if", !0)
              ], 8, ff)) : e.createCommentVNode("v-if", !0)
            ])
          ]),
          e.createCommentVNode(" 结项检查不通过：列出未完成事项 "),
          u.value ? (e.openBlock(), e.createElementBlock("section", Vf, [
            e.createElementVNode("header", null, [
              e.createElementVNode(
                "strong",
                null,
                e.toDisplayString(G.$t("结项检查未通过，还有 {n} 项未完成", { n: u.value.length })),
                1
                /* TEXT */
              ),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-x",
                "aria-label": G.$t("关闭"),
                onClick: I[3] || (I[3] = (_) => u.value = null)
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
                e.renderList(u.value, (_) => (e.openBlock(), e.createElementBlock("li", {
                  key: `${_.kind}-${_.id}`
                }, [
                  e.createElementVNode(
                    "span",
                    {
                      class: e.normalizeClass(["mm-tag", e.unref(kt)(_, i.value.tasks, { canArbitrate: !!i.value.can.close }).tone])
                    },
                    e.toDisplayString(e.unref(kt)(_, i.value.tasks, { canArbitrate: !!i.value.can.close }).chip),
                    3
                    /* TEXT, CLASS */
                  ),
                  e.createElementVNode("span", _f, [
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
                    onClick: (Q) => e.unref(Be)(e.unref(kt)(_, i.value.tasks, { canArbitrate: !!i.value.can.close }).link)
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(e.unref(kt)(_, i.value.tasks, { canArbitrate: !!i.value.can.close }).action) + " ",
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
              e.renderList(L.value, (_) => (e.openBlock(), e.createElementBlock("button", {
                key: _.key,
                type: "button",
                role: "tab",
                "aria-selected": V.value === _.key,
                class: e.normalizeClass({ on: V.value === _.key }),
                "data-test": `mm-pd-tab-${_.key}`,
                onClick: (Q) => V.value = _.key
              }, [
                e.createTextVNode(
                  e.toDisplayString(_.title),
                  1
                  /* TEXT */
                ),
                _.count !== void 0 ? (e.openBlock(), e.createElementBlock(
                  "em",
                  Df,
                  e.toDisplayString(_.count),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ], 10, wf))),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          V.value === "gantt" ? (e.openBlock(), e.createBlock(Hg, {
            key: 1,
            meetings: i.value.meetings,
            tasks: i.value.tasks
          }, null, 8, ["meetings", "tasks"])) : V.value === "reports" ? (e.openBlock(), e.createBlock(gy, {
            key: 2,
            project: k.value,
            "focus-report-id": g.value,
            "can-generate": i.value.can.generateReport ?? k.value.status !== "archived",
            onChanged: A
          }, null, 8, ["project", "focus-report-id", "can-generate"])) : (e.openBlock(), e.createBlock(zy, {
            key: 3,
            project: k.value,
            can: i.value.can,
            members: i.value.members,
            generating: !!i.value.summaryGenerating,
            "is-owner": R.value,
            onChanged: A
          }, null, 8, ["project", "can", "members", "generating", "is-owner"]))
        ],
        64
        /* STABLE_FRAGMENT */
      )) : e.createCommentVNode("v-if", !0),
      i.value && k.value ? (e.openBlock(), e.createBlock(lf, {
        key: 3,
        open: b.value,
        "project-id": k.value.id,
        "owner-id": k.value.ownerId,
        "member-ids": k.value.memberIds,
        members: i.value.members,
        onClose: I[4] || (I[4] = (_) => b.value = !1),
        onSaved: K
      }, null, 8, ["open", "project-id", "owner-id", "member-ids", "members"])) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), Tf = /* @__PURE__ */ ue(Cf, [["__scopeId", "data-v-eaf6aae5"]]), If = {
  class: "mm-pcd",
  "data-test": "mm-project-create"
}, Mf = { class: "ss-field" }, Af = ["placeholder"], jf = { class: "ss-field" }, zf = ["placeholder"], Lf = { class: "mm-pcd__cols" }, Ff = { class: "mm-pcd__f" }, Pf = { class: "mm-pcd__f" }, Uf = { class: "ss-muted" }, Of = {
  key: 0,
  class: "ss-note danger"
}, Rf = ["disabled"], qf = /* @__PURE__ */ e.defineComponent({
  __name: "ProjectCreateDialog",
  props: {
    open: { type: Boolean }
  },
  emits: ["close", "created"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = e.ref([]), o = e.ref([]), i = e.ref(!1), a = e.ref(""), d = e.reactive({ name: "", desc: "", ownerId: "", memberIds: [] }), c = e.computed(() => [.../* @__PURE__ */ new Set([...d.ownerId ? [d.ownerId] : [], ...d.memberIds])]);
    e.watch(() => n.open, async (g) => {
      if (!g) return;
      const u = ve.value?.me.person?.id || "";
      Object.assign(d, { name: "", desc: "", ownerId: u, memberIds: u ? [u] : [] }), a.value = "";
      try {
        const E = await ae("people.list");
        p.value = E?.people ?? [], o.value = E?.depts ?? [];
      } catch (E) {
        a.value = re.errorMessage(E);
      }
    }, { immediate: !0 }), e.watch(() => d.ownerId, (g) => {
      g && !d.memberIds.includes(g) && (d.memberIds = [g, ...d.memberIds]);
    });
    async function V() {
      i.value = !0, a.value = "";
      try {
        const g = await ae("project.create", { name: d.name.trim(), desc: d.desc.trim(), ownerId: d.ownerId, memberIds: c.value });
        r("created", g);
      } catch (g) {
        a.value = re.errorMessage(g);
      } finally {
        i.value = !1;
      }
    }
    return (g, u) => (e.openBlock(), e.createBlock(Dt, {
      open: l.open,
      title: g.$t("新建项目"),
      icon: "ri-folder-add-line",
      size: "lg",
      onClose: u[5] || (u[5] = (E) => r("close"))
    }, {
      footer: e.withCtx(() => [
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-btn",
            onClick: u[4] || (u[4] = (E) => r("close"))
          },
          e.toDisplayString(g.$t("取消")),
          1
          /* TEXT */
        ),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: i.value || !d.name.trim() || !d.ownerId,
          "data-test": "mm-pc-submit",
          onClick: V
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
              "onUpdate:modelValue": u[0] || (u[0] = (E) => d.name = E),
              type: "text",
              maxlength: "60",
              placeholder: g.$t("如：A2 量产导入项目"),
              "data-test": "mm-pc-name"
            }, null, 8, Af), [
              [e.vModelText, d.name]
            ])
          ]),
          e.createElementVNode("label", jf, [
            e.createElementVNode(
              "span",
              null,
              e.toDisplayString(g.$t("项目说明")),
              1
              /* TEXT */
            ),
            e.withDirectives(e.createElementVNode("textarea", {
              "onUpdate:modelValue": u[1] || (u[1] = (E) => d.desc = E),
              rows: "3",
              placeholder: g.$t("项目目标、范围、关键节点"),
              "data-test": "mm-pc-desc"
            }, null, 8, zf), [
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
                "onUpdate:modelValue": u[2] || (u[2] = (E) => d.ownerId = E),
                people: p.value,
                depts: o.value,
                multiple: !1,
                "max-height": 240
              }, null, 8, ["modelValue", "people", "depts"])
            ]),
            e.createElementVNode("div", Pf, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(g.$t("项目成员（{n} 人）", { n: c.value.length })),
                1
                /* TEXT */
              ),
              e.createVNode(Qe, {
                modelValue: d.memberIds,
                "onUpdate:modelValue": u[3] || (u[3] = (E) => d.memberIds = E),
                people: p.value,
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
            u[6] || (u[6] = e.createElementVNode(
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
}), Kf = /* @__PURE__ */ ue(qf, [["__scopeId", "data-v-ed67c1d7"]]), Hf = {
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
  setup(l, { expose: s, emit: n }) {
    const r = ["active", "closing", "archived"], p = {
      active: t.t("没有进行中的项目"),
      closing: t.t("没有结项中的项目"),
      archived: t.t("没有已归档的项目")
    }, o = $e.useNotificationStore(), i = e.ref([]), a = e.ref("active"), d = e.ref(""), c = e.ref(""), V = e.ref(0), g = e.ref(null), u = e.ref(!1), E = e.ref(!1), b = e.ref(""), v = n;
    function k(_) {
      Vt.value = _, v("role", _);
    }
    e.watch(c, (_) => {
      _ || k("");
    });
    const h = e.computed(() => Object.fromEntries(r.map((_) => [_, i.value.filter((Q) => Q.status === _).length]))), R = e.computed(() => {
      const _ = d.value.trim().toLowerCase();
      return i.value.filter((Q) => Q.status === a.value && (!_ || `${Q.name} ${Q.ownerName}`.toLowerCase().includes(_)));
    }), L = (_) => typeof _.rate == "number" && Number.isFinite(_.rate) ? Re(_.rate) : Nl(_.done, _.total);
    async function w() {
      E.value = !0;
      try {
        const _ = await ae("project.list", {});
        i.value = Array.isArray(_) ? _ : [], b.value = "", M();
      } catch (_) {
        b.value = re.errorMessage(_);
      } finally {
        E.value = !1;
      }
    }
    let C = !0;
    function M() {
      const _ = i.value.find((Q) => Q.id === c.value);
      if (_) {
        _.status !== a.value && (a.value = _.status);
        return;
      }
      if (!(c.value && g.value)) {
        if (C && !h.value[a.value]) {
          const Q = r.find((oe) => h.value[oe] > 0);
          Q && (a.value = Q);
        }
        C = !1, c.value = R.value[0]?.id ?? "";
      }
    }
    e.watch(a, () => {
      R.value.some((_) => _.id === c.value) || (c.value = R.value[0]?.id ?? "");
    });
    function O(_) {
      c.value = _, g.value = null;
    }
    async function B(_) {
      if (i.value.some((Q) => Q.id === _)) return _;
      for (const Q of i.value)
        try {
          const oe = await ae("project.get", { id: Q.id });
          if (oe?.project?.weeklyReports?.some((U) => U.id === _) || oe?.project?.summary?.id === _) return Q.id;
        } catch {
        }
      return "";
    }
    async function y() {
      const _ = Fe.value;
      if (_.tab !== "projects") return;
      const Q = Zr(_.link);
      if (!Q) return;
      let oe = Q.projectId || "", U = Q.reportId;
      if (_.link?.kind === "report" && !_.link.anchor && (oe = await B(_.link.id), oe === _.link.id && (U = void 0)), !oe) {
        o.warn(t.t("没找到要打开的项目或报告"));
        return;
      }
      const q = i.value.find((W) => W.id === oe);
      q && (a.value = q.status), d.value = "", c.value = oe, g.value = { tab: Q.tab, reportId: U, seq: _.seq };
    }
    e.watch(() => Fe.value.seq, () => {
      y();
    });
    async function N(_) {
      u.value = !1, o.success(t.t("项目已创建")), a.value = "active", d.value = "", await w(), _?.id && O(_.id);
    }
    let $ = null, A = null, K = 0;
    function Y() {
      $ && clearTimeout($), $ = setTimeout(() => {
        $ = null, K = Date.now(), w(), V.value += 1;
      }, 250);
    }
    function G() {
      $ || Date.now() - K < 800 || Y();
    }
    s({ refresh: G });
    let I = !1;
    return e.onMounted(async () => {
      K = Date.now(), await w(), !I && (await y(), !I && (A = Ke((_) => {
        _.type !== "changed" || !["all", "project", "task", "meeting", "org"].includes(_.scope) || Y();
      })));
    }), e.onBeforeUnmount(() => {
      I = !0, A?.(), A = null, $ && clearTimeout($), Vt.value = "";
    }), (_, Q) => (e.openBlock(), e.createElementBlock("div", Hf, [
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
            placeholder: _.$t("搜索项目"),
            "aria-label": _.$t("搜索项目"),
            "data-test": "mm-projects-search"
          }, null, 8, Yf), [
            [e.vModelText, d.value]
          ])
        ]),
        e.createElementVNode("div", Jf, [
          e.createElementVNode("div", {
            class: "mm-plist__filters",
            role: "tablist",
            "aria-label": _.$t("项目状态")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(r, (oe) => e.createElementVNode("button", {
                key: oe,
                type: "button",
                role: "tab",
                "aria-selected": a.value === oe,
                class: e.normalizeClass({ on: a.value === oe }),
                "data-test": `mm-projects-filter-${oe}`,
                onClick: (U) => a.value = oe
              }, [
                e.createTextVNode(
                  e.toDisplayString(e.unref(ct)[oe]) + " ",
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "em",
                  null,
                  e.toDisplayString(h.value[oe]),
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
            onClick: Q[1] || (Q[1] = (oe) => u.value = !0)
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
      b.value ? (e.openBlock(), e.createElementBlock("p", Zf, [
        Q[7] || (Q[7] = e.createElementVNode(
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
      e.createElementVNode("div", xf, [
        e.createElementVNode("aside", e1, [
          E.value && !i.value.length ? (e.openBlock(), e.createElementBlock(
            "p",
            t1,
            e.toDisplayString(_.$t("加载中…")),
            1
            /* TEXT */
          )) : R.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
            "p",
            l1,
            e.toDisplayString(d.value ? _.$t("没有匹配的项目") : p[a.value]),
            1
            /* TEXT */
          )),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(R.value, (oe) => (e.openBlock(), e.createElementBlock("button", {
              key: oe.id,
              type: "button",
              class: e.normalizeClass(["mm-pcard", { on: oe.id === c.value }]),
              "data-test": `mm-project-card-${oe.id}`,
              onClick: (U) => O(oe.id)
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
                  e.toDisplayString(_.$t("逾期 {n}", { n: oe.overdue })),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode("span", s1, [
                e.createElementVNode("i", r1, [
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
            e.toDisplayString(_.$t("只显示你参与的项目")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", d1, [
          c.value ? (e.openBlock(), e.createBlock(Tf, {
            key: 0,
            "project-id": c.value,
            "refresh-seq": V.value,
            focus: g.value,
            onChanged: w,
            onRole: k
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
              e.toDisplayString(i.value.length ? _.$t("选择左侧的一个项目查看详情") : _.$t("还没有你参与的项目")),
              1
              /* TEXT */
            ),
            !i.value.length && e.unref(ve)?.me.canCreateProject ? (e.openBlock(), e.createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ss-btn primary",
              onClick: Q[2] || (Q[2] = (oe) => u.value = !0)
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
      e.createVNode(Kf, {
        open: u.value,
        onClose: Q[3] || (Q[3] = (oe) => u.value = !1),
        onCreated: N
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
  setup(l, { emit: s }) {
    const n = s, r = e.ref("idle"), p = e.ref(0), o = e.ref(0), i = e.ref(""), a = e.ref("");
    let d = null, c = null, V = [], g = null, u = 0, E = null, b = 0;
    function v() {
      g && (clearInterval(g), g = null), u && (cancelAnimationFrame(u), u = 0);
      try {
        d?.getTracks().forEach((w) => w.stop());
      } catch {
      }
      d = null;
      try {
        E?.close();
      } catch {
      }
      E = null, o.value = 0;
    }
    function k() {
      for (const w of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"])
        try {
          if (typeof MediaRecorder < "u" && MediaRecorder.isTypeSupported(w)) return w;
        } catch {
        }
      return "";
    }
    async function h() {
      i.value = "", a.value && (URL.revokeObjectURL(a.value), a.value = ""), n("reset");
      try {
        d = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !0, noiseSuppression: !1, autoGainControl: !0 } });
      } catch (C) {
        i.value = C?.name === "NotAllowedError" ? t.t("没有麦克风权限：请在系统设置 → 隐私与安全性 → 麦克风里允许本应用，或改用「导入录音文件」") : t.t("打不开麦克风：{p0}", { p0: C?.message || "-" }), v();
        return;
      }
      const w = k();
      try {
        c = w ? new MediaRecorder(d, { mimeType: w }) : new MediaRecorder(d);
      } catch (C) {
        i.value = t.t("这台电脑不支持录音：{p0}", { p0: C?.message || "-" }), v();
        return;
      }
      V = [], c.ondataavailable = (C) => {
        C.data && C.data.size && V.push(C.data);
      }, c.onstop = () => void L(c?.mimeType || w);
      try {
        E = new AudioContext();
        const C = E.createAnalyser();
        C.fftSize = 1024, E.createMediaStreamSource(d).connect(C);
        const M = new Uint8Array(C.fftSize), O = () => {
          C.getByteTimeDomainData(M);
          let B = 0;
          for (const y of M) B = Math.max(B, Math.abs(y - 128));
          o.value = Math.min(100, Math.round(B / 128 * 140)), u = requestAnimationFrame(O);
        };
        O();
      } catch {
      }
      b = Date.now(), p.value = 0, r.value = "recording", c.start(250), g = setInterval(() => {
        p.value = Math.floor((Date.now() - b) / 1e3), p.value >= h1 && R();
      }, 200);
    }
    function R() {
      c && c.state !== "inactive" && c.stop(), g && (clearInterval(g), g = null);
    }
    async function L(w) {
      const C = Math.round((Date.now() - b) / 100) / 10;
      v(), r.value = "done", p.value = Math.round(C);
      const M = new Blob(V, { type: w || "audio/webm" });
      if (!M.size) {
        i.value = t.t("没有录到声音，请重录");
        return;
      }
      a.value = URL.createObjectURL(M);
      const O = new Uint8Array(await M.arrayBuffer());
      let B = "";
      for (let N = 0; N < O.length; N += 32768) B += String.fromCharCode(...O.subarray(N, N + 32768));
      const y = /ogg/.test(w) ? "ogg" : /mp4/.test(w) ? "m4a" : "webm";
      n("recorded", { data: btoa(B), ext: y, seconds: C });
    }
    return e.onBeforeUnmount(() => {
      try {
        c && c.state !== "inactive" && c.stop();
      } catch {
      }
      v(), a.value && URL.revokeObjectURL(a.value);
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
        r.value !== "recording" ? (e.openBlock(), e.createElementBlock("button", {
          key: 0,
          type: "button",
          class: e.normalizeClass(["ss-btn", r.value === "idle" ? "primary" : ""]),
          disabled: l.disabled,
          "data-test": "mm-rec-start",
          onClick: h
        }, [
          C[0] || (C[0] = e.createElementVNode(
            "i",
            { class: "ri-mic-line" },
            null,
            -1
            /* CACHED */
          )),
          e.createTextVNode(
            e.toDisplayString(r.value === "idle" ? w.$t("开始录音") : w.$t("重录")),
            1
            /* TEXT */
          )
        ], 10, f1)) : (e.openBlock(), e.createElementBlock("button", {
          key: 1,
          type: "button",
          class: "ss-btn danger",
          "data-test": "mm-rec-stop",
          onClick: R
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
            class: e.normalizeClass(["mm-rec__time", { live: r.value === "recording", short: p.value > 0 && p.value < rl && r.value !== "recording" }])
          },
          [
            r.value === "recording" ? (e.openBlock(), e.createElementBlock("i", $1)) : e.createCommentVNode("v-if", !0),
            e.createTextVNode(
              e.toDisplayString(w.$t("{s} 秒", { s: p.value })),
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
      r.value === "done" && p.value < rl ? (e.openBlock(), e.createElementBlock("p", V1, [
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
      i.value ? (e.openBlock(), e.createElementBlock("p", b1, [
        C[3] || (C[3] = e.createElementVNode(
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
}), Dl = /* @__PURE__ */ ue(_1, [["__scopeId", "data-v-f9d93abd"]]), B1 = {
  class: "mm-sv",
  "data-test": "mm-voiceprint"
}, S1 = { class: "mm-sp__head" }, w1 = { class: "ss-actions" }, D1 = ["disabled"], C1 = ["disabled", "title"], T1 = {
  key: 0,
  class: "ss-note warn"
}, I1 = { class: "ss-muted mm-sv__tip" }, M1 = {
  key: 2,
  class: "ss-note danger"
}, A1 = {
  key: 3,
  class: "mm-sv__picked",
  "data-test": "mm-vp-picked"
}, j1 = {
  class: "mm-sv__cov",
  "data-test": "mm-vp-coverage"
}, z1 = { class: "mm-sv__num" }, L1 = { class: "mm-sv__bar" }, F1 = { class: "mm-bar" }, P1 = { class: "mm-sv__tools" }, U1 = {
  class: "mm-subtabs",
  role: "tablist"
}, O1 = ["aria-selected", "data-test", "onClick"], R1 = { class: "mm-search" }, q1 = ["placeholder", "aria-label"], K1 = { class: "ss-table-wrap" }, H1 = { class: "ss-table mm-sv__table" }, W1 = { class: "mm-sv__ck" }, G1 = ["checked", "disabled", "aria-label", "title"], Y1 = { class: "num" }, J1 = { key: 0 }, Q1 = {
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
}, A$ = { class: "mm-sv__consent" }, j$ = ["disabled"], z$ = { key: 0 }, L$ = { key: 1 }, F$ = {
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
    const s = [
      { key: "all", title: t.t("全部人员") },
      { key: "missing", title: t.t("未采集") },
      { key: "collected", title: t.t("已采集") }
    ], n = l, r = Ae.useDialog(), p = $e.useNotificationStore(), o = e.ref([]), i = e.ref(!1), a = e.ref(!1), d = e.ref(""), c = e.ref({}), V = e.ref(null), g = e.ref("all"), u = e.ref(""), E = e.ref(1), b = e.ref(!1), v = e.reactive({ personId: "", path: "", consent: !1 }), k = e.ref(""), h = e.ref(null), R = e.ref(!1), L = e.reactive({ personId: "", consent: !1, recorded: null }), w = e.ref(""), C = e.computed(() => !!ve.value?.pushChannel || !!ve.value?.wecomConnected), M = e.computed(() => ve.value?.me.person?.id || ""), O = e.computed(() => !!ve.value?.me.isAdmin);
    function B(m) {
      const S = m.collectedBy && m.collectedBy !== m.person.id ? t.t("{name} 代为采集", { name: m.collectedByName || m.collectedBy }) : t.t("本人采集");
      return t.t("{who}授权 · {by}", { who: m.consentBy && m.consentBy !== m.person.id ? m.consentByName || m.consentBy : t.t("本人"), by: S });
    }
    function y(m) {
      const S = m.quality;
      return S ? t.t("有效语音 {s} 秒 · 信噪比 {snr} dB · 音量 {lv} dB", { s: S.speechSec, snr: S.snrDb, lv: S.levelDb }) : "";
    }
    function N(m) {
      return (m.samples || []).map((S) => t.t("{title}（{s} 秒）", { title: S.meetingTitle || S.meetingId, s: S.seconds })).join(`
`);
    }
    const $ = e.computed(() => ve.value?.pushChannel === "webhook"), A = e.computed(() => o.value.filter((m) => m.status === "collected").length), K = e.computed(() => Nl(A.value, o.value.length)), Y = (m) => m === "all" ? o.value.length : o.value.filter((S) => S.status === m).length, G = e.computed(() => o.value.filter((m) => g.value === "all" || m.status === g.value).filter((m) => Ut(m.person, m.deptName, u.value)).sort((m, S) => m.status === S.status ? (S.enrolledAt || 0) - (m.enrolledAt || 0) : m.status === "missing" ? -1 : 1)), I = e.computed(() => bl(G.value, E.value, U$)), _ = e.ref(/* @__PURE__ */ new Set()), Q = e.ref(null), oe = e.computed(() => _.value.size > 0), U = e.computed(() => G.value.filter((m) => !m.left).map((m) => m.person.id)), q = e.computed(() => hl(_.value, U.value));
    e.watch([q, Q], ([m, S]) => {
      S && (S.indeterminate = m === "some");
    }, { immediate: !0 });
    const W = e.computed(() => nl(o.value, _.value)), j = e.computed(() => o.value.filter((m) => !m.left && m.status === "missing").length), ne = e.computed(() => oe.value ? t.t("复制所选 {n} 人的链接", { n: W.value.rows.length }) : j.value ? t.t("复制采集链接（未采集 {n} 人）", { n: j.value }) : t.t("复制采集链接")), f = e.computed(() => oe.value ? $.value ? t.t("发到企微群（所选 {n} 人）", { n: W.value.rows.length }) : t.t("推送给所选 {n} 人", { n: W.value.rows.length }) : $.value ? t.t("发送到企微群（未采集 {n} 人）", { n: j.value }) : t.t("推送到企微（未采集 {n} 人）", { n: j.value }));
    function ee(m) {
      if (m.left) return;
      const S = new Set(_.value);
      S.has(m.person.id) ? S.delete(m.person.id) : S.add(m.person.id), _.value = S;
    }
    function H() {
      _.value = xr(_.value, U.value);
    }
    function ce() {
      _.value = /* @__PURE__ */ new Set();
    }
    async function X() {
      i.value = !0;
      try {
        const m = await ae("voiceprint.list");
        if (o.value = Array.isArray(m) ? m : [], _.value.size) {
          const S = new Set(o.value.filter((de) => !de.left).map((de) => de.person.id)), D = new Set([..._.value].filter((de) => S.has(de)));
          D.size !== _.value.size && (_.value = D);
        }
        d.value = "";
      } catch (m) {
        d.value = re.errorMessage(m);
      } finally {
        i.value = !1;
      }
    }
    e.watch(() => n.refreshSeq, () => {
      X();
    }, { immediate: !0 }), e.watch(() => L.personId, () => {
      L.consent = !1;
    });
    const z = (m) => o.value.find((S) => S.person.id === m)?.person.name || n.people.find((S) => S.id === m)?.name || m, T = e.computed(() => {
      const m = o.value.find((de) => de.person.id === L.personId), S = m?.person || n.people.find((de) => de.id === L.personId), D = m?.deptName || n.depts.find((de) => de.id === S?.deptId)?.name || "";
      return t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
        dept: D,
        name: S?.name || ""
      });
    });
    async function J() {
      const m = await ae("voiceprint.link"), S = {};
      if (m && typeof m == "object" && Array.isArray(m.links))
        for (const ke of m.links) ke?.personId && ke.url && (S[ke.personId] = ke.url);
      const D = ve.value?.me.person?.id, de = St(m);
      if (D && de && !S[D] && (S[D] = de), !Object.keys(S).length) throw new Error(t.t("没拿到采集链接，请先在「手机端」开启手机页服务"));
      return c.value = S, S;
    }
    async function se() {
      a.value = !0, d.value = "";
      try {
        const m = await J(), S = nl(o.value, _.value, { fallbackAll: !0 }), D = S.rows.filter((ke) => m[ke.person.id]);
        if (!D.length) throw new Error(t.t("没拿到所选员工的采集链接"));
        const de = D.map((ke) => `${ke.person.name}${ke.deptName ? ` · ${ke.deptName}` : ""}${t.t("：")}${m[ke.person.id]}`).join(`
`);
        await wt(de) ? p.success(S.mode === "picked" ? t.t("已复制所选 {n} 人的采集链接（每人一条，请分别发给本人）", { n: D.length }) : S.mode === "missing" ? t.t("已复制 {n} 位未采集员工的采集链接（每人一条，请分别发给本人）", { n: D.length }) : t.t("已复制 {n} 人的采集链接", { n: D.length })) : d.value = t.t("复制失败，请重试");
      } catch (m) {
        d.value = re.errorMessage(m);
      } finally {
        a.value = !1;
      }
    }
    async function me(m) {
      a.value = !0, d.value = "";
      try {
        const D = (c.value[m.person.id] ? c.value : await J())[m.person.id];
        if (!D) throw new Error(t.t("没拿到 {name} 的采集链接", { name: m.person.name }));
        await wt(D) && p.success(t.t("已复制 {name} 的采集链接", { name: m.person.name }));
      } catch (S) {
        d.value = re.errorMessage(S);
      } finally {
        a.value = !1;
      }
    }
    async function ye() {
      const m = W.value, S = m.mode === "picked", D = S && m.collected ? t.t("其中 {k} 人已采集过声纹，会收到重新采集邀请。", { k: m.collected }) : "";
      if (await r.confirm({
        title: $.value ? t.t("发送到企微群") : t.t("推送到企微"),
        message: S ? ($.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒所选的 {n} 人？", { n: m.rows.length }) : t.t("给所选的 {n} 人逐个推送声纹采集卡片？", { n: m.rows.length })) + D : $.value ? t.t("在企微群里发一条声纹采集邀请，点名提醒还没采集的人（已采集的不打扰）？") : t.t("给还没采集的人逐个推送声纹采集卡片（已采集的不打扰）？")
      })) {
        a.value = !0, d.value = "", V.value = null;
        try {
          const ke = await ae(
            "voiceprint.send",
            S ? { personIds: m.rows.map((Ce) => Ce.person.id) } : void 0
          );
          V.value = { sent: Number(ke?.sent) || 0, failed: Array.isArray(ke?.failed) ? ke.failed : [] }, ke?.skipped ? p.success(t.t("所有人都已采集过声纹，不用再发")) : V.value.failed.length || p.success(ke?.group ? t.t("采集邀请已发到企微群") : t.t("采集卡片已推送到企微"));
        } catch (ke) {
          d.value = re.errorMessage(ke);
        } finally {
          a.value = !1;
        }
      }
    }
    async function he(m) {
      if (await r.confirm({
        title: t.t("删除声纹（撤回授权）"),
        message: t.t("删除 {name} 的声纹样本和授权记录？之后的会议里不再能自动识别 TA，需要重新授权采集。", { name: m.person.name }),
        danger: !0,
        confirmLabel: t.t("删除")
      })) {
        a.value = !0, d.value = "";
        try {
          await ae("voiceprint.delete", { personId: m.person.id }), p.success(t.t("已删除并撤回授权")), await X();
        } catch (D) {
          d.value = re.errorMessage(D);
        } finally {
          a.value = !1;
        }
      }
    }
    async function Ne(m) {
      if (await r.confirm({
        title: t.t("删除补充样本"),
        message: t.t("删除 {name} 从会议里补充的 {n} 条声纹样本？注册时录的声纹不受影响。", { name: m.person.name, n: m.extraCount || 0 }),
        confirmLabel: t.t("删除"),
        danger: !0
      })) {
        a.value = !0, d.value = "";
        try {
          await ae("voiceprint.samples.clear", { personId: m.person.id }), p.success(t.t("已删除补充样本")), await X();
        } catch (D) {
          d.value = re.errorMessage(D);
        } finally {
          a.value = !1;
        }
      }
    }
    async function Se(m) {
      const S = !m.autoLearn;
      if (!(!S && !await r.confirm({
        title: t.t("关闭会议补充"),
        message: t.t("关闭后不再从会议里补充样本，已补充的 {n} 条样本会一并删除；注册时录的声纹不受影响。", { n: m.extraCount || 0 }),
        confirmLabel: t.t("关闭并删除样本"),
        danger: !0
      }))) {
        a.value = !0, d.value = "";
        try {
          await ae("voiceprint.autoLearn.set", { enabled: S, ...m.person.id !== M.value ? { personId: m.person.id } : {} }), p.success(S ? t.t("已开启：之后确认会议发言时会自动补充声纹") : t.t("已关闭并删除会议补充样本")), await X();
        } catch (D) {
          d.value = re.errorMessage(D);
        } finally {
          a.value = !1;
        }
      }
    }
    function pe(m) {
      Object.assign(v, { personId: m, path: "", consent: !1 }), k.value = "", h.value && (h.value.value = ""), b.value = !0;
    }
    function we(m) {
      const S = m.target.files?.[0];
      v.path = ni(S), k.value = S && !v.path ? t.t("读不到这个文件的本机路径，请选择电脑上的录音文件") : "";
    }
    async function De() {
      a.value = !0, k.value = "";
      try {
        await ae("voiceprint.enroll", { personId: v.personId, path: v.path, consent: !0 }), b.value = !1, p.success(t.t("声纹已采集")), await X();
      } catch (m) {
        k.value = re.errorMessage(m);
      } finally {
        a.value = !1;
      }
    }
    function Ve(m) {
      Object.assign(L, { personId: m, consent: !1, recorded: null }), w.value = "", R.value = !0;
    }
    async function Te() {
      if (!(!L.recorded || !L.personId)) {
        a.value = !0, w.value = "";
        try {
          const m = await ae("voiceprint.enrollData", {
            personId: L.personId,
            consent: !0,
            data: L.recorded.data,
            ext: L.recorded.ext
          });
          R.value = !1, p.success(m?.seconds ? t.t("声纹已采集（{s} 秒）", { s: m.seconds }) : t.t("声纹已采集")), await X();
        } catch (m) {
          w.value = re.errorMessage(m);
        } finally {
          a.value = !1;
        }
      }
    }
    return (m, S) => (e.openBlock(), e.createElementBlock("div", B1, [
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
            onClick: se
          }, [
            S[16] || (S[16] = e.createElementVNode(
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
          ], 8, D1),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !C.value || oe.value && !W.value.rows.length,
            title: C.value ? "" : m.$t("未连接企微"),
            "data-test": "mm-vp-send",
            onClick: ye
          }, [
            S[17] || (S[17] = e.createElementVNode(
              "i",
              { class: "ri-send-plane-line" },
              null,
              -1
              /* CACHED */
            )),
            e.createTextVNode(
              e.toDisplayString(f.value),
              1
              /* TEXT */
            )
          ], 8, C1)
        ])
      ]),
      C.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", T1, [
        S[18] || (S[18] = e.createElementVNode(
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
                e.toDisplayString(m.$t("，{b} 人失败：{names}", { b: V.value.failed.length, names: V.value.failed.slice(0, 6).map((D) => m.$t("{p0}（{p1}）", { p0: z(D.personId), p1: D.error })).join(m.$t("；")) })),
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
        S[19] || (S[19] = e.createElementVNode(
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
      oe.value ? (e.openBlock(), e.createElementBlock("div", A1, [
        S[20] || (S[20] = e.createElementVNode(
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
        S[21] || (S[21] = e.createElementVNode(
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
      e.createElementVNode("div", j1, [
        e.createElementVNode("div", z1, [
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
        e.createElementVNode("div", L1, [
          e.createElementVNode("i", F1, [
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
            e.toDisplayString(m.$t("覆盖率 {p}% · 还有 {n} 人未采集", { p: K.value, n: o.value.length - A.value })),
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
            e.renderList(s, (D) => e.createElementVNode("button", {
              key: D.key,
              type: "button",
              role: "tab",
              "aria-selected": g.value === D.key,
              class: e.normalizeClass({ on: g.value === D.key }),
              "data-test": `mm-vp-filter-${D.key}`,
              onClick: (de) => {
                g.value = D.key, E.value = 1;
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
        S[25] || (S[25] = e.createElementVNode(
          "span",
          { class: "grow" },
          null,
          -1
          /* CACHED */
        )),
        e.createElementVNode("label", R1, [
          S[22] || (S[22] = e.createElementVNode(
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
            "onUpdate:modelValue": S[0] || (S[0] = (D) => u.value = D),
            type: "search",
            placeholder: m.$t("搜索员工"),
            "aria-label": m.$t("搜索员工"),
            onInput: S[1] || (S[1] = (D) => E.value = 1)
          }, null, 40, q1), [
            [e.vModelText, u.value]
          ])
        ]),
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn sm",
          "data-test": "mm-vp-record",
          onClick: S[2] || (S[2] = (D) => Ve(""))
        }, [
          S[23] || (S[23] = e.createElementVNode(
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
          onClick: S[3] || (S[3] = (D) => pe(""))
        }, [
          S[24] || (S[24] = e.createElementVNode(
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
      e.createElementVNode("div", K1, [
        e.createElementVNode("table", H1, [
          e.createElementVNode("thead", null, [
            e.createElementVNode("tr", null, [
              e.createElementVNode("th", W1, [
                e.createElementVNode("input", {
                  ref_key: "allEl",
                  ref: Q,
                  type: "checkbox",
                  checked: q.value === "all",
                  disabled: !U.value.length,
                  "aria-label": m.$t("全选当前筛选结果"),
                  title: m.$t("全选当前筛选结果（共 {n} 人，跨分页）", { n: U.value.length }),
                  "data-test": "mm-vp-pick-all",
                  onChange: H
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
                e.toDisplayString(i.value ? m.$t("加载中…") : m.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(I.value.rows, (D) => (e.openBlock(), e.createElementBlock("tr", {
                key: D.person.id,
                class: e.normalizeClass({ picked: _.value.has(D.person.id) }),
                "data-test": `mm-vp-row-${D.person.id}`
              }, [
                e.createElementVNode("td", Z1, [
                  e.createElementVNode("input", {
                    type: "checkbox",
                    checked: _.value.has(D.person.id),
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
                      title: y(D)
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
                      S[26] || (S[26] = e.createElementVNode(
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
                    e.toDisplayString(D.consentAt ? e.unref(qe)(D.consentAt, !0) : "—") + " ",
                    1
                    /* TEXT */
                  ),
                  D.consentAt ? (e.openBlock(), e.createElementBlock("small", {
                    key: 0,
                    class: "mm-sv__who",
                    "data-test": `mm-vp-who-${D.person.id}`
                  }, e.toDisplayString(B(D)), 9, s$)) : e.createCommentVNode("v-if", !0)
                ]),
                e.createElementVNode(
                  "td",
                  r$,
                  e.toDisplayString(D.enrolledAt ? e.unref(qe)(D.enrolledAt) : "—"),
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
                          S[27] || (S[27] = e.createElementVNode(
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
                      )) : O.value && D.autoLearn ? (e.openBlock(), e.createElementBlock(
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
                          S[28] || (S[28] = e.createElementVNode(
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
                      D.extraCount && (D.person.id === M.value || O.value) ? (e.openBlock(), e.createElementBlock(
                        e.Fragment,
                        { key: 2 },
                        [
                          e.createElementVNode("button", {
                            type: "button",
                            class: "ss-link",
                            disabled: a.value,
                            "data-test": `mm-vp-samples-clear-${D.person.id}`,
                            title: N(D),
                            onClick: (de) => Ne(D)
                          }, e.toDisplayString(m.$t("删除补充样本")), 9, u$),
                          S[29] || (S[29] = e.createElementVNode(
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
                          S[30] || (S[30] = e.createElementVNode(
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
                      S[31] || (S[31] = e.createElementVNode(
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
                      S[32] || (S[32] = e.createElementVNode(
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
                      S[33] || (S[33] = e.createElementVNode(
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
        S[36] || (S[36] = e.createElementVNode(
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
            onClick: S[4] || (S[4] = (D) => E.value = I.value.page - 1)
          }, [...S[34] || (S[34] = [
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
              onClick: (de) => E.value = D
            }, e.toDisplayString(D), 11, E$))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: I.value.page >= I.value.pages,
            "aria-label": m.$t("下一页"),
            onClick: S[5] || (S[5] = (D) => E.value = I.value.page + 1)
          }, [...S[35] || (S[35] = [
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
        open: b.value,
        title: m.$t("导入录音代为采集"),
        icon: "ri-mic-line",
        size: "md",
        description: m.$t("管理员代员工导入一段 10～15 秒、只有本人说话的清晰录音。必须先取得本人对采集声纹的单独同意。"),
        onClose: S[9] || (S[9] = (D) => b.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: S[8] || (S[8] = (D) => b.value = !1)
            },
            e.toDisplayString(m.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !v.personId || !v.path || !v.consent,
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
                modelValue: v.personId,
                "onUpdate:modelValue": S[6] || (S[6] = (D) => v.personId = D),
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
                  ref: h,
                  type: "file",
                  accept: ".mp3,.m4a,.wav,.aac,.amr,.flac,.ogg,.opus,.wma,.webm,.caf,.aiff,audio/*",
                  "data-test": "mm-vp-file",
                  onChange: we
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ),
              v.path ? (e.openBlock(), e.createElementBlock(
                "small",
                S$,
                e.toDisplayString(v.path),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("label", w$, [
              e.withDirectives(e.createElementVNode(
                "input",
                {
                  "onUpdate:modelValue": S[7] || (S[7] = (D) => v.consent = D),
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
                e.toDisplayString(m.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )
            ]),
            k.value ? (e.openBlock(), e.createElementBlock("p", D$, [
              S[37] || (S[37] = e.createElementVNode(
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
            ])) : e.createCommentVNode("v-if", !0)
          ])
        ]),
        _: 1
        /* STABLE */
      }, 8, ["open", "title", "description"]),
      e.createVNode(Dt, {
        open: R.value,
        title: m.$t("现场录音采集声纹"),
        icon: "ri-mic-line",
        size: "md",
        description: m.$t("直接用本机麦克风录 10～15 秒声音；请由被采集人本人朗读并授权同意。"),
        onClose: S[15] || (S[15] = (D) => R.value = !1)
      }, {
        footer: e.withCtx(() => [
          e.createElementVNode(
            "button",
            {
              type: "button",
              class: "ss-btn",
              onClick: S[14] || (S[14] = (D) => R.value = !1)
            },
            e.toDisplayString(m.$t("取消")),
            1
            /* TEXT */
          ),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !L.personId || !L.recorded || !L.consent,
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
                modelValue: L.personId,
                "onUpdate:modelValue": S[10] || (S[10] = (D) => L.personId = D),
                people: l.people,
                depts: l.depts,
                multiple: !1,
                "max-height": 180
              }, null, 8, ["modelValue", "people", "depts"]),
              L.personId ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                "small",
                M$,
                e.toDisplayString(m.$t("先选被采集的是谁：不会默认成你自己，免得把别人的声音记到你名下")),
                1
                /* TEXT */
              ))
            ]),
            R.value ? (e.openBlock(), e.createBlock(Dl, {
              key: 0,
              script: T.value,
              disabled: a.value,
              onRecorded: S[11] || (S[11] = (D) => L.recorded = D),
              onReset: S[12] || (S[12] = (D) => L.recorded = null)
            }, null, 8, ["script", "disabled"])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode("label", A$, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": S[13] || (S[13] = (D) => L.consent = D),
                type: "checkbox",
                disabled: !L.personId,
                "data-test": "mm-vp-rec-consent"
              }, null, 8, j$), [
                [e.vModelCheckbox, L.consent]
              ]),
              L.personId ? (e.openBlock(), e.createElementBlock(
                "span",
                L$,
                e.toDisplayString(L.personId === M.value ? m.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。") : m.$t("我已取得该员工本人对采集、使用声纹（含确认会议发言后用其本人发言补充声纹）的单独同意（个人信息保护法）；授权人与授权时间会记录在案。")),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "span",
                z$,
                e.toDisplayString(m.$t("选好员工后在这里确认授权")),
                1
                /* TEXT */
              ))
            ]),
            w.value ? (e.openBlock(), e.createElementBlock("p", F$, [
              S[38] || (S[38] = e.createElementVNode(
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
}, K$ = { class: "mm-sp__head" }, H$ = { class: "ss-actions" }, W$ = ["disabled"], G$ = ["disabled"], Y$ = {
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
  setup(l, { emit: s }) {
    const n = [
      { key: "added", title: t.t("新增") },
      { key: "changed", title: t.t("变更") },
      { key: "left", title: t.t("离职") }
    ], r = l, p = s, o = $e.useNotificationStore(), i = e.ref(!1), a = e.ref(""), d = e.ref(null), c = e.ref(""), V = e.ref(""), g = e.computed(() => !!ve.value?.wecomConnected), u = (N) => ve.value?.org.source !== "demo" || !!N.wecomIdManual, E = (N) => N.mobile || N.wecomUserId && u(N) ? t.t("群消息能提醒到本人") : t.t("没有手机号和企微账号：群消息里只写姓名"), b = e.ref(""), v = e.reactive({ mobile: "", wecomUserId: "" });
    function k(N) {
      b.value = N.id, v.mobile = N.mobile || "", v.wecomUserId = N.wecomUserId && u(N) ? N.wecomUserId : "";
    }
    async function h(N) {
      i.value = !0, a.value = "";
      try {
        const $ = { personId: N.id, mobile: v.mobile.trim() };
        (v.wecomUserId.trim() || u(N)) && ($.wecomUserId = v.wecomUserId.trim()), await ae("org.person.contact", $), b.value = "", o.success(t.t("已保存")), p("changed");
      } catch ($) {
        a.value = re.errorMessage($);
      } finally {
        i.value = !1;
      }
    }
    async function R() {
      i.value = !0, a.value = "";
      try {
        const N = await ae("org.importFile");
        if (!N) return;
        d.value = N, o.success(t.t("导入完成：新增 {a}、变更 {b}、离职 {c}", { a: N.added.length, b: N.changed.length, c: N.left.length })), p("changed");
      } catch (N) {
        a.value = re.errorMessage(N);
      } finally {
        i.value = !1;
      }
    }
    const L = e.computed(() => d.value ?? ve.value?.org.lastSync ?? null), w = e.computed(() => r.people.filter((N) => N.deptId === V.value && !N.left)), C = (N) => r.people.find(($) => $.id === N)?.name || N, M = (N) => r.people.filter(($) => $.deptId === N && !$.left).length, O = (N) => N.leaderIds.map(C).join(t.t("、")), B = (N) => {
      const $ = r.depts.find((A) => A.id === V.value);
      return $ ? $.leaderIds.indexOf(N) + 1 : 0;
    };
    e.watch(() => r.depts, (N) => {
      N.some(($) => $.id === V.value) || (V.value = N[0]?.id ?? "");
    }, { immediate: !0 });
    async function y() {
      i.value = !0, a.value = "";
      try {
        const N = await ae("org.sync");
        d.value = N, N?.error ? a.value = N.error : o.success(t.t("同步完成：新增 {a}、变更 {b}、离职 {c}", { a: N?.added?.length ?? 0, b: N?.changed?.length ?? 0, c: N?.left?.length ?? 0 })), p("changed");
      } catch (N) {
        a.value = re.errorMessage(N);
      } finally {
        i.value = !1;
      }
    }
    return (N, $) => (e.openBlock(), e.createElementBlock("div", q$, [
      e.createElementVNode("header", K$, [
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
              onClick: $[0] || ($[0] = (A) => e.unref(Ie)(e.unref(Ue).contacts))
            }, [
              e.createTextVNode(
                e.toDisplayString(N.$t("去企微后台导出")) + " ",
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
        e.createElementVNode("div", H$, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: i.value,
            "data-test": "mm-org-import",
            onClick: R
          }, [
            $[5] || ($[5] = e.createElementVNode(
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
          ], 8, W$),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: i.value,
            "data-test": "mm-org-sync",
            onClick: y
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
          ], 8, G$)
        ])
      ]),
      g.value ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", Y$, [
        $[6] || ($[6] = e.createElementVNode(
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
      L.value?.warnings?.length ? (e.openBlock(), e.createElementBlock("div", J$, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", Q$, [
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
      L.value ? (e.openBlock(), e.createElementBlock("section", X$, [
        e.createElementVNode("div", Z$, [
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
            e.toDisplayString(e.unref(qe)(L.value.at)),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(N.$t("操作人 {name}", { name: C(L.value.by) })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "span",
            {
              class: e.normalizeClass(["ss-chip", L.value.source === "demo" ? "brand" : "ok"])
            },
            e.toDisplayString(L.value.source === "wecom" ? N.$t("企微通讯录") : L.value.source === "import" ? N.$t("导入的通讯录") : N.$t("演示组织")),
            3
            /* TEXT, CLASS */
          ),
          L.value.error ? (e.openBlock(), e.createElementBlock(
            "span",
            x$,
            e.toDisplayString(N.$t("同步出错")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        L.value.error ? (e.openBlock(), e.createElementBlock(
          "p",
          eN,
          e.toDisplayString(L.value.error),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("ul", tN, [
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
                  "aria-expanded": c.value === A.key,
                  onClick: (K) => c.value = c.value === A.key ? "" : A.key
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
                ], 8, lN)
              ],
              2
              /* CLASS */
            )),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        c.value && L.value[c.value].length ? (e.openBlock(), e.createElementBlock(
          "p",
          nN,
          e.toDisplayString(L.value[c.value].map(C).join(N.$t("、"))),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])) : (e.openBlock(), e.createElementBlock(
        "p",
        aN,
        e.toDisplayString(N.$t("还没有同步过")),
        1
        /* TEXT */
      )),
      e.createElementVNode("div", oN, [
        e.createElementVNode("nav", {
          class: "mm-so__depts",
          "aria-label": N.$t("部门")
        }, [
          e.createElementVNode(
            "p",
            rN,
            e.toDisplayString(N.$t("部门（{n}）", { n: l.depts.length })),
            1
            /* TEXT */
          ),
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(l.depts, (A) => (e.openBlock(), e.createElementBlock("button", {
              key: A.id,
              type: "button",
              class: e.normalizeClass({ on: V.value === A.id }),
              "data-test": `mm-org-dept-${A.id}`,
              onClick: (K) => V.value = A.id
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
                e.toDisplayString(N.$t("{n} 人", { n: M(A.id) })) + " · " + e.toDisplayString(N.$t("负责人 {names}", { names: O(A) || "—" })),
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
            e.toDisplayString(N.$t("还没有部门")),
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
              w.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", uN, [
                e.createElementVNode(
                  "td",
                  pN,
                  e.toDisplayString(N.$t("这个部门没有成员")),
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
                    e.toDisplayString(A.leaderId ? C(A.leaderId) : "—"),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode("td", null, [
                    B(A.id) > 0 ? (e.openBlock(), e.createElementBlock(
                      "span",
                      {
                        key: 0,
                        class: e.normalizeClass(["ss-chip", B(A.id) === 1 ? "brand" : ""])
                      },
                      e.toDisplayString(B(A.id) === 1 ? N.$t("第一负责人") : N.$t("负责人 {n}", { n: B(A.id) })),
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
                          "onUpdate:modelValue": $[1] || ($[1] = (K) => v.wecomUserId = K),
                          class: "mm-so__in mono",
                          placeholder: N.$t("企微账号"),
                          spellcheck: "false",
                          "data-test": "mm-org-edit-uid"
                        }, null, 8, kN), [
                          [e.vModelText, v.wecomUserId]
                        ])
                      ]),
                      e.createElementVNode("td", null, [
                        e.withDirectives(e.createElementVNode("input", {
                          "onUpdate:modelValue": $[2] || ($[2] = (K) => v.mobile = K),
                          class: "mm-so__in mono",
                          type: "tel",
                          placeholder: N.$t("手机号"),
                          "data-test": "mm-org-edit-mobile"
                        }, null, 8, gN), [
                          [e.vModelText, v.mobile]
                        ])
                      ]),
                      e.createElementVNode("td", yN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          disabled: i.value,
                          "data-test": "mm-org-edit-save",
                          onClick: (K) => h(A)
                        }, e.toDisplayString(N.$t("保存")), 9, fN),
                        e.createElementVNode(
                          "button",
                          {
                            type: "button",
                            class: "ss-link",
                            onClick: $[3] || ($[3] = (K) => b.value = "")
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
                        title: E(A)
                      }, e.toDisplayString(A.wecomUserId && u(A) ? A.wecomUserId : "—"), 9, $N),
                      e.createElementVNode(
                        "td",
                        NN,
                        e.toDisplayString(A.mobile || "—"),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("td", VN, [
                        e.createElementVNode("button", {
                          type: "button",
                          class: "ss-link",
                          "data-test": `mm-org-edit-${A.id}`,
                          onClick: (K) => k(A)
                        }, e.toDisplayString(N.$t("编辑")), 9, EN)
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
}, AN = { class: "ss-actions" }, jN = ["disabled"], zN = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsRoles",
  props: {
    settings: {},
    people: {},
    depts: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = Ae.useDialog(), o = $e.useNotificationStore(), i = e.ref(!1), a = e.ref(""), d = e.reactive({ adminIds: [], projectCreatorIds: [] }), c = (v, k) => v.length === k.length && v.every((h) => k.includes(h)), V = e.computed(() => !c(d.adminIds, n.settings.adminIds) || !c(d.projectCreatorIds, n.settings.projectCreatorIds)), g = e.computed(() => ve.value?.me.person?.id || ""), u = e.computed(() => !!g.value && n.settings.adminIds.includes(g.value) && !d.adminIds.includes(g.value));
    function E() {
      d.adminIds = [...n.settings.adminIds], d.projectCreatorIds = [...n.settings.projectCreatorIds];
    }
    e.watch(() => n.settings, E, { immediate: !0 });
    async function b() {
      if (!(u.value && !await p.confirm({ title: t.t("去掉自己的管理员"), message: t.t("保存后你将无法再进入系统设置，确定吗？"), danger: !0 }))) {
        i.value = !0, a.value = "";
        try {
          const v = await ae("settings.save", { patch: { adminIds: d.adminIds, projectCreatorIds: d.projectCreatorIds } });
          o.success(t.t("角色权限已保存")), r("saved", v);
        } catch (v) {
          a.value = re.errorMessage(v);
        } finally {
          i.value = !1;
        }
      }
    }
    return (v, k) => (e.openBlock(), e.createElementBlock("div", _N, [
      e.createElementVNode("header", BN, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", SN, [
        k[2] || (k[2] = e.createElementVNode(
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
            e.toDisplayString(v.$t("管理员（{n}）", { n: d.adminIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            CN,
            e.toDisplayString(v.$t("管理员可以进入系统设置、代办与演示时切换当前身份，也可以新建项目。至少保留一位。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: d.adminIds,
            "onUpdate:modelValue": k[0] || (k[0] = (h) => d.adminIds = h),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ]),
        e.createElementVNode("section", TN, [
          e.createElementVNode(
            "h4",
            null,
            e.toDisplayString(v.$t("可新建项目的人（{n}）", { n: d.projectCreatorIds.length })),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            IN,
            e.toDisplayString(v.$t("除管理员外，还有谁可以新建项目；建项目时指定的项目负责人不需要在这里。")),
            1
            /* TEXT */
          ),
          e.createVNode(Qe, {
            modelValue: d.projectCreatorIds,
            "onUpdate:modelValue": k[1] || (k[1] = (h) => d.projectCreatorIds = h),
            people: l.people,
            depts: l.depts,
            "max-height": 260
          }, null, 8, ["modelValue", "people", "depts"])
        ])
      ]),
      u.value ? (e.openBlock(), e.createElementBlock("p", MN, [
        k[3] || (k[3] = e.createElementVNode(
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
      e.createElementVNode("div", AN, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: i.value || !V.value || !d.adminIds.length,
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
            e.toDisplayString(v.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, jN),
        V.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: E
          },
          e.toDisplayString(v.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), LN = /* @__PURE__ */ ue(zN, [["__scopeId", "data-v-cae13c9f"]]), FN = {
  class: "mm-asr",
  "data-test": "mm-asr"
}, PN = ["aria-label"], UN = ["aria-checked"], ON = ["aria-checked"], RN = {
  key: 0,
  class: "ss-muted"
}, qN = { class: "mm-asr__tag" }, KN = {
  key: 0,
  class: "ss-chip ok",
  "data-test": "mm-asr-best-ready"
}, HN = { class: "mm-asr__facts" }, WN = {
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
}, CV = { class: "mm-asr__secret" }, TV = ["type", "placeholder"], IV = ["title"], MV = { class: "ss-note info" }, AV = { class: "mm-asr__act" }, jV = ["disabled"], zV = ["disabled"], LV = ["disabled"], FV = {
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
  setup(l, { expose: s, emit: n }) {
    const r = n, p = $e.useNotificationStore(), o = e.ref(null), i = e.ref(!1), a = e.ref(!1), d = e.ref(""), c = e.ref(""), V = e.ref(""), g = e.ref(""), u = e.ref(null), E = /* @__PURE__ */ new Set(["asr-meeting-sensevoice", "asr-meeting-firered2"]), b = e.ref("local"), v = e.ref("auto"), k = e.reactive({ provider: "dashscope", baseUrl: "", model: "", apiKey: "" }), h = e.ref(!1), R = e.ref(""), L = e.ref(!1), w = e.computed(() => o.value?.asr.presets ?? []), C = e.computed(() => w.value.find((X) => X.id === k.provider)), M = e.computed(() => C.value?.models ?? []), O = e.computed(() => C.value?.keyUrl || ""), B = e.computed(() => !!o.value?.models.asrReady), y = e.computed(() => o.value?.recommend.engine === "firered" ? { title: t.t("FireRedASR2（最准）+ SenseVoice 兜底"), desc: t.t("实测最准的本机模型：普通话、各地口音、吴语 / 上海话 / 闽南语 / 粤语和专业名词都明显好于以前的 Whisper。嘈杂片段自动换 SenseVoice 的结果，不会出乱码。") } : { title: t.t("SenseVoice（快速）"), desc: t.t("又快又小：普通话、口音和粤语都认，带标点，比以前的 Whisper 准一倍，1 小时录音一两分钟转完。") }), N = e.computed(() => {
      const X = o.value?.recommend, z = o.value?.hardware;
      if (!X?.downgradeReason || !z) return "";
      const T = X.downgradeReason === "memory" ? t.t("内存 {n} GB", { n: z.memGb }) : X.downgradeReason === "cores" ? t.t("处理器 {n} 核", { n: z.cores }) : t.t("磁盘只剩 {n} GB", { n: z.freeDiskGb ?? 0 });
      return t.t("最准的 FireRedASR2 需要 16 GB 以上内存、8 核以上处理器和约 1.5 GB 磁盘，这台电脑{why}，所以推荐 SenseVoice。", { why: T });
    }), $ = e.computed(() => {
      const X = o.value;
      if (!X) return [];
      const z = X.estimates;
      return [
        { key: "firered", name: "FireRedASR2", note: t.t("最准，含方言"), room: "12.5%", phone: "10.6%", wu: "18.5%", time: z ? t.t("约 {n} 分钟", { n: z.firered }) : "—", size: "1.2 GB", ready: !!X.models.fireRed, installId: "asr-meeting-firered2" },
        { key: "sensevoice", name: "SenseVoice", note: t.t("快、小，也做兜底"), room: "14.3%", phone: "20.3%", wu: "34.5%", time: z ? t.t("约 {n} 分钟", { n: z.sensevoice }) : "—", size: "228 MB", ready: !!X.models.senseVoice, installId: "asr-meeting-sensevoice" },
        { key: "whisper", name: "Whisper large-v3", note: t.t("只在阿拉伯语等其他语种时用"), room: "31.7%", phone: "34.5%", wu: "77.7%", time: t.t("约 16 分钟"), size: "2.9 GB", ready: X.models.asrModel === "large-v3", installId: "" }
      ];
    });
    function A(X) {
      b.value = X.asr.mode, v.value = X.asr.localModel;
      const z = X.asr.cloud, T = z?.provider ?? "dashscope", J = X.asr.presets.find((se) => se.id === T);
      Object.assign(k, { provider: T, baseUrl: z?.baseUrl ?? J?.baseUrl ?? "", model: z?.model ?? J?.models[0] ?? "", apiKey: "" });
    }
    function K(X) {
      if (!X) return;
      const z = X.activeId && E.has(X.activeId) ? X.activeId : (X.queue || []).find((J) => E.has(J)) || "", T = !!V.value;
      V.value = z, z ? (g.value = X.line || t.t("正在下载…"), u.value = typeof X.percent == "number" ? X.percent : null, c.value = "") : (u.value = null, X.error ? (c.value = X.error, g.value = "") : T && (g.value = X.line || t.t("下载完成")));
    }
    async function Y() {
      i.value = !0;
      try {
        const X = await ae("setup.status");
        o.value = X, X && (A(X), K(X.modelDownload)), X?.modelDownload?.error || (c.value = "");
      } catch (X) {
        c.value = re.errorMessage(X);
      } finally {
        i.value = !1;
      }
    }
    async function G(X, z) {
      a.value = !0, d.value = X, c.value = "";
      try {
        await z();
      } catch (T) {
        c.value = re.errorMessage(T);
      } finally {
        a.value = !1, d.value = "";
      }
    }
    function I(X) {
      if (R.value = "", X === "cloud") {
        b.value = "cloud";
        return;
      }
      b.value = "local", o.value?.asr.mode !== "local" && _();
    }
    function _() {
      return G("mode", async () => {
        const X = await ae("asr.mode.save", { mode: b.value === "cloud" ? "cloud" : "local", localModel: v.value });
        o.value && X && (o.value.asr = X), r("changed");
      });
    }
    function Q() {
      const X = C.value;
      k.baseUrl = X?.baseUrl ?? "", k.model = X?.models[0] ?? "", R.value = "";
    }
    function oe() {
      return { provider: k.provider, baseUrl: k.baseUrl.trim(), model: k.model.trim(), apiKey: k.apiKey.trim() };
    }
    function U() {
      return R.value = "", G("test", async () => {
        const X = await ae("asr.cloud.test", oe());
        L.value = !!X?.ok, R.value = X?.ok ? t.t("连接正常（{n} 毫秒），地址、模型和 API Key 都对", { n: X.ms ?? 0 }) : X?.error || t.t("连接失败");
      });
    }
    function q() {
      return G("save", async () => {
        await ae("asr.cloud.save", oe());
        const X = await ae("asr.mode.save", { mode: "cloud", localModel: v.value });
        o.value && X && (o.value.asr = X), k.apiKey = "", h.value = !1, p.success(t.t("已改为在线接口转写")), r("changed");
      });
    }
    async function W() {
      if (await Oe(t.t("清除在线接口和保存的 API Key？会议转写会改回本机模型。"), { danger: !0 }))
        return G("clear", async () => {
          const X = await ae("asr.cloud.save", { clear: !0 });
          o.value && X && (o.value.asr = X, A(o.value)), r("changed");
        });
    }
    async function j() {
      if (h.value) {
        h.value = !1;
        return;
      }
      if (!k.apiKey && o.value?.asr.cloud?.hasKey)
        try {
          k.apiKey = (await ae("asr.cloud.reveal"))?.apiKey || "";
        } catch (X) {
          c.value = re.errorMessage(X);
          return;
        }
      h.value = !0;
    }
    function ne() {
      Ie(O.value);
    }
    const f = () => window.electronAPI?.pyExt;
    async function ee(X, z = !1) {
      const T = z ? [...X] : X.filter((se) => !(se === "asr-meeting-firered2" && o.value?.models.fireRed) && !(se === "asr-meeting-sensevoice" && o.value?.models.senseVoice));
      if (!T.length) {
        g.value = t.t("下载完成"), r("changed");
        return;
      }
      c.value = "", V.value = T[0], u.value = 0, g.value = t.t("开始下载…");
      try {
        const se = await ae("model.download.start", { ids: T, ...z ? { force: !0 } : {} });
        K(se);
        return;
      } catch (se) {
        const me = re.errorMessage(se);
        if (!/未知操作|unexpected action/i.test(me)) {
          V.value = "", u.value = null, c.value = me;
          return;
        }
      }
      const J = f();
      if (!J?.install) {
        V.value = "", u.value = null, c.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        for (const se of T) {
          V.value = se, g.value = t.t("开始下载…"), z && J.remove && await J.remove(se);
          const me = await J.install(se);
          if (!me?.ok) {
            c.value = me?.error || t.t("下载失败");
            break;
          }
          await Y();
        }
        c.value || (g.value = t.t("下载完成")), r("changed");
      } catch (se) {
        c.value = re.errorMessage(se);
      } finally {
        V.value = "", u.value = null;
      }
    }
    let H = null, ce = null;
    return e.onMounted(() => {
      Y(), ce = Ke((z) => {
        if (z.type !== "model_download") return;
        const T = V.value;
        K(z.status), T && !V.value && Y().then(() => r("changed"));
      });
      const X = f();
      X?.onInstallProgress && (H = X.onInstallProgress((z) => {
        z?.id && z.id === V.value && z.line && (g.value = String(z.line).slice(0, 200));
      }));
    }), e.onBeforeUnmount(() => {
      try {
        H?.();
      } catch {
      }
      try {
        ce?.();
      } catch {
      }
    }), s({ reload: Y }), (X, z) => (e.openBlock(), e.createElementBlock("section", FN, [
      e.createElementVNode("div", {
        class: "mm-asr__modes",
        role: "radiogroup",
        "aria-label": X.$t("转写方式")
      }, [
        e.createElementVNode("button", {
          type: "button",
          role: "radio",
          "aria-checked": b.value !== "cloud",
          class: e.normalizeClass({ on: b.value !== "cloud" }),
          "data-test": "mm-asr-mode-local",
          onClick: z[0] || (z[0] = (T) => I("local"))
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
          "aria-checked": b.value === "cloud",
          class: e.normalizeClass({ on: b.value === "cloud" }),
          "data-test": "mm-asr-mode-cloud",
          onClick: z[1] || (z[1] = (T) => I("cloud"))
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
      i.value && !o.value ? (e.openBlock(), e.createElementBlock("p", RN, [
        z[12] || (z[12] = e.createElementVNode(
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
      ])) : o.value && b.value !== "cloud" ? (e.openBlock(), e.createElementBlock(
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
                e.createElementVNode("span", qN, [
                  z[13] || (z[13] = e.createElementVNode(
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
                B.value ? (e.openBlock(), e.createElementBlock(
                  "span",
                  KN,
                  e.toDisplayString(X.$t("已就绪")),
                  1
                  /* TEXT */
                )) : e.createCommentVNode("v-if", !0)
              ]),
              e.createElementVNode(
                "h4",
                null,
                e.toDisplayString(y.value.title),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                null,
                e.toDisplayString(y.value.desc),
                1
                /* TEXT */
              ),
              e.createElementVNode("ul", HN, [
                e.createElementVNode("li", null, [
                  z[14] || (z[14] = e.createElementVNode(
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
                  z[15] || (z[15] = e.createElementVNode(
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
                  z[16] || (z[16] = e.createElementVNode(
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
                z[17] || (z[17] = e.createElementVNode(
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
              e.createElementVNode("div", GN, [
                B.value ? (e.openBlock(), e.createElementBlock("button", {
                  key: 1,
                  type: "button",
                  class: "ss-btn sm",
                  disabled: !!V.value,
                  "data-test": "mm-asr-best-reinstall",
                  onClick: z[3] || (z[3] = (T) => ee(o.value.recommend.installIds, !0))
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
                      onClick: z[2] || (z[2] = (T) => ee(o.value.recommend.installIds))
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
                    e.renderList($.value, (T) => (e.openBlock(), e.createElementBlock("tr", {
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
                  "onUpdate:modelValue": z[4] || (z[4] = (T) => v.value = T),
                  "data-test": "mm-asr-pref",
                  onChange: z[5] || (z[5] = (T) => _())
                },
                [
                  e.createElementVNode(
                    "option",
                    fV,
                    e.toDisplayString(X.$t("自动（推荐）：装了 FireRedASR2 用它，否则 SenseVoice")),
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
                [e.vModelSelect, v.value]
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : o.value && b.value === "cloud" ? (e.openBlock(), e.createElementBlock("div", $V, [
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
              "onUpdate:modelValue": z[6] || (z[6] = (T) => k.provider = T),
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
              z[22] || (z[22] = e.createElementVNode(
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
            [e.vModelSelect, k.provider]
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
              "onUpdate:modelValue": z[7] || (z[7] = (T) => k.baseUrl = T),
              type: "url",
              spellcheck: "false",
              placeholder: "https://…/v1",
              "data-test": "mm-asr-cloud-url"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, k.baseUrl]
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
              "onUpdate:modelValue": z[8] || (z[8] = (T) => k.model = T),
              type: "text",
              spellcheck: "false",
              list: "mm-asr-models",
              "data-test": "mm-asr-cloud-model"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelText, k.model]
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
            z[23] || (z[23] = e.createTextVNode(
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
              "onUpdate:modelValue": z[9] || (z[9] = (T) => k.apiKey = T),
              type: h.value ? "text" : "password",
              autocomplete: "new-password",
              spellcheck: "false",
              placeholder: o.value.asr.cloud?.hasKey ? X.$t("已保存，点右边的眼睛查看") : X.$t("粘贴 API Key"),
              "data-test": "mm-asr-cloud-key"
            }, null, 8, TV), [
              [e.vModelDynamic, k.apiKey]
            ]),
            e.createElementVNode("button", {
              type: "button",
              class: "mm-asr__eye",
              title: h.value ? X.$t("隐藏") : X.$t("查看"),
              "data-test": "mm-asr-cloud-eye",
              onClick: j
            }, [
              e.createElementVNode(
                "i",
                {
                  class: e.normalizeClass(h.value ? "ri-eye-off-line" : "ri-eye-line")
                },
                null,
                2
                /* CLASS */
              )
            ], 8, IV)
          ]),
          O.value ? (e.openBlock(), e.createElementBlock(
            "a",
            {
              key: 0,
              class: "ss-link mm-asr__keylink",
              href: "#",
              onClick: e.withModifiers(ne, ["prevent"])
            },
            e.toDisplayString(X.$t("去哪拿 API Key")),
            1
            /* TEXT */
          )) : e.createCommentVNode("v-if", !0)
        ]),
        e.createElementVNode("p", MV, [
          z[24] || (z[24] = e.createElementVNode(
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
        R.value ? (e.openBlock(), e.createElementBlock(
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
              e.toDisplayString(R.value),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", AV, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value,
            "data-test": "mm-asr-cloud-test",
            onClick: U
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
          ], 8, jV),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: a.value || !k.model.trim() || !(k.apiKey.trim() || o.value.asr.cloud?.hasKey),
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
          ], 8, zV),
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
      V.value && u.value !== null ? (e.openBlock(), e.createElementBlock("div", FV, [
        e.createElementVNode(
          "i",
          {
            style: e.normalizeStyle({ width: `${u.value}%` })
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
      c.value ? (e.openBlock(), e.createElementBlock("p", UV, [
        z[25] || (z[25] = e.createElementVNode(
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
}), Cl = /* @__PURE__ */ ue(OV, [["__scopeId", "data-v-c6d76b1e"]]), RV = {
  class: "mm-sa",
  "data-test": "mm-ai"
}, qV = { class: "mm-sp__head" }, KV = {
  key: 0,
  class: "ss-note danger"
}, HV = { class: "mm-sa__block" }, WV = { class: "ss-muted" }, GV = { class: "ss-field" }, YV = ["placeholder"], JV = { class: "ss-muted" }, QV = { class: "mm-sa__block" }, XV = { class: "mm-sa__range" }, ZV = { class: "ss-muted" }, xV = { class: "mm-sa__block" }, eE = { class: "ss-field" }, tE = ["placeholder"], lE = { class: "ss-field" }, nE = ["placeholder"], aE = { class: "ss-field" }, oE = ["placeholder"], sE = { class: "ss-actions" }, rE = ["disabled"], iE = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsAi",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = $e.useNotificationStore(), o = e.ref(!1), i = e.ref(""), a = e.reactive({ voiceprintThreshold: 0.55, glossary: "", planPrompt: "", summaryPrompt: "", organizePrompt: "" });
    function d(u) {
      const E = u.ai ?? { voiceprintThreshold: 0.55 };
      return {
        voiceprintThreshold: Number.isFinite(E.voiceprintThreshold) ? E.voiceprintThreshold : 0.55,
        glossary: E.glossary ?? "",
        planPrompt: E.planPrompt ?? "",
        summaryPrompt: E.summaryPrompt ?? "",
        organizePrompt: E.organizePrompt ?? ""
      };
    }
    const c = e.computed(() => JSON.stringify(d(n.settings)) !== JSON.stringify({ ...a, voiceprintThreshold: Number(a.voiceprintThreshold) }));
    function V() {
      Object.assign(a, d(n.settings));
    }
    e.watch(() => n.settings, V, { immediate: !0 });
    async function g() {
      o.value = !0, i.value = "";
      try {
        const u = Math.max(0, Math.min(1, Number(a.voiceprintThreshold) || 0.55)), E = {
          voiceprintThreshold: Math.round(u * 100) / 100,
          glossary: a.glossary.trim(),
          // 空串 = 用内置（不用 undefined：JSON 往返会丢字段，主进程深合并时清不掉旧提示词）
          planPrompt: a.planPrompt.trim(),
          summaryPrompt: a.summaryPrompt.trim(),
          organizePrompt: a.organizePrompt.trim()
        }, b = await ae("settings.save", { patch: { ai: E } });
        p.success(t.t("AI 能力配置已保存")), r("saved", b);
      } catch (u) {
        i.value = re.errorMessage(u);
      } finally {
        o.value = !1;
      }
    }
    return (u, E) => (e.openBlock(), e.createElementBlock("div", RV, [
      e.createElementVNode("header", qV, [
        e.createElementVNode("div", null, [
          e.createElementVNode(
            "h3",
            null,
            e.toDisplayString(u.$t("AI 能力配置")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            null,
            e.toDisplayString(u.$t("转写、声纹识别、执行方案和总结报告用到的 AI。文字类 AI 用你在应用里选的模型；模型不可用时都有确定性兜底，流程不会断。报告里的数字由系统计算，模型只写叙述。")),
            1
            /* TEXT */
          )
        ])
      ]),
      i.value ? (e.openBlock(), e.createElementBlock("p", KV, [
        E[5] || (E[5] = e.createElementVNode(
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
      e.createElementVNode("section", HV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(u.$t("转写")),
          1
          /* TEXT */
        ),
        e.createVNode(Cl),
        e.createElementVNode(
          "p",
          WV,
          e.toDisplayString(u.$t("录音和录屏都按停顿切片后逐段转写；文字记录（txt / docx / srt / vtt 等）跳过转写。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", GV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("转写术语表（热词）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[0] || (E[0] = (b) => a.glossary = b),
            rows: "4",
            "data-test": "mm-ai-glossary",
            placeholder: u.$t("一行一个，例如：漏扫率、错分率、签收率、D仓、中班")
          }, null, 8, YV), [
            [e.vModelText, a.glossary]
          ])
        ]),
        e.createElementVNode(
          "p",
          JV,
          e.toDisplayString(u.$t("公司自己的指标名、仓号、班次、产品名、客户名等。语音识别常把这类词听成读音相近的别的词（「漏扫率」听成「漏水率」），转写后大模型校对时按这张表改回来；没连上大模型时不生效。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", QV, [
        e.createElementVNode(
          "h4",
          null,
          e.toDisplayString(u.$t("声纹识别")),
          1
          /* TEXT */
        ),
        e.createElementVNode("label", XV, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("相似度下限")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": E[1] || (E[1] = (b) => a.voiceprintThreshold = b),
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
          e.toDisplayString(u.$t("只和本场参会人的声纹比对；低于下限的发言人留给主持人试听后指认。调高更严（指认更多），调低更松（可能认错）。默认 0.55。")),
          1
          /* TEXT */
        )
      ]),
      e.createElementVNode("section", xV, [
        e.createElementVNode("h4", null, [
          e.createTextVNode(
            e.toDisplayString(u.$t("提示词")) + " ",
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(u.$t("留空 = 用内置提示词")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", eE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("纪要整理（按议题 / 时间线整理、识别决议、3 行摘要）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[2] || (E[2] = (b) => a.organizePrompt = b),
            rows: "4",
            placeholder: u.$t("留空使用内置")
          }, null, 8, tE), [
            [e.vModelText, a.organizePrompt]
          ])
        ]),
        e.createElementVNode("label", lE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("执行方案（从决议拆任务：每项一个责任部门、执行事项、交付标准、建议完成时间）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[3] || (E[3] = (b) => a.planPrompt = b),
            rows: "4",
            placeholder: u.$t("留空使用内置")
          }, null, 8, nE), [
            [e.vModelText, a.planPrompt]
          ])
        ]),
        e.createElementVNode("label", aE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(u.$t("项目总结（概况、关键决策、任务完成情况、变更与裁决记录）")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("textarea", {
            "onUpdate:modelValue": E[4] || (E[4] = (b) => a.summaryPrompt = b),
            rows: "4",
            placeholder: u.$t("留空使用内置")
          }, null, 8, oE), [
            [e.vModelText, a.summaryPrompt]
          ])
        ])
      ]),
      e.createElementVNode("div", sE, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: o.value || !c.value,
          "data-test": "mm-ai-save",
          onClick: g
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
            e.toDisplayString(u.$t("保存")),
            1
            /* TEXT */
          )
        ], 8, rE),
        c.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: V
          },
          e.toDisplayString(u.$t("撤销修改")),
          1
          /* TEXT */
        )) : e.createCommentVNode("v-if", !0)
      ])
    ]));
  }
}), cE = /* @__PURE__ */ ue(iE, [["__scopeId", "data-v-7bb7c2b3"]]), dE = {
  class: "mm-pf",
  "data-test": "mm-push-failed"
}, mE = { class: "mm-pf__head" }, uE = ["disabled", "title"], pE = { class: "ss-muted" }, vE = {
  key: 1,
  class: "ss-note danger"
}, kE = {
  key: 2,
  class: "mm-pf__empty"
}, gE = {
  key: 3,
  class: "ss-table-wrap"
}, yE = { class: "ss-table" }, fE = { class: "num" }, $E = ["data-test"], NE = { class: "nowrap" }, VE = { class: "nowrap" }, EE = { class: "mm-pf__err" }, bE = { class: "num" }, hE = ["disabled", "data-test", "onClick"], _E = {
  key: 4,
  class: "ss-muted"
}, BE = /* @__PURE__ */ e.defineComponent({
  __name: "PushFailedList",
  setup(l) {
    const s = e.ref([]), n = e.ref(0), r = e.ref(!1), p = e.ref(""), o = e.ref(""), i = e.ref(null), a = e.computed(() => !!ve.value?.pushChannel || !!ve.value?.wecomConnected);
    async function d() {
      try {
        const g = await ae("notice.push.failed");
        s.value = g?.items ?? [], n.value = g?.total ?? 0, o.value = "";
      } catch (g) {
        o.value = re.errorMessage(g);
      } finally {
        r.value = !0;
      }
    }
    async function c(g) {
      p.value = g || "all", o.value = "", i.value = null;
      try {
        i.value = await ae("notice.push.retry", g ? { ids: [g] } : { all: !0 }), await Promise.all([d(), _e().catch(() => null)]);
      } catch (u) {
        o.value = re.errorMessage(u);
      } finally {
        p.value = "";
      }
    }
    let V = null;
    return e.onMounted(() => {
      d(), V = Ke((g) => {
        g.type === "changed" && g.scope === "notice" && !p.value && d();
      });
    }), e.onBeforeUnmount(() => V?.()), (g, u) => (e.openBlock(), e.createElementBlock("section", dE, [
      e.createElementVNode("div", mE, [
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
        u[1] || (u[1] = e.createElementVNode(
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
          disabled: !!p.value || !a.value,
          title: a.value ? "" : g.$t("先配置并连接企业微信"),
          "data-test": "mm-push-retry-all",
          onClick: u[0] || (u[0] = (E) => c())
        }, [
          e.createElementVNode(
            "i",
            {
              class: e.normalizeClass(p.value === "all" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
        ], 8, uE)) : e.createCommentVNode("v-if", !0)
      ]),
      e.createElementVNode(
        "p",
        pE,
        e.toDisplayString(g.$t("企微卡片没发出去的通知（系统内消息中心照常有）。常见原因：手机页服务没开、接收人不在企微应用可见范围。处理好原因后再重发。")),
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
            e.toDisplayString(g.$t("重发成功 {a} 条，仍失败 {b} 条", { a: i.value.sent, b: i.value.failed })),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      o.value ? (e.openBlock(), e.createElementBlock("p", vE, [
        u[2] || (u[2] = e.createElementVNode(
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
        kE,
        e.toDisplayString(g.$t("没有发送失败的通知")),
        1
        /* TEXT */
      )) : s.value.length ? (e.openBlock(), e.createElementBlock("div", gE, [
        e.createElementVNode("table", yE, [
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
                fE,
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
              e.renderList(s.value, (E) => (e.openBlock(), e.createElementBlock("tr", {
                key: E.id,
                "data-test": `mm-push-row-${E.id}`
              }, [
                e.createElementVNode(
                  "td",
                  NE,
                  e.toDisplayString(e.unref(Pe)(E.at)),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "td",
                  VE,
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
                  EE,
                  e.toDisplayString(E.error),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", bE, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !!p.value || !a.value,
                    "data-test": `mm-push-retry-${E.id}`,
                    onClick: (b) => c(E.id)
                  }, e.toDisplayString(p.value === E.id ? g.$t("发送中…") : g.$t("重发")), 9, hE)
                ])
              ], 8, $E))),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : e.createCommentVNode("v-if", !0),
      n.value > s.value.length ? (e.openBlock(), e.createElementBlock(
        "small",
        _E,
        e.toDisplayString(g.$t("只列出最近 {n} 条", { n: s.value.length })),
        1
        /* TEXT */
      )) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), SE = /* @__PURE__ */ ue(BE, [["__scopeId", "data-v-f0a4a0e3"]]), wE = {
  class: "mm-sw",
  "data-test": "mm-wecom"
}, DE = { class: "mm-sp__head" }, CE = {
  key: 0,
  class: "ss-note danger"
}, TE = { class: "mm-sw__form" }, IE = { class: "ss-grid" }, ME = { class: "ss-field" }, AE = { class: "ss-field" }, jE = { class: "ss-field" }, zE = {
  key: 0,
  class: "mm-sw__set"
}, LE = { class: "mm-sw__secret" }, FE = ["type", "placeholder"], PE = ["title", "disabled"], UE = { class: "ss-field" }, OE = ["placeholder"], RE = { class: "ss-muted" }, qE = { class: "ss-actions" }, KE = ["disabled"], HE = ["disabled"], WE = {
  class: "mm-sw__form",
  "data-test": "mm-webhook"
}, GE = { class: "mm-sw__h" }, YE = { class: "mm-sw__steps" }, JE = { class: "ss-field" }, QE = {
  key: 0,
  class: "mm-sw__set",
  "data-test": "mm-webhook-set"
}, XE = ["placeholder"], ZE = { class: "ss-muted" }, xE = { class: "ss-actions" }, eb = ["disabled"], tb = ["disabled"], lb = ["disabled"], nb = { class: "mm-sw__events" }, ab = { class: "ss-table-wrap" }, ob = { class: "ss-table" }, sb = { class: "num" }, rb = { class: "wrap" }, ib = { class: "wrap" }, cb = { class: "ss-muted" }, db = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsWecom",
  props: {
    settings: {}
  },
  emits: ["saved"],
  setup(l, { emit: s }) {
    const n = l, r = s, p = t.t("标题 + 摘要 + 按钮"), o = [
      { event: t.t("发言待确认 / 未确认催办"), to: t.t("发言人"), card: p },
      { event: t.t("纪要待终审"), to: t.t("主持人"), card: p },
      { event: t.t("正式纪要已生成"), to: t.t("参会人"), card: t.t("会议主题 + 3 行摘要") },
      { event: t.t("执行方案待确认"), to: t.t("任务负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("新任务待接收"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("进度更新 / 到期 / 逾期提醒"), to: t.t("部门负责人（逾期同时通知任务负责人）"), card: p },
      { event: t.t("任务进度有更新 / 任务已完成"), to: t.t("任务负责人（可多位，每位都发）"), card: t.t("任务名 + 进度 / 说明") },
      { event: t.t("异议待复核"), to: t.t("任务负责人"), card: p },
      { event: t.t("调整后方案待确认"), to: t.t("部门负责人"), card: t.t("任务名 + 截止") },
      { event: t.t("待裁决"), to: t.t("项目负责人"), card: p },
      { event: t.t("裁决结果"), to: t.t("任务负责人、部门负责人"), card: p },
      { event: t.t("进度汇总报告"), to: t.t("任务负责人、项目负责人"), card: t.t("完成率 + 逾期数") },
      { event: t.t("总结报告待审核"), to: t.t("项目负责人"), card: p },
      { event: t.t("项目已归档"), to: t.t("项目成员"), card: t.t("项目已归档") }
    ], i = Ae.useDialog(), a = $e.useNotificationStore(), d = e.ref(!1), c = e.ref(""), V = e.ref(""), g = e.ref(null), u = e.reactive({ corpId: "", agentId: "", secret: "", cardBaseUrl: "" }), E = e.computed(() => !!ve.value?.wecomConnected), b = e.computed(() => ve.value?.pushChannel ?? (E.value ? "app" : null)), v = e.ref(""), k = e.ref(!1);
    async function h() {
      if (!k.value && !u.secret && n.settings.wecom.hasSecret)
        try {
          const $ = await ae("wecom.secret.reveal");
          u.secret = $?.secret || "";
        } catch ($) {
          V.value = re.errorMessage($);
          return;
        }
      k.value = !k.value;
    }
    const R = e.ref(null), L = e.computed(() => !u.corpId.trim() && !u.agentId.trim()), w = e.computed(() => L.value ? !!(n.settings.wecom.corpId || n.settings.wecom.agentId || n.settings.wecom.hasSecret) : !!u.corpId.trim() && !!u.agentId.trim() && (n.settings.wecom.hasSecret || !!u.secret));
    e.watch(() => n.settings.wecom, ($) => {
      Object.assign(u, { corpId: $?.corpId ?? "", agentId: $?.agentId ?? "", secret: u.secret, cardBaseUrl: $?.cardBaseUrl ?? "" });
    }, { immediate: !0 });
    async function C() {
      if (!(L.value && !await i.confirm({
        title: t.t("断开企微"),
        message: t.t("清空企微配置后，通讯录不再从企微同步，通知只进系统内消息中心。确定吗？"),
        danger: !0
      }))) {
        d.value = !0, c.value = "save", V.value = "", g.value = null;
        try {
          const $ = { corpId: u.corpId.trim(), agentId: u.agentId.trim(), cardBaseUrl: u.cardBaseUrl.trim() };
          u.secret && ($.secret = u.secret), await ae("wecom.save", $), L.value && (u.secret = "", k.value = !1), a.success(L.value ? t.t("已断开企微") : t.t("企微配置已保存")), r("saved"), await _e().catch(() => null);
        } catch ($) {
          V.value = re.errorMessage($);
        } finally {
          d.value = !1, c.value = "";
        }
      }
    }
    async function M($, A) {
      d.value = !0, c.value = $, V.value = "", R.value = null;
      try {
        await A();
      } catch (K) {
        R.value = { ok: !1, error: re.errorMessage(K) };
      } finally {
        d.value = !1, c.value = "";
      }
    }
    function O() {
      return M("hook", async () => {
        await ae("wecom.webhook.save", { url: v.value.trim() }), v.value = "", a.success(t.t("群机器人已保存")), r("saved"), await _e().catch(() => null);
      });
    }
    function B() {
      return M("hookTest", async () => {
        const $ = await ae("wecom.webhook.test");
        R.value = { ok: !!$?.ok, error: $?.error };
      });
    }
    async function y() {
      await i.confirm({ title: t.t("移除群机器人"), message: t.t("移除后通知不再发到企微群（自建应用照常）。确定吗？"), danger: !0 }) && await M("hook", async () => {
        await ae("wecom.webhook.save", { url: "" }), a.success(t.t("已移除群机器人")), r("saved"), await _e().catch(() => null);
      });
    }
    async function N() {
      d.value = !0, c.value = "test", V.value = "", g.value = null;
      try {
        const $ = await ae("wecom.test");
        g.value = { ok: !!$?.ok, error: $?.error }, await _e().catch(() => null);
      } catch ($) {
        g.value = { ok: !1, error: re.errorMessage($) };
      } finally {
        d.value = !1, c.value = "";
      }
    }
    return ($, A) => (e.openBlock(), e.createElementBlock("div", wE, [
      e.createElementVNode("header", DE, [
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
            class: e.normalizeClass(["ss-chip", b.value ? "ok" : "warn"]),
            "data-test": "mm-wecom-state"
          },
          e.toDisplayString(b.value === "app" ? $.$t("企微已连接") : b.value === "webhook" ? $.$t("群机器人已连接") : $.$t("未连接企微")),
          3
          /* TEXT, CLASS */
        )
      ]),
      V.value ? (e.openBlock(), e.createElementBlock("p", CE, [
        A[8] || (A[8] = e.createElementVNode(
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
            e.toDisplayString(g.value.ok ? $.$t("连接正常") : g.value.error || $.$t("连接失败")),
            1
            /* TEXT */
          )
        ],
        2
        /* CLASS */
      )) : e.createCommentVNode("v-if", !0),
      e.createElementVNode("section", TE, [
        e.createElementVNode("div", IE, [
          e.createElementVNode("label", ME, [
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
                "onUpdate:modelValue": A[0] || (A[0] = (K) => u.corpId = K),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-corp"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, u.corpId]
            ])
          ]),
          e.createElementVNode("label", AE, [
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
                "onUpdate:modelValue": A[1] || (A[1] = (K) => u.agentId = K),
                type: "text",
                autocomplete: "off",
                spellcheck: "false",
                "data-test": "mm-wecom-agent"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [e.vModelText, u.agentId]
            ])
          ]),
          e.createElementVNode("label", jE, [
            e.createElementVNode("span", null, [
              A[11] || (A[11] = e.createTextVNode(
                "Secret ",
                -1
                /* CACHED */
              )),
              l.settings.wecom.hasSecret ? (e.openBlock(), e.createElementBlock(
                "em",
                zE,
                e.toDisplayString($.$t("已配置")),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            e.createElementVNode("span", LE, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": A[2] || (A[2] = (K) => u.secret = K),
                type: k.value ? "text" : "password",
                autocomplete: "new-password",
                spellcheck: "false",
                placeholder: l.settings.wecom.hasSecret ? $.$t("已保存，点右边的眼睛查看") : $.$t("应用的 Secret"),
                "data-test": "mm-wecom-secret"
              }, null, 8, FE), [
                [e.vModelDynamic, u.secret]
              ]),
              e.createElementVNode("button", {
                type: "button",
                class: "mm-sw__eye",
                title: k.value ? $.$t("隐藏") : $.$t("查看"),
                disabled: d.value,
                "data-test": "mm-wecom-secret-eye",
                onClick: h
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
              ], 8, PE)
            ])
          ])
        ]),
        e.createElementVNode("label", UE, [
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString($.$t("卡片跳转地址前缀")),
            1
            /* TEXT */
          ),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[3] || (A[3] = (K) => u.cardBaseUrl = K),
            type: "url",
            placeholder: $.$t("留空 = 用手机页服务的局域网地址，如 http://192.168.1.10:8260"),
            spellcheck: "false",
            "data-test": "mm-wecom-base"
          }, null, 8, OE), [
            [e.vModelText, u.cardBaseUrl]
          ])
        ]),
        e.createElementVNode(
          "p",
          RE,
          e.toDisplayString($.$t("Secret 只保存在本机（系统加密存储），不会显示出来。卡片按钮会跳到「前缀 + 每人专属链接」，员工手机要能访问这个地址（同一局域网或可信域名）。CorpID 和 AgentID 都清空后保存 = 断开企微。")),
          1
          /* TEXT */
        ),
        e.createElementVNode("div", qE, [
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
                class: e.normalizeClass(d.value && c.value === "save" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, KE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: d.value || !l.settings.wecom.hasSecret && !E.value,
            "data-test": "mm-wecom-test",
            onClick: N
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && c.value === "test" ? "ri-loader-4-line spin" : "ri-plug-line")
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
          ], 8, HE),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-profile",
            onClick: A[4] || (A[4] = (K) => e.unref(Ie)(e.unref(Ue).profile))
          }, [
            e.createTextVNode(
              e.toDisplayString($.$t("打开企微·我的企业")) + " ",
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
            onClick: A[5] || (A[5] = (K) => e.unref(Ie)(e.unref(Ue).apps))
          }, [
            e.createTextVNode(
              e.toDisplayString($.$t("打开企微·应用管理")) + " ",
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
      e.createElementVNode("section", WE, [
        e.createElementVNode("h4", GE, [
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
          A[15] || (A[15] = e.createTextVNode()),
          e.createElementVNode("button", {
            type: "button",
            class: "ss-link",
            "data-test": "mm-wecom-link-webhook-doc",
            onClick: A[6] || (A[6] = (K) => e.unref(Ie)(e.unref(Ue).webhookDoc))
          }, [
            e.createTextVNode(
              e.toDisplayString($.$t("查看企微官方说明")) + " ",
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
        e.createElementVNode("ol", YE, [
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
        e.createElementVNode("label", JE, [
          e.createElementVNode("span", null, [
            e.createTextVNode(
              e.toDisplayString($.$t("Webhook 地址")) + " ",
              1
              /* TEXT */
            ),
            l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock(
              "em",
              QE,
              e.toDisplayString($.$t("已配置")) + " " + e.toDisplayString(l.settings.wecom.webhookMasked),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ]),
          e.withDirectives(e.createElementVNode("input", {
            "onUpdate:modelValue": A[7] || (A[7] = (K) => v.value = K),
            type: "password",
            autocomplete: "off",
            spellcheck: "false",
            placeholder: l.settings.wecom.hasWebhook ? $.$t("已配置，要换地址再粘贴") : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
            "data-test": "mm-webhook-url"
          }, null, 8, XE), [
            [e.vModelText, v.value]
          ])
        ]),
        e.createElementVNode(
          "p",
          ZE,
          e.toDisplayString($.$t("地址里的 key 等于发消息的凭据，只保存在本机（系统加密存储），不会显示出来。配了自建应用时通知发给个人，群机器人不再发。群消息里的按钮不带个人令牌：手机上打开过自己专属链接的人点了能直接进入。每个机器人每分钟最多发 20 条，同一事件的几个人合成一条。")),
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
              e.toDisplayString(R.value.ok ? $.$t("已发到群里，请到企微群里看一眼") : R.value.error || $.$t("发送失败")),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )) : e.createCommentVNode("v-if", !0),
        e.createElementVNode("div", xE, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn primary",
            disabled: d.value || !v.value.trim(),
            "data-test": "mm-webhook-save",
            onClick: O
          }, [
            e.createElementVNode(
              "i",
              {
                class: e.normalizeClass(d.value && c.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
          ], 8, eb),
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
                class: e.normalizeClass(d.value && c.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
          ], 8, tb),
          l.settings.wecom.hasWebhook ? (e.openBlock(), e.createElementBlock("button", {
            key: 0,
            type: "button",
            class: "ss-btn",
            disabled: d.value,
            "data-test": "mm-webhook-remove",
            onClick: y
          }, [
            A[16] || (A[16] = e.createElementVNode(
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
          ], 8, lb)) : e.createCommentVNode("v-if", !0)
        ])
      ]),
      e.createVNode(SE),
      e.createElementVNode("section", nb, [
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
        e.createElementVNode("div", ab, [
          e.createElementVNode("table", ob, [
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
                e.renderList(o, (K, Y) => e.createElementVNode("tr", { key: Y }, [
                  e.createElementVNode(
                    "td",
                    sb,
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
                    rb,
                    e.toDisplayString(K.to),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "td",
                    ib,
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
          cb,
          e.toDisplayString($.$t("提醒周期（发言确认超时、到期提前、进度跟踪、周报）在「参数设置」里改。")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), mb = /* @__PURE__ */ ue(db, [["__scopeId", "data-v-c940056b"]]), ub = {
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
}, gb = { class: "mm-spa__list" }, yb = { class: "mm-spa__num" }, fb = ["onUpdate:modelValue", "min", "max", "aria-label", "data-test"], $b = {
  key: 1,
  class: "ss-note warn"
}, Nb = { class: "ss-actions" }, Vb = ["disabled"], Eb = /* @__PURE__ */ e.defineComponent({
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
    ], r = l, p = s, o = $e.useNotificationStore(), i = e.ref(!1), a = e.ref(""), d = e.reactive({ confirmTimeoutHours: 24, dueRemindDays: 1, trackCycleDays: 7, reportCycleDays: 7 }), c = e.computed(() => n.some((b) => Number(d[b.key]) !== r.settings[b.key])), V = e.computed(() => {
      for (const b of n) {
        const v = Number(d[b.key]);
        if (!Number.isInteger(v) || v < b.min || v > b.max) return t.t("「{t}」要填 {a}～{b} 之间的整数", { t: b.title, a: b.min, b: b.max });
      }
      return "";
    });
    function g() {
      for (const b of n) d[b.key] = r.settings[b.key];
    }
    function u() {
      for (const b of n) d[b.key] = ub[b.key];
    }
    e.watch(() => r.settings, g, { immediate: !0 });
    async function E() {
      i.value = !0, a.value = "";
      try {
        const b = Object.fromEntries(n.map((k) => [k.key, Number(d[k.key])])), v = await ae("settings.save", { patch: b });
        o.success(t.t("参数已保存")), p("saved", v);
      } catch (b) {
        a.value = re.errorMessage(b);
      } finally {
        i.value = !1;
      }
    }
    return (b, v) => (e.openBlock(), e.createElementBlock("div", pb, [
      e.createElementVNode("header", vb, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", kb, [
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
      e.createElementVNode("ul", gb, [
        (e.openBlock(), e.createElementBlock(
          e.Fragment,
          null,
          e.renderList(n, (k) => e.createElementVNode("li", {
            key: k.key
          }, [
            e.createElementVNode("div", null, [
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
                e.toDisplayString(k.hint),
                1
                /* TEXT */
              )
            ]),
            e.createElementVNode("label", yb, [
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": (h) => d[k.key] = h,
                type: "number",
                min: k.min,
                max: k.max,
                step: "1",
                "aria-label": k.title,
                "data-test": `mm-param-${k.key}`
              }, null, 8, fb), [
                [
                  e.vModelText,
                  d[k.key],
                  void 0,
                  { number: !0 }
                ]
              ]),
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(k.unit),
                1
                /* TEXT */
              )
            ])
          ])),
          64
          /* STABLE_FRAGMENT */
        ))
      ]),
      V.value ? (e.openBlock(), e.createElementBlock("p", $b, [
        v[1] || (v[1] = e.createElementVNode(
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
      e.createElementVNode("div", Nb, [
        e.createElementVNode("button", {
          type: "button",
          class: "ss-btn primary",
          disabled: i.value || !c.value || !!V.value,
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
        ], 8, Vb),
        c.value ? (e.openBlock(), e.createElementBlock(
          "button",
          {
            key: 0,
            type: "button",
            class: "ss-link",
            onClick: g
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
            onClick: u
          },
          e.toDisplayString(b.$t("恢复默认")),
          1
          /* TEXT */
        )
      ])
    ]));
  }
}), bb = /* @__PURE__ */ ue(Eb, [["__scopeId", "data-v-ae3507ae"]]), Tl = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:qrcode"];
if (!Tl) throw new Error("宿主模块未就绪：npm:qrcode");
const Il = Tl.default, hb = {
  class: "mm-sm",
  "data-test": "mm-mobile-settings"
}, _b = { class: "mm-sp__head" }, Bb = {
  key: 0,
  class: "ss-note danger"
}, Sb = { class: "mm-sm__svc" }, wb = { class: "mm-sm__addr" }, Db = {
  key: 0,
  class: "mono"
}, Cb = {
  key: 1,
  class: "muted"
}, Tb = { class: "ss-muted" }, Ib = { class: "mm-sm__tools" }, Mb = { class: "mm-sm__qr" }, Ab = { class: "mm-search" }, jb = ["placeholder", "aria-label"], zb = { class: "ss-table-wrap" }, Lb = { class: "ss-table" }, Fb = { class: "num" }, Pb = { key: 0 }, Ub = {
  colspan: "4",
  class: "mm-sm__empty"
}, Ob = { class: "mm-sm__link" }, Rb = { class: "mono" }, qb = ["src", "alt"], Kb = {
  key: 1,
  class: "ss-muted"
}, Hb = { class: "num" }, Wb = ["disabled", "title", "data-test", "onClick"], Gb = ["disabled", "data-test", "onClick"], Yb = { class: "mm-sm__foot" }, Jb = ["aria-label"], Qb = ["disabled", "aria-label"], Xb = ["onClick"], Zb = ["disabled", "aria-label"], xb = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsMobile",
  props: {
    people: {},
    depts: {}
  },
  setup(l) {
    const s = l, n = Ae.useDialog(), r = $e.useNotificationStore(), p = e.ref({ running: !!ve.value?.mobile.running, url: ve.value?.mobile.url }), o = e.ref(""), i = e.ref(""), a = e.ref(""), d = e.ref(1), c = e.ref(!1), V = e.reactive({}), g = e.reactive({}), u = (w) => s.depts.find((C) => C.id === w)?.name || "", E = e.computed(() => s.people.filter((w) => !w.left && Ut(w, u(w.deptId), a.value))), b = e.computed(() => bl(E.value, d.value, 10));
    e.watch(a, () => {
      d.value = 1;
    });
    async function v() {
      try {
        const w = await ae("mobile.status");
        w && (p.value = { running: !!w.running, url: w.url });
      } catch (w) {
        i.value = re.errorMessage(w);
      }
    }
    async function k(w) {
      !V[w] || g[w] || (g[w] = await Il.toDataURL(V[w], { margin: 1, width: 240 }).catch(() => ""));
    }
    async function h(w) {
      o.value = w.id, i.value = "";
      try {
        if (!V[w.id]) {
          const C = St(await ae("mobile.link", { personId: w.id }));
          if (!C) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          V[w.id] = C;
        }
        c.value && await k(w.id), await wt(V[w.id]) && r.success(t.t("已复制 {name} 的专属链接", { name: w.name }));
      } catch (C) {
        i.value = re.errorMessage(C);
      } finally {
        o.value = "";
      }
    }
    async function R(w) {
      if (await n.confirm({
        title: t.t("重置专属链接"),
        message: t.t("重置后 {name} 的旧链接立即失效（包括已发出的企微卡片按钮），需要把新链接重新发给本人。确定吗？", { name: w.name }),
        danger: !0,
        confirmLabel: t.t("重置")
      })) {
        o.value = w.id, i.value = "";
        try {
          const M = St(await ae("mobile.link", { personId: w.id, reset: !0 }));
          if (!M) throw new Error(t.t("没拿到专属链接，请确认手机页服务已开启"));
          V[w.id] = M, delete g[w.id], c.value && await k(w.id), r.success(t.t("已重置 {name} 的专属链接", { name: w.name }));
        } catch (M) {
          i.value = re.errorMessage(M);
        } finally {
          o.value = "";
        }
      }
    }
    e.watch(c, (w) => {
      w && Object.keys(V).forEach((C) => {
        k(C);
      });
    });
    let L = null;
    return e.onMounted(() => {
      v(), L = Ke((w) => {
        w.type === "mobile" && (p.value = { running: w.running, url: w.url }, w.running || (Object.keys(V).forEach((C) => delete V[C]), Object.keys(g).forEach((C) => delete g[C])));
      });
    }), e.onBeforeUnmount(() => L?.()), (w, C) => (e.openBlock(), e.createElementBlock("div", hb, [
      e.createElementVNode("header", _b, [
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
            class: e.normalizeClass(["ss-chip", p.value.running ? "ok" : ""]),
            "data-test": "mm-mobile-settings-state"
          },
          e.toDisplayString(p.value.running ? w.$t("运行中") : w.$t("未开启")),
          3
          /* TEXT, CLASS */
        )
      ]),
      i.value ? (e.openBlock(), e.createElementBlock("p", Bb, [
        C[5] || (C[5] = e.createElementVNode(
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
      e.createElementVNode("section", Sb, [
        e.createElementVNode("div", wb, [
          e.createElementVNode(
            "small",
            null,
            e.toDisplayString(w.$t("局域网地址")),
            1
            /* TEXT */
          ),
          p.value.running && p.value.url ? (e.openBlock(), e.createElementBlock(
            "b",
            Db,
            e.toDisplayString(p.value.url),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock(
            "b",
            Cb,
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
        Tb,
        e.toDisplayString(w.$t("专属链接只发给本人，泄露了可以让管理员重置。")),
        1
        /* TEXT */
      ),
      e.createElementVNode("div", Ib, [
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
        e.createElementVNode("label", Mb, [
          e.withDirectives(e.createElementVNode(
            "input",
            {
              "onUpdate:modelValue": C[1] || (C[1] = (M) => c.value = M),
              type: "checkbox",
              "data-test": "mm-mobile-qr"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [e.vModelCheckbox, c.value]
          ]),
          e.createTextVNode(
            e.toDisplayString(w.$t("同时显示二维码")),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("label", Ab, [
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
          }, null, 8, jb), [
            [e.vModelText, a.value]
          ])
        ])
      ]),
      e.createElementVNode("div", zb, [
        e.createElementVNode("table", Lb, [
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
                Fb,
                e.toDisplayString(w.$t("操作")),
                1
                /* TEXT */
              )
            ])
          ]),
          e.createElementVNode("tbody", null, [
            b.value.rows.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("tr", Pb, [
              e.createElementVNode(
                "td",
                Ub,
                e.toDisplayString(w.$t("没有符合条件的员工")),
                1
                /* TEXT */
              )
            ])),
            (e.openBlock(!0), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(b.value.rows, (M) => (e.openBlock(), e.createElementBlock("tr", {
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
                  e.toDisplayString(u(M.deptId) || "—"),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("td", Ob, [
                  V[M.id] ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 0 },
                    [
                      e.createElementVNode(
                        "span",
                        Rb,
                        e.toDisplayString(V[M.id]),
                        1
                        /* TEXT */
                      ),
                      c.value && g[M.id] ? (e.openBlock(), e.createElementBlock("img", {
                        key: 0,
                        src: g[M.id],
                        alt: w.$t("{name} 的专属链接二维码", { name: M.name }),
                        width: "120",
                        height: "120"
                      }, null, 8, qb)) : e.createCommentVNode("v-if", !0)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (e.openBlock(), e.createElementBlock("span", Kb, "—"))
                ]),
                e.createElementVNode("td", Hb, [
                  e.createElementVNode("button", {
                    type: "button",
                    class: "ss-link",
                    disabled: !p.value.running || o.value === M.id,
                    title: p.value.running ? "" : w.$t("先开启手机页服务"),
                    "data-test": `mm-mobile-link-${M.id}`,
                    onClick: (O) => h(M)
                  }, e.toDisplayString(V[M.id] ? w.$t("复制链接") : w.$t("生成并复制")), 9, Wb),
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
                        onClick: (O) => R(M)
                      }, e.toDisplayString(w.$t("重置")), 9, Gb)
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
          e.toDisplayString(w.$t("共 {n} 人", { n: E.value.length })),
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
        b.value.pages > 1 ? (e.openBlock(), e.createElementBlock("nav", {
          key: 0,
          class: "mm-pager",
          "aria-label": w.$t("分页")
        }, [
          e.createElementVNode("button", {
            type: "button",
            disabled: b.value.page <= 1,
            "aria-label": w.$t("上一页"),
            onClick: C[3] || (C[3] = (M) => d.value = b.value.page - 1)
          }, [...C[10] || (C[10] = [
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
            e.renderList(b.value.pages, (M) => (e.openBlock(), e.createElementBlock("button", {
              key: M,
              type: "button",
              class: e.normalizeClass({ on: M === b.value.page }),
              onClick: (O) => d.value = M
            }, e.toDisplayString(M), 11, Xb))),
            128
            /* KEYED_FRAGMENT */
          )),
          e.createElementVNode("button", {
            type: "button",
            disabled: b.value.page >= b.value.pages,
            "aria-label": w.$t("下一页"),
            onClick: C[4] || (C[4] = (M) => d.value = b.value.page + 1)
          }, [...C[11] || (C[11] = [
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
}), eh = /* @__PURE__ */ ue(xb, [["__scopeId", "data-v-cee4d1a1"]]), th = {
  class: "mm-sd",
  "data-test": "mm-demo"
}, lh = { class: "mm-sp__head" }, nh = {
  key: 0,
  class: "ss-note danger"
}, ah = { class: "ss-note warn" }, oh = { class: "mm-sd__cards" }, sh = { class: "mm-sd__card" }, rh = ["disabled"], ih = { class: "mm-sd__card" }, ch = ["disabled"], dh = /* @__PURE__ */ e.defineComponent({
  __name: "SettingsDemo",
  emits: ["changed"],
  setup(l, { emit: s }) {
    const n = s, r = Ae.useDialog(), p = $e.useNotificationStore(), o = e.ref(!1), i = e.ref(""), a = e.ref("");
    async function d(g, u) {
      o.value = !0, i.value = g, a.value = "";
      try {
        await ae(g === "load" ? "demo.load" : "demo.clear"), await _e().catch(() => null), p.success(u), n("changed");
      } catch (E) {
        a.value = re.errorMessage(E);
      } finally {
        o.value = !1, i.value = "";
      }
    }
    async function c() {
      await r.confirm({
        title: t.t("载入演示数据"),
        message: t.t("载入演示组织和示例项目？工作台里已有正式数据时，请先确认不会和演示数据混在一起。"),
        confirmLabel: t.t("载入")
      }) && await d("load", t.t("演示数据已载入"));
    }
    async function V() {
      await r.confirm({
        title: t.t("清空数据"),
        message: t.t("删除全部项目、会议（含上传的文件）、任务和通知，不能撤销；组织、声纹与系统设置保留。确定清空吗？"),
        confirmLabel: t.t("清空"),
        danger: !0
      }) && await d("clear", t.t("数据已清空"));
    }
    return (g, u) => (e.openBlock(), e.createElementBlock("div", th, [
      e.createElementVNode("header", lh, [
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
      a.value ? (e.openBlock(), e.createElementBlock("p", nh, [
        u[0] || (u[0] = e.createElementVNode(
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
      e.createElementVNode("p", ah, [
        u[1] || (u[1] = e.createElementVNode(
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
      e.createElementVNode("div", oh, [
        e.createElementVNode("section", sh, [
          u[2] || (u[2] = e.createElementVNode(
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
            onClick: c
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
              e.toDisplayString(g.$t("载入")),
              1
              /* TEXT */
            )
          ], 8, rh)
        ]),
        e.createElementVNode("section", ih, [
          u[3] || (u[3] = e.createElementVNode(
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
                class: e.normalizeClass(o.value && i.value === "clear" ? "ri-loader-4-line spin" : "ri-delete-bin-line")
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
          ], 8, ch)
        ])
      ])
    ]));
  }
}), mh = /* @__PURE__ */ ue(dh, [["__scopeId", "data-v-2c906f2d"]]), uh = {
  class: "mm-settings",
  "data-test": "mm-settings-tab"
}, ph = { class: "mm-pagehead" }, vh = {
  key: 0,
  class: "ss-empty",
  "data-test": "mm-settings-denied"
}, kh = ["aria-label"], gh = ["aria-current", "data-test", "onClick"], yh = {
  key: 0,
  class: "ss-note danger"
}, fh = {
  key: 1,
  class: "ss-muted"
}, $h = /* @__PURE__ */ e.defineComponent({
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
    ], r = e.ref("voiceprint"), p = e.ref(null), o = e.ref(null), { paneStyle: i } = kl(p);
    e.watch(r, () => {
      o.value && (o.value.scrollTop = 0);
    }), e.watch(qt, (C) => {
      C && n.some((M) => M.key === C) && (r.value = C), C && (qt.value = "");
    }, { immediate: !0 });
    const a = e.ref(null), d = e.ref([]), c = e.ref([]), V = e.ref(0), g = e.ref(""), u = e.computed(() => !!ve.value?.me.isAdmin);
    async function E() {
      try {
        a.value = await ae("settings.get"), g.value = "";
      } catch (C) {
        g.value = re.errorMessage(C);
      }
    }
    async function b() {
      try {
        const C = await ae("people.list");
        d.value = C?.people ?? [], c.value = C?.depts ?? [];
      } catch (C) {
        g.value = re.errorMessage(C);
      }
    }
    let v = 0;
    async function k() {
      v = Date.now(), V.value += 1, await Promise.all([E(), b(), _e().catch(() => null)]);
    }
    async function h(C) {
      C && typeof C == "object" && "adminIds" in C ? a.value = C : await E(), await _e().catch(() => null);
    }
    let R = null, L = null;
    e.onMounted(() => {
      u.value && k(), L = Ke((C) => {
        C.type !== "changed" || !["all", "org", "settings"].includes(C.scope) || (R && clearTimeout(R), R = setTimeout(() => {
          R = null, u.value && k();
        }, 300));
      });
    }), e.watch(u, (C) => {
      C && !a.value && k();
    });
    function w() {
      R || !u.value || Date.now() - v < 800 || (R = setTimeout(() => {
        R = null, k();
      }, 300));
    }
    return s({ refresh: w }), e.onBeforeUnmount(() => {
      L?.(), R && clearTimeout(R);
    }), (C, M) => (e.openBlock(), e.createElementBlock("div", uh, [
      e.createElementVNode("header", ph, [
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
      u.value ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 1 },
        [
          e.createCommentVNode(" 左侧标题和菜单一直留在原处：两栏各自滚动、外层不滚（usePaneFit；窄窗口单列时照旧整体滚） "),
          e.createElementVNode(
            "div",
            {
              ref_key: "gridEl",
              ref: p,
              class: "mm-settings__grid",
              style: e.normalizeStyle(e.unref(i)),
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
                  e.renderList(n, (O) => e.createElementVNode("button", {
                    key: O.key,
                    type: "button",
                    class: e.normalizeClass({ on: r.value === O.key }),
                    "aria-current": r.value === O.key ? "page" : void 0,
                    "data-test": `mm-settings-menu-${O.key}`,
                    onClick: (B) => r.value = O.key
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
                  ], 10, gh)),
                  64
                  /* STABLE_FRAGMENT */
                ))
              ], 8, kh),
              e.createElementVNode(
                "section",
                {
                  ref_key: "panelEl",
                  ref: o,
                  class: "mm-settings__panel",
                  "data-test": "mm-settings-panel"
                },
                [
                  g.value ? (e.openBlock(), e.createElementBlock("p", yh, [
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
                    fh,
                    e.toDisplayString(C.$t("加载中…")),
                    1
                    /* TEXT */
                  )) : a.value ? (e.openBlock(), e.createElementBlock(
                    e.Fragment,
                    { key: 2 },
                    [
                      r.value === "voiceprint" ? (e.openBlock(), e.createBlock(R$, {
                        key: 0,
                        people: d.value,
                        depts: c.value,
                        "refresh-seq": V.value
                      }, null, 8, ["people", "depts", "refresh-seq"])) : r.value === "org" ? (e.openBlock(), e.createBlock(hN, {
                        key: 1,
                        people: d.value,
                        depts: c.value,
                        onChanged: k
                      }, null, 8, ["people", "depts"])) : r.value === "roles" ? (e.openBlock(), e.createBlock(LN, {
                        key: 2,
                        settings: a.value,
                        people: d.value,
                        depts: c.value,
                        onSaved: h
                      }, null, 8, ["settings", "people", "depts"])) : r.value === "ai" ? (e.openBlock(), e.createBlock(cE, {
                        key: 3,
                        settings: a.value,
                        onSaved: h
                      }, null, 8, ["settings"])) : r.value === "wecom" ? (e.openBlock(), e.createBlock(mb, {
                        key: 4,
                        settings: a.value,
                        onSaved: h
                      }, null, 8, ["settings"])) : r.value === "params" ? (e.openBlock(), e.createBlock(bb, {
                        key: 5,
                        settings: a.value,
                        onSaved: h
                      }, null, 8, ["settings"])) : r.value === "mobile" ? (e.openBlock(), e.createBlock(eh, {
                        key: 6,
                        people: d.value,
                        depts: c.value
                      }, null, 8, ["people", "depts"])) : (e.openBlock(), e.createBlock(mh, {
                        key: 7,
                        onChanged: k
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
        vh,
        e.toDisplayString(C.$t("只有管理员可以查看和修改系统设置。如需调整，请联系管理员。")),
        1
        /* TEXT */
      ))
    ]));
  }
}), Nh = /* @__PURE__ */ ue($h, [["__scopeId", "data-v-bdf827d5"]]), Vh = { class: "mm-mob__bar" }, Eh = { class: "mm-mob__visual" }, bh = ["title"], hh = ["src", "alt"], _h = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Bh = {
  key: 1,
  class: "mm-mob__idle-ico",
  "aria-hidden": "true"
}, Sh = { class: "mm-mob__info" }, wh = { class: "mm-mob__top" }, Dh = { class: "mm-mob__title" }, Ch = { class: "mm-mob__pill" }, Th = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, Ih = {
  key: 1,
  class: "muted"
}, Mh = {
  key: 0,
  class: "mm-mob__pill info",
  "data-test": "mm-mobile-public"
}, Ah = {
  key: 0,
  class: "mm-mob__desc"
}, jh = { class: "mm-mob__note" }, zh = { class: "mm-mob__ops" }, Lh = ["disabled"], Fh = ["disabled"], Ph = {
  key: 0,
  class: "ss-note danger mm-mob__strip"
}, Uh = {
  key: 1,
  class: "ss-note warn mm-mob__lan mm-mob__strip",
  "data-test": "mm-mobile-lan"
}, Oh = { class: "mm-card__head" }, Rh = ["disabled"], qh = ["disabled"], Kh = {
  key: 0,
  class: "ss-note danger"
}, Hh = { class: "mm-mob__addr" }, Wh = {
  key: 0,
  class: "mono",
  "data-test": "mm-mobile-url"
}, Gh = {
  key: 1,
  class: "muted"
}, Yh = {
  key: 1,
  class: "mm-mob__qr"
}, Jh = ["src", "alt"], Qh = {
  key: 1,
  class: "mm-mob__qr-ph"
}, Xh = { class: "mm-mob__qr-text" }, Zh = { class: "mm-mob__qr-acts" }, xh = {
  key: 2,
  class: "ss-note warn mm-mob__lan",
  "data-test": "mm-mobile-lan"
}, e_ = {
  key: 3,
  class: "ss-note info",
  "data-test": "mm-mobile-public"
}, t_ = { class: "mm-mob__note" }, l_ = { class: "mm-mob-modal__box" }, n_ = { class: "mm-mob-modal__head" }, a_ = ["src", "alt"], o_ = {
  key: 0,
  class: "mono"
}, s_ = /* @__PURE__ */ e.defineComponent({
  __name: "MobileAccessCard",
  props: {
    compact: { type: Boolean }
  },
  setup(l) {
    const s = $e.useNotificationStore(), n = e.ref({ ...ve.value?.mobile ?? {}, running: !!ve.value?.mobile.running }), r = e.ref(!1), p = e.ref(""), o = e.ref(""), i = e.ref(""), a = e.ref(!1), d = e.computed(() => ve.value?.me?.person ?? null), c = e.computed(() => !!ve.value?.me?.isAdmin);
    async function V() {
      if (o.value = "", i.value = "", a.value = !1, !(!n.value.running || !d.value))
        try {
          const k = St(await ae("mobile.link", {}));
          if (!k) return;
          o.value = k, i.value = await Il.toDataURL(k, { margin: 1, width: 264 }).catch(() => "");
        } catch (k) {
          p.value = re.errorMessage(k);
        }
    }
    async function g() {
      try {
        const k = await ae("mobile.status");
        k && (n.value = { ...k, running: !!k.running });
      } catch (k) {
        p.value = re.errorMessage(k);
      }
    }
    async function u(k) {
      r.value = !0, p.value = "";
      try {
        const h = await ae(k ? "mobile.start" : "mobile.stop");
        h && typeof h == "object" && "running" in h ? n.value = { ...h, running: !!h.running } : await g(), s.success(k ? t.t("手机页服务已开启") : t.t("手机页服务已停止"));
      } catch (h) {
        p.value = re.errorMessage(h);
      } finally {
        r.value = !1;
      }
    }
    async function E() {
      o.value && await wt(o.value) && s.success(t.t("已复制专属链接"));
    }
    function b(k) {
      k.key === "Escape" && a.value && (a.value = !1);
    }
    e.watch(() => [n.value.running, n.value.url, d.value?.id], () => {
      V();
    });
    let v = null;
    return e.onMounted(() => {
      g().then(V), v = Ke((k) => {
        k.type === "mobile" && (n.value = { ...n.value, running: k.running, url: k.url }, ve.value && (ve.value.mobile = { ...ve.value.mobile, running: k.running, url: k.url }), g());
      }), document.addEventListener("keydown", b);
    }), e.onBeforeUnmount(() => {
      v?.(), document.removeEventListener("keydown", b);
    }), (k, h) => (e.openBlock(), e.createElementBlock(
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
            e.createElementVNode("div", Vh, [
              e.createElementVNode("div", Eh, [
                n.value.running ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    i.value ? (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "mm-mob__qr-btn",
                      title: k.$t("用手机扫码打开"),
                      onClick: h[0] || (h[0] = (R) => a.value = !0)
                    }, [
                      e.createElementVNode("img", {
                        src: i.value,
                        alt: k.$t("我的手机端专属链接二维码"),
                        width: "84",
                        height: "84",
                        "data-test": "mm-mobile-qr"
                      }, null, 8, hh),
                      h[9] || (h[9] = e.createElementVNode(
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
                    ], 8, bh)) : (e.openBlock(), e.createElementBlock("span", _h, [...h[10] || (h[10] = [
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
                )) : (e.openBlock(), e.createElementBlock("span", Bh, [...h[11] || (h[11] = [
                  e.createElementVNode(
                    "i",
                    { class: "ri-smartphone-line" },
                    null,
                    -1
                    /* CACHED */
                  )
                ])]))
              ]),
              e.createElementVNode("div", Sh, [
                e.createElementVNode("div", wh, [
                  e.createElementVNode("span", Dh, [
                    h[12] || (h[12] = e.createElementVNode(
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
                      e.toDisplayString(k.$t("手机端")),
                      1
                      /* TEXT */
                    ),
                    e.createElementVNode(
                      "span",
                      {
                        class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                        "data-test": "mm-mobile-state"
                      },
                      e.toDisplayString(n.value.running ? k.$t("运行中") : k.$t("未开启")),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  e.createElementVNode("span", Ch, [
                    e.createElementVNode(
                      "small",
                      null,
                      e.toDisplayString(k.$t("局域网地址")),
                      1
                      /* TEXT */
                    ),
                    n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                      "b",
                      Th,
                      e.toDisplayString(n.value.url),
                      1
                      /* TEXT */
                    )) : (e.openBlock(), e.createElementBlock(
                      "b",
                      Ih,
                      e.toDisplayString(c.value ? k.$t("服务未开启") : k.$t("服务未开启，请管理员点右上角「手机端」开启")),
                      1
                      /* TEXT */
                    ))
                  ]),
                  n.value.publicBase && !(n.value.running && n.value.lanOnly) ? (e.openBlock(), e.createElementBlock("span", Mh, [
                    h[13] || (h[13] = e.createElementVNode(
                      "i",
                      { class: "ri-global-line" },
                      null,
                      -1
                      /* CACHED */
                    )),
                    e.createElementVNode(
                      "span",
                      null,
                      e.toDisplayString(k.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                      1
                      /* TEXT */
                    )
                  ])) : e.createCommentVNode("v-if", !0)
                ]),
                n.value.running ? (e.openBlock(), e.createElementBlock("p", Ah, [
                  e.createElementVNode(
                    "strong",
                    null,
                    e.toDisplayString(k.$t("用手机扫码打开")),
                    1
                    /* TEXT */
                  ),
                  e.createElementVNode(
                    "span",
                    null,
                    e.toDisplayString(d.value ? k.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : k.$t("当前身份无效，无法生成专属链接")),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.createElementVNode(
                  "p",
                  jh,
                  e.toDisplayString(k.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
                  1
                  /* TEXT */
                )
              ]),
              e.createElementVNode("div", zh, [
                n.value.running && o.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-copy",
                      onClick: E
                    }, [
                      h[14] || (h[14] = e.createElementVNode(
                        "i",
                        { class: "ri-file-copy-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(k.$t("复制链接")),
                        1
                        /* TEXT */
                      )
                    ]),
                    e.createElementVNode("button", {
                      type: "button",
                      class: "ss-btn sm",
                      "data-test": "mm-mobile-open",
                      onClick: h[1] || (h[1] = (R) => e.unref(Ie)(o.value))
                    }, [
                      h[15] || (h[15] = e.createElementVNode(
                        "i",
                        { class: "ri-external-link-line" },
                        null,
                        -1
                        /* CACHED */
                      )),
                      e.createTextVNode(
                        e.toDisplayString(k.$t("在浏览器打开")),
                        1
                        /* TEXT */
                      )
                    ])
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0),
                c.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 1 },
                  [
                    n.value.running ? (e.openBlock(), e.createElementBlock("button", {
                      key: 1,
                      type: "button",
                      class: "ss-btn sm",
                      disabled: r.value,
                      "data-test": "mm-mobile-stop",
                      onClick: h[3] || (h[3] = (R) => u(!1))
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
                        e.toDisplayString(k.$t("停止服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, Fh)) : (e.openBlock(), e.createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: "ss-btn primary sm",
                      disabled: r.value,
                      "data-test": "mm-mobile-start",
                      onClick: h[2] || (h[2] = (R) => u(!0))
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
                        e.toDisplayString(k.$t("开启手机页服务")),
                        1
                        /* TEXT */
                      )
                    ], 8, Lh))
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", Ph, [
              h[16] || (h[16] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", Uh, [
              h[17] || (h[17] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(k.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                c.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(k.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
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
            e.createElementVNode("header", Oh, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(k.$t("手机端")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "span",
                {
                  class: e.normalizeClass(["mm-tag", n.value.running ? "ok" : ""]),
                  "data-test": "mm-mobile-state"
                },
                e.toDisplayString(n.value.running ? k.$t("运行中") : k.$t("未开启")),
                3
                /* TEXT, CLASS */
              ),
              h[18] || (h[18] = e.createElementVNode(
                "span",
                { class: "mm-grow" },
                null,
                -1
                /* CACHED */
              )),
              c.value ? (e.openBlock(), e.createElementBlock(
                e.Fragment,
                { key: 0 },
                [
                  n.value.running ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-btn sm",
                    disabled: r.value,
                    "data-test": "mm-mobile-stop",
                    onClick: h[5] || (h[5] = (R) => u(!1))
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
                      e.toDisplayString(k.$t("停止服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, qh)) : (e.openBlock(), e.createElementBlock("button", {
                    key: 0,
                    type: "button",
                    class: "ss-btn primary sm",
                    disabled: r.value,
                    "data-test": "mm-mobile-start",
                    onClick: h[4] || (h[4] = (R) => u(!0))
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
                      e.toDisplayString(k.$t("开启手机页服务")),
                      1
                      /* TEXT */
                    )
                  ], 8, Rh))
                ],
                64
                /* STABLE_FRAGMENT */
              )) : e.createCommentVNode("v-if", !0)
            ]),
            p.value ? (e.openBlock(), e.createElementBlock("p", Kh, [
              h[19] || (h[19] = e.createElementVNode(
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
            e.createElementVNode("div", Hh, [
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(k.$t("局域网地址")),
                1
                /* TEXT */
              ),
              n.value.running && n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                Wh,
                e.toDisplayString(n.value.url),
                1
                /* TEXT */
              )) : (e.openBlock(), e.createElementBlock(
                "b",
                Gh,
                e.toDisplayString(c.value ? k.$t("服务未开启") : k.$t("服务未开启，请管理员点右上角「手机端」开启")),
                1
                /* TEXT */
              ))
            ]),
            n.value.running ? (e.openBlock(), e.createElementBlock("div", Yh, [
              i.value ? (e.openBlock(), e.createElementBlock("img", {
                key: 0,
                src: i.value,
                alt: k.$t("我的手机端专属链接二维码"),
                width: "132",
                height: "132",
                "data-test": "mm-mobile-qr"
              }, null, 8, Jh)) : (e.openBlock(), e.createElementBlock("span", Qh, [...h[20] || (h[20] = [
                e.createElementVNode(
                  "i",
                  { class: "ri-loader-4-line spin" },
                  null,
                  -1
                  /* CACHED */
                )
              ])])),
              e.createElementVNode("div", Xh, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(k.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode(
                  "small",
                  null,
                  e.toDisplayString(d.value ? k.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : k.$t("当前身份无效，无法生成专属链接")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("div", Zh, [
                  o.value ? (e.openBlock(), e.createElementBlock(
                    "button",
                    {
                      key: 0,
                      type: "button",
                      class: "ss-link",
                      "data-test": "mm-mobile-copy",
                      onClick: E
                    },
                    e.toDisplayString(k.$t("复制链接")),
                    1
                    /* TEXT */
                  )) : e.createCommentVNode("v-if", !0),
                  o.value ? (e.openBlock(), e.createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: "ss-link",
                    "data-test": "mm-mobile-open",
                    onClick: h[6] || (h[6] = (R) => e.unref(Ie)(o.value))
                  }, [
                    e.createTextVNode(
                      e.toDisplayString(k.$t("在浏览器打开")) + " ",
                      1
                      /* TEXT */
                    ),
                    h[21] || (h[21] = e.createElementVNode(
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
            n.value.running && n.value.lanOnly ? (e.openBlock(), e.createElementBlock("p", xh, [
              h[22] || (h[22] = e.createElementVNode(
                "i",
                { class: "ri-wifi-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createElementVNode("span", null, [
                e.createTextVNode(
                  e.toDisplayString(k.$t("这是公司内网地址：手机要连公司 Wi-Fi（和这台电脑同一个网络）才能打开，用 4G 或在公司外面打不开。发到企业微信的消息里也会注明这一点。")) + " ",
                  1
                  /* TEXT */
                ),
                c.value ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(k.$t("要在外面也能打开，需要一个外网能访问到这台电脑的地址，填到 系统设置 → 企业微信 →「卡片跳转地址前缀」。")),
                      1
                      /* TEXT */
                    )
                  ],
                  64
                  /* STABLE_FRAGMENT */
                )) : e.createCommentVNode("v-if", !0)
              ])
            ])) : n.value.publicBase ? (e.openBlock(), e.createElementBlock("p", e_, [
              h[23] || (h[23] = e.createElementVNode(
                "i",
                { class: "ri-global-line" },
                null,
                -1
                /* CACHED */
              )),
              e.createTextVNode(
                e.toDisplayString(k.$t("消息里的链接用外网地址：{url}", { url: n.value.publicBase })),
                1
                /* TEXT */
              )
            ])) : e.createCommentVNode("v-if", !0),
            e.createElementVNode(
              "p",
              t_,
              e.toDisplayString(k.$t("手机和这台电脑要在同一个网络；第一次开启时系统可能询问是否允许接入网络，请选允许。服务会记住开关，电脑重启后自动开启。")),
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
            onClick: h[8] || (h[8] = e.withModifiers((R) => a.value = !1, ["self"]))
          }, [
            e.createElementVNode("div", l_, [
              e.createElementVNode("div", n_, [
                e.createElementVNode(
                  "strong",
                  null,
                  e.toDisplayString(k.$t("用手机扫码打开")),
                  1
                  /* TEXT */
                ),
                e.createElementVNode("button", {
                  type: "button",
                  class: "mm-mob-modal__close",
                  onClick: h[7] || (h[7] = (R) => a.value = !1)
                }, [...h[24] || (h[24] = [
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
                alt: k.$t("我的手机端专属链接二维码"),
                width: "220",
                height: "220"
              }, null, 8, a_),
              e.createElementVNode(
                "small",
                null,
                e.toDisplayString(d.value ? k.$t("这是 {name} 的专属链接，扫开就是本人身份，不要转发给别人。", { name: d.value.name }) : ""),
                1
                /* TEXT */
              ),
              n.value.url ? (e.openBlock(), e.createElementBlock(
                "b",
                o_,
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
}), Ml = /* @__PURE__ */ ue(s_, [["__scopeId", "data-v-4b081dd9"]]), r_ = ["aria-label"], i_ = { class: "mm-sw2" }, c_ = { class: "mm-sw2__head" }, d_ = { class: "mm-sw2__title" }, m_ = {
  class: "mm-sw2__progress",
  "data-test": "mm-setup-progress"
}, u_ = { class: "mm-bar" }, p_ = { class: "mm-sw2__body" }, v_ = ["aria-label"], k_ = ["data-test", "onClick"], g_ = { class: "mm-sw2__num" }, y_ = {
  key: 0,
  class: "ri-check-line"
}, f_ = { class: "mm-sw2__stxt" }, $_ = { class: "mm-sw2__panel" }, N_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-identity"
}, V_ = { class: "ss-muted" }, E_ = ["placeholder"], b_ = { class: "mm-sw2__people" }, h_ = ["disabled", "data-test", "onClick"], __ = {
  key: 0,
  class: "ss-muted"
}, B_ = {
  key: 0,
  class: "ss-note danger"
}, S_ = {
  key: 0,
  class: "ss-note danger"
}, w_ = {
  key: 1,
  class: "ss-note"
}, D_ = {
  key: 0,
  class: "mm-sw2__step",
  "data-test": "mm-setup-models"
}, C_ = { class: "ss-muted" }, T_ = {
  class: "mm-sw2__hw",
  "data-test": "mm-setup-hw"
}, I_ = { class: "mm-sw2__items" }, M_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-spk-ok"
}, A_ = ["disabled"], j_ = ["disabled"], z_ = {
  class: "ss-chip ok",
  "data-test": "mm-setup-ovl-ok"
}, L_ = ["disabled"], F_ = ["disabled"], P_ = {
  key: 0,
  class: "ss-muted mono mm-sw2__log",
  "data-test": "mm-setup-install-log"
}, U_ = {
  key: 1,
  class: "ss-note danger"
}, O_ = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-org"
}, R_ = { class: "ss-muted" }, q_ = {
  class: "ss-note info",
  "data-test": "mm-setup-org-now"
}, K_ = { class: "mm-sw2__opts" }, H_ = ["disabled"], W_ = { class: "mm-sw2__row" }, G_ = ["disabled"], Y_ = { class: "mm-sw2__links" }, J_ = { class: "mm-sw2__form" }, Q_ = { class: "mm-sw2__secret" }, X_ = ["type", "placeholder"], Z_ = ["title", "disabled"], x_ = ["disabled"], eB = {
  class: "mm-sw2__guide",
  "data-test": "mm-setup-app-guide"
}, tB = { class: "mm-sw2__ol" }, lB = {
  key: 0,
  class: "ss-note warn mm-sw2__ip",
  "data-test": "mm-setup-egress-ip"
}, nB = { class: "mono" }, aB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-push"
}, oB = { class: "ss-muted" }, sB = { class: "mm-sw2__box" }, rB = { class: "mm-sw2__boxhead" }, iB = { class: "mm-sw2__ol" }, cB = { class: "mm-sw2__row" }, dB = ["placeholder"], mB = ["disabled"], uB = ["disabled"], pB = { class: "mm-sw2__box" }, vB = {
  class: "ss-muted",
  "data-test": "mm-setup-mentionable"
}, kB = { class: "mm-sw2__row" }, gB = { class: "mm-sw2__who" }, yB = ["placeholder"], fB = ["disabled"], $B = { class: "ss-muted" }, NB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-mobile-step"
}, VB = { class: "ss-muted" }, EB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-voice"
}, bB = { class: "ss-muted" }, hB = {
  key: 0,
  class: "ss-note warn"
}, _B = { class: "mm-sw2__consent" }, BB = { class: "mm-sw2__row" }, SB = ["disabled"], wB = ["disabled"], DB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-ai"
}, CB = { class: "ss-muted" }, TB = ["disabled"], IB = {
  class: "mm-sw2__step",
  "data-test": "mm-setup-finish"
}, MB = { class: "mm-sw2__sum" }, AB = ["onClick"], jB = { class: "ss-muted" }, zB = {
  key: 7,
  class: "ss-note danger",
  "data-test": "mm-setup-error"
}, LB = { class: "mm-sw2__foot" }, FB = ["disabled"], PB = ["disabled"], UB = /* @__PURE__ */ e.defineComponent({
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
    ], r = [...n.map((F) => F.key), "finish"], p = s, o = e.ref(null), i = e.ref("models"), a = e.computed(() => r.indexOf(i.value)), d = e.reactive(/* @__PURE__ */ new Set()), c = e.ref(""), V = e.ref(""), g = e.ref(!1), u = e.ref(""), E = e.ref(""), b = e.ref(""), v = e.ref(null), k = e.reactive({ corpId: "", agentId: "", secret: "" }), h = e.ref(""), R = e.ref(null), L = e.ref(""), w = e.ref(!1), C = e.ref(null), M = e.ref(null), O = e.ref(null), B = e.ref(!1), y = e.ref(!1), N = e.ref(!1), $ = e.ref([]), A = e.ref([]), K = e.ref(""), Y = e.computed(() => {
      const F = K.value.trim(), x = F ? $.value.filter((Ee) => Ee.name.includes(F)) : $.value, ie = [];
      for (const Ee of A.value) {
        const We = x.filter((pt) => pt.deptId === Ee.id);
        We.length && ie.push({ id: Ee.id, name: Ee.name, people: We });
      }
      const ge = x.filter((Ee) => !A.value.some((We) => We.id === Ee.deptId));
      return ge.length && ie.push({ id: "_", name: t.t("其他"), people: ge }), ie;
    }), G = e.computed(() => /60020|可信 IP|trusted IP/i.test(V.value) ? /(\d{1,3}(?:\.\d{1,3}){3})/.exec(V.value)?.[1] ?? "" : "");
    async function I() {
      try {
        await navigator.clipboard.writeText(G.value);
      } catch {
      }
    }
    const _ = /当前身份无效|请先选择身份|identity is invalid|select an identity/i;
    async function Q() {
      try {
        o.value = await ae("setup.status"), c.value = "", N.value = !1, L.value = o.value.me.mobile || "", !k.corpId && o.value.wecom?.corpId && (k.corpId = o.value.wecom.corpId), !k.agentId && o.value.wecom?.agentId && (k.agentId = o.value.wecom.agentId), Se(o.value.modelDownload);
      } catch (F) {
        const x = re.errorMessage(F);
        _.test(x) ? await oe() : c.value = x;
      }
    }
    async function oe() {
      try {
        const F = await ae("people.list");
        A.value = F?.depts ?? [], $.value = F?.people ?? [];
      } catch {
      }
      K.value = "", N.value = !0;
    }
    function U(F) {
      return T("identity", async () => {
        await ae("identity.set", { personId: F }), ft(), await _e().catch(() => null), N.value = !1, await Q();
      });
    }
    async function q() {
      if (!y.value && !k.secret && o.value?.wecom?.hasSecret)
        try {
          const F = await ae("wecom.secret.reveal");
          k.secret = F?.secret || "";
        } catch (F) {
          V.value = re.errorMessage(F);
          return;
        }
      y.value = !y.value;
    }
    function W(F) {
      const x = o.value;
      if (!x) return !1;
      switch (F) {
        case "models":
          return (x.models.asrReady || x.asr?.mode === "cloud" && !!x.asr.cloud?.hasKey) && x.models.speaker && x.models.python && x.models.ffmpeg;
        case "org":
          return x.org.people > 0 && (x.org.source !== "demo" || B.value);
        case "push":
          return !!x.push.channel;
        case "mobile":
          return x.mobile.running;
        case "voice":
          return x.me.voiceprint;
        case "ai":
          return !!O.value?.ok;
      }
    }
    function j(F) {
      return F === "finish" ? "todo" : W(F) ? "done" : d.has(F) ? "skipped" : "todo";
    }
    const ne = e.computed(() => n.filter((F) => W(F.key)).length);
    function f(F) {
      const x = o.value;
      if (!x) return "";
      switch (F) {
        case "models": {
          const ie = x.asr?.mode === "cloud" ? t.t("在线接口") : x.recommend.engine === "firered" ? "FireRedASR2" : "SenseVoice";
          return W(F) ? t.t("{m} 和声纹模型已就绪", { m: ie }) : t.t("推荐 {m}", { m: ie });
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
          return O.value ? O.value.ok ? t.t("可用") : t.t("没连上") : t.t("未测试");
      }
    }
    const ee = e.computed(() => {
      const F = o.value?.org.source;
      return F === "wecom" ? t.t("企微通讯录") : F === "import" ? t.t("导入的通讯录") : F === "demo" ? t.t("演示组织") : t.t("还没有组织");
    }), H = e.computed(() => ({ good: t.t("配置很好"), ok: t.t("够用"), weak: t.t("偏弱") })[o.value?.recommend.tier || "ok"]), ce = e.computed(() => ({ good: "ok", ok: "brand", weak: "warn" })[o.value?.recommend.tier || "ok"]), X = e.computed(() => t.t("大家好，我是{dept}的{name}。这是我的声纹采集录音，用于在会议纪要里自动识别我的发言。我会用平时开会说话的音量和语速，把这段话完整地读完。", {
      dept: o.value?.me.deptName || "",
      name: o.value?.me.name || ""
    }));
    let z = 0;
    async function T(F, x) {
      z++, g.value = !0, u.value = F, V.value = "";
      try {
        await x();
      } catch (ie) {
        V.value = re.errorMessage(ie);
      } finally {
        z = Math.max(0, z - 1), g.value = z > 0, z || (u.value = "");
      }
    }
    function J(F) {
      F && (i.value = F, V.value = "");
    }
    function se() {
      i.value !== "finish" && d.add(i.value), J(r[a.value + 1]);
    }
    e.watch(i, (F) => {
      F === "mobile" && o.value && !o.value.mobile.running && T("mobile", async () => {
        await ae("mobile.start"), await Q(), await _e().catch(() => null);
      });
    });
    const me = () => window.electronAPI?.pyExt;
    let ye = null, he = null;
    const Ne = e.computed(() => o.value?.recommend.overlapInstallId || "speaker-overlap-seg3");
    function Se(F) {
      if (!F) return;
      const x = [o.value?.recommend.speakerInstallId || "speaker-campplus", Ne.value], ie = x.find((Ee) => F.activeId === Ee) || x.find((Ee) => (F.queue || []).includes(Ee)) || "", ge = !!E.value;
      E.value = ie, ie ? (b.value = F.activeId === ie ? F.line || t.t("正在下载…") : t.t("已排队，等待前一个模型完成…"), V.value = "") : ge && (F.error ? (V.value = F.error, b.value = "") : b.value = F.line || t.t("下载完成"));
    }
    async function pe(F, x = !1) {
      E.value = F, b.value = t.t("开始下载…"), V.value = "";
      try {
        const ge = await ae("model.download.start", { ids: [F], ...x ? { force: !0 } : {} });
        Se(ge);
        return;
      } catch (ge) {
        const Ee = re.errorMessage(ge);
        if (!/未知操作|unexpected action/i.test(Ee)) {
          E.value = "", V.value = Ee;
          return;
        }
      }
      const ie = me();
      if (!ie?.install) {
        E.value = "", V.value = t.t("组件安装器不可用，请到应用的 设置 → 语音 里下载");
        return;
      }
      try {
        x && ie.remove && await ie.remove(F);
        const ge = await ie.install(F);
        ge?.ok ? b.value = t.t("下载完成") : V.value = ge?.error || t.t("下载失败"), await Q();
      } catch (ge) {
        V.value = re.errorMessage(ge);
      } finally {
        E.value = "";
      }
    }
    function we() {
      return T("demo", async () => {
        const F = o.value?.org.source !== "demo" ? await ae("org.sync", { source: "demo" }) : null;
        if (F?.error) throw new Error(F.error);
        B.value = !0, await _e().catch(() => null), F?.needIdentity ? await oe() : await Q();
      });
    }
    function De() {
      return T("import", async () => {
        const F = await ae("org.importFile");
        F && (v.value = F, await _e().catch(() => null), F.needIdentity ? await oe() : await Q());
      });
    }
    function Ve() {
      return T("app", async () => {
        const F = { corpId: k.corpId.trim(), agentId: k.agentId.trim() };
        k.secret && (F.secret = k.secret), await ae("wecom.save", F);
        const x = await ae("org.sync");
        if (x?.error) throw new Error(x.error);
        await _e().catch(() => null), x?.needIdentity ? await oe() : await Q();
      });
    }
    function Te() {
      return T("hook", async () => {
        R.value = null, await ae("wecom.webhook.save", { url: h.value.trim() }), h.value = "", await Q(), await _e().catch(() => null);
      });
    }
    function m() {
      return T("hookTest", async () => {
        const F = await ae("wecom.webhook.test");
        R.value = { ok: !!F?.ok, error: F?.error };
      });
    }
    function S() {
      return T("mobileNo", async () => {
        o.value && (await ae("org.person.contact", { personId: o.value.me.id, mobile: L.value.trim() }), await Q());
      });
    }
    function D() {
      return T("voice", async () => {
        if (!(!C.value || !o.value)) {
          M.value = null;
          try {
            const F = await ae("voiceprint.enrollData", { personId: o.value.me.id, consent: !0, data: C.value.data, ext: C.value.ext });
            M.value = { ok: !0, seconds: F?.seconds };
          } catch (F) {
            M.value = { ok: !1, error: re.errorMessage(F) };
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
            const F = await ae("voiceprint.import", { personId: o.value.me.id, consent: !0 });
            F && (M.value = { ok: !0, seconds: F.seconds });
          } catch (F) {
            M.value = { ok: !1, error: re.errorMessage(F) };
          }
          await Q();
        }
      });
    }
    function ke() {
      return T("llm", async () => {
        O.value = await ae("setup.llmTest");
      });
    }
    function Ce() {
      return T("finish", async () => {
        await ae("setup.finish"), await _e().catch(() => null), p("done");
      });
    }
    return e.onMounted(() => {
      Q(), he = Ke((x) => {
        if (x.type !== "model_download") return;
        const ie = E.value;
        Se(x.status), ie && !E.value && Q();
      });
      const F = me();
      F?.onInstallProgress && (ye = F.onInstallProgress((x) => {
        x?.id && x.id === E.value && x.line && (b.value = String(x.line).slice(0, 200));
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
    }), (F, x) => (e.openBlock(), e.createElementBlock("div", {
      class: "mm-setup-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": F.$t("配置引导"),
      "data-test": "mm-setup"
    }, [
      e.createElementVNode("div", i_, [
        e.createElementVNode("header", c_, [
          e.createElementVNode("div", d_, [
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
              onClick: x[0] || (x[0] = (ie) => p("close"))
            },
            e.toDisplayString(F.$t("稍后再说")),
            1
            /* TEXT */
          )
        ]),
        e.createCommentVNode(" 进度条固定在顶部，内容区自己滚 "),
        e.createElementVNode("div", m_, [
          e.createElementVNode("i", u_, [
            e.createElementVNode(
              "b",
              {
                style: e.normalizeStyle({ width: `${Math.round(ne.value / n.length * 100)}%` })
              },
              null,
              4
              /* STYLE */
            )
          ]),
          e.createElementVNode(
            "span",
            null,
            e.toDisplayString(F.$t("已完成 {a} / {b}", { a: ne.value, b: n.length })),
            1
            /* TEXT */
          )
        ]),
        e.createElementVNode("div", p_, [
          e.createElementVNode("nav", {
            class: "mm-sw2__steps",
            "aria-label": F.$t("步骤")
          }, [
            (e.openBlock(), e.createElementBlock(
              e.Fragment,
              null,
              e.renderList(n, (ie, ge) => e.createElementVNode("button", {
                key: ie.key,
                type: "button",
                class: e.normalizeClass({ on: i.value === ie.key, ok: j(ie.key) === "done", skip: j(ie.key) === "skipped" }),
                "data-test": `mm-setup-step-${ie.key}`,
                onClick: (Ee) => J(ie.key)
              }, [
                e.createElementVNode("span", g_, [
                  j(ie.key) === "done" ? (e.openBlock(), e.createElementBlock("i", y_)) : (e.openBlock(), e.createElementBlock(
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
                e.createElementVNode("span", f_, [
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
                    e.toDisplayString(f(ie.key)),
                    1
                    /* TEXT */
                  )
                ])
              ], 10, k_)),
              64
              /* STABLE_FRAGMENT */
            ))
          ], 8, v_),
          e.createElementVNode("section", $_, [
            e.createCommentVNode(" 通讯录换成新的（企微同步 / 导入）后，原来的身份不在里面了：直接在这里选「你是谁」，选中的人成为管理员 "),
            N.value ? (e.openBlock(), e.createElementBlock("div", N_, [
              e.createElementVNode(
                "h3",
                null,
                e.toDisplayString(F.$t("通讯录已更新，你是哪一位？")),
                1
                /* TEXT */
              ),
              e.createElementVNode(
                "p",
                V_,
                e.toDisplayString(F.$t("组织已经换成新的通讯录（{n} 人），原来的演示身份不在里面了。选你自己，之后按你的身份继续配置；你会成为泰途会议智能管理的管理员。", { n: $.value.length })),
                1
                /* TEXT */
              ),
              e.withDirectives(e.createElementVNode("input", {
                "onUpdate:modelValue": x[1] || (x[1] = (ie) => K.value = ie),
                class: "mm-sw2__search",
                type: "search",
                placeholder: F.$t("搜索姓名"),
                "data-test": "mm-setup-identity-search"
              }, null, 8, E_), [
                [e.vModelText, K.value]
              ]),
              e.createElementVNode("div", b_, [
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
                          onClick: (Ee) => U(ge.id)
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
                        ], 8, h_))),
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
                  __,
                  e.toDisplayString(F.$t("没有找到这个人")),
                  1
                  /* TEXT */
                ))
              ]),
              V.value ? (e.openBlock(), e.createElementBlock("p", B_, [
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
                c.value ? (e.openBlock(), e.createElementBlock("p", S_, [
                  x[24] || (x[24] = e.createElementVNode(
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
                !o.value && !c.value ? (e.openBlock(), e.createElementBlock("p", w_, [
                  x[25] || (x[25] = e.createElementVNode(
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
                    i.value === "models" ? (e.openBlock(), e.createElementBlock("div", D_, [
                      e.createElementVNode(
                        "h3",
                        null,
                        e.toDisplayString(F.$t("电脑配置与语音模型")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode(
                        "p",
                        C_,
                        e.toDisplayString(F.$t("按这台电脑的配置推荐跑得动的最准的转写模型（录音不出电脑）；也可以改填自己的在线语音识别接口。认人（声纹）始终在本机。")),
                        1
                        /* TEXT */
                      ),
                      e.createElementVNode("div", T_, [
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
                                class: e.normalizeClass(["ss-chip", ce.value])
                              },
                              e.toDisplayString(H.value),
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
                      e.createElementVNode("ul", I_, [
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
                                M_,
                                e.toDisplayString(F.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!E.value,
                                "data-test": "mm-setup-spk-reinstall",
                                onClick: x[2] || (x[2] = (ie) => pe(o.value.recommend.speakerInstallId, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(E.value === o.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, A_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn primary sm",
                            disabled: !!E.value,
                            "data-test": "mm-setup-spk-install",
                            onClick: x[3] || (x[3] = (ie) => pe(o.value.recommend.speakerInstallId))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(E.value === o.value.recommend.speakerInstallId ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, j_))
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
                                z_,
                                e.toDisplayString(F.$t("已下载")),
                                1
                                /* TEXT */
                              ),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: !!E.value,
                                "data-test": "mm-setup-ovl-reinstall",
                                onClick: x[4] || (x[4] = (ie) => pe(Ne.value, !0))
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(E.value === Ne.value ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, L_)
                            ],
                            64
                            /* STABLE_FRAGMENT */
                          )) : (e.openBlock(), e.createElementBlock("button", {
                            key: 1,
                            type: "button",
                            class: "ss-btn sm",
                            disabled: !!E.value,
                            "data-test": "mm-setup-ovl-install",
                            onClick: x[5] || (x[5] = (ie) => pe(Ne.value))
                          }, [
                            e.createElementVNode(
                              "i",
                              {
                                class: e.normalizeClass(E.value === Ne.value ? "ri-loader-4-line spin" : "ri-download-2-line")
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
                          ], 8, F_))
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
                      b.value ? (e.openBlock(), e.createElementBlock(
                        "p",
                        P_,
                        e.toDisplayString(b.value),
                        1
                        /* TEXT */
                      )) : e.createCommentVNode("v-if", !0),
                      o.value.models.python && o.value.models.ffmpeg ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", U_, [
                        x[26] || (x[26] = e.createElementVNode(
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
                        e.createElementVNode("div", O_, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(F.$t("组织架构")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            R_,
                            e.toDisplayString(F.$t("任务按部门派给部门负责人，发言人只在本场参会人里认，都要先有组织架构。")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("p", q_, [
                            x[27] || (x[27] = e.createElementVNode(
                              "i",
                              { class: "ri-team-line" },
                              null,
                              -1
                              /* CACHED */
                            )),
                            e.createTextVNode(
                              e.toDisplayString(F.$t("现在：{src} · {n} 人 · {d} 个部门", { src: ee.value, n: o.value.org.people, d: o.value.org.depts })),
                              1
                              /* TEXT */
                            )
                          ]),
                          e.createElementVNode("div", K_, [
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
                                disabled: g.value,
                                "data-test": "mm-setup-org-demo",
                                onClick: we
                              }, e.toDisplayString(o.value.org.source === "demo" ? F.$t("就用演示组织") : F.$t("换回演示组织")), 9, H_)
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
                              e.createElementVNode("div", W_, [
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
                                      class: e.normalizeClass(u.value === "import" ? "ri-loader-4-line spin" : "ri-file-excel-2-line")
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
                                ], 8, G_),
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-contacts",
                                  onClick: x[6] || (x[6] = (ie) => e.unref(Ie)(e.unref(Ue).contacts))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(F.$t("去企微后台导出")) + " ",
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
                              e.createElementVNode("div", Y_, [
                                e.createElementVNode("button", {
                                  type: "button",
                                  class: "ss-link",
                                  "data-test": "mm-setup-link-profile",
                                  onClick: x[7] || (x[7] = (ie) => e.unref(Ie)(e.unref(Ue).profile))
                                }, [
                                  e.createTextVNode(
                                    e.toDisplayString(F.$t("打开企微·我的企业（查 CorpID）")) + " ",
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
                                    e.toDisplayString(F.$t("打开企微·应用管理")) + " ",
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
                              e.createElementVNode("div", J_, [
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": x[9] || (x[9] = (ie) => k.corpId = ie),
                                    type: "text",
                                    placeholder: "CorpID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-corp"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, k.corpId]
                                ]),
                                e.withDirectives(e.createElementVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": x[10] || (x[10] = (ie) => k.agentId = ie),
                                    type: "text",
                                    placeholder: "AgentID",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-agent"
                                  },
                                  null,
                                  512
                                  /* NEED_PATCH */
                                ), [
                                  [e.vModelText, k.agentId]
                                ]),
                                e.createElementVNode("span", Q_, [
                                  e.withDirectives(e.createElementVNode("input", {
                                    "onUpdate:modelValue": x[11] || (x[11] = (ie) => k.secret = ie),
                                    type: y.value ? "text" : "password",
                                    placeholder: o.value.wecom?.hasSecret ? F.$t("已保存，点右边的眼睛查看") : "Secret",
                                    autocomplete: "new-password",
                                    spellcheck: "false",
                                    "data-test": "mm-setup-secret"
                                  }, null, 8, X_), [
                                    [e.vModelDynamic, k.secret]
                                  ]),
                                  e.createElementVNode("button", {
                                    type: "button",
                                    class: "mm-sw2__eye",
                                    title: y.value ? F.$t("隐藏") : F.$t("查看"),
                                    disabled: g.value,
                                    "data-test": "mm-setup-secret-eye",
                                    onClick: q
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
                                  ], 8, Z_)
                                ])
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: g.value || !k.corpId.trim() || !k.agentId.trim() || !k.secret && !o.value.push.appConfigured,
                                "data-test": "mm-setup-app-sync",
                                onClick: Ve
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(u.value === "app" ? "ri-loader-4-line spin" : "ri-refresh-line")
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
                              ], 8, x_),
                              e.createElementVNode("details", eB, [
                                e.createElementVNode(
                                  "summary",
                                  null,
                                  e.toDisplayString(F.$t("第一次接入：在企业微信管理后台做这几步")),
                                  1
                                  /* TEXT */
                                ),
                                e.createElementVNode("ol", tB, [
                                  e.createElementVNode("li", null, [
                                    e.createTextVNode(
                                      e.toDisplayString(F.$t("应用管理 → 自建 → 创建应用；可见范围选全公司（应用只能读到可见范围里的部门和成员）")) + " ",
                                      1
                                      /* TEXT */
                                    ),
                                    e.createElementVNode("button", {
                                      type: "button",
                                      class: "ss-link",
                                      onClick: x[12] || (x[12] = (ie) => e.unref(Ie)(e.unref(Ue).apps))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(F.$t("去打开")) + " ",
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
                                      onClick: x[13] || (x[13] = (ie) => e.unref(Ie)(e.unref(Ue).profile))
                                    }, [
                                      e.createTextVNode(
                                        e.toDisplayString(F.$t("去打开")) + " ",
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
                          G.value ? (e.openBlock(), e.createElementBlock("p", lB, [
                            x[34] || (x[34] = e.createElementVNode(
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
                                nB,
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
                              e.toDisplayString(F.$t("复制")),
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
                                e.toDisplayString(F.$t("去应用管理填写")) + " ",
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
                                  e.renderList(v.value.warnings || [], (ie, ge) => (e.openBlock(), e.createElementBlock(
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
                    )) : i.value === "push" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 2 },
                      [
                        e.createCommentVNode(" 3 通知推送 "),
                        e.createElementVNode("div", aB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(F.$t("通知推送")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            oB,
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
                          e.createElementVNode("article", sB, [
                            e.createElementVNode("div", rB, [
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
                                onClick: x[15] || (x[15] = (ie) => e.unref(Ie)(e.unref(Ue).webhookDoc))
                              }, [
                                e.createTextVNode(
                                  e.toDisplayString(F.$t("查看企微官方说明")) + " ",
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
                            e.createElementVNode("ol", iB, [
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
                            e.createElementVNode("div", cB, [
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": x[16] || (x[16] = (ie) => h.value = ie),
                                type: "password",
                                spellcheck: "false",
                                autocomplete: "off",
                                placeholder: o.value.push.hasWebhook ? F.$t("已配置 {m}，要换地址再粘贴", { m: o.value.push.webhookMasked }) : "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=…",
                                "data-test": "mm-setup-hook"
                              }, null, 8, dB), [
                                [e.vModelText, h.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn primary sm",
                                disabled: g.value || !h.value.trim(),
                                "data-test": "mm-setup-hook-save",
                                onClick: Te
                              }, [
                                e.createElementVNode(
                                  "i",
                                  {
                                    class: e.normalizeClass(u.value === "hook" ? "ri-loader-4-line spin" : "ri-save-line")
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
                              ], 8, mB),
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
                                    class: e.normalizeClass(u.value === "hookTest" ? "ri-loader-4-line spin" : "ri-send-plane-line")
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
                              ], 8, uB)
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
                          e.createElementVNode("article", pB, [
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
                              vB,
                              e.toDisplayString(F.$t("现在能提醒到本人的：{a} / {b} 人", { a: o.value.org.mentionable, b: o.value.org.people })),
                              1
                              /* TEXT */
                            ),
                            e.createElementVNode("div", kB, [
                              e.createElementVNode(
                                "span",
                                gB,
                                e.toDisplayString(o.value.me.name),
                                1
                                /* TEXT */
                              ),
                              e.withDirectives(e.createElementVNode("input", {
                                "onUpdate:modelValue": x[17] || (x[17] = (ie) => L.value = ie),
                                type: "tel",
                                placeholder: F.$t("你的手机号"),
                                "data-test": "mm-setup-mobile"
                              }, null, 8, yB), [
                                [e.vModelText, L.value]
                              ]),
                              e.createElementVNode("button", {
                                type: "button",
                                class: "ss-btn sm",
                                disabled: g.value || L.value.trim() === (o.value.me.mobile || ""),
                                "data-test": "mm-setup-mobile-save",
                                onClick: S
                              }, e.toDisplayString(F.$t("保存")), 9, fB)
                            ]),
                            e.createElementVNode(
                              "p",
                              $B,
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
                        e.createElementVNode("div", NB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(F.$t("手机端")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            VB,
                            e.toDisplayString(F.$t("同事用手机确认发言、接任务、录声纹，企微消息里的按钮也跳到这里。手机要和这台电脑在同一个网络。")),
                            1
                            /* TEXT */
                          ),
                          e.createVNode(Ml)
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : i.value === "voice" ? (e.openBlock(), e.createElementBlock(
                      e.Fragment,
                      { key: 4 },
                      [
                        e.createCommentVNode(" 5 声纹 "),
                        e.createElementVNode("div", EB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(F.$t("采集你的声纹")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            bB,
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
                          o.value.models.speaker ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", hB, [
                            x[36] || (x[36] = e.createElementVNode(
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
                          e.createElementVNode("label", _B, [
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
                              e.toDisplayString(F.$t("我同意采集本人的声纹（声音特征），并在我确认会议发言后用其中我本人的发言补充声纹（最多保留最近 5 条），只用于在会议纪要里识别我的发言，保存在这台电脑上，可以随时在声纹库关闭补充或删除声纹。")),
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
                          e.createElementVNode("div", BB, [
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
                                  class: e.normalizeClass(u.value === "voice" ? "ri-loader-4-line spin" : "ri-upload-2-line")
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
                            ], 8, SB),
                            e.createElementVNode("button", {
                              type: "button",
                              class: "ss-link",
                              disabled: g.value || !w.value || !o.value.models.speaker,
                              "data-test": "mm-setup-voice-import",
                              onClick: de
                            }, e.toDisplayString(F.$t("改用已有的录音文件")), 9, wB)
                          ]),
                          M.value ? (e.openBlock(), e.createElementBlock(
                            "p",
                            {
                              key: 1,
                              class: e.normalizeClass(["ss-note", M.value.ok ? "ok" : "danger"]),
                              "data-test": "mm-setup-voice-result"
                            },
                            e.toDisplayString(M.value.ok ? F.$t("声纹已采集（{s} 秒）", { s: M.value.seconds }) : M.value.error),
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
                        e.createElementVNode("div", DB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(F.$t("大模型")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode(
                            "p",
                            CB,
                            e.toDisplayString(F.$t("整理议题和决议、生成执行方案、写周报和项目总结，用的是应用里当前选的大模型（会议转写和声纹不用它，只在本机）。")),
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
                                class: e.normalizeClass(u.value === "llm" ? "ri-loader-4-line spin" : "ri-flashlight-line")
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
                          ], 8, TB),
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
                                " " + e.toDisplayString(O.value.ok ? F.$t("大模型可用：回复「{r}」，用时 {s} 秒", { r: O.value.reply, s: ((O.value.ms || 0) / 1e3).toFixed(1) }) : F.$t("没连上大模型：纪要整理和拆任务会按规则兜底，效果差很多。请到应用的「设置 → 模型」里选一个能用的模型，再回来测试。")),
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
                        e.createElementVNode("div", IB, [
                          e.createElementVNode(
                            "h3",
                            null,
                            e.toDisplayString(F.$t("配置完成情况")),
                            1
                            /* TEXT */
                          ),
                          e.createElementVNode("ul", MB, [
                            (e.openBlock(), e.createElementBlock(
                              e.Fragment,
                              null,
                              e.renderList(n, (ie) => e.createElementVNode(
                                "li",
                                {
                                  key: ie.key,
                                  class: e.normalizeClass(j(ie.key))
                                },
                                [
                                  e.createElementVNode(
                                    "i",
                                    {
                                      class: e.normalizeClass(j(ie.key) === "done" ? "ri-checkbox-circle-fill" : "ri-error-warning-line")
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
                                    e.toDisplayString(f(ie.key)),
                                    1
                                    /* TEXT */
                                  ),
                                  j(ie.key) !== "done" ? (e.openBlock(), e.createElementBlock("button", {
                                    key: 0,
                                    type: "button",
                                    class: "ss-link",
                                    onClick: (ge) => J(ie.key)
                                  }, e.toDisplayString(F.$t("去配置")), 9, AB)) : e.createCommentVNode("v-if", !0)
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
                            jB,
                            e.toDisplayString(F.$t("没配好的也可以先用，之后点右上角「配置引导」继续。")),
                            1
                            /* TEXT */
                          )
                        ])
                      ],
                      2112
                      /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                    )) : e.createCommentVNode("v-if", !0),
                    V.value ? (e.openBlock(), e.createElementBlock("p", zB, [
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
        e.createElementVNode("footer", LB, [
          e.createElementVNode("button", {
            type: "button",
            class: "ss-btn",
            disabled: a.value <= 0,
            "data-test": "mm-setup-prev",
            onClick: x[21] || (x[21] = (ie) => J(r[a.value - 1]))
          }, e.toDisplayString(F.$t("上一步")), 9, FB),
          x[38] || (x[38] = e.createElementVNode(
            "span",
            { class: "mm-grow" },
            null,
            -1
            /* CACHED */
          )),
          i.value !== "finish" && j(i.value) !== "done" ? (e.openBlock(), e.createElementBlock(
            "button",
            {
              key: 0,
              type: "button",
              class: "ss-link",
              "data-test": "mm-setup-skip",
              onClick: se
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
              onClick: x[22] || (x[22] = (ie) => J(r[a.value + 1]))
            },
            e.toDisplayString(F.$t("下一步")),
            1
            /* TEXT */
          )) : (e.openBlock(), e.createElementBlock("button", {
            key: 2,
            type: "button",
            class: "ss-btn primary",
            disabled: g.value,
            "data-test": "mm-setup-done",
            onClick: Ce
          }, e.toDisplayString(F.$t("完成")), 9, PB))
        ])
      ])
    ], 8, r_));
  }
}), OB = /* @__PURE__ */ ue(UB, [["__scopeId", "data-v-e9f14774"]]), RB = {
  class: "mm-wb",
  "data-test": "mm-workbench"
}, qB = { class: "mm-head" }, KB = { class: "mm-head__top" }, HB = { class: "mm-head__sub" }, WB = ["title"], GB = ["aria-expanded", "title"], YB = ["aria-label"], JB = ["disabled", "title"], QB = {
  key: 2,
  class: "ri-arrow-down-s-line"
}, XB = {
  key: 0,
  class: "mm-id__panel",
  "data-test": "mm-identity-panel"
}, ZB = { class: "mm-id__tip" }, xB = ["placeholder"], eS = {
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
}, il = "totalclaw:meeting-mgmt-tab:v1", kS = /* @__PURE__ */ e.defineComponent({
  __name: "MeetingMgmtWorkbenchView",
  setup(l) {
    const s = [
      { key: "home", title: t.t("首页") },
      { key: "meetings", title: t.t("会议") },
      { key: "tasks", title: t.t("任务") },
      { key: "projects", title: t.t("项目") },
      { key: "settings", title: t.t("系统设置") }
    ], n = $e.useNotificationStore(), r = ve, p = e.computed(() => r.value?.me ?? null), o = e.computed(() => Fe.value.tab), i = e.ref(""), a = e.ref(!1), d = e.ref(0), c = e.ref(null), V = e.reactive({}), g = e.ref(!1), u = e.computed(() => !!p.value?.isAdmin || (r.value?.settings.adminIds.length ?? 0) === 0), E = e.computed(() => !!r.value && (r.value.canSwitchIdentity ?? (u.value || !!Ze.value))), b = e.computed(() => s.filter((z) => z.key !== "settings" || !!p.value?.isAdmin)), v = e.computed(() => `${p.value?.person?.id || "none"}:${d.value}`);
    function k(z) {
      const T = r.value?.badges;
      return T ? z === "home" ? T.home : z === "meetings" ? T.meetings : z === "tasks" ? T.tasks : 0 : 0;
    }
    function h(z, T) {
      V[z] = typeof T == "string" ? T : "";
    }
    const R = e.computed(() => {
      if (o.value === "settings") return t.t("管理员");
      const z = V[o.value];
      return z || (p.value?.isAdmin ? t.t("管理员") : t.t("项目成员"));
    }), L = e.ref(null), w = e.ref(!1), C = e.ref(""), M = e.ref(!1), O = e.ref(""), B = e.ref(!1), y = e.ref({ depts: [], people: [] }), N = e.computed(() => vl(y.value, C.value)), $ = e.computed(() => y.value.people.find((z) => z.id === Ze.value)?.name || ""), A = (z) => (r.value?.settings.adminIds || []).includes(z);
    async function K() {
      if (E.value) {
        w.value = !0, C.value = "", M.value = !0, O.value = "";
        try {
          y.value = await Je();
        } catch (z) {
          O.value = re.errorMessage(z);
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
      K();
    }
    async function G(z) {
      if (!B.value) {
        if (z === p.value?.person?.id) {
          w.value = !1;
          return;
        }
        B.value = !0;
        try {
          await ae("identity.set", { personId: z }), await _e(), w.value = !1;
          const T = p.value?.person?.name || "";
          n.success(t.t("当前身份已切换为 {name}", { name: T }));
        } catch (T) {
          O.value = re.errorMessage(T), n.error(re.errorMessage(T));
        } finally {
          B.value = !1;
        }
      }
    }
    const I = e.ref(null), _ = e.ref(!1);
    function Q(z) {
      z.key === "Escape" && _.value && (_.value = !1);
    }
    function oe(z) {
      if (_.value && z.target instanceof Element && !I.value?.contains(z.target) && !z.target.closest(".mm-mob-modal") && (_.value = !1), !w.value) return;
      const T = L.value;
      T && z.target instanceof Node && T.contains(z.target) || (w.value = !1);
    }
    async function U() {
      i.value = "";
      try {
        await _e();
      } catch (z) {
        i.value = re.errorMessage(z);
      }
    }
    async function q() {
      if (!a.value) {
        a.value = !0;
        try {
          await ae("demo.load"), ft(), await _e(), d.value += 1, n.success(t.t("演示数据已载入"));
        } catch (z) {
          n.error(re.errorMessage(z));
        } finally {
          a.value = !1;
        }
      }
    }
    let W = null;
    function j() {
      W || (W = setTimeout(() => {
        W = null, _e().catch(() => {
        });
        try {
          c.value?.refresh?.();
        } catch {
        }
      }, 300));
    }
    const ne = e.computed(() => !!r.value && !p.value?.person && r.value.org.peopleCount > 0 && !!r.value.canSwitchIdentity);
    e.watch(() => r.value?.setupPending, (z) => {
      z && !Rt.value && (Rt.value = !0, g.value = !0);
    }, { immediate: !0 }), e.watch(ne, (z) => {
      z && (g.value = !0);
    }, { immediate: !0 });
    function f() {
      g.value = !1, ft(), d.value += 1, n.success(t.t("配置已保存，可以开始使用了"));
    }
    e.watch(() => p.value, (z) => {
      z?.isAdmin && z.person?.id && Rl(z.person.id);
    }, { immediate: !0 }), e.watch(() => p.value?.person?.id, () => {
      for (const z of Object.keys(V)) delete V[z];
    }), e.watch([o, () => p.value?.isAdmin, r], () => {
      r.value && o.value === "settings" && !p.value?.isAdmin && it("home");
    }), e.watch(o, (z) => {
      try {
        localStorage.setItem(il, z);
      } catch {
      }
    });
    const ee = Nt.useRoute(), H = Nt.useRouter();
    function ce() {
      const z = ee?.query || {}, T = Ll(z.mmOpen);
      if (!T) return;
      Be(T);
      const J = {};
      for (const [se, me] of Object.entries(z)) se !== "mmOpen" && se !== "mmN" && (J[se] = me);
      try {
        Promise.resolve(H?.replace?.({ path: ee.path, query: J })).catch(() => {
        });
      } catch {
      }
    }
    e.watch(() => [ee?.query?.mmOpen, ee?.query?.mmN], ce, { immediate: !0 });
    let X = null;
    return e.onMounted(() => {
      if (Fe.value.seq === 0)
        try {
          const z = localStorage.getItem(il);
          z && s.some((T) => T.key === z) && z !== "home" && it(z);
        } catch {
        }
      U(), X = Ke((z) => {
        z && (z.type === "changed" ? ((z.scope === "org" || z.scope === "all") && ft(), j()) : z.type === "mobile" && r.value && (r.value = { ...r.value, mobile: { running: z.running, url: z.url } }));
      }), document.addEventListener("mousedown", oe), document.addEventListener("keydown", Q);
    }), e.onBeforeUnmount(() => {
      X?.(), W && clearTimeout(W), document.removeEventListener("mousedown", oe), document.removeEventListener("keydown", Q);
    }), (z, T) => (e.openBlock(), e.createElementBlock("div", RB, [
      e.createElementVNode("section", qB, [
        e.createElementVNode("div", KB, [
          e.createVNode(zl),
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
            e.toDisplayString(z.$t("泰途会议智能管理")),
            1
            /* TEXT */
          ),
          e.createElementVNode(
            "p",
            HB,
            e.toDisplayString(z.$t("会议 → 纪要 → 任务 → 跟进 → 归档，全流程闭环")),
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
          e.unref(r) ? (e.openBlock(), e.createElementBlock("span", {
            key: 0,
            class: e.normalizeClass(["mm-wecom", { on: e.unref(r).wecomConnected || e.unref(r).pushChannel === "webhook" }]),
            title: e.unref(r).wecomConnected ? z.$t("通讯录与消息卡片走企业微信") : e.unref(r).pushChannel === "webhook" ? z.$t("通知发到企微群（群机器人）") : z.$t("没有配置企业微信：通知只进系统内消息中心"),
            "data-test": "mm-wecom"
          }, e.toDisplayString(e.unref(r).wecomConnected ? z.$t("企微已连接") : e.unref(r).pushChannel === "webhook" ? z.$t("群机器人已连接") : z.$t("未连接企微")), 11, WB)) : e.createCommentVNode("v-if", !0),
          e.createCommentVNode(" 手机端：原来在首页底部的横条，收进这个按钮（点开是同一张卡：服务开关、地址、本人专属二维码） "),
          e.unref(r) ? (e.openBlock(), e.createElementBlock(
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
                title: e.unref(r).mobile?.running ? z.$t("手机页服务运行中，点开扫码") : z.$t("手机页服务未开启"),
                "data-test": "mm-mobile-toggle",
                onClick: T[0] || (T[0] = (J) => _.value = !_.value)
              }, [
                T[9] || (T[9] = e.createElementVNode(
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
                    class: e.normalizeClass(["mm-mobbtn__dot", { on: e.unref(r).mobile?.running }]),
                    "aria-hidden": "true"
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 10, GB),
              _.value ? (e.openBlock(), e.createElementBlock("div", {
                key: 0,
                class: "mm-mobbtn__panel",
                role: "dialog",
                "aria-label": z.$t("手机端"),
                "data-test": "mm-mobile-panel"
              }, [
                e.createVNode(Ml)
              ], 8, YB)) : e.createCommentVNode("v-if", !0)
            ],
            512
            /* NEED_PATCH */
          )) : e.createCommentVNode("v-if", !0),
          e.unref(r) && (p.value?.isAdmin || ne.value) ? (e.openBlock(), e.createElementBlock("button", {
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
              e.toDisplayString(z.$t("配置引导")),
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
                class: e.normalizeClass(["mm-id__pill", { switchable: E.value }]),
                disabled: !e.unref(r),
                title: E.value ? z.$t("切换当前身份") : z.$t("只有管理员可以切换身份"),
                "data-test": "mm-identity",
                onClick: Y
              }, [
                p.value?.person ? (e.openBlock(), e.createElementBlock(
                  e.Fragment,
                  { key: 0 },
                  [
                    e.createTextVNode(
                      e.toDisplayString(R.value) + " · " + e.toDisplayString(p.value.person.name),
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
                E.value ? (e.openBlock(), e.createElementBlock("i", QB)) : e.createCommentVNode("v-if", !0)
              ], 10, JB),
              w.value ? (e.openBlock(), e.createElementBlock("div", XB, [
                e.createElementVNode(
                  "p",
                  ZB,
                  e.toDisplayString(z.$t("切换后按这个人的角色显示按钮（管理员代办、演示用）")),
                  1
                  /* TEXT */
                ),
                e.unref(Ze) && e.unref(Ze) !== p.value?.person?.id && $.value ? (e.openBlock(), e.createElementBlock("button", {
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
                    e.toDisplayString(z.$t("回到 {name}（管理员）", { name: $.value })),
                    1
                    /* TEXT */
                  )
                ])) : e.createCommentVNode("v-if", !0),
                e.withDirectives(e.createElementVNode("input", {
                  "onUpdate:modelValue": T[3] || (T[3] = (J) => C.value = J),
                  class: "mm-id__search",
                  type: "search",
                  placeholder: z.$t("搜索姓名")
                }, null, 8, xB), [
                  [e.vModelText, C.value]
                ]),
                M.value ? (e.openBlock(), e.createElementBlock("p", eS, [
                  T[12] || (T[12] = e.createElementVNode(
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
                    e.renderList(N.value, (J) => (e.openBlock(), e.createElementBlock(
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
                          e.renderList(J.people, (se) => (e.openBlock(), e.createElementBlock("button", {
                            key: se.id,
                            type: "button",
                            class: e.normalizeClass(["mm-id__row", { on: se.id === p.value?.person?.id }]),
                            disabled: B.value,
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
                              aS,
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
                              oS,
                              e.toDisplayString(z.$t("管理员")),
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
                  N.value.length ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock(
                    "p",
                    sS,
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
        e.createElementVNode("nav", rS, [
          (e.openBlock(!0), e.createElementBlock(
            e.Fragment,
            null,
            e.renderList(b.value, (J) => (e.openBlock(), e.createElementBlock("button", {
              key: J.key,
              type: "button",
              role: "tab",
              class: e.normalizeClass(["mm-tab", { active: o.value === J.key }]),
              "aria-selected": o.value === J.key,
              "data-test": `mm-tab-${J.key}`,
              onClick: (se) => e.unref(it)(J.key)
            }, [
              e.createElementVNode(
                "span",
                null,
                e.toDisplayString(J.title),
                1
                /* TEXT */
              ),
              k(J.key) ? (e.openBlock(), e.createElementBlock(
                "em",
                cS,
                e.toDisplayString(k(J.key)),
                1
                /* TEXT */
              )) : e.createCommentVNode("v-if", !0)
            ], 10, iS))),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      i.value && !e.unref(r) ? (e.openBlock(), e.createElementBlock("p", dS, [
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
          e.toDisplayString(i.value),
          1
          /* TEXT */
        ),
        e.createElementVNode(
          "button",
          {
            type: "button",
            class: "ss-link",
            onClick: U
          },
          e.toDisplayString(z.$t("重试")),
          1
          /* TEXT */
        )
      ])) : e.unref(r) ? (e.openBlock(), e.createElementBlock(
        e.Fragment,
        { key: 2 },
        [
          e.unref(r).org.peopleCount === 0 ? (e.openBlock(), e.createElementBlock("p", uS, [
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
              e.toDisplayString(u.value ? z.$t("还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。") : z.$t("还没有组织人员，请联系管理员同步通讯录。")),
              1
              /* TEXT */
            ),
            u.value ? (e.openBlock(), e.createElementBlock("button", {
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
            ], 8, pS)) : e.createCommentVNode("v-if", !0)
          ])) : p.value?.person ? e.createCommentVNode("v-if", !0) : (e.openBlock(), e.createElementBlock("p", vS, [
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
                onClick: K
              },
              e.toDisplayString(z.$t("选择身份")),
              1
              /* TEXT */
            )) : e.createCommentVNode("v-if", !0)
          ])),
          (e.openBlock(), e.createElementBlock("div", {
            key: v.value,
            class: "mm-body"
          }, [
            p.value?.person ? (e.openBlock(), e.createElementBlock(
              e.Fragment,
              { key: 0 },
              [
                o.value === "home" ? (e.openBlock(), e.createBlock(
                  bo,
                  {
                    key: 0,
                    ref_key: "tabRef",
                    ref: c,
                    onRole: T[4] || (T[4] = (J) => h("home", J))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "meetings" ? (e.openBlock(), e.createBlock(
                  vp,
                  {
                    key: 1,
                    ref_key: "tabRef",
                    ref: c,
                    onRole: T[5] || (T[5] = (J) => h("meetings", J))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "tasks" ? (e.openBlock(), e.createBlock(
                  sg,
                  {
                    key: 2,
                    ref_key: "tabRef",
                    ref: c,
                    onRole: T[6] || (T[6] = (J) => h("tasks", J))
                  },
                  null,
                  512
                  /* NEED_PATCH */
                )) : o.value === "projects" ? (e.openBlock(), e.createBlock(
                  p1,
                  {
                    key: 3,
                    ref_key: "tabRef",
                    ref: c,
                    onRole: T[7] || (T[7] = (J) => h("projects", J))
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
              Nh,
              {
                key: 1,
                ref_key: "tabRef",
                ref: c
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
        T[16] || (T[16] = e.createElementVNode(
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
      g.value ? (e.openBlock(), e.createBlock(OB, {
        key: 3,
        onClose: T[8] || (T[8] = (J) => g.value = !1),
        onDone: f
      })) : e.createCommentVNode("v-if", !0)
    ]));
  }
}), yS = /* @__PURE__ */ ue(kS, [["__scopeId", "data-v-af0caf2f"]]), Ot = globalThis.__TOTALCLAW_SDK__ && globalThis.__TOTALCLAW_SDK__.modules && globalThis.__TOTALCLAW_SDK__.modules["npm:pinyin-pro"];
if (!Ot) throw new Error("宿主模块未就绪：npm:pinyin-pro");
Ot.default;
const gS = /* @__PURE__ */ jl({
  __proto__: null
}, [Ot]);
export {
  yS as default
};
